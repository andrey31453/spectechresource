<script setup lang="ts">
import type { CategoryCardDto, CategoryDetailDto, PageDetailDto, ProductCardDto } from "~/types/catalog";
import { catalogSlugFromHref, cityUrlSlug } from "#shared/utils/catalog-urls";

type CatalogRouteResponse =
  | { kind: "category"; category: CategoryDetailDto }
  | { kind: "product"; product: ProductCardDto; category: CategoryCardDto };

definePageMeta({ fullBleed: true });

const route = useRoute();
const slug = computed(() => String(route.params.slug ?? ""));

const { data: site } = await useSite();
const citySlug = computed(() => (site.value ? cityUrlSlug(site.value.city) : "moskve"));
const isCatalog = computed(() =>
  Boolean(citySlug.value) && catalogSlugFromHref(slug.value, citySlug.value) !== null,
);

const { data: catalog, error: catalogError } = await useAsyncData<CatalogRouteResponse | null>(
  () => `catalog-page-${slug.value}`,
  () => isCatalog.value
    ? $fetch<CatalogRouteResponse>("/api/catalog/route", { query: { path: slug.value } })
    : Promise.resolve(null),
  { watch: [slug, isCatalog] },
);

const { data: page, error: pageError } = await useAsyncData<PageDetailDto | null>(
  () => `page-${slug.value}`,
  () => isCatalog.value ? Promise.resolve(null) : $fetch<PageDetailDto>(`/api/pages/${slug.value}`),
  { watch: [slug, isCatalog] },
);

const category = computed(() => (catalog.value?.kind === "category" ? catalog.value.category : null));
const product = computed(() => (catalog.value?.kind === "product" ? catalog.value.product : null));
const productCategory = computed(() => (catalog.value?.kind === "product" ? catalog.value.category : null));

if (isCatalog.value) throwIfError(catalogError.value);
else throwIfError(pageError.value);

const city = computed(() => site.value?.city ?? { slug: "moskva", name: "Москва", nameIn: "Москве" });
const companyName = computed(() => site.value?.companyName ?? "ООО «СПЕЦТЕХРЕСУРС»");

usePageSeo({
  title: category.value
    ? category.value.seoTitle
      ?? `${category.value.h1 || category.value.title} в ${city.value.nameIn} | ${companyName.value}`
    : product.value
      ? `${product.value.brand} ${product.value.model} | ${companyName.value}`
      : page.value?.seoTitle ?? `${page.value?.title ?? "Страница"} в ${city.value.nameIn} | ${companyName.value}`,
  description: category.value?.seoDescription ?? category.value?.shortDesc
    ?? product.value?.shortDesc
    ?? page.value?.seoDescription ?? page.value?.description ?? null,
  path: category.value?.canonicalPath ?? product.value?.href ?? page.value?.canonicalPath ?? `/${slug.value}`,
  type: product.value ? "article" : category.value ? "website" : "article",
});
</script>

