import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import { uploadGroupPaths, uploadPathFromUrl } from "../shared/utils/uploads";

if (process.env.CONFIRM_COVERS !== "SYNC 39 TYPE COVERS") throw new Error("Explicit confirmation required");
const rows = JSON.parse(readFileSync(process.argv[2]!, "utf8")) as { slug: string; url: string }[];
if (!Array.isArray(rows) || rows.length !== 39) throw new Error("Expected 39 covers");
for (const row of rows) {
  if (!row || typeof row.slug !== "string" || typeof row.url !== "string" || Object.keys(row).some(key => !["slug", "url"].includes(key))) throw new Error("Invalid assignment");
  const path = uploadPathFromUrl(row.url);
  if (!path || !path.endsWith("-full.webp") || !/^[a-z0-9-]+$/.test(row.slug)) throw new Error("Invalid cover path");
  for (const file of uploadGroupPaths(path)) {
    if (!existsSync(`/opt/spectech/shared/uploads/${file}`)) throw new Error("Missing variant");
  }
}
if (new Set(rows.map(row => row.slug)).size !== 39 || new Set(rows.map(row => row.url)).size !== 39) throw new Error("Duplicate assignment");
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
try {
  const originals = await prisma.equipmentType.findMany({ where: { slug: { in: rows.map(row => row.slug) } }, select: { id: true, slug: true, gallery: true } });
  if (originals.length !== 39) throw new Error("Missing equipment type");
  writeFileSync(process.argv[3]!, JSON.stringify(originals, null, 2), { flag: "wx", mode: 0o600 });
  await prisma.$transaction(async tx => {
    for (const row of rows) {
      const original = originals.find(type => type.slug === row.slug)!;
      const gallery = [row.url, ...original.gallery.filter(url => url !== row.url)];
      if (gallery.length > 20) throw new Error("Gallery limit exceeded");
      const result = await tx.equipmentType.updateMany({ where: { id: original.id, gallery: { equals: original.gallery } }, data: { gallery } });
      if (result.count !== 1) throw new Error("Concurrent gallery edit");
    }
  }, { timeout: 30000 });
  console.log("Updated only 39 type galleries; previous photographs preserved");
} finally {
  await prisma.$disconnect();
}