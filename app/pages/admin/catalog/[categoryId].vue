<script setup lang="ts">
import type { AdminCategoryDto, AdminCategoryListItemDto, AdminProductDto } from "~/types/admin-catalog";
import { categoryFormBody, categoryFormFrom, type CategoryForm } from "~/utils/admin-catalog-forms";
import { cityUrlSlug } from "#shared/utils/catalog-urls";

definePageMeta({ layout: "admin" });

useSeoMeta({
  title: "Категория · админка",
  robots: "noindex, nofollow",
});

const route = useRoute();
const categoryId = computed(() => String(route.params.categoryId ?? ""));
const requestFetch = useRequestFetch();

const { data, error, refresh } = await useAsyncData(
  () => `admin-category-${categoryId.value}`,
  async () => {
    const [category, categories] = await Promise.all([
      requestFetch<{ category: AdminCategoryDto }>(`/api/admin/catalog/categories/${categoryId.value}`),
      requestFetch<{ categories: AdminCategoryListItemDto[] }>("/api/admin/catalog/categories"),
    ]);

    return { category: category.category, categories: categories.categories };
  },
);
throwIfError(error.value);

if (!data.value?.category) {
  throw createError({ statusCode: 404, message: "Категория не найдена" });
}

const { data: site } = await useSite();

const category = computed(() => data.value?.category ?? null);
const categories = computed(() => data.value?.categories ?? []);
const categoryUrl = computed(() => {
  if (!category.value || !site.value) return null;
  return categoryPath(category.value.slug, cityUrlSlug(site.value.city));
});

/** Подкатегории — категории, у которых родитель текущая. */
const children = computed(() => categories.value.filter((item) => item.parentId === categoryId.value));
const products = computed<AdminProductDto[]>(() => category.value?.products ?? []);

// ── Основные поля категории ──

const form = ref<CategoryForm>(categoryFormFrom(data.value.category));
const notice = ref<string | null>(null);
const { fieldErrors, formError, pending, submit } = useAdminForm();

async function saveCategory() {
  const body = categoryFormBody(form.value);

  const result = await submit(() =>
    $fetch(`/api/admin/catalog/categories/${categoryId.value}`, { method: "PATCH", body }),
  );

  if (!result) return;

  notice.value = "Категория сохранена";
  await refresh();
  if (data.value?.category) form.value = categoryFormFrom(data.value.category);
}

// ── Товары ──

/** Ключи новых (ещё не сохранённых) карточек: после создания карточки убираем. */
const newProductKeys = ref<number[]>([]);
const nextProductKey = ref(0);

function addProduct() {
  nextProductKey.value += 1;
  newProductKeys.value = [...newProductKeys.value, nextProductKey.value];
}

async function onProductSaved(mode: "created" | "updated") {
  if (mode === "created") newProductKeys.value = [];
  notice.value = mode === "created" ? "Товар добавлен" : "Товар сохранён";
  await refresh();
}

async function onProductRemoved() {
  notice.value = "Товар удалён";
  await refresh();
}

// ── «Похожие категории» ──

const relatedIds = ref<string[]>(data.value.category.related.map((item) => item.id));
const relatedSaving = ref(false);
const relatedError = ref<string | null>(null);

const relatedCandidates = computed(() => categories.value.filter((item) => item.id !== categoryId.value));

/** Выбранные в порядке вывода: id из связей может уже не быть в списке — не теряем его. */
const relatedSelected = computed(() => {
  const known = new Map<string, { id: string; title: string; slug: string }>();

  for (const item of relatedCandidates.value) {
    known.set(item.id, { id: item.id, title: item.title, slug: item.slug });
  }
  for (const item of data.value?.category.related ?? []) {
    if (!known.has(item.id)) known.set(item.id, { id: item.id, title: item.title, slug: item.slug });
  }

  return relatedIds.value
    .map((id) => known.get(id))
    .filter((item): item is { id: string; title: string; slug: string } => Boolean(item));
});

