/**
 * Реестр шорткодов: единый список для сервера, клиента и админки.
 *
 * Две формы записи, одна модель: `block` — `[[Имя …]] … [[/Имя]]` с телом и подблоками;
 * `leaf` — `[имя:значение]` одной строкой без тела (кнопка, плашка). Обе дают одну часть `ContentPart`.
 * Код блочных компонентов — `app/components/view-components/<component>.vue`, грузится лениво.
 */

import { isBannerImageUrl } from "#shared/utils/banners";
import { renderMarkdown } from "#shared/utils/markdown";
import { matchCloseTag, matchOpenTag, parseShortcodeAttrs } from "#shared/utils/shortcodes";

export type ViewComponentKind = "block" | "leaf";

/** Документация поля-строки для админки (у листовых — поле `value`). */
export interface ViewComponentFieldDoc {
  key: string;
  title: string;
  required: boolean;
  description: string;
}

/** Документация именованного подблока для админки. */
export interface ViewComponentBlockDoc {
  name: string;
  description: string;
  attrs: string;
}

export interface ViewComponentMeta {
  /** Токен шорткода: `InteractiveImages`, `lead-button`, `badge`. */
  name: string;
  /** Имя файла компонента в `app/components/view-components`. */
  component: string;
  kind: ViewComponentKind;
  title: string;
  summary: string;
  fields: ViewComponentFieldDoc[];
  blocks: ViewComponentBlockDoc[];
  /** Готовый пример вставки, который администратор копирует и правит. */
  example: string;
}

export type ViewComponentParseResult =
  | { ok: true; data: unknown }
  | { ok: false; message: string };

export interface BlockComponentDefinition extends ViewComponentMeta {
  kind: "block";
  parseBlock(attrs: Record<string, string>, body: string): ViewComponentParseResult;
}

export interface LeafComponentDefinition extends ViewComponentMeta {
  kind: "leaf";
  parseLeaf(value: string): ViewComponentParseResult;
}

export type ViewComponentDefinition = BlockComponentDefinition | LeafComponentDefinition;

/** Лимиты защищают от гигантских тел и опечаток. */
export const MAX_INTERACTIVE_IMAGES = 30;
export const MAX_TOOLTIPS_PER_IMAGE = 20;
const MAX_LEAF_LENGTH = 80;

// ─────────────────────────── InteractiveImages ───────────────────────────

export interface InteractiveImagesTooltip {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  title: string;
  html: string;
}

export interface InteractiveImagesCard {
  image: string;
  alt: string | null;
  title: string | null;
  text: string | null;
  tooltips: InteractiveImagesTooltip[];
}

export interface InteractiveImagesData {
  columns: number;
  cards: InteractiveImagesCard[];
}

const COORDS_RE = /^(\d{1,3}(?:\.\d{1,2})?),(\d{1,3}(?:\.\d{1,2})?),(\d{1,3}(?:\.\d{1,2})?),(\d{1,3}(?:\.\d{1,2})?)$/;
const CARD_KEYS = new Set(["image", "alt", "title", "text"]);
const TOOLTIP_KEYS = new Set(["coords", "title", "description"]);

function parseTooltipAttrs(raw: string): { ok: true; attrs: Record<string, string> } | { ok: false; message: string } {
  try {
    return { ok: true, attrs: parseShortcodeAttrs(raw) };
  } catch (error) {
    return { ok: false, message: (error as Error).message };
  }
}

function parseTooltipCoords(value: string): number[] | null {
  const match = COORDS_RE.exec(value);
  if (!match) return null;

  const coords = [match[1]!, match[2]!, match[3]!, match[4]!].map(Number);
  const [x1, y1, x2, y2] = coords as [number, number, number, number];

  if (coords.some((item) => item < 0 || item > 100)) return null;
  if (x1 >= x2 || y1 >= y2) return null;

  return coords;
}

