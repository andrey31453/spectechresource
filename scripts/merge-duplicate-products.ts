import "dotenv/config";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

/**
 * Один товар = один плоский адрес `/product/{slug}-{city}`. Скрипт сливает
 * дубли кода: оставляет опубликованную карточку с категорией и большим числом
 * характеристик, переносит на неё заявки и удаляет остальные.
 *
 * Локальная операция: запускается только на БД localhost:5433 и требует `--apply`.
 * Перед удалением пишет полный снимок дублей в `.data/backups`.
 */

const apply = process.argv.includes("--apply");
const connectionString = process.env.DATABASE_URL || process.env.NUXT_DATABASE_URL;
if (!connectionString) throw new Error("Не задан адрес БД");

const address = new URL(connectionString);
if (!["localhost", "127.0.0.1"].includes(address.hostname) || address.port !== "5433") {
  throw new Error("Разрешена только локальная БД на порту 5433");
}

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

try {
  const groups = await prisma.$queryRaw<Array<{ slug: string }>>`
    SELECT slug FROM products GROUP BY slug HAVING COUNT(*) > 1 ORDER BY slug
  `;

  if (!groups.length) {
    console.log(JSON.stringify({ duplicates: 0, merged: 0, applied: apply }, null, 2));
  } else {
    const report: Array<{
      slug: string;
      keeper: string;
      removed: Array<{ id: string; categoryId: string | null; isPublished: boolean; specs: number; leads: number }>;
    }> = [];
    const backup: Array<Record<string, unknown>> = [];

    for (const group of groups) {
      const products = await prisma.product.findMany({
        where: { slug: group.slug },
        include: { specs: true, _count: { select: { leads: true } } },
        orderBy: [{ createdAt: "asc" }, { id: "asc" }],
      });

      const score = (product: (typeof products)[number]) =>
        (product.isPublished && product.categoryId ? 100_000 : 0)
        + product.specs.length * 100
        + (product.categoryId ? 10 : 0)
        + (product.isPublished ? 1 : 0);

      const keeper = [...products].sort((a, b) => score(b) - score(a))[0]!;
      const removed = products.filter((product) => product.id !== keeper.id);
      if (!removed.length) continue;

      report.push({
        slug: group.slug,
        keeper: keeper.id,
        removed: removed.map((product) => ({
          id: product.id,
          categoryId: product.categoryId,
          isPublished: product.isPublished,
          specs: product.specs.length,
          leads: product._count.leads,
        })),
      });
      backup.push(...products.map((product) => ({
        ...product,
        specs: product.specs,
      })));

      if (apply) {
        await prisma.$transaction(async (tx) => {
          for (const product of removed) {
            await tx.lead.updateMany({
              where: { productId: product.id },
              data: { productId: keeper.id },
            });
            await tx.product.delete({ where: { id: product.id } });
          }
        });
      }
    }

    if (apply) {
      const dir = resolve(".data/backups");
      await mkdir(dir, { recursive: true });
      const file = resolve(dir, `product-duplicates-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
      await writeFile(file, `${JSON.stringify(backup, null, 2)}\n`, { flag: "wx", mode: 0o600 });
      console.log(JSON.stringify({ duplicates: groups.length, merged: report.reduce((sum, row) => sum + row.removed.length, 0), backup: file, report }, null, 2));
    } else {
      console.log(JSON.stringify({ duplicates: groups.length, merged: report.reduce((sum, row) => sum + row.removed.length, 0), applied: false, report }, null, 2));
    }
  }
} finally {
  await prisma.$disconnect();
}
