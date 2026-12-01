<script setup lang="ts">
import type { AdminCategoryListItemDto, AdminProductDto } from "~/types/admin-catalog";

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

/** Публичный адрес товара — путь его категории плюс код товара. */
const publicUrl = computed(() => {
  const product = data.value?.product;
  if (!product?.categoryId) return null;

  const byId = new Map((data.value?.categories ?? []).map((item) => [item.id, item]));
  const chain: string[] = [];
  let current = byId.get(product.categoryId);

  // Дерево не может быть бесконечным; на случай испорченных данных ограничиваемся 10 уровнями.
  for (let depth = 0; current && depth < 10; depth += 1) {
    chain.unshift(current.slug);
    current = current.parentId ? byId.get(current.parentId) : undefined;
  }

  return productPath(chain, product.slug);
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
