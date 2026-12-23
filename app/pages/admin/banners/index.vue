<script setup lang="ts">
import * as v from "valibot";
import { BannerCreateSchema } from "#shared/schemas/admin-banners";
import type { AdminBannerDto, AdminBannersDto } from "~/types/admin-banners";
import type { BannerSlide } from "~/types/banners";
definePageMeta({ layout: "admin" });
useSeoMeta({ title: "Баннеры · админка", robots: "noindex, nofollow" });
const requestFetch = useRequestFetch();
const { data, error, refresh } = await useAsyncData("admin-banners", () => requestFetch<AdminBannersDto>("/api/admin/banners"));
throwIfError(error.value);
function empty() { return { title: "", content: "", image: "", markerText: "", markerImage: "", sortOrder: 10, isPublished: true, onHome: false, categoryIds: [] as string[], pageIds: [] as string[], paths: [] as string[] }; }
const form = ref(empty());
const editingId = ref<string | null>(null);
const formOpen = ref(false);
const notice = ref("");
const preview = ref<BannerSlide | null>(null);
const { fieldErrors, formError, pending, submit, reset, errorFor } = useAdminForm();
/** Адреса вводятся строками; в форме храним массивом, разбираем при сохранении. */
const pathsRaw = ref("");
function parsePaths(value: string): string[] {
  return value.split(/[\n,]+/).map((item) => item.trim()).filter(Boolean);
}
function edit(item?: AdminBannerDto) {
  reset(); preview.value = null; editingId.value = item?.id ?? null;
  form.value = item ? { ...item, markerText: item.markerText || "", markerImage: item.markerImage || "", categoryIds: [...item.categoryIds], pageIds: [...item.pageIds], paths: [...item.paths] } : empty();
  pathsRaw.value = (item?.paths ?? []).join("\n");
  formOpen.value = true; notice.value = "";
}
async function save() {
  reset();
  form.value.paths = parsePaths(pathsRaw.value);
  const parsed = v.safeParse(BannerCreateSchema, form.value);
  if (!parsed.success) {
    for (const issue of parsed.issues) fieldErrors.value[issue.path?.map((part) => part.key).join(".") || "content"] = issue.message;
    return;
  }
  const result = await submit(() => editingId.value ? $fetch(`/api/admin/banners/${editingId.value}`, { method: "PATCH", body: parsed.output }) : $fetch("/api/admin/banners", { method: "POST", body: parsed.output }));
  if (result) { formOpen.value = false; notice.value = "Баннер сохранён"; await refresh(); }
}
async function remove(item: AdminBannerDto) {
  if (!window.confirm(`Удалить баннер «${item.title}»?`)) return;
  const result = await submit(() => $fetch(`/api/admin/banners/${item.id}`, { method: "DELETE" }));
  if (result) { if (editingId.value === item.id) formOpen.value = false; notice.value = "Баннер удалён"; await refresh(); }
}
async function showPreview() {
  const result = await submit(() => $fetch("/api/admin/banners/preview", { method: "POST", body: { content: form.value.content } }));
  if (result) preview.value = { id: "preview", title: form.value.title, image: form.value.image || "/landing/images/hero/aks-hero.webp", markerText: form.value.markerText || null, markerImage: form.value.markerImage || null, parts: result.parts };
}
const groups = computed(() => [
  { key: "categoryIds" as const, title: "Категории каталога", items: data.value?.categories || [] },
  { key: "pageIds" as const, title: "Страницы", items: data.value?.pages || [] },
]);
function targets(item: AdminBannerDto) {
  return [item.onHome ? "Главная" : "", ...item.paths.map((path) => `URL ${path}`), ...groups.value.flatMap((group) => group.items.filter((option) => item[group.key].includes(option.id)).map((option) => option.label))].filter(Boolean).join(", ");
}
</script>
<template>
  <div class="admin-page">
    <div class="admin-page__head"><div><NuxtLink to="/admin">Админка</NuxtLink><h1 class="admin-page__title">Баннеры</h1><p class="admin-page__lead">Один баннер на странице. Несколько назначенных слайдов сменяются каждые 7 секунд.</p></div><button type="button" class="button" :disabled="pending" @click="edit()">+ Баннер</button></div>
    <p v-if="notice" class="admin-notice" role="status">{{ notice }}</p>
    <p v-if="formError" class="admin-form__error" role="alert">{{ formError }}</p>
    <form v-if="formOpen" class="admin-form admin-subcard" novalidate @submit.prevent="save">
      <h2>{{ editingId ? 'Правка баннера' : 'Новый баннер' }}</h2>
      <AdminField label="Служебное название" :error="errorFor('title')"><input v-model="form.title" class="field__input" type="text"></AdminField>
      <AdminField label="Текст слева (markdown)" :error="errorFor('content')" hint="Заголовок: ## Текст. Отдельными строками: [badge:❄ ЗИМА] — сезонная плашка, [lead-button:Рассчитать стоимость] — кнопка формы. HTML не исполняется."><textarea v-model="form.content" class="field__input field__textarea" rows="10" /></AdminField>
      <AdminImageField v-model="form.image" label="Изображение баннера" :error="errorFor('image')" />
      <AdminField label="Порядок" :error="errorFor('sortOrder')"><input v-model.number="form.sortOrder" class="field__input" type="number" min="0" max="100000"></AdminField>
      <label><input v-model="form.isPublished" type="checkbox"> Опубликован</label>
      <fieldset><legend>Страницы показа</legend>
        <label><input v-model="form.onHome" type="checkbox"> Главная</label>
        <p v-if="errorFor('onHome')" class="field__error">{{ errorFor('onHome') }}</p>
        <details v-for="group in groups" :key="group.key" class="my-4"><summary>{{ group.title }} · {{ form[group.key].length }}</summary>
          <div class="grid gap-2 py-3"><label v-for="option in group.items" :key="option.id"><input v-model="form[group.key]" type="checkbox" :value="option.id"> {{ option.label }}</label></div>
          <p v-if="errorFor(group.key)" class="field__error">{{ errorFor(group.key) }}</p>
        </details>
        <AdminField label="Адреса показа (URL)" :error="errorFor('paths')" hint="Внутренние пути через запятую или с новой строки, например /zakupki. Без домена и без слэша в конце."><textarea v-model="pathsRaw" class="field__input field__textarea" rows="3" /></AdminField>
        <p class="field__hint">Можно выбирать черновики страниц: на сайте баннер появится после публикации страницы. Для товара должен быть опубликован и его раздел. Адрес показывается, если сама страница вызывает баннер (CMS-страницы и страница закупок).</p>
      </fieldset>
      <div class="admin-form__actions"><button class="button" type="submit" :disabled="pending">{{ pending ? 'Сохраняем…' : 'Сохранить' }}</button><button class="button button--ghost" type="button" :disabled="pending" @click="showPreview">Предпросмотр</button><button class="button button--ghost" type="button" :disabled="pending" @click="formOpen = false">Отмена</button></div>
      <BannerGallery v-if="preview" :slides="[preview]" preview />
    </form>
    <div class="table-wrap"><table class="table"><thead><tr><th>Баннер</th><th>Страницы</th><th>Порядок</th><th>Публикация</th><th>Действия</th></tr></thead><tbody>
      <tr v-for="item in data?.banners || []" :key="item.id"><td>{{ item.title }}</td><td>{{ targets(item) }}</td><td>{{ item.sortOrder }}</td><td>{{ item.isPublished ? 'Опубликован' : 'Черновик' }}</td><td><div class="table__actions"><button type="button" class="button button--ghost button--small" :disabled="pending" @click="edit(item)">Изменить</button><button type="button" class="button button--ghost button--small" :disabled="pending" @click="remove(item)">Удалить</button></div></td></tr>
      <tr v-if="!data?.banners.length"><td colspan="5">Баннеров пока нет. На главной показывается штатный баннер.</td></tr>
    </tbody></table></div>
  </div>
</template>
