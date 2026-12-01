import { ProductCreateSchema } from "#shared/schemas/catalog";
import { modelSlug } from "#shared/utils/model-slug";
import { requireAdmin } from "../../../../utils/admin-guard";
import { readValidBody, throwConflict, throwFieldError, throwNotFound } from "../../../../utils/admin-request";
import { toAdminProduct } from "../../../../utils/catalog-admin";
import { isUniqueViolation } from "../../../../utils/leads";

/**
 * Новый товар. Опубликованный обязан иметь категорию; неопубликованный может быть без неё.
 * `(categoryId, slug)` и `(categoryId, brand, model)` уникальны.
 */
export default defineEventHandler(async (event) => {
  requireAdmin(event);
  const input = await readValidBody(event, ProductCreateSchema);
  const prisma = usePrisma();

  if (input.categoryId) {
    const category = await prisma.category.findUnique({ where: { id: input.categoryId }, select: { id: true, parentId: true } });
    if (!category) throwNotFound("Категория не найдена");
    if (!category.parentId) throwFieldError("categoryId", "Товар можно назначить только во вложенную категорию");

    const slug = input.slug ?? modelSlug(input.brand, input.model);
    const clash = await prisma.category.findFirst({
      where: { parentId: input.categoryId, slug },
      select: { id: true },
    });
    if (clash) throwConflict("Адрес пересекается с подкатегорией");
  } else if (input.isPublished) {
    throw createError({ statusCode: 400, message: "Сначала назначьте категорию товару" });
  }

  try {
    const product = await prisma.product.create({
      data: {
        categoryId: input.categoryId ?? null,
        slug: input.slug ?? modelSlug(input.brand, input.model),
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
