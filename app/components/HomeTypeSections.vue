<script setup lang="ts">
import { homeCategorySections } from "~/utils/home-type-cards";
import { formatPriceFrom } from "~/utils/price";
import { pluralRu } from "~/utils/plural";
import type { HomeCategoryDto } from "~/types/catalog";

const props = defineProps<{ categories: HomeCategoryDto[]; priceDisclaimer: string }>();
const sections = computed(() => homeCategorySections(props.categories));
</script>

<template>
  <div data-home-types>
    <section v-for="(section, index) in sections" :id="`modeli-h-${section.slug}`" :key="section.slug" :aria-labelledby="`types-title-${section.slug}`" class="relative isolate overflow-hidden px-5 py-[148px] md:px-8 md:py-[180px]" :class="index % 3 === 0 ? 'bg-ink text-sand' : index % 3 === 1 ? 'bg-flame text-ink' : 'bg-cement2 text-ink'">
      <div aria-hidden="true" class="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_right,var(--color-flame),transparent_60%)]" :class="index % 3 === 0 ? 'opacity-25' : 'opacity-20'" />
      <div aria-hidden="true" class="pointer-events-none absolute inset-0 -z-10 opacity-[0.06]" :class="index % 3 === 2 ? 'bg-[linear-gradient(to_right,currentColor_1px,transparent_1px),linear-gradient(to_bottom,currentColor_1px,transparent_1px)] bg-size-[56px_56px]' : 'bg-[radial-gradient(circle,currentColor_1px,transparent_1.1px)] bg-size-[15px_15px]'" />
      <div class="mx-auto max-w-site">
        <h2 :id="`types-title-${section.slug}`" class="m-0! max-w-5xl text-[clamp(32px,5.8vw,80px)]! leading-[.98]! font-extrabold tracking-[-.055em] text-inherit! uppercase [overflow-wrap:anywhere]">{{ section.title }}</h2>
        <p v-if="section.lead" class="mt-5! mb-0! max-w-2xl text-lg leading-relaxed text-inherit!">{{ section.lead }}</p>
        <EquipmentCarousel
          :id="`type-cards-${section.slug}`" class="mt-10"
          :items="section.cards" :item-key="card => card.id"
          :image="card => card.image" :title="card => card.title"
          :href="card => card.href" :label="`Виды техники: ${section.title}`"
        >
          <template #content="{ item: card }">
            <div class="flex flex-1 flex-col p-3 md:p-5">
              <h3 class="m-0! text-xl! leading-snug! font-bold text-ink! [overflow-wrap:anywhere] group-hover:underline">{{ card.title }}</h3>
              <p class="mt-3! mb-0! text-sm text-muted!">{{ card.productsCount }} {{ pluralRu(card.productsCount, ['товар', 'товара', 'товаров']) }}</p>
              <p v-if="card.description" class="mt-3! mb-0! line-clamp-3 text-sm leading-relaxed text-ink! [overflow-wrap:anywhere]">{{ card.description }}</p>
              <p class="mt-auto! mb-0! pt-5 text-lg font-black italic text-ink! [font-family:var(--font-logo)]">{{ formatPriceFrom(card.priceFrom, card.priceUnit) }}</p>
            </div>
          </template>
        </EquipmentCarousel>
      </div>
    </section>
    <p class="m-0! bg-ink px-5 py-6 text-sm leading-relaxed text-fog! md:px-8">{{ priceDisclaimer }}</p>
  </div>
</template>
