import * as v from "valibot";
import { optionalText, requiredText, slugField, sortOrderField } from "./catalog";
import { toFieldErrors, type FieldError } from "./errors";

/**
 * Схемы страниц сайта (`Page`) — одни для админ-формы и админ-API.
 *
 * Страница открывается по корневому адресу `/{slug}`, поэтому часть кодов занята
 * разделами сайта: `catalog`, `kontakty`, `stoimost` и т.п. перекрывают `app/pages/[slug].vue`.
 * Такие коды отклоняем на уровне схемы, чтобы администратор увидел ошибку у поля.
 * Услуги теперь тоже страницы: текст может лежать в `content` или `contentBottom`,
 * а привязанная техника — в `categoryIds`.
 */

const RESERVED_SLUGS: readonly string[] = [
  "admin",
  "api",
  "uploads",
  "catalog",
  "katalog",
  "uslugi",
  "kontakty",
  "stoimost",
  "_nuxt",
];
/** Посадочные вида техники жили по адресам `arenda-{вид}` — корневые страницы туда не пускаем. */
const LANDING_PREFIX = "arenda-";

const categoryIdsField = v.optional(
  v.pipe(
    v.array(v.pipe(v.string(), v.trim(), v.minLength(1), v.maxLength(100))),
    v.maxLength(100),
    v.check((ids) => new Set(ids).size === ids.length, "Категории не должны повторяться"),
  ),
);

const pageSlug = v.pipe(
  slugField(),
  v.check(
    (value) => !RESERVED_SLUGS.includes(value),
    "Этот адрес занят разделом сайта — выберите другой код",
  ),
  v.check(
    (value) => !value.startsWith(LANDING_PREFIX),
    "Адреса посадочных страниц начинаются с «arenda-» — выберите другой код",
  ),
);

const pageFields = {
  slug: pageSlug,
  title: requiredText(200, "заголовок страницы"),
  description: optionalText(500, "краткое описание"),
  image: optionalText(500, "адрес изображения"),
  content: optionalText(100_000, "текст страницы"),
  contentBottom: optionalText(100_000, "нижний текст"),
  seoTitle: optionalText(255, "SEO-заголовок"),
  seoDescription: optionalText(300, "SEO-описание"),
  seoText: optionalText(20_000, "SEO-текст"),
  showOnHome: v.boolean("Показ на главной — да или нет"),
  categoryIds: categoryIdsField,
  sortOrder: sortOrderField,
  isPublished: v.boolean("Публикация — да или нет"),
};

export const PageCreateSchema = v.object({
  ...pageFields,
  showOnHome: v.optional(pageFields.showOnHome, false),
  sortOrder: v.optional(sortOrderField, 10),
  isPublished: v.optional(pageFields.isPublished, true),
});

/** `partial`: PATCH присылает только изменённые поля, остальные Prisma не трогает. */
export const PageUpdateSchema = v.partial(v.object(pageFields));

export type PageCreateInput = v.InferOutput<typeof PageCreateSchema>;
export type PageUpdateInput = v.InferOutput<typeof PageUpdateSchema>;

export type AdminPageFieldError = FieldError;

export const toAdminPageFieldErrors = toFieldErrors;