/** Тултип из готовых атрибутов и текста (тело блока или атрибут `description`). */
function buildTooltip(
  attrs: Record<string, string>,
  text: string,
): { ok: true; data: InteractiveImagesTooltip } | { ok: false; message: string } {
  for (const key of Object.keys(attrs)) {
    if (!TOOLTIP_KEYS.has(key)) return { ok: false, message: `Тултип: неизвестный атрибут «${key}»` };
  }

  const coordsRaw = attrs.coords;
  if (!coordsRaw) return { ok: false, message: "Тултип: укажите coords=x1,y1,x2,y2" };

  const coords = parseTooltipCoords(coordsRaw);
  if (!coords) return { ok: false, message: `Тултип: coords «${coordsRaw}» — четыре числа 0–100 через запятую без пробелов` };

  const title = (attrs.title ?? "").trim();
  if (!title) return { ok: false, message: "Тултип: укажите заголовок title" };

  const [x1, y1, x2, y2] = coords as [number, number, number, number];

  return { ok: true, data: { x1, y1, x2, y2, title, html: renderMarkdown(text.trim()) } };
}

function parseInteractiveImages(
  attrs: Record<string, string>,
  body: string,
): ViewComponentParseResult {
  for (const key of Object.keys(attrs)) {
    if (key !== "columns") return { ok: false, message: `Неизвестный атрибут «${key}»` };
  }

  let columns = 3;
  if (attrs.columns !== undefined) {
    const value = Number(attrs.columns);
    if (!Number.isInteger(value) || value < 1 || value > 4) {
      return { ok: false, message: "columns — целое число от 1 до 4" };
    }
    columns = value;
  }

  const cards: InteractiveImagesCard[] = [];
  let current: InteractiveImagesCard | null = null;

  const pushCard = () => {
    if (current) cards.push(current);
    current = null;
  };

  const lines = body.replace(/\r\n/g, "\n").split("\n");
  let index = 0;
  while (index < lines.length) {
    const line = (lines[index] ?? "").trim();
    if (!line) {
      index += 1;
      continue;
    }

    const tooltipOpen = matchOpenTag(line);
    if (tooltipOpen?.name === "tooltip") {
      if (!current) return { ok: false, message: "Тултип должен идти после строки image:" };
      if (current.tooltips.length >= MAX_TOOLTIPS_PER_IMAGE) {
        return { ok: false, message: `Не больше ${MAX_TOOLTIPS_PER_IMAGE} тултипов на изображение` };
      }

      const parsedAttrs = parseTooltipAttrs(tooltipOpen.attrs);
      if (!parsedAttrs.ok) return parsedAttrs;

      // `description` — короткий текст атрибутом (без закрывающего тега); иначе текст в теле блока.
      if (parsedAttrs.attrs.description !== undefined) {
        const tooltip = buildTooltip(parsedAttrs.attrs, parsedAttrs.attrs.description);
        if (!tooltip.ok) return tooltip;
        current.tooltips.push(tooltip.data);
        index += 1;
        continue;
      }

      let end = -1;
      for (let cursor = index + 1; cursor < lines.length; cursor += 1) {
        if (matchCloseTag(lines[cursor] ?? "")?.name === "tooltip") {
          end = cursor;
          break;
        }
      }
      if (end === -1) return { ok: false, message: "Не закрыт блок [[tooltip]]" };

      const tooltip = buildTooltip(parsedAttrs.attrs, lines.slice(index + 1, end).join("\n"));
      if (!tooltip.ok) return tooltip;

      current.tooltips.push(tooltip.data);
      index = end + 1;
      continue;
    }

    if (line.startsWith("[[")) {
      return { ok: false, message: `Неизвестная строка «${line}»` };
    }

    const kv = /^([A-Za-z][A-Za-z0-9]*)\s*:\s*(.*)$/.exec(line);
    if (!kv) return { ok: false, message: `Неизвестная строка «${line}»` };

    const key = kv[1]!;
    const value = kv[2]!.trim();

    if (!CARD_KEYS.has(key)) return { ok: false, message: `Неизвестный ключ «${key}»` };

    if (key === "image") {
      pushCard();
      if (cards.length >= MAX_INTERACTIVE_IMAGES) {
        return { ok: false, message: `Не больше ${MAX_INTERACTIVE_IMAGES} изображений` };
      }
      if (!value) return { ok: false, message: "image: укажите адрес изображения" };
      if (!isBannerImageUrl(value)) return { ok: false, message: "image: укажите /uploads/… или HTTP(S)-адрес" };
      current = { image: value, alt: null, title: null, text: null, tooltips: [] };
    } else {
      if (!current) return { ok: false, message: `Строка ${key}: должна идти после image:` };
      if (key === "alt") current.alt = value || null;
      else if (key === "title") current.title = value || null;
      else current.text = value || null;
    }

    index += 1;
  }

  pushCard();

  if (!cards.length) return { ok: false, message: "Добавьте хотя бы одно изображение (строка image:)" };

  return { ok: true, data: { columns, cards } satisfies InteractiveImagesData };
}

