import { writeFileSync } from "node:fs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import { zakupkiBannerSeed } from "../prisma/banner-data";

/**
 * Добавление баннера страницы «Закупки» в production.
 * Меняет только таблицу `banners` (создание одной записи, если её ещё нет).
 * Перед запуском: pg_dump-бэкап (в workflow) и запись прежних значений в JSON
 * для откатa. Запускается отдельным подтверждённым workflow, не обычным deploy.
 */
if (process.env.CONFIRM_BANNER !== "SYNC ZAKUPKI BANNER") throw new Error("Explicit confirmation required");
const backupPath = process.argv[2];
if (!backupPath?.startsWith("/opt/spectech/backups/")) throw new Error("Backup path required");

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
try {
  const snapshot = {
    banners: await prisma.banner.findMany({
      select: { id: true, title: true, image: true, paths: true, sortOrder: true },
    }),
  };
  writeFileSync(backupPath, JSON.stringify(snapshot, null, 2), { flag: "wx", mode: 0o600 });

  const result = await prisma.$transaction(async (tx) => {
    const existing = await tx.banner.findFirst({ where: { image: zakupkiBannerSeed.image }, select: { id: true } });
    if (existing) return { bannerId: existing.id, created: false };
    const created = await tx.banner.create({ data: zakupkiBannerSeed });
    return { bannerId: created.id, created: true };
  }, { timeout: 30000 });

  console.log(JSON.stringify({ ...result, backup: backupPath }, null, 2));
} finally {
  await prisma.$disconnect();
}
