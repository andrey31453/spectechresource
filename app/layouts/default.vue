<script setup lang="ts">
import type { NavDto } from "~/types/catalog";

const { data: site } = await useSite();

const route = useRoute();

/** Страницы с полноэкранными полосами объявляют `definePageMeta({ fullBleed: true })`. */
const fullBleed = computed(() => route.meta.fullBleed === true);

const navCategories = await useCatalogNavigation();

const { data: navContent } = await useAsyncData<NavDto>(
  "site-nav", () => $fetch<NavDto>("/api/nav"), { deep: false },
);
const services = computed(() => navContent.value?.services ?? []);
const aboutHref = computed(() => navContent.value?.about?.href ?? null);

if (site.value) {
  const {
    public: { siteUrl },
  } = useRuntimeConfig();
  const base = String(siteUrl).replace(/\/+$/, "");

  useJsonLd("organization", {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: site.value.companyName,
    legalName: site.value.legalName ?? undefined,
    url: `${base}/`,
    telephone: site.value.phone,
    email: site.value.email ?? undefined,
    address: site.value.address
      ? {
          "@type": "PostalAddress",
          addressCountry: "RU",
          addressLocality: site.value.city.name,
          streetAddress: site.value.address,
        }
      : undefined,
  });
}
</script>

<template>
  <div class="flex min-h-screen flex-col bg-sand text-ink has-[[data-category-page]]:bg-[#F9FAFC] has-[[data-product-page]]:bg-white">
    <SiteHeader v-if="site" :site="site" :categories="navCategories" :services="services" :about-href="aboutHref" />

    <main v-if="fullBleed" class="flex-1">
      <slot />
    </main>

    <main v-else class="page-main flex-1">
      <div class="container">
        <slot />
      </div>
    </main>

    <SiteFooter v-if="site" :site="site" />
  </div>
</template>
