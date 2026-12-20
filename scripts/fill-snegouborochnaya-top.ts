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
 * Верхний блок «Описание сверху» категории «Снегоуборочная машина»: сетка техники для вывоза
 * снега через шорткод `[[InteractiveImages]]`. Тема и фото взяты из секции
 * «Техника для вывоза снега в Москве» (snegovoz24.ru), но формулировки переписаны под наш сайт.
 * Зоны-подсказки повторяют расстановку источника (координаты пересчитаны из 720×540 в проценты;
 * зоны без видимой метки «n» пропущены). Уже загруженные фото переиспользуются — без перезакачки.
 *
 *   npx tsx scripts/fill-snegouborochnaya-top.ts
 */

const slug = "snegouborochnaya-mashina";
const root = resolve(process.env["NUXT_UPLOADS_DIR"] || process.env["UPLOADS_DIR"] || ".data/uploads");
const SOURCE_BASE = "https://snegovoz24.ru";

const intro =
  "Снег вывозим самосвалами и контейнерами, а грузим погрузчиками или вручную. Собираем комплект под ваш объект: крупная парковка, тесный двор или стройплощадка.";

interface Tooltip {
  coords: string;
  title: string;
  description: string;
}

interface Card {
  source: string;
  alt: string;
  title: string;
  text: string;
  tooltips: Tooltip[];
}

const trucks = "Основная машина для крупных объёмов: парковки, дворы, промплощадки. На один адрес подаём до 10 самосвалов сразу.";
const loaders = "Счищают снег у ступеней, пандусов и входных групп, куда техника не доберётся.";
const digger = "Сгребает снежные валы и грузит снег с наледью в самосвалы. Нужен, если своей техники на объекте нет.";
const mini = "Проходит в тесные дворы, под арки, на тротуары и в паркинги, куда крупная машина не заедет.";
const tipper = "Принимает снег от погрузчика и увозит на снегоплавильный полигон.";

const cards: Card[] = [
  {
    source: "/img/vyvoz-snega-samosval-20-m3-parkovka-1200.webp",
    alt: "Самосвал на 20 м³ с полным кузовом снега на парковке у торгового центра",
    title: "Самосвалы 20 м³",
    text: trucks,
    tooltips: [
      { coords: "1.39,18.15,67.5,85.19", title: "Самосвал 20 м³", description: trucks },
      { coords: "84.72,56.3,96.67,91.11", title: "Грузчики", description: loaders },
    ],
  },
  {
    source: "/img/vyvoz-snega-konteynery-8-20-27-m3-1200.webp",
    alt: "Контейнеры для снега на 8, 20 и 27 м³ на расчищенном дворе рядом с рабочим в жилете",
    title: "Контейнеры 8, 20, 27 м³",
    text: "Ставим контейнер, вы копите в нём снег, а мы вывозим по мере заполнения. Выручает там, где самосвалу не развернуться.",
    tooltips: [
      { coords: "7.78,34.07,40.83,60.74", title: "Контейнер 8 м³", description: "Подходит для мест, где самосвалу не развернуться." },
      { coords: "29.17,25.19,66.11,59.63", title: "Контейнер 20 м³", description: "Ставим контейнер, вы его наполняете, а мы забираем по заполнению." },
      { coords: "49.72,18.52,90.28,55.93", title: "Контейнер 27 м³", description: "Для крупных объёмов: рейсов меньше, когда снега много." },
    ],
  },
  {
    source: "/img/pogruzka-snega-ekskavator-pogruzchik-1200.webp",
    alt: "Экскаватор-погрузчик грузит снег в кузов самосвала на улице города",
    title: "Экскаватор-погрузчик",
    text: digger,
    tooltips: [
      { coords: "32.22,6.67,93.33,75.19", title: "Экскаватор-погрузчик", description: digger },
      { coords: "6.39,31.85,51.11,76.67", title: "Самосвал", description: tipper },
      { coords: "92.78,44.81,99.44,66.67", title: "Грузчики", description: loaders },
    ],
  },
  {
    source: "/img/uborka-snega-mini-pogruzchik-dvor-1200.webp",
    alt: "Мини-погрузчик с ковшом снега чистит двор жилого дома в Москве",
    title: "Мини-погрузчик",
    text: mini,
    tooltips: [
      { coords: "33.89,21.11,88.33,86.3", title: "Мини-погрузчик", description: mini },
      { coords: "9.44,31.11,18.89,62.59", title: "Грузчики", description: loaders },
    ],
  },
  {
    source: "/img/uborka-snega-gruzchiki-vkhodnaya-gruppa-1200.webp",
    alt: "Рабочие в сигнальных жилетах счищают снег лопатами со ступеней и пандуса у входа в офис",
    title: "Услуги грузчиков",
    text: loaders,
    tooltips: [
      { coords: "33.75,22.96,51.53,72.22", title: "Грузчики", description: loaders },
    ],
  },
  {
    source: "/img/uborka-snega-nochyu-ekskavator-samosvaly-768.webp",
    alt: "Ночная уборка снега: экскаватор-погрузчик грузит снег в самосвал под светом прожекторов на парковке",
    title: "Убираем, пока площадка пуста",
    text: "Работаем в ночную смену. К утру площадка свободна, а посетители и арендаторы технике не мешают.",
    tooltips: [
      { coords: "21.53,37.59,52.64,69.07", title: "Самосвал", description: tipper },
      { coords: "53.47,33.7,87.08,66.67", title: "Экскаватор-погрузчик", description: "Грузит снег ночью, пока на площадке пусто и никто не мешает." },
      { coords: "85.83,50.74,95.0,73.33", title: "Ночная смена", description: "Работаем, пока площадка пуста: к утру она свободна." },
    ],
  },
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

function buildContent(urls: string[]): string {
  const body = cards
    .map((card, index) => {
      const lines = [
        `image: ${urls[index]}`,
        `alt: ${card.alt}`,
        `title: ${card.title}`,
        `text: ${card.text}`,
        ...card.tooltips.map((tooltip) => `[[tooltip coords=${tooltip.coords} title="${tooltip.title}" description="${tooltip.description}"]]`),
      ];
      return lines.join("\n");
    })
    .join("\n\n");

  return [
    "[kicker:Техника]",
    "",
    "## Техника для вывоза снега в Москве",
    "",
    intro,
    "",
    "[[InteractiveImages columns=3]]",
    "",
    body,
    "",
    "[[/InteractiveImages]]",
    "",
    "[lead-button:Заказать уборку снега]",
  ].join("\n");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env["DATABASE_URL"] }),
});

try {
  const existing = await prisma.category.findUnique({ where: { slug }, select: { descriptionTop: true } });
  const reusable = [...(existing?.descriptionTop?.matchAll(/\/uploads\/\S+-full\.webp/g) ?? [])].map((match) => match[0]);

  const urls: string[] = [];
  for (const [index, card] of cards.entries()) urls.push(reusable[index] ?? (await saveImage(card.source)));

  const content = buildContent(urls);
  await prisma.category.update({ where: { slug }, data: { descriptionTop: content } });
  const tooltipCount = cards.reduce((total, card) => total + card.tooltips.length, 0);
  console.log(`Обновлена категория ${slug}: ${cards.length} карточек, ${tooltipCount} подсказок, фото переиспользовано ${reusable.length}.`);
} finally {
  await prisma.$disconnect();
}
