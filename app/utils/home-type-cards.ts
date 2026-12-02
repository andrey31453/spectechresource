import type { CategoryCardDto, HomeCategoryDto } from "~/types/catalog";

/** Секция главной: корневая категория и её подкатегории (либо сама, если детей нет). */
export interface HomeCategorySection {
  slug: string;
  title: string;
  lead: string;
  cards: CategoryCardDto[];
}

export function homeCategorySections(categories: HomeCategoryDto[]): HomeCategorySection[] {
  return categories.map((category) => ({
    slug: category.slug,
    title: category.title,
    lead: category.description ?? "",
    cards: category.children.length ? category.children : [category],
  }));
}

/** Общий список карточек главной: глобальный порядок по `sortOrder`, как в макете. */
export function sortCategoryCards(cards: CategoryCardDto[]): CategoryCardDto[] {
  return [...cards].sort((a, b) => a.sortOrder - b.sortOrder || a.title.localeCompare(b.title, "ru"));
}
