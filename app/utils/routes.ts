/** ЧПУ проекта — в одном месте, чтобы ссылки не расходились (ADR-6: без завершающего слеша). */

/** Все категории и товары живут под префиксом `/catalog`. */
export function categoryPath(...slugs: Array<string | null | undefined>): string {
  const parts = slugs.filter((slug): slug is string => Boolean(slug));
  return `/catalog${parts.length ? `/${parts.join("/")}` : ""}`;
}

/** Товар — последний сегмент пути своей категории. */
export function productPath(categorySlugs: Array<string | null | undefined>, productSlug: string): string {
  return categoryPath(...categorySlugs, productSlug);
}
