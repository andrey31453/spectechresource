import * as v from "valibot";
import { describe, expect, it } from "vitest";
import {
  AdvantageCreateSchema,
  AdvantageUpdateSchema,
  FaqCreateSchema,
  FaqUpdateSchema,
  ReviewCreateSchema,
  ReviewUpdateSchema,
  ThankLetterCreateSchema,
  ThankLetterUpdateSchema,
  TrustStatCreateSchema,
  WorkStepCreateSchema,
  faqTargetIssue,
  mergeFaqTarget,
  normalizeFaqTarget,
  toAdminContentFieldErrors,
} from "#shared/schemas/admin-content";

/** Ошибки валидации в формате API — так их читает форма. */
function errors(schema: v.GenericSchema, input: unknown) {
  const parsed = v.safeParse(schema, input);
  return parsed.success ? [] : toAdminContentFieldErrors(parsed.issues);
}

function fields(schema: v.GenericSchema, input: unknown) {
  return errors(schema, input).map((error) => error.field);
}

const validFaq = {
  scope: "GLOBAL" as const,
  categoryId: null,
  pageId: null,
  question: "Как заказать технику?",
  answer: "Оставьте заявку на сайте или позвоните — менеджер рассчитает стоимость.",
  sortOrder: 10,
  isPublished: true,
};

describe("схема FAQ", () => {
  it("принимает общий вопрос и подставляет порядок с публикацией", () => {
    const parsed = v.safeParse(FaqCreateSchema, {
      scope: "GLOBAL",
      question: "  Как заказать технику?  ",
      answer: "  Позвоните.  ",
    });

    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    expect(parsed.output.question).toBe("Как заказать технику?");
    expect(parsed.output.answer).toBe("Позвоните.");
    expect(parsed.output.categoryId).toBeNull();
    expect(parsed.output.pageId).toBeNull();
    expect(parsed.output.sortOrder).toBe(10);
    expect(parsed.output.isPublished).toBe(true);
  });

  it("для категории требует категорию, для страницы — страницу", () => {
    expect(fields(FaqCreateSchema, { ...validFaq, scope: "CATEGORY", categoryId: null })).toContain("categoryId");
    expect(fields(FaqCreateSchema, { ...validFaq, scope: "PAGE", pageId: null })).toContain("pageId");

    const categoryFaq = v.safeParse(FaqCreateSchema, { ...validFaq, scope: "CATEGORY", categoryId: "cat-1" });
    expect(categoryFaq.success).toBe(true);
    if (!categoryFaq.success) return;
    expect(categoryFaq.output.categoryId).toBe("cat-1");
    expect(categoryFaq.output.pageId).toBeNull();
  });

  it("не хранит привязку, которая не соответствует области", () => {
    const global = v.safeParse(FaqCreateSchema, {
      ...validFaq,
      scope: "GLOBAL",
      categoryId: "cat-1",
      pageId: "page-1",
    });
    expect(global.success).toBe(true);
    if (!global.success) return;
    expect(global.output.categoryId).toBeNull();
    expect(global.output.pageId).toBeNull();

    const category = v.safeParse(FaqCreateSchema, {
      ...validFaq,
      scope: "CATEGORY",
      categoryId: "cat-1",
      pageId: "page-1",
    });
    expect(category.success).toBe(true);
    if (!category.success) return;
    expect(category.output.pageId).toBeNull();
  });

  it("требует вопрос и ответ в границах длины", () => {
    expect(fields(FaqCreateSchema, { ...validFaq, question: " " })).toContain("question");
    expect(fields(FaqCreateSchema, { ...validFaq, answer: "" })).toContain("answer");
    expect(fields(FaqCreateSchema, { ...validFaq, question: "x".repeat(301) })).toContain("question");
    expect(fields(FaqCreateSchema, { ...validFaq, answer: "x".repeat(3001) })).toContain("answer");
  });

  it("PATCH присылает только изменённые поля", () => {
    const parsed = v.safeParse(FaqUpdateSchema, { question: "Новый вопрос" });

    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    expect(parsed.output).toEqual({ question: "Новый вопрос" });
  });

  it("слияние PATCH с записью сохраняет привязку и чистит лишнюю", () => {
    const existing = { scope: "CATEGORY" as const, categoryId: "cat-1", pageId: null };

    expect(mergeFaqTarget(existing, {})).toEqual(existing);
    expect(mergeFaqTarget(existing, { scope: "GLOBAL" })).toEqual({
      scope: "GLOBAL",
      categoryId: null,
      pageId: null,
    });
    expect(mergeFaqTarget(existing, { scope: "PAGE", pageId: "page-1" })).toEqual({
      scope: "PAGE",
      categoryId: null,
      pageId: "page-1",
    });
  });

  it("проверяет привязку по итоговой области", () => {
    expect(faqTargetIssue({ scope: "GLOBAL", categoryId: null, pageId: null })).toBeNull();
    expect(faqTargetIssue({ scope: "CATEGORY", categoryId: "cat-1", pageId: null })).toBeNull();
    expect(faqTargetIssue({ scope: "CATEGORY", categoryId: null, pageId: null })?.field).toBe(
      "categoryId",
    );
    expect(faqTargetIssue({ scope: "PAGE", categoryId: null, pageId: null })?.field).toBe(
      "pageId",
    );
  });

  it("нормализация не меняет валидную привязку", () => {
    const target = { scope: "PAGE" as const, categoryId: null, pageId: "page-1" };

    expect(normalizeFaqTarget(target)).toEqual(target);
  });
});

