<script setup lang="ts">
import type { FetchError } from "ofetch";
import type { AdminProductDto } from "~/types/admin-catalog";
import {
  emptyProductForm,
  productFormBody,
  productFormFrom,
  type ProductForm,
} from "~/utils/admin-catalog-forms";

/**
 * Товар: отдельная карточка, чтобы можно было править несколько товаров
 * подряд, не теряя несохранённые изменения в соседних.
 */
const props = defineProps<{
  product: AdminProductDto | null;
  categories: Array<{ id: string; title: string; parentId: string | null; parentTitle?: string | null }>;
  /** Категория по умолчанию для нового товара (со страницы категории). */
  categoryId?: string | null;
}>();

const emit = defineEmits<{
  saved: [mode: "created" | "updated"];
  removed: [];
}>();

const form = ref<ProductForm>(
  props.product ? productFormFrom(props.product) : emptyProductForm(
    props.categories.find((item) => item.id === props.categoryId)?.parentId ? props.categoryId ?? null : null,
  ),
);
const removeError = ref<string | null>(null);
const { fieldErrors, formError, pending, submit, errorFor } = useAdminForm();

const title = computed(() =>
  props.product ? `${props.product.brand} ${props.product.model}` : "Новый товар",
);

const productCategories = computed(() => props.categories.filter((item) => item.parentId));

async function save() {
  const body = productFormBody(form.value);
  const isNew = !props.product;

  const result = await submit<{ product: AdminProductDto }>(() =>
    isNew
      ? $fetch("/api/admin/catalog/products", { method: "POST", body })
      : $fetch(`/api/admin/catalog/products/${props.product?.id}`, { method: "PATCH", body }),
  );

  if (!result) return;

  form.value = productFormFrom(result.product);
  emit("saved", isNew ? "created" : "updated");
}

async function remove() {
  if (!props.product || !import.meta.client) return;
  if (!window.confirm(`Удалить товар «${title.value}»? Характеристики тоже удалятся.`)) return;

  removeError.value = null;

  try {
    await $fetch(`/api/admin/catalog/products/${props.product.id}`, { method: "DELETE" });
    emit("removed");
  } catch (err) {
    const fetchError = err as FetchError<{ message?: string }>;
    removeError.value = fetchError.data?.message ?? "Не удалось удалить товар";
  }
}
</script>

<template>
  <div class="admin-subcard">
    <div class="admin-subcard__head">
      <h3 class="admin-subcard__title">
        {{ title }}
        <span v-if="product && !product.isPublished" class="admin-badge admin-badge--off">не опубликован</span>
      </h3>
      <div class="table__actions">
        <NuxtLink v-if="product" :to="`/admin/catalog/products/${product.id}`" class="button button--ghost">Отдельная страница</NuxtLink>
        <button type="button" class="button" :disabled="pending" @click="save">
          {{ pending ? "Сохраняем…" : "Сохранить" }}
        </button>
        <button
          v-if="product"
          type="button"
          class="button button--ghost button--danger"
          :disabled="pending"
          @click="remove"
        >
          Удалить
        </button>
      </div>
    </div>

    <form class="admin-form" novalidate @submit.prevent="save">
      <div class="admin-form__grid">
        <AdminField
          label="Категория"
          :error="fieldErrors.categoryId"
          hint="Выберите вложенную категорию. Без категории товар сохраняется только как черновик."
        >
          <select v-model="form.categoryId" class="field__input" name="categoryId">
            <option :value="null">Без категории</option>
            <option v-for="item in productCategories" :key="item.id" :value="item.id">
              {{ item.parentTitle ? `${item.parentTitle} → ` : "" }}{{ item.title }}
            </option>
          </select>
        </AdminField>
        <AdminField label="Код товара в URL" :error="fieldErrors.slug" hint="Например, cat-320. Адрес: /arenda-cat-320-v-город. Пустой при создании — из марки и модели.">
          <input v-model="form.slug" class="field__input" type="text" name="slug" autocomplete="off">
        </AdminField>
        <AdminField label="Марка" :error="fieldErrors.brand" hint="JCB">
          <input v-model="form.brand" class="field__input" type="text" name="brand" autocomplete="off">
        </AdminField>

        <AdminField label="Модель" :error="fieldErrors.model" hint="3CX">
          <input v-model="form.model" class="field__input" type="text" name="model" autocomplete="off">
        </AdminField>

        <AdminField label="Цена за смену, ₽" :error="fieldErrors.pricePerShift">
          <input v-model="form.pricePerShift" class="field__input" type="text" inputmode="decimal" name="pricePerShift">
        </AdminField>

        <AdminField label="Цена за час, ₽" :error="fieldErrors.pricePerHour">
          <input v-model="form.pricePerHour" class="field__input" type="text" inputmode="decimal" name="pricePerHour">
        </AdminField>

        <AdminField label="Порядок" :error="fieldErrors.sortOrder">
          <input v-model.number="form.sortOrder" class="field__input" type="number" min="0" step="10" name="sortOrder">
        </AdminField>
      </div>

      <AdminField label="Краткое описание" :error="fieldErrors.shortDesc" hint="До 600 символов: для каких задач подходит этот товар">
        <textarea v-model="form.shortDesc" class="field__input field__textarea" name="shortDesc" rows="3" maxlength="600" />
      </AdminField>

      <AdminGalleryField
        v-model="form.photos"
        label="Фотографии товара"
        :error="errorFor('photos')"
        hint="Порядок в списке — порядок в карточке товара"
      />

      <div class="field">
        <span class="field__label">Характеристики</span>
        <AdminSpecsEditor v-model="form.specs" />
        <span v-if="errorFor('specs')" class="field__error">{{ errorFor("specs") }}</span>
      </div>

      <label class="field field--check">
        <input v-model="form.isPublished" type="checkbox" name="isPublished">
        <span class="field__label">Опубликован на сайте</span>
      </label>

      <p v-if="formError" class="admin-form__error" role="alert">{{ formError }}</p>
      <p v-if="removeError" class="admin-form__error">{{ removeError }}</p>
    </form>
  </div>
</template>
