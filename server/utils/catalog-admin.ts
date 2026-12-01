import { money, type Decimalish, type PriceUnit } from "./dto";

/**
 * DTO админ-каталога: Prisma-строки → плоский JSON для форм и таблиц.
 * Decimal отдаём строкой (как в публичном API), числа не округляем повторно,
 * даты — ISO, служебные поля (`createdAt`) наружу не отдаём.
 *
 * Категория — самовложенная: список показывает родителя и счётчики детей и товаров,
 * карточка — поля, товары с характеристиками и «похожие категории».
 */

export interface AdminCategoryRefDto {
  id: string;
  slug: string;
  title: string;
}

export function toAdminCategoryRef(category: {
  id: string;
  slug: string;
  title: string;
}): AdminCategoryRefDto {
  return { id: category.id, slug: category.slug, title: category.title };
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

export function toAdminProduct(product: {
  id: string;
  slug: string;
  categoryId: string | null;
  category: { id: string; title: string; slug: string } | null;
  brand: string;
  model: string;
  shortDesc: string | null;
  pricePerShift: Decimalish | null;
  pricePerHour: Decimalish | null;
  photos: string[];
  isPublished: boolean;
  sortOrder: number;
  specs: Array<{ name: string; value: string }>;
}): AdminProductDto {
  return {
    id: product.id,
    slug: product.slug,
    categoryId: product.categoryId,
    category: product.category,
    brand: product.brand,
    model: product.model,
    shortDesc: product.shortDesc,
    pricePerShift: money(product.pricePerShift),
    pricePerHour: money(product.pricePerHour),
    photos: product.photos,
    isPublished: product.isPublished,
    sortOrder: product.sortOrder,
    specs: product.specs.map((spec) => ({ name: spec.name, value: spec.value })),
  };
}

export interface AdminCategoryListItemDto {
  id: string;
  parentId: string | null;
  parentTitle: string | null;
  slug: string;
  title: string;
  nameGenitive: string | null;
  priceFrom: string | null;
  priceUnit: PriceUnit;
  sortOrder: number;
  isPublished: boolean;
  childrenCount: number;
  productsCount: number;
  updatedAt: string;
}

export function toAdminCategoryListItem(category: {
  id: string;
  parentId: string | null;
  parent?: { title: string } | null;
  slug: string;
  title: string;
  nameGenitive: string | null;
  priceFrom: Decimalish | null;
  priceUnit: PriceUnit;
  sortOrder: number;
  isPublished: boolean;
  updatedAt: Date;
  _count?: { children: number; products: number };
}): AdminCategoryListItemDto {
  return {
    id: category.id,
    parentId: category.parentId,
    parentTitle: category.parent?.title ?? null,
    slug: category.slug,
    title: category.title,
    nameGenitive: category.nameGenitive,
    priceFrom: money(category.priceFrom),
    priceUnit: category.priceUnit,
    sortOrder: category.sortOrder,
    isPublished: category.isPublished,
    childrenCount: category._count?.children ?? 0,
    productsCount: category._count?.products ?? 0,
    updatedAt: category.updatedAt.toISOString(),
  };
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

export function toAdminCategory(category: {
  id: string;
  parentId: string | null;
  parent?: { title: string } | null;
  slug: string;
  title: string;
  nameGenitive: string | null;
  h1: string | null;
  shortDesc: string | null;
  description: string | null;
  descriptionTop: string | null;
  worksPerformed: string | null;
  colorTheme: string;
  image: string | null;
  gallery: string[];
  priceFrom: Decimalish | null;
  priceUnit: PriceUnit;
  minOrder: string | null;
  deliveryTerms: string | null;
  deliveryPrice: Decimalish | null;
  crewAvailable: boolean;
  withoutCrewAvailable: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
  seoText: string | null;
  sortOrder: number;
  isPublished: boolean;
  updatedAt: Date;
  _count?: { children: number; products: number };
  products: Array<Parameters<typeof toAdminProduct>[0]>;
  relatedFrom: Array<{ target: { id: string; slug: string; title: string } }>;
}): AdminCategoryDto {
  return {
    ...toAdminCategoryListItem(category),
    h1: category.h1,
    shortDesc: category.shortDesc,
    description: category.description,
    descriptionTop: category.descriptionTop,
    worksPerformed: category.worksPerformed,
    colorTheme: category.colorTheme,
    image: category.image,
    gallery: category.gallery,
    minOrder: category.minOrder,
    deliveryTerms: category.deliveryTerms,
    deliveryPrice: money(category.deliveryPrice),
    crewAvailable: category.crewAvailable,
    withoutCrewAvailable: category.withoutCrewAvailable,
    seoTitle: category.seoTitle,
    seoDescription: category.seoDescription,
    seoText: category.seoText,
    products: category.products.map(toAdminProduct),
    related: category.relatedFrom.map((link) => toAdminCategoryRef(link.target)),
  };
}
