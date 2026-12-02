<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted } from "vue";
import type { HomeDto } from "~/types/catalog";
import { initLanding } from "~/utils/landing";
import { telHref } from "~/utils/phone";
import { pluralRu } from "~/utils/plural";
import { formatPriceShort } from "~/utils/price";
import { homeQuickPicks } from "~/utils/home-quick-picks";
import { useAsyncData, useHead } from "nuxt/app";

/**
 * Главная — вёрстка макета `docs/sait-13` (1:1): разметка, стили и поведение перенесены
 * из `dist/index.html`. Содержимое заменено на данные сайта аренды спецтехники:
 * каталог, услуги, преимущества, шаги, цифры и FAQ приходят из `GET /api/home`,
 * контакты и реквизиты — из `GET /api/site` (тексты правятся в админке).
 *
 * Стили макета — файл `/landing/style.css` (сборка референса без изменений). Он
 * подключается ссылкой из `public/`, а не импортом: импорт попадал в общий чанк
 * страниц, и `body` макета (тёмный фон, `color-scheme: dark`) применялся на всех
 * маршрутах. Порядок решает `moveStyleLast`: правила макета должны идти последними.
 * Правила каркаса, пересекающиеся с макетом (body, a, img, .lead, .grid), лежат
 * в `main.css` внутри слоёв и с меткой `landing-page` на <body>.
 */
definePageMeta({ layout: false });


const { data: site } = await useSite();
const headerTypes = await useCatalogNavigation();
const { data: home } = await useAsyncData<HomeDto>(
  "home-page",
  () => $fetch<HomeDto>("/api/home"),
  {
    default: () => ({
      categories: [],
      products: [],
      services: [],
      advantages: [],
      steps: [],
      stats: [],
      faq: [],
    }),
  },
);

const companyName = computed(
  () => site.value?.companyName ?? "ООО «СПЕЦТЕХРЕСУРС»",
);
/** Бренд без организационной формы — для подписи в шапке и подвале. */
const brandName = computed(() =>
  companyName.value.replace(/^ООО\s+/, "").replace(/[«»]/g, ""),
);
const city = computed(
  () =>
    site.value?.city ?? { slug: "moskva", name: "Москва", nameIn: "Москве" },
);
const phone = computed(() => site.value?.phone ?? "+7 (495) 000-00-00");
const phoneLink = computed(() => telHref(phone.value));

const categories = computed(() => home.value?.categories ?? []);
const services = computed(() => home.value?.services ?? []);
const steps = computed(() => home.value?.steps ?? []);
const stats = computed(() => home.value?.stats ?? []);
const faq = computed(() => home.value?.faq ?? []);
const aboutHref = computed(() => home.value?.about?.href ?? null);

/**
 * Демонстрационные фотографии техники — заменяются снимками из карточек каталога,
 * когда появятся собственные фото парка (вопрос Q-08 в `docs/specs/front.md`).
 */
const PHOTOS = {
  park: "/landing/images/tech/park.webp",
  delivery: "/landing/images/tech/podacha.webp",
  crew: "/landing/images/tech/mashinist.webp",
  documents: "/landing/images/tech/dokumenty.webp",
  service: "/landing/images/tech/remont.webp",
  site: "/landing/images/tech/na-obekte.webp",
} as const;

/** Иконки шагов заявки: поиск, расчёт, согласование, погрузка, доставка, сервис. */
const stepIcons: string[] = [
  "M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.4 15.4 21 21",
  "M4.5 3h15v18h-15zM8 7.5h8M8 12h8M8 16.5h4",
  "M4.5 12.5 9.5 17.5 20 6.5",
  "M3.5 8h9.5v8H3.5zM13 11h4l3 3v2h-7z",
  "M3 16.5V12h3.5V8.5h6V12H18l3 2.5v2",
  "M15.4 3.6a4.6 4.6 0 0 0 5.1 6.9l-8.1 8.1a2.6 2.6 0 1 1-3.6-3.6l8-8.1a4.6 4.6 0 0 0-1.4-3.3z",
];

/** Шаги заказа из админки + номер и иконка по порядку. */
const stepCards = computed(() =>
  steps.value.map((step, index) => ({
    title: step.title,
    text: step.text,
    number: String(index + 1).padStart(2, "0"),
    icon: stepIcons[index] ?? stepIcons[0] ?? "",
  })),
);

/** Заголовок блока шагов: число берётся из админки, чтобы «шесть» не разошлось с данными. */
const stepsLabel = computed(() => {
  const count = steps.value.length;

  return count > 0
    ? `${count} ${pluralRu(count, ["шаг", "шага", "шагов"])}`
    : "Порядок заказа";
});


/** Concrete published machines, one per category, with links to product pages. */
const heroQuickPicks = computed(() => homeQuickPicks(home.value?.products ?? []).map(product => ({
  id: product.id,
  name: `${product.brand} ${product.model}`,
  price: formatPriceShort(product.pricePerShift ?? product.pricePerHour, product.pricePerShift !== null ? "SHIFT" : "HOUR"),
  href: product.href,
})));

interface LeaseTab {
  id: string;
  label: string;
  title: string;
  text: string;
  photo: string;
  specs: Array<{ label: string; value: string }>;
}

