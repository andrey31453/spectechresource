import * as v from "valibot";
import { describe, expect, it, vi, afterEach } from "vitest";
import { BannerCreateSchema, BannerUpdateSchema, hasBannerTarget, mergeBannerTargets } from "#shared/schemas/admin-banners";
import { isBannerImageUrl, parseBannerContent, validBannerContent } from "#shared/utils/banners";
import { bannerParts, publicBannerWhere } from "~~/server/utils/banners";
import { bannerTargets, validateBannerTargets } from "~~/server/utils/banners-admin";
import { referencedUploadUrls, uploadUsages } from "~~/server/utils/upload-references";

afterEach(() => vi.unstubAllGlobals());
const input = { title: "Зимний баннер", content: "## Аренда\n\n[lead-button:Заказать]", image: "/uploads/photo.webp", onHome: true };
describe("banner schema", () => {
  it("defaults and whitespace normalization", () => {
    expect(v.parse(BannerCreateSchema, input)).toMatchObject({ sortOrder: 10, isPublished: true, categoryIds: [], markerImage: null });
    expect(v.parse(BannerCreateSchema, { ...input, markerImage: " " }).markerImage).toBeNull();
  });
  it.each(["", "javascript:alert(1)", "data:image/png,a", "//evil.test/a", "/a\\b", "https://name:pass@example.com/a"])("rejects unsafe image %s", (image) => {
    expect(v.safeParse(BannerCreateSchema, { ...input, image }).success).toBe(false);
  });
  it.each(["/landing/a.webp", "https://example.com/a.webp"])("accepts public image %s", (image) => expect(isBannerImageUrl(image)).toBe(true));
  it("PATCH omits missing targets rather than clearing them", () => {
    expect(v.parse(BannerUpdateSchema, { title: "New" })).toEqual({ title: "New" });
    expect(bannerTargets({})).toEqual({ categories: undefined, pages: undefined });
    expect(bannerTargets({ categoryIds: [] }).categories).toEqual({ set: [] });
    expect(bannerTargets({ categoryIds: ["a"] }, "connect").categories).toEqual({ connect: [{ id: "a" }] });
  });
  it("rejects duplicates, negative sort order and invalid button markers", () => {
    for (const patch of [{ categoryIds: ["a", "a"] }, { sortOrder: -1 }, { content: "Text [lead-button:Go]" }]) expect(v.safeParse(BannerCreateSchema, { ...input, ...patch }).success).toBe(false);
  });
  it("merges and validates final targets", () => {
    const old = { onHome: true, categoryIds: ["a"], pageIds: [] };
    expect(mergeBannerTargets(old, {})).toEqual(old);
    expect(hasBannerTarget(mergeBannerTargets(old, { onHome: false, categoryIds: [] }))).toBe(false);
    expect(hasBannerTarget(mergeBannerTargets(old, { onHome: false }))).toBe(true);
  });
});
describe("banner rendering", () => {
  it("renders seasonal badges as safe separate blocks", () => {
    expect(parseBannerContent("[badge: ❄ ЗИМА ]\n\n## Hello")).toEqual([{ kind: "badge", label: "❄ ЗИМА" }, { kind: "markdown", text: "## Hello" }]);
    expect(bannerParts("[badge:<script>]")).toEqual([{ kind: "badge", label: "<script>" }]);
    expect(v.safeParse(BannerCreateSchema, { ...input, content: "[badge:❄ ЗИМА]\n\n## Аренда" }).success).toBe(true);
  });
  it.each(["[badge:]", "[badge: ]", "Text [badge:Winter]", "[badge:Winter", `[badge:${"a".repeat(81)}]`])("rejects invalid badge %s", (text) => expect(validBannerContent(text)).toBe(false));
  it("keeps button separate from escaped markdown and avoids extra H1", () => {
    expect(parseBannerContent("## Hello\n\n[lead-button: Go ]\n\nWorld")).toEqual([{ kind: "markdown", text: "## Hello" }, { kind: "button", label: "Go" }, { kind: "markdown", text: "World" }]);
    expect(bannerParts('# Hello\n\n<script>alert(1)</script>\n\n[lead-button:Go]')).toEqual([{ kind: "html", html: "<h2>Hello</h2>\n<p>&lt;script&gt;alert(1)&lt;/script&gt;</p>" }, { kind: "button", label: "Go" }]);
  });
  it.each(["[lead-button:]", "[lead-button: ]", "Text [lead-button:Go]", "[lead-button:Go", `[lead-button:${"a".repeat(81)}]`])("invalid marker %s", (text) => expect(validBannerContent(text)).toBe(false));
  it("filters public pages by scope", () => {
    expect(publicBannerWhere("home", "")).toEqual({ isPublished: true, onHome: true });
    expect(publicBannerWhere("category", "crane")).toEqual({ isPublished: true, categories: { some: { slug: "crane", isPublished: true } } });
    expect(publicBannerWhere("page", "delivery")).toHaveProperty("pages.some.slug", "delivery");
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