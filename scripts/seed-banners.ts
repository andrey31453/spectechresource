import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import { bannerSeed } from "../prisma/banner-data";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env["DATABASE_URL"] }),
});

async function main() {
  for (const banner of bannerSeed) {
    const existing = await prisma.banner.findFirst({ where: { title: banner.title } });
    if (existing) {
      await prisma.banner.update({ where: { id: existing.id }, data: banner });
    } else {
      await prisma.banner.create({ data: banner });
    }
  }
  console.log(`Демо-баннеры готовы: ${bannerSeed.map((item) => item.title).join("; ")}`);
}

main()
  .catch((error) => {
    console.error("Наполнение баннеров упало:", error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
