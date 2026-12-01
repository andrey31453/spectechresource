import type { Prisma } from "../../generated/prisma/client";
import { parseBannerContent, type BannerScope } from "#shared/utils/banners";
import { renderMarkdown } from "./markdown";

export function publicBannerWhere(scope: BannerScope, slug: string): Prisma.BannerWhereInput {
  if (scope === "home") return { isPublished: true, onHome: true };
  const page = { slug, isPublished: true };
  if (scope === "category") return { isPublished: true, categories: { some: page } };
  return { isPublished: true, pages: { some: page } };
}
export function bannerParts(content: string) {
  // Баннер не создаёт дополнительные H1; основной H1 принадлежит странице.
  return parseBannerContent(content).map((part) => part.kind !== "markdown" ? part : { kind: "html" as const, html: renderMarkdown(part.text).replace(/<(\/?)h1>/g, "<$1h2>") });
}