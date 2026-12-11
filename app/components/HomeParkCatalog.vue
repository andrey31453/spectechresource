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
  "btn-skew inline-flex! min-h-[clamp(44px,2.7576vw,52.945px)] w-full min-w-0 items-center justify-center whitespace-nowrap rounded-none px-[clamp(8px,0.8vw,14px)] py-[clamp(6px,0.52vw,10px)] text-[clamp(14px,1.5432cqw,26.389px)]! leading-[1.05]! font-medium! transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-carbon focus-visible:ring-inset motion-reduce:transition-none";
const tabActive = "bg-flame text-carbon! hover:bg-flame2";
const tabIdle = "bg-[#E3E4E8] text-carbon! hover:bg-[#D0D4DC]";

/** Карточка — контейнер: внутренние размеры считаются от её ширины (пропорции макета). */
const cardShell = "group relative flex min-w-0 [container-type:inline-size]";
const cardFrame = "flex h-[147cqw] w-full";
const cardLink =
  "flex w-full flex-col bg-[#E6E6E8] px-[7.24cqw] pt-[7.24cqw] pb-[7.24cqw] text-[#262626]! no-underline! transition-colors group-hover:bg-flame group-focus-within:bg-flame focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black motion-reduce:transition-none";
const cardTitle =
  "m-0! text-[clamp(16px,6.8cqw,22px)]! leading-[1.2]! font-bold! tracking-normal! uppercase [hyphens:auto] [-webkit-hyphens:auto] [overflow-wrap:anywhere]";
const cardPhoto =
  "mt-[3.9cqw] flex min-h-0 min-w-0 flex-1 items-end justify-center";
const cardPrice =
  "m-0! mt-[3.9cqw] text-[clamp(16px,6.6cqw,22px)]! leading-none! text-[#262626]! [font-family:var(--font-logo)] font-black italic";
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
      class="relative mx-auto w-full max-w-site px-5 [container-type:inline-size] md:px-8"
    >
      <h2
        id="park-title"
        class="m-0! text-[clamp(28px,2.5vw,48px)]! leading-none! font-medium! text-black!"
      >
        Каталог спецтехники
      </h2>
      <div
        class="mt-[clamp(16px,2.14vw,41px)] mb-[clamp(20px,2.66vw,51px)] grid w-full grid-cols-1 gap-[clamp(8px,1.287vw,24.71px)] min-[500px]:grid-cols-2 min-[770px]:grid-cols-3 lg:grid-cols-6"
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
        class="grid! grid-cols-[minmax(0,280px)] justify-center gap-y-6 sm:grid-cols-2 sm:gap-x-[16cqw] sm:gap-y-[max(80px,6.86cqw)] md:grid-cols-3 md:gap-x-[10cqw] lg:grid-cols-4 lg:gap-x-[8cqw]"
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
                  class="block h-full max-h-full w-[130cqw] max-w-[calc(100vw-4px)] shrink-0 object-contain object-bottom"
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