const INTERACTIVE_IMAGES_EXAMPLE = `[[InteractiveImages columns=3]]

image: /uploads/2026/12/samosval-sneg.jpg
alt: Самосвал для вывоза снега
title: Самосвал
text: Вывозит снег с парковок и стройплощадок, кузов до 20 м³.

[[tooltip coords=18,12,46,38 title=Кузов]]
Цельнометаллический, разгружается назад. Вмещает **до 20 м³**.
[[/tooltip]]

[[tooltip coords=52,46,84,78 title="Полный привод" description="Идёт по снегу и наледи."]]

image: /uploads/2026/12/pogruzchik-frontalny.jpg
alt: Фронтальный погрузчик
title: Фронтальный погрузчик
text: Грузит снег в самосвал прямо на объекте.

[[tooltip coords=24,34,52,66 title=Ковш description="Объём 1,5 м³."]]

[[/InteractiveImages]]`;

export const INTERACTIVE_IMAGES: BlockComponentDefinition = {
  name: "InteractiveImages",
  component: "InteractiveImages",
  kind: "block",
  title: "Изображения с тултипами",
  summary:
    "Сетка изображений с подписями. На каждом изображении можно отметить зоны-тултипы: при наведении или фокусе показывается заголовок и текст.",
  fields: [
    { key: "image", title: "Адрес изображения", required: true, description: "Начинает новую карточку. /uploads/… или HTTP(S)-адрес." },
    { key: "alt", title: "Alt-текст", required: false, description: "Описание изображения для доступности." },
    { key: "title", title: "Заголовок карточки", required: false, description: "Одна строка под изображением." },
    { key: "text", title: "Описание карточки", required: false, description: "Одна строка под заголовком." },
  ],
  blocks: [
    {
      name: "tooltip",
      description: "Зона-прямоугольник поверх изображения с заголовком и текстом (markdown). Текст — в теле блока или кратко атрибутом description.",
      attrs: "coords=x1,y1,x2,y2 title=«Заголовок» [description=«Краткий текст»] — координаты в процентах от размера изображения, без пробелов",
    },
  ],
  example: INTERACTIVE_IMAGES_EXAMPLE,
  parseBlock: parseInteractiveImages,
};

// ─────────────────────────── BeforeAfter ───────────────────────────

export interface BeforeAfterData {
  before: string;
  beforeAlt: string | null;
  after: string;
  afterAlt: string | null;
  beforeLabel: string;
  afterLabel: string;
  caption: string | null;
  stepsTitle: string | null;
  steps: string[];
  cta: string | null;
  kicker: string | null;
  title: string | null;
  lead: string | null;
}

const BEFORE_AFTER_KEYS = new Set(["before", "after", "beforeAlt", "afterAlt", "caption", "step"]);
const BEFORE_AFTER_ATTRS = new Set(["beforeLabel", "afterLabel", "stepsTitle", "cta", "kicker", "title", "lead"]);
const MAX_BEFORE_AFTER_STEPS = 8;
const MAX_BEFORE_AFTER_LABEL = 24;
const MAX_BEFORE_AFTER_LEAD = 600;

