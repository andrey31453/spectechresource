import { describe, expect, it } from "vitest";
import type {
  AdminAdvantageDto,
  AdminFaqDto,
  AdminReviewDto,
  AdminThankLetterDto,
  AdminTrustStatDto,
  AdminWorkStepDto,
} from "~/types/admin-content";
import {
  advantageFormBody,
  advantageFormFrom,
  emptyAdvantageForm,
  emptyFaqForm,
  emptyReviewForm,
  emptyThankLetterForm,
  emptyTrustStatForm,
  emptyWorkStepForm,
  faqFormBody,
  faqFormFrom,
  reviewFormBody,
  reviewFormFrom,
  thankLetterFormBody,
  thankLetterFormFrom,
  trustStatFormBody,
  trustStatFormFrom,
  workStepFormBody,
  workStepFormFrom,
} from "~/utils/admin-content-forms";

const faqDto: AdminFaqDto = {
  id: "faq-1",
  scope: "PAGE",
  categoryId: null,
  pageId: "page-1",
  categoryTitle: null,
  pageTitle: "Вывоз грунта",
  question: "Сколько стоит вывоз?",
  answer: "Зависит от объёма.",
  sortOrder: 20,
  isPublished: false,
  updatedAt: "2026-11-16T08:30:00.000Z",
};

const advantageDto: AdminAdvantageDto = {
  id: "adv-1",
  title: "Собственный парк",
  text: null,
  icon: "fleet",
  sortOrder: 10,
  isPublished: true,
  updatedAt: "2026-11-16T08:30:00.000Z",
};

const stepDto: AdminWorkStepDto = {
  id: "step-1",
  title: "Заявка",
  text: null,
  sortOrder: 10,
  isPublished: true,
};

const statDto: AdminTrustStatDto = {
  id: "stat-1",
  value: "120",
  unit: null,
  label: "техники в парке",
  sortOrder: 10,
  isPublished: true,
};

describe("форма FAQ", () => {
  it("null-привязки превращаются в пустые строки", () => {
    const form = faqFormFrom(faqDto);

    expect(form.categoryId).toBe("");
    expect(form.pageId).toBe("page-1");
    expect(form.scope).toBe("PAGE");
    expect(form.isPublished).toBe(false);
  });

  it("новый вопрос — общий, порядок 10, опубликован", () => {
    const form = emptyFaqForm();

    expect(form.scope).toBe("GLOBAL");
    expect(form.sortOrder).toBe(10);
    expect(form.isPublished).toBe(true);
    expect(form.question).toBe("");
  });

  it("тело запроса чистит привязку, не соответствующую области", () => {
    const global = faqFormBody({
      ...emptyFaqForm(),
      scope: "GLOBAL",
      categoryId: "cat-1",
      pageId: "page-1",
      question: "  Вопрос  ",
      answer: "  Ответ  ",
    });

    expect(global).toEqual({
      scope: "GLOBAL",
      categoryId: null,
      pageId: null,
      question: "Вопрос",
      answer: "Ответ",
      sortOrder: 10,
      isPublished: true,
    });
  });

  it("для категории и страницы отправляет выбранную привязку", () => {
    const category = faqFormBody({ ...emptyFaqForm(), scope: "CATEGORY", categoryId: " cat-1 " });
    expect(category.categoryId).toBe("cat-1");
    expect(category.pageId).toBeNull();

    const page = faqFormBody({ ...emptyFaqForm(), scope: "PAGE", pageId: "page-1" });
    expect(page.pageId).toBe("page-1");
    expect(page.categoryId).toBeNull();

    const empty = faqFormBody({ ...emptyFaqForm(), scope: "PAGE", pageId: "   " });
    expect(empty.pageId).toBeNull();
  });
});

describe("формы простых блоков", () => {
  it("преимущество: null-поля пустеют, пустые поля уходят как null", () => {
    const form = advantageFormFrom(advantageDto);

    expect(form.text).toBe("");
    expect(form.icon).toBe("fleet");

    expect(
      advantageFormBody({
        title: "  Подача от 4 часов ",
        text: "   ",
        icon: "  clock ",
        sortOrder: 20,
        isPublished: true,
      }),
    ).toEqual({
      title: "Подача от 4 часов",
      text: null,
      icon: "clock",
      sortOrder: 20,
      isPublished: true,
    });

    expect(emptyAdvantageForm().isPublished).toBe(true);
  });

  it("шаг: пустое описание — null", () => {
    expect(workStepFormFrom(stepDto).text).toBe("");

    expect(
      workStepFormBody({ title: " Расчёт ", text: "", sortOrder: 20, isPublished: false }),
    ).toEqual({
      title: "Расчёт",
      text: null,
      sortOrder: 20,
      isPublished: false,
    });

    expect(emptyWorkStepForm().sortOrder).toBe(10);
  });

  it("цифра: единица необязательна, значение остаётся строкой", () => {
    expect(trustStatFormFrom(statDto).unit).toBe("");

    expect(
      trustStatFormBody({ value: " 4,9 ", unit: "", label: " рейтинг ", sortOrder: 30, isPublished: true }),
    ).toEqual({
      value: "4,9",
      unit: null,
      label: "рейтинг",
      sortOrder: 30,
      isPublished: true,
    });

    expect(emptyTrustStatForm().value).toBe("");
  });

  it("отзыв: null-поля пустеют, оценка сохраняется числом", () => {
    const review: AdminReviewDto = {
      id: "review-1",
      author: "Алексей Петров",
      company: null,
      position: null,
      text: "Подали вовремя.",
      rating: 4,
      source: null,
      reviewDate: null,
      sortOrder: 20,
      isPublished: true,
      updatedAt: "2026-12-02T10:00:00.000Z",
    };

    const form = reviewFormFrom(review);
    expect(form.company).toBe("");
    expect(form.rating).toBe(4);

    expect(
      reviewFormBody({
        author: " Алексей ",
        company: " ООО «СтройМонтаж» ",
        position: "",
        text: " Хорошо. ",
        rating: 5,
        source: "",
        reviewDate: "октябрь 2025",
        sortOrder: 10,
        isPublished: true,
      }),
    ).toEqual({
      author: "Алексей",
      company: "ООО «СтройМонтаж»",
      position: null,
      text: "Хорошо.",
      rating: 5,
      source: null,
      reviewDate: "октябрь 2025",
      sortOrder: 10,
      isPublished: true,
    });

    expect(emptyReviewForm().rating).toBe(5);
  });

  it("письмо: скан и подписант необязательны, пустые поля — null", () => {
    const letter: AdminThankLetterDto = {
      id: "letter-1",
      title: "За сроки",
      company: "ООО «СтройМонтаж»",
      person: null,
      excerpt: null,
      image: "/uploads/letter.webp",
      letterDate: "октябрь 2025",
      sortOrder: 10,
      isPublished: true,
      updatedAt: "2026-12-02T10:00:00.000Z",
    };

    const form = thankLetterFormFrom(letter);
    expect(form.person).toBe("");
    expect(form.image).toBe("/uploads/letter.webp");

    expect(
      thankLetterFormBody({
        title: " За сроки ",
        company: " ООО «СтройМонтаж» ",
        person: "",
        excerpt: " ",
        image: "",
        letterDate: "",
        sortOrder: 10,
        isPublished: false,
      }),
    ).toEqual({
      title: "За сроки",
      company: "ООО «СтройМонтаж»",
      person: null,
      excerpt: null,
      image: null,
      letterDate: null,
      sortOrder: 10,
      isPublished: false,
    });

    expect(emptyThankLetterForm().image).toBe("");
  });
});
