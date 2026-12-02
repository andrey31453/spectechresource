import { ProductUpdateSchema } from "#shared/schemas/catalog";
import { requireAdmin } from "../../../../utils/admin-guard";
import { readValidBody, requirePathParam, throwConflict, throwFieldError, throwNotFound } from "../../../../utils/admin-request";
import { toAdminProduct } from "../../../../utils/catalog-admin";
import { isUniqueViolation } from "../../../../utils/leads";
import { categorySlugExists, publishedProductSlugTaken } from "../../../../utils/product-slugs";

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
    select: { id: true, slug: true, categoryId: true, isPublished: true },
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

  const effectivePublished = rest.isPublished ?? existing.isPublished;
  if (effectivePublished) {
    if (await publishedProductSlugTaken(prisma, effectiveSlug, id)) {
      throwConflict("Товар с таким кодом уже опубликован — выберите другой код");
    }
    if (await categorySlugExists(prisma, effectiveSlug)) {
      throwConflict("Код уже занят категорией — выберите другой код");
    }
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

    return { product: toAdminProduct(product) };
  } catch (error) {
    if (isUniqueViolation(error)) throwConflict("Товар с таким кодом или названием в этой категории уже есть");
    throw error;
  }
});
