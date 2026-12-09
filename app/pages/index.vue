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
      categories: [], products: [], services: [], advantages: [], steps: [], stats: [], faq: [], about: null,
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

if (faq.value.length) {
  useJsonLd("home-faq", {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.value.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  });
}

/** Keep the legacy FAQ stylesheet after Vite's injected styles in development. */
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

      <section id="faq" class="band on-light">
        <div class="shell">
          <span class="kicker">Вопросы и ответы</span>
          <h2 id="faq-title" class="h2 mt-4">Частые вопросы об аренде</h2>
          <p class="lead mt-4 max-w-4xl">
            Собрали то, что чаще всего спрашивают до подписания договора: про
            смену, топливо, доставку, документы и замену техники.
          </p>
          <div class="mt-10 grid max-h-[min(60vh,600px)] grid-cols-1 gap-4 overflow-y-auto pr-3 [scrollbar-gutter:stable] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#333333]" role="region" aria-labelledby="faq-title" tabindex="0" data-faq-scroll>
            <article
              v-for="item in faq"
              :key="item.question"
              class="panel p-6 reveal"
            >
              <h3 class="h3">{{ item.question }}</h3>
              <p class="panel__meta mt-3">{{ item.answer }}</p>
            </article>
          </div>
        </div>
      </section>

    </main>
    <SiteFooter v-if="site" :site="site" />
  </div>
</template>
<style scoped>
#faq {
  --shell: var(--container-site);
  --color-ink: #333;
  --color-ink2: #4b535c;
  --color-steel: #4b535c;
  --color-ember-ink: #333;
  --color-sand: #f9fafc;
  --color-sand2: #edeff5;
  --color-line: #e3e4e8;
  --color-snow: #333;
  --color-mist: #4b535c;
  --color-flame: #ffdc00;
  --color-flame2: #ffe45c;
  --grad-flame: linear-gradient(#ffe45c, #ffdc00);
  color: #333;
  background: #f9fafc;
  background-image: none !important;
}
#faq::before,
#faq::after {
  display: none !important;
}
#faq :deep(.h2) {
  font-size: clamp(28px, 3.06vw, 58.66px);
  font-weight: 500;
  line-height: 1.1;
  letter-spacing: normal;
  text-transform: none;
}
#faq :deep(.h3) {
  color: #333;
  letter-spacing: normal;
  text-transform: none;
}
#faq :deep(.panel) {
  border-color: #e3e4e8;
  border-radius: 8px;
  background: #edeff5;
  color: #333;
  box-shadow: none;
}
#faq :deep(.panel__meta) {
  color: #333;
}
[data-faq-scroll] {
  scrollbar-color: #ffdc00 #e3e4e8;
  scrollbar-width: thin;
}
@supports selector(::-webkit-scrollbar) {
  [data-faq-scroll] {
    scrollbar-color: auto;
    scrollbar-width: auto;
  }
  [data-faq-scroll]::-webkit-scrollbar {
    width: 10px;
  }
  [data-faq-scroll]::-webkit-scrollbar-track {
    border-radius: 999px;
    background: #e3e4e8;
  }
  [data-faq-scroll]::-webkit-scrollbar-thumb {
    border: 2px solid #e3e4e8;
    border-radius: 999px;
    background: #ffdc00;
  }
  [data-faq-scroll]::-webkit-scrollbar-thumb:hover {
    background: #ffe45c;
  }
}
</style>
