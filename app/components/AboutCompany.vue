<script setup lang="ts">
import type { PageDetailDto, SiteDto } from "~/types/catalog";
import { isBannerImageUrl as isSafeImageUrl } from "#shared/utils/banners";
import { telHref } from "~/utils/phone";

const props = defineProps<{
  page: PageDetailDto;
  site: SiteDto | null;
}>();

const city = computed(() => props.site?.city ?? { slug: "moskva", name: "Москва", nameIn: "Москве" });
const companyName = computed(() => props.site?.companyName ?? "ООО «СПЕЦТЕХРЕСУРС»");
const stats = computed(() => props.page.stats ?? []);
const advantages = computed(() => props.page.advantages ?? []);
const reviews = computed(() => props.page.reviews ?? []);
const letters = computed(() => (props.page.letters ?? []).map((letter) => ({
  ...letter,
  image: letter.image && isSafeImageUrl(letter.image) ? letter.image : null,
})));

const contractHref = "/dogovor-arendy-stroitelnoj-tehniki";

const requisites = computed(() =>
  [
    { label: "Юридическое название", value: props.site?.legalName || companyName.value },
    { label: "ИНН", value: props.site?.inn },
    { label: "ОГРН", value: props.site?.ogrn },
    { label: "Юридический адрес", value: props.site?.legalAddress },
  ].filter((item): item is { label: string; value: string } => Boolean(item.value)),
);

const messengers = computed(() =>
  [
    { label: "Telegram", href: props.site?.telegram },
    { label: "WhatsApp", href: props.site?.whatsapp },
    { label: "MAX", href: props.site?.maxMessenger },
  ].filter((item): item is { label: string; href: string } => Boolean(item.href)),
);

const hasFullRequisites = computed(() =>
  Boolean(props.site?.inn || props.site?.ogrn || props.site?.legalAddress),
);

const iconFor = (key: string | null): string => {
  const map: Record<string, string> = {
    fleet: "excavator",
    clock: "clock",
    crew: "helmet",
    docs: "docs",
    gear: "gear",
    shield: "shield",
  };

  return map[key ?? ""] ?? "check";
};

const contractPoints = [
  "Предмет договора, конкретная машина, смена и порядок подачи.",
  "Стоимость, оплата, ГСМ и переработка сверх смены.",
  "Ответственность сторон, замена техники и расторжение.",
  "Закрывающие документы: счёт, УПД, акты и путевые листы.",
];

const stars = (rating: number) => Array.from({ length: 5 }, (_, index) => index < rating);

type AboutTab = "letters" | "reviews";

const tabs = computed(() =>
  [
    ...(letters.value.length ? [{ key: "letters" as const, label: "Благодарственные письма" }] : []),
    ...(reviews.value.length ? [{ key: "reviews" as const, label: "Отзывы" }] : []),
  ],
);

const activeTab = ref<AboutTab>("letters");
const selectedTab = computed<AboutTab>(() => {
  if (tabs.value.some((tab) => tab.key === activeTab.value)) {
    return activeTab.value;
  }

  return tabs.value[0]?.key ?? "letters";
});

const tabBase = "inline-flex! min-h-[53px] min-w-0 items-center justify-center rounded-[20px] border px-2 py-1 text-[clamp(14px,1.1vw,21.12px)]! leading-[1.05]! font-medium! transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black motion-reduce:transition-none";
const tabActive = "border-flame bg-flame text-coal!";
const tabIdle = "border-transparent bg-[#E3E4E8] text-coal! hover:bg-[#D0D4DC]";

const letterPhotos = computed(() =>
  letters.value
    .filter((letter): letter is typeof letter & { image: string } => Boolean(letter.image))
    .map((letter) => ({
      id: letter.id,
      src: letter.image,
      title: letter.title,
      company: letter.company,
      alt: `Благодарственное письмо — ${letter.company}`,
    })),
);

const letterViewer = ref<HTMLDialogElement | null>(null);
const letterIndex = ref(0);
const activeLetter = computed(() => letterPhotos.value[letterIndex.value]);
let letterTrigger: HTMLElement | null = null;
let letterOverflow = "";
let letterLocked = false;

