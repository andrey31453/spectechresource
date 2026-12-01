import { describe, expect, it } from "vitest";
import type { AdminCategoryDto, AdminProductDto } from "~/types/admin-catalog";
import {
  categoryFormBody,
  categoryFormFrom,
  emptyCategoryForm,
  emptyProductForm,
  productFormBody,
  productFormFrom,
} from "~/utils/admin-catalog-forms";

const categoryDto: AdminCategoryDto = {
  id: "cat-1",
  parentId: null,
  parentTitle: null,
  slug: "zemlyanye-raboty",
  title: "Земляные работы",
  nameGenitive: "земляных работ",
  h1: null,
  shortDesc: "Экскаваторы и планировщики",
  description: null,
  descriptionTop: null,
  worksPerformed: null,
  colorTheme: "WHITE",
  image: null,
  gallery: ["/uploads/type-1.jpg", "/uploads/type-2.jpg"],
  priceFrom: "26000.00",
  priceUnit: "HOUR",
  minOrder: "минимум 4 часа",
  deliveryTerms: null,
  deliveryPrice: "5000.00",
  crewAvailable: true,
  withoutCrewAvailable: false,
  seoTitle: null,
  seoDescription: null,
  seoText: null,
  sortOrder: 10,
  isPublished: true,
  childrenCount: 9,
  productsCount: 3,
  updatedAt: "2026-11-15T10:00:00.000Z",
  products: [],
  related: [],
};

const productDto: AdminProductDto = {
  id: "product-1",
  slug: "cat-320",
  categoryId: "cat-1",
  category: { id: "cat-1", title: "Гусеничные экскаваторы", slug: "gusenichnogo-ekskavatora" },
  brand: "JCB",
  model: "3CX",
  shortDesc: "Работы на ограниченной площадке",
  pricePerShift: "26000.00",
  pricePerHour: null,
  photos: ["/uploads/jcb-1.jpg", "/uploads/jcb-2.jpg"],
  isPublished: true,
  sortOrder: 20,
  specs: [
    { name: "Масса, т", value: "7,2" },
    { name: "Ковш, м³", value: "1,0" },
  ],
};

describe("формы категории", () => {
  it("передаёт описание и тему между редактором и API", () => {
    const form = categoryFormFrom({ ...categoryDto, description: "Описание блока", colorTheme: "BLACK" });
    expect(categoryFormBody(form)).toMatchObject({ description: "Описание блока", colorTheme: "BLACK" });
    expect(categoryFormBody({ ...form, description: "  " })).toMatchObject({ description: null });
    expect(emptyCategoryForm().colorTheme).toBe("WHITE");
  });

  it("null-поля DTO превращаются в пустые строки", () => {
    const form = categoryFormFrom(categoryDto);

    expect(form.h1).toBe("");
    expect(form.seoText).toBe("");
    expect(form.sortOrder).toBe(10);
  });

  it("пустые необязательные поля уходят как null, строки обрезаются", () => {
    const body = categoryFormBody({
      ...emptyCategoryForm(),
      slug: "  novyy-razdel ",
      title: "  Новый раздел ",
      h1: "   ",
    });

    expect(body).toMatchObject({ slug: "novyy-razdel", title: "Новый раздел", h1: null, sortOrder: 10 });
  });

  it("читает, обрезает и очищает оба описания независимо", () => {
    const form = categoryFormFrom({ ...categoryDto, descriptionTop: "Верх", seoText: "Низ" });
    expect(form.descriptionTop).toBe("Верх");
    expect(form.seoText).toBe("Низ");
    expect(categoryFormFrom(categoryDto).descriptionTop).toBe("");
    expect(categoryFormBody({ ...form, descriptionTop: "  Верх  ", seoText: "  Низ  " })).toMatchObject({ descriptionTop: "Верх", seoText: "Низ" });
    expect(categoryFormBody({ ...form, descriptionTop: "  ", seoText: "" })).toMatchObject({ descriptionTop: null, seoText: null });
  });

  it("цена и галерея читаются из DTO без хвостовых нулей", () => {
    const form = categoryFormFrom(categoryDto);

    expect(form.priceFrom).toBe("26000");
    expect(form.deliveryPrice).toBe("5000");
    expect(form.gallery).toEqual(["/uploads/type-1.jpg", "/uploads/type-2.jpg"]);
  });

  it("обратное преобразование собирает массив фото и сохраняет числа", () => {
    const body = categoryFormBody(categoryFormFrom(categoryDto));

    expect(body).toMatchObject({
      parentId: null,
      priceFrom: "26000",
      priceUnit: "HOUR",
      deliveryPrice: "5000",
      gallery: ["/uploads/type-1.jpg", "/uploads/type-2.jpg"],
      worksPerformed: null,
    });
  });

  it("пустые строки в тексте и фото не создают пустых значений", () => {
    const body = categoryFormBody({ ...emptyCategoryForm(), priceFrom: "   ", gallery: [" ", ""] });

    expect(body.priceFrom).toBeNull();
    expect(body.gallery).toEqual([]);
    expect(body.minOrder).toBeNull();
  });
});

describe("формы товара", () => {
  it("читает, обрезает и очищает краткое описание", () => {
    expect(productFormFrom(productDto).shortDesc).toBe(productDto.shortDesc);
    expect(productFormFrom({ ...productDto, shortDesc: null }).shortDesc).toBe("");
    expect(productFormBody({ ...emptyProductForm(), shortDesc: "  Для погрузки  " }).shortDesc).toBe("Для погрузки");
    expect(productFormBody({ ...emptyProductForm(), shortDesc: "  " }).shortDesc).toBeNull();
  });

  it("характеристики без названия и значения отбрасываются", () => {
    const body = productFormBody({
      ...emptyProductForm(),
      slug: "cat-320",
      brand: " JCB ",
      model: " 3CX ",
      specs: [
        { name: " Масса, т ", value: " 7,2 " },
        { name: "", value: "" },
      ],
    });

    expect(body.brand).toBe("JCB");
    expect(body.model).toBe("3CX");
    expect(body.specs).toEqual([{ name: "Масса, т", value: "7,2" }]);
  });

  it("фотографии обрезаются и пустые адреса отбрасываются", () => {
    const body = productFormBody({ ...emptyProductForm(), photos: ["/a.jpg", "", "  /b.jpg  "] });

    expect(body.photos).toEqual(["/a.jpg", "/b.jpg"]);
  });

  it("товар без характеристик получает одну пустую строку для ввода", () => {
    const form = productFormFrom({ ...productDto, specs: [] });

    expect(form.specs).toEqual([{ name: "", value: "" }]);
    expect(form.pricePerShift).toBe("26000");
  });
});
