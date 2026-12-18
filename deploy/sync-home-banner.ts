import { writeFileSync } from "node:fs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

/**
 * Добавление баннера главной и обновление контактного телефона в production.
 * Меняет только таблицы `banners` (создание) и `site_settings` (телефон main).
 * Перед запуском: pg_dump-бэкап (в workflow) и запись прежних значений в JSON
 * для откатa. Запускается отдельным подтверждённым workflow, не обычным deploy.
 */
if (process.env.CONFIRM_BANNER !== "SYNC HOME BANNER") throw new Error("Explicit confirmation required");
const backupPath = process.argv[2];
if (!backupPath?.startsWith("/opt/spectech/backups/")) throw new Error("Backup path required");

const banner = {
  title: "Аренда строительной техники в Москве",
  content: [
    "## Аренда строительной техники **в Москве**",
    "",
    "экскаваторы, автокраны, самосвалы, погрузчики и катки — подача от 4 часов",
    "",
    "[lead-button:Подобрать технику]",
  ].join("\n"),
  image: "/landing/images/hero/banner-stroitelnaya-tehnika.webp",
  sortOrder: 20,
  onHome: true,
  isPublished: true,
};
const phone = "+7 495 199-80-80";

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
try {
  const snapshot = {
    banners: await prisma.banner.findMany({
      select: { id: true, title: true, image: true, sortOrder: true },
    }),
    phone: (await prisma.siteSettings.findUnique({ where: { id: "main" }, select: { phone: true } }))?.phone ?? null,
  };
  writeFileSync(backupPath, JSON.stringify(snapshot, null, 2), { flag: "wx", mode: 0o600 });

  const result = await prisma.$transaction(async (tx) => {
    const existing = await tx.banner.findFirst({ where: { image: banner.image }, select: { id: true } });
    const bannerId = existing ? null : (await tx.banner.create({ data: banner })).id;

    const settings = await tx.siteSettings.findUnique({ where: { id: "main" }, select: { phone: true } });
    if (!settings) throw new Error("SiteSettings main not found");
    const phoneUpdated = settings.phone !== phone;
    if (phoneUpdated) await tx.siteSettings.update({ where: { id: "main" }, data: { phone } });

    return { bannerCreated: bannerId, phoneUpdated, previousPhone: settings.phone };
  }, { timeout: 30000 });

  console.log(JSON.stringify({ ...result, backup: backupPath }, null, 2));
} finally {
  await prisma.$disconnect();
}
