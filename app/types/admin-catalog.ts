import type { PriceUnitName } from "#shared/schemas/catalog";

/** DTO админ-каталога — зеркало `server/utils/catalog-admin.ts`. */

export interface AdminCategoryListItemDto {
  id: string;
  parentId: string | null;
  parentTitle: string | null;
  slug: string;
  title: string;
  nameGenitive: string | null;
  priceFrom: string | null;
  priceUnit: PriceUnitName;
  sortOrder: number;
  isPublished: boolean;
  childrenCount: number;
  productsCount: number;
  updatedAt: string;
}

export interface AdminCategoryDto extends AdminCategoryListItemDto {
  h1: string | null;
  shortDesc: string | null;
  description: string | null;
  descriptionTop: string | null;
  worksPerformed: string | null;
  colorTheme: string;
  image: string | null;
  gallery: string[];
  minOrder: string | null;
  deliveryTerms: string | null;
  deliveryPrice: string | null;
  crewAvailable: boolean;
  withoutCrewAvailable: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
  seoText: string | null;
  products: AdminProductDto[];
  related: AdminCategoryRefDto[];
}

export interface AdminProductDto {
  id: string;
  slug: string;
  categoryId: string | null;
  category: { id: string; title: string; slug: string } | null;
  brand: string;
  model: string;
  shortDesc: string | null;
  pricePerShift: string | null;
  pricePerHour: string | null;
  photos: string[];
  isPublished: boolean;
  sortOrder: number;
  specs: Array<{ name: string; value: string }>;
}

export interface AdminCategoryRefDto {
  id: string;
  slug: string;
  title: string;
}
