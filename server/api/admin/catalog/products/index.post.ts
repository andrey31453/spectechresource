import { ProductCreateSchema } from "#shared/schemas/catalog";
import { modelSlug } from "#shared/utils/model-slug";
import { requireAdmin } from "../../../../utils/admin-guard";
import { readValidBody, throwConflict, throwFieldError, throwNotFound } from "../../../../utils/admin-request";
import { toAdminProduct } from "../../../../utils/catalog-admin";
import { isUniqueViolation } from "../../../../utils/leads";
import { categorySlugExists, publishedProductSlugTaken } from "../../../../utils/product-slugs";

/**
 * Новый товар. Опубликованный обязан иметь категорию; неопубликованный может быть без неё.
 * `(categoryId, brand, model)` уникальна, а опубликованный `slug` — общий на весь каталог.
 */
export default defineEventHandler(async (event) => {
  requireAdmin(event);
  const input = await readValidBody(event, ProductCreateSchema);
  const prisma = usePrisma();

  if (input.categoryId) {
    const category = await prisma.category.findUnique({ where: { id: input.categoryId }, select: { id: true, parentId: true } });
    if (!category) throwNotFound("Категория не найдена");
    if (!category.parentId) throwFieldError("categoryId", "Товар можно назначить только во вложенную категорию");
  } else if (input.isPublished) {
    throw createError({ statusCode: 400, message: "Сначала назначьте категорию товару" });
  }

  const slug = input.slug ?? modelSlug(input.brand, input.model);
  if (input.isPublished) {
    if (await publishedProductSlugTaken(prisma, slug)) {
      throwConflict("Товар с таким кодом уже опубликован — выберите другой код");
    }
    if (await categorySlugExists(prisma, slug)) {
      throwConflict("Код уже занят категорией — выберите другой код");
    }
  }

  try {
    const product = await prisma.product.create({
      data: {
        categoryId: input.categoryId ?? null,
        slug,
        brand: input.brand,
        model: input.model,
        shortDesc: input.shortDesc ?? null,
        pricePerShift: input.pricePerShift ?? null,
        pricePerHour: input.pricePerHour ?? null,
        photos: input.photos ?? [],
        isPublished: input.isPublished ?? false,
        sortOrder: input.sortOrder ?? 10,
        specs: {
          create: (input.specs ?? []).map((spec, index) => ({
            name: spec.name,
            value: spec.value,
            sortOrder: (index + 1) * 10,
          })),
        },
      },
      include: {
        specs: { orderBy: [{ sortOrder: "asc" }] },
        category: { select: { id: true, title: true, slug: true } },
      },
    });

    setResponseStatus(event, 201);
    return { product: toAdminProduct(product) };
  } catch (error) {
    if (isUniqueViolation(error)) throwConflict("Товар с таким кодом или названием в этой категории уже есть");
    throw error;
  }
});
