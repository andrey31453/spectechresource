<script setup lang="ts">
/**
 * Плашка (`[badge:❄ ЗИМА]`). Листовой шорткод: короткий текст без тела.
 * Стили рассчитаны на размещение в баннере.
 */
defineProps<{ data: { label: string } }>();
</script>

<template>
  <span class="inline-flex max-w-full items-center rounded-full border border-flame/70 bg-flame/15 px-3 py-1 text-xs font-extrabold tracking-wide text-flame uppercase">{{ data.label }}</span>
</template>
