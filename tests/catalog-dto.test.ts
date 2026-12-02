import { describe, expect, it } from "vitest";
import type { Decimalish } from "~~/server/utils/dto";
import { minimumShiftPrices } from "~~/server/utils/dto";
import {
  toAdminCategory,
  toAdminCategoryListItem,
  toAdminProduct,
} from "~~/server/utils/catalog-admin";

const decimal = (value: string): Decimalish => ({ toFixed: () => value });
const updatedAt = new Date("2026-11-15T10:00:00.000Z");

describe("minimumShiftPrices", () => {
  it("calculates the numeric minimum independently for each category", () => {
    const prices = minimumShiftPrices([
      { categoryId: "a", pricePerShift: decimal("10000.00") },
      { categoryId: "a", pricePerShift: decimal("900.25") },
      { categoryId: "a", pricePerShift: decimal("900.26") },
      { categoryId: "b", pricePerShift: decimal("12000.00") },
      { categoryId: "c", pricePerShift: null },
      { categoryId: null, pricePerShift: decimal("100.00") },
    ]);
    expect(prices.get("a")?.toFixed(2)).toBe("900.25");
    expect(prices.get("b")?.toFixed(2)).toBe("12000.00");
    expect(prices.has("c")).toBe(false);
    expect(prices.size).toBe(2);
    expect(minimumShiftPrices([]).size).toBe(0);
  });
});

const productInput = {
  id: "product-1",
  slug: "cat-320",
  categoryId: "cat-1",
  category: { id: "cat-1", title: "Гусеничные экскаваторы", slug: "gusenichnogo-ekskavatora" },
  brand: "JCB",
  model: "3CX",
  shortDesc: "Для погрузки и земляных работ",
  pricePerShift: decimal("26000.00"),
  pricePerHour: null,
  photos: ["/uploads/jcb-3cx.jpg"],
  isPublished: true,
  sortOrder: 10,
  specs: [
    { name: "Масса, т", value: "7,2" },
    { name: "Ковш, м³", value: "1,0" },
  ],
};

describe("toAdminCategoryListItem", () => {
  it("отдаёт счётчики детей и товаров и дату в ISO, без createdAt", () => {
    const dto = toAdminCategoryListItem({
      id: "cat-1",
      parentId: "root-1",
      parent: { title: "Земляные работы" },
      slug: "gusenichnogo-ekskavatora",
      title: "Гусеничные экскаваторы",
      nameGenitive: "гусеничного экскаватора",
      priceFrom: decimal("26000.00"),
      priceUnit: "SHIFT",
      sortOrder: 10,
      isPublished: false,
      updatedAt,
      _count: { children: 2, products: 3 },
    });

    expect(dto).toMatchObject({
      id: "cat-1",
      parentTitle: "Земляные работы",
      childrenCount: 2,
      productsCount: 3,
      priceFrom: "26000.00",
      isPublished: false,
      updatedAt: "2026-11-15T10:00:00.000Z",
    });
    expect("createdAt" in dto).toBe(false);
  });

  it("без цены — null, а не 0", () => {
    const dto = toAdminCategoryListItem({
      id: "cat-2",
      parentId: null,
      slug: "katki",
      title: "Катки",
      nameGenitive: "катка",
      priceFrom: null,
      priceUnit: "HOUR",
      sortOrder: 20,
      isPublished: true,
      updatedAt,
      _count: { children: 0, products: 0 },
    });

    expect(dto.priceFrom).toBeNull();
    expect(dto.parentTitle).toBeNull();
  });
});

describe("toAdminProduct", () => {
  it("характеристики отдаёт парами имя → значение в исходном порядке", () => {
    const dto = toAdminProduct(productInput);

    expect(dto.pricePerShift).toBe("26000.00");
    expect(dto.shortDesc).toBe("Для погрузки и земляных работ");
    expect(dto.pricePerHour).toBeNull();
    expect(dto.specs).toEqual([
      { name: "Масса, т", value: "7,2" },
      { name: "Ковш, м³", value: "1,0" },
    ]);
  });
});

describe("toAdminCategory", () => {
  it("собирает карточку с родителем, товарами и похожими категориями", () => {
    const dto = toAdminCategory({
      id: "cat-1",
      parentId: "root-1",
      parent: { title: "Земляные работы" },
      slug: "gusenichnogo-ekskavatora",
      title: "Гусеничные экскаваторы",
      nameGenitive: "гусеничного экскаватора",
      h1: null,
      shortDesc: null,
      description: null,
      descriptionTop: "Описание перед товарами",
      worksPerformed: null,
      colorTheme: "WHITE",
      image: null,
      gallery: [],
      priceFrom: decimal("26000.00"),
      priceUnit: "SHIFT",
      minOrder: "минимум 4 часа",
      deliveryTerms: null,
      deliveryPrice: decimal("5000.00"),
      crewAvailable: true,
      withoutCrewAvailable: false,
      seoTitle: null,
      seoDescription: null,
      seoText: null,
      sortOrder: 10,
      isPublished: true,
      updatedAt,
      _count: { children: 0, products: 1 },
      products: [productInput],
      relatedFrom: [{ target: { id: "cat-3", slug: "mini-ekskavatora", title: "Мини-экскаваторы" } }],
    });

    expect(dto.parentTitle).toBe("Земляные работы");
    expect(dto.descriptionTop).toBe("Описание перед товарами");
    expect(dto.products[0]?.specs).toEqual([
      { name: "Масса, т", value: "7,2" },
      { name: "Ковш, м³", value: "1,0" },
    ]);
    expect(dto.related).toEqual([{ id: "cat-3", slug: "mini-ekskavatora", title: "Мини-экскаваторы" }]);
    expect(dto.deliveryPrice).toBe("5000.00");
    expect(dto.updatedAt).toBe("2026-11-15T10:00:00.000Z");
  });
});