function parseBeforeAfter(
  attrs: Record<string, string>,
  body: string,
): ViewComponentParseResult {
  for (const key of Object.keys(attrs)) {
    if (!BEFORE_AFTER_ATTRS.has(key)) return { ok: false, message: `Неизвестный атрибут «${key}»` };
  }

  const beforeLabel = (attrs.beforeLabel ?? "ДО").trim() || "ДО";
  const afterLabel = (attrs.afterLabel ?? "ПОСЛЕ").trim() || "ПОСЛЕ";
  if (beforeLabel.length > MAX_BEFORE_AFTER_LABEL || afterLabel.length > MAX_BEFORE_AFTER_LABEL) {
    return { ok: false, message: `Подписи — не больше ${MAX_BEFORE_AFTER_LABEL} символов` };
  }

  const stepsTitle = (attrs.stepsTitle ?? "").trim() || null;
  const cta = (attrs.cta ?? "").trim() || null;
  const kicker = (attrs.kicker ?? "").trim() || null;
  const title = (attrs.title ?? "").trim() || null;
  const lead = (attrs.lead ?? "").trim() || null;
  if (lead && lead.length > MAX_BEFORE_AFTER_LEAD) {
    return { ok: false, message: `lead — не больше ${MAX_BEFORE_AFTER_LEAD} символов` };
  }

  let before: string | null = null;
  let beforeAlt: string | null = null;
  let after: string | null = null;
  let afterAlt: string | null = null;
  let caption: string | null = null;
  const steps: string[] = [];

  const lines = body.replace(/\r\n/g, "\n").split("\n");
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith("[[")) return { ok: false, message: `Неизвестная строка «${line}»` };

    const kv = /^([A-Za-z][A-Za-z0-9]*)\s*:\s*(.*)$/.exec(line);
    if (!kv) return { ok: false, message: `Неизвестная строка «${line}»` };

    const key = kv[1]!;
    const value = kv[2]!.trim();
    if (!BEFORE_AFTER_KEYS.has(key)) return { ok: false, message: `Неизвестный ключ «${key}»` };

    if (key === "before" || key === "after") {
      if (!value) return { ok: false, message: `${key}: укажите адрес изображения` };
      if (!isBannerImageUrl(value)) return { ok: false, message: `${key}: укажите /uploads/… или HTTP(S)-адрес` };
      if (key === "before") before = value;
      else after = value;
    } else if (key === "beforeAlt") {
      beforeAlt = value || null;
    } else if (key === "afterAlt") {
      afterAlt = value || null;
    } else if (key === "caption") {
      caption = value || null;
    } else {
      if (!value) return { ok: false, message: "step: укажите текст пункта" };
      if (steps.length >= MAX_BEFORE_AFTER_STEPS) return { ok: false, message: `Не больше ${MAX_BEFORE_AFTER_STEPS} пунктов` };
      steps.push(value);
    }
  }

  if (!before) return { ok: false, message: "Добавьте кадр «до» (строка before:)" };
  if (!after) return { ok: false, message: "Добавьте кадр «после» (строка after:)" };

  return {
    ok: true,
    data: {
      before,
      beforeAlt,
      after,
      afterAlt,
      beforeLabel,
      afterLabel,
      caption,
      stepsTitle,
      steps,
      cta,
      kicker,
      title,
      lead,
    } satisfies BeforeAfterData,
  };
}

const BEFORE_AFTER_EXAMPLE = `[[BeforeAfter kicker="Результат" title="Парковка до и после вывоза снега" lead="Двигайте ползунок: слева площадка после снегопада, справа — после вывоза снега." stepsTitle="Что происходит между кадрами" cta="Заказать вывоз снега с парковки"]]

before: /uploads/2026/12/parkovka-do-full.webp
beforeAlt: Парковка до уборки: машины под снегом, вдоль проезда снежные валы
after: /uploads/2026/12/parkovka-posle-full.webp
afterAlt: Та же парковка после вывоза снега: чистый асфальт и видимая разметка
caption: Парковка торгового центра: до и после вывоза снега.
step: погрузчик собирает валы и грузит снег в самосвалы
step: самосвалы вывозят снег на снегоплавильный полигон
step: асфальт и разметка свободны, парковку можно открывать

[[/BeforeAfter]]`;