function openLetter(id: string, event: MouseEvent) {
  const index = letterPhotos.value.findIndex((photo) => photo.id === id);

  if (!letterViewer.value || index < 0) return;

  letterTrigger = event.currentTarget instanceof HTMLElement ? event.currentTarget : null;
  letterIndex.value = index;
  letterOverflow = document.body.style.overflow;
  letterViewer.value.showModal();
  document.body.style.overflow = "hidden";
  letterLocked = true;
}

function restoreLetter() {
  if (!letterLocked) return;

  document.body.style.overflow = letterOverflow;
  letterLocked = false;

  if (letterTrigger?.isConnected) letterTrigger.focus({ preventScroll: true });

  letterTrigger = null;
}

function closeLetter() {
  letterViewer.value?.close();
  restoreLetter();
}

function stepLetter(direction: number) {
  if (!letterPhotos.value.length) return;

  letterIndex.value = (letterIndex.value + direction + letterPhotos.value.length) % letterPhotos.value.length;
}

function onLetterKeydown(event: KeyboardEvent) {
  if (event.key === "Tab") {
    const buttons = letterViewer.value?.querySelectorAll<HTMLButtonElement>("button");

    if (!buttons?.length) return;

    const first = buttons[0]!;
    const last = buttons[buttons.length - 1]!;

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }

    return;
  }

  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;

  event.preventDefault();
  stepLetter(event.key === "ArrowLeft" ? -1 : 1);
}

watch(() => letterPhotos.value.map((photo) => photo.id).join(","), closeLetter);
onBeforeUnmount(closeLetter);

const kickerLight = "flex items-center gap-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#333] before:block before:h-0.5 before:w-[26px] before:bg-[#ffdc00] before:content-['']";
const kickerDark = "flex items-center gap-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#f5c842] before:block before:h-0.5 before:w-[26px] before:bg-[#f5c842] before:content-['']";

if (props.page.faq.length) {
  useJsonLd("about-faq", {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: props.page.faq.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  });
}
</script>

