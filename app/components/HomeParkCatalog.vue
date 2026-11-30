<script setup lang="ts">
import type { CategoryCardDto, HomeModelDto } from "~/types/catalog";
import { homeTypeSections } from "~/utils/home-type-cards";
import { formatPriceFrom } from "~/utils/price";
import { typePath } from "~/utils/routes";

const props = defineProps<{ categories: CategoryCardDto[]; models: HomeModelDto[]; priceDisclaimer: string }>();
const selected = ref("");
const sections = computed(() => homeTypeSections(props.categories, props.models));
const cards = computed(() => sections.value.filter(section => !selected.value || section.slug === selected.value).flatMap(section => section.cards));
const failedImages = ref<Record<string, boolean>>({});
</script>

<template>
  <section id="tehnika" class="scroll-mt-24 bg-sand py-12 text-ink md:py-16" aria-labelledby="park-title">
    <div class="shell">
      <h2 id="park-title" class="m-0! text-[clamp(28px,4vw,48px)]! leading-tight! font-extrabold tracking-tight text-ink!">Каталог спецтехники</h2>
      <p class="mt-3! mb-6! text-base text-muted!">Полный парк: {{ sections.reduce((count, section) => count + section.cards.length, 0) }} видов. Цены и заказ техники под вашу задачу.</p>
      <div class="mb-6 flex! flex-row! flex-wrap! gap-2" role="group" aria-label="Разделы техники">
        <button type="button" :aria-pressed="selected === ''" class="min-h-11 max-w-full rounded-field border px-4 py-2 text-left! text-sm! font-bold! transition-colors hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink motion-reduce:transition-none" :class="selected === '' ? 'border-flame bg-flame text-ink' : 'border-light bg-white text-ink'" @click="selected = ''">Вся техника</button>
        <button v-for="section in sections" :key="section.slug" type="button" :aria-pressed="selected === section.slug" class="min-h-11 max-w-full rounded-field border px-4 py-2 text-left! text-sm! font-bold! transition-colors hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink motion-reduce:transition-none" :class="selected === section.slug ? 'border-flame bg-flame text-ink' : 'border-light bg-white text-ink'" @click="selected = section.slug">{{ section.title }}</button>
      </div>
      <div class="grid! grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3" data-park-grid>
        <article v-for="type in cards" :key="type.slug" class="flex min-w-0 flex-col overflow-hidden rounded-lg border border-light bg-white" data-park-card>
          <a :href="typePath(type.slug)" :aria-label="type.name" class="block! aspect-[16/10] overflow-hidden bg-cement2 focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-ink">
            <img v-if="type.image && !failedImages[type.slug]" :src="type.image" :alt="type.name" width="640" height="400" loading="lazy" decoding="async" class="h-full! w-full! object-cover" @error="failedImages[type.slug] = true">
            <span v-else class="flex h-full items-center justify-center text-sm text-muted">Фото уточняется</span>
          </a>
          <div class="flex flex-1 flex-col p-4">
            <h3 class="m-0! text-xl! leading-snug! font-bold text-ink! [overflow-wrap:anywhere]"><a :href="typePath(type.slug)" class="inline-flex min-h-6 items-center text-ink! hover:underline! focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink">{{ type.name }}</a></h3>
            <div class="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
              <p class="m-0! text-base font-bold text-ink!">{{ formatPriceFrom(type.priceFrom, type.priceUnit) }}</p>
              <a href="#zayavka" :data-equipment-type-slug="type.slug" :data-equipment-label="type.name" :aria-label="`Заказать: ${type.name}`" class="inline-flex! min-h-11 items-center justify-center rounded-field border border-flame bg-flame px-4 py-2 text-sm font-bold text-ink! no-underline! transition-colors hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink motion-reduce:transition-none">Заказать</a>
            </div>
          </div>
        </article>
      </div>
      <p v-if="!cards.length" class="text-muted!">Техника этого раздела пока не опубликована.</p>
      <p class="mt-6! mb-0! text-sm leading-relaxed text-muted!">{{ priceDisclaimer }}</p>
    </div>
  </section>
</template>