export const BEFORE_AFTER: BlockComponentDefinition = {
  name: "BeforeAfter",
  component: "BeforeAfter",
  kind: "block",
  title: "Кадры «до и после»",
  summary:
    "Сравнение двух кадров ползунком: слева исходная площадка, справа результат. Сверху — кикер с жёлтой полосой, заголовок и подводка; сбоку — список шагов между кадрами и кнопка заявки.",
  fields: [
    { key: "before", title: "Кадр «до»", required: true, description: "Начинает сравнение. /uploads/… или HTTP(S)-адрес." },
    { key: "after", title: "Кадр «после»", required: true, description: "Второй кадр. /uploads/… или HTTP(S)-адрес." },
    { key: "beforeAlt", title: "Alt кадра «до»", required: false, description: "Описание изображения для доступности." },
    { key: "afterAlt", title: "Alt кадра «после»", required: false, description: "Описание изображения для доступности." },
    { key: "caption", title: "Подпись под кадром", required: false, description: "Одна строка под ползунком." },
    { key: "step", title: "Пункт списка", required: false, description: "Один пункт «что происходит между кадрами»; повторяется." },
  ],
  blocks: [],
  example: BEFORE_AFTER_EXAMPLE,
  parseBlock: parseBeforeAfter,
};

// ─────────────────────────── SnowCalculator ───────────────────────────

export interface SnowCalculatorData {
  /** Заголовок блока (h2 на тёмной полосе). */
  title: string;
  /** Подводка под заголовком. */
  lead: string;
  /** Объём кузова самосвала, м³. */
  truckVolume: number;
  /** Число самосвалов в одной подаче. */
  trucksPerBatch: number;
  /** Подпись кнопки; к объёму дописывается «<объём> м³». */
  cta: string;
}

const SNOW_CALCULATOR_ATTRS = new Set(["title", "lead", "truckVolume", "trucksPerBatch", "cta"]);
const MAX_SNOW_TITLE_LENGTH = 120;
const MAX_SNOW_LEAD_LENGTH = 320;
const MAX_SNOW_CTA_LENGTH = 60;
const DEFAULT_SNOW_TITLE = "Сколько снега и сколько самосвалов нужно";
const DEFAULT_SNOW_LEAD =
  "Укажите площадь и высоту снега — калькулятор посчитает объём и число рейсов самосвала, чтобы понимать масштаб работ до звонка.";

function parseIntAttr(
  raw: string | undefined,
  fallback: number,
  min: number,
  max: number,
  key: string,
): { ok: true; value: number } | { ok: false; message: string } {
  if (raw === undefined) return { ok: true, value: fallback };
  const value = Number(raw);
  if (!Number.isInteger(value) || value < min || value > max) {
    return { ok: false, message: `${key} — целое число от ${min} до ${max}` };
  }
  return { ok: true, value };
}

