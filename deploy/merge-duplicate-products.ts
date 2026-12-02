import { writeFileSync } from "node:fs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

/**
 * Плоский адрес товара `/arenda-{slug}-v-{city}` требует одного товара на код.
 * Скрипт сливает дубли на production: оставляет опубликованную карточку
 * с категорией и большим числом характеристик, переносит на неё заявки,
 * удаляет остальные и проверяет, что дублей не осталось.
 *
 * Запускается только отдельным workflow после резервной копии БД.
 */

if (process.env.CONFIRM_PRODUCTS !== "MERGE DUPLICATE PRODUCTS") {
  throw new Error("Explicit confirmation required");
}

const backupPath = process.argv[2];
if (!backupPath?.startsWith("/opt/spectech/backups/") || !backupPath.endsWith(".json")) {
  throw new Error("Backup path under /opt/spectech/backups is required");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

try {
  const categorySlugs = new Set(
    (await prisma.category.findMany({ select: { slug: true } })).map((row) => row.slug),
  );
  const clashes = await prisma.product.findMany({
    where: { slug: { in: [...categorySlugs] } },
    select: { id: true, slug: true },
  });
  if (clashes.length) {
    throw new Error(`Код товара совпадает с категорией: ${clashes.map((row) => row.slug).join(", ")}`);
  }

  const groups = await prisma.$queryRaw<Array<{ slug: string }>>`
    SELECT slug FROM products GROUP BY slug HAVING COUNT(*) > 1 ORDER BY slug
  `;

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
    backup.push(...products);
  }

  if (report.length === 0) {
    console.log(JSON.stringify({ duplicates: 0, merged: 0 }, null, 2));
  } else {
    writeFileSync(backupPath, `${JSON.stringify(backup, null, 2)}\n`, { flag: "wx", mode: 0o600 });

    await prisma.$transaction(async (tx) => {
      for (const group of report) {
        for (const removed of group.removed) {
          await tx.lead.updateMany({
            where: { productId: removed.id },
            data: { productId: group.keeper },
          });
          await tx.product.delete({ where: { id: removed.id } });
        }
      }
    }, { timeout: 30000 });

    const leftovers = await prisma.$queryRaw<Array<{ slug: string; count: bigint }>>`
      SELECT slug, COUNT(*) AS count FROM products GROUP BY slug HAVING COUNT(*) > 1
    `;
    if (leftovers.length) {
      throw new Error(`Дубли остались: ${leftovers.map((row) => row.slug).join(", ")}`);
    }

    console.log(JSON.stringify({
      duplicates: report.length,
      merged: report.reduce((sum, row) => sum + row.removed.length, 0),
      backup: backupPath,
      report,
    }, null, 2));
  }
} finally {
  await prisma.$disconnect();
}
