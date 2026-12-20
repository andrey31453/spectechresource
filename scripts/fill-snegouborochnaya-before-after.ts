import "dotenv/config";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import { processUploadImage } from "../server/utils/image-processing";
import {
  detectImageMime,
  uploadGroupPaths,
  uploadStoragePath,
  uploadUrlFromPath,
  type ImageVariant,
} from "../shared/utils/uploads";

/**
 * Нижний блок «Описание» (SEO-текст) категории «Снегоуборочная машина»: блок «Парковка до и после
 * вывоза снега» через вью-компонент `[[BeforeAfter]]`. Кадры «до/после» взяты из секции «Результат»
 * (snegovoz24.ru), формулировки переписаны под наш сайт. Заголовок полосы и кикер передаются
 * атрибутами компонента, поэтому задают белый заголовок с жёлтой полосой, как у соседних секций.
 *
 * Запуск идемпотентен: прежний блок (старый markdown-вариант или предыдущая версия шорткода)
 * заменяется новым, уже загруженные фото переиспользуются.
 *
 *   npx tsx scripts/fill-snegouborochnaya-before-after.ts
 */

const slug = "snegouborochnaya-mashina";
const root = resolve(process.env["NUXT_UPLOADS_DIR"] || process.env["UPLOADS_DIR"] || ".data/uploads");
const SOURCE_BASE = "https://snegovoz24.ru";

const BEFORE_SOURCE = "/img/parkovka-tts-do-uborki-snega-1400.webp";
const AFTER_SOURCE = "/img/parkovka-tts-posle-vyvoza-snega-1400.webp";

const BEFORE_ALT = "Парковка торгового центра до уборки: машины под снегом, вдоль проезда снежные валы";
const AFTER_ALT = "Та же парковка после вывоза снега: чистый асфальт и видимая разметка";

const LEAD =
  "Двигайте ползунок. Слева парковка торгового центра после снегопада, справа та же площадка после погрузки и вывоза снега.";

const STEPS = [
  "погрузчик собирает валы и грузит снег в самосвалы",
  "самосвалы вывозят снег на снегоплавильный полигон",
  "асфальт и разметка свободны, парковку можно открывать",
];

async function saveImage(source: string): Promise<string> {
  const response = await fetch(`${SOURCE_BASE}${source}`, {
    headers: { "user-agent": "spectechresource-snegovoz-import/1.0" },
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error(`${response.status} ${source}`);

  const bytes = new Uint8Array(await response.arrayBuffer());
  if (!detectImageMime(bytes)) throw new Error(`Не изображение: ${source}`);

  const images = await processUploadImage(bytes);
  const full = uploadStoragePath(new Date(), randomUUID(), "image/webp").replace(/\.webp$/, "-full.webp");
  for (const path of uploadGroupPaths(full)) {
    const variant = path.match(/-(small|medium|full)\.webp$/)?.[1] as ImageVariant;
    await mkdir(dirname(resolve(root, path)), { recursive: true });
    await writeFile(resolve(root, path), images[variant]);
  }
  return uploadUrlFromPath(full);
}

function buildBlock(beforeUrl: string, afterUrl: string): string {
  const open = [
    "[[BeforeAfter",
    'kicker="Результат"',
    'title="Парковка до и после вывоза снега"',
    `lead="${LEAD}"`,
    'stepsTitle="Что происходит между кадрами"',
    'cta="Заказать вывоз снега с парковки"',
  ].join(" ") + "]]";

  const lines = [
    open,
    "",
    `before: ${beforeUrl}`,
    `beforeAlt: ${BEFORE_ALT}`,
    `after: ${afterUrl}`,
    `afterAlt: ${AFTER_ALT}`,
    "caption: Парковка торгового центра: до и после вывоза снега.",
    ...STEPS.map((step) => `step: ${step}`),
    "",
    "[[/BeforeAfter]]",
  ];
  return lines.join("\n");
}

/** Текст без прежнего блока «до и после» (старый markdown-вариант или прошлый шорткод). */
function withoutPreviousBlock(text: string): string {
  const headingIndex = text.indexOf("\n## Парковка до и после вывоза снега");
  const markerIndex = text.indexOf("[[BeforeAfter");
  const cut = headingIndex >= 0 ? headingIndex : markerIndex;
  return (cut >= 0 ? text.slice(0, cut) : text).trim();
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env["DATABASE_URL"] }),
});

try {
  const category = await prisma.category.findUnique({ where: { slug }, select: { seoText: true } });
  if (!category) throw new Error(`Категория ${slug} не найдена`);

  const existing = category.seoText ?? "";
  const beforeUrl = /before:\s*(\/uploads\/\S+-full\.webp)/.exec(existing)?.[1] ?? (await saveImage(BEFORE_SOURCE));
  const afterUrl = /after:\s*(\/uploads\/\S+-full\.webp)/.exec(existing)?.[1] ?? (await saveImage(AFTER_SOURCE));

  const block = buildBlock(beforeUrl, afterUrl);
  const seoText = [withoutPreviousBlock(existing), block].filter(Boolean).join("\n\n");

  await prisma.category.update({ where: { slug }, data: { seoText } });
  console.log(`Обновлена категория ${slug}: блок «Парковка до и после вывоза снега» записан (${STEPS.length} пункта).`);
} finally {
  await prisma.$disconnect();
}
