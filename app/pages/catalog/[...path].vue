<script setup lang="ts">
import type { CategoryCardDto, CategoryDetailDto, ProductCardDto } from "~/types/catalog";
import { formatMoney } from "~/utils/price";

type CatalogRouteResponse =
  | { kind: "category"; category: CategoryDetailDto }
  | { kind: "product"; product: ProductCardDto; category: CategoryCardDto };

const route = useRoute();
const segments = computed(() => {
  const raw = route.params.path;
  const list = Array.isArray(raw) ? raw : raw ? [raw] : [];
  return list.map((part) => String(part)).filter(Boolean);
});
const path = computed(() => segments.value.join("/"));

const { data, error } = await useAsyncData<CatalogRouteResponse>(
  () => `catalog-route-${path.value}`,
  () => $fetch<CatalogRouteResponse>("/api/catalog/route", { query: { path: path.value } }),
  { watch: [path] },
);
throwIfError(error.value);

const { data: site } = await useSite();

const category = computed(() => (data.value?.kind === "category" ? data.value.category : null));
const product = computed(() => (data.value?.kind === "product" ? data.value.product : null));
const productCategory = computed(() => (data.value?.kind === "product" ? data.value.category : null));

const productTitle = computed(() => (product.value ? `${product.value.brand} ${product.value.model}` : ""));

const productBreadcrumbs = computed(() => {
  const items: Array<{ name: string; path?: string }> = [
    { name: "Главная", path: "/" },
    { name: "Каталог", path: "/catalog" },
  ];
  if (productCategory.value) items.push({ name: productCategory.value.title, path: productCategory.value.href });
  if (product.value) items.push({ name: productTitle.value });
  return items;
});

usePageSeo({
  title: category.value?.seoTitle
    ?? (category.value
      ? `${category.value.h1 || category.value.title} | ${site.value?.companyName ?? "СПЕЦТЕХРЕСУРС"}`
      : `${productTitle.value} | ${site.value?.companyName ?? "СПЕЦТЕХРЕСУРС"}`),
  description: category.value?.seoDescription ?? category.value?.shortDesc ?? product.value?.shortDesc ?? null,
  path: category.value?.canonicalPath ?? product.value?.href ?? `/${path.value}`,
  type: category.value ? "website" : "article",
});
</script>

<template>
  <CategoryLanding v-if="category" :category="category" :site="site" />

  <article
    v-else-if="product"
    class="text-coal [&_h1]:text-coal"
    data-lead-page
    data-product-page
    :data-category-slug="product.categorySlug ?? undefined"
    :data-product-id="product.id"
    :data-category-label="productTitle"
  >
    <PageBanner scope="category" :slug="product.categorySlug ?? path" />

    <SiteBreadcrumbs :items="productBreadcrumbs" />

    <h1>{{ productTitle }}</h1>
    <p v-if="product.shortDesc" class="lead text-ash!">{{ product.shortDesc }}</p>

    <div class="mt-8 grid min-w-0 items-start gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <figure v-if="product.photo" class="m-0 min-w-0 overflow-hidden rounded-card bg-[#EDEFF5]">
        <img :src="product.photo" :alt="productTitle" width="960" height="640" fetchpriority="high" class="aspect-[3/2] w-full object-cover">
      </figure>
      <div v-else class="grid aspect-[3/2] place-items-center rounded-card bg-[#EDEFF5] px-4 text-center text-ash">
        Фото уточняйте у менеджера
      </div>

      <div class="min-w-0 space-y-5" data-product-panel>
        <div class="rounded-card bg-flame p-5 text-coal sm:p-6" data-product-price-panel>
        <p class="m-0! text-sm font-semibold text-coal!">Стоимость аренды</p>
        <dl v-if="product.pricePerShift || product.pricePerHour" class="m-0 mt-4 flex flex-wrap gap-x-8 gap-y-3" data-product-prices>
          <div v-if="product.pricePerShift">
            <dt class="text-xs leading-tight text-ash">Смена 8 часов</dt>
            <dd :aria-label="`от ${formatMoney(product.pricePerShift)} рублей`" class="m-0 whitespace-nowrap text-2xl leading-tight font-black italic text-ash [font-family:var(--font-logo)]"><span aria-hidden="true"><span class="text-sm font-normal not-italic">от </span>{{ formatMoney(product.pricePerShift)?.replaceAll('0', 'O') }} ₽</span></dd>
          </div>
          <div v-if="product.pricePerHour">
            <dt class="text-xs leading-tight text-ash">Час</dt>
            <dd :aria-label="`от ${formatMoney(product.pricePerHour)} рублей`" class="m-0 whitespace-nowrap text-2xl leading-tight font-black italic text-ash [font-family:var(--font-logo)]"><span aria-hidden="true"><span class="text-sm font-normal not-italic">от </span>{{ formatMoney(product.pricePerHour)?.replaceAll('0', 'O') }} ₽</span></dd>
          </div>
        </dl>
        <p v-else class="mt-4 text-2xl font-black italic text-ash! [font-family:var(--font-logo)]">Цена по запросу</p>
        </div>

        <div class="rounded-card bg-[#E3E4E8] p-5 text-coal sm:p-6">
        <div v-if="product.specs.length">
          <h2 class="mb-4 text-lg font-semibold text-coal!">Характеристики</h2>
          <ModelSpecs :specs="product.specs" class="text-coal [&_dt]:text-ash" />
        </div>

        <div class="mt-6 flex justify-end">
          <SiteButton href="#zayavka" :data-category-slug="product.categorySlug ?? undefined" :data-product-id="product.id" :data-category-label="productTitle" class="rounded-[20px]! text-coal! [font-family:var(--font-logo)] font-black! italic focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black" with-arrow>Заказать</SiteButton>
        </div>
        </div>
      </div>
    </div>

    <TypePhotoGallery v-if="product.photos.length > 1" :photos="product.photos" :label="productTitle" />

    <section v-if="site" class="mt-10 grid items-center gap-6 rounded-card bg-[#172B30] px-5 py-10 text-white md:px-8 lg:grid-cols-[1.15fr_1fr]" data-product-contact>
      <div>
        <p class="m-0! text-xs font-semibold tracking-widest text-white! uppercase">Свяжитесь с нами</p>
        <h2 class="mt-4! mb-0! text-[clamp(26px,3vw,38px)]! leading-tight! font-bold text-white!">Аренда техники {{ product.model }}</h2>
        <p class="mt-4! mb-0! text-base leading-relaxed text-[#DADCE0]!">Уточним наличие, рассчитаем стоимость и согласуем подачу на объект.</p>
      </div>
      <a :href="telHref(site.phone)" class="justify-self-start text-[clamp(22px,3vw,36px)] font-bold text-white! no-underline! transition-colors hover:text-flame! focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-flame lg:justify-self-end">{{ site.phone }}</a>
    </section>

  </article>
</template>
