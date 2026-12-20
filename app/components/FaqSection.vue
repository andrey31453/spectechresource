<script setup lang="ts">
import type { FaqDto } from "~/types/catalog";

/**
 * Единый раздел FAQ для всех публичных страниц (главная, категории, услуги/страницы):
 * светлая полоса, кикер с жёлтой полосой, заголовок и прокручиваемый список
 * всегда раскрытых карточек. Стиль снят с главной (макет STR_site): фон `#F9FAFC`,
 * карточка `#EDEFF5` в рамке `#E3E4E8` с жёлтой полоской сверху, ответ 0.9rem/1.6.
 * Поведение и разметку проверяет `tests/home-content.test.ts`.
 */
const props = withDefaults(
  defineProps<{
    items: FaqDto[];
    title: string;
    kicker?: string;
    lead?: string;
    /** Прокручиваемая область с ограничением высоты (как на главной). */
    scroll?: boolean;
    withSchema?: boolean;
    /** Уникальный ключ JSON-LD, если на странице несколько FAQ-блоков. */
    schemaKey?: string;
    /** Фон полосы: белый по умолчанию; `canvas` — если перед FAQ стоит белая полоса. */
    tone?: "light" | "canvas";
  }>(),
  {
    kicker: "Вопросы",
    lead: undefined,
    scroll: true,
    withSchema: true,
    schemaKey: "faq",
    tone: "light",
  },
);

if (props.withSchema && props.items.length) {
  useJsonLd(props.schemaKey, {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: props.items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  });
}

const titleId = "faq-title";
const heading =
  "m-0! max-w-5xl text-[clamp(28px,3.06vw,58.66px)]! leading-[1.1]! font-medium! tracking-normal! normal-case! text-[#333333]! [overflow-wrap:anywhere]";
const scrollbox =
  "max-h-[min(60vh,600px)] overflow-y-auto pr-3 [scrollbar-gutter:stable] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#333333]";
</script>

<template>
  <section v-if="items.length" :class="tone === 'canvas' ? 'bg-canvas' : 'bg-white'">
    <div class="mx-auto w-full max-w-site px-5 py-14 md:px-8 md:py-[84px]">
      <SectionKicker :text="kicker" />
      <h2 :id="titleId" :class="heading">{{ title }}</h2>
      <p v-if="lead" class="mt-4 mb-0 max-w-4xl text-[clamp(1rem,1.4vw,1.115rem)] leading-relaxed text-[#4B535C]">
        {{ lead }}
      </p>
      <div
        class="mt-10 grid grid-cols-1 gap-4"
        :class="scroll ? scrollbox : ''"
        role="region"
        :aria-labelledby="titleId"
        tabindex="0"
        data-faq-scroll
      >
        <article
          v-for="item in items"
          :key="item.question"
          class="relative rounded-[8px] border border-[#E3E4E8] bg-[#EDEFF5] p-6 text-[#333333]"
        >
          <span aria-hidden="true" class="absolute -top-px left-[18px] h-0.5 w-[46px] bg-[linear-gradient(#ffe45c,#ffdc00)]" />
          <h3 class="m-0! text-[clamp(1.1rem,2vw,1.4rem)]! leading-[1.05]! font-bold! tracking-normal! normal-case! text-[#333333]! [overflow-wrap:anywhere]">{{ item.question }}</h3>
          <p class="m-0! mt-3 text-[0.9rem] leading-[1.6] text-[#333333]!">{{ item.answer }}</p>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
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
