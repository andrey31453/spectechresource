import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const home = read("app/pages/index.vue");

describe("consolidated homepage content", () => {
  it("uses an oil tender block and padded document panels with darker cards", () => {
    expect(home).toContain("#tendery > div:last-child {");
    expect(home).toContain("#dokumenty :deep(.tabs__panel) {\n  padding: clamp(20px, 2.1vw, 40px);");
    expect(home).toContain("#dokumenty :deep(.doc-card) {\n  background: #e3e4e8;");
  });
  it("matches light sections to the catalog without changing the dark palettes", () => {
    expect(home).toContain("main > .on-light {");
    expect(home).toContain("--color-sand: #f9fafc;");
    expect(home).toContain("--color-sand2: #edeff5;");
    expect(home).toContain("background: #e3e4e8;");
    expect(home).toContain('main > .on-light :deep(.h2)');
    expect(home).toContain('id="formaty" class="band on-light bg-white! bg-none!"');
  });
  it("removes light section decoration and dark dots except in documents", () => {
    expect(home).toContain("main > .on-light:not(#dokumenty)::before");
    expect(home).toContain("main > .on-light:not(#dokumenty) :deep(.deco)");
    expect(home).toContain("main section:not(#dokumenty) :deep(.deco__dot)");
    expect(home).toContain("main section:not(#dokumenty) :deep(.deco__ring-dot)");
  });
  it("scopes the oil and graphite palettes to sections, excluding the footer", () => {
    expect(home).toContain('id="uslugi" data-palette="oil"');
    expect(home).toContain('id="formaty" class="band on-light bg-white! bg-none!"');
    expect(home).toContain('id="faq" class="band on-light"');
    for (const id of ["podbor", "poryadok", "garantii"]) {
      expect(home).toContain(`id="${id}" data-palette="graphite"`);
    }
    expect(home).toContain('id="cta" data-palette="oil"');
    for (const color of ["#293d46", "#343832", "#ffdc00", "#607780", "#777b70", "#f4f5f2", "#f4f3ed"]) expect(home).toContain(color);
    expect(read("app/components/SiteFooter.vue")).not.toContain("data-palette");
  });
  it("replaces individual machines with type card grids and removes the duplicate category overview", () => {
    expect(home).not.toContain("<HomeTypeSections");
    expect(home).not.toContain("<HomeModelsSignatureSections");
    expect(home).not.toContain('id="katalog"');
    expect(home).not.toContain("От котлована до свай");
    const cards = read("app/components/HomeTypeSections.vue");
    expect(cards).toContain("homeCategorySections(props.categories)");
    expect(cards).toContain("card.productsCount");
    expect(cards).toContain("card.description");
    expect(cards).toContain("formatPriceFrom(card.priceFrom, card.priceUnit)");
    expect(cards).not.toContain("modelPath");
    expect(cards).toContain("<EquipmentCarousel");
    expect(cards).toContain('<template #content="{ item: card }">');
    const carousel = read("app/components/EquipmentCarousel.vue");
    expect(carousel).toContain("'object-cover'");
    expect(carousel).toContain('next > pagination.value.index ? "next" : "previous"');
    expect(carousel).toContain('duration-350');
    expect(carousel).toContain('motion-reduce:translate-x-0!');
    expect(carousel).toContain('@before-leave="disableLeavingPage"');
    expect(carousel).toContain("pagination.models");
    expect(carousel).toContain("grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4");
    expect(carousel).toContain("Предыдущая страница");
    expect(carousel).toContain("Следующая страница");
    expect(carousel).toContain(":aria-current=");
  });
  it("shares the carousel and image shell with services, keeping content in scoped slots", () => {
    for (const path of ["HomeTypeSections", "ServiceEquipmentShowcase"]) {
      const component = read(`app/components/${path}.vue`);
      expect(component).toContain("<EquipmentCarousel");
      expect(component).toContain("<template #content=");
      expect(component).not.toContain("modelPage");
      expect(component).not.toContain("matchMedia");
      expect(component).not.toContain("TransitionGroup");
    }
    const carousel = read("app/components/EquipmentCarousel.vue");
    expect(carousel).toContain('<slot name="content" :item="item" />');
    expect(carousel).toContain('if (transitioning.value || next === pagination.value.index) return');
    expect(carousel).toContain('element.setAttribute("inert", "")');
    expect(carousel).toContain('watch(itemKeys, () => { page.value = 0; })');
    expect(carousel).toContain('onBeforeUnmount(() => removeMediaListeners?.())');
  });
  it("combines the homepage request block and footer in three columns", () => {
    const footer = read("app/components/SiteFooter.vue");
    expect(home).not.toContain('<section id="zayavka"');
    expect(home.split("<SiteFooter ")).toHaveLength(2);
    expect(home).toContain('<SiteFooter v-if="site" :site="site" />');
    expect(footer).not.toContain('<slot name="form"');
    expect(footer).toContain('<LeadForm place="callback"');
    expect(footer).toContain('<footer id="zayavka"');
    expect(footer).toContain('stars stars--far');
    expect(footer).toContain('stars stars--giant');
    expect(footer.indexOf('data-footer-catalog')).toBeLessThan(footer.indexOf('data-footer-form'));
    expect(footer.indexOf('data-footer-form')).toBeLessThan(footer.indexOf('data-footer-contacts'));
    expect(footer).toContain(':to="category.href"');
    expect(footer).toContain('© {{ year }} {{ site.companyName }}.');
    expect(footer).not.toContain('<footer v-else');
  });

  it("keeps the star footer airy with bottom-aligned navigation and no price disclaimer", () => {
    const footer = read("app/components/SiteFooter.vue");
    const stars = footer.slice(footer.indexOf('<footer id="zayavka"'), footer.indexOf('</template>'));
    expect(stars).not.toContain("site.priceDisclaimer");
    expect(stars).toContain("py-20!");
    expect(stars).toContain("md:py-28!");
    expect(stars).toContain("xl:py-32!");
    expect(stars).toContain('data-footer-catalog class="flex min-w-0 flex-col');
    expect(stars).toContain('data-footer-contacts class="flex min-w-0 flex-col');
    expect(stars.match(/lg:mt-auto/g)).toHaveLength(2);
    expect(stars).toContain("[&_form]:p-6!");
    expect(stars).toContain("xl:[&_form]:p-10!");
    expect(stars).toContain("[&_form>div.grid]:gap-6!");
    expect(stars).toContain("data-footer-bottom");
  });

  it("removes desktop footer separators and keeps only two on smaller screens", () => {
    const footer = read("app/components/SiteFooter.vue");
    const stars = footer.slice(footer.indexOf('<footer id="zayavka"'), footer.indexOf('</template>'));
    expect(stars.match(/\bborder-t\b/g)).toHaveLength(4);
    expect(stars.match(/lg:border-t-0/g)).toHaveLength(2);
    expect(stars).not.toContain("lg:border-l");
    expect(stars).not.toContain("<hr");
    const navigation = [...stars.matchAll(/<nav[^>]*>/g)].map(([tag]) => tag);
    expect(navigation).toHaveLength(3);
    for (const tag of navigation) expect(tag).not.toContain("border-");
  });

  it("uses a light always-open single-column homepage FAQ and a single-column shared FAQ", () => {
    const faq = home.slice(home.indexOf('<section id="faq"'), home.indexOf('</main>'));
    expect(faq).toContain('id="faq" class="band on-light"');
    expect(faq).toContain("grid-cols-1 gap-4");
    expect(faq).toContain("max-h-[min(60vh,600px)]");
    expect(faq).toContain("overflow-y-auto");
    expect(faq).toContain('[scrollbar-gutter:stable]');
    expect(faq).toContain('role="region" aria-labelledby="faq-title" tabindex="0" data-faq-scroll');
    expect(faq).toContain('id="faq-title"');
    expect(faq).not.toContain("data-palette");
    expect(faq).not.toContain("<details");
    expect(faq).not.toContain("<summary");
    expect(faq).not.toContain("grid-cols-2");
    expect(read("app/components/FaqList.vue")).toContain('class="grid grid-cols-1 gap-3"');
  });

  it("places the estimate before delivery and the FAQ after delivery", () => {
    const documents = home.indexOf('<section id="dokumenty"');
    const estimate = home.indexOf('<section id="cta"');
    const delivery = home.indexOf('<section id="geografiya"');
    const faq = home.indexOf('<section id="faq"');
    expect(estimate).toBeGreaterThan(documents);
    expect(delivery).toBeGreaterThan(estimate);
    expect(faq).toBeGreaterThan(delivery);
  });

  it("keeps the primary catalog and removes redundant sections", () => {
    for (const id of ["podbor", "garantii", "dokumenty", "geografiya"]) {
      expect(home.split(`id="${id}"`)).toHaveLength(2);
    }
    for (const id of ["modeli", "ceny", "populyarnoe", "pochemu-my", "zadacha", "dopusk", "raschet", "usloviya"]) {
      expect(home).not.toContain(`id="${id}"`);
    }
    expect(read("app/components/SiteHeader.vue")).toContain('to="/stoimost"');
    expect(read("app/components/SiteHeader.vue")).not.toContain('/#ceny');
  });

  it("places the photo catalog after the banner and quick picks before directions", () => {
    expect(home).toContain('section="hero" embedded');
    expect(home).not.toContain('section="categories" embedded');
    expect(home).toContain("homeQuickPicks(home.value?.products ?? [])");
    expect(read("app/components/HomeParkCatalog.vue")).not.toContain("priceDisclaimer");
    expect(read("app/components/SiteHeader.vue")).not.toContain("'sticky'");
    expect(read("app/components/SiteHeader.vue")).not.toContain("fixed?:");
    const banner = home.indexOf("<HomeExperimentalLanding");
    const catalog = home.indexOf("<HomeParkCatalog");
    const directions = home.indexOf('id="uslugi"');
    expect(catalog).toBeGreaterThan(banner);
    expect(directions).toBeGreaterThan(catalog);
    expect(home.indexOf('id="podbor"')).toBeGreaterThan(catalog);
    expect(home.indexOf('id="podbor"')).toBeLessThan(directions);
    const park = read("app/components/HomeParkCatalog.vue");
    expect(park.split('id="tehnika"')).toHaveLength(2);
    expect(park).toContain("md:grid-cols-2 lg:grid-cols-3");
    expect(park).toContain("Вся техника");
    expect(park).toContain(':data-category-slug="card.slug"');
    expect(park).toContain("Фото уточняется");
  });

  it("places exactly quick picks, lease terms, directions and documents first after the catalog", () => {
    const catalog = home.indexOf("<HomeParkCatalog");
    const sections = [...home.matchAll(/<section id="([^"]+)"/g)];
    const positions = sections.map(match => match.index);
    const expected = ["podbor", "smena", "uslugi", "dokumenty", "garantii", "formaty", "poryadok", "pokazateli", "cta", "geografiya", "partnerstvo", "faq"];
    expect(home).not.toContain('id="o-kompanii"');
    const expectedPositions = expected.map(id => home.indexOf(`<section id="${id}"`));

    expect(catalog).toBeGreaterThan(-1);
    for (const position of expectedPositions) expect(position).toBeGreaterThan(catalog);
    expect(positions.slice(0, 4)).toEqual(expectedPositions.slice(0, 4));
    expect(positions).toEqual(expectedPositions);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
  });

  it("places guarantees immediately before formats among top-level section IDs", () => {
    const main = home.slice(home.indexOf('<main id="main">'), home.indexOf('</main>'));
    const sectionIds: string[] = [];
    let depth = 0;
    for (const [tag] of main.matchAll(/<\/?section\b[^>]*>/g)) {
      if (tag.startsWith("</")) {
        depth--;
      } else {
        const id = tag.match(/\sid="([^"]+)"/)?.[1];
        if (depth === 0 && id) sectionIds.push(id);
        depth++;
      }
    }
    const guarantees = sectionIds.indexOf("garantii");
    expect(guarantees).toBeGreaterThan(-1);
    expect(sectionIds[guarantees + 1]).toBe("formaty");
  });

  it("places one tender card after document tabs, not inside their loop", () => {
    const start = home.indexOf('<section id="dokumenty"');
    const end = home.indexOf('<section id="o-kompanii"');
    const documents = home.slice(start, end);
    expect(documents.match(/id="tendery"/g)).toHaveLength(1);
    expect(documents.indexOf('id="tendery"')).toBeGreaterThan(documents.lastIndexOf('</section>', documents.indexOf('id="tendery"')));
    expect(documents).toContain('data-tender-cta');
    expect(home).not.toContain('id: "tender"');
    expect(home).not.toContain('минимальный заказ — одна смена');
    expect(home).not.toContain('Заправка, ТО и текущий ремонт — наша зона');
  });

  it("uses the approved warm palette through shared tokens", () => {
    expect(home).not.toContain('route.query.palette');
    expect(home).not.toContain('warmAmberPalette');
    expect(home).toContain('class: "landing-page"');
    expect(home).not.toContain('href: "/landing/warm-amber.css"');
    expect(read("public/landing/warm-amber.css")).toContain("#f7f3ed");
    expect(read("public/landing/warm-amber.css")).toContain("#ffa43e");
    expect(read("app/assets/css/tailwind.css")).toContain("#f7f3ed");
    expect(read("app/layouts/default.vue")).not.toContain("warm-amber.css");
    expect(read("nuxt.config.ts")).not.toContain("warm-amber.css");
  });
});
