/**
 * Демо-баннеры сайта. Используются сидом (`prisma/seed.ts`) и точечным скриптом
 * `scripts/seed-banners.ts`. Главная задаётся флагом `onHome`, страницы — списком `paths`.
 */

export const homeBannerSeed = {
  title: "Уборка и вывоз снега в Москве",
  content: [
    "## Уборка и вывоз снега **в Москве**",
    "",
    "для дворов, парковок и промышленных площадок",
    "",
    "[lead-button:Рассчитать уборку снега]",
  ].join("\n"),
  image: "/landing/images/hero/sneg-uborka.webp",
  paths: [] as string[],
  sortOrder: 10,
  isPublished: true,
  onHome: true,
};

export const zakupkiBannerSeed = {
  title: "Закупки: аренда техники по 44-ФЗ и 223-ФЗ",
  content: [
    "[badge:44-ФЗ · 223-ФЗ · коммерческие закупки]",
    "",
    "## Участие **в закупках**",
    "",
    "Подготовим ценовое предложение по вашему ТЗ, сверим требования процедуры и ответим по существу.",
    "",
    "[lead-button:Направить запрос]",
  ].join("\n"),
  image: "/landing/images/hero/zakupki.webp",
  paths: ["/zakupki"],
  sortOrder: 10,
  isPublished: true,
  onHome: false,
};

/** Все демо-баннеры в порядке показа. */
export const bannerSeed = [homeBannerSeed, zakupkiBannerSeed];
