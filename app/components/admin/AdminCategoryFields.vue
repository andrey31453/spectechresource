<script setup lang="ts">
import { PRICE_UNITS, PRICE_UNIT_LABELS } from "#shared/schemas/catalog";
import type { CategoryForm } from "~/utils/admin-catalog-forms";

/**
 * Поля категории: одни и те же в карточке категории и в форме создания на списке.
 * Категория самовложенная, поэтому первым полем идёт родитель.
 */
const form = defineModel<CategoryForm>({ required: true });

const props = defineProps<{
  categories: Array<{ id: string; title: string; parentTitle?: string | null }>;
  errors: Record<string, string>;
  /** Собственный id — исключаем из списка родителей, чтобы не сделать категорию родителем самой себе. */
  excludeId?: string;
}>();

/** Ошибка вложенного элемента массива (`gallery.0`) относится к блоку целиком. */
function errorFor(field: string): string | undefined {
  if (props.errors[field]) return props.errors[field];

  return Object.entries(props.errors).find(([key]) => key.startsWith(`${field}.`))?.[1];
}

const parentOptions = computed(() =>
  props.categories.filter((item) => item.id !== props.excludeId),
);
</script>

<template>
  <div class="admin-form__grid">
    <AdminField label="Родительская категория" :error="errors.parentId" hint="Пусто — корневой раздел каталога">
      <select v-model="form.parentId" class="field__input" name="parentId">
        <option value="">— без родителя —</option>
        <option v-for="item in parentOptions" :key="item.id" :value="item.id">
          {{ item.parentTitle ? `${item.parentTitle} → ` : "" }}{{ item.title }}
        </option>
      </select>
    </AdminField>

    <AdminField label="Название" :error="errors.title" hint="Гусеничные экскаваторы">
      <input v-model="form.title" class="field__input" type="text" name="title" autocomplete="off">
    </AdminField>

    <AdminField label="Код для адреса" :error="errors.slug" hint="gusenichnye-ekskavatory → /arenda-gusenichnye-ekskavatory-v-город">
      <input v-model="form.slug" class="field__input" type="text" name="slug" autocomplete="off">
    </AdminField>

    <AdminField
      label="Родительный падеж"
      :error="errors.nameGenitive"
      hint="Для H1: «аренда гусеничного экскаватора»"
    >
      <input v-model="form.nameGenitive" class="field__input" type="text" name="nameGenitive">
    </AdminField>

    <AdminField label="H1 (заголовок страницы)" :error="errors.h1">
      <input v-model="form.h1" class="field__input" type="text" name="h1">
    </AdminField>

    <AdminField label="Цена от, ₽" :error="errors.priceFrom" hint="Пусто — «цена по запросу»">
      <input v-model="form.priceFrom" class="field__input" type="text" inputmode="decimal" name="priceFrom">
    </AdminField>

    <AdminField label="Единица цены" :error="errors.priceUnit">
      <select v-model="form.priceUnit" class="field__input" name="priceUnit">
        <option v-for="unit in PRICE_UNITS" :key="unit" :value="unit">{{ PRICE_UNIT_LABELS[unit] }}</option>
      </select>
    </AdminField>

    <AdminField label="Минимальный заказ" :error="errors.minOrder">
      <input v-model="form.minOrder" class="field__input" type="text" name="minOrder" placeholder="минимум 4 часа">
    </AdminField>

    <AdminField label="Цена доставки, ₽" :error="errors.deliveryPrice">
      <input v-model="form.deliveryPrice" class="field__input" type="text" inputmode="decimal" name="deliveryPrice">
    </AdminField>

    <AdminField label="Цветовая тема" :error="errors.colorTheme">
      <select v-model="form.colorTheme" class="field__input" name="colorTheme">
        <option value="WHITE">Светлая</option>
        <option value="ORANGE">Оранжевая</option>
        <option value="BLACK">Чёрная</option>
      </select>
    </AdminField>

    <AdminField label="Порядок" :error="errors.sortOrder" hint="Меньше — выше в списке">
      <input v-model.number="form.sortOrder" class="field__input" type="number" min="0" step="10" name="sortOrder">
    </AdminField>
  </div>

  <AdminField label="Короткое описание" :error="errors.shortDesc">
    <textarea v-model="form.shortDesc" class="field__input field__textarea" name="shortDesc" rows="3" />
  </AdminField>

  <AdminField label="Описание блока на главной" :error="errors.description">
    <textarea v-model="form.description" class="field__input field__textarea" name="description" maxlength="2000" rows="5" />
  </AdminField>

  <AdminImageField
    v-model="form.image"
    label="Изображение категории"
    :error="errors.image"
    hint="Показывается в каталоге и на странице категории"
  />

  <AdminGalleryField
    v-model="form.gallery"
    label="Фотографии категории"
    :error="errorFor('gallery')"
    hint="Порядок в списке — порядок на сайте"
  />

  <AdminField label="Условия доставки" :error="errors.deliveryTerms">
    <textarea v-model="form.deliveryTerms" class="field__input field__textarea" name="deliveryTerms" />
  </AdminField>

  <AdminField
    label="Описание сверху (markdown)"
    :error="errors.descriptionTop"
    hint="Перед списком товаров. Компоненты — вставкой [[Имя …]] (образцы: «Контент → Компоненты»)"
  >
    <textarea v-model="form.descriptionTop" class="field__input field__textarea" name="descriptionTop" rows="6" />
  </AdminField>

  <AdminField
    label="Какие работы выполняет (markdown)"
    :error="errors.worksPerformed"
    hint="Выводится на странице категории. Компоненты — вставкой [[Имя …]]"
  >
    <textarea v-model="form.worksPerformed" class="field__input field__textarea" name="worksPerformed" rows="5" />
  </AdminField>

  <div class="admin-form__grid admin-form__grid--half">
    <label class="field field--check">
      <input v-model="form.crewAvailable" type="checkbox" name="crewAvailable">
      <span class="field__label">С экипажем</span>
    </label>
    <label class="field field--check">
      <input v-model="form.withoutCrewAvailable" type="checkbox" name="withoutCrewAvailable">
      <span class="field__label">Без экипажа</span>
    </label>
    <label class="field field--check">
      <input v-model="form.isPublished" type="checkbox" name="isPublished">
      <span class="field__label">Опубликована на сайте</span>
    </label>
  </div>

  <details>
    <summary class="field__hint">SEO-поля категории</summary>
    <div class="admin-form__grid">
      <AdminField label="SEO-заголовок" :error="errors.seoTitle">
        <input v-model="form.seoTitle" class="field__input" type="text" name="seoTitle">
      </AdminField>
      <AdminField label="SEO-описание" :error="errors.seoDescription">
        <input v-model="form.seoDescription" class="field__input" type="text" name="seoDescription">
      </AdminField>
    </div>
    <AdminField
      label="SEO-текст (markdown)"
      :error="errors.seoText"
      hint="Нижний текст: выводится над блоком «Свяжитесь с нами». Компоненты — вставкой [[Имя …]] (образцы: «Контент → Компоненты»)"
    >
      <textarea v-model="form.seoText" class="field__input field__textarea" name="seoText" rows="6" />
    </AdminField>
  </details>
</template>
