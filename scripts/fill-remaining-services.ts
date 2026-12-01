import "dotenv/config";
import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parse } from "valibot";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import { remainingServices } from "../shared/content/remaining-services";
import { FaqCreateSchema } from "../shared/schemas/admin-content";

const connectionString = process.env["DATABASE_URL"];
if (!connectionString || !["localhost", "127.0.0.1", "[::1]"].includes(new URL(connectionString).hostname)) {
  throw new Error("Наполнение разрешено только для локальной DATABASE_URL");
}
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

try {
  const backupPath = join(await mkdtemp(join(tmpdir(), "spectech-pages-")), "before.json");
  await prisma.$transaction(async (tx) => {
    const pages = await tx.page.findMany({
      where: { slug: { in: remainingServices.map((item) => item.slug) } },
      include: { faq: true },
    });
    if (pages.length !== remainingServices.length) throw new Error("Не найдены все четыре страницы");
    await writeFile(backupPath, JSON.stringify(pages, null, 2), { mode: 0o600 });
    for (const item of remainingServices) {
      const page = pages.find((existing) => existing.slug === item.slug)!;
      const categories = await tx.category.findMany({
        where: { slug: { in: item.equipmentSlugs }, isPublished: true },
        select: { id: true },
      });
      if (categories.length !== item.equipmentSlugs.length) throw new Error(`Не найдены категории для ${item.slug}`);
      await tx.page.update({
        where: { id: page.id },
        data: {
          description: item.content.description,
          seoTitle: item.content.seoTitle,
          seoDescription: item.content.seoDescription,
          content: item.content.descriptionTop,
          contentBottom: item.content.descriptionBottom,
          categories: { set: categories.map((category) => ({ id: category.id })) },
        },
      });
      for (const [index, faq] of item.faq.entries()) {
        if (page.faq.some((existing) => existing.question === faq.question)) continue;
        const data = parse(FaqCreateSchema, { ...faq, scope: "PAGE", pageId: page.id, sortOrder: (index + 1) * 10 });
        await tx.faqItem.create({ data });
      }
    }
  }, { timeout: 15000 });
  console.log(`Обновлены четыре страницы. Резервная копия: ${backupPath}`);
} finally {
  await prisma.$disconnect();
}
