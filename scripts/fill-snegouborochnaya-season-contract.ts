import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

/**
 * Нижний блок (SEO-текст) категории «Снегоуборочная машина»: тёмная полоса «Договор на сезон»
 * через вью-компонент `[[SeasonContract]]`. Тема взята из секции «Договор на сезон»
 * (snegovoz24.ru), формулировки переписаны под наш сайт. Блок ставится ПОСЛЕДНИМ, поэтому
 * выводится прямо перед секцией «Свяжитесь с нами». Повторный запуск не дублирует блок.
 *
 *   npx tsx scripts/fill-snegouborochnaya-season-contract.ts
 */

const slug = "snegouborochnaya-mashina";
const openTag = "[[SeasonContract";
const closeTag = "[[/SeasonContract]]";

const KICKER = "Договор на сезон";
const TITLE = "Снегопад в прогнозе: самосвалы лучше закрепить заранее";
const LEAD =
  "В сильный снегопад свободной техники на рынке почти не остаётся: машины уходят по договорам. Договор на сезон заранее закрепляет самосвалы и погрузчики за вашей площадкой.";
const POINTS_TITLE = "Что даёт договор на сезон";
const CTA = "Обсудить договор на сезон";
const NOTE = "Оформим договор и закрывающие документы с НДС, оплата по безналу.";

const POINTS = [
  "Подаём технику по договору в первую очередь — раньше разовых заявок, в самый пик снегопада.",
  "Цена за рейс, смену и кубометр фиксируется на весь сезон и не растёт, когда снег валит сутками.",
  "График согласуем заранее: ночные смены, число машин на объект и порядок вывоза снега.",
];

function buildBlock(): string {
  const open = [
    openTag,
    `kicker="${KICKER}"`,
    `title="${TITLE}"`,
    `lead="${LEAD}"`,
    `pointsTitle="${POINTS_TITLE}"`,
    `cta="${CTA}"`,
    `note="${NOTE}"`,
  ].join(" ") + "]]";

  return [open, "", ...POINTS.map((point) => `point: ${point}`), "", closeTag].join("\n");
}

/** Текст без прежнего блока «Договор на сезон», чтобы повторный запуск не дублировал его. */
function withoutSeasonContract(text: string): string {
  const start = text.indexOf(openTag);
  if (start === -1) return text.trim();

  const end = text.indexOf(closeTag, start);
  const cut = end === -1 ? text.length : end + closeTag.length;
  return `${text.slice(0, start)}${text.slice(cut)}`.replace(/\n{3,}/g, "\n\n").trim();
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env["DATABASE_URL"] }),
});

try {
  const category = await prisma.category.findUnique({ where: { slug }, select: { seoText: true } });
  if (!category) throw new Error(`Категория ${slug} не найдена`);

  const existing = category.seoText ?? "";
  const seoText = [withoutSeasonContract(existing), buildBlock()].filter(Boolean).join("\n\n");

  await prisma.category.update({ where: { slug }, data: { seoText } });
  console.log(`Обновлена категория ${slug}: блок «${TITLE}» записан последним (${POINTS.length} пункта).`);
} finally {
  await prisma.$disconnect();
}
