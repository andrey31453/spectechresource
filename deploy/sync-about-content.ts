import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import {
  aboutPageSeed,
  aboutReviewSeed,
  aboutThankLetterSeed,
  contractPageSeed,
} from "../prisma/about-page-data";

/**
 * Наполнение production страницами «О компании» и договором, демо-отзывами
 * и письмами. Запускается только отдельным workflow после обычного deploy
 * и резервной копии БД.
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

    return {
      pages,
      reviewsCreated: reviewCount === 0 ? aboutReviewSeed.length : 0,
      lettersCreated: letterCount === 0 ? aboutThankLetterSeed.length : 0,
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