<template>
  <article id="page-o-kompanii" data-lead-page class="[--color-ink:#333] [--color-ink2:#4b535c] [--color-steel:#4b535c] [--color-ember-ink:#7a6200] [--color-cement-line:#e3e4e8] [--color-sand:#f9fafc] [--color-sand2:#edeff5] [--color-cement:#e3e4e8] [--color-cement2:#f9fafc] [--color-surface:#fff] [--color-light:#e3e4e8] [--color-brand:#7a6200] [--color-brand-soft:#fff9e0] [--color-brand-dark:#5c4a00] [--color-muted:#4b535c] [--color-line:#e3e4e8] bg-white text-ink">
    <section class="bg-night text-snow">
      <div class="mx-auto max-w-site px-5 pb-16 pt-6 md:px-8 md:pb-24">
        <div class="[--muted:#c7d0d6] [--accent:#c7d0d6] [--accent-dark:#f5c842] [&_a]:text-fog [&_span]:text-fog [&_nav]:mb-10">
          <SiteBreadcrumbs :items="[{ name: 'Главная', path: '/' }, { name: page.title }]" />
        </div>

        <div class="grid items-center gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-12">
          <div class="min-w-0">
            <p class="mb-5" :class="kickerDark">
              О компании · {{ city.nameIn }} и область
            </p>
            <h1 class="mb-6 text-[clamp(2.75rem,6vw,5.5rem)] font-semibold leading-[1.02] tracking-tight">
              {{ page.title }}
            </h1>
            <p v-if="page.description" class="mb-8 max-w-xl text-lg leading-relaxed text-fog">
              {{ page.description }}
            </p>
            <div class="flex flex-wrap gap-3">
              <SiteButton to="/catalog" tone="light" with-arrow>Смотреть каталог</SiteButton>
              <SiteButton href="#zayavka" tone="light" variant="ghost">Оставить заявку</SiteButton>
            </div>

            <dl v-if="stats.length" class="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-line-dark pt-6 sm:grid-cols-4">
              <div v-for="stat in stats.slice(0, 4)" :key="stat.label" class="min-w-0">
                <dt class="sr-only">{{ stat.label }}</dt>
                <dd class="m-0">
                  <span class="block text-3xl font-semibold leading-none text-snow md:text-4xl">{{ stat.value }}</span>
                  <span v-if="stat.unit" class="mt-1 block text-sm font-medium text-flame2">{{ stat.unit }}</span>
                  <span class="mt-2 block text-sm leading-snug text-fog">{{ stat.label }}</span>
                </dd>
              </div>
            </dl>
          </div>

          <figure v-if="page.image" class="m-0 min-w-0">
            <img
              :src="page.image"
              :alt="`${companyName} — парк и база`"
              width="960"
              height="800"
              fetchpriority="high"
              class="aspect-[6/5] w-full rounded-card object-cover"
            >
            <figcaption class="mt-4 border-l-2 border-flame pl-4 text-sm leading-relaxed text-fog">
              Собственный парк и ремонтная база · {{ city.name }}
            </figcaption>
          </figure>
        </div>
      </div>
    </section>

    <section class="bg-white">
      <div class="mx-auto grid max-w-site gap-8 px-5 py-12 md:px-8 md:py-16 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-12">
        <ServiceDescription v-if="page.contentHtml" :html="page.contentHtml" data-description-top />
        <aside class="self-start rounded-card border border-cement-line bg-sand2 p-5 md:p-6 lg:sticky lg:top-28">
          <p class="mb-4" :class="kickerLight">Коротко о нас</p>
          <h2 class="mb-4 text-2xl font-semibold leading-tight">Работаем с юридическими и физическими лицами</h2>
          <ul class="mb-6 space-y-3 text-sm leading-relaxed text-ink2">
            <li><strong class="block text-ink">Собственный парк</strong>Машины с экипажем и без, подача по {{ city.nameIn }} и области.</li>
            <li><strong class="block text-ink">Документы</strong>Договор, счёт и закрывающие документы для бухгалтерии.</li>
            <li><strong class="block text-ink">Подменная техника</strong>Если машина встала не по вине заказчика — подаём резервную.</li>
            <li><strong class="block text-ink">Опыт</strong>Земляные, дорожные, подъёмные и коммунальные работы.</li>
          </ul>
          <SiteButton href="#zayavka" class="w-full">Обсудить задачу</SiteButton>
          <p class="mb-0 mt-3 text-sm leading-relaxed text-steel">
            Расскажите об объекте — подберём машину и посчитаем смену с доставкой.
          </p>
        </aside>
      </div>
    </section>

    <div class="bg-white">
    <section class="[--color-night:#343832] [--color-void:#343832] [--color-panel:#293d46] [--color-line-dark:#777b70] [--color-fog:#d8dad4] [--color-mist:#c7d0d6] [--color-snow:#f4f3ed] [--color-flame:#f5c842] [--color-flame2:#f5c842] [--color-ink:#293d46] about-grid-graphite bg-night text-snow rounded-[32px] md:rounded-[80px] overflow-hidden">
      <div class="mx-auto grid max-w-site gap-8 px-5 py-12 md:px-8 md:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] lg:gap-12">
        <div class="min-w-0">
          <p class="mb-4" :class="kickerDark">Документы</p>
          <h2 class="mb-6 text-3xl font-semibold leading-tight tracking-tight md:text-4xl">
            Договор аренды строительной техники
          </h2>
          <p class="mb-6 max-w-xl text-base leading-relaxed text-fog">
            Работаем по договору аренды с экипажем: фиксируем машину, смену, стоимость и ответственность сторон
            до подачи на объект. Условия можно адаптировать под задачу и требования вашей бухгалтерии.
          </p>
          <ul class="mb-7 grid gap-3 sm:grid-cols-2">
            <li v-for="point in contractPoints" :key="point" class="flex items-start gap-3 text-sm leading-relaxed text-fog">
              <SiteIcon name="check" class="mt-0.5 size-4 shrink-0 text-flame2" />
              <span>{{ point }}</span>
            </li>
          </ul>
          <div class="flex flex-wrap gap-3">
            <SiteButton :to="contractHref" tone="light" with-arrow>Открыть договор</SiteButton>
            <SiteButton href="#zayavka" tone="light" variant="ghost">Обсудить условия</SiteButton>
          </div>
        </div>

        <div class="rounded-card border border-line-dark bg-panel p-6 md:p-8">
          <SiteIcon name="docs" class="mb-5 size-9 text-flame2" />
          <h3 class="mb-3 text-xl font-semibold leading-tight text-snow">Что входит в комплект</h3>
          <ul class="m-0 space-y-3 text-sm leading-relaxed text-fog">
            <li>Договор аренды техники с экипажем и спецификация.</li>
            <li>Счёт на оплату и согласованный график подачи.</li>
            <li>УПД, акты и путевые листы по факту смены.</li>
            <li>Работа с НДС и без НДС — по вашей схеме.</li>
          </ul>
          <p class="mb-0 mt-6 border-t border-line-dark pt-5 text-sm leading-relaxed text-mist">
            {{ site?.priceDisclaimer }}
          </p>
        </div>
      </div>
    </section>

    </div>

    <section v-if="advantages.length" class="border-t border-cement-line bg-white">
      <div class="mx-auto max-w-site px-5 pb-6 pt-12 md:px-8 md:pb-8 md:pt-16">
        <p class="mb-4" :class="kickerLight">Почему с нами работают</p>
        <h2 class="mb-6 max-w-2xl text-3xl font-semibold leading-tight tracking-tight md:text-4xl">
          Техника, документы и люди в одной связке
        </h2>
        <ul class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <li
            v-for="advantage in advantages"
            :key="advantage.title"
            class="rounded-card border border-cement-line bg-sand2 p-5"
          >
            <span class="mb-5 flex size-11 items-center justify-center rounded-field bg-flame text-ink">
              <SiteIcon :name="iconFor(advantage.icon)" class="size-5" />
            </span>
            <h3 class="mb-2 text-lg font-semibold leading-snug text-ink">{{ advantage.title }}</h3>
            <p v-if="advantage.text" class="m-0 text-sm leading-relaxed text-ink2">{{ advantage.text }}</p>
          </li>
        </ul>
      </div>
    </section>

    <div class="bg-white">
    <section class="[--color-night:#293d46] [--color-void:#293d46] [--color-line-dark:#607780] [--color-fog:#c7d0d6] [--color-mist:#c7d0d6] [--color-snow:#f4f5f2] [--color-flame:#f5c842] [--color-flame2:#f5c842] [--color-ink:#293d46] about-grid-oil bg-night text-snow rounded-[32px] md:rounded-[80px] overflow-hidden shadow-[0_28px_70px_-32px_rgba(41,61,70,0.65)]">
      <div class="mx-auto flex max-w-site flex-col items-start justify-between gap-3 px-5 py-4 md:px-8 md:py-5 lg:flex-row lg:items-center">
        <div class="max-w-2xl">
          <p class="mb-2" :class="kickerDark">Следующий шаг</p>
          <h2 class="mt-0 mb-2 text-xl font-semibold leading-tight tracking-tight md:text-2xl">
            Задача есть?<br>Подберём машину.
          </h2>
          <p class="mb-0 text-sm leading-relaxed text-fog">
            Оставьте контакты и опишите объект — уточним исходные данные и рассчитаем смену с доставкой.
          </p>
        </div>
        <SiteButton href="#zayavka" tone="light" size="sm" with-arrow>Оставить заявку</SiteButton>
      </div>
    </section>
    </div>

    <section v-if="tabs.length" class="bg-white" aria-labelledby="about-social-title">
      <div class="mx-auto max-w-site px-5 py-12 md:px-8 md:py-16">
        <p class="mb-4" :class="kickerLight">Благодарственные письма и отзывы</p>
        <h2 id="about-social-title" class="mb-4 max-w-2xl text-3xl font-semibold leading-tight tracking-tight md:text-4xl">
          Нас рекомендуют после сдачи объекта
        </h2>
        <p class="mb-8 max-w-2xl text-base leading-relaxed text-ink2">
          Письма и отзывы от подрядчиков и застройщиков — о сроках подачи, работе экипажа и документах.
        </p>

        <div
          v-if="tabs.length > 1"
          class="mb-[clamp(24px,2.35vw,45px)] grid! grid-cols-1 gap-[clamp(8px,1.29vw,24.75px)] sm:grid-cols-2"
          role="group"
          aria-label="Письма и отзывы"
        >
          <button
            v-for="tab in tabs"
            :key="tab.key"
            type="button"
            :aria-pressed="selectedTab === tab.key"
            :class="[tabBase, selectedTab === tab.key ? tabActive : tabIdle]"
            @click="activeTab = tab.key"
          >{{ tab.label }}</button>
        </div>

        <ul v-if="selectedTab === 'letters'" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <li
            v-for="letter in letters"
            :key="letter.id"
            class="overflow-hidden rounded-card border border-cement-line bg-sand2"
          >
            <button
              v-if="letter.image"
              type="button"
              class="block w-full cursor-zoom-in border-0 bg-sand p-0 focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-ember-ink"
              :aria-label="`Открыть письмо в галерее: ${letter.title}`"
              aria-haspopup="dialog"
              @click="openLetter(letter.id, $event)"
            >
              <img
                :src="letter.image"
                :alt="`Благодарственное письмо — ${letter.company}`"
                width="640"
                height="480"
                class="aspect-[4/3] w-full object-cover transition-transform duration-300 hover:scale-[1.02] motion-reduce:transition-none motion-reduce:hover:scale-100"
              >
            </button>
            <div v-else class="flex aspect-[4/3] items-center justify-center bg-sand" aria-hidden="true">
              <SiteIcon name="docs" class="size-12 text-[#c9ccd2]" />
            </div>
            <div class="p-5">
              <h3 class="mb-2 text-lg font-semibold leading-snug text-ink">{{ letter.title }}</h3>
              <p class="m-0 text-sm font-medium text-ember-ink">{{ letter.company }}</p>
              <p v-if="letter.person || letter.letterDate" class="m-0 mt-1 text-xs leading-relaxed text-steel">
                {{ [letter.person, letter.letterDate].filter(Boolean).join(" · ") }}
              </p>
              <p v-if="letter.excerpt" class="m-0 mt-4 text-sm leading-relaxed text-ink2">{{ letter.excerpt }}</p>
            </div>
          </li>
        </ul>

        <ul v-else class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <li
            v-for="review in reviews"
            :key="review.id"
            class="flex flex-col overflow-hidden rounded-card border border-cement-line bg-sand2 p-5"
          >
            <div class="mb-3 flex items-center gap-1" role="img" :aria-label="`Оценка ${review.rating} из 5`">
              <span
                v-for="(filled, index) in stars(review.rating)"
                :key="index"
                aria-hidden="true"
                :class="filled ? 'text-ember-ink' : 'text-[#c9ccd2]'"
                class="text-base leading-none"
              >★</span>
            </div>
            <blockquote class="mb-4 flex-1 border-0 p-0 text-sm leading-relaxed text-ink2">
              «{{ review.text }}»
            </blockquote>
            <div class="mt-auto border-t border-cement-line pt-4">
              <p class="m-0 text-sm font-semibold text-ink">{{ review.author }}</p>
              <p v-if="review.company || review.position" class="m-0 mt-1 text-sm leading-relaxed text-steel">
                {{ [review.company, review.position].filter(Boolean).join(" · ") }}
              </p>
              <p v-if="review.source || review.reviewDate" class="m-0 mt-1 text-xs leading-relaxed text-steel">
                {{ [review.source, review.reviewDate].filter(Boolean).join(" · ") }}
              </p>
            </div>
          </li>
        </ul>
      </div>
    </section>

    <section v-if="page.contentBottomHtml" class="bg-white">
      <div class="mx-auto max-w-site px-5 py-12 md:px-8 md:py-16">
        <ServiceDescription :html="page.contentBottomHtml" data-description-bottom />
      </div>
    </section>

    <div class="bg-white">
    <section class="overflow-hidden rounded-[32px] bg-[#fff9e0] md:rounded-[80px]">
      <div class="mx-auto grid max-w-site gap-6 px-5 py-8 md:px-8 md:py-12 lg:grid-cols-2">
        <div class="[--color-ink2:#d8dad4] [--color-steel:#c7d0d6] [--color-ember-ink:#f5c842] [--color-cement-line:#777b70] [--color-cement2:#2b2e29] [--color-mist:#c7d0d6] [--color-snow:#f4f3ed] [--color-flame:#f5c842] [--color-flame2:#f5c842] rounded-card border border-cement-line bg-[#343832] p-5 text-[#f4f3ed] md:p-6">
          <p class="mb-4" :class="kickerDark">Реквизиты</p>
          <h2 class="mb-6 text-2xl font-semibold leading-tight md:text-3xl">{{ companyName }}</h2>
          <dl v-if="requisites.length" class="m-0 divide-y divide-cement-line">
            <div v-for="item in requisites" :key="item.label" class="grid gap-1 py-4 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4">
              <dt class="text-sm text-steel">{{ item.label }}</dt>
              <dd class="m-0 text-sm font-medium leading-relaxed text-[#f4f3ed] [overflow-wrap:anywhere]">{{ item.value }}</dd>
            </div>
          </dl>
          <p
            v-if="!hasFullRequisites"
            class="mt-4 mb-0 rounded-field border border-cement-line bg-cement2 p-4 text-sm leading-relaxed text-ink2"
          >
            ИНН, ОГРН и юридический адрес предоставим по запросу — полный комплект зависит от договора
            и требований вашей бухгалтерии.
          </p>
          <p class="mb-0 mt-6 border-t border-cement-line pt-5 text-sm leading-relaxed text-ink2">
            Для договора и счёта достаточно ИНН и реквизитов вашей компании — остальное подготовим сами.
          </p>
        </div>

        <div class="[--color-ink2:#d8dad4] [--color-steel:#c7d0d6] [--color-ember-ink:#f5c842] [--color-cement-line:#777b70] [--color-cement2:#2b2e29] [--color-mist:#c7d0d6] [--color-snow:#f4f3ed] [--color-flame:#f5c842] [--color-flame2:#f5c842] rounded-card border border-cement-line bg-[#343832] p-5 text-[#f4f3ed] md:p-6">
          <p class="mb-4" :class="kickerDark">Контакты</p>
          <h2 class="mb-6 text-2xl font-semibold leading-tight md:text-3xl">Свяжитесь с нами</h2>
          <ul class="m-0 space-y-4 text-sm leading-relaxed text-ink2">
            <li class="flex items-start gap-3">
              <SiteIcon name="phone" class="mt-0.5 size-4 shrink-0 text-ember-ink" />
              <a v-if="site?.phone" :href="telHref(site.phone)" class="inline-flex min-h-6 items-center font-semibold text-[#f4f3ed] hover:text-ember-ink">{{ site.phone }}</a>
              <span v-else>Телефон уточняется</span>
            </li>
            <li v-if="site?.email" class="flex items-start gap-3">
              <SiteIcon name="mail" class="mt-0.5 size-4 shrink-0 text-ember-ink" />
              <a :href="`mailto:${site.email}`" class="inline-flex min-h-6 items-center text-[#f4f3ed] hover:text-ember-ink [overflow-wrap:anywhere]">{{ site.email }}</a>
            </li>
            <li class="flex items-start gap-3">
              <SiteIcon name="pin" class="mt-0.5 size-4 shrink-0 text-ember-ink" />
              <span>{{ site?.address || `Работаем в ${city.nameIn} и по области` }}</span>
            </li>
            <li v-if="site?.workingHours" class="flex items-start gap-3">
              <SiteIcon name="clock" class="mt-0.5 size-4 shrink-0 text-ember-ink" />
              <span>{{ site.workingHours }}</span>
            </li>
          </ul>

          <div v-if="messengers.length" class="mt-6 flex flex-wrap gap-x-5 gap-y-2 border-t border-cement-line pt-5">
            <a
              v-for="item in messengers"
              :key="item.label"
              :href="item.href"
              rel="noopener"
              class="inline-flex min-h-6 items-center text-sm font-semibold text-ember-ink hover:underline"
            >{{ item.label }}</a>
          </div>

          <div class="mt-7 flex flex-wrap gap-3">
            <SiteButton v-if="site?.phone" :href="telHref(site.phone)" tone="light">Позвонить</SiteButton>
            <SiteButton href="#zayavka" tone="light" variant="ghost">Оставить заявку</SiteButton>
          </div>
        </div>
      </div>
    </section>
    </div>

    <section v-if="page.faq.length" class="bg-white [--color-surface:#edeff5] [--color-light:#e3e4e8] [--color-ink:#333] [--color-muted:#4b535c] [--color-brand:#7a6200] [--color-brand-soft:#fff9e0]">
      <div class="mx-auto max-w-site px-5 pb-12 pt-8 md:px-8 md:pb-16 md:pt-10">
        <p class="mb-4" :class="kickerLight">До начала работ</p>
        <h2 id="about-faq-title" class="mb-6 text-3xl font-semibold tracking-tight md:text-4xl">Разберём важные вопросы</h2>
        <div
          class="about-faq-scroll grid max-h-[min(60vh,600px)] grid-cols-1 gap-4 overflow-y-auto pr-3 [scrollbar-gutter:stable] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#333]"
          role="region"
          aria-labelledby="about-faq-title"
          tabindex="0"
        >
          <article
            v-for="item in page.faq"
            :key="item.question"
            class="relative rounded-card border border-light bg-surface p-5 before:absolute before:-top-px before:left-[18px] before:h-0.5 before:w-[46px] before:bg-[#ffdc00] before:content-['']"
          >
            <h3 class="m-0 text-lg font-semibold leading-snug text-ink">{{ item.question }}</h3>
            <p class="mt-3 text-sm leading-relaxed text-muted">{{ item.answer }}</p>
          </article>
        </div>
      </div>
    </section>

    <Teleport to="body">
      <dialog
        ref="letterViewer"
        class="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none border-0 bg-ink p-4 text-white backdrop:bg-ink/90 open:grid open:grid-rows-[auto_minmax(0,1fr)_auto] open:gap-4 sm:p-6"
        aria-label="Благодарственные письма"
        data-letter-viewer
        @keydown="onLetterKeydown"
        @click.self="closeLetter"
        @close="restoreLetter"
      >
        <div class="flex min-w-0 items-center justify-between gap-4">
          <span class="min-w-0 truncate text-sm font-semibold sm:text-base">
            {{ activeLetter ? `${activeLetter.title} · ${activeLetter.company}` : "Благодарственное письмо" }}
          </span>
          <button type="button" autofocus class="grid size-11 shrink-0 place-items-center rounded-full border border-white/60 bg-ink text-2xl text-white hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white" aria-label="Закрыть письмо" @click="closeLetter">×</button>
        </div>
        <div class="flex min-h-0 min-w-0 items-center justify-center" @click.self="closeLetter">
          <img v-if="activeLetter" :src="activeLetter.src" :alt="activeLetter.alt" class="block max-h-full max-w-full object-contain" >
        </div>
        <div class="flex items-center justify-center gap-5">
          <button v-if="letterPhotos.length > 1" type="button" class="grid size-11 place-items-center rounded-full border border-white/60 bg-ink text-2xl text-white hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white" aria-label="Предыдущее письмо" @click="stepLetter(-1)">←</button>
          <span class="text-sm text-white" aria-live="polite" aria-atomic="true">{{ letterIndex + 1 }} / {{ letterPhotos.length }}</span>
          <button v-if="letterPhotos.length > 1" type="button" class="grid size-11 place-items-center rounded-full border border-white/60 bg-ink text-2xl text-white hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white" aria-label="Следующее письмо" @click="stepLetter(1)">→</button>
        </div>
      </dialog>
    </Teleport>

  </article>
