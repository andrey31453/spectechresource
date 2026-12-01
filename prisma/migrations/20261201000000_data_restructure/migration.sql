-- Перестройка структуры данных: категории (вложенные) → товары → страницы.
-- Данные сохраняются: id строк переносятся, таблицы переименовываются, а не пересоздаются.
-- Всё тело — в одной транзакции: при любой ошибке БД остаётся в исходном состоянии.
-- Спека: docs/specs/data-restructure.md

BEGIN;

-- 0. Guard: старые и текущие слаги не должны пересекаться (fail-fast до любых изменений).
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM "equipment_types" et JOIN "categories" c ON c."slug" = et."slug") THEN
    RAISE EXCEPTION 'data_restructure: equipment_types.slug конфликтует с categories.slug';
  END IF;
  IF EXISTS (SELECT 1 FROM "services" s JOIN "pages" p ON p."slug" = s."slug") THEN
    RAISE EXCEPTION 'data_restructure: services.slug конфликтует с pages.slug';
  END IF;
END $$;

-- A. Снимаем внешние ключи, которые заменяются или ссылаются на удаляемые таблицы.
ALTER TABLE "faq_items" DROP CONSTRAINT "faq_items_equipmentTypeId_fkey";
ALTER TABLE "faq_items" DROP CONSTRAINT "faq_items_serviceId_fkey";
ALTER TABLE "equipment_models" DROP CONSTRAINT "equipment_models_typeId_fkey";
ALTER TABLE "equipment_specs" DROP CONSTRAINT "equipment_specs_modelId_fkey";
ALTER TABLE "leads" DROP CONSTRAINT "leads_equipmentTypeId_fkey";
ALTER TABLE "leads" DROP CONSTRAINT "leads_equipmentModelId_fkey";
ALTER TABLE "related_types" DROP CONSTRAINT "related_types_sourceId_fkey";
ALTER TABLE "related_types" DROP CONSTRAINT "related_types_targetId_fkey";

-- B. Enum FaqScope: переименование значений сохраняет уже записанные вопросы.
ALTER TYPE "FaqScope" RENAME VALUE 'TYPE' TO 'CATEGORY';
ALTER TYPE "FaqScope" RENAME VALUE 'SERVICE' TO 'PAGE';

-- C. categories: поля бывшего вида техники + копия equipment_types (id сохраняются).
ALTER TABLE "categories"
  ADD COLUMN "parentId" TEXT,
  ADD COLUMN "nameGenitive" TEXT,
  ADD COLUMN "descriptionTop" TEXT,
  ADD COLUMN "gallery" TEXT[] DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN "priceFrom" DECIMAL(12,2),
  ADD COLUMN "priceUnit" "PriceUnit" NOT NULL DEFAULT 'SHIFT',
  ADD COLUMN "minOrder" TEXT,
  ADD COLUMN "deliveryTerms" TEXT,
  ADD COLUMN "deliveryPrice" DECIMAL(12,2),
  ADD COLUMN "crewAvailable" BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN "withoutCrewAvailable" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "worksPerformed" TEXT;

INSERT INTO "categories" (
  "id","parentId","slug","title","nameGenitive",
  "descriptionTop","worksPerformed","gallery",
  "priceFrom","priceUnit","minOrder","deliveryTerms","deliveryPrice",
  "crewAvailable","withoutCrewAvailable",
  "seoTitle","seoDescription","seoText",
  "sortOrder","isPublished","createdAt","updatedAt"
)
SELECT
  "id","categoryId","slug","name","nameGenitive",
  "descriptionTop","worksPerformed","gallery",
  "priceFrom","priceUnit","minOrder","deliveryTerms","deliveryPrice",
  "crewAvailable","withoutCrewAvailable",
  "seoTitle","seoDescription","seoText",
  "sortOrder","isPublished","createdAt","updatedAt"
FROM "equipment_types";

-- D. pages: поля бывшей услуги + копия services (id сохраняются).
ALTER TABLE "pages"
  ADD COLUMN "description" TEXT,
  ADD COLUMN "image" TEXT,
  ADD COLUMN "contentBottom" TEXT,
  ADD COLUMN "seoText" TEXT,
  ADD COLUMN "showOnHome" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "sortOrder" INTEGER NOT NULL DEFAULT 0,
  ALTER COLUMN "content" DROP NOT NULL;

INSERT INTO "pages" (
  "id","slug","title","description","image","content","contentBottom",
  "seoTitle","seoDescription","seoText","showOnHome","sortOrder","isPublished","createdAt","updatedAt"
)
SELECT
  "id","slug","title","description","image","descriptionTop","descriptionBottom",
  "seoTitle","seoDescription","seoText",true,"sortOrder","isPublished","createdAt","updatedAt"
FROM "services";

-- E. faq_items и leads: переименование колонок и индексов вместо drop/add.
DROP INDEX "faq_items_equipmentTypeId_sortOrder_idx";
DROP INDEX "faq_items_serviceId_sortOrder_idx";
ALTER TABLE "faq_items" RENAME COLUMN "equipmentTypeId" TO "categoryId";
ALTER TABLE "faq_items" RENAME COLUMN "serviceId" TO "pageId";
ALTER TABLE "faq_items" ALTER COLUMN "scope" SET DEFAULT 'CATEGORY';

DROP INDEX "leads_equipmentTypeId_idx";
ALTER TABLE "leads" RENAME COLUMN "equipmentTypeId" TO "categoryId";
ALTER TABLE "leads" RENAME COLUMN "equipmentModelId" TO "productId";

