import { describe, expect, it } from "vitest";
import { safeParse } from "valibot";
import { modelSlug } from "#shared/utils/model-slug";
import { ProductCreateSchema, ProductUpdateSchema } from "#shared/schemas/catalog";
import { LeadSchema } from "#shared/schemas/leads";
import { buildLeadCreateData } from "~~/server/utils/leads";
import { buildLeadPayload } from "~/mail-form/payload";

describe("product pages", () => {
  it("генерирует стартовый код для латиницы и кириллицы", () => {
    expect(modelSlug("CAT", "320 GC")).toBe("cat-320-gc");
    expect(modelSlug("ЧЕТРА", "Т-35")).toBe("chetra-t-35");
    expect(modelSlug("", "")).toBe("model");
    expect(modelSlug("a", "")).toBe("model-a");
    expect(modelSlug("a".repeat(100), "b").length).toBeLessThanOrEqual(80);
  });
  it("проверяет сохранённый код, не требуя его при создании товара", () => {
    expect(safeParse(ProductCreateSchema, { brand: "CAT", model: "320" }).success).toBe(true);
    expect(safeParse(ProductUpdateSchema, { slug: "cat-320" }).success).toBe(true);
    expect(safeParse(ProductUpdateSchema, { slug: "../cat" }).success).toBe(false);
    expect(safeParse(ProductUpdateSchema, { slug: "" }).success).toBe(false);
  });
  it("переносит товар из формы в заявку", () => {
    const payload = buildLeadPayload({
      requestId: "12345678-1234-4234-8234-123456789012", name: "Иван", phone: "+79991234567",
      consent: true, place: "equipment", pageUrl: "https://example.com/catalog/ekskavatora/cat-320",
      categorySlug: "ekskavatora", productId: "product-1",
    });
    const parsed = safeParse(LeadSchema, payload);
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    const data = buildLeadCreateData(parsed.output, { ip: null, userAgent: null, consentVersion: "1" }, { categoryId: "cat-1", productId: "product-1" });
    expect(data).toMatchObject({ categoryId: "cat-1", productId: "product-1" });
  });
});
