import type { ProductCardDto } from "~/types/catalog";

/**
 * Быстрый подбор главной: по одной машине из категории, с ценой и коротким описанием.
 * Длинное описание самосвалов («Аренда самосвала … в Москве и МО. Исправная техника…»,
 * ~275 символов) в карточках ряда выглядит как простыня и рвёт высоту карточки, поэтому
 * такие машины в подбор не берём. Порог выбран по карточкам-эталонам блока
 * (Doosan SD200 — 139, CASE SR130 — 129 символов).
 */
const MAX_SHORT_DESC_LENGTH = 145;

export function homeQuickPicks(products: ProductCardDto[]): ProductCardDto[] {
  const categories = new Set<string>();
  return products.filter(product => {
    const price = product.pricePerShift ?? product.pricePerHour;
    if (!product.categorySlug || categories.has(product.categorySlug) || !price || !Number.isFinite(Number(price)) || Number(price) <= 0) return false;
    if (product.shortDesc && product.shortDesc.length > MAX_SHORT_DESC_LENGTH) return false;
    categories.add(product.categorySlug);
    return true;
  }).slice(0, 6);
}
