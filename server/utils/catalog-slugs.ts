import type { PrismaClient } from "../../generated/prisma/client";
import { invalidateRedirectCache } from "./redirects";

/**
 * Смена кода (slug) публичной страницы: старый адрес должен отвечать 301 на новый,
 * а не 404 (ADR-6). Правила путей — те же, что в `app/utils/routes.ts`.
 */

export interface SlugRedirect {
  from: string;
  to: string;
}

/** Категория живёт под префиксом `/catalog`, вложенно: путь — цепочка предков + сам слаг. */
export function categorySlugRedirect(oldPath: string[], newPath: string[]): SlugRedirect | null {
  const from = `/catalog/${oldPath.join("/")}`;
  const to = `/catalog/${newPath.join("/")}`;
  return from === to ? null : { from, to };
}

/** Товар — последний сегмент пути своей категории: `/catalog/{…category}/{slug}`. */
export function productSlugRedirect(
  oldCategorySlugs: string[],
  oldSlug: string,
  newCategorySlugs: string[],
  newSlug: string,
): SlugRedirect | null {
  const from = `/catalog/${[...oldCategorySlugs, oldSlug].join("/")}`;
  const to = `/catalog/${[...newCategorySlugs, newSlug].join("/")}`;
  return from === to ? null : { from, to };
}

/**
 * Запись редиректа и сброс кэша таблицы `redirects` — иначе старый адрес
 * продолжит отдавать 404 ещё до минуты (TTL кэша в `redirects.ts`).
 */
export async function saveSlugRedirect(prisma: PrismaClient, redirect: SlugRedirect | null): Promise<void> {
  if (!redirect) return;

  await prisma.redirect.upsert({
    where: { from: redirect.from },
    update: { to: redirect.to, statusCode: 301 },
    create: { from: redirect.from, to: redirect.to, statusCode: 301 },
  });

  invalidateRedirectCache();
}
