import * as v from "valibot";
import { normalizePhone } from "#shared/utils/phone";
import { toFieldErrors, type FieldError } from "./errors";

/**
 * Схема заявки — одна для формы (клиент) и для `POST /api/leads` (сервер).
 * Ошибки сформулированы по-русски и годятся для показа у поля.
 */

/** Откуда пришла заявка: блоки формы на сайте. `tender` — страница «Закупки». */
export const LEAD_PLACES = [
  "hero",
  "callback",
  "landing-form",
  "equipment",
  "contacts",
  "footer",
  "tender",
] as const;

export type LeadPlace = (typeof LEAD_PLACES)[number];

/** Тип запроса на странице «Закупки»: цена до публикации либо приглашение по процедуре. */
export const LEAD_REQUEST_TYPES = ["price", "invitation"] as const;

export type LeadRequestType = (typeof LEAD_REQUEST_TYPES)[number];

export const LEAD_REQUEST_TYPE_LABELS: Record<LeadRequestType, string> = {
  price: "Запрос цены (КП / НМЦК)",
  invitation: "Приглашение к участию",
};

export function leadRequestTypeLabel(value: string): string {
  return LEAD_REQUEST_TYPE_LABELS[value as LeadRequestType] ?? value;
}

const MAX = {
  name: 80,
  email: 254,
  comment: 2000,
  pageTitle: 200,
  url: 2048,
  utm: 200,
  categorySlug: 80,
  organization: 200,
  purchaseRef: 2048,
} as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
const CATEGORY_SLUG_RE = /^[a-z0-9-]{1,80}$/;

/** Пустая строка от клиента — это «поле не заполнено», а не значение. */
function optionalText(max: number, message: string) {
  return v.optional(
    v.pipe(
      v.nullish(v.string()),
      v.transform((value) => {
        const text = typeof value === "string" ? value.trim() : "";
        return text === "" ? null : text;
      }),
      v.check((value) => value === null || value.length <= max, message),
    ),
    null,
  );
}

const emailField = v.pipe(
  optionalText(MAX.email, `E-mail — не больше ${MAX.email} символов`),
  v.check((value) => value === null || EMAIL_RE.test(value), "Проверьте e-mail: нужен вид name@example.ru"),
);

const categorySlugField = v.optional(
  v.pipe(
    v.nullish(v.string()),
    v.transform((value) => {
      const text = typeof value === "string" ? value.trim() : "";
      return text === "" ? null : text;
    }),
    v.check(
      (value) => value === null || CATEGORY_SLUG_RE.test(value),
      "Некорректный код категории",
    ),
  ),
  null,
);

/** Тип запроса по закупке: пустая строка — «не выбран», значение проверяем по списку. */
const requestTypeField = v.optional(
  v.pipe(
    v.nullish(v.string()),
    v.transform((value) => {
      const text = typeof value === "string" ? value.trim() : "";
      return text === "" ? null : text;
    }),
    v.check(
      (value) => value === null || LEAD_REQUEST_TYPES.includes(value as LeadRequestType),
      "Неизвестный тип запроса",
    ),
    v.transform((value) => (value === null ? null : (value as LeadRequestType))),
  ),
  null,
);

const DATE_ONLY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Дата без времени (`ГГГГ-ММ-ДД`) — «срок ответа» заказчика; пустая — `null`. */
function isRealDate(value: string): boolean {
  const match = DATE_ONLY_RE.exec(value);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));

  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

const responseDeadlineField = v.optional(
  v.pipe(
    v.nullish(v.string()),
    v.transform((value) => (typeof value === "string" ? value.trim() : "")),
    v.check((value) => value === "" || isRealDate(value), "Срок ответа — в формате ГГГГ-ММ-ДД"),
    v.transform((value) => (value === "" ? null : value)),
  ),
  null,
);

