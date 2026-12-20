/** DTO публичного API. Источник: server/api/* (см. docs/specs/data-restructure.md). */

import type { ContentPart } from "#shared/utils/shortcodes";

export type PriceUnit = "SHIFT" | "HOUR" | "PER_METER";

export interface CityDto {
  slug: string;
  name: string;
  nameIn: string;
}

/** Карточка категории в списках и дереве. `href` — готовый адрес `/arenda-…`. */
export interface CategoryCardDto {
  id: string;
  parentId: string | null;
  slug: string;
  title: string;
  nameGenitive: string | null;
  priceFrom: string | null;
  priceUnit: PriceUnit;
  /** Обложка: `image` категории или первое фото галереи. */
  image: string | null;
  description?: string | null;
  /** Порядок в списках: меньше — выше. */
  sortOrder: number;
  childrenCount: number;
  productsCount: number;
  href: string;
}

/** Товар в списках и на странице категории. */
export interface ProductCardDto {
  id: string;
  slug: string;
  categorySlug: string | null;
  categoryTitle: string | null;
  brand: string;
  model: string;
  shortDesc: string | null;
  pricePerShift: string | null;
  pricePerHour: string | null;
  /** Первое фото; null — фото ещё не загружено. */
  photo: string | null;
  photos: string[];
  specs: Array<{ name: string; value: string }>;
  href: string;
}

/** Товар в списках категории: без полной галереи и характеристик — только карточка. */
export interface ProductListCardDto {
  id: string;
  slug: string;
  categorySlug: string | null;
  categoryTitle: string | null;
  brand: string;
  model: string;
  shortDesc: string | null;
  pricePerShift: string | null;
  pricePerHour: string | null;
  photo: string | null;
  href: string;
}

export interface FaqDto {
  question: string;
  answer: string;
}

export interface BreadcrumbDto {
  name: string;
  path: string;
}

/** Категория целиком: описание, SEO, дети, товары, крошки, FAQ, похожие. */
export interface CategoryDetailDto {
  id: string;
  slug: string;
  title: string;
  nameGenitive: string | null;
  h1: string | null;
  shortDesc: string | null;
  descriptionTopParts: ContentPart[];
  worksPerformedParts: ContentPart[];
  image: string | null;
  gallery: string[];
  priceFrom: string | null;
  priceUnit: PriceUnit;
  minOrder: string | null;
  deliveryTerms: string | null;
  deliveryPrice: string | null;
  crewAvailable: boolean;
  withoutCrewAvailable: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
  seoTextParts: ContentPart[];
  canonicalPath: string;
  breadcrumbs: BreadcrumbDto[];
  children: CategoryCardDto[];
  products: ProductListCardDto[];
  related: CategoryCardDto[];
  faq: FaqDto[];
}

/** Страница на главной в блоке «Услуги». */
export interface ServiceCardDto {
  slug: string;
  title: string;
  description: string | null;
  image?: string | null;
  href: string;
}

export interface HomeCategoryDto extends CategoryCardDto {
  children: CategoryCardDto[];
}

/** Лёгкий ответ `/api/nav` для шапки, подвала и форм (без товаров). */
export interface NavDto {
  categories: HomeCategoryDto[];
  services: ServiceCardDto[];
  about: { slug: string; title: string; href: string } | null;
}

export interface HomeDto {
  categories: HomeCategoryDto[];
  products: ProductCardDto[];
  services: ServiceCardDto[];
  faq: FaqDto[];
  about: { slug: string; title: string; href: string } | null;
}

export interface ReviewDto {
  id: string;
  author: string;
  company: string | null;
  position: string | null;
  text: string;
  rating: number;
  source: string | null;
  reviewDate: string | null;
}

export interface ThankLetterDto {
  id: string;
  title: string;
  company: string;
  person: string | null;
  excerpt: string | null;
  image: string | null;
  letterDate: string | null;
}

/** Бывшая услуга — теперь страница `/ {slug}`. */
export interface PageDetailDto {
  slug: string;
  title: string;
  description: string | null;
  image: string | null;
  contentParts: ContentPart[];
  contentBottomParts: ContentPart[];
  seoTitle: string | null;
  seoDescription: string | null;
  equipment: {
    categories: Array<{ slug: string; title: string; href: string }>;
    products: ProductCardDto[];
  };
  faq: FaqDto[];
  reviews: ReviewDto[];
  letters: ThankLetterDto[];
  updatedAt: string;
  canonicalPath: string;
}

export interface SiteDto {
  companyName: string;
  phone: string;
  email: string | null;
  telegram: string | null;
  whatsapp: string | null;
  maxMessenger: string | null;
  workingHours: string | null;
  address: string | null;
  mapLat: number | null;
  mapLng: number | null;
  legalName: string | null;
  inn: string | null;
  ogrn: string | null;
  legalAddress: string | null;
  priceDisclaimer: string;
  metrikaId: string | null;
  city: CityDto;
}
