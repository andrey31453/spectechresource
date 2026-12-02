import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import {
  aboutPageSeed,
  aboutReviewSeed,
  aboutThankLetterSeed,
  contractPageSeed,
} from "../prisma/about-page-data";

/**
 * Наполнение production страницами «О компании» и договором, демо-отзывами,
 * письмами и подтверждёнными цифрами парка. Запускается только отдельным
 * workflow после обычного deploy и резервной копии БД.
 */

if (process.env.CONFIRM_ABOUT !== "SYNC ABOUT CONTENT") {
  throw new Error("Explicit confirmation required");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

try {
  const created = await prisma.$transaction(async (tx) => {
    const pages: string[] = [];
    for (const seed of [aboutPageSeed, contractPageSeed]) {
      const existing = await tx.page.findUnique({ where: { slug: seed.slug }, select: { id: true } });
      if (existing) continue;
      await tx.page.create({ data: seed });
      pages.push(seed.slug);
    }

    const reviewCount = await tx.review.count();
    if (reviewCount === 0) {
      await tx.review.createMany({ data: aboutReviewSeed });
    }

    const letterCount = await tx.thankLetter.count();
    if (letterCount === 0) {
      await tx.thankLetter.createMany({ data: aboutThankLetterSeed });
    }

    const hidden = await tx.trustStat.updateMany({
      where: {
        OR: [
          { value: "120", label: "техники в парке" },
          { value: "39", label: "видов техники" },
        ],
      },
      data: { isPublished: false },
    });

    const targets = [
      {
        sortOrder: 50,
        value: "292",
        unit: "ед.",
        label: "техники в каталоге",
        legacyLabels: ["разделов каталога"],
      },
      {
        sortOrder: 60,
        value: "36",
        unit: null,
        label: "механиков и машинистов в смене",
        legacyLabels: [],
      },
    ];

    const stats: string[] = [];
    for (const target of targets) {
      const existing = await tx.trustStat.findFirst({
        where: { sortOrder: target.sortOrder },
        orderBy: { id: "asc" },
      });

      const editable = existing
        && (existing.label === target.label || target.legacyLabels.includes(existing.label));
      if (existing && !editable) {
        throw new Error(`Неожиданная цифра в sortOrder ${target.sortOrder}: ${existing.label}`);
      }

      if (existing) {
        await tx.trustStat.update({
          where: { id: existing.id },
          data: { value: target.value, unit: target.unit, label: target.label, isPublished: true },
        });
      } else {
        await tx.trustStat.create({
          data: {
            value: target.value,
            unit: target.unit,
            label: target.label,
            sortOrder: target.sortOrder,
          },
        });
      }
      stats.push(target.label);
    }

    return {
      pages,
      reviewsCreated: reviewCount === 0 ? aboutReviewSeed.length : 0,
      lettersCreated: letterCount === 0 ? aboutThankLetterSeed.length : 0,
      hiddenStats: hidden.count,
      stats,
    };
  }, { timeout: 30000 });

  const [reviews, letters, pages] = await Promise.all([
    prisma.review.count(),
    prisma.thankLetter.count(),
    prisma.page.count({ where: { slug: { in: [aboutPageSeed.slug, contractPageSeed.slug] } } }),
  ]);

  console.log(JSON.stringify({ ...created, reviews, letters, aboutPages: pages }, null, 2));
} finally {
  await prisma.$disconnect();
}
