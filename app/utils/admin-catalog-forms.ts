import type { PriceUnitName } from "#shared/schemas/catalog";
import type { AdminCategoryDto, AdminProductDto } from "~/types/admin-catalog";

/**
 * Состояние форм каталога ↔ тело админ-API.
 *
 * В форме всё строки (так работает `<input>`), сервер ждёт `null` вместо пустой строки
 * и массив вместо многострочного текста. Преобразования — здесь, чтобы страницы оставались тонкими.
 *
 * Категория самовложенная: `parentId` пустой строкой означает корень. Товар крепится к категории;
 * неопубликованный может быть без неё.
 */

const text = (value: string | null): string => value ?? "";

/** Адреса изображений: пустые строки в форме — «ещё не заполнили», а не адрес. */
const cleanUrls = (values: string[]): string[] =>
  values.map((value) => value.trim()).filter((value) => value !== "");

/** «26000.00» → «26000»: в поле ввода хвостовые нули только мешают. */
const priceInput = (value: string | null): string => {
  if (value === null) return "";

  const numeric = Number(value);
  return Number.isFinite(numeric) ? String(numeric) : value;
};

const emptyToNull = (value: string): string | null => {
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
};

// ────────────────────────────── Категории ──────────────────────────────

export interface CategoryForm {
  parentId: string;
  slug: string;
  title: string;
  nameGenitive: string;
  h1: string;
  shortDesc: string;
  description: string;
  descriptionTop: string;
  worksPerformed: string;
  colorTheme: string;
  image: string;
  gallery: string[];
  priceFrom: string;
  priceUnit: PriceUnitName;
  minOrder: string;
  deliveryTerms: string;
  deliveryPrice: string;
  crewAvailable: boolean;
  withoutCrewAvailable: boolean;
  seoTitle: string;
  seoDescription: string;
  seoText: string;
  sortOrder: number;
  isPublished: boolean;
}

export function emptyCategoryForm(parentId = ""): CategoryForm {
  return {
    parentId,
    slug: "",
    title: "",
    nameGenitive: "",
    h1: "",
    shortDesc: "",
    description: "",
    descriptionTop: "",
    worksPerformed: "",
    colorTheme: "WHITE",
    image: "",
    gallery: [],
    priceFrom: "",
    priceUnit: "SHIFT",
    minOrder: "",
    deliveryTerms: "",
    deliveryPrice: "",
    crewAvailable: true,
    withoutCrewAvailable: false,
    seoTitle: "",
    seoDescription: "",
    seoText: "",
    sortOrder: 10,
    isPublished: true,
  };
}

export function categoryFormFrom(category: AdminCategoryDto): CategoryForm {
  return {
    parentId: text(category.parentId),
    slug: category.slug,
    title: category.title,
    nameGenitive: text(category.nameGenitive),
    h1: text(category.h1),
    shortDesc: text(category.shortDesc),
    description: text(category.description),
    descriptionTop: text(category.descriptionTop),
    worksPerformed: text(category.worksPerformed),
    colorTheme: category.colorTheme,
    image: text(category.image),
    gallery: [...category.gallery],
    priceFrom: priceInput(category.priceFrom),
    priceUnit: category.priceUnit,
    minOrder: text(category.minOrder),
    deliveryTerms: text(category.deliveryTerms),
    deliveryPrice: priceInput(category.deliveryPrice),
    crewAvailable: category.crewAvailable,
    withoutCrewAvailable: category.withoutCrewAvailable,
    seoTitle: text(category.seoTitle),
    seoDescription: text(category.seoDescription),
    seoText: text(category.seoText),
    sortOrder: category.sortOrder,
    isPublished: category.isPublished,
  };
}

/** Тело запроса: пустые необязательные поля уходят как `null`, числа — числами. */
export function categoryFormBody(form: CategoryForm) {
  return {
    parentId: emptyToNull(form.parentId),
    slug: form.slug.trim(),
    title: form.title.trim(),
    nameGenitive: emptyToNull(form.nameGenitive),
    h1: emptyToNull(form.h1),
    shortDesc: emptyToNull(form.shortDesc),
    description: emptyToNull(form.description),
    descriptionTop: emptyToNull(form.descriptionTop),
    worksPerformed: emptyToNull(form.worksPerformed),
    colorTheme: form.colorTheme,
    image: emptyToNull(form.image),
    gallery: cleanUrls(form.gallery),
    priceFrom: emptyToNull(form.priceFrom),
    priceUnit: form.priceUnit,
    minOrder: emptyToNull(form.minOrder),
    deliveryTerms: emptyToNull(form.deliveryTerms),
    deliveryPrice: emptyToNull(form.deliveryPrice),
    crewAvailable: form.crewAvailable,
    withoutCrewAvailable: form.withoutCrewAvailable,
    seoTitle: emptyToNull(form.seoTitle),
    seoDescription: emptyToNull(form.seoDescription),
    seoText: emptyToNull(form.seoText),
    sortOrder: Number(form.sortOrder) || 0,
    isPublished: form.isPublished,
  };
}

// ──────────────────────────────── Товары ────────────────────────────────

export interface ProductSpecForm {
  name: string;
  value: string;
}

export interface ProductForm {
  categoryId: string | null;
  slug: string;
  brand: string;
  model: string;
  shortDesc: string;
  pricePerShift: string;
  pricePerHour: string;
  photos: string[];
  isPublished: boolean;
  sortOrder: number;
  specs: ProductSpecForm[];
}

export function emptyProductForm(categoryId: string | null = null): ProductForm {
  return {
    categoryId,
    slug: "",
    brand: "",
    model: "",
    shortDesc: "",
    pricePerShift: "",
    pricePerHour: "",
    photos: [],
    isPublished: false,
    sortOrder: 10,
    specs: [{ name: "", value: "" }],
  };
}

export function productFormFrom(product: AdminProductDto): ProductForm {
  return {
    categoryId: product.categoryId,
    slug: product.slug,
    brand: product.brand,
    model: product.model,
    shortDesc: text(product.shortDesc),
    pricePerShift: priceInput(product.pricePerShift),
    pricePerHour: priceInput(product.pricePerHour),
    photos: [...product.photos],
    isPublished: product.isPublished,
    sortOrder: product.sortOrder,
    specs: product.specs.length ? product.specs.map((spec) => ({ ...spec })) : [{ name: "", value: "" }],
  };
}

/** Пустые строки характеристик отбрасываем: незаполненная строка — «ещё не вписали», а не ошибка. */
export function productFormBody(form: ProductForm) {
  return {
    ...(form.slug.trim() ? { slug: form.slug.trim() } : {}),
    brand: form.brand.trim(),
    model: form.model.trim(),
    shortDesc: emptyToNull(form.shortDesc),
    pricePerShift: emptyToNull(form.pricePerShift),
    pricePerHour: emptyToNull(form.pricePerHour),
    photos: cleanUrls(form.photos),
    isPublished: form.isPublished,
    categoryId: form.categoryId,
    sortOrder: Number(form.sortOrder) || 0,
    specs: form.specs
      .map((spec) => ({ name: spec.name.trim(), value: spec.value.trim() }))
      .filter((spec) => spec.name !== "" || spec.value !== ""),
  };
}
