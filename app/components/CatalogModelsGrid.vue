<script setup lang="ts">
import type { ProductCardDto } from "~/types/catalog";
import { formatMoney } from "~/utils/price";

withDefaults(defineProps<{ products: ProductCardDto[]; wide?: boolean; categorySlug?: string; categoryLabel?: string }>(), { wide: false, categorySlug: undefined, categoryLabel: undefined });
</script>

<template>
  <div v-if="products.length" class="grid min-w-0 grid-cols-1 gap-5 sm:grid-cols-2" :class="wide ? 'lg:grid-cols-3 xl:grid-cols-4' : 'xl:grid-cols-3'" data-catalog-products>
    <article v-for="product in products" :key="product.id" class="flex min-w-0 flex-col overflow-hidden rounded-card bg-[#E3E4E8] text-coal" :data-category-slug="product.categorySlug ?? undefined">
      <CatalogPhotoCarousel :photos="product.photos" :title="`${product.brand} ${product.model}`" :href="product.href" fit="cover" />
      <NuxtLink :to="product.href" class="group flex flex-1 flex-col text-coal! no-underline! focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-black">
        <div class="flex flex-1 flex-col p-5">
          <h3 class="mt-0! mb-0! text-xl! leading-snug! font-bold text-coal! [overflow-wrap:anywhere]">{{ product.brand }} {{ product.model }}</h3>
          <div class="mt-auto pt-5">
            <dl v-if="product.pricePerShift || product.pricePerHour" class="m-0 flex flex-wrap gap-x-5 gap-y-3" data-product-prices>
              <div v-if="product.pricePerShift">
                <dt class="text-xs leading-tight text-ash">Смена 8 часов</dt>
                <dd :aria-label="`от ${formatMoney(product.pricePerShift)} рублей`" class="m-0 whitespace-nowrap text-lg leading-tight font-black italic text-ash [font-family:var(--font-logo)]"><span aria-hidden="true"><span class="text-sm font-normal not-italic text-ash">от </span>{{ formatMoney(product.pricePerShift)?.replaceAll('0', 'O') }} ₽</span></dd>
              </div>
              <div v-if="product.pricePerHour">
                <dt class="text-xs leading-tight text-ash">Час</dt>
                <dd :aria-label="`от ${formatMoney(product.pricePerHour)} рублей`" class="m-0 whitespace-nowrap text-lg leading-tight font-black italic text-ash [font-family:var(--font-logo)]"><span aria-hidden="true"><span class="text-sm font-normal not-italic text-ash">от </span>{{ formatMoney(product.pricePerHour)?.replaceAll('0', 'O') }} ₽</span></dd>
              </div>
            </dl>
            <p v-else class="m-0! text-lg font-black italic text-ash! [font-family:var(--font-logo)]">Цена по запросу</p>
          </div>
        </div>
      </NuxtLink>
    </article>
  </div>
  <div v-else class="flex min-w-0 flex-col gap-5 rounded-card border border-rail bg-[#E3E4E8] p-6 text-coal sm:flex-row sm:gap-6 sm:p-8" data-catalog-empty>
    <svg aria-hidden="true" class="size-16 shrink-0 text-coal sm:size-20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 7v6m0 4h.01" />
    </svg>
    <div class="min-w-0 flex-1">
      <div role="status">
        <h3 class="mt-0! mb-0! text-xl! leading-snug! font-bold text-coal! sm:text-2xl!">Нет техники в списке? Поможем решить вашу задачу</h3>
        <p class="mt-3! mb-0! max-w-3xl text-base leading-relaxed text-coal">Сейчас в этой категории нет доступных моделей в каталоге. Но мы всё равно можем помочь: расскажите, какие работы нужно выполнить. Уточним наличие, обсудим вашу задачу и предложим возможные варианты решения.</p>
      </div>
      <SiteButton href="#zayavka" :data-category-slug="categorySlug" :data-category-label="categoryLabel" class="mt-6 w-full sm:w-auto motion-reduce:transition-none" with-arrow>
        Обсудить задачу
      </SiteButton>
    </div>
  </div>
</template>
