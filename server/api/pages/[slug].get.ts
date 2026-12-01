import { renderMarkdown } from "../../utils/markdown";
import { categoryHref, toFaq, toProductCard } from "../../utils/dto";
import { buildCategoryIndex, loadPublishedCategories } from "../../utils/catalog-tree";

/** Страница сайта (в т.ч. бывшая услуга): markdown, привязанная техника, FAQ. */
export default defineEventHandler(async (event) => {
  const slug = String(getRouterParam(event, "slug") ?? "");
  if (!slug) {
    throw createError({ statusCode: 404, message: "Страница не найдена" });
  }

  const prisma = usePrisma();

  const page = await prisma.page.findFirst({
    where: { slug, isPublished: true },
    include: {
      categories: {
        where: { isPublished: true },
        orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
        include: {
          products: {
            where: { isPublished: true },
            orderBy: [{ sortOrder: "asc" }, { brand: "asc" }],
            include: { specs: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] }, category: { select: { slug: true, title: true } } },
          },
        },
      },
      faq: { where: { isPublished: true }, orderBy: { sortOrder: "asc" }, select: { question: true, answer: true } },
    },
  });

  if (!page) {
    throw createError({ statusCode: 404, message: "Страница не найдена" });
  }

  let faq = page.faq;
  if (!faq.length) {
    faq = await prisma.faqItem.findMany({
      where: { isPublished: true, scope: "GLOBAL" },
      orderBy: { sortOrder: "asc" },
      select: { question: true, answer: true },
    });
  }

  const categories = await loadPublishedCategories(prisma);
  const index = buildCategoryIndex(categories);

  return {
    slug: page.slug,
    title: page.title,
    description: page.description,
    image: page.image,
    contentHtml: page.content ? renderMarkdown(page.content) : null,
    contentBottomHtml: page.contentBottom ? renderMarkdown(page.contentBottom) : null,
    seoTitle: page.seoTitle,
    seoDescription: page.seoDescription,
    equipment: {
      categories: page.categories.map((category) => ({
        slug: category.slug,
        title: category.title,
        href: categoryHref(index.pathOf(category)),
      })),
      products: page.categories.flatMap((category) =>
        category.products.map((product) => toProductCard(product, index.pathOf(category))),
      ),
    },
    faq: toFaq(faq),
    updatedAt: page.updatedAt.toISOString(),
    canonicalPath: `/${page.slug}`,
  };
});
