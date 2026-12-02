import { minimumShiftPrices, toCategoryCard, toFaq, toProductCard } from "../utils/dto";
import { loadPublishedCategories } from "../utils/catalog-tree";
import { loadCityUrlSlug } from "../utils/site-city";

/** Главная: корневые категории с подкатегориями, товары, страницы «Услуги», блоки доверия, FAQ. */
export default defineEventHandler(async () => {
  const prisma = usePrisma();

  const [categories, citySlug] = await Promise.all([
    loadPublishedCategories(prisma),
    loadCityUrlSlug(prisma),
  ]);

  const [products, services, advantages, steps, stats, faq, counts, about] = await Promise.all([
    prisma.product.findMany({
      where: { isPublished: true, category: { isPublished: true } },
      orderBy: [{ category: { sortOrder: "asc" } }, { sortOrder: "asc" }, { brand: "asc" }],
      include: { specs: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] }, category: { select: { slug: true, title: true } } },
    }),
    prisma.page.findMany({
      where: { isPublished: true, showOnHome: true },
      orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
      select: { slug: true, title: true, description: true, image: true },
    }),
    prisma.advantage.findMany({ where: { isPublished: true }, orderBy: { sortOrder: "asc" } }),
    prisma.workStep.findMany({ where: { isPublished: true }, orderBy: { sortOrder: "asc" } }),
    prisma.trustStat.findMany({ where: { isPublished: true }, orderBy: { sortOrder: "asc" } }),
    prisma.faqItem.findMany({
      where: { isPublished: true, scope: "GLOBAL" },
      orderBy: { sortOrder: "asc" },
      select: { question: true, answer: true },
    }),
    prisma.category.groupBy({ by: ["parentId"], where: { isPublished: true }, _count: { _all: true } }),
    prisma.page.findFirst({
      where: { slug: "o-kompanii", isPublished: true },
      select: { slug: true, title: true },
    }),
  ]);

  const childCount = new Map(counts.map((row) => [row.parentId, row._count._all]));
  const prices = minimumShiftPrices(products);

  const roots = categories.filter((category) => category.parentId === null);

  return {
    categories: roots.map((root) => ({
      ...toCategoryCard({ ...root, _count: { children: childCount.get(root.id) ?? 0, products: 0 } }, citySlug),
      children: categories
        .filter((child) => child.parentId === root.id)
        .map((child) =>
          toCategoryCard(
            { ...child, priceFrom: prices.get(child.id) ?? null, priceUnit: "SHIFT", description: child.descriptionTop?.trim() || child.worksPerformed, _count: { children: 0, products: 0 } },
            citySlug,
          ),
        ),
    })),
    products: products.map((product) => toProductCard(product, citySlug)),
    services: services.map((service) => ({
      slug: service.slug,
      title: service.title,
      description: service.description,
      image: service.image,
      href: `/${service.slug}`,
    })),
    advantages: advantages.map((item) => ({ title: item.title, text: item.text, icon: item.icon })),
    steps: steps.map((item) => ({ title: item.title, text: item.text })),
    stats: stats.map((item) => ({ value: item.value, unit: item.unit, label: item.label })),
    faq: toFaq(faq),
    about: about ? { slug: about.slug, title: about.title, href: `/${about.slug}` } : null,
  };
});
