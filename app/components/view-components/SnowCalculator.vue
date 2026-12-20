<script setup lang="ts">
import { pluralRu } from "~/utils/plural";
import type { SnowCalculatorData } from "#shared/view-components";

/**
 * Тёмная полоса-секция калькулятора снега: заголовок, подводка и два светлых блока
 * (ползунки слева, результат справа). По площади уборки и высоте снега считает объём,
 * число рейсов самосвала и подач. Настройки (заголовок, подводка, объём кузова, число
 * машин в подаче, подпись кнопки) приходят готовыми из реестра `shared/view-components`.
 *
 * Полоса растянута на всю ширину: до 1440 px — отрицательными полями по паддингу секции,
 * выше — полноэкранной полосой (секция «Описание» обрезает её по горизонтали). Над заголовком —
 * жёлтый кикер «Калькулятор», как у остальных тёмных секций. Ползунки нарисованы поверх
 * невидимого `input[type=range]`.
 *
 * Внешний верхний отступ (`mt-14 md:mt-20`): полоса — отдельная секция, ею же отделяется от
 * предыдущего блока (у `InteractiveImages` своего отступа нет, и без него секция прилипала).
 */
const props = defineProps<{ data: SnowCalculatorData }>();

const { open } = useLeadDrawer();

const AREA = { min: 100, max: 20000, step: 100, start: 2000 };
const HEIGHT = { min: 5, max: 80, step: 1, start: 20 };
const THUMB = 20;

const uid = String(useId()).replace(/[^a-zA-Z0-9_-]/g, "");
const areaId = `snow-area-${uid}`;
const heightId = `snow-height-${uid}`;

const area = ref(AREA.start);
const height = ref(HEIGHT.start);

const formatter = new Intl.NumberFormat("ru-RU");
const format = (value: number) => formatter.format(value);

/** Позиция центра кружка совпадает с нативным ползунком: r + доля * (ширина − 2r). */
const thumbLeft = (value: number, range: { min: number; max: number }) => {
  const fraction = (value - range.min) / (range.max - range.min);
  return `calc(${THUMB / 2}px + (100% - ${THUMB}px) * ${fraction})`;
};
const areaLeft = computed(() => thumbLeft(area.value, AREA));
const heightLeft = computed(() => thumbLeft(height.value, HEIGHT));

const volume = computed(() => Math.round((area.value * height.value) / 100));
const trips = computed(() => (volume.value > 0 ? Math.ceil(volume.value / props.data.truckVolume) : 0));
const batches = computed(() => (trips.value > 0 ? Math.ceil(trips.value / props.data.trucksPerBatch) : 0));
const firstBatch = computed(() => Math.min(trips.value, props.data.trucksPerBatch));

const ctaLabel = computed(() => `${props.data.cta} ${format(volume.value)} м³`);
</script>

