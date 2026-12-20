import { describe, expect, it } from "vitest";
import {
  BADGE,
  getViewComponent,
  INTERACTIVE_IMAGES,
  LEAD_BUTTON,
  VIEW_COMPONENT_LIST,
  type InteractiveImagesData,
} from "#shared/view-components";
import { renderContentParts, validateContent } from "~~/server/utils/content-render";

function parse(body: string, attrs: Record<string, string> = {}) {
  return INTERACTIVE_IMAGES.parseBlock(attrs, body);
}

describe("реестр вью-компонентов", () => {
  it("содержит блочный и листовые шорткоды по имени", () => {
    expect(VIEW_COMPONENT_LIST.map((component) => component.name)).toEqual(["InteractiveImages", "lead-button", "badge"]);
    expect(getViewComponent("InteractiveImages")).toBe(INTERACTIVE_IMAGES);
    expect(getViewComponent("lead-button")?.kind).toBe("leaf");
    expect(getViewComponent("Nope")).toBeUndefined();
  });

  it("пример из реестра проходит проверку", () => {
    expect(validateContent(INTERACTIVE_IMAGES.example)).toBeNull();
  });
});

describe("InteractiveImages: разбор тела", () => {
  const body = [
    "image: /uploads/2026/12/samosval.jpg",
    "alt: Самосвал",
    "title: Самосвал",
    "text: Вывозит снег.",
    "[[tooltip coords=10,10,40,40 title=Кузов]]",
    "**20 м³**",
    "[[/tooltip]]",
  ].join("\n");

  it("собирает карточку с тултипом и рендерит markdown тултипа", () => {
    const result = parse(body, { columns: "2" });
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    const data = result.data as InteractiveImagesData;
    expect(data.columns).toBe(2);
    expect(data.cards).toHaveLength(1);
    expect(data.cards[0]).toMatchObject({
      image: "/uploads/2026/12/samosval.jpg",
      alt: "Самосвал",
      title: "Самосвал",
      text: "Вывозит снег.",
    });
    expect(data.cards[0]!.tooltips[0]).toMatchObject({ x1: 10, y1: 10, x2: 40, y2: 40, title: "Кузов" });
    expect(data.cards[0]!.tooltips[0]!.html).toContain("<strong>20 м³</strong>");
  });

  it("по умолчанию три колонки", () => {
    const result = parse(body);
    expect(result.ok && (result.data as InteractiveImagesData).columns).toBe(3);
  });

  it("отклоняет неизвестный атрибут и неверный columns", () => {
    expect(parse(body, { mode: "one" })).toMatchObject({ ok: false });
    expect(parse(body, { columns: "0" })).toMatchObject({ ok: false });
    expect(parse(body, { columns: "5" })).toMatchObject({ ok: false });
  });

  it("требует хотя бы одно изображение", () => {
    expect(parse("# текст без карточек")).toMatchObject({ ok: false });
  });

  it("отклоняет неизвестный ключ карточки", () => {
    expect(parse("image: /uploads/2026/12/a.jpg\ncolor: red")).toMatchObject({ ok: false });
  });

  it("отклоняет небезопасный адрес изображения", () => {
    expect(parse("image: javascript:alert(1)")).toMatchObject({ ok: false });
  });

  it("требует image: перед alt/title/text и перед тултипом", () => {
    expect(parse("title: Без картинки")).toMatchObject({ ok: false });
    expect(parse("[[tooltip coords=1,1,2,2 title=X]]\n\n[[/tooltip]]")).toMatchObject({ ok: false });
  });

  it("проверяет coords: формат, диапазон, порядок углов, пробелы", () => {
    const withCoords = (coords: string) =>
      parse(["image: /uploads/2026/12/a.jpg", `[[tooltip coords=${coords} title=X]]`, "t", "[[/tooltip]]"].join("\n"));

    expect(withCoords("1,2,3")).toMatchObject({ ok: false });
    expect(withCoords("10,10,10,20")).toMatchObject({ ok: false });
    expect(withCoords("10,10,20,120")).toMatchObject({ ok: false });
    expect(withCoords("10, 10,20,20")).toMatchObject({ ok: false });
    expect(withCoords("10,10,20,20")).toMatchObject({ ok: true });
  });

  it("требует заголовок и закрывающий тег тултипа", () => {
    expect(parse("image: /uploads/2026/12/a.jpg\n[[tooltip coords=1,1,2,2]]\nt\n[[/tooltip]]")).toMatchObject({ ok: false });
    expect(parse("image: /uploads/2026/12/a.jpg\n[[tooltip coords=1,1,2,2 title=X]]\nt")).toMatchObject({ ok: false });
  });

  it("принимает текст тултипа атрибутом description без закрывающего тега", () => {
    const result = parse(
      'image: /uploads/2026/12/a.jpg\n[[tooltip coords=1,1,2,2 title=X description="Кратко"]]',
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect((result.data as InteractiveImagesData).cards[0]!.tooltips[0]).toMatchObject({ title: "X", html: "<p>Кратко</p>" });
  });
});

describe("листовые шорткоды", () => {
  it("проверяют текст", () => {
    expect(LEAD_BUTTON.parseLeaf("Рассчитать стоимость")).toEqual({ ok: true, data: { label: "Рассчитать стоимость" } });
    expect(BADGE.parseLeaf("❄ ЗИМА")).toEqual({ ok: true, data: { label: "❄ ЗИМА" } });
    expect(LEAD_BUTTON.parseLeaf("  ")).toMatchObject({ ok: false });
    expect(BADGE.parseLeaf("a".repeat(81))).toMatchObject({ ok: false });
    expect(BADGE.parseLeaf("a[b")).toMatchObject({ ok: false });
  });

  it("работают через валидатор и рендер как обычные шорткоды", () => {
    const content = "[badge:❄ ЗИМА]\n\n## Заголовок\n\n[lead-button:Заказать]";
    expect(validateContent(content)).toBeNull();
    const parts = renderContentParts(content);
    expect(parts.map((part) => part.kind === "component" ? "component" : "html")).toEqual(["component", "html", "component"]);
    expect(validateContent("[badge:]")).toMatch(/badge/);
    expect(validateContent("[unknown-x:Привет]")).toMatch(/Неизвестный шорткод/);
  });
});

describe("разбор контента страницы", () => {
  it("делит текст, компонент и текст на части", () => {
    const content = `## Что подаём на объект\n\n${INTERACTIVE_IMAGES.example}`;
    const parts = renderContentParts(content);

    expect(parts.map((part) => part.kind)).toEqual(["html", "component"]);
    expect(parts[0]).toMatchObject({ kind: "html" });
    expect(parts[1]).toMatchObject({ kind: "component", name: "InteractiveImages" });
  });

  it("пропускает битый компонент, оставляя страницу целой", () => {
    const parts = renderContentParts("[[InteractiveImages]]\nimage: javascript:alert(1)\n[[/InteractiveImages]]");
    expect(parts).toEqual([]);
  });

  it("сообщает об ошибке при сохранении", () => {
    expect(validateContent("[[InteractiveImages]]\nimage: /uploads/2026/12/a.jpg")).toMatch(/Не закрыт блок/);
    expect(validateContent("[[Unknown]]\nx\n[[/Unknown]]")).toMatch(/Неизвестный шорткод/);
    expect(validateContent("обычный текст")).toBeNull();
    expect(validateContent("")).toBeNull();
  });

  it("не считает унаследованные имена Object.prototype компонентами", () => {
    expect(getViewComponent("constructor")).toBeUndefined();
    expect(validateContent("[[constructor]]\nx\n[[/constructor]]")).toMatch(/Неизвестный шорткод/);
    expect(renderContentParts("[[toString]]\nx\n[[/toString]]")).toEqual([]);
  });
});
