<script setup lang="ts">
import logoRaw from "~/assets/brand/logo-str.svg?raw";

/**
 * Уникальный префикс на каждый экземпляр компонента. Логотип стоит и в шапке, и в подвале,
 * поэтому внутренние id (`glyph-0-*`) обязаны различаться: иначе `<use href="#glyph-0-0">`
 * во второй копии может разрешиться в узел первой. `useId` даёт одно и то же значение
 * на сервере и при гидратации, а лишние символы убираем, чтобы id был валидным.
 */
const prefix = `ls-${String(useId()).replace(/[^a-zA-Z0-9_-]/g, "")}`;

/**
 * Вектор встраивается в разметку как есть, поэтому наследует `color` контейнера:
 * корневой `<svg>` и группа `<g>` задают `fill="currentColor"` — в тёмной шапке
 * надпись белая (как в макете STR_site_2), в подвале светлая. `href` и `id`
 * глифов получают общий префикс.
 */
const svg = computed(() =>
  logoRaw
    .replace(/id="(glyph-[^"]+)"/g, (_match, id: string) => `id="${prefix}-${id}"`)
    .replace(/href="#(glyph-[^"]+)"/g, (_match, id: string) => `href="#${prefix}-${id}"`),
);
</script>

<template>
  <!-- v-html — собственный ассет, не пользовательский ввод. -->
  <span class="brand-logo" v-html="svg" />
</template>

<style scoped>
.brand-logo {
  display: inline-flex;
  min-width: 0;
}

/*
 * Полный знак из макета: техника и надпись, 226.764 × 143.402 px при ширине 1920.
 * В шапке макета STR_site_2 знак занимает 122.9 px высоты (7…130 px полосы 153 px),
 * то есть 6.4vw при 1920. `max-width: 100%` разрешает сжатие в узкой шапке, а
 * `preserveAspectRatio` (по умолчанию `xMidYMid meet`) при этом не искажает глифы.
 */
.brand-logo :deep(svg) {
  display: block;
  height: clamp(40px, 6.4vw, 122.9px);
  width: auto;
  max-width: 100%;
}
</style>
