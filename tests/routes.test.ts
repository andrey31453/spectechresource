import { describe, expect, it } from "vitest";
import { categoryPath, productPath } from "~/utils/routes";

describe("categoryPath", () => {
  it("ведёт в корень каталога без вложенных сегментов (ADR-6)", () => {
    expect(categoryPath()).toBe("/catalog");
    expect(categoryPath()).not.toMatch(/\/$/);
  });

  it("вкладывает категории друг в друга и пропускает пустые сегменты", () => {
    expect(categoryPath("zemlyanye-raboty", "gusenichnogo-ekskavatora")).toBe(
      "/catalog/zemlyanye-raboty/gusenichnogo-ekskavatora",
    );
    expect(categoryPath("zemlyanye-raboty", null, undefined)).toBe("/catalog/zemlyanye-raboty");
  });
});

describe("productPath", () => {
  it("вкладывает товар в путь своей категории без завершающего слеша", () => {
    const path = productPath(["zemlyanye-raboty", "gusenichnogo-ekskavatora"], "cat-320");

    expect(path).toBe("/catalog/zemlyanye-raboty/gusenichnogo-ekskavatora/cat-320");
    expect(path).not.toMatch(/\/$/);
  });

  it("не включает город в адрес", () => {
    expect(productPath(["mini-ekskavatora"], "cat-320")).toBe("/catalog/mini-ekskavatora/cat-320");
  });
});