describe("схемы простых блоков", () => {
  it("преимущество: заголовок обязателен, иконка — ключ латиницей", () => {
    const parsed = v.safeParse(AdvantageCreateSchema, {
      title: "  Собственный парк  ",
      text: "  Без посредников.  ",
      icon: "  FLEET  ",
    });

    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    expect(parsed.output.title).toBe("Собственный парк");
    expect(parsed.output.text).toBe("Без посредников.");
    expect(parsed.output.icon).toBe("fleet");
    expect(parsed.output.sortOrder).toBe(10);

    expect(fields(AdvantageCreateSchema, { title: "" })).toContain("title");
    expect(fields(AdvantageCreateSchema, { title: "Парк", icon: "иконка" })).toContain("icon");
    expect(fields(AdvantageCreateSchema, { title: "Парк", icon: "fleet clock" })).toContain("icon");
  });

  it("PATCH преимущества не добавляет отсутствующие поля", () => {
    const parsed = v.safeParse(AdvantageUpdateSchema, { sortOrder: 30 });

    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    expect(parsed.output).toEqual({ sortOrder: 30 });
  });

  it("шаг: название обязательно, описание необязательно", () => {
    const parsed = v.safeParse(WorkStepCreateSchema, { title: "Заявка" });

    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    expect(parsed.output.text).toBeNull();
    expect(parsed.output.isPublished).toBe(true);

    expect(fields(WorkStepCreateSchema, { title: "З" })).toContain("title");
  });

  it("цифра: значение строкой от 1 символа, подпись обязательна", () => {
    const short = v.safeParse(TrustStatCreateSchema, { value: "4", unit: "часа", label: "средняя подача" });

    expect(short.success).toBe(true);
    if (!short.success) return;
    expect(short.output.value).toBe("4");
    expect(short.output.unit).toBe("часа");

    const custom = v.safeParse(TrustStatCreateSchema, { value: " 12+ ", label: "лет на рынке" });
    expect(custom.success).toBe(true);
    if (!custom.success) return;
    expect(custom.output.value).toBe("12+");
    expect(custom.output.unit).toBeNull();

    expect(fields(TrustStatCreateSchema, { value: "", label: "лет" })).toContain("value");
    expect(fields(TrustStatCreateSchema, { value: "12", label: "" })).toContain("label");
    expect(fields(TrustStatCreateSchema, { value: "12", unit: "x".repeat(21), label: "лет" })).toContain(
      "unit",
    );
  });
});

describe("схема отзыва", () => {
  const valid = {
    author: "Алексей Петров",
    text: "Подали машину вовремя.",
    rating: 5,
    sortOrder: 10,
    isPublished: true,
  };

  it("принимает отзыв и подставляет пустые необязательные поля", () => {
    const parsed = v.safeParse(ReviewCreateSchema, { author: "  Алексей  ", text: "  Хорошо.  " });

    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    expect(parsed.output.author).toBe("Алексей");
    expect(parsed.output.text).toBe("Хорошо.");
    expect(parsed.output.company).toBeNull();
    expect(parsed.output.rating).toBe(5);
    expect(parsed.output.isPublished).toBe(true);
  });

  it("оценка — целое от 1 до 5", () => {
    for (const rating of [0, 6, 4.5]) {
      expect(fields(ReviewCreateSchema, { ...valid, rating })).toContain("rating");
    }

    const parsed = v.safeParse(ReviewCreateSchema, { ...valid, rating: 4 });
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    expect(parsed.output.rating).toBe(4);
  });

  it("автор и текст обязательны, PATCH частичный", () => {
    expect(fields(ReviewCreateSchema, { ...valid, author: " " })).toContain("author");
    expect(fields(ReviewCreateSchema, { ...valid, text: "" })).toContain("text");

    const patch = v.safeParse(ReviewUpdateSchema, { rating: 3 });
    expect(patch.success).toBe(true);
    if (!patch.success) return;
    expect(patch.output).toEqual({ rating: 3 });
  });
});

describe("схема благодарственного письма", () => {
  it("требует заголовок и компанию", () => {
    const parsed = v.safeParse(ThankLetterCreateSchema, {
      title: "За сроки",
      company: "ООО «СтройМонтаж»",
    });

    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    expect(parsed.output.person).toBeNull();
    expect(parsed.output.image).toBeNull();
    expect(parsed.output.sortOrder).toBe(10);

    expect(fields(ThankLetterCreateSchema, { title: "", company: "ООО" })).toContain("title");
    expect(fields(ThankLetterCreateSchema, { title: "Письмо", company: "" })).toContain("company");
  });

  it("адрес скана — только публичный путь или HTTP(S)", () => {
    expect(
      fields(ThankLetterCreateSchema, {
        title: "За сроки",
        company: "ООО «СтройМонтаж»",
        image: "javascript:alert(1)",
      }),
    ).toContain("image");

    for (const image of ["/uploads/2026/11/22222222-3333-4444-8555-666666666666.webp", "https://cdn.example.ru/letter.webp"]) {
      expect(
        fields(ThankLetterCreateSchema, {
          title: "За сроки",
          company: "ООО «СтройМонтаж»",
          image,
        }),
      ).not.toContain("image");
    }
  });

  it("PATCH не добавляет отсутствующие поля", () => {
    const parsed = v.safeParse(ThankLetterUpdateSchema, { sortOrder: 20 });

    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    expect(parsed.output).toEqual({ sortOrder: 20 });
  });
});
