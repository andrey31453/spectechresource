import { readFileSync, existsSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

describe("shared design system", () => {
  it("keeps the minimal catalog composition with white cards and yellow hover", () => {
    const catalog = read("app/components/HomeParkCatalog.vue");
    expect(catalog).toContain("max-w-site");
    expect(catalog).toContain("auto-rows-fr");
    expect(catalog).toContain("rounded-lg bg-white shadow-[");
    expect(catalog).toContain("hover:shadow-[");
    expect(catalog).toContain("hover:bg-flame");
    expect(catalog).toContain("bg-[#E3E4E8]");
    expect(catalog).toContain("bg-[#F9FAFC]");
    expect(catalog).not.toContain("linear-gradient");
    expect(catalog).toContain("object-contain");
    expect(catalog).toContain("object-bottom");
    expect(catalog).toContain("min-h-[clamp(220px,23vw,300px)]");
    expect(catalog).toContain("h-auto! w-[132%]!");
    expect(catalog).toContain("Нужна другая техника?");
    const requestCard = catalog.slice(catalog.lastIndexOf('<article'));
    expect(requestCard).not.toContain('data-park-order-panel');
    expect(requestCard).not.toContain('Заказать');
    expect(requestCard.match(/<a\s/g)).toHaveLength(1);
    expect(requestCard).toContain("hover:bg-flame");
    expect(requestCard).toContain("bg-white");
    expect(requestCard).toContain("hover:scale-[1.03]");
    expect(requestCard).toContain("motion-reduce:scale-100!");
    expect(requestCard).toContain("grid-cols-[17.82cqw_minmax(0,1fr)]");
    expect(requestCard).toContain("gap-y-3 pr-3 pl-[6px] text-left");
    expect(requestCard).toContain("col-start-1 row-start-1");
    expect(requestCard).toContain("col-start-2 row-start-1");
    expect(requestCard).toContain("col-start-2 row-start-2");
    expect(catalog).not.toContain("object-cover");
    expect(catalog).not.toContain("Полный парк:");
    expect(catalog).toContain("sections.length + 1");
    expect(catalog).not.toContain("PRICE_UNIT_LABEL");
    expect(catalog).toContain("w-[132%]");
    expect(catalog).toContain("data-park-order-panel");
    expect(catalog).toContain("invisible absolute top-full");
    expect(catalog).toContain("bg-coal!");
    expect(catalog).toContain("group-focus-within:visible");
    expect(catalog).toContain("uppercase");
    expect(catalog).toMatch(/replaceAll\(["']0["'],\s*["']O["']\)/);
    expect(catalog).toMatch(/:aria-label="\s*card\.priceFrom\s*\?/);
    expect(catalog).toContain(':data-category-slug="card.slug"');
    expect(catalog).toContain('role="group"');
    expect(catalog).toContain(':aria-pressed="selected === section.slug"');
    expect(catalog).not.toContain("flex-wrap");
  });
  it("uses a subtle footer link background and color-based button hover", () => {
    const footer = read("app/components/SiteFooter.vue");
    expect(footer).toContain("[&_a:hover]:bg-flame/10");
    expect(footer).toContain("[&_a:hover]:no-underline!");
    expect(footer).toContain("[&_a]:px-2");
    expect(footer).toContain("[&_a]:-mx-2");
    expect(footer).toContain("[&_a]:rounded-field");
    const buttons = read("app/components/SiteButton.vue");
    expect(buttons).not.toContain("hover:brightness");
    expect(buttons).not.toContain("hover:shadow");
    expect(buttons).not.toContain("hover:translate");
    const landing = read("public/landing/style.css");
    expect(landing).not.toContain(".btn:hover{transform:");
    expect(landing).not.toContain(".btn--primary:hover{box-shadow:");
    expect(buttons).not.toContain("hover:border");
    expect(buttons).toContain("hover:bg-flame2");
    for (const path of ["app/components/ProductArticle.vue", "app/components/CtaBlock.vue", "app/components/HomeParkCatalog.vue", "app/components/LeadDrawer.vue", "app/components/TypePhotoGallery.vue"]) {
      expect(read(path)).not.toContain("hover:border");
    }
    const css = read("app/assets/css/tailwind.css");
    expect(css).toMatch(/button\[type="submit"\]:hover:not\(:disabled\)\s*\{\s*background-image: none;\s*background-color: var\(--color-flame2\);/);
  });
  it("uses the homepage palette and font globally instead of page-specific overrides", () => {
    const home = read("app/pages/index.vue");
    expect(home).not.toContain('href: "/landing/warm-amber.css"');
    expect(home).not.toContain('key: "landing-font"');
    const config = read("nuxt.config.ts");
    expect(config).not.toContain("googleapis.com");
    expect(config).not.toContain("fonts.gstatic.com");
    expect(config).not.toContain("Inter");
    const tokens = read("app/assets/css/tailwind.css");
    expect(tokens).toMatch(/@font-face\s*\{[^}]*font-family: "Golos Text VF";/);
    expect(tokens).toContain('src: url("/fonts/golos-text-vf.ttf") format("truetype");');
    expect(tokens).not.toContain("truetype-variations");
    expect(tokens).toContain('src: url("/fonts/tt-lakes-neue-exp-black-it.ttf") format("truetype");');
    expect(tokens).toContain('--font-sans: "Golos Text VF"');
    expect(tokens).toContain('--color-flame: #ffdc00;');
    expect(tokens).toContain('--color-accent: #ffdc00;');
    expect(tokens).toContain('--color-sand: #f7f3ed;');
  });
  it("uses the mockup yellow #ffdc00 as the only yellow, with #ffe45c as its hover", () => {
    const tokens = read("app/assets/css/tailwind.css");
    expect(tokens).toContain("--color-flame: #ffdc00;");
    expect(tokens).toContain("--color-flame2: #ffe45c;");
    expect(tokens).not.toContain("--color-volt");
    const files = [
      "app/assets/css/tailwind.css",
      "app/assets/css/main.css",
      "app/pages/index.vue",
      "app/components/AboutCompany.vue",
      "app/components/ProductArticle.vue",
      "app/components/LeadDrawer.vue",
      "app/components/BannerGallery.vue",
      "app/components/HomeParkCatalog.vue",
      "public/landing/style.css",
    ];
    for (const path of files) {
      const css = read(path);
      expect(css, path).not.toMatch(/#f5c842|#ffd600|#ffdd00|#d9b800/i);
    }
  });
  it("owns the complete footer and its star styles independently of the homepage", () => {
    const footer = read("app/components/SiteFooter.vue");
    expect(footer.match(/<footer\b/g)).toHaveLength(1);
    expect(footer).toContain('useFetch<NavDto>("/api/nav"');
    expect(footer).toContain('content.value?.categories ?? []');
    expect(footer).toContain('content.value?.services ?? []');
    expect(footer).toContain('<LeadForm place="callback" :categories="categoryOptions"');
    expect(footer).toContain('<style scoped>');
    expect(footer).toContain('--stars-far-field:');
    expect(footer).toContain('prefers-reduced-motion: reduce');
    expect(footer).not.toContain('landing-page');
    expect(footer).not.toContain('stars?:');
    expect(read("public/landing/style.css")).not.toContain('--stars-far-field');
  });
  it("keeps the light mockup header with a static city, catalog dropdown and company link", () => {
    const header = read("app/components/SiteHeader.vue");
    expect(header).toContain("bg-canvas");
    expect(header).toContain("text-coal");
    expect(header).toContain("h-[clamp(72px,11.2vw,215px)]");
    expect(header).toContain("Москва");
    expect(header).toMatch(/<SiteIcon name="mockup-pin"[^>]*\/>Москва/);
    expect(header).toContain(':to="aboutLink"');
    expect(header).toContain('aboutHref');
    expect(header).toContain("Запросить расчет");
    expect(header).toContain('href="#zayavka"');
    expect(header).toContain('to="/stoimost"');
    expect(header).not.toContain("Все услуги");
    expect(header).not.toContain("bg-night");
  });
  it("stacks the static homepage header above the 428px banner instead of overlapping", () => {
    const home = read("app/pages/index.vue");
    expect(home).toMatch(/<SiteHeader[^>]*\/>/);
    expect(home).not.toMatch(/<SiteHeader[^>]*fixed/);
    const banner = read("app/components/BannerGallery.vue");
    expect(banner).toContain("h-[min(22.3005vw,428.17px)]");
    expect(banner).toContain("object-center");
    expect(banner).toContain("[&_h2]:tracking-normal");
    expect(banner).toContain("lg:max-w-[min(19.375vw,372px)]");
    expect(banner).not.toContain("pt-[96px]");
  });
  it("uses the same fixed 50/25/25 columns for every price table", () => {
    const prices = read("app/pages/stoimost.vue");
    expect(prices).toContain("table-fixed");
    expect(prices).toContain('<col class="w-1/2">');
    expect(prices.split('<col class="w-1/4">')).toHaveLength(3);
  });
  it("shares soft corner tokens with legacy landing components", () => {
    const tokens = read("app/assets/css/tailwind.css");
    expect(tokens).toContain("--radius-card: 8px;");
    expect(tokens).toContain("--radius-field: 6px;");
    const landing = read("public/landing/style.css");
    expect(landing).toContain("border-radius:var(--radius-card)");
    expect(landing).toContain("border-radius:var(--radius-field)");
    expect(landing).not.toMatch(/border-radius:[23]px/);
    expect(read("app/pages/stoimost.vue")).toContain("overflow-x-auto rounded-card border");
  });
  it("keeps the interlocking logo in the admin shell", () => {
    const logo = read("app/components/SiteLogo.vue");
    expect(logo).toContain("M512 822L818 645");
    expect(logo).toContain("M206 499L308 440");
    expect(logo).toContain("translate(0 1024) scale(1 -1)");
    const admin = read("app/layouts/admin.vue");
    expect(admin).toContain("<SiteLogo");
    expect(admin).not.toContain("M0 35.5");
  });
  it("renders the public brand inline so it inherits currentColor and keeps image variants behind the query marker", () => {
    const brand = read("app/components/SiteBrand.vue");
    expect(brand).toContain("brandLogoSource(route.query.utm_content)");
    expect(brand).toContain("<SiteLogoSvg");
    expect(brand).toContain('v-if="logoSource"');
    expect(brand).not.toContain("brand-vector");
    expect(brand).not.toContain("mask-image");

    const inline = read("app/components/SiteLogoSvg.vue");
    expect(inline).toContain('from "~/assets/brand/logo-str.svg?raw"');
    expect(inline).toContain('v-html="svg"');
    expect(inline).toContain("useId()");
    expect(inline).toContain('/id="(glyph-[^"]+)"/g');
    expect(inline).toContain('/href="#(glyph-[^"]+)"/g');
    expect(inline).toContain("height: clamp(52px, 7.468875vw, 143.4024px)");
  });
  it("keeps the complete original vector logo and distributes the header across its full width", () => {
    const logo = read("app/assets/brand/logo-str.svg");
    expect(logo).toContain('viewBox="104.2363 32.0712 226.7637 143.4025"');
    expect(logo).not.toMatch(/<image\b/);
    expect(logo).toContain('fill="currentColor"');
    const header = read("app/components/SiteHeader.vue");
    expect(header).toContain("px-[clamp(20px,2vw,40px)]");
    expect(header).toContain("hidden flex-1 items-center justify-evenly gap-4 lg:flex");
    expect(header).not.toContain("xl:absolute");
    expect(header).not.toContain("xl:ml-");
  });
  it("keeps the mobile header actions until they move into the menu", () => {
    const header = read("app/components/SiteHeader.vue");
    expect(header).toContain("min-[450px]:flex xl:hidden");
    expect(header).toContain("min-[550px]:inline-flex");
    expect(header).toMatch(/<summary[^>]*rounded-\[20px\][^>]*aria-label="Меню"[^>]*><SiteIcon name="menu"/);
    expect(header).toContain('<span class="sr-only">Меню</span>');
    expect(header).toMatch(/min-\[550px\]:hidden">Запросить расчет/);
  });
  it("keeps the corrected header details and single-line banner action", () => {
    const header = read("app/components/SiteHeader.vue");
    expect(header).toContain('name="mockup-pin"');
    expect(header).toContain('<span class="opacity-50">Мы онлайн</span>');
    expect(header).toContain("mt-[min(0.36vw,6.91px)]");
    expect(header).toContain("text-[clamp(17px,1.72vw,33px)]");
    expect(header).toMatch(/font-normal whitespace-nowrap[^\n]+Запросить расчет/);
    expect(header).not.toMatch(/Каталог\s*<SiteIcon/);
    const banner = read("app/components/BannerGallery.vue");
    expect(banner).toContain("[&>div>button]:whitespace-nowrap");
    expect(banner).toContain("absolute inset-0 opacity-80");
  });
  it("declares existing favicon assets globally", () => {
    const config = read("nuxt.config.ts");
    for (const name of ["favicon.ico", "favicon.svg", "favicon-32x32.png", "apple-touch-icon.png"]) {
      expect(config).toContain(`/${name}?v=6`);
      expect(existsSync(new URL(`../public/${name}`, import.meta.url))).toBe(true);
    }
  });
  it("uses shared navigation on home and internal pages", () => {
    for (const path of ["app/pages/index.vue", "app/layouts/default.vue"]) {
      const source = read(path);
      expect(source).toContain("<SiteHeader");
      expect(source).toContain("<SiteFooter");
    }
  });
  it("uses the same catalog types source in the header on home and internal pages", () => {
    const home = read("app/pages/index.vue");
    const layout = read("app/layouts/default.vue");
    expect(home).toContain("const headerTypes = await useCatalogNavigation()");
    expect(home).toMatch(/<SiteHeader[^>]*:categories="headerTypes"/);
    expect(home).not.toMatch(/<SiteHeader[^>]*:categories="categories"/);
    expect(home).toContain('<SiteFooter v-if="site" :site="site" />');
    expect(layout).toContain('<SiteFooter v-if="site" :site="site" />');
    expect(layout).toContain("const navCategories = await useCatalogNavigation()");
    expect(layout).toMatch(/<SiteHeader[^>]*:categories="navCategories"/);
    const navigation = read("app/composables/useCatalogNavigation.ts");
    expect(navigation).toContain('"/api/catalog"');
    expect(navigation).toContain("parentId !== null");
    expect(navigation).not.toContain("/api/home");
  });
  it("does not duplicate Tailwind utilities or global theme in landing CSS", () => {
    const css = read("public/landing/style.css");
    expect(css).not.toContain("@layer theme");
    expect(css).not.toContain("@layer utilities");
    expect(css).toContain("body.landing-page");
    expect(read("app/assets/css/main.css")).not.toMatch(/body:not\(\.landing-page\) \.grid\s*\{/);
  });
  it("uses the home catalog card grid on category pages without a sidebar", () => {
    const landing = read("app/components/CategoryLanding.vue");
    expect(landing).toContain('<CategoryParkCards :categories="category.children"');
    expect(landing).toContain('<CatalogModelsGrid :products="category.products" :categories="category.children"');
    expect(landing).not.toContain("<aside");
    expect(read("app/components/CategoryParkCards.vue")).toContain("md:grid-cols-2 lg:grid-cols-3");
    expect(read("app/components/CatalogModelsGrid.vue")).toContain("md:grid-cols-2 lg:grid-cols-3");
  });
  it("keeps product and subcategory images contained like the home catalog", () => {
    expect(read("app/components/CatalogModelsGrid.vue")).toContain("object-contain");
    expect(read("app/components/CatalogModelsGrid.vue")).not.toContain("object-cover");
    expect(read("app/components/CategoryParkCards.vue")).toContain("object-contain");
    expect(read("app/components/HomeParkCatalog.vue")).toContain("object-contain");
  });
  it("pairs a contained category image with its short description without disclaimers", () => {
    const landing = read("app/components/CategoryLanding.vue");
    expect(landing).toContain("data-category-intro");
    expect(landing).toContain("md:grid-cols-2");
    expect(landing).toContain("rounded-card object-contain");
    expect(landing).toContain("{{ category.shortDesc }}");
    expect(landing).not.toContain("Наличие конкретной модели");
    expect(landing).not.toContain("site.priceDisclaimer");
  });
  it("shows one home-catalog price per product card and handles missing prices", () => {
    const grid = read("app/components/CatalogModelsGrid.vue");
    expect(grid).toContain("const value = product.pricePerShift ?? product.pricePerHour");
    expect(grid).toContain('formatMoney(value)?.replaceAll("0", "O")');
    expect(grid).toContain("₽/${short}");
    expect(grid).toContain('label: "По запросу"');
    expect(grid).toContain('aria: "Цена по запросу"');
    expect(grid).toContain("whitespace-nowrap");
  });
  it("uses the home catalog palette on category pages and product cards", () => {
    expect(read("app/layouts/default.vue")).toContain("has-[[data-category-page]]:bg-[#F9FAFC]");
    const landing = read("app/components/CategoryLanding.vue");
    expect(landing).toContain("data-category-page");
    expect(landing).toContain("bg-[#EDEFF5]");
    const grid = read("app/components/CatalogModelsGrid.vue");
    expect(grid).toContain("bg-[#E3E4E8] text-coal");
    expect(grid).toContain("text-ash");
    expect(grid).not.toContain("text-muted");
    const cards = read("app/components/CategoryParkCards.vue");
    expect(cards).toContain("bg-[#EDEFF5]");
    expect(cards).toContain("bg-[#E3E4E8]");
  });
  it("styles product detail pages like the home catalog with accessible undotted prices", () => {
    const page = read("app/components/ProductArticle.vue");
    expect(read("app/layouts/default.vue")).toContain("has-[[data-product-page]]:bg-white");
    expect(page).toContain("data-product-page");
    expect(page).toContain("data-product-panel");
    expect(page).toContain("data-product-price-panel");
    expect(page).toContain("rounded-card bg-white p-5 text-left text-[#193033]");
    expect(page).toContain("shadow-[0_20px_12px_-16px_rgba(0,30,85,.1),0_8px_24px_18px_rgba(0,30,85,.05)]");
    expect(page).toContain("border-b border-rail pb-4");
    expect(page).toContain("Смена 8 часов");
    expect(page).toContain("Один час");
    expect(page).toContain("font-bold tabular-nums text-[#193033]");
    expect(page).toContain("[font-family:var(--font-logo)]");
    expect(page).toContain("grid-cols-2 max-[359px]:grid-cols-1");
    expect(page).toContain(">Заказать технику</SiteButton>");
    expect(page).toContain("rounded-card border-t-4 border-flame bg-[#193033] px-5 py-10 text-white");
    const contact = page.slice(page.indexOf('<section v-if="site"'));
    expect(contact).toContain("Подберём технику под вашу задачу</h2>");
    expect(contact).not.toContain("<SiteButton");
    expect(contact).not.toContain("site.phone");
    expect(page).toContain("data-product-contact");
    expect(page).toContain("bg-[#193033]");
    expect(page).not.toContain("<CtaBlock");
    expect(page).toContain("bg-[#F2F3F5]");
    expect(page).toContain("minmax(0,58fr)_minmax(0,42fr)");
    expect(page).toContain("data-product-thumbnails");
    expect(page).toContain('@click="selectedPhoto = index"');
    expect(page).toContain(':aria-pressed="selectedPhoto === index"');
    expect(page).toContain("[&>div]:border-b");
    expect(page).toContain("[&_dd]:font-medium!");
    expect(page).toContain("[&_dt]:font-medium");
    expect(page).toContain("watch(() => props.product.id");
    expect(page).toContain("object-cover");
    expect(page).not.toContain("Вся категория");
    expect(page).not.toContain("site.priceDisclaimer");
    expect(page).toContain('>Заказать технику</SiteButton>');
    expect(page).not.toContain("text-muted");
  });
  it("uses a cool drawer palette and clearly identifies preselected equipment", () => {
    const drawer = read("app/components/LeadDrawer.vue");
    expect(drawer).toContain("data-lead-drawer");
    expect(drawer).toContain("bg-[#F9FAFC]");
    expect(drawer).not.toContain("bg-sand");
    expect(drawer).toContain("data-lead-selection");
    expect(drawer).toContain("Выбранная техника");
    expect(drawer).toContain("border-l-4 border-flame bg-[#193033]");
    expect(drawer).toContain("[&_input:not([type=checkbox])]:bg-white");
    expect(read("app/pages/index.vue")).toContain("#dokumenty :deep(.bg-scheme)");
  });
  it("offers contextual help and the shared lead form when models are unavailable", () => {
    const grid = read("app/components/CatalogModelsGrid.vue");
    expect(grid).toContain('v-else class="flex min-w-0');
    expect(grid).toContain("data-catalog-empty");
    expect(grid).toContain("border-rail bg-[#E3E4E8]");
    expect(grid).toContain("size-16 shrink-0 text-coal sm:size-20");
    expect(grid).toContain('aria-hidden="true"');
    expect(grid).toContain('role="status"');
    expect(grid).toContain("Нет техники в списке? Поможем решить вашу задачу");
    expect(grid).toContain("предложим возможные варианты решения");
    expect(grid).toContain('<SiteButton href="#zayavka" :data-category-slug="categorySlug" :data-category-label="categoryLabel"');
    expect(grid).toContain("Обсудить задачу");
  });
});