function parseSnowCalculator(
  attrs: Record<string, string>,
  body: string,
): ViewComponentParseResult {
  for (const key of Object.keys(attrs)) {
    if (!SNOW_CALCULATOR_ATTRS.has(key)) return { ok: false, message: `Неизвестный атрибут «${key}»` };
  }
  if (body.trim()) return { ok: false, message: "Тело не нужно: настройки задаются атрибутами" };

  const title = (attrs.title ?? DEFAULT_SNOW_TITLE).trim() || DEFAULT_SNOW_TITLE;
  if (title.length > MAX_SNOW_TITLE_LENGTH) return { ok: false, message: `title — не больше ${MAX_SNOW_TITLE_LENGTH} символов` };
  if (/[[\]]/.test(title)) return { ok: false, message: "title: уберите квадратные скобки" };

  const lead = (attrs.lead ?? DEFAULT_SNOW_LEAD).trim();
  if (lead.length > MAX_SNOW_LEAD_LENGTH) return { ok: false, message: `lead — не больше ${MAX_SNOW_LEAD_LENGTH} символов` };
  if (/[[\]]/.test(lead)) return { ok: false, message: "lead: уберите квадратные скобки" };

  const truckVolume = parseIntAttr(attrs.truckVolume, 20, 1, 100, "truckVolume");
  if (!truckVolume.ok) return truckVolume;

  const trucksPerBatch = parseIntAttr(attrs.trucksPerBatch, 10, 1, 50, "trucksPerBatch");
  if (!trucksPerBatch.ok) return trucksPerBatch;

  const cta = (attrs.cta ?? "Получить цену на").trim() || "Получить цену на";
  if (cta.length > MAX_SNOW_CTA_LENGTH) return { ok: false, message: `cta — не больше ${MAX_SNOW_CTA_LENGTH} символов` };
  if (/[[\]]/.test(cta)) return { ok: false, message: "cta: уберите квадратные скобки" };

  return {
    ok: true,
    data: { title, lead, truckVolume: truckVolume.value, trucksPerBatch: trucksPerBatch.value, cta } satisfies SnowCalculatorData,
  };
}

const SNOW_CALCULATOR_EXAMPLE = `[[SnowCalculator title="Сколько снега и сколько самосвалов нужно" lead="Укажите площадь и высоту снега — калькулятор посчитает объём и число рейсов самосвала." truckVolume=20 trucksPerBatch=10 cta="Получить цену на"]]
[[/SnowCalculator]]`;

export const SNOW_CALCULATOR: BlockComponentDefinition = {
  name: "SnowCalculator",
  component: "SnowCalculator",
  kind: "block",
  title: "Калькулятор снега",
  summary:
    "Тёмная полоса с заголовком и подводкой: по площади и высоте снега считает объём, число рейсов самосвала и подач. Тело не нужно; атрибуты — заголовок (title), подводка (lead), объём кузова (truckVolume), число машин в подаче (trucksPerBatch), подпись кнопки (cta).",
  fields: [],
  blocks: [],
  example: SNOW_CALCULATOR_EXAMPLE,
  parseBlock: parseSnowCalculator,
};

// ─────────────────────────── SeasonContract ───────────────────────────

export interface SeasonContractData {
  /** Кикер полосы (тёмный тон), по умолчанию «Договор на сезон». */
  kicker: string;
  /** Заголовок блока (h2 на тёмной полосе). */
  title: string;
  /** Подводка под заголовком. */
  lead: string | null;
  /** Заголовок над списком пунктов; без него панель начинается со списка. */
  pointsTitle: string | null;
  /** Пункты «что даёт договор» (строки `point:`, до 6). */
  points: string[];
  /** Подпись кнопки заявки. */
  cta: string;
  /** Необязательная сноска под списком. */
  note: string | null;
}

const SEASON_CONTRACT_ATTRS = new Set(["kicker", "title", "lead", "pointsTitle", "cta", "note"]);
const SEASON_POINT_KEYS = new Set(["point"]);
const MAX_SEASON_KICKER_LENGTH = 40;
const MAX_SEASON_TITLE_LENGTH = 160;
const MAX_SEASON_LEAD_LENGTH = 600;
const MAX_SEASON_POINTS_TITLE_LENGTH = 120;
const MAX_SEASON_NOTE_LENGTH = 240;
const MAX_SEASON_CTA_LENGTH = 60;
const MAX_SEASON_POINT_LENGTH = 220;
const MAX_SEASON_POINTS = 6;
const DEFAULT_SEASON_KICKER = "Договор на сезон";
const DEFAULT_SEASON_CTA = "Обсудить договор на сезон";

/** Однострочное значение: без квадратных скобок и в пределах длины, либо `null` (пустое). */
function seasonText(
  raw: string | undefined,
  max: number,
  key: string,
): { ok: true; value: string | null } | { ok: false; message: string } {
  const value = (raw ?? "").trim();
  if (!value) return { ok: true, value: null };
  if (value.length > max) return { ok: false, message: `${key} — не больше ${max} символов` };
  if (/[[\]]/.test(value)) return { ok: false, message: `${key}: уберите квадратные скобки` };
  return { ok: true, value };
}