function isRelated(id: string) {
  return relatedIds.value.includes(id);
}

function toggleRelated(id: string) {
  relatedIds.value = isRelated(id)
    ? relatedIds.value.filter((item) => item !== id)
    : [...relatedIds.value, id];
}

function moveRelated(id: string, delta: number) {
  const index = relatedIds.value.indexOf(id);
  const target = index + delta;
  if (index === -1 || target < 0 || target >= relatedIds.value.length) return;

  const next = [...relatedIds.value];
  next.splice(index, 1);
  next.splice(target, 0, id);
  relatedIds.value = next;
}

async function saveRelated() {
  if (relatedSaving.value) return;

  relatedSaving.value = true;
  relatedError.value = null;

  try {
    await $fetch(`/api/admin/catalog/categories/${categoryId.value}/related`, {
      method: "PUT",
      body: { relatedIds: relatedIds.value },
    });
    notice.value = "Похожие категории сохранены";
    await refresh();
  } catch (err) {
    const fetchError = err as { data?: { message?: string } };
    relatedError.value = fetchError.data?.message ?? "Не удалось сохранить похожие категории";
  } finally {
    relatedSaving.value = false;
  }
}
</script>

<template>
  <div class="admin-catalog">
    <div class="admin-page">
      <div class="admin-page__head">
        <div>
          <div class="admin-breadcrumbs">
            <NuxtLink to="/admin">Админка</NuxtLink>
            <span>/</span>
            <NuxtLink to="/admin/catalog">Каталог</NuxtLink>
            <span>/</span>
            <span>{{ category?.title }}</span>
          </div>
          <h1 class="admin-page__title">{{ category?.title }}</h1>
          <p class="admin-page__lead">
            Адрес: <code>{{ categoryUrl ?? "—" }}</code>. Вложенность на адрес не влияет: он строится из кода категории и города.
          </p>
        </div>
        <div class="admin-page__actions">
          <NuxtLink to="/admin/catalog" class="button button--ghost">К категориям</NuxtLink>
        </div>
      </div>

      <p v-if="notice" class="admin-notice">{{ notice }}</p>

      <form class="admin-form" novalidate @submit.prevent="saveCategory">
        <AdminCategoryFields
          v-model="form"
          :categories="categories"
          :errors="fieldErrors"
          :exclude-id="categoryId"
        />

        <p v-if="formError" class="admin-form__error" role="alert">{{ formError }}</p>

        <div class="admin-form__actions">
          <button type="submit" class="button" :disabled="pending">
            {{ pending ? "Сохраняем…" : "Сохранить категорию" }}
          </button>
        </div>
      </form>
    </div>

    <div class="admin-page">
      <div class="admin-page__head">
        <div>
          <h2 class="admin-page__title">Подкатегории</h2>
          <p class="admin-page__lead">
            Вложенные категории нужны для группировки; каждая открывается по своему плоскому адресу <code>/arenda-код-v-город</code>.
          </p>
        </div>
        <div class="admin-page__actions">
          <NuxtLink to="/admin/catalog" class="button button--ghost">Управлять категориями</NuxtLink>
        </div>
      </div>

      <div v-if="children.length" class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>Категория</th>
              <th>Код</th>
              <th>Товаров</th>
              <th>Публикация</th>
              <th>Действия</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="child in children" :key="child.id">
              <td><strong>{{ child.title }}</strong></td>
              <td><code>{{ child.slug }}</code></td>
              <td>{{ child.productsCount }}</td>
              <td>
                <span :class="['admin-badge', child.isPublished ? 'admin-badge--on' : 'admin-badge--off']">
                  {{ child.isPublished ? "опубликована" : "черновик" }}
                </span>
              </td>
              <td>
                <NuxtLink :to="`/admin/catalog/${child.id}`" class="button button--ghost button--small">
                  Открыть
                </NuxtLink>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-else class="admin-form__note">Подкатегорий нет — категория на сайте покажет список своих товаров.</p>
    </div>

    <div class="admin-page">
      <div class="admin-page__head">
        <div>
          <h2 class="admin-page__title">Товары и характеристики</h2>
          <p class="admin-page__lead">
            Отдельные страницы товаров. Характеристики показываются в карточке товара.
          </p>
        </div>
        <div class="admin-page__actions">
          <button type="button" class="button" @click="addProduct">+ Товар</button>
        </div>
      </div>

      <div class="admin-list">
        <AdminProductCard
          v-for="product in products"
          :key="product.id"
          :product="product"
          :categories="categories"
          @saved="onProductSaved"
          @removed="onProductRemoved"
        />

        <AdminProductCard
          v-for="key in newProductKeys"
          :key="`new-${key}`"
          :product="null"
          :categories="categories"
          :category-id="categoryId"
          @saved="onProductSaved"
          @removed="onProductRemoved"
        />

        <p v-if="products.length === 0 && newProductKeys.length === 0" class="admin-form__note">
          Товаров пока нет — добавьте первый, чтобы на сайте появилась таблица.
        </p>
      </div>
    </div>

    <div class="admin-page">
      <div class="admin-page__head">
        <div>
          <h2 class="admin-page__title">Похожие категории</h2>
          <p class="admin-page__lead">
            Блок «Похожие категории» на странице. Порядок в списке выбранных — порядок вывода на сайте.
          </p>
        </div>
        <div class="admin-page__actions">
          <button type="button" class="button" :disabled="relatedSaving" @click="saveRelated">
            {{ relatedSaving ? "Сохраняем…" : "Сохранить перелинковку" }}
          </button>
        </div>
      </div>

      <p v-if="relatedError" class="admin-form__error" role="alert">{{ relatedError }}</p>

      <h3 class="admin-subcard__title">Выбрано: {{ relatedSelected.length }}</h3>
      <div v-if="relatedSelected.length" class="admin-related">
        <div v-for="(item, index) in relatedSelected" :key="item.id" class="admin-related__item admin-related__item--active">
          <span class="admin-related__title">{{ item.title }}</span>
          <code class="admin-related__slug">{{ item.slug }}</code>
          <div class="table__actions">
            <button
              type="button"
              class="button button--ghost button--small"
              title="Выше"
              :disabled="index === 0"
              @click="moveRelated(item.id, -1)"
            >
              ↑
            </button>
            <button
              type="button"
              class="button button--ghost button--small"
              title="Ниже"
              :disabled="index === relatedSelected.length - 1"
              @click="moveRelated(item.id, 1)"
            >
              ↓
            </button>
            <button type="button" class="button button--ghost button--small" @click="toggleRelated(item.id)">
              Убрать
            </button>
          </div>
        </div>
      </div>
      <p v-else class="admin-form__note">Пока ничего не выбрано — блок на сайте не показывается.</p>

      <h3 class="admin-subcard__title">Добавить из каталога</h3>
      <div class="admin-related">
        <label
          v-for="item in relatedCandidates"
          :key="item.id"
          :class="['admin-related__item', { 'admin-related__item--active': isRelated(item.id) }]"
        >
          <input type="checkbox" :checked="isRelated(item.id)" @change="toggleRelated(item.id)">
          <span class="admin-related__title">{{ item.title }}</span>
          <code class="admin-related__slug">{{ item.slug }}</code>
          <span
            :class="['admin-badge', item.isPublished ? 'admin-badge--on' : 'admin-badge--off']"
          >{{ item.isPublished ? "опубликована" : "черновик" }}</span>
        </label>
        <p v-if="relatedCandidates.length === 0" class="admin-form__note">Других категорий в каталоге нет.</p>
      </div>
    </div>
  </div>
</template>
