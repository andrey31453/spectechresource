<script setup lang="ts">
import type { AdminCategoryListItemDto, AdminProductDto } from "~/types/admin-catalog";
import { cityUrlSlug } from "#shared/utils/catalog-urls";

definePageMeta({ layout: "admin", key: route => route.path });
useSeoMeta({ title: "Товар · админка", robots: "noindex, nofollow" });
const route = useRoute();
const requestFetch = useRequestFetch();
const { data, error, refresh } = await useAsyncData(
  () => `admin-product-${route.params.id}`,
  async () => {
    const [product, categories] = await Promise.all([
      requestFetch<{ product: AdminProductDto }>(`/api/admin/catalog/products/${route.params.id}`),
      requestFetch<{ categories: AdminCategoryListItemDto[] }>("/api/admin/catalog/categories"),
    ]);
    return { product: product.product, categories: categories.categories };
  },
);
throwIfError(error.value);
if (!data.value?.product) throw createError({ statusCode: 404, message: "Товар не найден" });
const notice = ref("");
async function saved() {
  notice.value = "Товар сохранён";
  await refresh();
}

const { data: site } = await useSite();

/** Публичный адрес товара: /arenda-{код}-{город}. */
const publicUrl = computed(() => {
  const product = data.value?.product;
  if (!product || !site.value) return null;

  return productPath(product.slug, cityUrlSlug(site.value.city));
});
</script>

<template>
  <div v-if="data" class="admin-page">
    <div class="admin-page__head">
      <div>
        <div class="admin-breadcrumbs"><NuxtLink to="/admin/catalog">Каталог</NuxtLink><span>/</span><span>{{ data.product.category?.title ?? "Без категории" }}</span></div>
        <h1 class="admin-page__title">{{ data.product.brand }} {{ data.product.model }}</h1>
      </div>
      <a
        v-if="publicUrl && data.product.isPublished"
        :href="publicUrl"
        class="button button--ghost"
        target="_blank"
        rel="noopener"
      >Открыть на сайте</a>
    </div>
    <p v-if="notice" class="admin-notice" role="status">{{ notice }}</p>
    <AdminProductCard :product="data.product" :categories="data.categories" @saved="saved" @removed="navigateTo('/admin/catalog/products')" />
  </div>
</template>
