<script setup lang="ts">
import { brandLogoSource } from "~/utils/brand-logo";

const route = useRoute();
const logoSource = computed(() => brandLogoSource(route.query.utm_content));
</script>

<template>
  <NuxtLink to="/" class="inline-flex shrink-0 items-center gap-3 text-snow hover:text-snow hover:no-underline" aria-label="СПЕЦТЕХРЕСУРС — на главную">
    <img v-if="logoSource" :src="logoSource" alt="СПЕЦТЕХРЕСУРС" width="180" height="72" class="h-11! w-[72px]! min-[375px]:w-[112px]! object-contain sm:h-[72px]! sm:w-[180px]!">
    <template v-else>
      <SiteLogo class="size-11 shrink-0" />
      <span class="hidden leading-tight sm:block">
        <span class="block text-sm font-extrabold tracking-tight lg:text-base">СПЕЦ<span class="text-flame">ТЕХ</span>РЕСУРС</span>
        <span class="mt-1 block text-xs text-mist">аренда спецтехники</span>
      </span>
    </template>
  </NuxtLink>
</template>