<template>
  <div
    class="relative -mx-6 mt-14 bg-carbon md:-mx-12 md:mt-20 lg:-mx-[72px] min-[1450px]:left-1/2 min-[1450px]:mx-0! min-[1450px]:w-screen min-[1450px]:-translate-x-1/2"
    data-snow-calculator
  >
    <div class="mx-auto w-full max-w-site px-6 py-14 md:px-12 md:py-20 lg:px-[72px]">
      <SectionKicker text="Калькулятор" tone="dark" />
      <h2 class="m-0 max-w-4xl text-[clamp(28px,3.8vw,64px)] leading-[1.08] font-medium tracking-normal text-white">{{ data.title }}</h2>
      <p v-if="data.lead" class="mt-6 mb-0 max-w-2xl text-base leading-relaxed text-snow">{{ data.lead }}</p>

      <div class="mt-10 grid gap-4 lg:grid-cols-2 lg:gap-5">
        <div class="min-w-0 rounded-card bg-white p-6">
          <div class="flex flex-col gap-12">
            <div>
              <div class="mb-2 flex items-baseline justify-between gap-4">
                <label :for="areaId" class="text-base font-semibold text-coal">Площадь уборки</label>
                <output :for="areaId" class="font-logo text-lg font-black italic text-coal">{{ format(area) }} м²</output>
              </div>
              <div class="relative h-6 rounded-full has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-carbon">
                <div class="pointer-events-none absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-rail" aria-hidden="true" />
                <div class="pointer-events-none absolute left-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-carbon" :style="{ width: areaLeft }" aria-hidden="true" />
                <div class="pointer-events-none absolute top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-carbon bg-flame" :style="{ left: areaLeft }" aria-hidden="true" />
                <input
                  :id="areaId"
                  v-model.number="area"
                  data-snow-range
                  type="range"
                  :min="AREA.min"
                  :max="AREA.max"
                  :step="AREA.step"
                  class="absolute inset-0 z-10 h-full w-full cursor-pointer appearance-none bg-transparent opacity-0"
                >
              </div>
              <div class="mt-1 flex justify-between text-xs text-ash">
                <span>{{ format(AREA.min) }} м²</span>
                <span>{{ format(AREA.max) }} м²</span>
              </div>
            </div>

            <div>
              <div class="mb-2 flex items-baseline justify-between gap-4">
                <label :for="heightId" class="text-base font-semibold text-coal">Высота снега</label>
                <output :for="heightId" class="font-logo text-lg font-black italic text-coal">{{ height }} см</output>
              </div>
              <div class="relative h-6 rounded-full has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-carbon">
                <div class="pointer-events-none absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-rail" aria-hidden="true" />
                <div class="pointer-events-none absolute left-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-carbon" :style="{ width: heightLeft }" aria-hidden="true" />
                <div class="pointer-events-none absolute top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-carbon bg-flame" :style="{ left: heightLeft }" aria-hidden="true" />
                <input
                  :id="heightId"
                  v-model.number="height"
                  data-snow-range
                  type="range"
                  :min="HEIGHT.min"
                  :max="HEIGHT.max"
                  :step="HEIGHT.step"
                  class="absolute inset-0 z-10 h-full w-full cursor-pointer appearance-none bg-transparent opacity-0"
                >
              </div>
              <div class="mt-1 flex justify-between text-xs text-ash">
                <span>{{ HEIGHT.min }} см</span>
                <span>{{ HEIGHT.max }} см</span>
              </div>
            </div>
          </div>

          <p class="mb-0 mt-8 text-sm leading-relaxed text-ash">
            Объём считаем как площадь × высота снега. Точный расчёт зависит от плотности снега, наледи и способа погрузки — уточним по фото объекта.
          </p>
        </div>

        <div class="flex min-w-0 flex-col rounded-card bg-white p-6" aria-live="polite">
          <dl class="m-0 flex flex-col gap-4">
            <div class="flex items-baseline justify-between gap-4">
              <dt class="text-base font-semibold text-coal">Объём снега</dt>
              <dd class="m-0 font-logo text-lg font-black italic text-coal">{{ format(volume) }} м³</dd>
            </div>
            <div class="flex items-baseline justify-between gap-4">
              <dt class="text-base font-semibold text-coal">Рейсов самосвала {{ data.truckVolume }} м³</dt>
              <dd class="m-0 font-logo text-lg font-black italic text-coal">{{ format(trips) }}</dd>
            </div>
            <div class="flex items-baseline justify-between gap-4">
              <dt class="text-base font-semibold text-coal">Подач по {{ data.trucksPerBatch }} {{ pluralRu(data.trucksPerBatch, ["машине", "машинам", "машинам"]) }}</dt>
              <dd class="m-0 font-logo text-lg font-black italic text-coal">{{ format(batches) }}</dd>
            </div>
          </dl>

          <div class="mt-auto pt-6">
            <div class="flex items-center justify-between gap-3 text-sm text-coal">
              <span>Первая подача</span>
              <span class="font-semibold">{{ firstBatch }} из {{ data.trucksPerBatch }}</span>
            </div>
            <div class="mt-3 flex flex-wrap gap-1" aria-hidden="true">
              <span
                v-for="n in data.trucksPerBatch"
                :key="n"
                class="h-3 w-3 rounded-[2px]"
                :class="n <= firstBatch ? 'bg-flame' : 'bg-rail'"
              />
            </div>
          </div>

          <button
            type="button"
            class="btn-skew mt-7 inline-flex min-h-11 max-w-full items-center justify-center rounded-none bg-flame [padding-inline:50px] text-[clamp(13px,0.95vw,16px)] leading-none [font-family:var(--font-logo)] font-black italic text-carbon transition-colors hover:bg-flame2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-carbon focus-visible:ring-inset"
            @click="open({ sourceLabel: 'Калькулятор снега', sourceButton: ctaLabel })"
          >
            {{ ctaLabel }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
