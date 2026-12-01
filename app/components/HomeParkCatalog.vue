<script setup lang="ts">
import type { CategoryCardDto, HomeCategoryDto } from "~/types/catalog";
import { homeCategorySections } from "~/utils/home-type-cards";
import { formatPriceFrom } from "~/utils/price";

const props = defineProps<{ categories: HomeCategoryDto[]; priceDisclaimer: string }>();
const selected = ref("");
const sections = computed(() => homeCategorySections(props.categories));
const cards = computed<CategoryCardDto[]>(() => sections.value
  .filter(section => !selected.value || section.slug === selected.value)
  .flatMap(section => section.cards));
const failedImages = ref<Record<string, boolean>>({});

const tabBase = "inline-flex! h-[53px] max-w-full items-center justify-center whitespace-nowrap rounded-[20px] border px-[clamp(16px,1.94vw,37.25px)] text-[clamp(15px,1.62vw,31.05px)]! leading-none font-medium! transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black motion-reduce:transition-none";
const tabActive = "border-flame bg-flame text-coal!";
const tabIdle = "border-rail bg-white text-coal! hover:border-coal";
</script>

<template>
  <section id="tehnika" class="scroll-mt-24 bg-canvas py-12 text-coal md:py-16" aria-labelledby="park-title">
    <div class="w-full px-[clamp(20px,5.47vw,105px)]">
      <h2 id="park-title" class="m-0! text-[clamp(28px,3.06vw,58.66px)]! leading-none! font-medium! text-black!">Каталог спецтехники</h2>
      <p class="mt-3! mb-6! text-base text-ash!">Полный парк: {{ sections.reduce((count, section) => count + section.cards.length, 0) }} категорий. Цены и заказ техники под вашу задачу.</p>
      <div class="mb-6 flex! flex-row! flex-wrap! gap-[clamp(8px,0.91vw,17.5px)]" role="group" aria-label="Разделы техники">
        <button type="button" :aria-pressed="selected === ''" :class="[tabBase, selected === '' ? tabActive : tabIdle]" @click="selected = ''">Вся техника</button>
        <button v-for="section in sections" :key="section.slug" type="button" :aria-pressed="selected === section.slug" :class="[tabBase, selected === section.slug ? tabActive : tabIdle]" @click="selected = section.slug">{{ section.title }}</button>
      </div>
      <div class="grid! grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3" data-park-grid>
        <article v-for="card in cards" :key="card.id" class="flex min-w-0 flex-col overflow-hidden rounded-lg border border-rail bg-white" data-park-card>
          <a :href="card.href" :aria-label="card.title" class="block! aspect-[16/10] overflow-hidden bg-canvas focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-black">
            <img v-if="card.image && !failedImages[card.id]" :src="card.image" :alt="card.title" width="640" height="400" loading="lazy" decoding="async" class="h-full! w-full! object-cover" @error="failedImages[card.id] = true">
            <span v-else class="flex h-full items-center justify-center text-sm text-ash">Фото уточняется</span>
          </a>
          <div class="flex flex-1 flex-col p-6">
            <h3 class="m-0! text-[clamp(20px,1.5625vw,30px)]! leading-snug! font-bold text-coal! [overflow-wrap:anywhere]"><a :href="card.href" class="inline-flex min-h-6 items-center text-coal! hover:underline! focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black">{{ card.title }}</a></h3>
            <div class="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
              <p class="m-0! text-[clamp(18px,1.581vw,30.35px)] text-ash! [font-family:var(--font-logo)] font-black italic">{{ formatPriceFrom(card.priceFrom, card.priceUnit) }}</p>
              <a href="#zayavka" :data-category-slug="card.slug" :data-category-label="card.title" :aria-label="`Заказать: ${card.title}`" class="inline-flex! h-[53px] items-center justify-center rounded-[20px] border border-flame bg-flame px-[clamp(14px,0.86vw,16.5px)] text-[clamp(14px,1.156vw,22.19px)] leading-none text-coal! no-underline! transition-colors hover:border-coal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black motion-reduce:transition-none [font-family:var(--font-logo)] font-black italic">Заказать</a>
            </div>
          </div>
        </article>
      </div>
      <p v-if="!cards.length" class="text-ash!">Техника этого раздела пока не опубликована.</p>
      <p class="mt-6! mb-0! text-sm leading-relaxed text-ash!">{{ priceDisclaimer }}</p>
    </div>
  </section>
</template>
