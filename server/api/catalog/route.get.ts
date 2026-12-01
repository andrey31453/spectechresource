import type { PrismaClient } from "../../../generated/prisma/client";
import { renderMarkdown } from "../../utils/markdown";
import { toCategoryCard, toFaq, toProductCard, categoryHref } from "../../utils/dto";
import { buildCategoryIndex, loadPublishedCategories, type CategoryIndex, type CategoryRow } from "../../utils/catalog-tree";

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

function breadcrumbs(category: CategoryFull, index: CategoryIndex<CategoryFull>) {
  const items: Array<{ name: string; path: string }> = [{ name: "Главная", path: "/" }];
  const chain: CategoryFull[] = [];
  const guard = new Set<string>();
  let current: CategoryFull | undefined = category;
  while (current && !guard.has(current.id)) {
    guard.add(current.id);
    chain.unshift(current);
    current = current.parentId ? index.byId.get(current.parentId) : undefined;
  }
  const slugs: string[] = [];
  for (const item of chain) {
    slugs.push(item.slug);
    items.push({ name: item.title, path: categoryHref([...slugs]) });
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

async function categoryDetail(prisma: PrismaClient, category: CategoryFull, index: CategoryIndex<CategoryFull>) {
  const [children, products, related, faq] = await Promise.all([
    prisma.category.findMany({
      where: { parentId: category.id, isPublished: true },
      orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
      include: { _count: { select: { children: { where: { isPublished: true } }, products: { where: { isPublished: true } } } } },
    }),
    prisma.product.findMany({
      where: { categoryId: category.id, isPublished: true },
      orderBy: [{ sortOrder: "asc" }, { brand: "asc" }],
      include: { specs: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] }, category: { select: { slug: true, title: true } } },
    }),
    prisma.relatedCategory.findMany({
      where: { sourceId: category.id, target: { isPublished: true } },
      orderBy: { sortOrder: "asc" },
      include: { target: true },
    }),
    loadFaq(prisma, category.id),
  ]);

  const path = index.pathOf(category);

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
    canonicalPath: categoryHref(path),
    breadcrumbs: breadcrumbs(category, index),
    children: children.map((child) => toCategoryCard({ ...child, _count: child._count }, index.pathOf(child))),
    products: products.map((product) => toProductCard(product, path)),
    related: related.map((link) => toCategoryCard(link.target, index.pathOf(link.target))),
    faq,
  };
}

/** Резолв пути `/catalog/{parent}/{child}/…`: категория или товар в конце пути. */
export default defineEventHandler(async (event) => {
  const raw = String(getQuery(event).path ?? "").trim();
  const segments = raw.split("/").map((segment) => segment.trim()).filter(Boolean);
  if (!segments.length) {
    throw createError({ statusCode: 404, message: "Страница каталога не найдена" });
  }

  const prisma = usePrisma();
  const categories = await loadPublishedCategories(prisma);
  const index = buildCategoryIndex(categories as CategoryFull[]);

  const category = index.resolve(segments);
  if (category) {
    return { kind: "category" as const, category: await categoryDetail(prisma, category, index) };
  }

  const parentSegments = segments.slice(0, -1);
  const productSlug = segments[segments.length - 1]!;
  const parent = parentSegments.length ? index.resolve(parentSegments) : null;
  if (!parent) {
    throw createError({ statusCode: 404, message: "Страница каталога не найдена" });
  }

  const product = await prisma.product.findFirst({
    where: { slug: productSlug, isPublished: true, categoryId: parent.id },
    include: { specs: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] }, category: { select: { slug: true, title: true } } },
  });
  if (!product) {
    throw createError({ statusCode: 404, message: "Товар не найден" });
  }

  return {
    kind: "product" as const,
    product: toProductCard(product, index.pathOf(parent)),
    category: toCategoryCard(parent, index.pathOf(parent)),
  };
});
