<script setup lang="ts">
import type { CategoryCardDto, CategoryDetailDto, ProductCardDto } from "~/types/catalog";
import { formatMoney } from "~/utils/price";
import { imageVariantUrl } from "#shared/utils/uploads";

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
const productPhotos = computed(() => [...new Set([product.value?.photo, ...(product.value?.photos ?? [])].filter((photo): photo is string => Boolean(photo)))]);
const selectedPhoto = ref(0);
const activePhoto = computed(() => productPhotos.value[selectedPhoto.value] ?? productPhotos.value[0]);
watch(() => product.value?.id, () => { selectedPhoto.value = 0; });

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

    <div class="mt-8 grid min-w-0 items-start gap-6 lg:grid-cols-[minmax(0,58fr)_minmax(0,42fr)] lg:gap-8" data-product-main>
      <div class="min-w-0">
      <figure v-if="activePhoto" class="m-0 min-w-0 overflow-hidden rounded-card bg-[#F2F3F5]">
        <img :src="activePhoto" :alt="productTitle" width="960" height="640" fetchpriority="high" class="aspect-[3/2] w-full object-cover" data-product-main-photo>
      </figure>
      <div v-else class="grid aspect-[3/2] place-items-center rounded-card bg-[#F2F3F5] px-4 text-center text-ash">
        Фото уточняйте у менеджера
      </div>
      <div v-if="productPhotos.length > 1" class="mt-3 flex flex-wrap gap-2" role="group" aria-label="Выбор фотографии техники" data-product-thumbnails>
        <button v-for="(photo, index) in productPhotos" :key="photo" type="button" :aria-label="`Показать фото ${index + 1}: ${productTitle}`" :aria-pressed="selectedPhoto === index" class="h-16 w-20 shrink-0 overflow-hidden rounded-field border-2 bg-[#F2F3F5] p-0 transition-colors hover:[&_img]:brightness-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#193033] motion-reduce:transition-none sm:h-20 sm:w-24" :class="selectedPhoto === index ? 'border-[#FFD600]' : 'border-transparent'" @click="selectedPhoto = index">
          <img :src="imageVariantUrl(photo, 'small')" alt="" width="160" height="120" loading="lazy" class="h-full w-full object-cover">
        </button>
      </div>
      </div>

      <div class="min-w-0 space-y-5" data-product-panel>
        <div class="rounded-card bg-white p-5 text-left text-[#193033] shadow-[0_20px_12px_-16px_rgba(0,30,85,.1),0_8px_24px_18px_rgba(0,30,85,.05)] sm:p-6" data-product-price-panel>
          <p class="m-0! border-b border-rail pb-4 text-base font-semibold text-[#193033]!">Стоимость аренды</p>
          <dl v-if="product.pricePerShift || product.pricePerHour" class="m-0 mt-4 grid gap-4" :class="product.pricePerShift && product.pricePerHour ? 'grid-cols-2 max-[359px]:grid-cols-1' : 'grid-cols-1'" data-product-prices>
            <div v-if="product.pricePerShift" class="min-w-0">
              <dt class="text-xs leading-snug text-ash">Смена 8 часов</dt>
              <dd :aria-label="`от ${formatMoney(product.pricePerShift)} рублей`" class="m-0 mt-1 whitespace-nowrap text-[clamp(17px,1.6vw,23px)] leading-tight font-bold tabular-nums text-[#193033] [font-family:var(--font-logo)]"><span aria-hidden="true"><span class="text-sm font-medium text-ash">от </span>{{ formatMoney(product.pricePerShift)?.replaceAll('0', 'O') }} ₽</span></dd>
            </div>
            <div v-if="product.pricePerHour" class="min-w-0">
              <dt class="text-xs leading-snug text-ash">Один час</dt>
              <dd :aria-label="`от ${formatMoney(product.pricePerHour)} рублей`" class="m-0 mt-1 whitespace-nowrap text-[clamp(17px,1.6vw,23px)] leading-tight font-bold tabular-nums text-[#193033] [font-family:var(--font-logo)]"><span aria-hidden="true"><span class="text-sm font-medium text-ash">от </span>{{ formatMoney(product.pricePerHour)?.replaceAll('0', 'O') }} ₽</span></dd>
            </div>
          </dl>
          <p v-else class="mt-4! mb-0! text-2xl font-bold text-[#193033]!">Цена по запросу</p>
          <SiteButton href="#zayavka" :data-category-slug="product.categorySlug ?? undefined" :data-product-id="product.id" :data-category-label="productTitle" class="mt-5 min-h-12 w-full rounded-card! border-[#FFD600]! bg-[#FFD600]! text-[#193033]! font-bold! [font-family:var(--font-logo)] hover:bg-flame2! focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#193033]" with-arrow>Заказать технику</SiteButton>
        </div>

        <div v-if="product.specs.length" class="rounded-card bg-[#F2F3F5] p-5 text-coal sm:p-6" data-product-specs>
          <h2 class="mb-4 text-lg font-semibold text-coal!">Характеристики</h2>
          <ModelSpecs :specs="product.specs" class="m-0 gap-0! text-[#193033] [&>div]:border-b [&>div]:border-[#193033]/15 [&>div]:py-3 [&>div:last-child]:border-b-0 [&_dt]:font-medium [&_dd]:font-medium! [&_dt]:text-ash" />
        </div>
      </div>
    </div>

    <TypePhotoGallery v-if="product.photos.length > 1" :photos="product.photos" :label="productTitle" />

    <section v-if="site" class="mt-10 rounded-card border-t-4 border-[#FFD600] bg-[#193033] px-5 py-10 text-white md:px-8" data-product-contact>
      <div>
        <p class="m-0! flex items-center gap-3 text-xs font-semibold tracking-widest text-white! uppercase"><span aria-hidden="true" class="h-0.5 w-6 shrink-0 bg-[#FFD600]" />Свяжитесь с нами</p>
        <h2 class="mt-3! mb-0! text-[clamp(24px,2.5vw,32px)]! leading-tight! font-bold text-white!">Подберём технику под вашу задачу</h2>
        <p class="mt-4! mb-0! max-w-3xl text-base leading-relaxed text-[#DADCE0]!">Расскажите, какие работы нужно выполнить: поможем выбрать подходящую машину, уточним наличие, стоимость и сроки подачи.</p>
      </div>
    </section>

  </article>
</template>
