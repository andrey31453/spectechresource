import { CategoryUpdateSchema } from "#shared/schemas/catalog";
import { requireAdmin } from "../../../../utils/admin-guard";
import { readValidBody, requirePathParam, throwConflict, throwFieldError, throwNotFound } from "../../../../utils/admin-request";
import { toAdminCategoryListItem } from "../../../../utils/catalog-admin";
import { categorySlugRedirect, saveSlugRedirect } from "../../../../utils/catalog-slugs";
import { buildCategoryIndex } from "../../../../utils/catalog-tree";
import { isUniqueViolation } from "../../../../utils/leads";

/**
 * Правка категории. Приходят только изменённые поля (`partial`-схема),
 * поэтому остальные значения Prisma не трогает.
 */
export default defineEventHandler(async (event) => {
  requireAdmin(event);
  const id = requirePathParam(event);
  const input = await readValidBody(event, CategoryUpdateSchema);
  const prisma = usePrisma();

  const existing = await prisma.category.findUnique({
    where: { id },
    select: { id: true, slug: true, parentId: true },
  });
  if (!existing) throwNotFound("Категория не найдена");

  const effectiveParentId = input.parentId !== undefined ? input.parentId : existing.parentId;
  const effectiveSlug = input.slug ?? existing.slug;

  if (input.parentId === null) {
    const product = await prisma.product.findFirst({ where: { categoryId: id }, select: { id: true } });
    if (product) throwConflict("Категорию с товарами нельзя сделать корневой");
  }

  if (effectiveParentId) {
    if (effectiveParentId === id) throwFieldError("parentId", "Категория не может быть родителем сама себе");
    const parent = await prisma.category.findUnique({ where: { id: effectiveParentId }, select: { id: true } });
    if (!parent) throwNotFound("Родительская категория не найдена");

    // Цикл: родителем нельзя назначить собственную подкатегорию.
    const all = await prisma.category.findMany({ select: { id: true, parentId: true, slug: true } });
    const byId = new Map(all.map((category) => [category.id, category]));
    const guard = new Set<string>();
    let cursor = byId.get(effectiveParentId);
    while (cursor) {
      if (cursor.id === id) throwFieldError("parentId", "Родителем нельзя назначить свою подкатегорию");
      if (guard.has(cursor.id)) break;
      guard.add(cursor.id);
      cursor = cursor.parentId ? byId.get(cursor.parentId) : undefined;
    }

    // Адрес категории не должен совпадать с адресом товара в той же родительской категории.
    const clash = await prisma.product.findFirst({
      where: { categoryId: effectiveParentId, slug: effectiveSlug },
      select: { id: true },
    });
    if (clash) throwConflict("Адрес уже занят товаром в этой категории");
  }

  try {
    const category = await prisma.category.update({
      where: { id },
      data: input,
      include: {
        parent: { select: { title: true } },
        _count: { select: { children: true, products: true } },
      },
    });

    // Старый адрес категории продолжает работать: 301 на новый (ADR-6).
    if (input.slug) {
      const all = await prisma.category.findMany({ select: { id: true, parentId: true, slug: true } });
      const index = buildCategoryIndex(all);
      const oldPath = index.pathOf({ id: existing.id, parentId: existing.parentId, slug: existing.slug });
      const newPath = index.pathOf({ id: category.id, parentId: category.parentId, slug: category.slug });
      await saveSlugRedirect(prisma, categorySlugRedirect(oldPath, newPath));
    }

    return { category: toAdminCategoryListItem(category) };
  } catch (error) {
    if (isUniqueViolation(error)) throwConflict("Категория с таким кодом уже есть");
    throw error;
  }
});
