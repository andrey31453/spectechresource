import { CategoryCreateSchema } from "#shared/schemas/catalog";
import { requireAdmin } from "../../../utils/admin-guard";
import { readValidBody, throwConflict, throwNotFound } from "../../../utils/admin-request";
import { assertValidContent } from "../../../utils/content-render";
import { toAdminCategoryListItem } from "../../../utils/catalog-admin";
import { isUniqueViolation } from "../../../utils/leads";
import { publishedProductSlugTaken } from "../../../utils/product-slugs";

/** Новая категория каталога: код глобально уникален и входит в адрес `/arenda-{slug}-v-{city}`. */
export default defineEventHandler(async (event) => {
  requireAdmin(event);
  const input = await readValidBody(event, CategoryCreateSchema);
  assertValidContent({
    descriptionTop: input.descriptionTop,
    worksPerformed: input.worksPerformed,
    seoText: input.seoText,
  });
  const prisma = usePrisma();

  if (input.parentId) {
    const parent = await prisma.category.findUnique({ where: { id: input.parentId }, select: { id: true } });
    if (!parent) throwNotFound("Родительская категория не найдена");
  }

  if (await publishedProductSlugTaken(prisma, input.slug)) {
    throwConflict("Код уже занят товаром — выберите другой код");
  }

  try {
    const category = await prisma.category.create({
      data: input,
      include: {
        parent: { select: { title: true } },
        _count: { select: { children: true, products: true } },
      },
    });

    setResponseStatus(event, 201);
    return { category: toAdminCategoryListItem(category) };
  } catch (error) {
    if (isUniqueViolation(error)) throwConflict("Категория с таким кодом уже есть");
    throw error;
  }
});
