import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const kicker = read("app/components/SectionKicker.vue");
const editorial = read("app/components/HomeEditorialSections.vue");

describe("section kicker", () => {
  it("draws the mockup slanted line from the page edge to the text on light sections only", () => {
    expect(kicker).toContain("tone === 'light' ? line : ''");
    expect(kicker).toMatch(/tone === 'dark'\s*\? '[^']*text-flame[^']*'/);
    expect(kicker).toContain("before:content-['']");
    expect(kicker).toContain("before:absolute");
    expect(kicker).toContain("before:-left-[100vw]");
    expect(kicker).toContain("before:right-[calc(100%_+_14px)]");
    expect(kicker).toContain("max-md:before:right-[calc(100%_+_10px)]");
    expect(kicker).toContain("before:bg-flame");
    expect(kicker).toContain("before:[font-size:clamp(6px,0.6065vw,11.645px)]");
    expect(kicker).toContain("0.94em_0");
    expect(kicker).toContain("calc(100%_-_0.94em)_100%");
  });

  it("uses the mockup light and dark type scales", () => {
    expect(kicker).toContain("text-[clamp(14px,1.374vw,26.39px)]!");
    expect(kicker).toContain("text-carbon!");
    expect(kicker).toContain("text-[clamp(18px,1.912vw,36.72px)]!");
    expect(kicker).toContain("text-flame!");
    expect(kicker).toContain("uppercase");
    expect(kicker).toContain("font-bold");
  });

  it("stands above every home and about section heading", () => {
    expect(editorial.match(/<SectionKicker\b/g)).toHaveLength(9);
    for (const text of [
      "География",
      "Подбор техники",
      "Услуги",
      "Форматы аренды",
      "Критерии выбора",
      "Подготовка",
      "Стоимость",
      "Порядок работы",
      "Расчёт заказа",
    ]) {
      expect(editorial).toContain(`<SectionKicker text="${text}"`);
    }
    const documents = read("app/components/DocumentsSection.vue");
    expect(documents).toContain('<SectionKicker text="Документы"');
    expect(editorial).toContain("<DocumentsSection");
    expect(editorial.match(/tone="dark"/g)).toHaveLength(5);
    expect(read("app/components/HomeParkCatalog.vue")).not.toContain("<SectionKicker");
    expect(read("app/components/FaqSection.vue")).toContain("<SectionKicker");
    expect(read("app/pages/index.vue")).toContain("<FaqSection");
    const about = read("app/components/AboutCompany.vue");
    expect(about.match(/<SectionKicker\b/g)).toHaveLength(4);
    expect(about).toContain("<DocumentsSection");
    expect(about).toContain('<SectionKicker text="Преимущества" tone="dark"');
    expect(about).toContain('<SectionKicker text="Клиенты"');
  });

  it("paints only the geography kicker with the flame→orange text gradient", () => {
    expect(kicker).toContain("bg-linear-to-r from-flame to-[#ff9500] bg-clip-text text-transparent");
    expect(kicker).toContain("gradient && tone === 'dark' ? gradientText : ''");
    expect(editorial).toContain('<SectionKicker text="География" tone="dark" gradient');
    expect(editorial.match(/\bgradient\b/g)).toHaveLength(1);
  });
});
