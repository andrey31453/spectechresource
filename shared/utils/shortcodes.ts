/**
 * Парсер шорткодов: две формы, одна модель.
 *
 * - блочная: `[[Имя …]]` … `[[/Имя]]` — для крупных компонентов; тело разбирает сам компонент;
 * - листовая: `[имя:значение]` — одной строкой, без тела, для коротких значений (кнопка, плашка).
 *
 * Вложенности компонентов нет: парсер находит открывающий тег и его закрывающий, тело отдаёт как есть.
 * Листовая форма считается шорткодом, только если строка целиком совпала; иначе остаётся текстом
 * (markdown-ссылки `[текст](url)` не затрагиваются).
 */

/** Часть контента: готовый HTML текста или узел компонента с данными для клиента. */
export type ContentPart =
  | { kind: "html"; html: string }
  | { kind: "component"; name: string; data: unknown };

export interface ShortcodeTextNode {
  kind: "text";
  text: string;
}

export interface ShortcodeBlockNode {
  kind: "block";
  name: string;
  attrs: Record<string, string>;
  body: string;
}

export interface ShortcodeLeafNode {
  kind: "leaf";
  name: string;
  value: string;
}

export type ShortcodeNode = ShortcodeTextNode | ShortcodeBlockNode | ShortcodeLeafNode;

/** Ошибка структуры шорткода — сообщение пригодно для показа администратору. */
export class ShortcodeSyntaxError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ShortcodeSyntaxError";
  }
}

/**
 * Регулярки тегов без пересекающихся квантификаторов (иначе катастрофический бэктрекинг на строке
 * вида `[[имя` + длинный пробельный хвост). Хвост атрибутов обрезает `parseShortcodeAttrs`.
 */
const OPEN_RE = /^\[\[\s*([A-Za-z][A-Za-z0-9]*)([^\]]*)\]\]$/;
const CLOSE_RE = /^\[\[\s*\/\s*([A-Za-z][A-Za-z0-9]*)\s*\]\]$/;
const LEAF_RE = /^\[([a-z][a-z0-9-]*):([^\]\n]{1,120})\]$/;
const ATTR_KEY_RE = /^[A-Za-z][A-Za-z0-9]*/;

function isSpace(char: string | undefined): boolean {
  return char !== undefined && /\s/.test(char);
}

/** Открывающий тег строки: имя и сырая строка атрибутов, либо `null`. */
export function matchOpenTag(line: string): { name: string; attrs: string } | null {
  const match = OPEN_RE.exec(line.trim());
  return match ? { name: match[1]!, attrs: match[2] ?? "" } : null;
}

/** Закрывающий тег строки: имя, либо `null`. */
export function matchCloseTag(line: string): { name: string } | null {
  const match = CLOSE_RE.exec(line.trim());
  return match ? { name: match[1]! } : null;
}

/** Листовой шорткод целиком в строке: имя и значение, либо `null`. */
export function matchLeafTag(line: string): { name: string; value: string } | null {
  const match = LEAF_RE.exec(line.trim());
  return match ? { name: match[1]!, value: match[2]!.trim() } : null;
}

/** Разбор строки атрибутов: `columns=3 title="Полный привод"`. Значения без кавычек — до пробела. */
export function parseShortcodeAttrs(raw: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  let index = 0;

  while (index < raw.length) {
    while (isSpace(raw[index])) index += 1;
    if (index >= raw.length) break;

    const keyMatch = ATTR_KEY_RE.exec(raw.slice(index));
    if (!keyMatch) throw new ShortcodeSyntaxError(`Некорректный атрибут «${raw.slice(index).trim()}»`);
    const key = keyMatch[0];
    index += key.length;
    while (isSpace(raw[index])) index += 1;

    if (raw[index] !== "=") throw new ShortcodeSyntaxError(`Атрибут ${key}: нужен формат ${key}=значение`);
    index += 1;
    while (isSpace(raw[index])) index += 1;

    let value: string;
    if (raw[index] === '"') {
      const end = raw.indexOf('"', index + 1);
      if (end === -1) throw new ShortcodeSyntaxError(`Атрибут ${key}: не закрыта кавычка`);
      value = raw.slice(index + 1, end);
      index = end + 1;
    } else {
      const start = index;
      while (index < raw.length && !isSpace(raw[index])) index += 1;
      value = raw.slice(start, index);
    }

    if (Object.hasOwn(attrs, key)) throw new ShortcodeSyntaxError(`Атрибут ${key} указан дважды`);
    attrs[key] = value;
  }

  return attrs;
}

/**
 * Разбор контента на текстовые, блочные и листовые узлы.
 * Бросает `ShortcodeSyntaxError` при незакрытом/лишнем блоке — вызывающий решает, показать ошибку или пропустить.
 */
export function parseShortcodes(content: string): ShortcodeNode[] {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const nodes: ShortcodeNode[] = [];
  let buffer: string[] = [];

  const flush = () => {
    const text = buffer.join("\n");
    if (text.trim()) nodes.push({ kind: "text", text });
    buffer = [];
  };

  let index = 0;
  while (index < lines.length) {
    const trimmed = (lines[index] ?? "").trim();
    const open = matchOpenTag(trimmed);

    if (open) {
      const { name } = open;
      const attrs = parseShortcodeAttrs(open.attrs);

      let end = -1;
      for (let cursor = index + 1; cursor < lines.length; cursor += 1) {
        if (matchCloseTag(lines[cursor] ?? "")?.name === name) {
          end = cursor;
          break;
        }
      }
      if (end === -1) throw new ShortcodeSyntaxError(`Не закрыт блок [[${name}]]`);

      flush();
      nodes.push({ kind: "block", name, attrs, body: lines.slice(index + 1, end).join("\n") });
      index = end + 1;
      continue;
    }

    const stray = matchCloseTag(trimmed);
    if (stray) throw new ShortcodeSyntaxError(`Закрывающий тег [[/${stray.name}]] без открывающего`);

    const leaf = matchLeafTag(trimmed);
    if (leaf) {
      flush();
      nodes.push({ kind: "leaf", name: leaf.name, value: leaf.value });
      index += 1;
      continue;
    }

    buffer.push(lines[index] ?? "");
    index += 1;
  }

  flush();
  return nodes;
}
