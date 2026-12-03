<script setup lang="ts">
import { ref, computed } from "vue";
import type { CategoryCardDto, HomeCategoryDto } from "~/types/catalog";
import {
  homeCategorySections,
  sortCategoryCards,
} from "~/utils/home-type-cards";
import { formatMoney } from "~/utils/price";

const props = defineProps<{ categories: HomeCategoryDto[] }>();
const selected = ref("");
const sections = computed(() => homeCategorySections(props.categories));
const cards = computed<CategoryCardDto[]>(() =>
  sortCategoryCards(
    sections.value
      .filter((section) => !selected.value || section.slug === selected.value)
      .flatMap((section) => section.cards),
  ),
);
const failedImages = ref<Record<string, boolean>>({});

const tabBase =
  "inline-flex! min-h-[53px] min-w-0 items-center justify-center rounded-[20px] border px-2 py-1 text-[clamp(14px,1.1vw,21.12px)]! leading-[1.05]! font-medium! transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black motion-reduce:transition-none";
const tabActive = "border-flame bg-flame text-coal!";
const tabIdle = "border-transparent bg-[#E3E4E8] text-coal! hover:bg-[#D0D4DC]";

const cardShell =
  "group relative flex min-w-0 flex-col rounded-lg bg-white shadow-[0_2px_4px_rgba(27,31,36,0.10),0_14px_32px_rgba(27,31,36,0.15)] transition-[background-color,box-shadow,scale] duration-200 hover:bg-flame hover:shadow-[0_6px_16px_rgba(27,31,36,0.15),0_24px_56px_rgba(27,31,36,0.225)] hover:z-10 focus-within:z-10 focus-within:bg-flame [@media(hover:hover)]:hover:scale-[1.03] motion-reduce:scale-100! motion-reduce:transition-none";
const cardTitle =
  "m-0! px-[clamp(14px,1.2vw,22px)] pt-[clamp(16px,1.4vw,26px)] text-center text-[clamp(17px,1.2vw,20px)]! leading-snug! font-bold! tracking-[0.02em]! text-coal! uppercase [overflow-wrap:anywhere]";
const cardPhoto =
  "mt-[clamp(10px,1.2vw,18px)] flex min-h-[clamp(220px,23vw,300px)] min-w-0 w-full flex-1 items-end justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coal";
const cardFoot =
  "flex shrink-0 items-center justify-between gap-3 px-6 pt-[clamp(12px,1.2vw,18px)] pb-[clamp(14px,1.2vw,22px)]";
const cardPrice =
  "m-0! min-w-0 text-[clamp(17.25px,1.2075vw,21.85px)]! leading-tight! text-ash! [font-family:var(--font-logo)] font-black italic";
const cardPanel =
  "invisible absolute top-full right-0 left-0 flex h-[68px] items-center justify-end rounded-b-lg bg-coal! px-6 opacity-0 shadow-lg transition-[opacity,translate] duration-200 -translate-y-2 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 motion-reduce:translate-y-0 motion-reduce:transition-none";
const cardButton =
  "inline-flex! h-11! min-h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-[20px] border border-flame bg-flame px-[clamp(12px,0.86vw,16.5px)] text-[clamp(13px,0.95vw,16px)]! leading-none text-coal! no-underline! transition-colors hover:bg-flame2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none [font-family:var(--font-logo)] font-black italic";
</script>

