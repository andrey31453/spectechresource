import { CategoryCreateSchema } from "#shared/schemas/catalog";
import { requireAdmin } from "../../../utils/admin-guard";
import { readValidBody, throwConflict, throwNotFound } from "../../../utils/admin-request";
import { toAdminCategoryListItem } from "../../../utils/catalog-admin";
import { isUniqueViolation } from "../../../utils/leads";

/** Новая категория каталога: код в адресе (`/catalog/{slug}`) должен быть свободен. */
export default defineEventHandler(async (event) => {
  requireAdmin(event);
  const input = await readValidBody(event, CategoryCreateSchema);
  const prisma = usePrisma();

  if (input.parentId) {
    const parent = await prisma.category.findUnique({ where: { id: input.parentId }, select: { id: true } });
    if (!parent) throwNotFound("Родительская категория не найдена");

    const clash = await prisma.product.findFirst({
      where: { categoryId: input.parentId, slug: input.slug },
      select: { id: true },
    });
    if (clash) throwConflict("Адрес уже занят товаром в этой категории");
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
