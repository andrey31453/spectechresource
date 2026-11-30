import { describe, expect, it } from "vitest";
import { brandLogoSource } from "../app/utils/brand-logo";

describe("brand logo preview", () => {
  it("uses B by default and for unrelated values", () => {
    for (const value of [undefined, null, "", "other", ["logo-a"], ["logo-a", "other"]]) {
      expect(brandLogoSource(value)).toBe("/brand/logo-b.svg");
    }
  });

  it("uses A only for the explicit preview marker", () => {
    expect(brandLogoSource("logo-a")).toBe("/brand/logo-a.webp");
  });
});