-- F. Переименование таблиц каталога.
ALTER TABLE "equipment_models" RENAME TO "products";
ALTER TABLE "products" RENAME CONSTRAINT "equipment_models_pkey" TO "products_pkey";
ALTER TABLE "products" RENAME COLUMN "typeId" TO "categoryId";
ALTER INDEX "equipment_models_typeId_sortOrder_idx" RENAME TO "products_categoryId_sortOrder_idx";
ALTER INDEX "equipment_models_typeId_brand_model_key" RENAME TO "products_categoryId_brand_model_key";
ALTER INDEX "equipment_models_typeId_slug_key" RENAME TO "products_categoryId_slug_key";

ALTER TABLE "equipment_specs" RENAME TO "product_specs";
ALTER TABLE "product_specs" RENAME CONSTRAINT "equipment_specs_pkey" TO "product_specs_pkey";
ALTER TABLE "product_specs" RENAME COLUMN "modelId" TO "productId";
ALTER INDEX "equipment_specs_modelId_sortOrder_idx" RENAME TO "product_specs_productId_sortOrder_idx";

ALTER TABLE "related_types" RENAME TO "related_categories";
ALTER TABLE "related_categories" RENAME CONSTRAINT "related_types_pkey" TO "related_categories_pkey";
ALTER INDEX "related_types_sourceId_sortOrder_idx" RENAME TO "related_categories_sourceId_sortOrder_idx";

-- G. Связи many-to-many: категория ↔ страница (было вид ↔ услуга), баннер ↔ страница.
CREATE TABLE "_CategoryToPage" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,
    CONSTRAINT "_CategoryToPage_AB_pkey" PRIMARY KEY ("A","B")
);
INSERT INTO "_CategoryToPage" ("A","B") SELECT "A","B" FROM "_EquipmentTypeToService";
CREATE INDEX "_CategoryToPage_B_index" ON "_CategoryToPage"("B");

-- Баннеры появились в отдельной миграции; если её нет, связи пропускаем.
CREATE TABLE "_BannerToPage" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,
    CONSTRAINT "_BannerToPage_AB_pkey" PRIMARY KEY ("A","B")
);
DO $$
BEGIN
  IF to_regclass('"_BannerToService"') IS NOT NULL THEN
    INSERT INTO "_BannerToPage" ("A","B") SELECT "A","B" FROM "_BannerToService";
  END IF;
END $$;
CREATE INDEX "_BannerToPage_B_index" ON "_BannerToPage"("B");

-- Виды техники становятся категориями с теми же id: старые связи баннер↔вид переносим
-- в баннер↔категория, иначе привязки теряются.
DO $$
BEGIN
  IF to_regclass('"_BannerToEquipmentType"') IS NOT NULL
     AND to_regclass('"_BannerToCategory"') IS NOT NULL THEN
    INSERT INTO "_BannerToCategory" ("A","B")
    SELECT "A","B" FROM "_BannerToEquipmentType"
    ON CONFLICT DO NOTHING;
  END IF;
END $$;

-- H. Новые индексы.
CREATE INDEX "categories_parentId_sortOrder_idx" ON "categories"("parentId","sortOrder");
CREATE INDEX "categories_isPublished_idx" ON "categories"("isPublished");
CREATE INDEX "products_isPublished_idx" ON "products"("isPublished");
CREATE INDEX "faq_items_categoryId_sortOrder_idx" ON "faq_items"("categoryId","sortOrder");
CREATE INDEX "faq_items_pageId_sortOrder_idx" ON "faq_items"("pageId","sortOrder");
CREATE INDEX "leads_categoryId_idx" ON "leads"("categoryId");
CREATE INDEX "pages_sortOrder_idx" ON "pages"("sortOrder");

-- I. Новые внешние ключи на целевую схему.
ALTER TABLE "categories" ADD CONSTRAINT "categories_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "products" ADD CONSTRAINT "products_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "product_specs" ADD CONSTRAINT "product_specs_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "related_categories" ADD CONSTRAINT "related_categories_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "related_categories" ADD CONSTRAINT "related_categories_targetId_fkey" FOREIGN KEY ("targetId") REFERENCES "categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "faq_items" ADD CONSTRAINT "faq_items_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "faq_items" ADD CONSTRAINT "faq_items_pageId_fkey" FOREIGN KEY ("pageId") REFERENCES "pages"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "leads" ADD CONSTRAINT "leads_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "leads" ADD CONSTRAINT "leads_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "_CategoryToPage" ADD CONSTRAINT "_CategoryToPage_A_fkey" FOREIGN KEY ("A") REFERENCES "categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "_CategoryToPage" ADD CONSTRAINT "_CategoryToPage_B_fkey" FOREIGN KEY ("B") REFERENCES "pages"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "_BannerToPage" ADD CONSTRAINT "_BannerToPage_A_fkey" FOREIGN KEY ("A") REFERENCES "banners"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "_BannerToPage" ADD CONSTRAINT "_BannerToPage_B_fkey" FOREIGN KEY ("B") REFERENCES "pages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- J. Удаление легаси-таблиц (сначала связи, затем данные).
DROP TABLE IF EXISTS "_BannerToEquipmentType";
DROP TABLE IF EXISTS "_EquipmentTypeToService";
DROP TABLE IF EXISTS "_BannerToService";
DROP TABLE "services";
DROP TABLE "equipment_types";

COMMIT;
