import { ProductUpdateSchema } from "#shared/schemas/catalog";
import { requireAdmin } from "../../../../utils/admin-guard";
import { readValidBody, requirePathParam, throwConflict, throwFieldError, throwNotFound } from "../../../../utils/admin-request";
import { toAdminProduct } from "../../../../utils/catalog-admin";
import { saveSlugRedirect, productSlugRedirect } from "../../../../utils/catalog-slugs";
import { buildCategoryIndex } from "../../../../utils/catalog-tree";
import { isUniqueViolation } from "../../../../utils/leads";

/**
 * Правка товара. Характеристики приходят полным списком: если поле передано —
 * список заменяется целиком (порядок строк = порядок в форме).
 */
export default defineEventHandler(async (event) => {
  requireAdmin(event);
  const id = requirePathParam(event);
  const input = await readValidBody(event, ProductUpdateSchema);
  const prisma = usePrisma();

  const existing = await prisma.product.findUnique({
    where: { id },
    select: { id: true, slug: true, categoryId: true },
  });
  if (!existing) throwNotFound("Товар не найден");

  const { specs, ...rest } = input;
  const effectiveCategoryId = input.categoryId !== undefined ? input.categoryId : existing.categoryId;
  const effectiveSlug = input.slug ?? existing.slug;

  if (effectiveCategoryId) {
    const category = await prisma.category.findUnique({ where: { id: effectiveCategoryId }, select: { parentId: true } });
    if (!category) throwNotFound("Категория не найдена");
    if (!category.parentId) throwFieldError("categoryId", "Товар можно назначить только во вложенную категорию");
  }

  if (input.categoryId === null) {
    rest.isPublished = false;
  }

  if (rest.isPublished && !effectiveCategoryId) {
    throw createError({ statusCode: 400, message: "Сначала назначьте категорию товару" });
  }

  // Адрес товара не должен совпадать с адресом подкатегории внутри его категории.
  if (effectiveCategoryId) {
    const clash = await prisma.category.findFirst({
      where: { parentId: effectiveCategoryId, slug: effectiveSlug },
      select: { id: true },
    });
    if (clash) throwConflict("Адрес пересекается с подкатегорией");
  }

  try {
    const product = await prisma.$transaction(async (tx) => {
      if (specs !== undefined) {
        await tx.productSpec.deleteMany({ where: { productId: id } });
      }

      return tx.product.update({
        where: { id },
        data: {
          ...rest,
          ...(specs !== undefined
            ? {
                specs: {
                  create: specs.map((spec, index) => ({
                    name: spec.name,
                    value: spec.value,
                    sortOrder: (index + 1) * 10,
                  })),
                },
              }
            : {}),
        },
        include: {
          specs: { orderBy: [{ sortOrder: "asc" }] },
          category: { select: { id: true, title: true, slug: true } },
        },
      });
    });

    // Старый адрес товара продолжает работать: 301 на новый (ADR-6).
    // Путь считаем от старой категории к новой — товар мог переехать.
    if (input.slug || input.categoryId !== undefined) {
      const categories = await prisma.category.findMany({ select: { id: true, parentId: true, slug: true } });
      const index = buildCategoryIndex(categories);
      const oldCategory = existing.categoryId ? index.byId.get(existing.categoryId) : undefined;
      const newCategory = product.categoryId ? index.byId.get(product.categoryId) : undefined;
      await saveSlugRedirect(
        prisma,
        productSlugRedirect(
          oldCategory ? index.pathOf(oldCategory) : [],
          existing.slug,
          newCategory ? index.pathOf(newCategory) : [],
          product.slug,
        ),
      );
    }

    return { product: toAdminProduct(product) };
  } catch (error) {
    if (isUniqueViolation(error)) throwConflict("Товар с таким кодом или названием в этой категории уже есть");
    throw error;
  }
});
