import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

/**
 * Нижний блок (SEO-текст) категории «Снегоуборочная машина»: калькулятор снега через
 * вью-компонент `[[SnowCalculator]]`. Заголовок и подводку рисует сам компонент,
 * поэтому markdown-заголовок и абзац из текста убраны. Блок калькулятора ставится
 * ПЕРЕД блоком «Парковка до и после вывоза снега». Повторный запуск не дублирует блок.
 *
 *   npx tsx scripts/fill-snegouborochnaya-calculator.ts
 */

const slug = "snegouborochnaya-mashina";
const heading = "## Сколько снега и сколько самосвалов нужно";
const parkMarker = "[[BeforeAfter";
const shortcode = "[[SnowCalculator]]\n[[/SnowCalculator]]";
const shortcodeRe = /\n*\[\[SnowCalculator\]\]\n\[\[\/SnowCalculator\]\]\n*/g;

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env["DATABASE_URL"] }),
});

try {
  const category = await prisma.category.findUnique({ where: { slug }, select: { seoText: true } });
  if (!category) throw new Error(`Категория ${slug} не найдена`);

  const raw = category.seoText ?? "";

  // Убираем прежний markdown-заголовок калькулятора и сам шорткод, затем собираем заново.
  const withoutCalcHeading = raw.includes(heading) ? raw.slice(0, raw.indexOf(heading)) : raw;
  const cleaned = withoutCalcHeading.replace(shortcodeRe, "\n").replace(/\n{3,}/g, "\n\n").trim();

  const parkIndex = cleaned.indexOf(parkMarker);
  const tech = (parkIndex === -1 ? cleaned : cleaned.slice(0, parkIndex)).trim();
  const parking = parkIndex === -1 ? "" : cleaned.slice(parkIndex).trim();

  const seoText = [tech, shortcode, parking].filter(Boolean).join("\n\n");
  await prisma.category.update({ where: { slug }, data: { seoText } });
  console.log(`Обновлена категория ${slug}: калькулятор снега поставлен перед блоком «Парковка до и после».`);
} finally {
  await prisma.$disconnect();
}
