import { describe, expect, it } from "vitest";
import {
  BADGE,
  BEFORE_AFTER,
  getViewComponent,
  INTERACTIVE_IMAGES,
  KICKER,
  LEAD_BUTTON,
  SEASON_CONTRACT,
  SNOW_CALCULATOR,
  VIEW_COMPONENT_LIST,
  type BeforeAfterData,
  type InteractiveImagesData,
  type SeasonContractData,
  type SnowCalculatorData,
} from "#shared/view-components";
import { renderContentParts, validateContent } from "~~/server/utils/content-render";

function parse(body: string, attrs: Record<string, string> = {}) {
  return INTERACTIVE_IMAGES.parseBlock(attrs, body);
}

function parseBeforeAfter(body: string, attrs: Record<string, string> = {}) {
  return BEFORE_AFTER.parseBlock(attrs, body);
}

function parseSnowCalculator(attrs: Record<string, string> = {}, body = "") {
  return SNOW_CALCULATOR.parseBlock(attrs, body);
}

function parseSeasonContract(attrs: Record<string, string> = {}, body = "") {
  return SEASON_CONTRACT.parseBlock(attrs, body);
}

describe("реестр вью-компонентов", () => {
  it("содержит блочные и листовые шорткоды по имени", () => {
    expect(VIEW_COMPONENT_LIST.map((component) => component.name)).toEqual([
      "InteractiveImages",
      "BeforeAfter",
      "SnowCalculator",
      "SeasonContract",
      "lead-button",
      "badge",
      "kicker",
    ]);
    expect(getViewComponent("InteractiveImages")).toBe(INTERACTIVE_IMAGES);
    expect(getViewComponent("BeforeAfter")).toBe(BEFORE_AFTER);
    expect(getViewComponent("SnowCalculator")).toBe(SNOW_CALCULATOR);
    expect(getViewComponent("SeasonContract")).toBe(SEASON_CONTRACT);
    expect(getViewComponent("kicker")).toBe(KICKER);
    expect(getViewComponent("lead-button")?.kind).toBe("leaf");
    expect(getViewComponent("Nope")).toBeUndefined();
  });

  it("примеры из реестра проходят проверку", () => {
    expect(validateContent(INTERACTIVE_IMAGES.example)).toBeNull();
    expect(validateContent(BEFORE_AFTER.example)).toBeNull();
    expect(validateContent(SNOW_CALCULATOR.example)).toBeNull();
    expect(validateContent(SEASON_CONTRACT.example)).toBeNull();
    expect(validateContent(KICKER.example)).toBeNull();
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

describe("BeforeAfter: разбор тела", () => {
  const body = [
    "before: /uploads/2026/12/parkovka-do.jpg",
    "beforeAlt: Парковка до уборки",
    "after: /uploads/2026/12/parkovka-posle.jpg",
    "afterAlt: Парковка после вывоза",
    "caption: Парковка торгового центра: до и после.",
    "step: погрузчик грузит снег в самосвалы",
    "step: самосвалы вывозят снег на полигон",
  ].join("\n");

  it("собирает два кадра, подпись и шаги", () => {
    const result = parseBeforeAfter(body, { stepsTitle: "Что между кадрами", cta: "Заказать вывоз" });
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    const data = result.data as BeforeAfterData;
    expect(data).toMatchObject({
      before: "/uploads/2026/12/parkovka-do.jpg",
      beforeAlt: "Парковка до уборки",
      after: "/uploads/2026/12/parkovka-posle.jpg",
      afterAlt: "Парковка после вывоза",
      caption: "Парковка торгового центра: до и после.",
      stepsTitle: "Что между кадрами",
      cta: "Заказать вывоз",
      beforeLabel: "ДО",
      afterLabel: "ПОСЛЕ",
      kicker: null,
      title: null,
      lead: null,
    });
    expect(data.steps).toEqual(["погрузчик грузит снег в самосвалы", "самосвалы вывозят снег на полигон"]);
  });

  it("принимает кикер, заголовок и подводку", () => {
    const result = parseBeforeAfter(body, {
      kicker: "Результат",
      title: "Парковка до и после вывоза снега",
      lead: "Двигайте ползунок.",
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data as BeforeAfterData).toMatchObject({
      kicker: "Результат",
      title: "Парковка до и после вывоза снега",
      lead: "Двигайте ползунок.",
    });
  });

  it("подписи кадров задаются атрибутами", () => {
    const result = parseBeforeAfter(body, { beforeLabel: "Было", afterLabel: "Стало" });
    expect(result.ok && (result.data as BeforeAfterData).beforeLabel).toBe("Было");
    expect(result.ok && (result.data as BeforeAfterData).afterLabel).toBe("Стало");
  });

  it("требует оба кадра", () => {
    expect(parseBeforeAfter("after: /uploads/2026/12/a.jpg")).toMatchObject({ ok: false });
    expect(parseBeforeAfter("before: /uploads/2026/12/a.jpg")).toMatchObject({ ok: false });
  });

  it("отклоняет небезопасный адрес изображения", () => {
    expect(parseBeforeAfter("before: javascript:alert(1)\nafter: /uploads/2026/12/a.jpg")).toMatchObject({ ok: false });
  });

  it("отклоняет неизвестный атрибут и ключ", () => {
    expect(parseBeforeAfter(body, { mode: "one" })).toMatchObject({ ok: false });
    expect(parseBeforeAfter("before: /uploads/2026/12/a.jpg\nafter: /uploads/2026/12/b.jpg\ncolor: red")).toMatchObject({ ok: false });
  });

  it("ограничивает число пунктов", () => {
    const many = [
      "before: /uploads/2026/12/a.jpg",
      "after: /uploads/2026/12/b.jpg",
      ...Array.from({ length: 9 }, (_, index) => `step: пункт ${index}`),
    ].join("\n");
    expect(parseBeforeAfter(many)).toMatchObject({ ok: false });
  });
});

describe("SnowCalculator: разбор атрибутов", () => {
  it("подставляет значения по умолчанию без атрибутов", () => {
    const result = parseSnowCalculator();
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const data = result.data as SnowCalculatorData;
    expect(data).toMatchObject({
      truckVolume: 20,
      trucksPerBatch: 10,
      cta: "Получить цену на",
    });
    expect(data.title).toBe("Сколько снега и сколько самосвалов нужно");
    expect(data.lead.length).toBeGreaterThan(0);
  });

  it("читает заголовок, подводку и настройки", () => {
    const result = parseSnowCalculator({
      title: "Калькулятор",
      lead: "Подводка под заголовком",
      truckVolume: "30",
      trucksPerBatch: "5",
      cta: "Заказать вывоз",
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data as SnowCalculatorData).toEqual({
      title: "Калькулятор",
      lead: "Подводка под заголовком",
      truckVolume: 30,
      trucksPerBatch: 5,
      cta: "Заказать вывоз",
    });
  });

  it("отклоняет неизвестный атрибут и нечисловые значения", () => {
    expect(parseSnowCalculator({ mode: "one" })).toMatchObject({ ok: false });
    expect(parseSnowCalculator({ truckVolume: "20.5" })).toMatchObject({ ok: false });
    expect(parseSnowCalculator({ truckVolume: "0" })).toMatchObject({ ok: false });
    expect(parseSnowCalculator({ trucksPerBatch: "200" })).toMatchObject({ ok: false });
  });

  it("отклоняет тело, длинные и небезопасные тексты", () => {
    expect(parseSnowCalculator({}, "truckVolume: 20")).toMatchObject({ ok: false });
    expect(parseSnowCalculator({ cta: "a".repeat(61) })).toMatchObject({ ok: false });
    expect(parseSnowCalculator({ cta: "a[b" })).toMatchObject({ ok: false });
    expect(parseSnowCalculator({ title: "a".repeat(121) })).toMatchObject({ ok: false });
    expect(parseSnowCalculator({ lead: "a".repeat(321) })).toMatchObject({ ok: false });
    expect(parseSnowCalculator({ title: "a[b" })).toMatchObject({ ok: false });
  });

  it("работает через валидатор и рендер как блочный шорткод", () => {
    const content = `## Калькулятор\n\n${SNOW_CALCULATOR.example}`;
    expect(validateContent(content)).toBeNull();
    const parts = renderContentParts(content);
    expect(parts.map((part) => (part.kind === "component" ? "component" : "html"))).toEqual(["html", "component"]);
    expect(parts[1]).toMatchObject({ kind: "component", name: "SnowCalculator" });
  });
});

describe("SeasonContract: разбор тела и атрибутов", () => {
  const body = [
    "point: подаём технику по договору раньше разовых заказов",
    "point: цена фиксируется на весь сезон",
  ].join("\n");

  it("подставляет кикер и кнопку по умолчанию", () => {
    const result = parseSeasonContract({ title: "Снегопад в прогнозе" }, body);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data as SeasonContractData).toMatchObject({
      kicker: "Договор на сезон",
      title: "Снегопад в прогнозе",
      cta: "Обсудить договор на сезон",
      lead: null,
      pointsTitle: null,
      note: null,
    });
    expect((result.data as SeasonContractData).points).toEqual([
      "подаём технику по договору раньше разовых заказов",
      "цена фиксируется на весь сезон",
    ]);
  });

  it("читает заголовки, подводку, сноску и пункты", () => {
    const result = parseSeasonContract(
      {
        kicker: "Сезон",
        title: "Снегопад в прогнозе",
        lead: "Подводка",
        pointsTitle: "Что даёт договор",
        cta: "Обсудить",
        note: "С НДС",
      },
      body,
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data as SeasonContractData).toMatchObject({
      kicker: "Сезон",
      title: "Снегопад в прогнозе",
      lead: "Подводка",
      pointsTitle: "Что даёт договор",
      cta: "Обсудить",
      note: "С НДС",
    });
  });

  it("требует заголовок и хотя бы один пункт", () => {
    expect(parseSeasonContract({}, body)).toMatchObject({ ok: false });
    expect(parseSeasonContract({ title: "Заголовок" }, "")).toMatchObject({ ok: false });
  });

  it("отклоняет неизвестный атрибут и ключ", () => {
    expect(parseSeasonContract({ title: "X", mode: "one" }, body)).toMatchObject({ ok: false });
    expect(parseSeasonContract({ title: "X" }, "color: red")).toMatchObject({ ok: false });
  });

  it("ограничивает длины и число пунктов, запрещает скобки", () => {
    expect(parseSeasonContract({ title: "a".repeat(161) }, body)).toMatchObject({ ok: false });
    expect(parseSeasonContract({ title: "a[b" }, body)).toMatchObject({ ok: false });
    expect(parseSeasonContract({ title: "X", kicker: "a".repeat(41) }, body)).toMatchObject({ ok: false });
    expect(parseSeasonContract({ title: "X" }, `point: ${"a".repeat(221)}`)).toMatchObject({ ok: false });
    expect(parseSeasonContract({ title: "X" }, "point: a[b")).toMatchObject({ ok: false });
    expect(parseSeasonContract({ title: "X" }, Array.from({ length: 7 }, (_, index) => `point: пункт ${index}`).join("\n"))).toMatchObject({ ok: false });
  });

  it("работает через валидатор и рендер как блочный шорткод", () => {
    const content = `## Заголовок\n\n${SEASON_CONTRACT.example}`;
    expect(validateContent(content)).toBeNull();
    const parts = renderContentParts(content);
    expect(parts.map((part) => (part.kind === "component" ? "component" : "html"))).toEqual(["html", "component"]);
    expect(parts[1]).toMatchObject({ kind: "component", name: "SeasonContract" });
  });
});

describe("листовые шорткоды", () => {
  it("проверяют текст", () => {
    expect(LEAD_BUTTON.parseLeaf("Рассчитать стоимость")).toEqual({ ok: true, data: { label: "Рассчитать стоимость" } });
    expect(BADGE.parseLeaf("❄ ЗИМА")).toEqual({ ok: true, data: { label: "❄ ЗИМА" } });
    expect(KICKER.parseLeaf("Техника")).toEqual({ ok: true, data: { label: "Техника" } });
    expect(LEAD_BUTTON.parseLeaf("  ")).toMatchObject({ ok: false });
    expect(BADGE.parseLeaf("a".repeat(81))).toMatchObject({ ok: false });
    expect(BADGE.parseLeaf("a[b")).toMatchObject({ ok: false });
    expect(KICKER.parseLeaf("")).toMatchObject({ ok: false });
  });

  it("работают через валидатор и рендер как обычные шорткоды", () => {
    const content = "[badge:❄ ЗИМА]\n\n## Заголовок\n\n[lead-button:Заказать]";
    expect(validateContent(content)).toBeNull();
    const parts = renderContentParts(content);
    expect(parts.map((part) => part.kind === "component" ? "component" : "html")).toEqual(["component", "html", "component"]);
    expect(validateContent("[badge:]")).toMatch(/badge/);
    expect(validateContent("[unknown-x:Привет]")).toMatch(/Неизвестный шорткод/);
  });

  it("кикер идёт отдельной строкой перед заголовком", () => {
    const content = "[kicker:Техника]\n\n## Техника для вывоза снега в Москве";
    expect(validateContent(content)).toBeNull();
    const parts = renderContentParts(content);
    expect(parts[0]).toMatchObject({ kind: "component", name: "kicker", data: { label: "Техника" } });
    expect(parts[1]).toMatchObject({ kind: "html" });
    expect(validateContent("Текст [kicker:Техника] в строке")).not.toBeNull();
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
