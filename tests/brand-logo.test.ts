import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { brandLogoSource } from "../app/utils/brand-logo";

describe("brand logo variants", () => {
  it("uses the built-in inline wordmark by default and for unrelated values", () => {
    for (const value of [undefined, null, "", "other", ["logo-a"], ["logo-a", "other"], ["logo-b"], ["logo-b", "logo-a"]]) {
      expect(brandLogoSource(value)).toBeNull();
    }
  });

  it("uses image A only for the explicit logo-a marker", () => {
    expect(brandLogoSource("logo-a")).toBe("/brand/logo-a.webp");
  });

  it("uses image B only for the explicit logo-b marker", () => {
    expect(brandLogoSource("logo-b")).toBe("/brand/logo-b.svg");
  });
});

describe("brand logo asset", () => {
  const file = new URL("../app/assets/brand/logo-str.svg", import.meta.url);

  it("ships a flat, monochrome vector without rasters, filters or text", () => {
    expect(existsSync(file)).toBe(true);
    const svg = readFileSync(file, "utf8");
    expect(svg).not.toContain("<image");
    expect(svg).not.toContain("<filter");
    expect(svg).not.toContain("<mask");
    expect(svg).not.toContain("<text");
    expect(svg).toContain("<path");
    expect(svg).toContain("currentColor");
    expect(svg).toMatch(/viewBox="[\d.]+ [\d.]+ [\d.]+ [\d.]+"/);
    expect(svg).not.toMatch(/href="(?!#)/);
  });

  it("keeps internal glyph ids and refs that must be uniquified when inlined twice", () => {
    const svg = readFileSync(file, "utf8");
    expect(svg).toMatch(/id="glyph-0-0"/);
    expect(svg).toMatch(/href="#glyph-0-0"/);
  });
});
