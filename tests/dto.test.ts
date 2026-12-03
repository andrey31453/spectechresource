import { describe, expect, it } from "vitest";
import type { Decimalish } from "~~/server/utils/dto";
import { money, toCategoryCard, toCity, toFaq, toProductCard, toProductListCard, toSite } from "~~/server/utils/dto";

/** Prisma-`Decimal` в тестах не нужен: контракт `money` — любой объект с `toFixed`. */
const decimal = (value: string): Decimalish => ({ toFixed: () => value });

describe("money", () => {
  it("отдаёт Decimal строкой с двумя знаками", () => {
    expect(money(decimal("26000.00"))).toBe("26000.00");
    expect(money(decimal("0.00"))).toBe("0.00");
  });

  it("null и undefined означают «цена по запросу»", () => {
    expect(money(null)).toBeNull();
    expect(money(undefined)).toBeNull();
  });
});

describe("toCity", () => {
  it("оставляет только slug, name, nameIn", () => {
    expect(toCity({ slug: "moskva", name: "Москва", nameIn: "Москве", id: "c1" } as never)).toEqual({
      slug: "moskva",
      name: "Москва",
      nameIn: "Москве",
    });
  });
});

describe("toCategoryCard", () => {
  const citySlug = "moskve";

  it("превращает Decimal в строку и сохраняет единицу цены", () => {
    expect(
      toCategoryCard({
        id: "cat-1",
        parentId: "root-1",
        slug: "gusenichnogo-ekskavatora",
        title: "Гусеничные экскаваторы",
        nameGenitive: "гусеничного экскаватора",
        priceFrom: decimal("26000.00"),
        priceUnit: "SHIFT",
        sortOrder: 30,
        _count: { children: 0, products: 3 },
      }, citySlug),
    ).toEqual({
      id: "cat-1",
      parentId: "root-1",
      slug: "gusenichnogo-ekskavatora",
      title: "Гусеничные экскаваторы",
      nameGenitive: "гусеничного экскаватора",
      priceFrom: "26000.00",
      priceUnit: "SHIFT",
      image: null,
      description: null,
      sortOrder: 30,
      childrenCount: 0,
      productsCount: 3,
      href: "/arenda-gusenichnogo-ekskavatora-v-moskve",
    });
  });

  it("первое фото галереи становится обложкой карточки", () => {
    expect(
      toCategoryCard({
        id: "cat-2",
        parentId: null,
        slug: "mini-ekskavatora",
        title: "Мини-экскаваторы",
        nameGenitive: "мини-экскаватора",
        priceFrom: null,
        priceUnit: "SHIFT",
        gallery: ["/uploads/type-cover.webp", "/uploads/type-2.webp"],
      }, citySlug).image,
    ).toBe("/uploads/type-cover.webp");
  });

  it("без цены отдаёт null, а не 0", () => {
    expect(
      toCategoryCard({
        id: "cat-3",
        parentId: null,
        slug: "transheekopatel",
        title: "Траншеекопатели",
        nameGenitive: "траншеекопателя",
        priceFrom: null,
        priceUnit: "PER_METER",
      }, citySlug).priceFrom,
    ).toBeNull();
  });
});

describe("toProductCard", () => {
  const citySlug = "moskve";
  const product = {
    id: "p1",
    slug: "cat-320",
    brand: "Caterpillar",
    model: "320",
    shortDesc: "Разработка котлованов",
    pricePerShift: decimal("28000.00"),
    pricePerHour: decimal("4000.00"),
    photos: ["/uploads/model-cover.webp", "/uploads/model-2.webp"],
    specs: [
      { name: "Масса, т", value: "20" },
      { name: "Глубина копания, м", value: "6,7" },
    ],
    category: {
      slug: "gusenichnogo-ekskavatora",
      title: "Гусеничные экскаваторы",
    },
  };

  it("отдаёт цены строками, первое фото и характеристики без sortOrder", () => {
    expect(toProductCard(product, citySlug)).toEqual({
      id: "p1",
      slug: "cat-320",
      categorySlug: "gusenichnogo-ekskavatora",
      categoryTitle: "Гусеничные экскаваторы",
      brand: "Caterpillar",
      model: "320",
      shortDesc: "Разработка котлованов",
      pricePerShift: "28000.00",
      pricePerHour: "4000.00",
      photo: "/uploads/model-cover.webp",
      photos: product.photos,
      specs: [
        { name: "Масса, т", value: "20" },
        { name: "Глубина копания, м", value: "6,7" },
      ],
      href: "/arenda-cat-320-v-moskve",
    });
  });

  it("без фото и без цены за час отдаёт null — карточка рисует заглушку", () => {
    const dto = toProductCard({ ...product, photos: [], pricePerHour: null }, citySlug);

    expect(dto.photo).toBeNull();
    expect(dto.pricePerHour).toBeNull();
  });

  it("не подменяет отсутствующее описание и сохраняет весь список характеристик", () => {
    const specs = [...product.specs, { name: "Ширина, м", value: "1,7" }];
    const dto = toProductCard({ ...product, shortDesc: null, specs }, citySlug);
    expect(dto.shortDesc).toBeNull();
    expect(dto.specs).toEqual(specs);
  });
});

