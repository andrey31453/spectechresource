import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const home = read("app/pages/index.vue");
const editorial = read("app/components/HomeEditorialSections.vue");
const editorialText = editorial.replace(/<[^>]+>/g, "");

describe("consolidated homepage content", () => {
  it("uses Tailwind sections without the removed legacy data and styles", () => {
    expect(editorial).toContain("data-home-editorial");
    expect(editorial).not.toContain("<style");
    expect(editorial.match(/class="bg-carbon text-white"/g)).toHaveLength(6);
    expect(editorial).toContain("font-sans");
    expect(editorial).toContain("[font-family:var(--font-logo)]");
    for (const removed of ["leaseTabs", "docTabs", "PHOTOS", "stepIcons", "stepsLabel", "data-palette", "#partnerstvo", "#tendery"]) {
      expect(home).not.toContain(removed);
      expect(editorial).not.toContain(removed);
    }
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

  it("keeps the primary catalog and removes redundant sections", () => {
    for (const id of ["modeli", "ceny", "populyarnoe", "pochemu-my", "zadacha", "dopusk", "raschet", "usloviya"]) {
      expect(home).not.toContain(`id="${id}"`);
    }
    expect(read("app/components/SiteHeader.vue")).toContain('to="/stoimost"');
    expect(read("app/components/SiteHeader.vue")).not.toContain('/#ceny');
  });

  it("places the photo catalog after the banner and quick picks before directions", () => {
    expect(home).toContain('section="hero" embedded');
    expect(home).not.toContain('section="categories" embedded');
    expect(editorial).toContain("homeQuickPicks(props.products)");
    expect(read("app/components/HomeParkCatalog.vue")).not.toContain("priceDisclaimer");
    expect(read("app/components/SiteHeader.vue")).not.toContain("'sticky'");
    expect(read("app/components/SiteHeader.vue")).not.toContain("fixed?:");
    const banner = home.indexOf("<HomeExperimentalLanding");
    const catalog = home.indexOf("<HomeParkCatalog");
    const directions = home.indexOf('<HomeEditorialSections');
    expect(catalog).toBeGreaterThan(banner);
    expect(directions).toBeGreaterThan(catalog);
    const park = read("app/components/HomeParkCatalog.vue");
    expect(park.split('id="tehnika"')).toHaveLength(2);
    expect(park).toContain("sm:grid-cols-2");
    expect(park).toContain("md:grid-cols-3");
    expect(park).toContain("lg:grid-cols-4");
    expect(park).toContain("Вся техника");
    expect(park).toContain(':data-category-slug="card.slug"');
    expect(park).toContain("Фото уточняется");
  });

  it("places all twelve approved copy blocks between the unchanged catalog and FAQ", () => {
    expect(home.indexOf('<HomeEditorialSections')).toBeGreaterThan(home.indexOf('<HomeParkCatalog'));
    expect(home.indexOf('<HomeEditorialSections')).toBeLessThan(home.indexOf('<section id="faq"'));
    const ids = [...editorial.matchAll(/<section id="([^"]+)"/g)].map(match => match[1]);
    expect(ids).toEqual(["geografiya", "podbor", "o-kompanii", "zadachi", "uslugi", "formaty", "vybor", "podgotovka", "smena", "poryadok", "dokumenty", "cta"]);
    expect(editorial.indexOf('id="geografiya"')).toBeLessThan(editorial.indexOf('id="o-kompanii"'));
    expect(editorial).toContain("Широкий ассортимент спецтехники для объектов в Москве и по всей Московской области");
    const document = read("docs/homepage-copy.md");
    expect(document).toContain("Широкий ассортимент спецтехники для объектов в Москве и по всей Московской области");
    const approved = document.slice(document.indexOf("### Блок 03а."), document.indexOf("### Блок 15."));
    const headings = [...approved.matchAll(/^## (.+)$/gm)].map(match => match[1]);
    expect(headings).toHaveLength(12);
    for (const title of headings) expect(editorialText).toContain(title);
  });

  it("keeps the final editorial CTA immediately before the homepage FAQ", () => {
    expect(editorial).toMatch(/<section id="cta"[^]*?<\/section>\s*<\/div>\s*<\/template>\s*$/);
    expect(home).toMatch(/<HomeEditorialSections\b[^>]*\/>\s*<section id="faq"/);
  });

  it("separates service cards from tasks and uses API descriptions with a neutral fallback", () => {
    const tasks = editorial.slice(editorial.indexOf('<section id="zadachi"'), editorial.indexOf('<section id="uslugi"'));
    const services = editorial.slice(editorial.indexOf('<section id="uslugi"'), editorial.indexOf('<section id="formaty"'));
    expect(tasks).toContain('v-for="(task, index) in tasks"');
    expect(tasks).not.toContain("service.href");
    expect(tasks).not.toContain("<nav");
    expect(editorial.match(/id="uslugi"/g)).toHaveLength(1);
    expect(services).toContain('v-for="service in services"');
    expect(services).toContain("service.description?.trim() ||");
    expect(services).toContain("Перейдите на страницу услуги");
    expect(services).toContain(':href="service.href"');
    expect(services).toContain("{{ service.title }}");
    expect(services).toContain("Список услуг пока не опубликован");
    expect(read("server/api/home.get.ts")).toContain("description: service.description");
  });

  it("styles the tasks directions as a dark block with mockup slanted step markers", () => {
    const tasks = editorial.slice(editorial.indexOf('<section id="zadachi"'), editorial.indexOf('<section id="uslugi"'));
    expect(tasks).toContain('class="bg-carbon text-white"');
    expect(tasks).toContain('<SectionKicker text="Направления работ" tone="dark"');
    expect(tasks).toContain('<h2 id="home-tasks-title" :class="[heading, \'uppercase! font-bold!\']">');
    expect(tasks).toContain('v-for="(task, index) in tasks"');
    expect(tasks).toContain("data-home-step-mark");
    expect(tasks).toContain('viewBox="0 0 176.878 7.572"');
    expect(tasks).toContain("fill-flame");
    expect(tasks).toContain("'uppercase! min-h-14'");
    expect(tasks).toContain("data-home-order-flow");
    expect(tasks).toContain("data-home-order-arrow");
    expect(tasks).toContain('viewBox="0 0 1710 72.25"');
    expect(tasks).toContain("lg:grid-cols-4");
    expect(tasks).not.toContain("border-t-4 border-flame pt-5");
    expect(tasks).toContain('href="#zayavka"');
  });

  it("turns the quick picks into a scrollable one-row carousel with cover photos, dots and arrow controls", () => {
    const podbor = editorial.slice(editorial.indexOf('<section id="podbor"'), editorial.indexOf('<section id="o-kompanii"'));
    expect(podbor).toContain("data-home-quick-picks");
    expect(podbor).toContain('ref="machineRail"');
    expect(podbor).toContain("overflow-x-auto");
    expect(podbor).toContain("[scroll-snap-type:x_mandatory]");
    expect(podbor).toContain("snap-start");
    expect(podbor).toContain("xl:w-[calc((100%_-_3.75rem)/4)]");
    expect(podbor).toContain("object-cover");
    expect(podbor).not.toContain("object-contain");
    expect(podbor).not.toContain("md:grid-cols-2");
    expect(podbor).toContain("v-for=\"number in machinePositions\"");
    expect(editorial).toContain("machines.value.length - machineVisible.value + 1");
    expect(podbor).toContain("data-home-quick-picks-prev");
    expect(podbor).toContain("data-home-quick-picks-next");
    expect(podbor).toContain('viewBox="0 0 32 20"');
    expect(podbor).toContain("Предыдущая карточка");
    expect(podbor).toContain("Следующая карточка");
    expect(podbor).toContain("machineIndex === number - 1");
    expect(podbor).toContain(':aria-label="formatPriceFrom(machineAmount(machine), machineUnit(machine))"');
    expect(editorial).toContain("от ${money} ₽");
    expect(podbor).toContain("after:absolute after:inset-0");
    expect(podbor).not.toContain("Узнать условия аренды");
    expect(podbor).not.toContain("machine.shortDesc");
    expect(podbor).toContain("machine.specs.slice(0, 3)");
    expect(podbor).toContain("items-end justify-between");
    expect(podbor.indexOf('href="/catalog"')).toBeGreaterThan(-1);
    expect(podbor.indexOf('href="/catalog"')).toBeLessThan(podbor.indexOf("data-home-quick-picks"));
    expect(podbor).toContain('class="relative flex w-[85%]');
    expect(podbor).toContain("text-ash");
    expect(podbor).toContain("hover:text-flame");
    expect(podbor).not.toContain("opacity-0");
    expect(podbor).not.toContain("pointer-events-none");
    const prev = podbor.indexOf("data-home-quick-picks-prev");
    const dots = podbor.indexOf('role="group" aria-label="Выбор позиции"');
    const next = podbor.indexOf("data-home-quick-picks-next");
    expect(prev).toBeGreaterThan(-1);
    expect(prev).toBeLessThan(dots);
    expect(dots).toBeLessThan(next);
    expect(editorial).toContain("setInterval(() => machineGo(1), 5000)");
    expect(editorial).not.toContain('replaceAll("0", "O")');
    expect(editorial).toContain("prefers-reduced-motion: reduce");
  });

  it("keeps header fallback anchors and routes lead CTAs through the shared drawer", () => {
    const header = read("app/components/SiteHeader.vue");
    for (const id of ["smena", "o-kompanii"]) {
      expect(header).toContain(`/#${id}`);
      expect(editorial).toContain(`id="${id}"`);
    }
    expect(editorial.match(/href="#zayavka"/g)).toHaveLength(5);
    expect(read("app/app.vue")).toContain('["#zayavka", "#raschet", "#model-order"].includes(url.hash)');
    expect(editorial).toContain(':href="machine.href"');
    expect(editorial).toContain(':href="service.href"');
    expect(editorial).toContain('v-if="machines.length"');
    expect(editorial).toContain('v-if="services.length"');
    expect(editorial).toContain('@error="failedImages[machine.id] = true"');
  });

  it("styles service cards as mockup gray blocks with a slanted yellow bar and hover chevrons", () => {
    const services = editorial.slice(editorial.indexOf('<section id="uslugi"'), editorial.indexOf('<section id="formaty"'));
    expect(services).toContain("data-home-service-card");
    expect(services).toContain("bg-[#E6E6E8]");
    expect(services).toContain("hover:bg-flame");
    expect(services).toContain("focus-within:bg-flame");
    expect(services).toContain("data-home-step-mark");
    expect(services).toContain("viewBox=\"0 0 176.878 7.572\"");
    expect(services).toContain("serviceTitle");
    expect(editorial).toContain('serviceTitle = "m-0! text-xl! leading-snug! font-bold! tracking-normal! uppercase! text-inherit!"');
    expect(services).toContain("after:absolute after:inset-0");
    expect(services).not.toContain('name="excavator"');
    expect(services).toContain("h-0.5 w-[96%] bg-flame");
    expect(services).not.toContain("border-t-4 border-flame bg-[#edeff5]");
  });

  it("reveals the service chevron affordance for hover and keyboard while preserving touch navigation", () => {
    expect(editorial).toContain("data-home-service-panel");
    expect(editorial).toContain("[@media(hover:hover)]:invisible");
    expect(editorial).toContain("group-hover:visible");
    expect(editorial).toContain("group-focus-within:visible");
    expect(editorial).toContain('<SiteIcon name="chevrons"');
    expect(editorial).toContain("text-ash");
    expect(read("app/components/SiteIcon.vue")).toContain("name === 'chevrons'");
    expect(editorial).toMatch(/<h3[^]*?<a :href="service.href"/);
  });

  it("uses the shared section kicker and mockup slanted markers in the order flow", () => {
    expect(editorial.match(/<SectionKicker\b/g)).toHaveLength(12);
    expect(editorial).toContain('<SectionKicker text="Подбор техники"');
    expect(editorial).toContain('<SectionKicker text="Порядок работы" tone="dark"');
    expect(read("app/components/SectionKicker.vue")).toContain("11.645px");
    expect(editorial).toContain("data-home-order-arrow");
    expect(editorial).toContain('viewBox="0 0 1710 72.25"');
    expect(editorial).toContain('stroke-width="1.5"');
    expect(editorial).toContain('viewBox="0 0 176.878 7.572"');
    expect(editorial).toContain("data-home-step-mark");
    expect(editorial).not.toContain("border-t border-white/30 pt-5");
    expect(editorial).not.toContain("Начать подбор");
  });

  it("separates preparation, company order steps, documents and geography", () => {
    const document = read("docs/homepage-copy.md");
    const steps = editorial.slice(editorial.indexOf("const orderSteps"), editorial.indexOf("</script>"));
    expect([...steps.matchAll(/title: "([^"]+)"/g)].map(match => match[1]))
      .toEqual(["Заявка", "Подбор техники", "Расчёт", "Подача на объект"]);
    for (const title of ["Подготовьте въезд — сберегите время", "Условия аренды — в договоре", "Москва и Московская область — работаем здесь", "Москва", "Московская область"]) {
      expect(editorialText).toContain(title);
      expect(document).toContain(title);
    }
    const geography = editorial.slice(editorial.indexOf('<section id="geografiya"'), editorial.indexOf('<section id="podbor"'));
    expect(geography.match(/cardTitleFlame/g)).toHaveLength(2);
    expect(geography.match(/geoCard/g)).toHaveLength(2);
    expect(geography.match(/geoBar/g)).toHaveLength(2);
    expect(geography).toContain('<h3 :class="cardTitleFlame">Москва</h3>');
    expect(geography).toContain('<h3 :class="cardTitleFlame">Московская область</h3>');
    expect(geography).not.toContain('viewBox="0 0 48 48"');
    expect(geography).not.toContain("border-white/20");
    expect(editorial).toContain('border-t border-flame bg-coal');
    expect(editorial).toContain("ml-[7%] block h-1.5 w-[22%]");
    const documents = editorial.slice(editorial.indexOf('<section id="dokumenty"'), editorial.indexOf('</section>', editorial.indexOf('<section id="dokumenty"')));
    expect(documents).toContain('href="/kontakty"');
    for (const removed of ["согласовать до начала", "ЭДО", "НДС", "В день подачи", "Проверьте"]) {
      expect(documents).not.toContain(removed);
    }
    const costs = editorial.slice(editorial.indexOf("const costs"), editorial.indexOf("const orderSteps"));
    expect([...costs.matchAll(/icon: "([^"]+)"/g)].map(match => match[1]))
      .toEqual(["excavator", "clock", "truck", "helmet"]);
    for (const title of ["Техника и оборудование", "Срок аренды", "Доставка", "Состав работ"]) {
      expect(costs).toContain(title);
      expect(document).toContain(title);
    }
    expect(editorial).toContain('<SiteIcon :name="item.icon"');
    expect(editorial.indexOf("data-home-cost-cta")).toBeGreaterThan(editorial.indexOf("data-home-cost-cards"));
    expect(editorial).not.toContain("До подтверждения заказа уточните");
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