</template>

<style scoped>
.about-grid-graphite,
.about-grid-oil {
  position: relative;
}

.about-grid-graphite::before,
.about-grid-oil::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.about-grid-graphite::before {
  background-image:
    linear-gradient(to right, rgb(255 255 255 / 4.3%) 1px, transparent 1px),
    linear-gradient(rgb(255 255 255 / 4.3%) 1px, transparent 1px);
  background-size: 72px 72px;
}

.about-grid-oil::before {
  background-image:
    linear-gradient(90deg, rgb(96 119 128 / 25%) 1px, transparent 1px),
    linear-gradient(rgb(96 119 128 / 25%) 1px, transparent 1px);
  background-size: 56px 56px;
  opacity: 0.5;
}

.about-grid-graphite > *,
.about-grid-oil > * {
  position: relative;
  z-index: 1;
}

.about-faq-scroll {
  scrollbar-color: #ffdc00 #e3e4e8;
  scrollbar-width: thin;
}

.about-faq-scroll::-webkit-scrollbar {
  width: 10px;
}

.about-faq-scroll::-webkit-scrollbar-track {
  border-radius: 999px;
  background: #e3e4e8;
}

.about-faq-scroll::-webkit-scrollbar-thumb {
  border: 2px solid #e3e4e8;
  border-radius: 999px;
  background: #ffdc00;
}

.about-faq-scroll::-webkit-scrollbar-thumb:hover {
  background: #ffe45c;
}
</style>
