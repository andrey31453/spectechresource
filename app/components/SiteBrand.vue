<script setup lang="ts">
import { brandLogoSource } from "~/utils/brand-logo";

const route = useRoute();
const logoSource = computed(() => brandLogoSource(route.query.utm_content));
</script>

<template>
  <NuxtLink to="/" class="inline-flex shrink-0 items-center gap-3 text-snow hover:text-snow hover:no-underline" aria-label="СПЕЦТЕХРЕСУРС — на главную">
    <img :src="logoSource" alt="СПЕЦТЕХРЕСУРС" width="180" height="72" class="h-11! w-[72px]! min-[375px]:w-[112px]! object-contain sm:h-[72px]! sm:w-[180px]!">
  </NuxtLink>
</template>