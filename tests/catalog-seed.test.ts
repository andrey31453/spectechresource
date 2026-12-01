import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const seed = readFileSync(new URL("../prisma/seed.ts", import.meta.url), "utf8");

describe("catalog seed safeguard", () => {
  it("checks for any new root and refuses before any database write", () => {
    const main = seed.slice(seed.indexOf("async function main() {"));
    expect(main).toMatch(/^async function main\(\) \{\s+const newCatalogRoot = await prisma\.category\.findFirst\(/);
    const firstWrite = main.search(/prisma\.\w+\.(?:upsert|create\w*|update\w*|delete\w*)\(/);
    expect(firstWrite).toBeGreaterThan(-1);
    const guard = main.slice(0, firstWrite);
    expect(guard).toContain("parentId: null");
    expect(guard).toContain('slug: { in: ["uborka-snega", "kommunalnaya", "stroitelnaya", "perevozki", "podemnaya"] }');
    expect(guard).toMatch(/if \(newCatalogRoot\) \{\s+throw new Error\(/);
    expect(guard).toContain("Сид остановлен: обнаружена новая структура каталога");
    expect(guard).toContain("Никакие данные не изменены.");
    expect(guard).not.toMatch(/\.count\(|children|=== 17/);
  });
});
