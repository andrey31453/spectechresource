import "dotenv/config";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import sharp from "sharp";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error("DATABASE_URL is required");
const databaseHost = new URL(databaseUrl).hostname;
if (!new Set(["localhost", "127.0.0.1"]).has(databaseHost)) throw new Error("This script only runs against a local database");

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: databaseUrl }) });
const root = resolve(process.env.UPLOADS_DIR || ".data/uploads");
const sourceRoot = resolve("docs/STR_site_Folder/Links");

type Target = { root: string; slug: string; title: string; image?: string; sortOrder: number };
// Порядок карточек — как в макете STR_site.ai, общий для главной и страниц категорий.
const targets: Target[] = [
  { root: "perevozki", slug: "samosval", title: "Самосвал", image: "Samosval_KAMAZ-65201_8h4-restajling.png", sortOrder: 10 },
  { root: "stroitelnaya", slug: "frontalnyy-pogruzchik", title: "Фронтальный погрузчик", image: "frontal.png", sortOrder: 20 },
  { root: "stroitelnaya", slug: "mini-pogruzchik", title: "Мини-погрузчик", image: "i (4).webp", sortOrder: 30 },
  { root: "kommunalnaya", slug: "ilosos", title: "Илосос", image: "ab2cf240-8a59-46d9-86fb-86a3cf1009a8.png", sortOrder: 40 },
  { root: "kommunalnaya", slug: "kanalopromyvochnaya-mashina", title: "Каналопромывочная машина", image: "619a988a-9e59-467f-a49d-e3b9390245ae.png", sortOrder: 50 },
  { root: "kommunalnaya", slug: "assenizator", title: "Ассенизатор", image: "fccc0690-3494-485e-860b-036dc471af1e.png", sortOrder: 60 },
  { root: "kommunalnaya", slug: "podmetalnaya-mashina", title: "Подметальная машина", image: "e0bee0a7-c9ff-4013-9c72-a227830343c4.png", sortOrder: 70 },
  { root: "kommunalnaya", slug: "polivomoechnaya-mashina", title: "Поливомоечная машина", image: "422c82a5-b9ad-4ac6-be8f-90466db1b44d.png", sortOrder: 80 },
  { root: "uborka-snega", slug: "snegouborochnaya-mashina", title: "Снегоуборочная машина", image: "db581605-58ab-4f6f-863d-dd336e67bc7c.png", sortOrder: 90 },
  { root: "stroitelnaya", slug: "ekskavator", title: "Экскаватор", image: "excavator-isolated-on-a-transparent-background-free-png.png", sortOrder: 100 },
  { root: "stroitelnaya", slug: "ekskavator-pogruzchik", title: "Экскаватор-погрузчик", image: "geadtvszkjthuhld8bjkit4hhewasjmr.webp", sortOrder: 110 },
  { root: "podemnaya", slug: "kran-manipulyator", title: "Кран-манипулятор", image: "01M1GPE9ZCYCPRP1WQ5B3FXQEQ.png", sortOrder: 120 },
  { root: "podemnaya", slug: "avtokran", title: "Автокран", image: "2a4bdd5d-1500-4b3b-8ee9-18285b172104.png", sortOrder: 130 },
  { root: "podemnaya", slug: "avtogidropodyomnik-agp", title: "Автогидроподъёмник (АГП)", image: "f330d0be-91fc-4719-b848-8651dfea587b.png", sortOrder: 140 },
  { root: "podemnaya", slug: "samohodnyy-podyomnik", title: "Самоходный подъёмник", image: "5e75d8c2-635f-45d3-94a3-475059a81ff2.png", sortOrder: 150 },
  { root: "perevozki", slug: "avtobus-paz", title: "Автобус ПАЗ", image: "36eb5465-4a1a-4ce0-b3d6-1672d61ad500.png", sortOrder: 160 },
  { root: "kommunalnaya", slug: "mashina-prikrytiya", title: "Машина прикрытия", image: "78d6e51e-9519-44c9-bf41-b35c79341dc7.png", sortOrder: 170 },
];
const rootTitles = new Map([
  ["uborka-snega", "Уборка снега"], ["kommunalnaya", "Коммунальная"], ["stroitelnaya", "Строительная"],
  ["perevozki", "Перевозки"], ["podemnaya", "Подъёмная"],
]);

const oldToTarget = new Map([
  ["gusenichnogo-ekskavatora", "ekskavator"], ["kolesnogo-ekskavatora", "ekskavator"], ["ekskavatora-razrushitelya", "ekskavator"],
  ["plavayushchego-ekskavatora", "ekskavator"], ["ekskavatora-planirovshchika", "ekskavator"], ["mini-ekskavatora", "ekskavator"],
  ["ekskavatora-s-dlinnoy-streloy", "ekskavator"], ["ekskavatora-pogruzchika", "ekskavator-pogruzchik"],
  ["mini-pogruzchika", "mini-pogruzchik"], ["frontalnogo-pogruzchika", "frontalnyy-pogruzchik"], ["avtokrana", "avtokran"],
  ["avtovyshki", "avtogidropodyomnik-agp"], ["podemnika", "samohodnyy-podyomnik"], ["manipulyatora", "kran-manipulyator"],
  ["samosvala", "samosval"], ["ilososa", "ilosos"], ["polivomoechnoy-mashiny", "polivomoechnaya-mashina"],
  ["bashennogo-avtokrana", "avtokran"],
]);

