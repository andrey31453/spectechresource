<script setup lang="ts">
import type { CategoryCardDto, HomeCategoryDto } from "~/types/catalog";
import { homeCategorySections, sortCategoryCards } from "~/utils/home-type-cards";
import { formatMoney } from "~/utils/price";

const props = defineProps<{ categories: HomeCategoryDto[] }>();
const selected = ref("");
const sections = computed(() => homeCategorySections(props.categories));
const cards = computed<CategoryCardDto[]>(() => sortCategoryCards(sections.value
  .filter(section => !selected.value || section.slug === selected.value)
  .flatMap(section => section.cards)));
const failedImages = ref<Record<string, boolean>>({});

const tabBase = "inline-flex! min-h-[53px] min-w-0 items-center justify-center rounded-[20px] border px-2 py-1 text-[clamp(14px,1.1vw,21.12px)]! leading-[1.05]! font-medium! transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black motion-reduce:transition-none";
const tabActive = "border-flame bg-flame text-coal!";
const tabIdle = "border-transparent bg-[#E3E4E8] text-coal! hover:bg-[#D0D4DC]";
</script>

<template>
  <section id="tehnika" class="scroll-mt-24 bg-[#F9FAFC] pt-[clamp(32px,2.34vw,45px)] pb-14 text-coal md:pb-[84px]" aria-labelledby="park-title">
    <div class="w-full px-[clamp(20px,5.47vw,105px)]">
      <h2 id="park-title" class="m-0! text-[clamp(28px,3.06vw,58.66px)]! leading-none! font-medium! text-black!">Каталог спецтехники</h2>
      <div class="mt-[clamp(24px,1.82vw,35px)] mb-[clamp(24px,2.35vw,45px)] grid! grid-cols-2 gap-[clamp(8px,1.29vw,24.75px)] md:grid-cols-3 lg:grid-cols-[repeat(var(--park-tabs),minmax(0,1fr))]" :style="{ '--park-tabs': sections.length + 1 }" role="group" aria-label="Разделы техники">
        <button type="button" :aria-pressed="selected === ''" :class="[tabBase, selected === '' ? tabActive : tabIdle]" @click="selected = ''">Вся техника</button>
        <button v-for="section in sections" :key="section.slug" type="button" :aria-pressed="selected === section.slug" :class="[tabBase, selected === section.slug ? tabActive : tabIdle]" @click="selected = section.slug">{{ section.title }}</button>
      </div>
      <div class="grid! grid-cols-1 gap-x-[clamp(16px,1.477vw,28.36px)] gap-y-[clamp(16px,1.19vw,22.85px)] md:grid-cols-2 lg:grid-cols-3" data-park-grid>
        <article v-for="card in cards" :key="card.id" class="flex min-w-0 flex-col overflow-hidden rounded-lg bg-white" data-park-card>
          <a :href="card.href" :aria-label="card.title" class="block! aspect-[549/305] overflow-hidden bg-[#EDEFF5] p-[clamp(12px,1.04vw,20px)] focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-black">
            <img v-if="card.image && !failedImages[card.id]" :src="card.image" :alt="card.title" width="640" height="400" loading="lazy" decoding="async" class="h-full! w-full! object-contain" @error="failedImages[card.id] = true">
            <span v-else class="flex h-full items-center justify-center text-sm text-ash">Фото уточняется</span>
          </a>
          <div class="flex flex-1 flex-col bg-[#E3E4E8] px-[clamp(16px,1.56vw,30px)] py-4">
            <h3 class="m-0! text-[clamp(20px,1.5625vw,30px)]! leading-tight! font-bold normal-case! tracking-normal! text-coal! [overflow-wrap:anywhere]"><a :href="card.href" class="inline-flex min-h-6 items-center text-coal! hover:underline! focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black">{{ card.title }}</a></h3>
            <div class="mt-auto flex items-center justify-between gap-3 pt-3">
              <p :aria-label="card.priceFrom ? `от ${formatMoney(card.priceFrom)} рублей` : 'По запросу'" class="m-0! min-w-0 text-[clamp(16px,1.581vw,30.35px)]! leading-tight! text-ash!">
                <!-- The mockup uses O outlines instead of the font's dotted zero. -->
                <span aria-hidden="true" class="block [font-family:var(--font-logo)] font-black italic">{{ card.priceFrom ? `от ${formatMoney(card.priceFrom)?.replaceAll('0', 'O')} ₽` : 'По запросу' }}</span>
              </p>
              <a href="#zayavka" :data-category-slug="card.slug" :data-category-label="card.title" :aria-label="`Заказать: ${card.title}`" class="inline-flex! min-h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-[20px] border border-flame bg-flame px-[clamp(12px,0.86vw,16.5px)] text-[clamp(14px,1.156vw,22.19px)]! leading-none text-coal! no-underline! transition-colors hover:bg-[#FFE45C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black motion-reduce:transition-none lg:h-[clamp(44px,2.758vw,52.95px)] [font-family:var(--font-logo)] font-black italic">Заказать</a>
            </div>
          </div>
        </article>
        <article class="flex min-w-0 flex-col overflow-hidden rounded-lg bg-[#F3F4F8] [container-type:inline-size]" data-park-request>
          <a href="#zayavka" aria-label="Нужна другая техника? Подберем под вашу задачу" class="relative block! aspect-[548.761/303.524] text-coal! no-underline! focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-black">
            <svg viewBox="0 0 79.716 74.123" class="absolute top-[31.027%] left-[2.325%] h-auto w-[14.526%]" aria-hidden="true" focusable="false">
              <path transform="matrix(1,0,0,-1,79.716,0)" d="M0 0H-29.103L-79.716-74.123H-50.613Z" fill="#ffdd00" />
            </svg>
            <span class="absolute top-[27.5%] left-[18.63%] text-[6.69cqw]! leading-[1.2]! font-bold! tracking-normal!">НУЖНА<br>ДРУГАЯ ТЕХНИКА?</span>
            <span class="absolute top-[61.7%] left-[19.183%] whitespace-nowrap text-[5.467cqw]! leading-[1.2]! font-medium! tracking-normal!">Подберем под вашу задачу</span>
          </a>
          <div class="flex flex-1 flex-col bg-[#E3E4E8] px-[clamp(16px,1.56vw,30px)] py-4">
            <h3 class="m-0! text-[clamp(20px,1.5625vw,30px)]! leading-tight! font-bold normal-case! tracking-normal! text-coal!">Другая техника</h3>
            <div class="mt-auto flex items-center justify-between gap-3 pt-3">
              <p class="m-0! min-w-0 text-[clamp(16px,1.581vw,30.35px)]! leading-tight! text-ash! [font-family:var(--font-logo)] font-black italic">По запросу</p>
              <a href="#zayavka" aria-label="Заказать другую технику" class="inline-flex! min-h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-[20px] border border-flame bg-flame px-[clamp(12px,0.86vw,16.5px)] text-[clamp(14px,1.156vw,22.19px)]! leading-none text-coal! no-underline! transition-colors hover:bg-[#FFE45C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black motion-reduce:transition-none lg:h-[clamp(44px,2.758vw,52.95px)] [font-family:var(--font-logo)] font-black italic">Заказать</a>
            </div>
          </div>
        </article>
      </div>
      <p v-if="!cards.length" class="text-ash!">Техника этого раздела пока не опубликована.</p>
    </div>
  </section>
</template>
