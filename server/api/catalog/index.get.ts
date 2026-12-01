import { toCategoryCard } from "../../utils/dto";
import { buildCategoryIndex } from "../../utils/catalog-tree";

/** Все опубликованные категории с деревом: карточки с числом детей и товаров. */
export default defineEventHandler(async () => {
  const categories = await usePrisma().category.findMany({
    where: { isPublished: true },
    orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
    include: {
      _count: {
        select: {
          children: { where: { isPublished: true } },
          products: { where: { isPublished: true } },
        },
      },
    },
  });

  const index = buildCategoryIndex(categories);

  return categories.map((category) =>
    toCategoryCard(
      { ...category, _count: { children: category._count.children, products: category._count.products } },
      index.pathOf(category),
    ),
  );
});
