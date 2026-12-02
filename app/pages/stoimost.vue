<script setup lang="ts">
import type { HomeDto, ProductCardDto } from "~/types/catalog";
import { formatPrice } from "~/utils/price";

const { data: site } = await useSite();
const { data: home } = await useAsyncData<HomeDto>("prices-page", () => $fetch<HomeDto>("/api/home"), {
  default: () => ({ categories: [], products: [], services: [], advantages: [], steps: [], stats: [], faq: [], about: null }),
});

const categoriesBySlug = computed(() => {
  const map = new Map<string, { title: string; href: string }>();
  for (const root of home.value?.categories ?? []) {
    map.set(root.slug, { title: root.title, href: root.href });
    for (const child of root.children) map.set(child.slug, { title: child.title, href: child.href });
  }
  return map;
});

interface PriceGroup {
  slug: string;
  title: string;
  href: string;
  products: ProductCardDto[];
}

const groups = computed<PriceGroup[]>(() => {
  const map = new Map<string, PriceGroup>();
  for (const product of home.value?.products ?? []) {
    const slug = product.categorySlug ?? "";
    let group = map.get(slug);
    if (!group) {
      const category = slug ? categoriesBySlug.value.get(slug) : undefined;
      group = {
        slug: slug || "other",
        title: category?.title ?? product.categoryTitle ?? "Прочая техника",
        href: category?.href ?? "/catalog",
        products: [],
      };
      map.set(slug, group);
    }
    group.products.push(product);
  }
  return [...map.values()];
});

const city = computed(() => site.value?.city.nameIn ?? "Москве");
usePageSeo({
  title: `Стоимость аренды спецтехники в ${city.value} — цены на модели`,
  description: `Цены на аренду моделей спецтехники в ${city.value}: стоимость за час и смену. Если тариф не указан, уточните цену у менеджера.`,
  path: "/stoimost",
});
</script>

<template>
  <div>
    <SiteBreadcrumbs :items="[{ name: 'Главная', path: '/' }, { name: 'Стоимость' }]" />
    <h1>Стоимость аренды спецтехники</h1>
    <p class="lead">Цены на конкретные модели сгруппированы по категориям техники. Тариф зависит от комплектации, срока и адреса подачи.</p>

    <div v-if="groups.length" class="mt-8 space-y-10">
      <section v-for="group in groups" :key="group.slug" :aria-labelledby="`price-${group.slug}`">
        <h2 :id="`price-${group.slug}`" class="mb-4 mt-0 text-xl font-bold">
          <NuxtLink :to="group.href">{{ group.title }}</NuxtLink>
        </h2>
        <div class="overflow-x-auto rounded-card border border-light">
          <table class="w-full min-w-[36rem] table-fixed border-collapse text-left text-sm">
            <colgroup>
              <col class="w-1/2">
              <col class="w-1/4">
              <col class="w-1/4">
            </colgroup>
            <thead class="bg-surface-soft text-muted">
              <tr><th class="p-3 font-semibold">Модель</th><th class="p-3 font-semibold">За час</th><th class="p-3 font-semibold">За смену</th></tr>
            </thead>
            <tbody>
              <tr v-for="product in group.products" :key="product.id" class="border-t border-light">
                <td class="p-3"><NuxtLink :to="product.href">{{ product.brand }} {{ product.model }}</NuxtLink></td>
                <td class="p-3">{{ product.pricePerHour ? formatPrice(product.pricePerHour) : 'По запросу' }}</td>
                <td class="p-3">{{ product.pricePerShift ? formatPrice(product.pricePerShift) : 'По запросу' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
    <p v-else class="mt-6 rounded-card border border-light bg-surface p-5 text-muted">Цены и модели уточняйте у менеджера — каталог моделей пока не опубликован.</p>
    <p class="mt-8 text-sm text-muted">{{ site?.priceDisclaimer ?? 'Стоимость и наличие подтверждает менеджер.' }}</p>
    <CtaBlock v-if="site" :phone="site.phone" title="Нужен точный расчёт?" text="Уточним тариф, сроки и стоимость доставки до объекта." />
  </div>
</template>
