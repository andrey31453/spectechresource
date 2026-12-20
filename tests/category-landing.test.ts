import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

describe("category landing bands", () => {
  const landing = read("app/components/CategoryLanding.vue");
  const page = read("app/pages/[slug].vue");
  const gallery = read("app/components/TypePhotoGallery.vue");
  const cta = read("app/components/CtaBlock.vue");

  it("lays the sections out as full-bleed home-style bands with a shared shell", () => {
    expect(landing).toContain("bg-white");
    expect(landing).toContain("bg-canvas");
    expect(landing).toContain("mx-auto w-full max-w-site px-6 py-14 md:px-12 md:py-20 lg:px-[72px]");
  });

  it("puts a slanted SectionKicker above every band heading", () => {
    expect(landing).toContain('<SectionKicker :text="introKicker"');
    expect(landing).toContain('<SectionKicker text="Подкатегории"');
    expect(landing).toContain('<SectionKicker text="Техника"');
    expect(landing).toContain('<SectionKicker text="Описание"');
    expect(landing).toContain('<SectionKicker text="Свяжитесь с нами" tone="dark"');
    expect(landing).toContain('<SectionKicker text="Работы"');
    expect(landing).toContain('<SectionKicker text="Похожая техника"');
    expect(landing).toContain('kicker="Галерея"');
    const faq = read("app/components/FaqSection.vue");
    expect(landing).toContain("<FaqSection");
    expect(faq).toContain("<SectionKicker");
  });

  it("renders the contact band as a plain dark section without oil or grid", () => {
    expect(landing).toContain('class="bg-carbon text-white"');
    expect(landing).not.toMatch(/\boil\b/);
    expect(landing).not.toContain("<CtaBlock");
    expect(cta).not.toContain("--site-grid-brand");
  });

  it("stops wrapping the category page in the legacy container", () => {
    expect(page).toContain('<CategoryLanding v-if="category"');
    expect(page).not.toMatch(/<div class="container">\s*<CategoryLanding/);
  });

  it("lets the shared gallery draw a band kicker when asked", () => {
    expect(gallery).toContain("kicker?: string");
    expect(gallery).toContain('<SectionKicker v-if="kicker" :text="kicker" />');
  });
});
