import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import { uploadGroupPaths, uploadPathFromUrl } from "../shared/utils/uploads";

/**
 * Синхронизация описаний категорий в production. Меняет ТОЛЬКО перечисленные текстовые
 * поля указанных категорий и ничего больше. Перед запуском: pg_dump-бэкап (в workflow),
 * проверка наличия всех вариантов фото на сервере, запись прежних значений в JSON для
 * откатa. Запуск — отдельным подтверждённым workflow `Sync production category descriptions`.
 */

/** Текстовые поля категории, которые переносит синхронизация описаний. */
const FIELDS = [
  "description",
  "descriptionTop",
  "shortDesc",
  "worksPerformed",
  "seoTitle",
  "seoDescription",
  "seoText",
] as const;

type DescriptionField = (typeof FIELDS)[number];

const SELECT = {
  id: true,
  slug: true,
  description: true,
  descriptionTop: true,
  shortDesc: true,
  worksPerformed: true,
  seoTitle: true,
  seoDescription: true,
  seoText: true,
} as const;

if (process.env.CONFIRM_CATEGORY_DESCRIPTIONS !== "SYNC CATEGORY DESCRIPTIONS") {
  throw new Error("Explicit confirmation required");
}

const rows = JSON.parse(readFileSync(process.argv[2]!, "utf8")) as Record<string, unknown>[];
const backupPath = process.argv[3];
if (!backupPath?.startsWith("/opt/spectech/backups/")) throw new Error("Backup path required");
if (!Array.isArray(rows) || rows.length < 1 || rows.length > 50) throw new Error("Invalid rows count");

const slugs = new Set<string>();
for (const row of rows) {
  if (!row || typeof row !== "object" || typeof row.slug !== "string" || !/^[a-z0-9-]+$/.test(row.slug)) {
    throw new Error("Invalid category slug");
  }

  const keys = Object.keys(row);
  if (keys.length < 2 || keys.some((key) => key !== "slug" && !FIELDS.includes(key as DescriptionField))) {
    throw new Error("Invalid payload fields");
  }

  for (const key of keys) {
    if (key !== "slug" && row[key] !== null && typeof row[key] !== "string") throw new Error("Invalid field value");
  }

  if (slugs.has(row.slug)) throw new Error("Duplicate category slug");
  slugs.add(row.slug);
}

/** Каждое фото, на которое ссылается переносимый текст, должно лежать на сервере со всеми вариантами. */
for (const row of rows) {
  const text = FIELDS.map((field) => row[field])
    .filter((value): value is string => typeof value === "string")
    .join("\n");

  for (const url of text.match(/\/uploads\/\S+/g) ?? []) {
    const path = uploadPathFromUrl(url);
    if (!path || !path.endsWith("-full.webp")) throw new Error(`Invalid upload url: ${url}`);

    for (const file of uploadGroupPaths(path)) {
      if (!existsSync(`/opt/spectech/shared/uploads/${file}`)) throw new Error(`Missing upload variant: ${file}`);
    }
  }
}

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

try {
  const originals = await prisma.category.findMany({ where: { slug: { in: [...slugs] } }, select: SELECT });
  if (originals.length !== rows.length) throw new Error("Missing category");

  writeFileSync(backupPath, JSON.stringify(originals, null, 2), { flag: "wx", mode: 0o600 });

  await prisma.$transaction(async (tx) => {
    for (const row of rows) {
      const original = originals.find((category) => category.slug === row.slug)!;
      const changed = FIELDS.filter((field) => field in row);

      const guard: Record<string, string | null> = {};
      const data: Record<string, string | null> = {};
      for (const field of changed) {
        guard[field] = original[field];
        data[field] = row[field] as string | null;
      }

      const result = await tx.category.updateMany({ where: { id: original.id, ...guard }, data });
      if (result.count !== 1) throw new Error("Concurrent category edit");
    }
  }, { timeout: 30000 });

  console.log(`Updated ${rows.length} category descriptions; previous values saved for rollback`);
} finally {
  await prisma.$disconnect();
}
