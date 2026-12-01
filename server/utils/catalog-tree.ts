import type { PrismaClient } from "../../generated/prisma/client";

/**
 * Дерево категорий: публичные страницы каталога вложенные (`/catalog/{parent}/{child}`),
 * поэтому адрес собирается из цепочки предков. Категорий немного, поэтому загружаем
 * их разом и строим карту путей в памяти, без рекурсивных SQL-запросов.
 */

export interface CategoryRow {
  id: string;
  parentId: string | null;
  slug: string;
}

export interface CategoryIndex<T extends CategoryRow> {
  categories: T[];
  byId: Map<string, T>;
  /** Слаги от корня до категории включительно. */
  pathOf: (category: T) => string[];
  /** Категория по пути сегментов (каждый — ребёнок предыдущего). */
  resolve: (segments: string[]) => T | null;
}

export function buildCategoryIndex<T extends CategoryRow>(categories: T[]): CategoryIndex<T> {
  const byId = new Map(categories.map((category) => [category.id, category]));

  const pathOf = (category: T): string[] => {
    const chain: string[] = [];
    const guard = new Set<string>();
    let current: T | undefined = category;
    while (current && !guard.has(current.id)) {
      guard.add(current.id);
      chain.unshift(current.slug);
      current = current.parentId ? byId.get(current.parentId) : undefined;
    }
    return chain;
  };

  const resolve = (segments: string[]): T | null => {
    let parentId: string | null = null;
    let current: T | null = null;
    for (const segment of segments) {
      const found = categories.find((category) => category.parentId === parentId && category.slug === segment) ?? null;
      if (!found) return null;
      current = found;
      parentId = found.id;
    }
    return current;
  };

  return { categories, byId, pathOf, resolve };
}

export async function loadPublishedCategories(prisma: PrismaClient) {
  return prisma.category.findMany({
    where: { isPublished: true },
    orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
  });
}