export const LeadSchema = v.pipe(v.object({
  name: v.pipe(
    optionalText(MAX.name, `Имя — не больше ${MAX.name} символов`),
    v.check((value) => value === null || value.length >= 2, "Имя — минимум 2 символа"),
  ),
  phone: v.pipe(
    optionalText(32, "Телефон — не больше 32 символов"),
    v.transform((value) => (value === null ? null : normalizePhone(value))),
    v.check((value) => value === null || /^\+7\d{10}$/.test(value), "Телефон в формате +7 (999) 123-45-67"),
  ),
  email: emailField,
  comment: optionalText(MAX.comment, `Комментарий — не больше ${MAX.comment} символов`),
  /** Поля страницы «Закупки» (place = "tender"): необязательны для других форм. */
  requestType: requestTypeField,
  organization: optionalText(MAX.organization, `Организация — не больше ${MAX.organization} символов`),
  purchaseRef: optionalText(MAX.purchaseRef, `Номер или ссылка на закупку — не больше ${MAX.purchaseRef} символов`),
  responseDeadline: responseDeadlineField,
  consent: v.literal(true, "Без согласия на обработку персональных данных заявку принять нельзя"),
  place: v.picklist(LEAD_PLACES, "Неизвестное место формы"),
  pageUrl: v.pipe(
    v.string("Не передан адрес страницы"),
    v.trim(),
    v.maxLength(MAX.url, `Адрес страницы — не больше ${MAX.url} символов`),
    v.regex(/^https?:\/\/\S+$/i, "Адрес страницы должен начинаться с http:// или https://"),
  ),
  pageTitle: optionalText(MAX.pageTitle, `Заголовок страницы — не больше ${MAX.pageTitle} символов`),
  sourceLabel: optionalText(300, "Источник — не больше 300 символов"),
  sourceButton: optionalText(300, "Кнопка — не больше 300 символов"),
  referer: optionalText(MAX.url, `Referer — не больше ${MAX.url} символов`),
  utmSource: optionalText(MAX.utm, `utm_source — не больше ${MAX.utm} символов`),
  utmMedium: optionalText(MAX.utm, `utm_medium — не больше ${MAX.utm} символов`),
  utmCampaign: optionalText(MAX.utm, `utm_campaign — не больше ${MAX.utm} символов`),
  utmContent: optionalText(MAX.utm, `utm_content — не больше ${MAX.utm} символов`),
  utmTerm: optionalText(MAX.utm, `utm_term — не больше ${MAX.utm} символов`),
  /** Категория передаётся кодом (slug), а не id: клиент не знает внутренних id. */
  categorySlug: categorySlugField,
  productId: optionalText(100, "Некорректный идентификатор товара"),
  /** Идемпотентность: один и тот же идентификатор не создаёт второй лид. */
  requestId: v.pipe(v.string("Не передан идентификатор запроса"), v.uuid("Некорректный идентификатор запроса")),
  /** Ловушка для ботов: люди это поле не видят и не заполняют. */
  honeypot: v.optional(
    v.pipe(
      v.nullish(v.string()),
      v.transform((value) => (typeof value === "string" ? value.trim() : "")),
    ),
    "",
  ),
}),
  v.forward(
    v.partialCheck([["phone"], ["email"]], (input) => input.phone !== null || input.email !== null, "Укажите телефон или e-mail"),
    ["phone"],
  ),
  /**
   * Заявка по закупке требует три поля: тип запроса, организацию и рабочий e-mail.
   * Проверяем на уровне объекта и адресуем ошибку конкретному полю, а не форме целиком.
   */
  v.forward(
    v.check(
      (input) => input.place !== "tender" || input.requestType !== null,
      "Выберите тип запроса — цену или приглашение к участию",
    ),
    ["requestType"],
  ),
  v.forward(
    v.check(
      (input) => input.place !== "tender" || input.organization !== null,
      "Укажите организацию заказчика",
    ),
    ["organization"],
  ),
  v.forward(
    v.check(
      (input) => input.place !== "tender" || input.email !== null,
      "Для заявки по закупке укажите рабочий e-mail",
    ),
    ["email"],
  ),
);

export type LeadInput = v.InferOutput<typeof LeadSchema>;

export type LeadFieldError = FieldError;

/** Ошибки valibot → плоский список для ответа API и подсветки полей в форме. */
export const toLeadFieldErrors = toFieldErrors;