<template>
  <section
    id="tehnika"
    class="scroll-mt-24 bg-[#F9FAFC] pt-[clamp(32px,2.34vw,45px)] pb-14 text-coal md:pb-[84px]"
    aria-labelledby="park-title"
  >
    <div class="mx-auto w-full max-w-site px-[clamp(30px,4.5vw,72px)] md:px-[64px] lg:px-[clamp(30px,4.5vw,72px)]">
      <h2
        id="park-title"
        class="m-0! text-[clamp(28px,3.06vw,58.66px)]! leading-none! font-medium! text-black!"
      >
        Каталог спецтехники
      </h2>
      <div
        class="mt-[clamp(24px,1.82vw,35px)] mb-[clamp(24px,2.35vw,45px)] grid! grid-cols-2 gap-[clamp(8px,1.29vw,24.75px)] md:grid-cols-3 lg:grid-cols-[repeat(var(--park-tabs),minmax(0,1fr))]"
        :style="{ '--park-tabs': sections.length + 1 }"
        role="group"
        aria-label="Разделы техники"
      >
        <button
          type="button"
          :aria-pressed="selected === ''"
          :class="[tabBase, selected === '' ? tabActive : tabIdle]"
          @click="selected = ''"
        >
          Вся техника
        </button>
        <button
          v-for="section in sections"
          :key="section.slug"
          type="button"
          :aria-pressed="selected === section.slug"
          :class="[tabBase, selected === section.slug ? tabActive : tabIdle]"
          @click="selected = section.slug"
        >
          {{ section.title }}
        </button>
      </div>
      <div
        class="grid! auto-rows-fr grid-cols-[minmax(0,280px)] justify-center gap-x-[clamp(80px,8vw,128px)] gap-y-[44px] md:justify-normal md:grid-cols-2 lg:grid-cols-3"
        data-park-grid
      >
        <article
          v-for="card in cards"
          :key="card.id"
          :class="cardShell"
          data-park-card
        >
          <h3 :class="cardTitle">
            <a
              :href="card.href"
              class="inline-flex min-h-6 items-center text-coal! focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coal"
              >{{ card.title }}</a
            >
          </h3>
          <a
            :href="card.href"
            :aria-label="`Подробнее: ${card.title}`"
            :class="cardPhoto"
          >
            <img
              v-if="card.image && !failedImages[card.id]"
              :src="card.image"
              :alt="card.title"
              width="640"
              height="400"
              loading="lazy"
              decoding="async"
              class="block h-auto! w-[132%]! max-w-[calc(100vw-4px)] shrink-0 object-contain object-bottom"
              @error="failedImages[card.id] = true"
            />
            <span
              v-else
              class="flex h-[clamp(150px,13vw,200px)] items-center justify-center text-sm text-ash"
              >Фото уточняется</span
            >
          </a>
          <div :class="cardFoot">
            <p
              :aria-label="
                card.priceFrom
                  ? `от ${formatMoney(card.priceFrom)} рублей`
                  : 'По запросу'
              "
              :class="cardPrice"
            >
              <!-- The mockup uses O outlines instead of the font's dotted zero. -->
              <span aria-hidden="true" class="block">{{
                card.priceFrom
                  ? `от ${formatMoney(card.priceFrom)?.replaceAll("0", "O")} ₽`
                  : "По запросу"
              }}</span>
            </p>
          </div>
          <div :class="cardPanel" data-park-order-panel>
            <a
              href="#zayavka"
              :data-category-slug="card.slug"
              :data-category-label="card.title"
              :aria-label="`Заказать: ${card.title}`"
              :class="cardButton"
              >Арендовать</a
            >
          </div>
        </article>
        <article
          class="group relative flex min-w-0 rounded-lg bg-white shadow-[0_2px_4px_rgba(27,31,36,0.10),0_14px_32px_rgba(27,31,36,0.15)] transition-[background-color,box-shadow,scale] duration-200 hover:bg-flame hover:shadow-[0_6px_16px_rgba(27,31,36,0.15),0_24px_56px_rgba(27,31,36,0.225)] hover:z-10 focus-within:z-10 focus-within:bg-flame [@media(hover:hover)]:hover:scale-[1.03] motion-reduce:scale-100! motion-reduce:transition-none [container-type:inline-size]"
          data-park-request
        >
          <a
            href="#zayavka"
            aria-label="Нужна другая техника? Подберём под вашу задачу"
            class="grid! min-h-[300px] w-full grid-cols-[17.82cqw_minmax(0,1fr)] content-center items-center gap-x-[3cqw] gap-y-3 pr-3 pl-[6px] text-left text-coal! no-underline! focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-coal"
          >
            <svg
              viewBox="0 0 79.716 74.123"
              class="col-start-1 row-start-1 h-auto w-full fill-flame transition-colors group-hover:fill-white motion-reduce:transition-none"
              aria-hidden="true"
              focusable="false"
            >
              <path
                transform="matrix(1,0,0,-1,79.716,0)"
                d="M0 0H-29.103L-79.716-74.123H-50.613Z"
              />
            </svg>
            <span
              class="col-start-2 row-start-1 text-[6.69cqw]! leading-[1.2]! font-bold! tracking-normal!"
              >НУЖНА<br />ДРУГАЯ ТЕХНИКА?</span
            >
            <span
              class="col-start-2 row-start-2 text-[5.467cqw]! leading-[1.2]! font-medium! tracking-normal!"
              >Подберём под вашу задачу</span
            >
          </a>
        </article>
      </div>
      <p v-if="!cards.length" class="text-ash!">
        Техника этого раздела пока не опубликована.
      </p>
    </div>
  </section>
</template>
