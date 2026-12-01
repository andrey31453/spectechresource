/**
 * Источник логотипа в шапке и подвале. По умолчанию возвращает `null`: рендерится
 * встроенный вектор макета (`SiteLogoSvg`), который наследует `currentColor` (тёмный
 * в светлой шапке, светлый в тёмном подвале) и не зависит от загрузки файла. Явный
 * маркер `?utm_content=logo-a|logo-b` включает соответствующий картинке-вариант.
 */
export function brandLogoSource(value: unknown): string | null {
  if (value === "logo-a") return "/brand/logo-a.webp";
  if (value === "logo-b") return "/brand/logo-b.svg";
  return null;
}
