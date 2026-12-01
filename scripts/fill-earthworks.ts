import "dotenv/config";
import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import { earthworksContent, earthworksDescriptions, earthworksFaq, earthworksSlug } from "../shared/content/earthworks";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env["DATABASE_URL"] }),
});

try {
  const backupPath = join(await mkdtemp(join(tmpdir(), "spectech-earthworks-")), "before.json");
  await prisma.$transaction(async (tx) => {
    const page = await tx.page.findUniqueOrThrow({
      where: { slug: earthworksSlug }, include: { faq: true },
    });
    await writeFile(backupPath, JSON.stringify(page, null, 2), { mode: 0o600 });
    await tx.page.update({
      where: { id: page.id },
      data: {
        description: earthworksContent.description,
        seoTitle: earthworksContent.seoTitle,
        seoDescription: earthworksContent.seoDescription,
        seoText: earthworksContent.seoText,
        content: earthworksDescriptions.descriptionTop,
        contentBottom: earthworksDescriptions.descriptionBottom,
      },
    });
    for (const [index, item] of earthworksFaq.entries()) {
      if (page.faq.some((existing) => existing.question === item.question)) continue;
      await tx.faqItem.create({
        data: { ...item, scope: "PAGE", pageId: page.id, sortOrder: (index + 1) * 10 },
      });
    }
  });
  console.log(`Обновлена только страница ${earthworksSlug}. Резервная копия: ${backupPath}`);
} finally {
  await prisma.$disconnect();
}
