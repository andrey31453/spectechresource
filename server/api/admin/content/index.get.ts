import { requireAdmin } from "../../../utils/admin-guard";
import {
  toAdminCategoryOption,
  toAdminFaq,
  toAdminPageRef,
  toAdminReview,
  toAdminThankLetter,
} from "../../../utils/content-admin";

/**
 * Контентные блоки одним запросом: экран один, вкладки переключаются без сети.
 * Справочники категорий и страниц нужны форме FAQ для выбора привязки.
 */
export default defineEventHandler(async (event) => {
  requireAdmin(event);
  const prisma = usePrisma();

  const [faq, reviews, letters, pages, categories] = await Promise.all([
    prisma.faqItem.findMany({
      orderBy: [{ scope: "asc" }, { sortOrder: "asc" }, { question: "asc" }],
      include: {
        category: { select: { title: true } },
        page: { select: { title: true } },
      },
    }),
    prisma.review.findMany({ orderBy: [{ sortOrder: "asc" }, { author: "asc" }] }),
    prisma.thankLetter.findMany({ orderBy: [{ sortOrder: "asc" }, { company: "asc" }] }),
    prisma.page.findMany({
      orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
      select: { id: true, title: true, slug: true },
    }),
    prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
      select: { id: true, title: true, parent: { select: { title: true } } },
    }),
  ]);

  return {
    faq: faq.map(toAdminFaq),
    reviews: reviews.map(toAdminReview),
    letters: letters.map(toAdminThankLetter),
    pages: pages.map(toAdminPageRef),
    categories: categories.map(toAdminCategoryOption),
  };
});
