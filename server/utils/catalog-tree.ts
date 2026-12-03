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

/** Идентификаторы категории и всех её потомков — для товаров раздела и подразделов. */
export function descendantCategoryIds<T extends CategoryRow>(categories: T[], rootId: string): string[] {
  const ids = new Set<string>([rootId]);
  const queue = [rootId];
  while (queue.length) {
    const parentId = queue.shift()!;
    for (const category of categories) {
      if (category.parentId !== parentId || ids.has(category.id)) continue;
      ids.add(category.id);
      queue.push(category.id);
    }
  }
  return [...ids];
}

export async function loadPublishedCategories(prisma: PrismaClient) {
  return prisma.category.findMany({
    where: { isPublished: true },
    orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
  });
}
