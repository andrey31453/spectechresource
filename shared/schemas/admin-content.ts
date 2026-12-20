import * as v from "valibot";
import { isBannerImageUrl as isSafeImageUrl } from "#shared/utils/banners";
import { optionalText, requiredText, sortOrderField } from "./catalog";
import { toFieldErrors, type FieldError } from "./errors";

/**
 * Схемы контентных блоков — одни для админ-форм и админ-API.
 *
 * FAQ один и тот же для трёх мест: `GLOBAL` — главная и запасной вариант для посадочных,
 * `CATEGORY` — страница категории, `PAGE` — страница сайта. Привязка хранится одной
 * ссылкой: `CATEGORY` → `categoryId`, `PAGE` → `pageId`, `GLOBAL` — без ссылок.
 *
 * Отзывы и благодарственные письма — плоские списки с порядком и публикацией
 * (страница «О компании»).
 */

export const FAQ_SCOPES = ["GLOBAL", "CATEGORY", "PAGE"] as const;

export type FaqScopeName = (typeof FAQ_SCOPES)[number];

export const FAQ_SCOPE_LABELS: Record<FaqScopeName, string> = {
  GLOBAL: "Общий — главная и запасной для страниц",
  CATEGORY: "Категория",
  PAGE: "Страница",
};

const isPublishedField = v.boolean("Публикация — да или нет");

// ───────────────────────────────── FAQ ─────────────────────────────────

const faqFields = {
  scope: v.picklist(FAQ_SCOPES, "Неизвестная область показа"),
  categoryId: optionalText(40, "категория"),
  pageId: optionalText(40, "страница"),
  question: requiredText(300, "вопрос"),
  answer: requiredText(3000, "ответ"),
  sortOrder: sortOrderField,
  isPublished: isPublishedField,
};

export interface FaqTarget {
  scope: FaqScopeName;
  categoryId: string | null;
  pageId: string | null;
}

/** Область требует привязки: `CATEGORY` — категория, `PAGE` — страница. */
export function faqTargetIssue(target: FaqTarget): FieldError | null {
  if (target.scope === "CATEGORY") {
    return target.categoryId ? null : { field: "categoryId", message: "Выберите категорию" };
  }

  if (target.scope === "PAGE") {
    return target.pageId ? null : { field: "pageId", message: "Выберите страницу" };
  }

  return null;
}

/** Лишние привязки не храним: у общего вопроса — ни категории, ни страницы. */
export function normalizeFaqTarget<T extends FaqTarget>(target: T): T {
  return {
    ...target,
    categoryId: target.scope === "CATEGORY" ? (target.categoryId ?? null) : null,
    pageId: target.scope === "PAGE" ? (target.pageId ?? null) : null,
  };
}

/**
 * `PATCH` приходит частичным: недостающие привязки берём из сохранённой записи,
 * иначе смена области не пройдёт проверку. `undefined` — «не меняли», `null` — «очистили».
 */
export function mergeFaqTarget(existing: FaqTarget, patch: Partial<FaqTarget>): FaqTarget {
  return normalizeFaqTarget({
    scope: patch.scope ?? existing.scope,
    categoryId: patch.categoryId === undefined ? existing.categoryId : patch.categoryId,
    pageId: patch.pageId === undefined ? existing.pageId : patch.pageId,
  });
}

export const FaqCreateSchema = v.pipe(
  v.object({
    ...faqFields,
    sortOrder: v.optional(sortOrderField, 10),
    isPublished: v.optional(isPublishedField, true),
  }),
  v.transform(normalizeFaqTarget),
  v.forward(
    v.check((item) => item.scope !== "CATEGORY" || Boolean(item.categoryId), "Выберите категорию"),
    ["categoryId"],
  ),
  v.forward(
    v.check((item) => item.scope !== "PAGE" || Boolean(item.pageId), "Выберите страницу"),
    ["pageId"],
  ),
);

/** `partial` без transform: итоговые привязки проверяет хэндлер после слияния с записью. */
export const FaqUpdateSchema = v.partial(v.object(faqFields));

// ──────────────────────────────── Отзывы ────────────────────────────────

const ratingField = v.pipe(
  v.number("Оценка — число от 1 до 5"),
  v.integer("Оценка — целое число"),
  v.minValue(1, "Оценка — от 1 до 5"),
  v.maxValue(5, "Оценка — от 1 до 5"),
);

const reviewFields = {
  author: requiredText(120, "автор отзыва"),
  company: optionalText(160, "компания"),
  position: optionalText(160, "должность"),
  text: requiredText(2000, "текст отзыва"),
  rating: ratingField,
  source: optionalText(120, "источник"),
  reviewDate: optionalText(60, "дата отзыва"),
  sortOrder: sortOrderField,
  isPublished: isPublishedField,
};

export const ReviewCreateSchema = v.object({
  ...reviewFields,
  rating: v.optional(ratingField, 5),
  sortOrder: v.optional(sortOrderField, 10),
  isPublished: v.optional(isPublishedField, true),
});

export const ReviewUpdateSchema = v.partial(v.object(reviewFields));

// ──────────────────────── Благодарственные письма ────────────────────────

const scanImageField = v.pipe(
  optionalText(500, "адрес скана"),
  v.check(
    (value) => value === null || isSafeImageUrl(value),
    "Укажите /uploads/… или HTTP(S)-адрес",
  ),
);

const thankLetterFields = {
  title: requiredText(200, "заголовок письма"),
  company: requiredText(200, "компания-отправитель"),
  person: optionalText(200, "подписант"),
  excerpt: optionalText(2000, "текст письма"),
  image: scanImageField,
  letterDate: optionalText(60, "дата письма"),
  sortOrder: sortOrderField,
  isPublished: isPublishedField,
};

export const ThankLetterCreateSchema = v.object({
  ...thankLetterFields,
  sortOrder: v.optional(sortOrderField, 10),
  isPublished: v.optional(isPublishedField, true),
});

export const ThankLetterUpdateSchema = v.partial(v.object(thankLetterFields));

// ──────────────────────────────── Типы ────────────────────────────────

export type FaqCreateInput = v.InferOutput<typeof FaqCreateSchema>;
export type FaqUpdateInput = v.InferOutput<typeof FaqUpdateSchema>;
export type ReviewCreateInput = v.InferOutput<typeof ReviewCreateSchema>;
export type ReviewUpdateInput = v.InferOutput<typeof ReviewUpdateSchema>;
export type ThankLetterCreateInput = v.InferOutput<typeof ThankLetterCreateSchema>;
export type ThankLetterUpdateInput = v.InferOutput<typeof ThankLetterUpdateSchema>;

export type AdminContentFieldError = FieldError;

export const toAdminContentFieldErrors = toFieldErrors;
