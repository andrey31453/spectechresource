<script setup lang="ts">
import type { ProductCardDto } from "~/types/catalog";
import { formatMoney } from "~/utils/price";

withDefaults(defineProps<{ products: ProductCardDto[]; wide?: boolean; categorySlug?: string; categoryLabel?: string }>(), { wide: false, categorySlug: undefined, categoryLabel: undefined });
</script>

<template>
  <div v-if="products.length" class="grid min-w-0 grid-cols-1 gap-5 sm:grid-cols-2" :class="wide ? 'lg:grid-cols-3 xl:grid-cols-4' : 'xl:grid-cols-3'" data-catalog-products>
    <article v-for="product in products" :key="product.id" class="flex min-w-0 flex-col overflow-hidden rounded-card border border-light bg-white text-ink" :data-category-slug="product.categorySlug ?? undefined">
      <CatalogPhotoCarousel :photos="product.photos" :title="`${product.brand} ${product.model}`" :href="product.href" />
      <NuxtLink :to="product.href" class="group flex flex-1 flex-col text-ink! no-underline! focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-ink">
        <div class="flex flex-1 flex-col p-5">
          <h3 class="mt-0! mb-0! text-xl! leading-snug! font-bold [overflow-wrap:anywhere]">{{ product.brand }} {{ product.model }}</h3>
          <div class="mt-auto pt-5">
            <p class="m-0! text-lg font-bold text-ink!">
              <template v-if="product.pricePerShift"><span class="mr-1 text-sm font-semibold text-muted">от</span>{{ formatMoney(product.pricePerShift) }} <span class="font-normal text-muted">₽ / смена</span></template>
              <template v-else-if="product.pricePerHour"><span class="mr-1 text-sm font-semibold text-muted">от</span>{{ formatMoney(product.pricePerHour) }} <span class="font-normal text-muted">₽ / час</span></template>
              <template v-else>Цена по запросу</template>
            </p>
            <p v-if="product.pricePerShift && product.pricePerHour" class="mt-1! mb-0! text-sm text-muted!">{{ formatMoney(product.pricePerHour) }} ₽ / час</p>
          </div>
        </div>
      </NuxtLink>
    </article>
  </div>
  <div v-else class="flex min-w-0 flex-col gap-5 rounded-card border border-danger-line bg-danger-soft p-6 text-ink sm:flex-row sm:gap-6 sm:p-8" data-catalog-empty>
    <svg aria-hidden="true" class="size-16 shrink-0 text-danger sm:size-20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 7v6m0 4h.01" />
    </svg>
    <div class="min-w-0 flex-1">
      <div role="status">
        <h3 class="mt-0! mb-0! text-xl! leading-snug! font-bold text-ink sm:text-2xl!">Нет техники в списке? Поможем решить вашу задачу</h3>
        <p class="mt-3! mb-0! max-w-3xl text-base leading-relaxed text-ink">Сейчас в этой категории нет доступных моделей в каталоге. Но мы всё равно можем помочь: расскажите, какие работы нужно выполнить. Уточним наличие, обсудим вашу задачу и предложим возможные варианты решения.</p>
      </div>
      <SiteButton href="#zayavka" :data-category-slug="categorySlug" :data-category-label="categoryLabel" class="mt-6 w-full sm:w-auto motion-reduce:transition-none" with-arrow>
        Обсудить задачу
      </SiteButton>
    </div>
  </div>
</template>
