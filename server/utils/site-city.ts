import type { PrismaClient } from "../../generated/prisma/client";
import { cityUrlSlug } from "../../shared/utils/catalog-urls";

/**
 * Город в адресах каталога. Пока сайт одногородской: берём город из настроек,
 * чтобы ссылки, canonical и sitemap строились одинаково.
 */
export async function loadCityUrlSlug(prisma: PrismaClient): Promise<string> {
  const settings = await prisma.siteSettings.findUnique({
    where: { id: "main" },
    select: { city: { select: { slug: true, nameIn: true } } },
  });

  return settings?.city ? cityUrlSlug(settings.city) : "moskve";
}
