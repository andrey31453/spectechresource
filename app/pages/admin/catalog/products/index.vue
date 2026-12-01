<script setup lang="ts">
import type { AdminCategoryListItemDto, AdminProductDto } from "~/types/admin-catalog";

definePageMeta({ layout: "admin" });
useSeoMeta({ title: "Товары каталога · админка", robots: "noindex, nofollow" });

const requestFetch = useRequestFetch();
const status = ref("unpublished");
const { data, error, refresh } = await useAsyncData(
  () => `admin-products-${status.value}`,
  async () => {
    const [products, categories] = await Promise.all([
      requestFetch<{ products: AdminProductDto[] }>(`/api/admin/catalog/products?status=${status.value}`),
      requestFetch<{ categories: AdminCategoryListItemDto[] }>("/api/admin/catalog/categories"),
    ]);
    return { products: products.products, categories: categories.categories };
  },
);
throwIfError(error.value);
const products = computed(() => data.value?.products ?? []);
const categories = computed(() => data.value?.categories ?? []);
const notice = ref("");
async function saved() { notice.value = "Товар сохранён"; await refresh(); }
async function removed() { notice.value = "Товар удалён"; await refresh(); }
</script>

<template>
  <div class="admin-page">
    <div class="admin-page__head">
      <div>
        <div class="admin-breadcrumbs"><NuxtLink to="/admin">Админка</NuxtLink><span>/</span><span>Каталог</span></div>
        <h1 class="admin-page__title">Товары каталога</h1>
        <p class="admin-page__lead">Здесь можно разобрать импортированные товары без категории. Они не показываются на сайте.</p>
      </div>
      <div class="admin-page__actions">
        <NuxtLink to="/admin/catalog" class="button button--ghost">К категориям</NuxtLink>
      </div>
    </div>
    <div class="admin-form__grid">
      <label class="field">
        <span class="field__label">Отбор</span>
        <select v-model="status" class="field__input">
          <option value="unpublished">Неопубликованные</option>
          <option value="published">Опубликованные</option>
          <option value="all">Все товары</option>
        </select>
      </label>
    </div>
    <p v-if="notice" class="admin-notice">{{ notice }}</p>
    <div class="admin-list">
      <AdminProductCard v-for="product in products" :key="product.id" :product="product" :categories="categories" @saved="saved" @removed="removed" />
      <p v-if="products.length === 0" class="admin-form__note">Товаров по этому отбору нет.</p>
    </div>
  </div>
</template>
