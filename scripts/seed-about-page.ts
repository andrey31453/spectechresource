import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import {
  aboutPageSeed,
  aboutReviewSeed,
  aboutThankLetterSeed,
  contractPageSeed,
} from "../prisma/about-page-data";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env["DATABASE_URL"] }),
});

async function main() {
  const about = await prisma.page.upsert({
    where: { slug: aboutPageSeed.slug },
    update: {},
    create: aboutPageSeed,
  });

  const contract = await prisma.page.upsert({
    where: { slug: contractPageSeed.slug },
    update: {},
    create: contractPageSeed,
  });

  const [reviewCount, letterCount] = await Promise.all([
    prisma.review.count(),
    prisma.thankLetter.count(),
  ]);

  if (reviewCount === 0) {
    await prisma.review.createMany({ data: aboutReviewSeed });
  }

  if (letterCount === 0) {
    await prisma.thankLetter.createMany({ data: aboutThankLetterSeed });
  }

  console.log(
    `Страница «О компании»: ${about.slug}; договор: ${contract.slug}; ` +
      `отзывы: ${reviewCount === 0 ? aboutReviewSeed.length : reviewCount}; ` +
      `письма: ${letterCount === 0 ? aboutThankLetterSeed.length : letterCount}`,
  );
}

main()
  .catch((error) => {
    console.error("Наполнение страницы «О компании» упало:", error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
