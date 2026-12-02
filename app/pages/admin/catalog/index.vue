<script setup lang="ts">
import type { FetchError } from "ofetch";
import type { AdminCategoryDto, AdminCategoryListItemDto } from "~/types/admin-catalog";
import {
  categoryFormBody,
  categoryFormFrom,
  emptyCategoryForm,
  type CategoryForm,
} from "~/utils/admin-catalog-forms";

definePageMeta({ layout: "admin" });

useSeoMeta({
  title: "Категории · админка",
  robots: "noindex, nofollow",
});

const requestFetch = useRequestFetch();

const { data, error, refresh } = await useAsyncData("admin-categories", () =>
  requestFetch<{ categories: AdminCategoryListItemDto[] }>("/api/admin/catalog/categories"),
);
throwIfError(error.value);

const categories = computed(() => data.value?.categories ?? []);

const form = ref<CategoryForm>(emptyCategoryForm());
const editingId = ref<string | null>(null);
const formOpen = ref(false);
const formLoading = ref(false);
const notice = ref<string | null>(null);
const removeError = ref<string | null>(null);

const { fieldErrors, formError, pending, submit } = useAdminForm();

/** Список отдаёт только основные поля — карточку для формы читаем отдельно. */
async function openEdit(category: AdminCategoryListItemDto) {
  if (formLoading.value) return;

  formLoading.value = true;
  notice.value = null;
  removeError.value = null;

  try {
    const response = await $fetch<{ category: AdminCategoryDto }>(`/api/admin/catalog/categories/${category.id}`);
    form.value = categoryFormFrom(response.category);
    editingId.value = category.id;
    formOpen.value = true;
  } catch (err) {
    const fetchError = err as FetchError<{ message?: string }>;
    removeError.value = fetchError.data?.message ?? "Не удалось открыть категорию";
  } finally {
    formLoading.value = false;
  }
}

function openCreate() {
  form.value = emptyCategoryForm();
  editingId.value = null;
  formOpen.value = true;
  notice.value = null;
  removeError.value = null;
}

function closeForm() {
  formOpen.value = false;
  editingId.value = null;
  removeError.value = null;
}

async function save() {
  const body = categoryFormBody(form.value);
  const isEdit = Boolean(editingId.value);

  const result = await submit(() =>
    isEdit
      ? $fetch(`/api/admin/catalog/categories/${editingId.value}`, { method: "PATCH", body })
      : $fetch("/api/admin/catalog/categories", { method: "POST", body }),
  );

  if (!result) return;

  notice.value = isEdit ? "Категория сохранена" : "Категория создана";
  closeForm();
  await refresh();
}

async function remove(category: AdminCategoryListItemDto) {
  if (!import.meta.client) return;
  if (!window.confirm(`Удалить категорию «${category.title}»? Действие необратимо.`)) return;

  removeError.value = null;

  try {
    await $fetch(`/api/admin/catalog/categories/${category.id}`, { method: "DELETE" });
    notice.value = "Категория удалена";
    if (editingId.value === category.id) closeForm();
    await refresh();
  } catch (err) {
    const fetchError = err as FetchError<{ message?: string }>;
    removeError.value = fetchError.data?.message ?? "Не удалось удалить категорию";
  }
}
</script>

<template>
  <div class="admin-page">
    <div class="admin-page__head">
      <div>
        <div class="admin-breadcrumbs">
          <NuxtLink to="/admin">Админка</NuxtLink>
          <span>/</span>
          <span>Каталог</span>
        </div>
        <h1 class="admin-page__title">Категории каталога</h1>
        <p class="admin-page__lead">
          Категория — раздел каталога: корневой или вложенный в другую. Публичный адрес
          у всех плоский: <code>/arenda-код-v-город</code>. Товары и похожие категории открываются внутри категории.
        </p>
      </div>
      <div class="admin-page__actions">
        <NuxtLink to="/admin/catalog/products" class="button button--ghost">Все товары</NuxtLink>
        <button type="button" class="button" @click="openCreate">+ Категория</button>
      </div>
    </div>

    <p v-if="notice" class="admin-notice">{{ notice }}</p>
    <p v-if="removeError" class="admin-form__error">{{ removeError }}</p>

    <div v-if="formOpen" class="admin-subcard">
      <div class="admin-subcard__head">
        <h2 class="admin-subcard__title">{{ editingId ? "Правка категории" : "Новая категория" }}</h2>
        <button type="button" class="button button--ghost button--small" @click="closeForm">Закрыть</button>
      </div>

      <form class="admin-form" novalidate @submit.prevent="save">
        <AdminCategoryFields
          v-model="form"
          :categories="categories"
          :errors="fieldErrors"
          :exclude-id="editingId ?? undefined"
        />

        <p v-if="formError" class="admin-form__error" role="alert">{{ formError }}</p>

        <div class="admin-form__actions">
          <button type="submit" class="button" :disabled="pending">
            {{ pending ? "Сохраняем…" : "Сохранить" }}
          </button>
          <button type="button" class="button button--ghost" @click="closeForm">Отмена</button>
        </div>
      </form>
    </div>

    <div class="table-wrap">
      <table class="table">
        <thead>
          <tr>
            <th>Категория</th>
            <th>Код</th>
            <th>Родитель</th>
            <th>Подкатегорий</th>
            <th>Товаров</th>
            <th>Порядок</th>
            <th>Публикация</th>
            <th>Действия</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="category in categories" :key="category.id">
            <td>
              <strong>{{ category.title }}</strong>
              <div v-if="category.nameGenitive" class="muted">{{ category.nameGenitive }}</div>
            </td>
            <td><code>{{ category.slug }}</code></td>
            <td>
              <span v-if="category.parentTitle">{{ category.parentTitle }}</span>
              <span v-else class="muted">корневая</span>
            </td>
            <td>{{ category.childrenCount }}</td>
            <td>{{ category.productsCount }}</td>
            <td>{{ category.sortOrder }}</td>
            <td>
              <span :class="['admin-badge', category.isPublished ? 'admin-badge--on' : 'admin-badge--off']">
                {{ category.isPublished ? "опубликована" : "черновик" }}
              </span>
            </td>
            <td>
              <div class="table__actions">
                <NuxtLink :to="`/admin/catalog/${category.id}`" class="button button--ghost button--small">
                  Открыть
                </NuxtLink>
                <button
                  type="button"
                  class="button button--ghost button--small"
                  :disabled="formLoading"
                  @click="openEdit(category)"
                >
                  Изменить
                </button>
                <button
                  type="button"
                  class="button button--ghost button--small button--danger"
                  @click="remove(category)"
                >
                  Удалить
                </button>
              </div>
            </td>
          </tr>
          <tr v-if="categories.length === 0">
            <td colspan="8" class="muted">Категорий пока нет — создайте первую.</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
