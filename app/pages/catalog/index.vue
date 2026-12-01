<script setup lang="ts">
import type { CategoryCardDto } from "~/types/catalog";
import { formatPriceFrom } from "~/utils/price";

const { data: site } = await useSite();
const { data, error } = await useFetch<CategoryCardDto[]>("/api/catalog", { key: "catalog-index" });
throwIfError(error.value);

const city = computed(() => site.value?.city ?? { slug: "moskva", name: "Москва", nameIn: "Москве" });

const all = computed(() => data.value ?? []);
const roots = computed(() => all.value.filter((category) => category.parentId === null));
const childrenOf = (id: string) => all.value.filter((category) => category.parentId === id);

usePageSeo({
  title: `Каталог спецтехники в ${city.value.nameIn} — аренда техники`,
  description: `Каталог аренды спецтехники в ${city.value.nameIn}: землеройная, погрузочная, подъёмная, дорожно-ремонтная и коммунальная техника. Цены за смену, договор с юрлицами.`,
  path: "/catalog",
});
</script>

<template>
  <div v-if="data">
    <SiteBreadcrumbs :items="[{ name: 'Главная', path: '/' }, { name: 'Каталог' }]" />

    <h1>Каталог спецтехники</h1>
    <p class="lead">
      Весь парк техники с ценами и характеристиками. Выберите категорию, чтобы посмотреть модели и условия аренды.
    </p>

    <section
      v-for="root in roots"
      :key="root.id"
      class="section"
      :aria-labelledby="`catalog-${root.slug}`"
    >
      <h2 :id="`catalog-${root.slug}`" class="mb-4 mt-0 text-2xl font-bold">
        <NuxtLink :to="root.href">{{ root.title }}</NuxtLink>
      </h2>
      <p v-if="root.description" class="mb-5 max-w-3xl text-muted">{{ root.description }}</p>
      <ul v-if="childrenOf(root.id).length" class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <li v-for="child in childrenOf(root.id)" :key="child.id">
          <NuxtLink :to="child.href" class="card">
            <span class="card__title">{{ child.title }}</span>
            <span class="card__meta">{{ formatPriceFrom(child.priceFrom, child.priceUnit) }}</span>
          </NuxtLink>
        </li>
      </ul>
      <p v-else class="text-muted">Модели этой категории — на её странице.</p>
    </section>

    <p v-if="!roots.length" class="mt-6 rounded-card border border-light bg-surface p-5 text-muted">
      Каталог пока не опубликован.
    </p>

    <CtaBlock v-if="site" :phone="site.phone" />
  </div>
</template>
