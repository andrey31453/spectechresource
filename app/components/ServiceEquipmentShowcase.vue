<script setup lang="ts">
import type { ProductCardDto } from "~/types/catalog";
import { formatMoney } from "~/utils/price";

interface EquipmentCategoryLink {
  slug: string;
  title: string;
  href: string;
}

const props = defineProps<{ categories: EquipmentCategoryLink[]; products: ProductCardDto[]; priceDisclaimer?: string }>();

const selectedCategory = ref("");
const selectedProduct = ref("");

const activeCategory = computed(() =>
  props.categories.find((category) => category.slug === selectedCategory.value) ?? props.categories[0] ?? null,
);
const categoryProducts = computed(() => props.products.filter((product) => product.categorySlug === activeCategory.value?.slug));
const activeProduct = computed(() =>
  categoryProducts.value.find((product) => product.id === selectedProduct.value) ?? categoryProducts.value[0] ?? null,
);

function chooseCategory(slug: string) {
  if (activeCategory.value?.slug === slug) return;
  selectedCategory.value = slug;
  selectedProduct.value = "";
}

const focus = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-flame";
</script>

<template>
  <section v-if="categories.length" id="service-equipment" class="bg-night text-snow" aria-labelledby="service-equipment-title">
    <div class="mx-auto max-w-site px-5 py-16 md:px-8 md:py-24">
      <p class="mb-4 font-mono text-xs uppercase tracking-widest text-flame2">Техника для вашей задачи</p>
      <h2 id="service-equipment-title" class="mb-10 text-3xl font-semibold tracking-tight md:text-4xl">Выберите машину для работ</h2>
      <div class="grid min-w-0 gap-8 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-10">
        <div class="flex min-w-0 flex-wrap content-start gap-1 self-start lg:flex-col lg:items-start" role="group" aria-label="Категории техники для услуги">
          <button
            v-for="category in categories" :key="category.slug" type="button"
            :aria-pressed="activeCategory?.slug === category.slug" :data-service-category="category.slug"
            :class="[focus, activeCategory?.slug === category.slug ? 'text-flame2 bg-flame/10' : 'text-mist']"
            class="min-h-11 rounded-field border-0 px-2 py-2 text-left text-sm font-semibold transition-colors hover:bg-flame/10 hover:text-flame2 motion-reduce:transition-none"
            @click="chooseCategory(category.slug)"
          >{{ category.title }}</button>
        </div>
        <div class="min-w-0">
          <Transition mode="out-in" enter-active-class="transition-opacity duration-300 motion-reduce:transition-none!" enter-from-class="opacity-0" leave-active-class="transition-opacity duration-150 motion-reduce:transition-none!" leave-to-class="opacity-0">
            <article v-if="activeProduct" :key="activeProduct.id" data-service-selected :data-product-id="activeProduct.id" class="min-w-0 self-start rounded-card bg-panel bg-[radial-gradient(ellipse_at_top_right,rgba(255,144,30,.07),transparent_65%)] p-5 md:p-7">
              <h3 class="mb-5 text-2xl font-semibold leading-tight [overflow-wrap:anywhere] md:text-3xl">{{ activeProduct.brand }} {{ activeProduct.model }}</h3>
              <div class="grid min-w-0 items-center gap-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                <div class="min-w-0 overflow-hidden rounded-field bg-void/40">
                  <img v-if="activeProduct.photo" :src="activeProduct.photo" :alt="`${activeProduct.brand} ${activeProduct.model}`" width="640" height="420" loading="lazy" class="aspect-[3/2] max-h-56 w-full object-contain">
                  <p v-else class="m-0 grid aspect-[3/2] place-items-center px-4 text-sm text-fog">Фото уточняйте при заказе</p>
                </div>
                <div class="min-w-0">
                  <p class="mb-2 text-xs uppercase tracking-widest text-fog">Стоимость аренды</p>
                  <p class="mb-0 text-xl font-semibold">{{ activeProduct.pricePerShift ? `${formatMoney(activeProduct.pricePerShift)} ₽ / смена` : activeProduct.pricePerHour ? `${formatMoney(activeProduct.pricePerHour)} ₽ / час` : 'Цена по запросу' }}</p>
                  <p v-if="activeProduct.pricePerShift && activeProduct.pricePerHour" class="mb-0 mt-2 text-sm text-fog">{{ formatMoney(activeProduct.pricePerHour) }} ₽ / час</p>
                  <div class="mt-5 flex flex-wrap gap-3">
                    <SiteButton :to="activeProduct.href" tone="light" variant="ghost">Посмотреть</SiteButton>
                    <SiteButton href="#zayavka" tone="light" :data-category-slug="activeProduct.categorySlug" :data-product-id="activeProduct.id" :data-category-label="`${activeProduct.brand} ${activeProduct.model}`">Заказать</SiteButton>
                  </div>
                </div>
              </div>
              <div class="mt-6 pt-5">
                <h4 class="mb-4 text-sm font-semibold text-fog">Характеристики</h4>
                <div v-if="activeProduct.specs.length" data-service-specs tabindex="0" role="region" aria-label="Характеристики выбранной техники" :class="focus" class="max-h-[11rem] overflow-y-auto overscroll-contain rounded-field pr-4">
                  <ModelSpecs :specs="activeProduct.specs" class="m-0" />
                </div>
                <p v-else class="m-0 text-sm text-fog">Характеристики уточняйте при заказе.</p>
              </div>
            </article>
            <div v-else :key="activeCategory?.slug" class="min-w-0 self-start rounded-card bg-panel p-6 md:p-8" role="status">
              <h3 class="mb-4 text-2xl font-semibold">Уточним доступную технику</h3>
              <p class="mb-6 text-fog">В этой категории пока нет опубликованных моделей. Расскажите о задаче — обсудим варианты подбора.</p>
              <SiteButton href="#zayavka" tone="light" :data-category-slug="activeCategory?.slug" :data-category-label="activeCategory?.title">Обсудить задачу</SiteButton>
            </div>
          </Transition>
        </div>
      </div>

      <EquipmentCarousel
        class="mt-10" dark :items="categoryProducts" :item-key="product => product.id"
        :image="product => product.photo" :title="product => `${product.brand} ${product.model}`"
        :selected-key="activeProduct?.id" :label="`Модели: ${activeCategory?.title ?? ''}`"
        @select="selectedProduct = $event.id"
      >
        <template #content="{ item: product }">
          <span class="px-4 pt-4 text-sm font-semibold [overflow-wrap:anywhere]">{{ product.brand }} {{ product.model }}</span>
          <span class="mt-auto px-4 pb-4 pt-2 text-sm text-fog">{{ product.pricePerShift ? `${formatMoney(product.pricePerShift)} ₽ / смена` : product.pricePerHour ? `${formatMoney(product.pricePerHour)} ₽ / час` : 'Цена по запросу' }}</span>
        </template>
      </EquipmentCarousel>
      <p v-if="priceDisclaimer" class="mb-0 mt-8 text-sm leading-relaxed text-fog">{{ priceDisclaimer }}</p>
    </div>
  </section>
</template>
