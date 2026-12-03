/**
 * DTO для публичного API: Prisma-модели → плоский JSON.
 * Decimal отдаём строкой (в JSON он и так станет строкой, но так контракт явный).
 * Адреса категорий и товаров плоские и зависят только от их кода и города:
 * Оба адреса — `/arenda-{slug}-v-{city}`.
 */

import { categoryHref, productHref } from "../../shared/utils/catalog-urls";

export { categoryHref, productHref };

export type Decimalish = { toFixed(fractionDigits: number): string };

export type PriceUnit = "SHIFT" | "HOUR" | "PER_METER";

export function money(value: Decimalish | null | undefined): string | null {
  return value ? value.toFixed(2) : null;
}

/** Compare fixed-precision monetary values in cents, without floating-point rounding. */
export function minimumShiftPrices(products: Array<{ categoryId: string | null; pricePerShift: Decimalish | null }>) {
  const prices = new Map<string, Decimalish>();
  const cents = (price: Decimalish) => BigInt(price.toFixed(2).replace(".", ""));
  for (const product of products) {
    if (!product.categoryId || !product.pricePerShift) continue;
    const existing = prices.get(product.categoryId);
    if (!existing || cents(product.pricePerShift) < cents(existing)) prices.set(product.categoryId, product.pricePerShift);
  }
  return prices;
}

export function toCity(city: { slug: string; name: string; nameIn: string }) {
  return { slug: city.slug, name: city.name, nameIn: city.nameIn };
}

export function toCategoryCard(
  category: {
    id: string;
    parentId: string | null;
    slug: string;
    title: string;
    nameGenitive: string | null;
    priceFrom: Decimalish | null;
    priceUnit: PriceUnit;
    image: string | null;
    gallery?: string[];
    description?: string | null;
    sortOrder?: number;
    _count?: { children: number; products: number };
  },
  citySlug: string,
) {
  return {
    id: category.id,
    parentId: category.parentId,
    slug: category.slug,
    title: category.title,
    nameGenitive: category.nameGenitive,
    priceFrom: money(category.priceFrom),
    priceUnit: category.priceUnit,
    image: category.image ?? category.gallery?.[0] ?? null,
    description: category.description ?? null,
    sortOrder: category.sortOrder ?? 0,
    childrenCount: category._count?.children ?? 0,
    productsCount: category._count?.products ?? 0,
    href: categoryHref(category.slug, citySlug),
  };
}

export function toProductCard(
  product: {
    id: string;
    slug: string;
    brand: string;
    model: string;
    shortDesc: string | null;
    pricePerShift: Decimalish | null;
    pricePerHour: Decimalish | null;
    photos: string[];
    specs: Array<{ name: string; value: string }>;
    category?: { slug: string; title: string } | null;
  },
  citySlug: string,
) {
  return {
    id: product.id,
    slug: product.slug,
    categorySlug: product.category?.slug ?? null,
    categoryTitle: product.category?.title ?? null,
    brand: product.brand,
    model: product.model,
    shortDesc: product.shortDesc,
    pricePerShift: money(product.pricePerShift),
    pricePerHour: money(product.pricePerHour),
    photo: product.photos[0] ?? null,
    photos: product.photos,
    specs: product.specs.map((spec) => ({ name: spec.name, value: spec.value })),
    href: productHref(product.slug, citySlug),
  };
}

/** Список товаров категории: без `specs` и полной галереи — они нужны только на карточке товара. */
export function toProductListCard(
  product: {
    id: string;
    slug: string;
    brand: string;
    model: string;
    shortDesc: string | null;
    pricePerShift: Decimalish | null;
    pricePerHour: Decimalish | null;
    photos: string[];
    category?: { slug: string; title: string } | null;
  },
  citySlug: string,
) {
  return {
    id: product.id,
    slug: product.slug,
    categorySlug: product.category?.slug ?? null,
    categoryTitle: product.category?.title ?? null,
    brand: product.brand,
    model: product.model,
    shortDesc: product.shortDesc,
    pricePerShift: money(product.pricePerShift),
    pricePerHour: money(product.pricePerHour),
    photo: product.photos[0] ?? null,
    href: productHref(product.slug, citySlug),
  };
}

export function toSite(settings: {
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
  city: { slug: string; name: string; nameIn: string };
}) {
  return {
    companyName: settings.companyName,
    phone: settings.phone,
    email: settings.email,
    telegram: settings.telegram,
    whatsapp: settings.whatsapp,
    maxMessenger: settings.maxMessenger,
    workingHours: settings.workingHours,
    address: settings.address,
    mapLat: settings.mapLat,
    mapLng: settings.mapLng,
    legalName: settings.legalName,
    inn: settings.inn,
    ogrn: settings.ogrn,
    legalAddress: settings.legalAddress,
    priceDisclaimer: settings.priceDisclaimer,
    metrikaId: settings.metrikaId,
    city: toCity(settings.city),
  };
}

export function toFaq(items: Array<{ question: string; answer: string }>) {
  return items.map((item) => ({ question: item.question, answer: item.answer }));
}

export function toReview(item: {
  id: string;
  author: string;
  company: string | null;
  position: string | null;
  text: string;
  rating: number;
  source: string | null;
  reviewDate: string | null;
}) {
  return {
    id: item.id,
    author: item.author,
    company: item.company,
    position: item.position,
    text: item.text,
    rating: item.rating,
    source: item.source,
    reviewDate: item.reviewDate,
  };
}

export function toThankLetter(item: {
  id: string;
  title: string;
  company: string;
  person: string | null;
  excerpt: string | null;
  image: string | null;
  letterDate: string | null;
}) {
  return {
    id: item.id,
    title: item.title,
    company: item.company,
    person: item.person,
    excerpt: item.excerpt,
    image: item.image,
    letterDate: item.letterDate,
  };
}