<template>
  <div v-if="category" class="page-main">
    <div class="container">
      <CategoryLanding :category="category" :site="site" />
    </div>
  </div>

  <div v-else-if="product" class="page-main">
    <div class="container">
      <ProductArticle :product="product" :category="productCategory" :site="site" :segment="slug" />
    </div>
  </div>

  <AboutCompany v-else-if="page && page.slug === 'o-kompanii'" :page="page" :site="site" />

  <article v-else-if="page" :id="`page-${slug}`" data-lead-page class="bg-cement2 text-ink">
    <PageBanner scope="page" :slug="slug" />
    <section class="bg-night text-snow">
      <div class="mx-auto max-w-site px-5 pb-16 pt-6 md:px-8 md:pb-24">
        <div class="[&_a]:text-fog [&_span]:text-fog [&_nav]:text-fog [&_nav]:mb-10">
          <SiteBreadcrumbs :items="[{ name: 'Главная', path: '/' }, { name: page.title }]" />
        </div>
        <div class="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div class="min-w-0">
            <p class="mb-5 font-mono text-xs uppercase tracking-widest text-flame2">Услуги · {{ city.nameIn }} и область</p>
            <h1 class="mb-6 text-[clamp(2.75rem,6vw,5.5rem)] font-semibold leading-[1.02] tracking-tight">{{ page.title }}</h1>
            <p v-if="page.description" class="mb-8 max-w-xl text-lg leading-relaxed text-fog">{{ page.description }}</p>
            <SiteButton href="#zayavka" tone="light" with-arrow>Рассчитать работы</SiteButton>
            <p class="mb-0 mt-4 text-sm leading-relaxed text-fog">Начнём с задачи, исходных данных и условий доступа.</p>
          </div>
          <figure v-if="page.image" class="m-0 min-w-0">
            <img :src="page.image" :alt="page.title" width="960" height="800" fetchpriority="high" class="aspect-[6/5] w-full rounded-card object-cover">
            <figcaption class="mt-4 border-l-2 border-flame pl-4 text-sm leading-relaxed text-fog">{{ page.title }} · Подбор техники под задачу</figcaption>
          </figure>
        </div>
      </div>
    </section>

    <div class="mx-auto grid max-w-site gap-12 px-5 py-16 md:px-8 md:py-24 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-20">
      <ServiceDescription v-if="page.contentHtml" :html="page.contentHtml" data-description-top />
      <aside class="self-start rounded-card border border-cement-line bg-white p-6 md:p-8 lg:sticky lg:top-28">
        <p class="mb-4 font-mono text-xs uppercase tracking-widest text-ember-ink">Для предметного расчёта</p>
        <h2 class="mb-5 text-2xl font-semibold leading-tight">Расскажите об объекте</h2>
        <ul class="mb-7 space-y-4 text-sm leading-relaxed text-ink2">
          <li><strong class="block text-ink">Где работаем</strong>Адрес и условия подъезда.</li>
          <li><strong class="block text-ink">Что делаем</strong>Задача, объём и параметры объекта или техники.</li>
          <li><strong class="block text-ink">Когда начинаем</strong>Желаемые даты и режим работ.</li>
          <li><strong class="block text-ink">Что учесть</strong>Погрузка, доставка и ограничения доступа.</li>
        </ul>
        <SiteButton href="#zayavka" class="w-full">Обсудить задачу</SiteButton>
        <p class="mb-0 mt-4 text-sm leading-relaxed text-steel">Нет точных замеров? Начните с описания — уточним, какие данные нужны.</p>
      </aside>
    </div>

    <ServiceEquipmentShowcase
      :categories="page.equipment.categories"
      :products="page.equipment.products"
      :price-disclaimer="site?.priceDisclaimer"
    />
    <div v-if="page.contentBottomHtml" class="mx-auto max-w-site px-5 py-16 md:px-8 md:py-24">
      <ServiceDescription :html="page.contentBottomHtml" data-description-bottom />
    </div>

    <section v-if="page.faq.length" class="border-t border-cement-line bg-white">
      <div class="mx-auto max-w-site px-5 py-16 md:px-8 md:py-24">
        <p class="mb-4 font-mono text-xs uppercase tracking-widest text-ember-ink">До начала работ</p>
        <h2 class="mb-8 text-3xl font-semibold tracking-tight md:text-4xl">Разберём важные вопросы</h2>
        <FaqList :items="page.faq" with-schema />
      </div>
    </section>
    <section class="bg-night text-snow">
      <div class="mx-auto flex max-w-site flex-col items-start justify-between gap-8 px-5 py-16 md:px-8 md:py-20 lg:flex-row lg:items-center">
        <div class="max-w-2xl">
          <p class="mb-4 font-mono text-xs uppercase tracking-widest text-flame2">Следующий шаг</p>
          <h2 class="mb-4 text-3xl font-semibold leading-tight tracking-tight md:text-4xl">Сначала задача.<br>Затем нужная машина.</h2>
          <p class="mb-0 text-base leading-relaxed text-fog">Оставьте контакты и опишите объект. Уточним исходные данные для подбора техники и расчёта.</p>
        </div>
        <SiteButton href="#zayavka" tone="light" with-arrow>Оставить заявку</SiteButton>
      </div>
    </section>
    <p v-if="site" class="mx-auto max-w-site px-5 pb-10 text-sm leading-relaxed text-steel md:px-8">{{ site.priceDisclaimer }}</p>
  </article>
</template>
