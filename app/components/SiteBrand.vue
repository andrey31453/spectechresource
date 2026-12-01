<script setup lang="ts">
import { brandLogoSource } from "~/utils/brand-logo";

const route = useRoute();
/**
 * По умолчанию — встроенный вектор макета (`SiteLogoSvg`), который наследует цвет текста.
 * Явный маркер `?utm_content=logo-a|logo-b` включает растр/SVG-вариант как `<img>`.
 */
const logoSource = computed(() => brandLogoSource(route.query.utm_content));
</script>

<template>
  <NuxtLink to="/" class="inline-flex min-w-0 items-center text-inherit hover:no-underline" aria-label="СПЕЦТЕХРЕСУРС — на главную">
    <img
      v-if="logoSource"
      :src="logoSource"
      alt="СПЕЦТЕХРЕСУРС"
      width="180"
      height="72"
      class="h-11! w-auto! max-w-[112px]! object-contain sm:h-[72px]! sm:max-w-[180px]!"
    >
    <SiteLogoSvg v-else />
  </NuxtLink>
</template>
