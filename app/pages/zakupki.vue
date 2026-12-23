<script setup lang="ts">
definePageMeta({ fullBleed: true });

const { data: site } = await useSite();

usePageSeo({
  title: "Участие в закупках — аренда спецтехники по 44-ФЗ и 223-ФЗ | СПЕЦТЕХРЕСУРС",
  description:
    "Спецтехресурс участвует в закупках по 44-ФЗ, 223-ФЗ и в коммерческих процедурах: подготовим ценовое предложение для обоснования НМЦК и рассмотрим приглашения к участию. Направьте ТЗ или ссылку на закупку.",
  path: "/zakupki",
  type: "article",
});

const blocks = [
  {
    kicker: "НМЦК",
    title: "КП для обоснования НМЦК",
    text:
      "Подготовим ценовое предложение по вашему ТЗ. Укажем характеристики техники, единицу расчёта — час, смену или рейс — и цену с указанием НДС. Отдельно укажем, входят ли в стоимость подача, экипаж и топливо, а также до какой даты действует предложение.",
  },
  {
    kicker: "Процедуры",
    title: "Приглашение к участию",
    text:
      "Направьте номер закупки или ссылку на извещение. Сверим требования к технике, объём работ, график подачи и условия договора. Сообщим, можем ли предложить технику на указанных условиях.",
  },
];

const attachments = [
  "Техническое задание или ссылку на закупку.",
  "Адреса объектов, объём и период работ.",
  "Форму коммерческого предложения, если она предусмотрена, и срок ответа.",
];
</script>

<template>
  <article id="zakupki" data-lead-page class="bg-cement2 text-ink">
    <PageBanner scope="path" path="/zakupki" />

    <section class="bg-night text-snow">
      <div class="mx-auto max-w-site px-5 pb-16 pt-6 md:px-8 md:pb-24">
        <div class="[&_a]:text-fog [&_span]:text-fog [&_nav]:mb-10 [&_nav]:text-fog">
          <SiteBreadcrumbs :items="[{ name: 'Главная', path: '/' }, { name: 'Закупки' }]" />
        </div>
        <div class="grid items-start gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16">
          <div class="min-w-0">
            <p class="mb-5 font-mono text-xs uppercase tracking-widest text-flame2">44-ФЗ · 223-ФЗ · коммерческие закупки</p>
            <h1 class="mb-6 text-[clamp(2.5rem,6vw,5rem)] font-semibold leading-[1.04] tracking-tight">Участие в закупках</h1>
            <p class="mb-8 max-w-2xl text-lg leading-relaxed text-fog">
              «Спецтехресурс» рассматривает запросы на аренду спецтехники и выполнение механизированных работ
              по 44-ФЗ, 223-ФЗ и в рамках коммерческих закупок. Принимаем запросы цен на этапе подготовки
              закупки и приглашения по опубликованным процедурам.
            </p>
            <SiteButton href="#tender-form" tone="light" with-arrow>Направить запрос</SiteButton>
          </div>
          <ul class="m-0 grid list-none gap-3 p-0 text-sm leading-relaxed text-fog lg:mt-16">
            <li class="flex gap-3">
              <SiteIcon name="check" class="mt-0.5 h-4 w-4 shrink-0 text-flame" />
              <span>Ценовое предложение с характеристиками техники и указанием НДС.</span>
            </li>
            <li class="flex gap-3">
              <SiteIcon name="check" class="mt-0.5 h-4 w-4 shrink-0 text-flame" />
              <span>Единица расчёта: час, смена или рейс — как в вашем ТЗ.</span>
            </li>
            <li class="flex gap-3">
              <SiteIcon name="check" class="mt-0.5 h-4 w-4 shrink-0 text-flame" />
              <span>Отдельно отметим подачу, экипаж и топливо в стоимости.</span>
            </li>
            <li class="flex gap-3">
              <SiteIcon name="check" class="mt-0.5 h-4 w-4 shrink-0 text-flame" />
              <span>Сверим требования процедуры и ответим по существу.</span>
            </li>
          </ul>
        </div>
      </div>
    </section>

    <section class="bg-white">
      <div class="mx-auto max-w-site px-5 py-16 md:px-8 md:py-24">
        <SectionKicker text="Как мы участвуем" />
        <div class="grid gap-6 md:grid-cols-2">
          <article
            v-for="block in blocks"
            :key="block.title"
            class="rounded-card border border-light bg-surface p-6 md:p-8"
          >
            <p class="mb-3 font-mono text-xs uppercase tracking-widest text-ember-ink">{{ block.kicker }}</p>
            <h2 class="mb-4 text-2xl font-semibold leading-tight md:text-3xl">{{ block.title }}</h2>
            <p class="m-0 text-base leading-relaxed text-ink2">{{ block.text }}</p>
          </article>
        </div>
      </div>
    </section>

    <section class="bg-cement2">
      <div class="mx-auto grid max-w-site gap-12 px-5 py-16 md:px-8 md:py-24 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)] lg:gap-20">
        <div class="self-start">
          <SectionKicker text="Запрос" />
          <h2 class="mt-0! mb-5 text-3xl font-semibold leading-tight tracking-tight md:text-4xl">Что приложить к запросу</h2>
          <ul class="mb-8 grid list-none gap-4 p-0 text-base leading-relaxed text-ink2">
            <li v-for="item in attachments" :key="item" class="flex gap-3">
              <span aria-hidden="true" class="mt-2.5 h-1.5 w-1.5 shrink-0 bg-flame" />
              <span>{{ item }}</span>
            </li>
          </ul>
          <p class="m-0 rounded-card border border-light bg-white p-5 text-sm leading-relaxed text-ink2">
            Для запроса цены до публикации достаточно приложить ТЗ и указать срок ответа —
            остальное уточним по ходу переписки.
          </p>
          <p v-if="site" class="m-0 mt-6 text-sm leading-relaxed text-steel">{{ site.priceDisclaimer }}</p>
        </div>

        <div>
          <TenderLeadForm :phone="site?.phone ?? null" />
        </div>
      </div>
    </section>
  </article>
</template>