/** Условия смены и ГСМ; доставка собрана в отдельном разделе. */
const leaseTabs: LeaseTab[] = [
  {
    id: "smena",
    label: "Смена и заказ",
    title: "Смена и минимальный заказ",
    text: "Смена считается по факту работы машины на объекте. Время подачи и переездов внутри площадки оговариваем отдельно, чтобы в счёте не появлялось неожиданных строк.",
    photo: PHOTOS.park,
    specs: [
      { label: "Продолжительность смены", value: "8 часов" },
      { label: "Минимальный заказ", value: "4 часа" },
      { label: "Переработка сверх смены", value: "по часовому тарифу" },
      { label: "Ночная смена", value: "по согласованию" },
      { label: "Выходные и праздники", value: "по тарифу" },
    ],
  },
  {
    id: "gsm",
    label: "ГСМ и ответственность",
    title: "Топливо, обслуживание и ответственность",
    text: "Технику передаём в рабочем состоянии и обслуживаем между сменами. Условия по топливу и простою фиксируем в договоре до начала работ, чтобы споров при закрытии не было.",
    photo: PHOTOS.service,
    specs: [
      {
        label: "Топливо (ГСМ)",
        value: "за счёт заказчика, если не согласовано иное",
      },
      { label: "Обслуживание и ремонт", value: "за счёт исполнителя" },
      { label: "Ответственность перед третьими лицами", value: "по договору" },
    ],
  },
];

interface DocTab {
  id: string;
  label: string;
  title: string;
  note: string;
  cards: Array<{ code: string; name: string; text: string }>;
}

/** Договор и закрывающие; тендеры вынесены в компактную карточку. */
const docTabs: DocTab[] = [
  {
    id: "dogovor",
    label: "Договор и оплата",
    title: "Договор и оплата",
    note: "Работаем с НДС и без НДС: схему оплаты и состав закрывающих документов согласуем до подачи техники.",
    cards: [
      {
        code: "Договор",
        name: "Договор аренды техники с экипажем",
        text: "Предмет, конкретная машина, смена, ответственность сторон, порядок оплаты, замены техники и расторжения.",
      },
      {
        code: "Счёт",
        name: "Счёт и порядок оплаты",
        text: "Предоплата или постоплата по договору, безналичный расчёт, работа с НДС и без НДС.",
      },
      {
        code: "Спецификация",
        name: "Спецификация и график подачи",
        text: "Перечень машин, количество смен и адреса подачи — приложением к договору на весь срок аренды.",
      },
    ],
  },
  {
    id: "zakryvayushchie",
    label: "Закрывающие документы",
    title: "Закрывающие документы",
    note: "Комплект готовим по каждой смене или за период — как удобно вашей бухгалтерии.",
    cards: [
      {
        code: "УПД",
        name: "Универсальный передаточный документ",
        text: "Закрывает смену и одновременно служит счётом-фактурой при работе с НДС.",
      },
      {
        code: "Акт",
        name: "Акт выполненных работ",
        text: "Фиксирует отработанные часы и смены по путевым листам, подписывается на объекте.",
      },
      {
        code: "Путевой лист",
        name: "Путевые листы машинистов",
        text: "Подтверждают время работы на объекте и служат основанием для расчёта переработки.",
      },
      {
        code: "Счёт-фактура",
        name: "Счёт-фактура",
        text: "Выставляем при работе с НДС вместе с УПД — в сроки, установленные договором.",
      },
    ],
  },
];


usePageSeo({
  title: `Аренда спецтехники в ${city.value.nameIn} | ${brandName.value}`,
  description: `Аренда спецтехники в ${city.value.nameIn} и области: экскаваторы, автокраны, самосвалы, катки, сваебойные установки. Договор с юрлицами, подача от 4 часов.`,
  path: "/",
});

/** Только декор главной; шрифт и цветовые токены общие для сайта. */
useHead({
  // Метка на <body> отключает правила каркаса, которые пересекаются с макетом:
  // переносы в заголовках (`tailwind.css`) и классы `.lead`/`.grid` (`main.css`).
  bodyAttrs: {
    class: "landing-page",
  },
  // Тёмная строка браузера на мобильном — как у макета (`--color-night` = фон body).
  meta: [{ name: "theme-color", content: "#0b0f13", key: "theme-color" }],
  link: [
    {
      rel: "stylesheet",
      href: "/landing/style.css",
      key: "landing-style",
      tagPriority: "low",
    },
  ],
});

/** FAQPage для поиска: те же вопросы, что видны в блоке «Частые вопросы» (SEO-03). */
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

/**
 * Ставит стили макета последними в `<head>`.
 *
 * В собранном приложении ссылка и так идёт после CSS сайта, а в dev-режиме Vite
 * вставляет `tailwind.css` и `main.css` тегами `<style>` уже после неё — и тогда
 * `body` и токены каркаса перебивают макет. Перемещение ссылки — та же таблица
 * стилей из кеша, без повторной загрузки; первый кадр рисуется по ней же.
 */
function moveStyleLast() {
  const link = document.head.querySelector<HTMLLinkElement>(
    'link[data-hid="landing-style"]',
  );
  if (!link || link === document.head.lastElementChild) return;
  document.head.append(link);
}

