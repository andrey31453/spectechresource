<script setup lang="ts">
import type { FetchError } from "ofetch";
import type { AdminReviewDto } from "~/types/admin-content";
import {
  emptyReviewForm,
  reviewFormBody,
  reviewFormFrom,
  type ReviewForm,
} from "~/utils/admin-content-forms";

defineProps<{ items: AdminReviewDto[] }>();

const emit = defineEmits<{ saved: [] }>();

const form = ref<ReviewForm>(emptyReviewForm());
const editingId = ref<string | null>(null);
const formOpen = ref(false);
const notice = ref<string | null>(null);
const removeError = ref<string | null>(null);

const { fieldErrors, formError, pending, submit } = useAdminForm();

function openCreate() {
  form.value = emptyReviewForm();
  editingId.value = null;
  formOpen.value = true;
  notice.value = null;
  removeError.value = null;
}

function openEdit(item: AdminReviewDto) {
  form.value = reviewFormFrom(item);
  editingId.value = item.id;
  formOpen.value = true;
  notice.value = null;
  removeError.value = null;
}

function closeForm() {
  formOpen.value = false;
  editingId.value = null;
}

async function save() {
  const body = reviewFormBody(form.value);
  const isEdit = Boolean(editingId.value);

  const result = await submit(() =>
    isEdit
      ? $fetch(`/api/admin/content/reviews/${editingId.value}`, { method: "PATCH", body })
      : $fetch("/api/admin/content/reviews", { method: "POST", body }),
  );

  if (!result) return;

  notice.value = isEdit ? "Отзыв сохранён" : "Отзыв добавлен";
  closeForm();
  emit("saved");
}

async function remove(item: AdminReviewDto) {
  if (!import.meta.client) return;
  if (!window.confirm(`Удалить отзыв «${item.author}»? Действие необратимо.`)) return;

  removeError.value = null;
  notice.value = null;

  try {
    await $fetch(`/api/admin/content/reviews/${item.id}`, { method: "DELETE" });
    notice.value = "Отзыв удалён";
    if (editingId.value === item.id) closeForm();
    emit("saved");
  } catch (error) {
    const fetchError = error as FetchError<{ message?: string }>;
    removeError.value = fetchError.data?.message ?? "Не удалось удалить отзыв";
  }
}
</script>

<template>
  <div class="admin-subcard">
    <div class="admin-subcard__head">
      <div>
        <h2 class="admin-subcard__title">Отзывы</h2>
        <p class="admin-page__lead">Карточки в блоке «Отзывы» на странице «О компании».</p>
      </div>
      <button type="button" class="button" @click="openCreate">+ Отзыв</button>
    </div>

    <p v-if="notice" class="admin-notice">{{ notice }}</p>
    <p v-if="removeError" class="admin-form__error">{{ removeError }}</p>

    <div v-if="formOpen" class="admin-form__section">
      <form class="admin-form" novalidate @submit.prevent="save">
        <div class="admin-form__grid">
          <AdminField label="Автор" :error="fieldErrors.author">
            <input v-model="form.author" class="field__input" type="text" name="author" autocomplete="off">
          </AdminField>

          <AdminField label="Компания" :error="fieldErrors.company">
            <input v-model="form.company" class="field__input" type="text" name="company" autocomplete="off">
          </AdminField>

          <AdminField label="Должность" :error="fieldErrors.position">
            <input v-model="form.position" class="field__input" type="text" name="position" autocomplete="off">
          </AdminField>

          <AdminField
            label="Оценка"
            :error="fieldErrors.rating"
            hint="Целое число от 1 до 5"
          >
            <input v-model.number="form.rating" class="field__input" type="number" min="1" max="5" step="1" name="rating">
          </AdminField>

          <AdminField
            label="Источник"
            :error="fieldErrors.source"
            hint="Яндекс Карты, 2ГИС, письмо"
          >
            <input v-model="form.source" class="field__input" type="text" name="source" autocomplete="off">
          </AdminField>

          <AdminField
            label="Дата отзыва"
            :error="fieldErrors.reviewDate"
            hint="Словами: «октябрь 2025»"
          >
            <input v-model="form.reviewDate" class="field__input" type="text" name="reviewDate" autocomplete="off">
          </AdminField>

          <AdminField label="Порядок" :error="fieldErrors.sortOrder" hint="Меньше — выше в списке">
            <input v-model.number="form.sortOrder" class="field__input" type="number" min="0" step="10" name="sortOrder">
          </AdminField>
        </div>

        <AdminField label="Текст отзыва" :error="fieldErrors.text">
          <textarea v-model="form.text" class="field__input field__textarea" name="text" rows="5" />
        </AdminField>

        <label class="field field--check">
          <input v-model="form.isPublished" type="checkbox" name="isPublished">
          <span class="field__label">Опубликован на сайте</span>
        </label>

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
            <th>Отзыв</th>
            <th>Оценка</th>
            <th>Порядок</th>
            <th>Публикация</th>
            <th>Действия</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in items" :key="item.id">
            <td>
              <strong>{{ item.author }}</strong>
              <div v-if="item.company || item.position" class="muted">
                {{ [item.company, item.position].filter(Boolean).join(" · ") }}
              </div>
              <div class="muted">{{ item.text }}</div>
            </td>
            <td>{{ item.rating }} / 5</td>
            <td>{{ item.sortOrder }}</td>
            <td>
              <span :class="['admin-badge', item.isPublished ? 'admin-badge--on' : 'admin-badge--off']">
                {{ item.isPublished ? "опубликован" : "черновик" }}
              </span>
            </td>
            <td>
              <div class="table__actions">
                <button type="button" class="button button--ghost button--small" @click="openEdit(item)">
                  Изменить
                </button>
                <button type="button" class="button button--ghost button--small button--danger" @click="remove(item)">
                  Удалить
                </button>
              </div>
            </td>
          </tr>
          <tr v-if="items.length === 0">
            <td colspan="5" class="muted">Отзывов пока нет — добавьте первый.</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
