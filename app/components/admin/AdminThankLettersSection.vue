<script setup lang="ts">
import type { FetchError } from "ofetch";
import type { AdminThankLetterDto } from "~/types/admin-content";
import {
  emptyThankLetterForm,
  thankLetterFormBody,
  thankLetterFormFrom,
  type ThankLetterForm,
} from "~/utils/admin-content-forms";

defineProps<{ items: AdminThankLetterDto[] }>();

const emit = defineEmits<{ saved: [] }>();

const form = ref<ThankLetterForm>(emptyThankLetterForm());
const editingId = ref<string | null>(null);
const formOpen = ref(false);
const notice = ref<string | null>(null);
const removeError = ref<string | null>(null);

const { fieldErrors, formError, pending, submit } = useAdminForm();

function openCreate() {
  form.value = emptyThankLetterForm();
  editingId.value = null;
  formOpen.value = true;
  notice.value = null;
  removeError.value = null;
}

function openEdit(item: AdminThankLetterDto) {
  form.value = thankLetterFormFrom(item);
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
  const body = thankLetterFormBody(form.value);
  const isEdit = Boolean(editingId.value);

  const result = await submit(() =>
    isEdit
      ? $fetch(`/api/admin/content/letters/${editingId.value}`, { method: "PATCH", body })
      : $fetch("/api/admin/content/letters", { method: "POST", body }),
  );

  if (!result) return;

  notice.value = isEdit ? "Письмо сохранено" : "Письмо добавлено";
  closeForm();
  emit("saved");
}

async function remove(item: AdminThankLetterDto) {
  if (!import.meta.client) return;
  if (!window.confirm(`Удалить письмо «${item.title}»? Действие необратимо.`)) return;

  removeError.value = null;
  notice.value = null;

  try {
    await $fetch(`/api/admin/content/letters/${item.id}`, { method: "DELETE" });
    notice.value = "Письмо удалено";
    if (editingId.value === item.id) closeForm();
    emit("saved");
  } catch (error) {
    const fetchError = error as FetchError<{ message?: string }>;
    removeError.value = fetchError.data?.message ?? "Не удалось удалить письмо";
  }
}
</script>

<template>
  <div class="admin-subcard">
    <div class="admin-subcard__head">
      <div>
        <h2 class="admin-subcard__title">Благодарственные письма</h2>
        <p class="admin-page__lead">Сканы или карточки в блоке «Благодарственные письма» на странице «О компании».</p>
      </div>
      <button type="button" class="button" @click="openCreate">+ Письмо</button>
    </div>

    <p v-if="notice" class="admin-notice">{{ notice }}</p>
    <p v-if="removeError" class="admin-form__error">{{ removeError }}</p>

    <div v-if="formOpen" class="admin-form__section">
      <form class="admin-form" novalidate @submit.prevent="save">
        <div class="admin-form__grid">
          <AdminField label="Заголовок" :error="fieldErrors.title">
            <input v-model="form.title" class="field__input" type="text" name="title" autocomplete="off">
          </AdminField>

          <AdminField label="Компания" :error="fieldErrors.company">
            <input v-model="form.company" class="field__input" type="text" name="company" autocomplete="off">
          </AdminField>

          <AdminField label="Подписант" :error="fieldErrors.person">
            <input v-model="form.person" class="field__input" type="text" name="person" autocomplete="off">
          </AdminField>

          <AdminField
            label="Дата письма"
            :error="fieldErrors.letterDate"
            hint="Словами: «12 октября 2025»"
          >
            <input v-model="form.letterDate" class="field__input" type="text" name="letterDate" autocomplete="off">
          </AdminField>

          <AdminField label="Порядок" :error="fieldErrors.sortOrder" hint="Меньше — выше в списке">
            <input v-model.number="form.sortOrder" class="field__input" type="number" min="0" step="10" name="sortOrder">
          </AdminField>
        </div>

        <AdminField label="Краткий текст письма" :error="fieldErrors.excerpt">
          <textarea v-model="form.excerpt" class="field__input field__textarea" name="excerpt" rows="4" />
        </AdminField>

        <AdminImageField
          v-model="form.image"
          label="Скан письма"
          :error="fieldErrors.image"
          hint="Фото или скан письма; если файла нет, на сайте покажется текстовая карточка"
        />

        <label class="field field--check">
          <input v-model="form.isPublished" type="checkbox" name="isPublished">
          <span class="field__label">Опубликовано на сайте</span>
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
            <th>Письмо</th>
            <th>Порядок</th>
            <th>Публикация</th>
            <th>Действия</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in items" :key="item.id">
            <td>
              <strong>{{ item.title }}</strong>
              <div class="muted">{{ item.company }}</div>
              <div v-if="item.letterDate" class="muted">{{ item.letterDate }}</div>
            </td>
            <td>{{ item.sortOrder }}</td>
            <td>
              <span :class="['admin-badge', item.isPublished ? 'admin-badge--on' : 'admin-badge--off']">
                {{ item.isPublished ? "опубликовано" : "черновик" }}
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
            <td colspan="4" class="muted">Писем пока нет — добавьте первое.</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
