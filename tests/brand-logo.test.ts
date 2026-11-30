import { describe, expect, it } from "vitest";
import { brandLogoSource } from "../app/utils/brand-logo";

describe("brand logo preview", () => {
  it("uses B by default and for unrelated values", () => {
    for (const value of [undefined, null, "", "other", ["logo-a"], ["logo-a", "other"], ["logo-b"], ["logo-b", "logo-a"]]) {
      expect(brandLogoSource(value)).toBe("/brand/logo-b.svg");
    }
  });

  it("uses A only for the explicit preview marker", () => {
    expect(brandLogoSource("logo-a")).toBe("/brand/logo-a.webp");
  });
  it("uses the original component only for the explicit logo-b marker", () => {
    expect(brandLogoSource("logo-b")).toBeNull();
  });
});