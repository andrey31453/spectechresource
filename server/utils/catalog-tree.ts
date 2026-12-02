import type { PrismaClient } from "../../generated/prisma/client";

/**
 * Категории каталога. Публичные адреса плоские, поэтому путь по дереву больше
 * не строится; индекс нужен, чтобы по `id` найти категорию и её предков для крошек.
 */

export interface CategoryRow {
  id: string;
  parentId: string | null;
  slug: string;
}

export interface CategoryIndex<T extends CategoryRow> {
  categories: T[];
  byId: Map<string, T>;
}

export function buildCategoryIndex<T extends CategoryRow>(categories: T[]): CategoryIndex<T> {
  return { categories, byId: new Map(categories.map((category) => [category.id, category])) };
}

export async function loadPublishedCategories(prisma: PrismaClient) {
  return prisma.category.findMany({
    where: { isPublished: true },
    orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
  });
}
