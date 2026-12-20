<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted } from "vue";
import type { HomeDto } from "~/types/catalog";
import { initLanding } from "~/utils/landing";
import { useAsyncData, useHead } from "nuxt/app";

definePageMeta({ layout: false });

const { data: site } = await useSite();
const headerTypes = await useCatalogNavigation();
const { data: home } = await useAsyncData<HomeDto>(
  "home-page",
  () => $fetch<HomeDto>("/api/home"),
  {
    default: () => ({
      categories: [], products: [], services: [], faq: [], about: null,
    }),
  },
);

const companyName = computed(() => site.value?.companyName ?? "ООО «СПЕЦТЕХРЕСУРС»");
const brandName = computed(() => companyName.value.replace(/^ООО\s+/, "").replace(/[«»]/g, ""));
const city = computed(() => site.value?.city ?? { slug: "moskva", name: "Москва", nameIn: "Москве" });
const categories = computed(() => home.value?.categories ?? []);
const services = computed(() => home.value?.services ?? []);
const faq = computed(() => home.value?.faq ?? []);
const aboutHref = computed(() => home.value?.about?.href ?? null);

usePageSeo({
  title: `Аренда спецтехники в ${city.value.nameIn} | ${brandName.value}`,
  description: `Аренда спецтехники в ${city.value.nameIn} и области: экскаваторы, автокраны, самосвалы, катки, сваебойные установки. Договор с юрлицами, подача от 4 часов.`,
  path: "/",
});

useHead({
  bodyAttrs: { class: "landing-page" },
  meta: [{ name: "theme-color", content: "#0b0f13", key: "theme-color" }],
  link: [{ rel: "stylesheet", href: "/landing/style.css", key: "landing-style", tagPriority: "low" }],
});

/** Keep the legacy landing stylesheet after Vite's injected styles in development. */
function moveStyleLast() {
  const link = document.head.querySelector<HTMLLinkElement>('link[data-hid="landing-style"]');
  if (!link || link === document.head.lastElementChild) return;
  document.head.append(link);
}

let disposeLanding: (() => void) | undefined;
onMounted(() => {
  void nextTick(moveStyleLast);
  disposeLanding = initLanding();
});
onBeforeUnmount(() => {
  disposeLanding?.();
  disposeLanding = undefined;
});
</script>
<template>
  <div>
    <SiteHeader v-if="site" :site="site" :categories="headerTypes" :services="services" :about-href="aboutHref" />
    <main id="main">
      <PageBanner scope="home">
        <HomeExperimentalLanding variant="dark" section="hero" embedded />
      </PageBanner>

      <HomeParkCatalog :categories="categories" />

      <HomeEditorialSections :products="home?.products ?? []" :services="services" />

      <FaqSection
        id="faq"
        :items="faq"
        title="Частые вопросы об аренде"
        kicker="Вопросы"
        lead="Собрали то, что чаще всего спрашивают до подписания договора: про смену, топливо, доставку, документы и замену техники."
        schema-key="home-faq"
      />

    </main>
    <SiteFooter v-if="site" :site="site" />
  </div>
</template>
