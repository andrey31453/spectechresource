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

/** Все шорткоды: порядок массива — порядок во вкладке админки. */
export const VIEW_COMPONENT_LIST: readonly ViewComponentDefinition[] = [INTERACTIVE_IMAGES, LEAD_BUTTON, BADGE];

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
