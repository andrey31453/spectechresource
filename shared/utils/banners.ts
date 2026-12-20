export type BannerScope = "home" | "category" | "page";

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
