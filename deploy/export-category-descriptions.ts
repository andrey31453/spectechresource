import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

/**
 * Локальная выгрузка текстовых полей категорий для workflow
 * `Sync production category descriptions`. Печатает JSON-payload в stdout; его содержимое
 * передаётся входом `payload`. По умолчанию берутся все текстовые поля, список можно сузить
 * флагом `--fields=descriptionTop,seoText` — так переносятся только реально изменённые поля.
 *
 *   npx tsx deploy/export-category-descriptions.ts snegouborochnaya-mashina --fields=descriptionTop,seoText
 *
 * Фото, на которые ссылаются тексты, упаковываются в `category-descriptions.tar.gz` отдельно:
 *
 *   tar -czf category-descriptions.tar.gz -C .data/uploads 2026/12/<uuid>-small.webp …
 *
 * Архив публикуется как ассет release, его тег передаётся входом `photos_release`.
 */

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

const args = process.argv.slice(2);
const fieldsArg = args.find((arg) => arg.startsWith("--fields="));
const fields = fieldsArg
  ? fieldsArg.slice("--fields=".length).split(",").filter(Boolean)
  : [...FIELDS];
const slugs = args.filter((arg) => !arg.startsWith("--"));

if (slugs.length === 0) throw new Error("Укажите хотя бы один slug категории");
for (const field of fields) {
  if (!FIELDS.includes(field as DescriptionField)) throw new Error(`Неизвестное поле: ${field}`);
}

const connectionString = process.env["DATABASE_URL"];
if (!connectionString || !["localhost", "127.0.0.1", "[::1]"].includes(new URL(connectionString).hostname)) {
  throw new Error("Выгрузка разрешена только для локальной DATABASE_URL");
}

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

try {
  const categories = await prisma.category.findMany({
    where: { slug: { in: slugs } },
    select: {
      slug: true,
      description: true,
      descriptionTop: true,
      shortDesc: true,
      worksPerformed: true,
      seoTitle: true,
      seoDescription: true,
      seoText: true,
    },
    orderBy: { slug: "asc" },
  });
  if (categories.length !== slugs.length) throw new Error("Не найдены все категории");

  const payload = categories.map((category) => {
    const entry: Record<string, string> = { slug: category.slug };
    for (const field of fields) {
      const value = category[field as DescriptionField];
      if (typeof value === "string" && value.length > 0) entry[field] = value;
    }
    return entry;
  });

  process.stdout.write(JSON.stringify(payload));
} finally {
  await prisma.$disconnect();
}
