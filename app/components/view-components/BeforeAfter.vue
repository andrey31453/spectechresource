<script setup lang="ts">
import { imageVariantUrl } from "#shared/utils/uploads";
import type { BeforeAfterData } from "#shared/view-components";

/**
 * Сравнение кадров «до/после» ползунком. Данные приходят готовыми из реестра (`shared/view-components`).
 * Внизу — кадр «после», поверх него обрезается кадр «до»; ползунок задаёт границу обрезки.
 * Сверху — кикер с жёлтой полосой, заголовок и подводка (как у белых секций); рядом — список
 * шагов между кадрами и кнопка заявки, если заданы.
 * Блок — отдельная полоса: вертикальные отступы как у секций страницы (`py-14 md:py-20`).
 */
const props = defineProps<{ data: BeforeAfterData }>();

const { open } = useLeadDrawer();

/** Заголовок полосы: как у соседних белых секций категории и главной. */
const heading =
  "m-0! max-w-5xl text-[clamp(28px,3.8vw,64px)]! leading-[1.08]! font-medium! tracking-normal! normal-case! text-coal! [overflow-wrap:anywhere]";

const value = ref(50);

function onInput(event: Event) {
  const next = Number((event.target as HTMLInputElement).value);
  if (Number.isFinite(next)) value.value = Math.min(100, Math.max(0, next));
}

const beforeClip = computed(() => `inset(0 ${100 - value.value}% 0 0)`);
const afterClip = computed(() => `inset(0 0 0 ${value.value}%)`);
const position = computed(() => ({ left: `${value.value}%` }));

const beforeUrl = computed(() => imageVariantUrl(props.data.before, "medium"));
const afterUrl = computed(() => imageVariantUrl(props.data.after, "medium"));

const ariaLabel = computed(() => {
  const parts = [props.data.beforeAlt, props.data.afterAlt].filter((item): item is string => Boolean(item));
  return parts.length ? `Сравнить: ${parts.join(" / ")}` : "Сравнить кадры до и после";
});
</script>

<template>
  <div class="py-14 md:py-20" data-before-after>
    <div v-if="data.kicker || data.title || data.lead" class="mb-8 md:mb-12">
      <SectionKicker v-if="data.kicker" :text="data.kicker" />
      <h2 v-if="data.title" :class="heading">{{ data.title }}</h2>
      <p v-if="data.lead" class="mb-0 mt-4 max-w-3xl text-lg leading-relaxed text-coal">{{ data.lead }}</p>
    </div>

    <div class="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-12">
      <div class="min-w-0">
        <div class="relative aspect-[4/3] select-none overflow-hidden rounded-card bg-canvas outline-offset-2 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-carbon">
          <img
            :src="afterUrl"
            :alt="data.afterAlt ?? ''"
            width="960"
            height="720"
            loading="lazy"
            class="absolute inset-0 h-full w-full object-cover"
          >
          <img
            :src="beforeUrl"
            :alt="data.beforeAlt ?? ''"
            width="960"
            height="720"
            loading="lazy"
            class="absolute inset-0 h-full w-full object-cover"
            :style="{ clipPath: beforeClip, WebkitClipPath: beforeClip }"
          >

          <div class="pointer-events-none absolute inset-0 z-10" :style="{ clipPath: beforeClip, WebkitClipPath: beforeClip }" aria-hidden="true">
            <span class="absolute left-3 top-3 whitespace-nowrap rounded-[4px] bg-night px-3 py-1.5 text-xs font-semibold uppercase leading-none tracking-widest text-snow">{{ data.beforeLabel }}</span>
          </div>
          <div class="pointer-events-none absolute inset-0 z-10" :style="{ clipPath: afterClip, WebkitClipPath: afterClip }" aria-hidden="true">
            <span class="absolute right-3 top-3 whitespace-nowrap rounded-[4px] bg-night px-3 py-1.5 text-xs font-semibold uppercase leading-none tracking-widest text-snow">{{ data.afterLabel }}</span>
          </div>

          <div class="pointer-events-none absolute inset-y-0 z-10 w-[3px] -translate-x-1/2 bg-flame" :style="position" aria-hidden="true" />
          <div class="pointer-events-none absolute top-1/2 z-10 size-11 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-carbon bg-flame" :style="position" aria-hidden="true" />

          <input
            :value="value"
            type="range"
            min="0"
            max="100"
            step="1"
            class="absolute inset-0 z-20 m-0 h-full w-full cursor-ew-resize appearance-none bg-transparent opacity-0"
            :aria-label="ariaLabel"
            @input="onInput"
          >
        </div>
        <p v-if="data.caption" class="mb-0 mt-3 text-sm leading-relaxed text-ash">{{ data.caption }}</p>
      </div>

      <div v-if="data.stepsTitle || data.steps.length || data.cta" class="min-w-0">
        <h3 v-if="data.stepsTitle" class="mb-5 mt-0 text-xl font-semibold leading-tight text-coal">{{ data.stepsTitle }}</h3>
        <ul v-if="data.steps.length" class="mb-7 mt-0 flex list-none flex-col gap-3 p-0 text-base leading-relaxed text-coal">
          <li v-for="(step, index) in data.steps" :key="index" class="flex items-baseline gap-3">
            <span class="size-2.5 flex-none bg-flame" aria-hidden="true" />
            <span>{{ step }}</span>
          </li>
        </ul>
        <button
          v-if="data.cta"
          type="button"
          class="btn-skew inline-flex min-h-11 max-w-full items-center justify-center rounded-none bg-flame [padding-inline:50px] text-[clamp(13px,0.95vw,16px)] leading-none [font-family:var(--font-logo)] font-black italic text-carbon transition-colors hover:bg-flame2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-carbon focus-visible:ring-inset"
          @click="open({ sourceLabel: 'Кадры до и после', sourceButton: data.cta })"
        >
          {{ data.cta }}
        </button>
      </div>
    </div>
  </div>
</template>
