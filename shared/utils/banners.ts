export type BannerScope = "home" | "category" | "page" | "path";

/** Публичный адрес картинки: относительный `/…` без опасных символов или http(s) без учётных данных. */
export function isBannerImageUrl(url: string): boolean {
  if (url.startsWith("/") && !url.startsWith("//")) return !/[\s\\<>"']/.test(url);
  try {
    const parsed = new URL(url);
    return ["http:", "https:"].includes(parsed.protocol) && !parsed.username && !parsed.password;
  } catch {
    return false;
  }
}

/**
 * Внутренний адрес сайта для показа баннера (например, `/zakupki`).
 * Слаг-сегменты в нижнем регистре через `/`, без домена, без слэша в конце (ADR-6).
 * Корень `/` исключён — главная задаётся флагом `onHome`.
 */
const BANNER_PATH_RE = /^\/[a-z0-9]+(?:[/-][a-z0-9]+)*$/;
const BANNER_PATH_MAX = 2048;

export function isBannerPath(path: string): boolean {
  return path.length <= BANNER_PATH_MAX && BANNER_PATH_RE.test(path);
}