/** Модули макета: появление блоков, меню, табы, маска, заявка, шкала разделов. */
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

      <div class="bg-white">
      <section id="podbor" data-palette="graphite" class="band feat-band">
        <div class="shell">
          <h2 class="sr-only">Быстрый подбор: частые заказы с ценой</h2>
          <span class="kicker">Быстрый подбор: частые заказы с ценой</span>
          <ul class="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
            <li v-for="pick in heroQuickPicks" :key="pick.id" class="flex">
              <a
                class="chip w-full flex-col items-start gap-1.5 py-3 transition hover:bg-white/5"
                :href="pick.href"
              >
                <span class="leading-snug">{{ pick.name }}</span>
                <b class="text-sm text-snow">{{ pick.price }}</b>
              </a>
            </li>
          </ul>
        </div>
      </section>

      </div>
      <section id="smena" class="band on-light">
        <div class="shell">
          <span class="kicker">Условия аренды</span>
          <h2 class="h2 mt-4">Смена и топливо — условия аренды</h2>
          <p class="lead mt-4 max-w-4xl">
            Смена — 8 часов, минимум 4 оплачиваемых часа, переработка — по
            часовому тарифу. ГСМ по умолчанию за счёт заказчика, обслуживание и
            ремонт — наши. Подробности расчёта — по вкладкам.
          </p>
          <div class="tabs mt-10" data-tabs>
            <div
              class="tabs__list"
              role="tablist"
              aria-label="Условия аренды техники"
            >
              <button
                v-for="tab in leaseTabs"
                :id="`mat-tab-${tab.id}`"
                :key="tab.id"
                type="button"
                class="tabs__tab"
                role="tab"
                :aria-controls="`mat-panel-${tab.id}`"
              >
                {{ tab.label }}
              </button>
            </div>
            <div class="tabs__panels">
              <section
                v-for="tab in leaseTabs"
                :id="`mat-panel-${tab.id}`"
                :key="tab.id"
                class="tabs__panel"
                role="tabpanel"
                :aria-labelledby="`mat-tab-${tab.id}`"
              >
                <div class="matpanel">
                  <figure class="media matpanel__media">
                    <img
                      class="media__img"
                      :src="tab.photo"
                      :alt="tab.title"
                      width="1200"
                      height="800"
                      loading="lazy"
                      decoding="async"
                    >
                    <figcaption class="media__credit">
                      Фото из архива компании
                    </figcaption>
                  </figure>
                  <div class="matpanel__body">
                    <h3 class="matpanel__title">
                      <svg
                        class="h-5 w-5 text-flame"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="1.6"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        aria-hidden="true"
                        focusable="false"
                      >
                        <path
                          d="M14 3H7a1.5 1.5 0 0 0-1.5 1.5v15A1.5 1.5 0 0 0 7 21h10a1.5 1.5 0 0 0 1.5-1.5V7.5z"
                        />
                        <path d="M14 3v4.5h4.5" />
                        <path d="M9 12.5h6M9 16h4" /></svg
                      ><span>{{ tab.title }}</span>
                    </h3>
                    <p class="matpanel__text">{{ tab.text }}</p>
                    <dl class="spec">
                      <div
                        v-for="spec in tab.specs"
                        :key="spec.label"
                        class="spec__row"
                      >
                        <dt>{{ spec.label }}</dt>
                        <dd>{{ spec.value }}</dd>
                      </div>
                    </dl>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>
      </section>

      <div class="bg-white">
      <section id="uslugi" data-palette="oil" class="scroll-mt-24 py-12 md:py-16" aria-labelledby="directions-title">
        <div class="shell">
          <div class="mb-8 grid! gap-5 md:grid-cols-2">
            <div>
              <p class="mb-3 text-xs font-bold tracking-[0.14em] text-[#ffdc00] uppercase">Направления работ</p>
              <h2 id="directions-title" class="m-0 text-[clamp(1.8rem,3.5vw,3rem)] leading-[1.12] font-extrabold tracking-[-0.035em] text-white">Сначала задача.<br>Затем нужная машина.</h2>
            </div>
            <p class="m-0 max-w-lg self-end text-sm leading-relaxed text-[#c7c7c7]">Выберите направление работ: от разработки грунта до перевозки техники. На странице услуги — задачи и подходящие машины.</p>
          </div>
          <div v-if="services.length" class="grid! gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <a v-for="(service, index) in services" :key="service.slug" :href="service.href" class="group flex min-w-0 flex-col rounded-lg bg-[#141414] p-6 text-white! no-underline! transition-colors hover:bg-[#242424] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffe45c] motion-reduce:transition-none!" data-direction-card>
              <span class="flex items-center justify-between text-xs font-bold text-[#ffdc00]">{{ String(index + 1).padStart(2, '0') }}<SiteIcon name="arrow" class="h-5 w-5" /></span>
              <h3 class="mt-7 mb-3 text-xl font-bold text-white">{{ service.title }}</h3>
              <p v-if="service.description" class="mt-0 mb-0 text-sm leading-relaxed text-[#d0d0d0]">{{ service.description }}</p>
            </a>
          </div>
          <p v-else class="text-sm leading-relaxed text-[#d0d0d0]">Индивидуальный подбор для строительных, дорожных и коммунальных работ. <a href="#zayavka" class="inline-flex min-h-11 items-center font-semibold text-[#ffdc00]! hover:text-white!">Расскажите о своей задаче →</a></p>
        </div>
      </section>

      </div>
      <section id="dokumenty" class="band on-light">
        <div class="bg-scheme" aria-hidden="true">
          <svg
            class="bg-scheme__svg"
            viewBox="0 0 560 560"
            fill="none"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
            focusable="false"
          >
            <g class="bg-scheme__ring">
              <circle cx="280" cy="280" r="254" />
              <circle cx="280" cy="280" r="198" />
              <circle cx="280" cy="280" r="142" />
            </g>
            <path
              class="bg-scheme__contour"
              d="M128 300 C 128 150, 432 150, 432 300"
            />
            <path class="bg-scheme__contour" d="M280 300 V156" />
            <path class="bg-scheme__contour" d="M156 232 H404" />
            <path class="bg-scheme__contour" d="M192 300 V190" />
            <path class="bg-scheme__contour" d="M368 300 V190" />
            <rect
              class="bg-scheme__object"
              x="152"
              y="300"
              width="256"
              height="208"
              rx="8"
            />
            <path
              class="bg-scheme__object"
              d="M152 348 H408M152 396 H408M152 444 H408"
            />
            <path class="bg-scheme__object" d="M216 300 V508M344 300 V508" />
            <path
              class="bg-scheme__path"
              d="M452 118 C 430 160, 360 180, 300 178"
            />
            <circle class="bg-scheme__dot" cx="452" cy="118" r="7" />
            <circle class="bg-scheme__dot" cx="280" cy="300" r="6" />
          </svg>
        </div>
        <div class="bg-ticks" aria-hidden="true">
          <span class="deco__ticks deco__ticks--a"
            ><i class="deco__tick" /><i class="deco__tick" /><i
              class="deco__tick" /><i class="deco__tick" /><i
              class="deco__tick"
          /></span>
          <span class="deco__ticks deco__ticks--b"
            ><i class="deco__tick" /><i class="deco__tick" /><i
              class="deco__tick" /><i class="deco__tick" /><i
              class="deco__tick"
          /></span>
          <span class="deco__ticks deco__ticks--c"
            ><i class="deco__tick" /><i class="deco__tick" /><i
              class="deco__tick" /><i class="deco__tick" /><i
              class="deco__tick" /><i class="deco__tick" /><i
              class="deco__tick" /><i class="deco__tick"
          /></span>
          <span class="deco__ticks deco__ticks--d"
            ><i class="deco__tick" /><i class="deco__tick" /><i
              class="deco__tick" /><i class="deco__tick"
          /></span>
        </div>
        <div class="shell">
          <span class="kicker">Документы</span>
          <h2 class="h2 mt-4">
            Договор и закрывающие документы
          </h2>
          <p class="lead mt-4 max-w-4xl">
            Комплект документов зависит от формы оплаты и требований вашей
            бухгалтерии. Ниже — что входит в каждый пакет;
            состав и сроки согласуем до подачи техники.
          </p>
          <p class="note note--comment mt-6">
            Работаем с НДС и без НДС. Электронный документооборот — по
            согласованию: Диадок, СБИС или сканы с подписью.
          </p>
          <div class="tabs mt-8" data-tabs>
            <div
              class="tabs__list"
              role="tablist"
              aria-label="Документы для заказчика"
            >
              <button
                v-for="tab in docTabs"
                :id="`normativy-tab-${tab.id}`"
                :key="tab.id"
                type="button"
                class="tabs__tab"
                role="tab"
                :aria-controls="`normativy-panel-${tab.id}`"
              >
                {{ tab.label
                }}<span class="tabs__count">{{ tab.cards.length }}</span>
              </button>
            </div>
            <div class="tabs__panels">
              <section
                v-for="tab in docTabs"
                :id="`normativy-panel-${tab.id}`"
                :key="tab.id"
                class="tabs__panel"
                role="tabpanel"
                :aria-labelledby="`normativy-tab-${tab.id}`"
              >
                <div class="docpanel__head">
                  <h3 class="docpanel__title">{{ tab.title }}</h3>
                  <span class="docpanel__count">{{ tab.cards.length }}</span>
                </div>
                <p class="docpanel__note">{{ tab.note }}</p>
                <div class="docgrid">
                  <article
                    v-for="card in tab.cards"
                    :key="card.code"
                    class="panel doc-card p-6 reveal"
                  >
                    <span class="doc-card__code">{{ card.code }}</span>
                    <h4 class="doc-card__name">{{ card.name }}</h4>
                    <p class="panel__meta mt-3">{{ card.text }}</p>
                  </article>
                </div>
              </section>
            </div>
          </div>
          <aside id="tendery" aria-labelledby="tender-title" class="mt-10 grid gap-6 rounded-lg p-6 sm:p-9 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div>
              <SiteIcon name="docs" class="mb-4 h-9 w-9 text-[#7a6200]" />
              <h3 id="tender-title" class="m-0 text-2xl font-extrabold leading-tight tracking-tight text-[#20272d]">Участвуем в тендерах и закупках</h3>
              <p class="mt-4 mb-0 max-w-2xl text-sm leading-relaxed text-[#4e555b]">44-ФЗ, 223-ФЗ и коммерческие закупки. Подготовим предложение по форме заказчика, сведения о технике и подтверждение опыта под требования вашей закупки.</p>
            </div>
            <div class="rounded-xl border border-[#dfe4ea] bg-white p-6">
              <p class="m-0 text-base font-bold text-[#20272d]">Обсудим вашу закупку</p>
              <p class="mt-3 mb-5 text-sm leading-relaxed text-[#4e555b]">Укажите номер закупки и срок подачи в комментарии к заявке.</p>
              <a href="#zayavka" data-tender-cta class="inline-flex min-h-12 w-full items-center justify-center rounded-lg border border-transparent bg-[#ffdc00] px-5 py-3 text-sm font-bold text-[#171b1f]! no-underline! transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7a6200] motion-reduce:transition-none">Обсудить тендер</a>
            </div>
          </aside>
        </div>
      </section>


      <div class="bg-white">
      <section id="garantii" data-palette="graphite" class="band grid-bg">
        <div class="shell">
          <span class="kicker">Гарантии и сопровождение</span>
          <h2 class="h2 mt-4">Что получает заказчик вместе с машиной</h2>
          <div class="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <article class="panel p-6 reveal">
              <svg
                class="h-7 w-7 text-flame"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.6"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
                focusable="false"
              >
                <path
                  d="M14 3H7a1.5 1.5 0 0 0-1.5 1.5v15A1.5 1.5 0 0 0 7 21h10a1.5 1.5 0 0 0 1.5-1.5V7.5z"
                />
                <path d="M14 3v4.5h4.5" />
                <path d="M9 12.5h6M9 16h4" />
              </svg>
              <h3 class="h3 mt-5">Смета до подачи техники</h3>
              <p class="panel__meta mt-3">
                Стоимость смены, доставки и дополнительного оборудования
                фиксируется в смете и договоре. Изменения — только по
                согласованию, с письменным подтверждением.
              </p>
            </article>
            <article class="panel p-6 reveal">
              <svg
                class="h-7 w-7 text-flame"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.6"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
                focusable="false"
              >
                <path
                  d="M12 3 4.5 6v6c0 4.2 3.2 7.6 7.5 9 4.3-1.4 7.5-4.8 7.5-9V6z"
                />
                <path d="m9 12.2 2.2 2.3 4.3-4.5" />
              </svg>
              <h3 class="h3 mt-5">Замена машины при поломке</h3>
              <p class="panel__meta mt-3">
                Если техника встала не по вине заказчика, простой не
                оплачивается, а на объект выходит резервная единица того же
                класса в сроки, указанные в договоре.
              </p>
            </article>
            <article class="panel p-6 reveal">
              <svg
                class="h-7 w-7 text-flame"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.6"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
                focusable="false"
              >
                <circle cx="12" cy="8" r="3.6" />
                <path d="M5 20.5c0-3.6 3.1-5.6 7-5.6s7 2 7 5.6" />
              </svg>
              <h3 class="h3 mt-5">Машинисты в штате</h3>
              <p class="panel__meta mt-3">
                Экипаж с удостоверениями и допусками, с опытом на действующих
                объектах. Инструктаж по технике безопасности на площадке
                проходит до начала работ.
              </p>
            </article>
          </div>
        </div>
      </section>

      </div>
      <section id="formaty" class="band on-light bg-white! bg-none!">
        <div class="shell">
          <span class="kicker">Два формата работы</span>
          <h2 class="h2 mt-4">Одна машина на смену или парк на весь объект</h2>
          <p class="lead mt-4 max-w-4xl">
            Выберите отдельную машину или согласуйте состав техники
            под последовательные этапы работ.
          </p>
          <div class="mt-10 grid gap-4 md:grid-cols-2">
            <article class="linecard reveal">
              <figure class="media linecard__media">
                <img
                  class="media__img"
                  :src="PHOTOS.park"
                  alt="Экскаватор и самосвал на площадке объекта"
                  width="1600"
                  height="1200"
                  loading="lazy"
                  decoding="async"
                >
                <figcaption class="media__credit">
                  Фото из архива компании
                </figcaption>
              </figure>
              <div class="linecard__body">
                <svg
                  class="h-8 w-8 text-flame"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.6"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                  focusable="false"
                >
                  <rect x="3" y="3.5" width="18" height="17" rx="1" />
                  <path d="M3 9h18M3 14.5h18M9 3.5v17M15 3.5v17" />
                </svg>
                <h3 class="h3 mt-5">Аренда техники со сменным экипажем</h3>
                <p class="panel__meta mt-3">
                  Экскаваторы, автокраны, самосвалы, катки, погрузчики и
                  сваебойные установки с машинистом на смену, неделю или месяц.
                </p>
                <ul class="tick mt-7">
                  <li>Одна машина под конкретный этап работ</li>
                  <li>Сменное оборудование под вашу задачу</li>
                  <li>Аренда на смену, неделю или месяц</li>
                </ul>
                <div class="mt-7">
                  <a class="btn btn--ghost" href="/catalog"
                    >Весь каталог техники<svg
                      class="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.6"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      aria-hidden="true"
                      focusable="false"
                    >
                      <path d="M4 12h15M13.5 6.5 19 12l-5.5 5.5" /></svg
                  ></a>
                </div>
              </div>
            </article>
            <article class="linecard reveal">
              <figure class="media linecard__media">
                <img
                  class="media__img"
                  :src="PHOTOS.crew"
                  alt="Бригада на объекте рядом с землеройной техникой"
                  width="1600"
                  height="1067"
                  loading="lazy"
                  decoding="async"
                >
                <figcaption class="media__credit">
                  Фото из архива компании
                </figcaption>
              </figure>
              <div class="linecard__body">
                <svg
                  class="h-8 w-8 text-flame"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.6"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path
                    d="M12 3 4.5 6v6c0 4.2 3.2 7.6 7.5 9 4.3-1.4 7.5-4.8 7.5-9V6z"
                  />
                  <path d="m9 12.2 2.2 2.3 4.3-4.5" />
                </svg>
                <h3 class="h3 mt-5">Комплексная механизация объекта</h3>
                <p class="panel__meta mt-3">
                  Несколько машин в одном договоре: земляные работы, погрузка и
                  вывоз, планировка, монтажные подъёмы и свайные работы по
                  графику стройки.
                </p>
                <ul class="tick mt-7">
                  <li>Один договор и один диспетчер на весь парк</li>
                  <li>График выхода машин под этапы работ</li>
                  <li>Координация подачи нескольких классов техники</li>
                </ul>
                <div class="mt-7">
                  <a class="btn btn--ghost" href="#uslugi"
                    >Все услуги<svg
                      class="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.6"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      aria-hidden="true"
                      focusable="false"
                    >
                      <path d="M4 12h15M13.5 6.5 19 12l-5.5 5.5" /></svg
                  ></a>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      <div class="bg-white">
      <section id="poryadok" data-palette="graphite" class="band process-band">
        <div class="shell">
          <div class="process">
            <div class="process__aside">
              <span class="kicker">Как заказать</span>
              <h2 class="h2 mt-4">
                {{ stepsLabel }}: от заявки до выхода машины на объект
              </h2>
              <p class="lead mt-4 max-w-4xl">
                Заявку ведёт один диспетчер. Даты и время каждого этапа
                согласуем при оформлении заказа.
              </p>
            </div>
            <ol class="process__grid">
              <li
                v-for="card in stepCards"
                :key="card.number"
                class="stepcard reveal"
              >
                <div class="stepcard__head">
                  <span class="stepcard__num">{{ card.number }}</span>
                  <svg
                    class="stepcard__icon"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.6"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true"
                    focusable="false"
                  >
                    <path :d="card.icon" />
                  </svg>
                </div>
                <h3 class="stepcard__title">{{ card.title }}</h3>
                <p class="stepcard__text">{{ card.text }}</p>
              </li>
            </ol>
          </div>
        </div>
      </section>

      </div>
      <section id="pokazateli" class="band on-light">
        <div class="shell">
          <span class="kicker">Показатели</span>
          <h2 class="h2 mt-4">Ключевые цифры</h2>
          <div class="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <div v-for="item in stats" :key="item.label" class="stat reveal">
              <div class="stat__value">
                {{ item.unit ? `${item.value}\u00a0${item.unit}` : item.value }}
              </div>
              <p class="stat__label">{{ item.label }}</p>
            </div>
          </div>
        </div>
      </section>

      <div class="bg-white">
      <section id="cta" data-palette="oil" class="cta-band band">
        <div class="shell cta-band__inner">
          <div class="grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:items-end">
            <div>
              <span class="kicker">Расчёт по объекту</span>
              <h2 class="h2 mt-4">
                Опишите работы — подберём машину и посчитаем смету
              </h2>
              <p class="mt-4 max-w-2xl">
                Достаточно вида работ, объёма, адреса объекта и сроков.
                Диспетчер предложит класс машины и сменное оборудование,
                посчитает смену с доставкой и подскажет, что нужно для допуска
                на площадку.
              </p>
            </div>
            <div class="lg:text-right">
              <div class="flex flex-wrap gap-3 lg:justify-end">
                <a class="btn btn--ink" href="#zayavka"
                  ><svg
                    class="h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.6"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true"
                    focusable="false"
                  >
                    <path
                      d="M6.4 3.5h3l1.5 4-2 1.4a11.2 11.2 0 0 0 5.6 5.6l1.4-2 4 1.5v3a2 2 0 0 1-2.2 2A16.6 16.6 0 0 1 4.5 5.7 2 2 0 0 1 6.4 3.5z"
                    /></svg
                  >Оставить заявку</a
                >
                <a class="btn btn--ink btn--phone" :href="phoneLink">{{ phone }}</a>
              </div>
            </div>
          </div>

        </div>
      </section>

      </div>
      <section id="geografiya" class="band on-light">
        <div class="shell">
          <span class="kicker">Доставка и допуск</span>
          <h2 class="h2 mt-4">Доставка в Москву и область: что подготовить</h2>
          <p class="lead mt-4 max-w-4xl">Гусеничную и тяжёлую технику доставляем тралом, колёсную — своим ходом. Стоимость считаем по адресу объекта; выезд за пределы области согласуем отдельно.</p>
          <ul class="tick mt-7">
            <li>Сообщите адрес, дату и удобное время подачи.</li>
            <li>Проверьте ширину въезда, покрытие и место для разгрузки или стоянки.</li>
            <li>Подготовьте пропуска; для работ в охранных зонах — необходимый наряд-допуск.</li>
            <li>Назначьте ответственного за приём машины и инструктаж на площадке.</li>
          </ul>
        </div>
      </section>

      <div class="bg-white">
      <section id="partnerstvo" data-palette="oil" class="band" aria-labelledby="partnerstvo-title">
        <div class="shell relative z-10">
          <span class="kicker">Партнёрство</span>
          <h2 id="partnerstvo-title" class="mt-5 w-full text-[clamp(1.25rem,2.6vw,2rem)] leading-[1.15] font-extrabold text-snow uppercase">
            Ваша прибыль, ваша репутация и наша ответственность!
          </h2>
          <p class="mt-5 max-w-2xl text-[clamp(1rem,1.6vw,1.25rem)] leading-tight font-semibold tracking-[0.04em] text-flame uppercase">
            Готовы стать Вашим ответственным Партнером.
          </p>
        </div>
      </section>
      </div>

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
#dokumenty {
  overflow: visible;
  z-index: 2;
}
#dokumenty :deep(.bg-scheme) {
  z-index: 2;
  overflow: visible;
  pointer-events: none;
}
#dokumenty :deep(.bg-scheme__svg) {
  right: 0;
}
#dokumenty > .shell {
  position: relative;
  z-index: 3;
}
@media (max-width: 767px) {
  #dokumenty :deep(.bg-scheme) {
    overflow: hidden;
  }
}
main > .bg-white {
  background: #f9fafc;
}
#poryadok :deep(.stepcard),
#poryadok :deep(.stepcard:hover) {
  position: relative;
  background: #343832;
  border: 1px solid #777b70;
  border-radius: var(--radius-card);
  box-shadow: none;
  transform: none;
  transition: background-color .2s;
}
#poryadok :deep(.stepcard::before) {
  content: "";
  position: absolute;
  top: -1px;
  left: 18px;
  width: 46px;
  height: 2px;
  background: var(--grad-flame);
}
#smena :deep(#mat-panel-smena),
#smena :deep(.matpanel),
#pokazateli :deep(.stat) {
  border: 0;
}
:is(#uslugi, #podbor, #poryadok, #garantii, #cta, #partnerstvo) {
  border-radius: 32px;
  overflow: hidden;
}
@media (min-width: 768px) {
  :is(#uslugi, #podbor, #poryadok, #garantii, #cta, #partnerstvo) {
    border-radius: 80px;
  }
}
#partnerstvo::before {
  content: "";
  position: absolute;
  top: 33.3333%;
  right: 0;
  height: 33.3333%;
  aspect-ratio: 1;
  background-image: url("/landing/images/tech/hands.webp");
  background-position: center;
  background-repeat: no-repeat;
  background-size: contain;
  transform: translateX(-133.3333%);
  pointer-events: none;
}
#partnerstvo::after {
  content: "";
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(90deg, rgb(96 119 128 / 30%) 1px, transparent 1px),
    linear-gradient(rgb(96 119 128 / 30%) 1px, transparent 1px);
  background-size: 56px 56px;
  pointer-events: none;
}
#partnerstvo :deep(.kicker:before) {
  background: #ffffff;
}
#faq {
  background-image: none !important;
}
#faq::before {
  display: none;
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
#smena :deep(.matpanel) {
  background: #edeff5;
  border: 0;
  border-radius: 8px;
  color: #333;
}
#smena :deep(.matpanel__body) {
  background: transparent;
}
#smena :deep(.table-scroll) {
  background: #f9fafc;
  border-color: #e3e4e8;
}
#formaty :deep(.linecard .btn) {
  background: #343b42;
  border-color: #343b42;
  color: #fff;
}
#formaty :deep(.linecard .btn:hover) {
  background: #293d46;
  color: #fff;
}
/* Documents retain their original decoration; the footer is outside main. */
main > .on-light:not(#dokumenty)::before,
main > .on-light:not(#dokumenty)::after,
main > .on-light:not(#dokumenty) :deep(.deco),
main > .on-light:not(#dokumenty) :deep(.bg-ticks) {
  display: none !important;
}
main section:not(#dokumenty) :deep(.deco__dot),
main section:not(#dokumenty) :deep(.deco__ring-dot) {
  display: none !important;
}
main > .on-light {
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
  --color-flame2: #ffdc00;
  --grad-flame: linear-gradient(#ffdc00, #ffdc00);
  color: #333;
  background: #f9fafc;
}
main > .on-light :deep(.h2) {
  font-size: clamp(28px, 3.06vw, 58.66px);
  font-weight: 500;
  line-height: 1.1;
  letter-spacing: normal;
  text-transform: none;
}
main > .on-light :deep(:is(.h3, .matpanel__title, .docpanel__title, .doc-card__name)) {
  color: #333;
  letter-spacing: normal;
  text-transform: none;
}
main > .on-light :deep(:is(.panel, .linecard, .stat, .tabs__panel)) {
  border-color: #e3e4e8;
  border-radius: 8px;
  background: #edeff5;
  color: #333;
  box-shadow: none;
}
main > .on-light :deep(:is(.linecard__body, .matpanel__body, .docpanel__head)) {
  background: #e3e4e8;
}
main > .on-light :deep(.stat__value) {
  background: none;
  color: #333;
  -webkit-text-fill-color: #333;
}
main > .on-light :deep(:is(.btn, .tabs__tab)) {
  border-radius: 20px;
  border-color: #e3e4e8;
  background: #e3e4e8;
  color: #333;
  box-shadow: none;
}
main > .on-light :deep(:is(.btn--primary, .tabs__tab[aria-selected="true"])) {
  background: #ffdc00;
  border-color: #ffdc00;
  color: #333;
}
main > .on-light :deep(:is(.btn, .tabs__tab:not([aria-selected="true"])):hover) {
  background: #d0d4dc;
  color: #333;
}
main > .on-light :deep(.btn--primary:hover) {
  background: #ffe45c;
}
main > .on-light :deep(:is(a, button):focus-visible) {
  outline: 2px solid #333;
  outline-offset: 4px;
}
main > .on-light :deep(.text-flame) {
  color: #333;
}
main > .on-light :deep(:is(.tbl td, .tbl th, .matpanel__text, .panel__meta)) {
  color: #333;
}
main > .on-light :deep(.tbl th) {
  background: #e3e4e8;
}
#tendery {
  border-radius: 8px;
  background: #293d46;
  color: #f4f5f2;
}
#tendery :deep(:is(h3, p)) {
  color: #f4f5f2;
}
#tendery :deep(svg) {
  color: #f5c842;
}
#tendery > div:last-child {
  background: #607780;
  border-color: #607780;
  border-radius: 8px;
}
#tendery > div:last-child :deep(p) {
  color: #fff;
}
#tendery :deep([data-tender-cta]) {
  background: #f5c842;
  color: #293d46 !important;
}
#tendery :deep([data-tender-cta]:hover) {
  background: #ffe45c;
}
#dokumenty :deep(.tabs__panel) {
  padding: clamp(20px, 2.1vw, 40px);
}
#dokumenty :deep(.doc-card) {
  background: #e3e4e8;
}
#dokumenty :deep(.docpanel__head) {
  background: transparent;
}
[data-palette] {
  --color-flame: #f5c842;
  --color-flame2: #f5c842;
  --color-snow: #f4f3ed;
  --color-mist: #f4f3ed;
  --color-night: #343832;
  --color-void: #343832;
  --color-panel: #343832;
  --color-panel2: #343832;
  --color-line: #777b70;
  --color-line-dark: #777b70;
  --color-line2: #777b70;
  --grad-ink: linear-gradient(#343832, #343832);
  --grad-flame: linear-gradient(#f5c842, #f5c842);
  --grad-flame-soft: linear-gradient(112deg, rgb(119 123 112 / 12%), transparent);
  background: #343832 !important;
  color: #f4f3ed !important;
}
[data-palette="oil"] {
  --color-snow: #f4f5f2;
  --color-mist: #f4f5f2;
  --color-line: #607780;
  background: #293d46 !important;
  color: #f4f5f2 !important;
}
[data-palette="oil"] :deep([data-direction-card]) {
  background: #293d46 !important;
  border-color: #607780 !important;
  color: #f4f5f2 !important;
}
[data-palette="oil"] :deep([data-direction-card]:hover) {
  background: #343b42 !important;
}
[data-palette] :deep(.kicker),
[data-palette] :deep(.text-flame),
[data-palette] :deep(.text-flame2),
[data-palette] :deep(.text-\[\#ffdc00\]) {
  color: #f5c842 !important;
}
[data-palette] :deep(.lead),
[data-palette] :deep(.muted),
[data-palette] :deep(.acc__body) {
  color: var(--color-snow) !important;
}
[data-palette] :deep(.linecard),
[data-palette] :deep(.panel),
[data-palette] :deep(.chip),
[data-palette] :deep(.acc),
[data-palette] :deep([data-direction-card]) {
  background: #343b42 !important;
  border-color: #78828a !important;
  color: #f4f5f6 !important;
  box-shadow: none;
}
[data-palette] :deep([data-direction-card]:hover),
[data-palette] :deep(.chip:hover) {
  background: #607780 !important;
}
[data-palette="graphite"] :deep(.linecard),
[data-palette="graphite"] :deep(.panel),
[data-palette="graphite"] :deep(.chip),
[data-palette="graphite"] :deep(.acc) {
  background: #343832 !important;
  border-color: #777b70 !important;
  color: #f4f3ed !important;
  box-shadow: none;
}
#uslugi :deep([data-direction-card]) {
  border: 0 !important;
}
#podbor :deep(.chip) {
  position: relative;
  overflow: visible;
  border: 1px solid #777b70 !important;
  background: #343832 !important;
  color: #f4f3ed !important;
}
#podbor :deep(.chip::before) {
  content: "";
  position: absolute;
  top: -1px;
  left: 18px;
  width: 46px;
  height: 2px;
  background: #ffdc00;
}
#podbor :deep(.chip:hover) {
  background: #607780 !important;
}
#podbor :deep(.chip *) {
  color: #f4f3ed !important;
}
[data-palette] :deep(.btn--primary),
[data-palette="oil"] :deep(.btn--ink) {
  background: #f5c842 !important;
  border-color: #f5c842 !important;
  color: #293d46 !important;
}
[data-palette] :deep(.btn--primary:hover),
[data-palette="oil"] :deep(.btn--ink:hover) {
  background: #ffe45c !important;
}
[data-palette="oil"] :deep(.btn--phone) {
  background: #607780 !important;
  border-color: #607780 !important;
  color: #ffffff !important;
}
[data-palette="oil"] :deep(.btn--phone:hover) {
  background: #4e6670 !important;
  border-color: #4e6670 !important;
}
[data-palette="oil"]::before {
  background-image: linear-gradient(90deg, rgb(96 119 128 / 25%) 1px, transparent 1px), linear-gradient(rgb(96 119 128 / 25%) 1px, transparent 1px);
}
[data-palette] :deep(a:focus-visible),
[data-palette] :deep(button:focus-visible),
[data-palette] :deep(summary:focus-visible) {
  outline: 2px solid #f5c842;
  outline-offset: 4px;
}
</style>
