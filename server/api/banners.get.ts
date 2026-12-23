import { publicBannerWhere, bannerParts } from "../utils/banners";
import { isBannerPath } from "#shared/utils/banners";
import type { BannerScope } from "#shared/utils/banners";
export default defineEventHandler(async (event) => {
  const query = getQuery(event);
  const scope = String(query.scope ?? "");
  const slug = String(query.slug ?? "").trim();
  if (!["home", "category", "page", "path"].includes(scope) || (scope !== "home" && !slug)) throw createError({ statusCode: 400, message: "Укажите страницу баннера" });
  if (scope === "path" && !isBannerPath(slug)) throw createError({ statusCode: 400, message: "Укажите внутренний путь, например /zakupki" });
  const banners = await usePrisma().banner.findMany({ where: publicBannerWhere(scope as BannerScope, slug), orderBy: [{ sortOrder: "asc" }, { id: "asc" }], select: { id: true, title: true, content: true, image: true, markerText: true, markerImage: true } });
  return { slides: banners.map(({ content, ...item }) => ({ ...item, parts: bannerParts(content) })) };
});