function parseSeasonContract(
  attrs: Record<string, string>,
  body: string,
): ViewComponentParseResult {
  for (const key of Object.keys(attrs)) {
    if (!SEASON_CONTRACT_ATTRS.has(key)) return { ok: false, message: `Неизвестный атрибут «${key}»` };
  }

  const kicker = (attrs.kicker ?? DEFAULT_SEASON_KICKER).trim() || DEFAULT_SEASON_KICKER;
  if (kicker.length > MAX_SEASON_KICKER_LENGTH) return { ok: false, message: `kicker — не больше ${MAX_SEASON_KICKER_LENGTH} символов` };
  if (/[[\]]/.test(kicker)) return { ok: false, message: "kicker: уберите квадратные скобки" };

  const title = (attrs.title ?? "").trim();
  if (!title) return { ok: false, message: "Укажите заголовок title" };
  if (title.length > MAX_SEASON_TITLE_LENGTH) return { ok: false, message: `title — не больше ${MAX_SEASON_TITLE_LENGTH} символов` };
  if (/[[\]]/.test(title)) return { ok: false, message: "title: уберите квадратные скобки" };

  const lead = seasonText(attrs.lead, MAX_SEASON_LEAD_LENGTH, "lead");
  if (!lead.ok) return lead;

  const pointsTitle = seasonText(attrs.pointsTitle, MAX_SEASON_POINTS_TITLE_LENGTH, "pointsTitle");
  if (!pointsTitle.ok) return pointsTitle;

  const note = seasonText(attrs.note, MAX_SEASON_NOTE_LENGTH, "note");
  if (!note.ok) return note;

  const cta = (attrs.cta ?? DEFAULT_SEASON_CTA).trim() || DEFAULT_SEASON_CTA;
  if (cta.length > MAX_SEASON_CTA_LENGTH) return { ok: false, message: `cta — не больше ${MAX_SEASON_CTA_LENGTH} символов` };
  if (/[[\]]/.test(cta)) return { ok: false, message: "cta: уберите квадратные скобки" };

  const points: string[] = [];
  for (const raw of body.replace(/\r\n/g, "\n").split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith("[[")) return { ok: false, message: `Неизвестная строка «${line}»` };

    const kv = /^([A-Za-z][A-Za-z0-9]*)\s*:\s*(.*)$/.exec(line);
    if (!kv) return { ok: false, message: `Неизвестная строка «${line}»` };

    const key = kv[1]!;
    const value = kv[2]!.trim();
    if (!SEASON_POINT_KEYS.has(key)) return { ok: false, message: `Неизвестный ключ «${key}»` };
    if (!value) return { ok: false, message: "point: укажите текст пункта" };
    if (value.length > MAX_SEASON_POINT_LENGTH) return { ok: false, message: `point — не больше ${MAX_SEASON_POINT_LENGTH} символов` };
    if (/[[\]]/.test(value)) return { ok: false, message: "point: уберите квадратные скобки" };
    if (points.length >= MAX_SEASON_POINTS) return { ok: false, message: `Не больше ${MAX_SEASON_POINTS} пунктов` };

    points.push(value);
  }

  if (!points.length) return { ok: false, message: "Добавьте хотя бы один пункт (строка point:)" };

  return {
    ok: true,
    data: {
      kicker,
      title,
      lead: lead.value,
      pointsTitle: pointsTitle.value,
      points,
      cta,
      note: note.value,
    } satisfies SeasonContractData,
  };
}

const SEASON_CONTRACT_EXAMPLE = `[[SeasonContract kicker="Договор на сезон" title="Снегопад в прогнозе: самосвалы лучше закрепить заранее" lead="Закрепите технику за площадкой заранее: в сильный снегопад машины уходят по договорам." pointsTitle="Что даёт договор на сезон" cta="Обсудить договор на сезон" note="Договор и закрывающие документы — с НДС."]]

point: подаём технику по договору раньше разовых заказов
point: цена за рейс, смену и кубометр фиксируется на весь сезон
point: график согласуем заранее, включая ночные смены

[[/SeasonContract]]`;

