import { latinSlug } from "./translit";

/**
 * Плоские адреса каталога — единый формат для категорий и товаров:
 * `/arenda-{slug}-v-{city}`.
 *
 * Город берётся в предложной форме («Москве» → `moskve`), чтобы адрес читался
 * как «аренда … в Москве». Вложенность категорий на адрес не влияет.
 * Категория и товар различаются по данным: сначала ищем категорию, затем товар.
 */

export interface UrlCity {
  slug: string;
  nameIn: string;
}

export function cityUrlSlug(city: UrlCity): string {
  const source = city.nameIn?.trim() || city.slug;
  return latinSlug(source) || city.slug;
}

export function categoryHref(slug: string, citySlug: string): string {
  return `/arenda-${slug}-v-${citySlug}`;
}

export function productHref(slug: string, citySlug: string): string {
  return `/arenda-${slug}-v-${citySlug}`;
}

export function catalogSlugFromHref(href: string, citySlug: string): string | null {
  const path = href.replace(/^\/+|\/+$/g, "");
  const prefix = "arenda-";
  const suffix = `-v-${citySlug}`;
  if (!path.startsWith(prefix) || !path.endsWith(suffix)) return null;

  const slug = path.slice(prefix.length, path.length - suffix.length);
  return slug || null;
}
