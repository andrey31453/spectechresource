import { requireAdmin } from "../../../utils/admin-guard";
import { toAdminCategoryListItem } from "../../../utils/catalog-admin";

/** Все категории каталога, включая неопубликованные и подкатегории: админке нужен полный список. */
export default defineEventHandler(async (event) => {
  requireAdmin(event);

  const categories = await usePrisma().category.findMany({
    orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
    include: {
      parent: { select: { title: true } },
      _count: { select: { children: true, products: true } },
    },
  });

  return { categories: categories.map(toAdminCategoryListItem) };
});
