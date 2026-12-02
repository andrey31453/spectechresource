import { describe, expect, it } from "vitest";
import { homeCategorySections, sortCategoryCards } from "~/utils/home-type-cards";
import type { CategoryCardDto, HomeCategoryDto } from "~/types/catalog";

const child = (slug: string, title: string, sortOrder = 10): CategoryCardDto => ({
  id: slug,
  parentId: "earth",
  slug,
  title,
  nameGenitive: null,
  priceFrom: null,
  priceUnit: "SHIFT",
  image: null,
  sortOrder,
  childrenCount: 0,
  productsCount: 0,
  href: `/arenda-${slug}-v-moskve`,
});

const category = (patch: Partial<HomeCategoryDto> = {}): HomeCategoryDto => ({
  id: "earth",
  parentId: null,
  slug: "earth",
  title: "Земляные работы",
  nameGenitive: null,
  priceFrom: null,
  priceUnit: "SHIFT",
  image: null,
  description: "Описание раздела",
  sortOrder: 10,
  childrenCount: 2,
  productsCount: 0,
  href: "/arenda-earth-v-moskve",
  children: [child("ekskavatory", "Экскаваторы"), child("katki", "Катки")],
  ...patch,
});

describe("homepage category sections", () => {
  it("берёт название и описание непосредственно из категории", () => {
    const [section] = homeCategorySections([category()]);

    expect(section).toMatchObject({ slug: "earth", title: "Земляные работы", lead: "Описание раздела" });
    expect(section?.cards.map((card) => card.slug)).toEqual(["ekskavatory", "katki"]);
  });

  it("для категории без детей показывает саму категорию", () => {
    const [section] = homeCategorySections([category({ children: [] })]);

    expect(section?.cards.map((card) => card.slug)).toEqual(["earth"]);
    expect(section?.lead).toBe("Описание раздела");
  });

  it("пустой каталог даёт пустой список, пустое описание — пустую подпись", () => {
    expect(homeCategorySections([])).toEqual([]);
    expect(homeCategorySections([category({ description: null })])[0]?.lead).toBe("");
  });
});

describe("homepage catalog card order", () => {
  it("ставит карточки по sortOrder, не меняя исходный массив", () => {
    const cards = [child("late", "Поздняя", 30), child("early", "Ранняя", 10), child("middle", "Средняя", 20)];

    expect(sortCategoryCards(cards).map((card) => card.slug)).toEqual(["early", "middle", "late"]);
    expect(cards.map((card) => card.slug)).toEqual(["late", "early", "middle"]);
  });
});
