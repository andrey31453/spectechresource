<script setup lang="ts">
/**
 * Кикер секции (`[kicker:Техника]`). Листовой шорткод: короткая подпись над заголовком
 * с жёлтой скошенной полосой, как у белых секций. Ставится отдельной строкой перед `## Заголовок`.
 */
defineProps<{ data: { label: string } }>();
</script>

<template>
  <SectionKicker :text="data.label" />
</template>
