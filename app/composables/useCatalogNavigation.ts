import type { CategoryCardDto } from "~/types/catalog";

/** Корневые категории каталога для верхнего меню на главной и внутренних страницах. */
export async function useCatalogNavigation() {
  const { data } = await useAsyncData<CategoryCardDto[]>(
    "nav-categories",
    () => $fetch<CategoryCardDto[]>("/api/catalog"),
    { deep: false },
  );

  return computed(() => (data.value ?? []).filter((category) => category.parentId === null));
}
