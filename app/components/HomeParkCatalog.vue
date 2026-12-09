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
  "btn-skew inline-flex! min-h-11 min-w-0 items-center justify-center whitespace-nowrap rounded-none px-[clamp(18px,1.8vw,30px)] py-2 text-[clamp(14px,1.2vw,21.12px)]! leading-[1.05]! font-medium! transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-carbon focus-visible:ring-inset motion-reduce:transition-none";
const tabActive = "bg-flame text-carbon! hover:bg-flame2";
const tabIdle = "bg-[#E3E4E8] text-carbon! hover:bg-[#D0D4DC]";

/** Карточка — контейнер: внутренние размеры считаются от её ширины (пропорции макета). */
const cardShell =
  "group relative flex min-w-0 [container-type:inline-size] transition-[scale] duration-200 hover:z-10 focus-within:z-10 [@media(hover:hover)]:hover:scale-[1.03] focus-within:scale-[1.03] motion-reduce:scale-100! motion-reduce:transition-none";
const cardFrame = "flex h-[147cqw] w-full";
const cardLink =
  "flex w-full flex-col bg-[#E6E6E8] px-[7.24cqw] pt-[7.24cqw] pb-[7.24cqw] text-[#262626]! no-underline! transition-colors group-hover:bg-flame group-focus-within:bg-flame focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black motion-reduce:transition-none";
const cardPanel =
  "invisible absolute top-full right-0 left-0 flex h-[68px] items-center justify-end bg-coal! px-[7.24cqw] opacity-0 transition-[opacity,translate] duration-200 -translate-y-2 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 motion-reduce:translate-y-0 motion-reduce:transition-none";
const cardButton =
  "btn-skew inline-flex! h-11! min-h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-none bg-flame px-[50px] text-[clamp(13px,0.95vw,16px)]! leading-none text-carbon! no-underline! transition-colors hover:bg-flame2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-inset motion-reduce:transition-none [font-family:var(--font-logo)] font-black italic";
const cardTitle =
  "m-0! text-[7.96cqw]! leading-[1.2]! font-bold! tracking-normal! uppercase [overflow-wrap:anywhere]";
const cardPhoto =
  "mt-[3.9cqw] flex min-h-0 min-w-0 flex-1 items-end justify-center";
const cardPrice =
  "m-0! mt-[3.9cqw] text-[7.84cqw]! leading-none! text-[#262626]! [font-family:var(--font-logo)] font-black italic";
const requestBand =
  "relative isolate mt-[clamp(28px,2.93vw,56px)] flex w-full flex-col items-start justify-center gap-1 bg-flame px-6 py-4 text-[#262626]! no-underline! transition-colors hover:bg-flame2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black motion-reduce:transition-none sm:min-h-[max(56px,5.2302cqw)]! sm:flex-row sm:items-center sm:justify-between sm:gap-8 sm:py-2 sm:pl-[8.18cqw]";
/**
 * Тёмная половина полосы из макета: правый край прямой, левый скошен на 84 px
 * при высоте 89.227 (9.5 % ширины панели), как у фирменных кнопок (`btn-skew`).
 * На мобильном это обычная строка под заголовком: две строки на жёлтом читаются
 * только тёмным текстом, поэтому подпись красится в `#262626` без плашки.
 */
const requestBandPanel =
  "relative flex items-center justify-start sm:absolute sm:inset-y-0 sm:right-0 sm:w-[51.82%] sm:justify-end sm:bg-carbon sm:pr-[11.14cqw] sm:[clip-path:polygon(9.5%_0,100%_0,100%_100%,0_100%)]";
</script>

<template>
  <section
    id="tehnika"
    class="scroll-mt-24 overflow-x-clip bg-canvas pt-[clamp(32px,2.87vw,55px)] pb-[clamp(40px,3.44vw,66px)] text-[#262626]"
    aria-labelledby="park-title"
  >
    <div
      class="relative mx-auto w-full max-w-site px-[clamp(30px,4.5vw,72px)] [container-type:inline-size] md:px-[64px] lg:px-[clamp(30px,4.5vw,72px)]"
    >
      <h2
        id="park-title"
        class="m-0! text-[clamp(28px,3.06vw,58.66px)]! leading-none! font-medium! text-black!"
      >
        Каталог спецтехники
      </h2>
      <div
        class="relative left-1/2 mt-[clamp(16px,2.14vw,41px)] mb-[clamp(20px,2.66vw,51px)] flex w-[min(1440px,calc(100vw-40px))] -translate-x-1/2 flex-wrap items-center justify-center gap-x-[clamp(8px,1.2vw,16px)] gap-y-2"
        role="group"
        aria-label="Разделы техники"
        data-park-tabs
      >
        <button
          type="button"
          :aria-pressed="selected === ''"
          data-park-tab="all"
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
          :data-park-tab="section.slug"
          :class="[tabBase, selected === section.slug ? tabActive : tabIdle]"
          @click="selected = section.slug"
        >
          {{ section.title }}
        </button>
      </div>
      <div
        class="grid! grid-cols-[minmax(0,280px)] justify-center gap-y-6 md:grid-cols-2 md:gap-x-[16cqw] md:gap-y-[6.86cqw] lg:grid-cols-3 lg:gap-x-[10.13cqw] lg:gap-y-[4.35cqw]"
        data-park-grid
      >
        <article
          v-for="card in cards"
          :key="card.id"
          :class="cardShell"
          data-park-card
        >
          <div :class="cardFrame">
            <a
              :href="card.href"
              :class="cardLink"
              :data-category-slug="card.slug"
              :data-category-label="card.title"
            >
              <h3 :class="cardTitle">{{ card.title }}</h3>
              <span :class="cardPhoto">
                <img
                  v-if="card.image && !failedImages[card.id]"
                  :src="card.image"
                  :alt="card.title"
                  width="640"
                  height="400"
                  loading="lazy"
                  decoding="async"
                  class="block h-full max-h-full w-[135cqw] max-w-[calc(100vw-4px)] shrink-0 object-contain object-bottom"
                  @error="failedImages[card.id] = true"
                >
                <span
                  v-else
                  class="flex h-[clamp(150px,13vw,200px)] items-center justify-center text-sm text-ash"
                  >Фото уточняется</span
                >
              </span>
              <p
                :aria-label="
                  card.priceFrom
                    ? `от ${formatMoney(card.priceFrom)} рублей`
                    : 'По запросу'
                "
                :class="cardPrice"
              >
                <!-- The mockup uses O outlines instead of the font's dotted zero. -->
                <span aria-hidden="true">{{
                  card.priceFrom
                    ? `от ${formatMoney(card.priceFrom)?.replaceAll("0", "O")} ₽`
                    : "По запросу"
                }}</span>
              </p>
            </a>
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
      </div>
      <p v-if="!cards.length" class="mt-8 text-ash!">
        Техника этого раздела пока не опубликована.
      </p>
      <a
        href="#zayavka"
        :class="requestBand"
        aria-label="Нужна другая техника? Подберем под вашу задачу"
        data-park-request
      >
        <span
          class="relative text-[clamp(16px,2.153cqw,23.6px)]! leading-[1.2]! font-bold! tracking-normal! uppercase"
          >Нужна другая техника?</span
        >
        <span :class="requestBandPanel" data-park-request-panel>
          <span
            class="text-[clamp(13px,1.76cqw,19.3px)]! leading-[1.2]! font-medium! tracking-normal! sm:text-flame!"
            >Подберем под вашу задачу</span
          >
        </span>
      </a>
    </div>
  </section>
</template>
