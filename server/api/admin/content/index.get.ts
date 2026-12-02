import { requireAdmin } from "../../../utils/admin-guard";
import {
  toAdminAdvantage,
  toAdminCategoryOption,
  toAdminFaq,
  toAdminPageRef,
  toAdminReview,
  toAdminThankLetter,
  toAdminTrustStat,
  toAdminWorkStep,
} from "../../../utils/content-admin";

/**
 * Контентные блоки одним запросом: экран один, вкладки переключаются без сети.
 * Справочники категорий и страниц нужны форме FAQ для выбора привязки.
 */
export default defineEventHandler(async (event) => {
  requireAdmin(event);
  const prisma = usePrisma();

  const [faq, advantages, steps, stats, reviews, letters, pages, categories] = await Promise.all([
    prisma.faqItem.findMany({
      orderBy: [{ scope: "asc" }, { sortOrder: "asc" }, { question: "asc" }],
      include: {
        category: { select: { title: true } },
        page: { select: { title: true } },
      },
    }),
    prisma.advantage.findMany({ orderBy: [{ sortOrder: "asc" }, { title: "asc" }] }),
    prisma.workStep.findMany({ orderBy: [{ sortOrder: "asc" }, { title: "asc" }] }),
    prisma.trustStat.findMany({ orderBy: [{ sortOrder: "asc" }, { label: "asc" }] }),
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
    advantages: advantages.map(toAdminAdvantage),
    steps: steps.map(toAdminWorkStep),
    stats: stats.map(toAdminTrustStat),
    reviews: reviews.map(toAdminReview),
    letters: letters.map(toAdminThankLetter),
    pages: pages.map(toAdminPageRef),
    categories: categories.map(toAdminCategoryOption),
  };
});
