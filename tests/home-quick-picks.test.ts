import { describe, expect, it } from "vitest";
import { homeQuickPicks } from "../app/utils/home-quick-picks";
import type { ProductCardDto } from "../app/types/catalog";

const product = (id: string, categorySlug: string | null, pricePerShift: string | null = "8000.00"): ProductCardDto => ({
  id, slug: id, categorySlug, categoryPath: "root/child", categoryTitle: "Техника",
  brand: "Brand", model: id, shortDesc: null, pricePerShift, pricePerHour: null,
  photo: null, photos: [], specs: [], href: `/catalog/root/child/${id}`,
});

describe("homeQuickPicks", () => {
  it("selects concrete machines with prices from distinct categories, up to six", () => {
    const rows = Array.from({ length: 8 }, (_, i) => product(String(i), `category-${i}`));
    const picks = homeQuickPicks([product("no-category", null), product("unpriced", "category-0", null), ...rows, product("duplicate", "category-0")]);
    expect(picks.map(p => p.id)).toEqual(["0", "1", "2", "3", "4", "5"]);
    expect(picks[0]?.href).toBe("/catalog/root/child/0");
  });
  it("supports hourly-only machines and skips invalid prices", () => {
    const hourly = { ...product("hourly", "new-slug", null), pricePerHour: "1200.00" };
    expect(homeQuickPicks([product("zero", "a", "0"), product("invalid", "b", "bad"), hourly])).toEqual([hourly]);
    expect(homeQuickPicks([])).toEqual([]);
  });
});
