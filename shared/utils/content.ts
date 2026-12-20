/**
 * Рендер и проверка контента с шорткодами (единый движок для текстов и баннеров).
 *
 * `renderContentParts` терпим: битый блочный компонент пропускается, неизвестный листовой
 * остаётся текстом — страница не падает, причина в логе. `validateContent` строг и используется
 * при сохранении: ошибка возвращается администратору.
 */

import { getViewComponent } from "#shared/view-components";
import {
  matchLeafTag,
  parseShortcodes,
  ShortcodeSyntaxError,
  type ContentPart,
  type ShortcodeBlockNode,
  type ShortcodeLeafNode,
} from "#shared/utils/shortcodes";
import { renderMarkdown } from "#shared/utils/markdown";

type ComponentNode = ShortcodeBlockNode | ShortcodeLeafNode;

function runComponent(node: ComponentNode) {
  const component = getViewComponent(node.name);
  if (!component) return { found: false as const };

  if (component.kind === "block" && node.kind === "block") {
    return { found: true as const, parsed: component.parseBlock(node.attrs, node.body) };
  }
  if (component.kind === "leaf" && node.kind === "leaf") {
    return { found: true as const, parsed: component.parseLeaf(node.value) };
  }

  // Форма записи не совпала с компонентом: например, листовой записан как блочный.
  const hint = component.kind === "leaf"
    ? `записывается как [${component.name}:значение]`
    : `записывается как [[${component.name} …]] … [[/${component.name}]]`;
  return { found: true as const, parsed: { ok: false as const, message: hint } };
}

/** Контент → части: HTML-текст и узлы компонентов с данными для клиента. */
export function renderContentParts(content: string | null | undefined): ContentPart[] {
  const text = content?.trim();
  if (!text) return [];

  let nodes;
  try {
    nodes = parseShortcodes(text);
  } catch (error) {
    console.warn(`[shortcodes] не разобрана разметка: ${(error as Error).message}`);
    return [{ kind: "html", html: renderMarkdown(text) }];
  }

  const parts: ContentPart[] = [];
  let buffer: string[] = [];

  const flush = () => {
    const chunk = buffer.join("\n");
    if (chunk.trim()) parts.push({ kind: "html", html: renderMarkdown(chunk) });
    buffer = [];
  };

  for (const node of nodes) {
    if (node.kind === "text") {
      buffer.push(node.text);
      continue;
    }

    const result = runComponent(node);

    if (!result.found) {
      // Неизвестное имя: листовой оставляем текстом, блочный пропускаем.
      if (node.kind === "leaf") buffer.push(`[${node.name}:${node.value}]`);
      else console.warn(`[shortcodes] [[${node.name}]] пропущен: неизвестный компонент`);
      continue;
    }

    if (!result.parsed.ok) {
      if (node.kind === "leaf") buffer.push(`[${node.name}:${node.value}]`);
      else console.warn(`[shortcodes] [[${node.name}]] пропущен: ${result.parsed.message}`);
      continue;
    }

    flush();
    parts.push({ kind: "component", name: node.name, data: result.parsed.data });
  }

  flush();
  return parts;
}

/** Проверка контента при сохранении: сообщение об ошибке или `null`, если всё верно. */
export function validateContent(content: string | null | undefined): string | null {
  const text = content?.trim();
  if (!text) return null;

  let nodes;
  try {
    nodes = parseShortcodes(text);
  } catch (error) {
    return error instanceof ShortcodeSyntaxError ? error.message : "Не удалось разобрать разметку";
  }

  for (const node of nodes) {
    if (node.kind === "text") continue;

    const result = runComponent(node);
    if (!result.found) return `Неизвестный шорткод «${node.name}»`;
    if (!result.parsed.ok) return `${node.name}: ${result.parsed.message}`;
  }

  // Листовой шорткод — только отдельной строкой: `[badge:…]` внутри строки — ошибка.
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    const head = /\[([a-z][a-z0-9-]*):/.exec(line);
    if (!head) continue;
    if (getViewComponent(head[1]!)?.kind === "leaf" && !matchLeafTag(line)) {
      return `Шорткод [${head[1]}:…] должен быть отдельной строкой`;
    }
  }

  return null;
}
