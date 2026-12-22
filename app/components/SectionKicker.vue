<script setup lang="ts">
/**
 * Мини-заголовок секции из макета STR_site_2: 1–2 слова капсом; у светлых
 * секций — с жёлтой скошенной полосой слева, уходящей до края страницы.
 *
 * Геометрия из PDF-слоя макета (1920 px): полоса 272×11.645 px, скос 10.96 px,
 * правый край в 14.6 px от текста. Текст: светлые секции — 26.39 px / 700 `#262626`,
 * тёмные — 36.72 px / 700 жёлтым `--color-flame`. Полоса тянется от левого края вьюпорта
 * (`right` считается от текста, `left` уходит за экран), поэтому длина
 * подстраивается под контейнер, а скос остаётся 0.94 высоты.
 *
 * Полоса рисуется только на светлых секциях и псевдоэлементом: это декорация,
 * в обход дерева элементов она не считается горизонтальным переполнением.
 *
 * `gradient` — опциональный акцент только для тёмных секций: текст заливается
 * градиентом `--color-flame → #ff9500` (`bg-clip-text`), вместо сплошного
 * жёлтого. Включается точечно; в остальных секциях поведение прежнее.
 */
withDefaults(defineProps<{ text: string; tone?: "light" | "dark"; gradient?: boolean }>(), {
  tone: "light",
  gradient: false,
});

const gradientText = "bg-linear-to-r from-flame to-[#ff9500] bg-clip-text text-transparent";

const line =
  "before:pointer-events-none before:absolute before:top-1/2 before:-left-[100vw] before:right-[calc(100%_+_14px)] before:h-[1em] before:-translate-y-1/2 before:bg-flame before:content-[''] before:[clip-path:polygon(0_100%,0.94em_0,100%_0,calc(100%_-_0.94em)_100%)] before:[font-size:clamp(6px,0.6065vw,11.645px)] max-md:before:right-[calc(100%_+_10px)]";
</script>

<template>
  <p
    class="relative mx-0! mt-0! mb-[clamp(20px,2.6vw,50px)] inline-flex items-center font-sans leading-none font-bold tracking-normal uppercase"
    :class="[
      tone === 'dark'
        ? 'text-[clamp(18px,1.912vw,36.72px)]! text-flame!'
        : 'text-[clamp(14px,1.374vw,26.39px)]! text-carbon!',
      tone === 'light' ? line : '',
    ]"
  >
    <span :class="gradient && tone === 'dark' ? gradientText : ''">{{ text }}</span>
  </p>
</template>
