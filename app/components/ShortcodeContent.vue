<script setup lang="ts">
import type { ContentPart } from "#shared/utils/shortcodes";

/**
 * Рендер частей контента: html-куски через `v-html`, шорткоды — ленивым `<component :is>`.
 * Обёртки у компонентов нет: их вёрстку задаёт сам компонент. `htmlClass` ограничивает ширину
 * текстовых кусков, `componentProps` передаёт контекст (например, баннер: `preview`, `sourceLabel`).
 */
const props = defineProps<{ parts: ContentPart[]; htmlClass?: string; componentProps?: Record<string, unknown> }>();

const extraProps = computed(() => props.componentProps ?? {});
</script>

<template>
  <template v-for="(part, index) in parts" :key="index">
    <div v-if="part.kind === 'html'" :class="htmlClass" v-html="part.html" />
    <component :is="resolveViewComponent(part.name)" v-else v-bind="extraProps" :data="part.data" />
  </template>
</template>
