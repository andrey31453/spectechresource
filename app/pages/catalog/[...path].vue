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
    data-lead-page
    :data-category-slug="product.categorySlug ?? undefined"
    :data-product-id="product.id"
    :data-category-label="productTitle"
  >
    <PageBanner scope="category" :slug="product.categorySlug ?? path" />

    <SiteBreadcrumbs :items="productBreadcrumbs" />

    <h1>{{ productTitle }}</h1>
    <p v-if="product.shortDesc" class="lead">{{ product.shortDesc }}</p>

    <div class="mt-8 grid min-w-0 items-start gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <figure v-if="product.photo" class="m-0 min-w-0 overflow-hidden rounded-card border border-light bg-cement">
        <img :src="product.photo" :alt="productTitle" width="960" height="640" fetchpriority="high" class="aspect-[3/2] w-full object-contain">
      </figure>
      <div v-else class="grid aspect-[3/2] place-items-center rounded-card border border-light bg-cement px-4 text-center text-muted">
        Фото уточняйте у менеджера
      </div>

      <div class="min-w-0">
        <p class="text-sm font-semibold text-muted">Стоимость аренды</p>
        <p class="mt-1 text-2xl font-bold text-ink">
          <template v-if="product.pricePerShift">{{ formatMoney(product.pricePerShift) }} <span class="text-base font-normal text-muted">₽ / смена</span></template>
          <template v-else-if="product.pricePerHour">{{ formatMoney(product.pricePerHour) }} <span class="text-base font-normal text-muted">₽ / час</span></template>
          <template v-else>Цена по запросу</template>
        </p>
        <p v-if="product.pricePerShift && product.pricePerHour" class="mt-2 text-sm text-muted">{{ formatMoney(product.pricePerHour) }} ₽ / час</p>

        <div v-if="product.specs.length" class="mt-6">
          <h2 class="mb-4 text-lg font-semibold">Характеристики</h2>
          <ModelSpecs :specs="product.specs" />
        </div>

        <div class="mt-6 flex flex-wrap gap-3">
          <SiteButton :href="`/catalog${product.categoryPath ? `/${product.categoryPath}` : ''}`" variant="ghost">Вся категория</SiteButton>
          <SiteButton href="#zayavka" :data-category-slug="product.categorySlug ?? undefined" :data-product-id="product.id" :data-category-label="productTitle" with-arrow>Заказать</SiteButton>
        </div>
      </div>
    </div>

    <TypePhotoGallery v-if="product.photos.length > 1" :photos="product.photos" :label="productTitle" />

    <CtaBlock
      v-if="site"
      :phone="site.phone"
      :title="`Нужна ${product.brand} ${product.model}?`"
      :category-slug="product.categorySlug ?? undefined"
      :category-label="productTitle"
      text="Уточним наличие, рассчитаем смену и сроки подачи на объект."
    />

    <p v-if="site" class="muted" style="margin-top: 16px">{{ site.priceDisclaimer }}</p>
  </article>
</template>
