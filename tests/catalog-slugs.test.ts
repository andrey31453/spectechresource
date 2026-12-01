import { describe, expect, it } from "vitest";
import { categorySlugRedirect, productSlugRedirect } from "~~/server/utils/catalog-slugs";

describe("categorySlugRedirect", () => {
  it("перенаправляет корневую категорию", () => {
    expect(categorySlugRedirect(["zemleroynaya-tehnika"], ["zemlyanye-raboty"])).toEqual({
      from: "/catalog/zemleroynaya-tehnika",
      to: "/catalog/zemlyanye-raboty",
    });
  });

  it("учитывает вложенность категории в пути", () => {
    expect(
      categorySlugRedirect(
        ["zemlyanye-raboty", "gusenichnogo-ekskavatora"],
        ["zemlyanye-raboty", "gusechnyh-ekskavatorov"],
      ),
    ).toEqual({
      from: "/catalog/zemlyanye-raboty/gusenichnogo-ekskavatora",
      to: "/catalog/zemlyanye-raboty/gusechnyh-ekskavatorov",
    });
  });

  it("без смены пути редирект не нужен", () => {
    expect(categorySlugRedirect(["same"], ["same"])).toBeNull();
  });
});

describe("productSlugRedirect", () => {
  it("старый адрес товара ведёт на новый внутри своей категории", () => {
    expect(
      productSlugRedirect(
        ["zemlyanye-raboty", "gusenichnogo-ekskavatora"],
        "cat-320",
        ["zemlyanye-raboty", "gusenichnogo-ekskavatora"],
        "cat-320-gc",
      ),
    ).toEqual({
      from: "/catalog/zemlyanye-raboty/gusenichnogo-ekskavatora/cat-320",
      to: "/catalog/zemlyanye-raboty/gusenichnogo-ekskavatora/cat-320-gc",
    });
  });

  it("учитывает переезд товара в другую категорию", () => {
    expect(
      productSlugRedirect(
        ["zemlyanye-raboty"],
        "cat-320",
        ["zemlyanye-raboty", "gusenichnogo-ekskavatora"],
        "cat-320",
      ),
    ).toEqual({
      from: "/catalog/zemlyanye-raboty/cat-320",
      to: "/catalog/zemlyanye-raboty/gusenichnogo-ekskavatora/cat-320",
    });
  });

  it("без изменений редирект не нужен", () => {
    expect(
      productSlugRedirect(["gusenichnogo-ekskavatora"], "same", ["gusenichnogo-ekskavatora"], "same"),
    ).toBeNull();
  });
});