async function saveMockupImage(file: string): Promise<string> {
  const id = randomUUID();
  const date = new Date();
  const relative = `${date.getUTCFullYear()}/${String(date.getUTCMonth() + 1).padStart(2, "0")}/${id}-full.webp`;
  const source = await sharp(await readFile(resolve(sourceRoot, file))).rotate();
  const output = resolve(root, relative);
  await mkdir(resolve(root, relative, ".."), { recursive: true });
  await source.clone().resize({ width: 480, height: 360, fit: "inside", withoutEnlargement: true }).webp({ quality: 76 }).toFile(output.replace("-full.webp", "-small.webp"));
  await source.clone().resize({ width: 960, height: 720, fit: "inside", withoutEnlargement: true }).webp({ quality: 82 }).toFile(output.replace("-full.webp", "-medium.webp"));
  await source.resize({ width: 1920, height: 1080, fit: "inside", withoutEnlargement: true }).webp({ quality: 86 }).toFile(output);
  return `/uploads/${relative}`;
}

async function main() {
  if (await prisma.lead.count()) throw new Error("This one-off conversion requires an empty local leads table; refusing to change historical links");
  const categories = await prisma.category.findMany({ select: { id: true, slug: true, parentId: true } });
  const products = await prisma.product.findMany({ select: { id: true, slug: true, brand: true, model: true, shortDesc: true, categoryId: true, isPublished: true } });
  const existingTarget = categories.find(category => rootTitles.has(category.slug) || targets.some(target => target.slug === category.slug));
  if (existingTarget) throw new Error(`Target category already exists; refusing to run twice: ${existingTarget.slug}`);
  await mkdir(resolve(".data/backups"), { recursive: true });
  await writeFile(resolve(".data/backups/catalog-before-restructure.json"), JSON.stringify({ categories, products }, null, 2), { flag: "wx", mode: 0o600 });
  const imageUrls = new Map<string, string>();
  for (const target of targets) imageUrls.set(target.slug, await saveMockupImage(target.image!));

  await prisma.$transaction(async (tx) => {
    const rootIds = new Map<string, string>();
    for (const [slug, title] of rootTitles) {
      const row = await tx.category.create({ data: { slug, title, sortOrder: ([...rootTitles.keys()].indexOf(slug) + 1) * 10, isPublished: true } });
      rootIds.set(slug, row.id);
    }
    const targetIds = new Map<string, string>();
    for (const target of targets) {
      const row = await tx.category.create({ data: { slug: target.slug, title: target.title, parentId: rootIds.get(target.root)!, image: imageUrls.get(target.slug), sortOrder: target.sortOrder, isPublished: true } });
      targetIds.set(target.slug, row.id);
    }
    const oldById = new Map(categories.map(category => [category.id, category]));
    const targetForOld = (oldId: string | null) => {
      if (!oldId) return null;
      const old = oldById.get(oldId);
      const targetSlug = oldToTarget.get(old?.slug ?? "");
      return targetSlug ? targetIds.get(targetSlug)! : null;
    };
    for (const product of products) {
      let targetSlug = oldToTarget.get(oldById.get(product.categoryId ?? "")?.slug ?? "");
      if (oldById.get(product.categoryId ?? "")?.slug === "bashennogo-avtokrana" && !/Аренда автокрана /i.test(product.shortDesc ?? "")) targetSlug = undefined;
      if (product.slug === "bucher-citycat-2020xl") targetSlug = "podmetalnaya-mashina";
      if (product.slug === "vakuumnoy-mashiny-ko-505a-1") targetSlug = "assenizator";
      const categoryId = targetSlug ? targetIds.get(targetSlug)! : null;
      await tx.product.update({ where: { id: product.id }, data: { categoryId, isPublished: categoryId ? product.isPublished : false } });
    }
    const related = await tx.relatedCategory.findMany();
    await tx.relatedCategory.deleteMany();
    for (const relation of related) {
      const sourceId = targetForOld(relation.sourceId); const targetId = targetForOld(relation.targetId);
      if (sourceId && targetId && sourceId !== targetId) await tx.relatedCategory.upsert({ where: { sourceId_targetId: { sourceId, targetId } }, create: { sourceId, targetId, sortOrder: relation.sortOrder }, update: {} });
    }
    const faqs = await tx.faqItem.findMany({ where: { categoryId: { not: null } }, select: { id: true, categoryId: true } });
    for (const faq of faqs) {
      const categoryId = targetForOld(faq.categoryId);
      await tx.faqItem.update({ where: { id: faq.id }, data: { categoryId, scope: categoryId ? "CATEGORY" : "GLOBAL", ...(!categoryId ? { isPublished: false } : {}) } });
    }
    const pages = await tx.page.findMany({ include: { categories: { select: { id: true } } } });
    for (const page of pages) await tx.page.update({ where: { id: page.id }, data: { categories: { set: page.categories.map(category => targetForOld(category.id)).filter((id): id is string => Boolean(id)).map(id => ({ id })) } } });
    const banners = await tx.banner.findMany({ include: { categories: { select: { id: true } } } });
    for (const banner of banners) await tx.banner.update({ where: { id: banner.id }, data: { categories: { set: banner.categories.map(category => targetForOld(category.id)).filter((id): id is string => Boolean(id)).map(id => ({ id })) } } });
    // Break the old self-relation before deleting roots and children together.
    await tx.category.updateMany({ where: { id: { in: categories.map(category => category.id) } }, data: { parentId: null } });
    await tx.category.deleteMany({ where: { id: { in: categories.map(category => category.id) } } });
    const invalid = await tx.product.count({ where: { OR: [{ isPublished: true, categoryId: null }, { categoryId: { not: null, notIn: [...targetIds.values()] } }] } });
    if (invalid) throw new Error(`Invalid product state after restructure: ${invalid}`);
  });
  const result = await prisma.category.findMany({ where: { parentId: null }, select: { slug: true, children: { select: { slug: true, image: true } } } });
  console.log(JSON.stringify({ roots: result, products: await prisma.product.count(), published: await prisma.product.count({ where: { isPublished: true } }) }, null, 2));
}

main().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
