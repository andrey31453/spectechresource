import type { PrismaClient } from "../../generated/prisma/client";
import { invalidateRedirectCache } from "./redirects";

/**
 * Постоянные редиректы для страниц сайта. У категорий и товаров адреса плоские,
 * старые адреса после смены кода не перенаправляются (решение заказчика).
 */

export interface SlugRedirect {
  from: string;
  to: string;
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
