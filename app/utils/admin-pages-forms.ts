import type { AdminPageDto } from "~/types/admin-pages";

/**
 * Состояние формы страницы ↔ тело админ-API.
 *
 * В форме всё строки (так работает `<input>`), сервер ждёт `null` вместо пустой строки
 * в необязательных полях. Страница — бывшая статическая страница и бывшая услуга:
 * текст лежит в `content` или `contentBottom`, привязанные категории — в `categoryIds`.
 * Контент обрезаем по краям: хвостовые пустые строки в markdown ничего не добавляют.
 */

const text = (value: string | null): string => value ?? "";

const emptyToNull = (value: string): string | null => {
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
};

export interface PageForm {
  slug: string;
  title: string;
  description: string;
  image: string;
  content: string;
  contentBottom: string;
  seoTitle: string;
  seoDescription: string;
  seoText: string;
  showOnHome: boolean;
  categoryIds: string[];
  sortOrder: number;
  isPublished: boolean;
}

export function emptyPageForm(): PageForm {
  return {
    slug: "",
    title: "",
    description: "",
    image: "",
    content: "",
    contentBottom: "",
    seoTitle: "",
    seoDescription: "",
    seoText: "",
    showOnHome: false,
    categoryIds: [],
    sortOrder: 10,
    isPublished: true,
  };
}

export function pageFormFrom(page: AdminPageDto): PageForm {
  return {
    slug: page.slug,
    title: page.title,
    description: text(page.description),
    image: text(page.image),
    content: text(page.content),
    contentBottom: text(page.contentBottom),
    seoTitle: text(page.seoTitle),
    seoDescription: text(page.seoDescription),
    seoText: text(page.seoText),
    showOnHome: page.showOnHome,
    categoryIds: [...page.categoryIds],
    sortOrder: page.sortOrder,
    isPublished: page.isPublished,
  };
}

export function pageFormBody(form: PageForm) {
  return {
    slug: form.slug.trim(),
    title: form.title.trim(),
    description: emptyToNull(form.description),
    image: emptyToNull(form.image),
    content: emptyToNull(form.content),
    contentBottom: emptyToNull(form.contentBottom),
    seoTitle: emptyToNull(form.seoTitle),
    seoDescription: emptyToNull(form.seoDescription),
    seoText: emptyToNull(form.seoText),
    showOnHome: form.showOnHome,
    categoryIds: [...form.categoryIds],
    sortOrder: Number(form.sortOrder) || 0,
    isPublished: form.isPublished,
  };
}
