import { toCategoryCard } from "../utils/dto";
import { loadPublishedCategories } from "../utils/catalog-tree";
import { loadCityUrlSlug } from "../utils/site-city";

/**
 * Навигация (шапка, подвал, формы): категории деревом и страницы «Услуги».
 * Лёгкий ответ без товаров — в отличие от `/api/home`, который грузит весь парк.
 */
export default defineEventHandler(async () => {
  const prisma = usePrisma();
  const [categories, citySlug, about] = await Promise.all([
    loadPublishedCategories(prisma),
    loadCityUrlSlug(prisma),
    prisma.page.findFirst({
      where: { slug: "o-kompanii", isPublished: true },
      select: { slug: true, title: true },
    }),
  ]);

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
          citySlug,
        ),
        children: children.map((child) =>
          toCategoryCard(
            {
              ...child,
              description: child.descriptionTop?.trim() || child.worksPerformed,
              _count: { children: 0, products: 0 },
            },
            citySlug,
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
    about: about ? { slug: about.slug, title: about.title, href: `/${about.slug}` } : null,
  };
});
