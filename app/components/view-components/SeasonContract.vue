<script setup lang="ts">
import type { SeasonContractData } from "#shared/view-components";

/**
 * Тёмная полоса-секция «Договор на сезон»: слева кикер, заголовок, подводка и кнопка заявки;
 * справа — панель «что даёт договор» с нумерованными пунктами. Данные приходят готовыми
 * из реестра (`shared/view-components`).
 *
 * Полоса растянута на всю ширину: до 1440 px — отрицательными полями по паддингу секции,
 * выше — полноэкранной полосой (секция «Описание» обрезает её по горизонтали). В левом нижнем
 * углу секции — полупрозрачная снежинка-водяной знак (иконка `snowflake`). Над заголовком —
 * жёлтый кикер, как у остальных тёмных секций. Кнопка открывает форму заявки, как `lead-button`.
 */
defineProps<{ data: SeasonContractData }>();

const { open } = useLeadDrawer();

const number = (index: number) => String(index + 1).padStart(2, "0");
</script>

<template>
  <div
    class="relative -mx-6 overflow-hidden bg-carbon md:-mx-12 lg:-mx-[72px] min-[1450px]:left-1/2 min-[1450px]:mx-0! min-[1450px]:w-screen min-[1450px]:-translate-x-1/2"
    data-season-contract
  >
    <SiteIcon name="snowflake" class="pointer-events-none absolute -bottom-8 left-0 h-40 w-40 text-white/10 md:h-64 md:w-64" />
    <div class="relative mx-auto w-full max-w-site px-6 py-14 md:px-12 md:py-20 lg:px-[72px]">
      <div class="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-14">
        <div class="min-w-0">
          <SectionKicker :text="data.kicker" tone="dark" />
          <h2 class="m-0 max-w-4xl text-[clamp(28px,3.8vw,64px)] leading-[1.08] font-medium tracking-normal text-white">{{ data.title }}</h2>
          <p v-if="data.lead" class="mt-6 mb-0 max-w-2xl text-base leading-relaxed text-snow">{{ data.lead }}</p>

          <button
            type="button"
            class="btn-skew mt-8 inline-flex min-h-11 max-w-full items-center justify-center rounded-none bg-flame [padding-inline:50px] text-[clamp(13px,0.95vw,16px)] leading-none [font-family:var(--font-logo)] font-black italic text-carbon transition-colors hover:bg-flame2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-carbon focus-visible:ring-inset"
            @click="open({ sourceLabel: 'Сезонный договор', sourceButton: data.cta })"
          >
            {{ data.cta }}
          </button>
        </div>

        <div class="min-w-0 rounded-card border border-line2 bg-night p-6 md:p-7">
          <span class="mb-4 block h-1 w-12 bg-flame" aria-hidden="true" />
          <h3 v-if="data.pointsTitle" class="m-0 text-xl font-semibold leading-tight text-white">{{ data.pointsTitle }}</h3>
          <ol class="mb-0 mt-5 list-none p-0">
            <li
              v-for="(point, index) in data.points"
              :key="index"
              class="flex items-baseline gap-4 border-t border-line2 py-4 first:border-t-0 first:pt-0"
            >
              <span class="flex-none font-logo text-2xl leading-none font-black italic text-flame" aria-hidden="true">{{ number(index) }}</span>
              <span class="min-w-0 text-base leading-relaxed text-snow">{{ point }}</span>
            </li>
          </ol>
          <p v-if="data.note" class="mb-0 mt-5 text-sm leading-relaxed text-mist">{{ data.note }}</p>
        </div>
      </div>
    </div>
  </div>
</template>
