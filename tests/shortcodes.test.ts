import { describe, expect, it } from "vitest";
import { parseShortcodes, parseShortcodeAttrs, ShortcodeSyntaxError } from "#shared/utils/shortcodes";

describe("parseShortcodeAttrs", () => {
  it("читает атрибуты без кавычек и в кавычках", () => {
    expect(parseShortcodeAttrs(" columns=3 ")).toEqual({ columns: "3" });
    expect(parseShortcodeAttrs(' coords=18,12,46,38 title="Полный привод"')).toEqual({
      coords: "18,12,46,38",
      title: "Полный привод",
    });
  });

  it("терпит пробелы вокруг знака равно", () => {
    expect(parseShortcodeAttrs("columns = 2")).toEqual({ columns: "2" });
  });

  it("отклоняет атрибут без значения и незакрытую кавычку", () => {
    expect(() => parseShortcodeAttrs("columns")).toThrow(ShortcodeSyntaxError);
    expect(() => parseShortcodeAttrs('title="Полный привод')).toThrow(ShortcodeSyntaxError);
  });

  it("отклоняет повтор атрибута и значение с пробелом без кавычек", () => {
    expect(() => parseShortcodeAttrs("columns=1 columns=2")).toThrow(ShortcodeSyntaxError);
    expect(() => parseShortcodeAttrs("coords=1, 2")).toThrow(ShortcodeSyntaxError);
  });
});

describe("parseShortcodes", () => {
  it("оставляет простой текст одним узлом", () => {
    const nodes = parseShortcodes("## Заголовок\n\nТекст");
    expect(nodes).toEqual([{ kind: "text", text: "## Заголовок\n\nТекст" }]);
  });

  it("разделяет текст и блочный компонент, тело отдаёт как есть", () => {
    const content = [
      "До блока.",
      "[[Widget mode=one]]",
      "внутри [[tooltip x=1]]",
      "[[/Widget]]",
      "После блока.",
    ].join("\n");

    const nodes = parseShortcodes(content);
    expect(nodes).toHaveLength(3);
    expect(nodes[0]).toEqual({ kind: "text", text: "До блока." });
    expect(nodes[1]).toEqual({
      kind: "block",
      name: "Widget",
      attrs: { mode: "one" },
      body: "внутри [[tooltip x=1]]",
    });
    expect(nodes[2]).toEqual({ kind: "text", text: "После блока." });
  });

  it("разбирает листовой шорткод отдельной строкой", () => {
    const nodes = parseShortcodes("## Заголовок\n\n[lead-button:Рассчитать стоимость]\n\nТекст");
    expect(nodes.map((node) => node.kind)).toEqual(["text", "leaf", "text"]);
    expect(nodes[1]).toEqual({ kind: "leaf", name: "lead-button", value: "Рассчитать стоимость" });
  });

  it("не считает листовым обычную строку или markdown-ссылку", () => {
    expect(parseShortcodes("просто [текст] и [ссылка](https://example.com)")).toEqual([
      { kind: "text", text: "просто [текст] и [ссылка](https://example.com)" },
    ]);
  });

  it("требует закрывающий тег", () => {
    expect(() => parseShortcodes("[[Widget]]\nтело")).toThrow(/Не закрыт блок/);
  });

  it("отклоняет закрывающий тег без открывающего", () => {
    expect(() => parseShortcodes("текст\n[[/Widget]]")).toThrow(/без открывающего/);
  });

  it("не ищет вложенность: чужой закрывающий тег не закрывает блок", () => {
    expect(() => parseShortcodes("[[Widget]]\n[[/Other]]")).toThrow(/Не закрыт блок/);
  });

  it("не тормозит на длинной строке без закрывающего тега", () => {
    const line = "[[" + "a" + " ".repeat(5000);
    const started = Date.now();
    expect(parseShortcodes(line)).toEqual([{ kind: "text", text: line }]);
    expect(Date.now() - started).toBeLessThan(500);
  });

  it("принимает пробелы внутри тега: имя и атрибуты разбираются", () => {
    const nodes = parseShortcodes("[[Widget a=1   ]]\nтело\n[[/Widget]]");
    expect(nodes[0]).toMatchObject({ kind: "block", name: "Widget", attrs: { a: "1" } });
  });
});
