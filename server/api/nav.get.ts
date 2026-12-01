import { toCategoryCard } from "../utils/dto";
import { buildCategoryIndex, loadPublishedCategories } from "../utils/catalog-tree";

/**
 * Навигация (шапка, подвал, формы): категории деревом и страницы «Услуги».
 * Лёгкий ответ без товаров — в отличие от `/api/home`, который грузит весь парк.
 */
export default defineEventHandler(async () => {
  const prisma = usePrisma();
  const categories = await loadPublishedCategories(prisma);
  const index = buildCategoryIndex(categories);

  const services = await prisma.page.findMany({
    where: { isPublished: true, showOnHome: true },
    orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
    select: { slug: true, title: true, description: true, image: true },
  });

  const roots = categories.filter((category) => category.parentId === null);

  return {
    categories: roots.map((root) => {
      const children = categories.filter((child) => child.parentId === root.id);
      return {
        ...toCategoryCard(
          { ...root, _count: { children: children.length, products: 0 } },
          index.pathOf(root),
        ),
        children: children.map((child) =>
          toCategoryCard(
            {
              ...child,
              description: child.descriptionTop?.trim() || child.worksPerformed,
              _count: { children: 0, products: 0 },
            },
            index.pathOf(child),
          ),
        ),
      };
    }),
    services: services.map((service) => ({
      slug: service.slug,
      title: service.title,
      description: service.description,
      image: service.image,
      href: `/${service.slug}`,
    })),
  };
});
