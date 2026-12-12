import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import { uploadGroupPaths, uploadPathFromUrl } from "../shared/utils/uploads";

// Синхронизация фотографий категорий в production. Меняет ТОЛЬКО Category.image.
// Перед запуском: pg_dump-бэкап (в workflow), проверка наличия всех вариантов файлов,
// запись прежних значений в JSON для откатa. Запуск — отдельным подтверждённым workflow.
if (process.env.CONFIRM_CATEGORY_PHOTOS !== "SYNC CATEGORY PHOTOS") throw new Error("Explicit confirmation required");
const rows = JSON.parse(readFileSync(process.argv[2]!, "utf8")) as { slug: string; url: string }[];
if (!Array.isArray(rows) || rows.length < 1 || rows.length > 50) throw new Error("Invalid rows count");
for (const row of rows) {
  if (!row || typeof row.slug !== "string" || typeof row.url !== "string" || Object.keys(row).some(key => !["slug", "url"].includes(key))) throw new Error("Invalid assignment");
  const path = uploadPathFromUrl(row.url);
  if (!path || !path.endsWith("-full.webp") || !/^[a-z0-9-]+$/.test(row.slug)) throw new Error("Invalid cover path");
  for (const file of uploadGroupPaths(path)) {
    if (!existsSync(`/opt/spectech/shared/uploads/${file}`)) throw new Error("Missing variant");
  }
}
if (new Set(rows.map(r => r.slug)).size !== rows.length || new Set(rows.map(r => r.url)).size !== rows.length) throw new Error("Duplicate assignment");

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
try {
  const originals = await prisma.category.findMany({ where: { slug: { in: rows.map(r => r.slug) } }, select: { id: true, slug: true, image: true } });
  if (originals.length !== rows.length) throw new Error("Missing category");
  writeFileSync(process.argv[3]!, JSON.stringify(originals, null, 2), { flag: "wx", mode: 0o600 });
  await prisma.$transaction(async tx => {
    for (const row of rows) {
      const original = originals.find(category => category.slug === row.slug)!;
      const result = await tx.category.updateMany({ where: { id: original.id, image: original.image }, data: { image: row.url } });
      if (result.count !== 1) throw new Error("Concurrent category edit");
    }
  }, { timeout: 30000 });
  console.log(`Updated ${rows.length} category images; previous values saved for rollback`);
} finally {
  await prisma.$disconnect();
}
