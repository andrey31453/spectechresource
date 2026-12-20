<script setup lang="ts">
import { imageVariantUrl } from "#shared/utils/uploads";
import type { InteractiveImagesData, InteractiveImagesTooltip } from "#shared/view-components";

/**
 * Сетка изображений с подписями и тултипами-зонами.
 * Данные приходят готовыми из реестра (`shared/view-components`), включая text/html тултипов.
 */
const props = defineProps<{ data: InteractiveImagesData }>();

// Классы перечислены литералами, чтобы Tailwind собрал их при сборке.
const COLUMN_CLASS: Record<number, string> = {
  1: "sm:grid-cols-1",
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-3",
  4: "sm:grid-cols-4",
};

const columnsClass = computed(() => COLUMN_CLASS[props.data.columns] ?? "sm:grid-cols-3");

const active = ref<string | null>(null);
const brokenImages = ref<number[]>([]);

function keyOf(cardIndex: number, tooltipIndex: number): string {
  return `${cardIndex}:${tooltipIndex}`;
}

function show(cardIndex: number, tooltipIndex: number) {
  active.value = keyOf(cardIndex, tooltipIndex);
}

function hide(cardIndex: number, tooltipIndex: number) {
  if (active.value === keyOf(cardIndex, tooltipIndex)) active.value = null;
}

function toggle(cardIndex: number, tooltipIndex: number) {
  active.value = active.value === keyOf(cardIndex, tooltipIndex) ? null : keyOf(cardIndex, tooltipIndex);
}

function markBroken(cardIndex: number) {
  if (!brokenImages.value.includes(cardIndex)) brokenImages.value = [...brokenImages.value, cardIndex];
}

function zoneStyle(tooltip: InteractiveImagesTooltip) {
  return {
    left: `${tooltip.x1}%`,
    top: `${tooltip.y1}%`,
    width: `${tooltip.x2 - tooltip.x1}%`,
    height: `${tooltip.y2 - tooltip.y1}%`,
  };
}

function anchorStyle(tooltip: InteractiveImagesTooltip) {
  return {
    left: `${(tooltip.x1 + tooltip.x2) / 2}%`,
    top: `${tooltip.y1}%`,
  };
}
</script>

<template>
  <ul class="m-0 grid list-none grid-cols-1 gap-6 p-0 sm:auto-rows-fr" :class="columnsClass" data-interactive-images>
    <li
      v-for="(card, cardIndex) in data.cards"
      :key="cardIndex"
      class="flex min-w-0 flex-col rounded-card border border-cement-line bg-white"
    >
      <div class="relative">
        <div class="overflow-hidden rounded-t-card bg-white">
          <img
            v-if="!brokenImages.includes(cardIndex)"
            :src="imageVariantUrl(card.image, 'medium')"
            :alt="card.alt ?? card.title ?? ''"
            width="960"
            height="720"
            loading="lazy"
            class="aspect-[4/3] w-full object-contain"
            @error="markBroken(cardIndex)"
          >
          <div
            v-else
            class="grid aspect-[4/3] w-full place-items-center px-4 text-center text-sm text-steel"
            role="img"
            :aria-label="card.alt ?? card.title ?? ''"
          >
            Изображение недоступно
          </div>
        </div>

        <template v-for="(tooltip, tooltipIndex) in card.tooltips" :key="tooltipIndex">
          <button
            type="button"
            class="absolute min-h-6 min-w-6 cursor-pointer rounded-md border-2 border-transparent transition hover:border-flame focus-visible:border-flame focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember-ink"
            :class="{ 'border-flame bg-flame/10': active === keyOf(cardIndex, tooltipIndex) }"
            :style="zoneStyle(tooltip)"
            :aria-label="`Подробнее: ${tooltip.title}`"
            :aria-expanded="active === keyOf(cardIndex, tooltipIndex)"
            @mouseenter="show(cardIndex, tooltipIndex)"
            @mouseleave="hide(cardIndex, tooltipIndex)"
            @focus="show(cardIndex, tooltipIndex)"
            @blur="hide(cardIndex, tooltipIndex)"
            @click="toggle(cardIndex, tooltipIndex)"
          >
            <span class="pointer-events-none absolute left-1/2 top-1/2 grid size-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-white bg-ember-ink text-sm font-bold leading-none text-white">+</span>
          </button>

          <div
            v-if="active === keyOf(cardIndex, tooltipIndex)"
            :style="anchorStyle(tooltip)"
            class="pointer-events-none absolute z-10 w-max max-w-[16rem] -translate-x-1/2 -translate-y-[calc(100%+0.75rem)] rounded-card bg-night px-4 py-3 text-left text-sm leading-relaxed text-snow shadow-lg"
            role="tooltip"
          >
            <strong class="mb-1 block font-semibold text-white">{{ tooltip.title }}</strong>
            <div v-if="tooltip.html" class="[&_p]:m-0 [&_strong]:font-semibold [&_a]:text-flame2" v-html="tooltip.html" />
          </div>
        </template>
      </div>

      <div v-if="card.title || card.text" class="flex-1 bg-[#E6E6E8] p-5">
        <h3 v-if="card.title" class="mb-2 text-lg font-semibold leading-tight text-ink">{{ card.title }}</h3>
        <p v-if="card.text" class="m-0 text-sm leading-relaxed text-ink2">{{ card.text }}</p>
      </div>
    </li>
  </ul>
</template>
