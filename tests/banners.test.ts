import * as v from "valibot";
import { describe, expect, it, vi, afterEach } from "vitest";
import { BannerCreateSchema, BannerUpdateSchema, hasBannerTarget, mergeBannerTargets } from "#shared/schemas/admin-banners";
import { isBannerImageUrl, isBannerPath } from "#shared/utils/banners";
import { validateContent } from "#shared/utils/content";
import { bannerParts, publicBannerWhere } from "~~/server/utils/banners";
import { bannerTargets, validateBannerTargets } from "~~/server/utils/banners-admin";
import { referencedUploadUrls, uploadUsages } from "~~/server/utils/upload-references";

afterEach(() => vi.unstubAllGlobals());
const input = { title: "Зимний баннер", content: "## Аренда\n\n[lead-button:Заказать]", image: "/uploads/photo.webp", onHome: true };
describe("banner schema", () => {
  it("defaults and whitespace normalization", () => {
    expect(v.parse(BannerCreateSchema, input)).toMatchObject({ sortOrder: 10, isPublished: true, categoryIds: [], pageIds: [], paths: [], markerImage: null });
    expect(v.parse(BannerCreateSchema, { ...input, markerImage: " " }).markerImage).toBeNull();
  });
  it.each(["", "javascript:alert(1)", "data:image/png,a", "//evil.test/a", "/a\\b", "https://name:pass@example.com/a"])("rejects unsafe image %s", (image) => {
    expect(v.safeParse(BannerCreateSchema, { ...input, image }).success).toBe(false);
  });
  it.each(["/landing/a.webp", "https://example.com/a.webp"])("accepts public image %s", (image) => expect(isBannerImageUrl(image)).toBe(true));
  it.each(["/zakupki", "/catalog", "/uslugi/zemlyanye-raboty", "/arenda-gusenichnogo-ekskavatora-v-moskve"])("accepts internal banner path %s", (path) => expect(isBannerPath(path)).toBe(true));
  it.each(["", "zakupki", "/", "/zakupki/", "//zakupki", "/zakupki?a=1", "/Za kupki", "https://example.com/zakupki", "/zakupki#top", "/USLUGI"])("rejects invalid banner path %s", (path) => expect(isBannerPath(path)).toBe(false));
  it("validates paths list and rejects duplicates", () => {
    expect(v.parse(BannerCreateSchema, { ...input, paths: ["/zakupki", "/catalog"] }).paths).toEqual(["/zakupki", "/catalog"]);
    expect(v.safeParse(BannerCreateSchema, { ...input, onHome: false, paths: ["/zakupki", "/zakupki"] }).success).toBe(false);
    expect(v.safeParse(BannerCreateSchema, { ...input, onHome: false, paths: ["zakupki"] }).success).toBe(false);
  });
  it("PATCH omits missing targets rather than clearing them", () => {
    expect(v.parse(BannerUpdateSchema, { title: "New" })).toEqual({ title: "New" });
    expect(bannerTargets({})).toEqual({ categories: undefined, pages: undefined });
    expect(bannerTargets({ categoryIds: [] }).categories).toEqual({ set: [] });
    expect(bannerTargets({ categoryIds: ["a"] }, "connect").categories).toEqual({ connect: [{ id: "a" }] });
  });
  it("rejects duplicates and negative sort order", () => {
    for (const patch of [{ categoryIds: ["a", "a"] }, { sortOrder: -1 }]) expect(v.safeParse(BannerCreateSchema, { ...input, ...patch }).success).toBe(false);
  });
  it("merges and validates final targets", () => {
    const old = { onHome: true, categoryIds: ["a"], pageIds: [], paths: [] };
    expect(mergeBannerTargets(old, {})).toEqual(old);
    expect(hasBannerTarget(mergeBannerTargets(old, { onHome: false, categoryIds: [] }))).toBe(false);
    expect(hasBannerTarget(mergeBannerTargets(old, { onHome: false }))).toBe(true);
    expect(hasBannerTarget(mergeBannerTargets({ ...old, onHome: false, categoryIds: [] }, { paths: ["/zakupki"] }))).toBe(true);
  });
});
describe("banner rendering (единый движок шорткодов)", () => {
  it("renders seasonal badges as safe separate blocks", () => {
    expect(bannerParts("[badge: ❄ ЗИМА ]\n\n## Hello")).toEqual([
      { kind: "component", name: "badge", data: { label: "❄ ЗИМА" } },
      { kind: "html", html: "<h2>Hello</h2>" },
    ]);
    expect(bannerParts("[badge:<script>]")).toEqual([{ kind: "component", name: "badge", data: { label: "<script>" } }]);
    expect(validateContent("[badge:❄ ЗИМА]\n\n## Аренда")).toBeNull();
  });
  it.each(["[badge:]", "[badge: ]", "Text [badge:Winter]", "[badge:Winter", `[badge:${"a".repeat(81)}]`])("rejects invalid badge %s", (text) => expect(validateContent(text)).not.toBeNull());
  it("keeps button separate from escaped markdown and avoids extra H1", () => {
    expect(bannerParts("## Hello\n\n[lead-button: Go ]\n\nWorld")).toEqual([
      { kind: "html", html: "<h2>Hello</h2>" },
      { kind: "component", name: "lead-button", data: { label: "Go" } },
      { kind: "html", html: "<p>World</p>" },
    ]);
    expect(bannerParts('# Hello\n\n<script>alert(1)</script>\n\n[lead-button:Go]')).toEqual([
      { kind: "html", html: "<h2>Hello</h2>\n<p>&lt;script&gt;alert(1)&lt;/script&gt;</p>" },
      { kind: "component", name: "lead-button", data: { label: "Go" } },
    ]);
  });
  it.each(["[lead-button:]", "[lead-button: ]", "Text [lead-button:Go]", "[lead-button:Go", `[lead-button:${"a".repeat(81)}]`])("invalid marker %s", (text) => expect(validateContent(text)).not.toBeNull());
  it("filters public pages by scope", () => {
    expect(publicBannerWhere("home", "")).toEqual({ isPublished: true, onHome: true });
    expect(publicBannerWhere("category", "crane")).toEqual({ isPublished: true, categories: { some: { slug: "crane", isPublished: true } } });
    expect(publicBannerWhere("page", "delivery")).toHaveProperty("pages.some.slug", "delivery");
    expect(publicBannerWhere("path", "/zakupki")).toEqual({ isPublished: true, paths: { has: "/zakupki" } });
  });
  it("checks IDs before writing", async () => {
    vi.stubGlobal("createError", (value: object) => Object.assign(new Error("validation"), value));
    const count = vi.fn().mockResolvedValue(1);
    const prisma = { category: { count }, page: { count } } as unknown as Parameters<typeof validateBannerTargets>[0];
    await validateBannerTargets(prisma, {}); expect(count).not.toHaveBeenCalled();
    await validateBannerTargets(prisma, { pageIds: ["a"] });
    await expect(validateBannerTargets(prisma, { categoryIds: ["a", "missing"] })).rejects.toMatchObject({ statusCode: 400 });
  });
  it("protects both banner files", () => {
    const references = { banners: [{ title: "Winter", image: "/uploads/a.webp", markerImage: "/uploads/winter.webp" }], categories: [], products: [], pages: [] };
    expect([...referencedUploadUrls(references)]).toEqual(["/uploads/a.webp", "/uploads/winter.webp"]);
    expect(uploadUsages(references, "/uploads/winter.webp")).toEqual(['баннер «Winter»']);
  });
});
