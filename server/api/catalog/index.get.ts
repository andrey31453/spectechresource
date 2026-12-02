import { toCategoryCard } from "../../utils/dto";
import { loadCityUrlSlug } from "../../utils/site-city";

/** Все опубликованные категории с деревом: карточки с числом детей и товаров. */
export default defineEventHandler(async () => {
  const prisma = usePrisma();
  const [categories, citySlug] = await Promise.all([
    prisma.category.findMany({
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
    }),
    loadCityUrlSlug(prisma),
  ]);

  return categories.map((category) =>
    toCategoryCard(
      { ...category, _count: { children: category._count.children, products: category._count.products } },
      citySlug,
    ),
  );
});
