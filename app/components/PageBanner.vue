<script setup lang="ts">
import type { BannerScope } from "#shared/utils/banners";
import type { BannerSlide } from "~/types/banners";
const props = defineProps<{ scope: BannerScope; slug?: string }>();
const { data, error } = await useFetch<{ slides: BannerSlide[] }>("/api/banners", { query: computed(() => ({ scope: props.scope, slug: props.slug || "" })), key: `banners-${props.scope}-${props.slug || "home"}` });
if (error.value) console.error("Не удалось загрузить баннеры", error.value.statusCode);
</script>
<template>
  <BannerGallery v-if="data?.slides.length" :slides="data.slides" :home="scope === 'home'" />
  <slot v-else />
</template>