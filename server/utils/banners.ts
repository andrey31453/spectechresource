import type { Prisma } from "../../generated/prisma/client";
import type { ContentPart } from "#shared/utils/shortcodes";
import type { BannerScope } from "#shared/utils/banners";
import { renderContentParts } from "./content-render";

export function publicBannerWhere(scope: BannerScope, slug: string): Prisma.BannerWhereInput {
  if (scope === "home") return { isPublished: true, onHome: true };
  if (scope === "path") return { isPublished: true, paths: { has: slug } };
  const page = { slug, isPublished: true };
  if (scope === "category") return { isPublished: true, categories: { some: page } };
  return { isPublished: true, pages: { some: page } };
}

/** Части баннера общим движком. Баннер не создаёт дополнительный H1: основной H1 — у страницы. */
export function bannerParts(content: string): ContentPart[] {
  return renderContentParts(content).map((part) =>
    part.kind === "html"
      ? { kind: "html" as const, html: part.html.replace(/<(\/?)h1>/g, "<$1h2>") }
      : part,
  );
}
