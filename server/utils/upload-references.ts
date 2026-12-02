import type { PrismaClient } from "../../generated/prisma/client";
import { uploadPathFromUrl, uploadGroupPaths, uploadUrlFromPath } from "#shared/utils/uploads";

/**
 * Кто ссылается на загруженный файл.
 *
 * Нужно в двух местах: `DELETE /api/admin/uploads` не даёт удалить используемое фото
 * (иначе на сайте останется битая картинка), а задача `uploads:cleanup` удаляет только «сирот».
 * Функции чистые — строки Prisma передаются снаружи, поэтому тестируются без БД.
 */

export interface UploadReferences {
  banners?: Array<{ title: string; image: string; markerImage: string | null }>;
  categories: Array<{ title: string; image: string | null; gallery: string[] }>;
  products: Array<{ brand: string; model: string; photos: string[] }>;
  pages: Array<{ title: string; image: string | null }>;
  thankLetters?: Array<{ title: string; image: string | null }>;
}

/** Все адреса, на которые ссылается БД. */
export function referencedUploadUrls(references: UploadReferences): Set<string> {
  const urls = new Set<string>();
  for (const banner of references.banners ?? []) {
    urls.add(banner.image.trim());
    if (banner.markerImage) urls.add(banner.markerImage.trim());
  }

  for (const category of references.categories) {
    if (category.image) urls.add(category.image.trim());
    for (const url of category.gallery) urls.add(url.trim());
  }
  for (const product of references.products) {
    for (const url of product.photos) urls.add(url.trim());
  }
  for (const page of references.pages) {
    if (page.image) urls.add(page.image.trim());
  }
  for (const letter of references.thankLetters ?? []) {
    if (letter.image) urls.add(letter.image.trim());
  }

  urls.delete("");
  return urls;
}

/** Человеческие подписи мест, где встречается адрес: для текста ошибки при удалении. */
export function uploadUsages(references: UploadReferences, url: string): string[] {
  const target = url.trim();
  const usages: string[] = [];
  for (const banner of references.banners ?? []) {
    if (banner.image.trim() === target || banner.markerImage?.trim() === target) usages.push(`баннер «${banner.title}»`);
  }

  for (const category of references.categories) {
    if (category.image?.trim() === target || category.gallery.some((item) => item.trim() === target)) {
      usages.push(`категория «${category.title}»`);
    }
  }
  for (const product of references.products) {
    if (product.photos.some((item) => item.trim() === target)) {
      usages.push(`товар «${product.brand} ${product.model}»`);
    }
  }
  for (const page of references.pages) {
    if (page.image?.trim() === target) usages.push(`страница «${page.title}»`);
  }
  for (const letter of references.thankLetters ?? []) {
    if (letter.image?.trim() === target) usages.push(`письмо «${letter.title}»`);
  }

  return usages;
}

/** Множество относительных путей из набора адресов — для сверки с папкой на диске. */
export function referencedUploadPaths(urls: Iterable<string>): Set<string> {
  const paths = new Set<string>();

  for (const url of urls) {
    const path = uploadPathFromUrl(url);
    if (path) for (const sibling of uploadGroupPaths(path)) paths.add(sibling);
  }

  return paths;
}

/**
 * Строки из БД, где могут встречаться адреса загрузок.
 * `imageUrl` сужает выборку до одного адреса — так `DELETE` не читает весь каталог.
 */
export async function loadUploadReferences(
  prisma: PrismaClient,
  options: { imageUrl?: string } = {},
): Promise<UploadReferences> {
  const url = options.imageUrl?.trim();
  const imageWhere = url ? { image: url } : {};
  const categoriesWhere = url ? { OR: [{ image: url }, { gallery: { has: url } }] } : {};
  const photosWhere = url ? { photos: { has: url } } : {};

  const [categories, products, pages, banners, thankLetters] = await Promise.all([
    prisma.category.findMany({ where: categoriesWhere, select: { title: true, image: true, gallery: true } }),
    prisma.product.findMany({ where: photosWhere, select: { brand: true, model: true, photos: true } }),
    prisma.page.findMany({ where: imageWhere, select: { title: true, image: true } }),
    prisma.banner.findMany({ where: url ? { OR: [{ image: url }, { markerImage: url }] } : {}, select: { title: true, image: true, markerImage: true } }),
    prisma.thankLetter.findMany({ where: imageWhere, select: { title: true, image: true } }),
  ]);

  return { categories, products, pages, banners, thankLetters };
}

/** Где используется файл: пустой массив — «сирота», удалять можно. */
export async function findUploadUsages(prisma: PrismaClient, url: string): Promise<string[]> {
  const path = uploadPathFromUrl(url);
  const urls = path ? uploadGroupPaths(path).map(uploadUrlFromPath) : [url];
  const usages = await Promise.all(urls.map(async (item) => uploadUsages(await loadUploadReferences(prisma, { imageUrl: item }), item)));
  return [...new Set(usages.flat())];
}
