import type { ProductCardDto } from "~/types/catalog";

export function homeQuickPicks(products: ProductCardDto[]): ProductCardDto[] {
  const categories = new Set<string>();
  return products.filter(product => {
    const price = product.pricePerShift ?? product.pricePerHour;
    if (!product.categorySlug || categories.has(product.categorySlug) || !price || !Number.isFinite(Number(price)) || Number(price) <= 0) return false;
    categories.add(product.categorySlug);
    return true;
  }).slice(0, 6);
}
