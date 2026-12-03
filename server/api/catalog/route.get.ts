import type { PrismaClient } from "../../../generated/prisma/client";
import { catalogSlugFromHref } from "../../../shared/utils/catalog-urls";
import { renderMarkdown } from "../../utils/markdown";
import { minimumShiftPrices, toCategoryCard, toFaq, toProductCard, toProductListCard, categoryHref } from "../../utils/dto";
import { buildCategoryIndex, descendantCategoryIds, loadPublishedCategories, type CategoryIndex, type CategoryRow } from "../../utils/catalog-tree";
import { loadCityUrlSlug } from "../../utils/site-city";

interface CategoryFull extends CategoryRow {
  title: string;
  nameGenitive: string | null;
  h1: string | null;
  shortDesc: string | null;
  description: string | null;
  descriptionTop: string | null;
  worksPerformed: string | null;
  image: string | null;
  gallery: string[];
  priceFrom: { toFixed(n: number): string } | null;
  priceUnit: "SHIFT" | "HOUR" | "PER_METER";
  minOrder: string | null;
  deliveryTerms: string | null;
  deliveryPrice: { toFixed(n: number): string } | null;
  crewAvailable: boolean;
  withoutCrewAvailable: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
  seoText: string | null;
}

function breadcrumbs(category: CategoryFull, index: CategoryIndex<CategoryFull>, citySlug: string) {
  const items: Array<{ name: string; path: string }> = [{ name: "Главная", path: "/" }];
  const chain: CategoryFull[] = [];
  const guard = new Set<string>();
  let current: CategoryFull | undefined = category;
  while (current && !guard.has(current.id)) {
    guard.add(current.id);
    chain.unshift(current);
    current = current.parentId ? index.byId.get(current.parentId) : undefined;
  }
  for (const item of chain) {
    items.push({ name: item.title, path: categoryHref(item.slug, citySlug) });
  }
  return items;
}

async function loadFaq(prisma: PrismaClient, categoryId: string) {
  let faq = await prisma.faqItem.findMany({
    where: { isPublished: true, scope: "CATEGORY", categoryId },
    orderBy: { sortOrder: "asc" },
    select: { question: true, answer: true },
  });
  if (!faq.length) {
    faq = await prisma.faqItem.findMany({
      where: { isPublished: true, scope: "GLOBAL" },
      orderBy: { sortOrder: "asc" },
      select: { question: true, answer: true },
    });
  }
  return toFaq(faq);
}

async function categoryDetail(
  prisma: PrismaClient,
  category: CategoryFull,
  index: CategoryIndex<CategoryFull>,
  citySlug: string,
) {
  const categoryIds = descendantCategoryIds(index.categories, category.id);
  const [children, products, related, faq] = await Promise.all([
    prisma.category.findMany({
      where: { parentId: category.id, isPublished: true },
      orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
      include: { _count: { select: { children: { where: { isPublished: true } }, products: { where: { isPublished: true } } } } },
    }),
    prisma.product.findMany({
      where: { categoryId: { in: categoryIds }, isPublished: true, category: { isPublished: true } },
      orderBy: [{ category: { sortOrder: "asc" } }, { sortOrder: "asc" }, { brand: "asc" }],
      select: {
        id: true,
        slug: true,
        categoryId: true,
        brand: true,
        model: true,
        shortDesc: true,
        pricePerShift: true,
        pricePerHour: true,
        photos: true,
        category: { select: { slug: true, title: true } },
      },
    }),
    prisma.relatedCategory.findMany({
      where: { sourceId: category.id, target: { isPublished: true } },
      orderBy: { sortOrder: "asc" },
      include: { target: true },
    }),
    loadFaq(prisma, category.id),
  ]);

  const shiftPrices = minimumShiftPrices(products);

  return {
    id: category.id,
    slug: category.slug,
    title: category.title,
    nameGenitive: category.nameGenitive,
    h1: category.h1,
    shortDesc: category.shortDesc,
    descriptionTopHtml: category.descriptionTop ? renderMarkdown(category.descriptionTop) : null,
    worksPerformedHtml: category.worksPerformed ? renderMarkdown(category.worksPerformed) : null,
    image: category.image ?? category.gallery[0] ?? null,
    gallery: category.gallery,
    priceFrom: category.priceFrom ? category.priceFrom.toFixed(2) : null,
    priceUnit: category.priceUnit,
    minOrder: category.minOrder,
    deliveryTerms: category.deliveryTerms,
    deliveryPrice: category.deliveryPrice ? category.deliveryPrice.toFixed(2) : null,
    crewAvailable: category.crewAvailable,
    withoutCrewAvailable: category.withoutCrewAvailable,
    seoTitle: category.seoTitle,
    seoDescription: category.seoDescription,
    seoTextHtml: category.seoText ? renderMarkdown(category.seoText) : null,
    canonicalPath: categoryHref(category.slug, citySlug),
    breadcrumbs: breadcrumbs(category, index, citySlug),
    children: children.map((child) => toCategoryCard(
      { ...child, priceFrom: shiftPrices.get(child.id) ?? child.priceFrom, priceUnit: "SHIFT", _count: child._count },
      citySlug,
    )),
    products: products.map((product) => toProductListCard(product, citySlug)),
    related: related.map((link) => toCategoryCard(link.target, citySlug)),
    faq,
  };
}

/**
 * Резолв плоского адреса `/arenda-{slug}-v-{city}`:
 * сначала категория, затем товар (коды уникальны в своих таблицах).
 */
export default defineEventHandler(async (event) => {
  const raw = String(getQuery(event).path ?? "")
    .trim()
    .replace(/^\/+|\/+$/g, "");
  if (!raw) {
    throw createError({ statusCode: 404, message: "Страница каталога не найдена" });
  }

  const prisma = usePrisma();
  const [citySlug, categories] = await Promise.all([
    loadCityUrlSlug(prisma),
    loadPublishedCategories(prisma),
  ]);
  const index = buildCategoryIndex(categories as CategoryFull[]);

  const slug = catalogSlugFromHref(raw, citySlug);
  if (!slug) {
    throw createError({ statusCode: 404, message: "Страница каталога не найдена" });
  }

  const category = categories.find((item) => item.slug === slug) as CategoryFull | undefined;
  if (category) {
    return { kind: "category" as const, category: await categoryDetail(prisma, category, index, citySlug) };
  }

  // Если в данных остались дубли кода, берём первый по порядку — один товар = один адрес.
  const products = await prisma.product.findMany({
    where: { slug, isPublished: true, category: { isPublished: true } },
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    include: {
      specs: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] },
      category: { select: { id: true, slug: true, title: true } },
    },
    take: 1,
  });
  const product = products[0];
  if (!product) {
    throw createError({ statusCode: 404, message: "Товар не найден" });
  }

  const parent = product.categoryId ? index.byId.get(product.categoryId) : undefined;
  if (!parent) {
    throw createError({ statusCode: 404, message: "Товар не найден" });
  }

  return {
    kind: "product" as const,
    product: toProductCard(product, citySlug),
    category: toCategoryCard(parent, citySlug),
  };
});
