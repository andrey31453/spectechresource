import { categoryHref, productHref } from "#shared/utils/catalog-urls";

/** ЧПУ проекта — в одном месте, чтобы ссылки не расходились (ADR-6: без завершающего слеша). */

export { categoryHref, productHref, cityUrlSlug } from "#shared/utils/catalog-urls";

/** Категория: `/arenda-{slug}-v-{city}`. Вложенность дерева на адрес не влияет. */
export function categoryPath(slug: string, citySlug: string): string {
  return categoryHref(slug, citySlug);
}

/** Товар: `/arenda-{slug}-v-{city}`. */
export function productPath(slug: string, citySlug: string): string {
  return productHref(slug, citySlug);
}

/** Корень каталога остаётся отдельной страницей-списком. */
export const CATALOG_PATH = "/catalog";