export const SEASON_CONTRACT: BlockComponentDefinition = {
  name: "SeasonContract",
  component: "SeasonContract",
  kind: "block",
  title: "Договор на сезон",
  summary:
    "Тёмная полоса во всю ширину: слева кикер, заголовок, подводка и кнопка заявки; справа панель «что даёт договор» с нумерованными пунктами. Тело — строки `point:` (до 6); настройки — атрибуты kicker, title, lead, pointsTitle, cta, note.",
  fields: [
    { key: "point", title: "Пункт списка", required: true, description: "Один пункт «что даёт договор»; повторяется до 6 раз." },
  ],
  blocks: [],
  example: SEASON_CONTRACT_EXAMPLE,
  parseBlock: parseSeasonContract,
};

// ─────────────────────────── Листовые: кнопка и плашка ───────────────────────────

function parseLeafText(value: string): ViewComponentParseResult {
  const text = value.trim();
  if (!text) return { ok: false, message: "Укажите текст" };
  if (text.length > MAX_LEAF_LENGTH) return { ok: false, message: `Текст — не больше ${MAX_LEAF_LENGTH} символов` };
  if (/[[\]]/.test(text)) return { ok: false, message: "Текст не должен содержать квадратные скобки" };
  return { ok: true, data: { label: text } };
}

export const LEAD_BUTTON: LeafComponentDefinition = {
  name: "lead-button",
  component: "LeadButton",
  kind: "leaf",
  title: "Кнопка заявки",
  summary: "Кнопка вызова формы заявки. Записывается одной строкой без закрывающего тега.",
  fields: [{ key: "value", title: "Текст кнопки", required: true, description: "До 80 символов." }],
  blocks: [],
  example: "[lead-button:Рассчитать стоимость]",
  parseLeaf: parseLeafText,
};

export const BADGE: LeafComponentDefinition = {
  name: "badge",
  component: "Badge",
  kind: "leaf",
  title: "Плашка",
  summary: "Сезонная плашка-ярлык. Записывается одной строкой без закрывающего тега.",
  fields: [{ key: "value", title: "Текст плашки", required: true, description: "До 80 символов." }],
  blocks: [],
  example: "[badge:❄ ЗИМА]",
  parseLeaf: parseLeafText,
};

export const KICKER: LeafComponentDefinition = {
  name: "kicker",
  component: "Kicker",
  kind: "leaf",
  title: "Кикер секции",
  summary:
    "Короткая подпись над заголовком с жёлтой скошенной полосой — как у белых секций. Отдельной строкой перед markdown-заголовком.",
  fields: [{ key: "value", title: "Текст кикера", required: true, description: "1–2 слова, до 80 символов." }],
  blocks: [],
  example: "[kicker:Техника]",
  parseLeaf: parseLeafText,
};

/** Все шорткоды: порядок массива — порядок во вкладке админки. */
export const VIEW_COMPONENT_LIST: readonly ViewComponentDefinition[] = [
  INTERACTIVE_IMAGES,
  BEFORE_AFTER,
  SNOW_CALCULATOR,
  SEASON_CONTRACT,
  LEAD_BUTTON,
  BADGE,
  KICKER,
];

// Объект без прототипа: имена приходят из разметки, и имя вроде `constructor`
// не должно «находить» унаследованный член Object.prototype.
const VIEW_COMPONENTS: Record<string, ViewComponentDefinition> = Object.assign(
  Object.create(null) as Record<string, ViewComponentDefinition>,
  Object.fromEntries(VIEW_COMPONENT_LIST.map((component) => [component.name, component])),
);

/** Компонент по имени шорткода или `undefined`, если такого нет. */
export function getViewComponent(name: string): ViewComponentDefinition | undefined {
  return Object.hasOwn(VIEW_COMPONENTS, name) ? VIEW_COMPONENTS[name] : undefined;
}
