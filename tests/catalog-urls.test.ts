import { describe, expect, it } from "vitest";
import {
  catalogSlugFromHref,
  categoryHref,
  cityUrlSlug,
  productHref,
} from "#shared/utils/catalog-urls";

describe("cityUrlSlug", () => {
  it("берёт предложную форму города и транслитерирует её", () => {
    expect(cityUrlSlug({ slug: "moskva", nameIn: "Москве" })).toBe("moskve");
  });

  it("падает обратно на код города, если предложная форма пустая", () => {
    expect(cityUrlSlug({ slug: "spb", nameIn: " " })).toBe("spb");
  });
});

describe("categoryHref", () => {
  it("строит плоский адрес с городом", () => {
    expect(categoryHref("ekskavator", "moskve")).toBe("/arenda-ekskavator-v-moskve");
  });

  it("разбирает код категории обратно", () => {
    expect(catalogSlugFromHref("/arenda-ekskavator-v-moskve", "moskve")).toBe("ekskavator");
    expect(catalogSlugFromHref("arenda-gusenichnogo-ekskavatora-v-moskve", "moskve")).toBe(
      "gusenichnogo-ekskavatora",
    );
  });

  it("не принимает чужой город и старый вложенный адрес", () => {
    expect(catalogSlugFromHref("/arenda-ekskavator-v-spb", "moskve")).toBeNull();
    expect(catalogSlugFromHref("/catalog/ekskavator", "moskve")).toBeNull();
  });
});

describe("productHref", () => {
  it("строит адрес товара с префиксом аренды", () => {
    expect(productHref("jcb-3cx", "moskve")).toBe("/arenda-jcb-3cx-v-moskve");
  });

  it("разбирает сегмент и полный путь", () => {
    expect(catalogSlugFromHref("arenda-jcb-3cx-v-moskve", "moskve")).toBe("jcb-3cx");
    expect(catalogSlugFromHref("/arenda-jcb-3cx-v-moskve", "moskve")).toBe("jcb-3cx");
  });

  it("разбирает тот же формат, что и категория, и не принимает чужой город", () => {
    expect(catalogSlugFromHref("/arenda-ekskavator-v-moskve", "moskve")).toBe("ekskavator");
    expect(catalogSlugFromHref("/arenda-jcb-3cx-v-spb", "moskve")).toBeNull();
    expect(catalogSlugFromHref("/catalog/ekskavator/jcb-3cx", "moskve")).toBeNull();
    expect(catalogSlugFromHref("jcb-3cx", "moskve")).toBeNull();
  });
});