describe("toProductListCard", () => {
  const citySlug = "moskve";
  const product = {
    id: "p1",
    slug: "cat-320",
    brand: "Caterpillar",
    model: "320",
    shortDesc: "Разработка котлованов",
    pricePerShift: decimal("28000.00"),
    pricePerHour: decimal("4000.00"),
    photos: ["/uploads/model-cover.webp", "/uploads/model-2.webp"],
    category: { slug: "gusenichnogo-ekskavatora", title: "Гусеничные экскаваторы" },
  };

  it("отдаёт только поля карточки списка без specs и полной галереи", () => {
    expect(toProductListCard(product, citySlug)).toEqual({
      id: "p1",
      slug: "cat-320",
      categorySlug: "gusenichnogo-ekskavatora",
      categoryTitle: "Гусеничные экскаваторы",
      brand: "Caterpillar",
      model: "320",
      shortDesc: "Разработка котлованов",
      pricePerShift: "28000.00",
      pricePerHour: "4000.00",
      photo: "/uploads/model-cover.webp",
      href: "/arenda-cat-320-v-moskve",
    });
  });

  it("без фото отдаёт null, не сериализуя пустой массив", () => {
    expect(toProductListCard({ ...product, photos: [] }, citySlug).photo).toBeNull();
  });
});

describe("toSite", () => {
  it("отдаёт все поля настроек и вложенный город без id", () => {
    const site = toSite({
      companyName: "ООО «СПЕЦТЕХРЕСУРС»",
      phone: "+7 (495) 000-00-00",
      email: "info@example.com",
      telegram: "https://t.me/example",
      whatsapp: null,
      maxMessenger: null,
      workingHours: "Пн–Пт, 9:00–19:00",
      address: "Москва, ул. Примерная, 1",
      mapLat: 55.75,
      mapLng: 37.61,
      legalName: "ООО «СПЕЦТЕХРЕСУРС»",
      inn: "7700000000",
      ogrn: "1157700000000",
      legalAddress: "Москва, ул. Примерная, 1",
      priceDisclaimer: "Цены не являются публичной офертой.",
      metrikaId: "12345678",
      city: { slug: "moskva", name: "Москва", nameIn: "Москве" },
    });

    expect(site.city).toEqual({ slug: "moskva", name: "Москва", nameIn: "Москве" });
    expect(Object.keys(site).sort()).toEqual(
      [
        "address",
        "city",
        "companyName",
        "email",
        "inn",
        "legalAddress",
        "legalName",
        "mapLat",
        "mapLng",
        "maxMessenger",
        "metrikaId",
        "ogrn",
        "phone",
        "priceDisclaimer",
        "telegram",
        "whatsapp",
        "workingHours",
      ].sort(),
    );
  });
});

describe("toFaq", () => {
  it("отдаёт только вопрос и ответ — без id и служебных полей", () => {
    expect(
      toFaq([
        { question: "Нужен ли договор?", answer: "Да, работаем с юрлицами.", id: "f1" } as never,
      ]),
    ).toEqual([{ question: "Нужен ли договор?", answer: "Да, работаем с юрлицами." }]);
  });

  it("на пустом массиве возвращает пустой массив", () => {
    expect(toFaq([])).toEqual([]);
  });
});
