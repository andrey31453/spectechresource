import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const aboutScript = readFileSync(new URL("../deploy/sync-about-content.ts", import.meta.url), "utf8");
const aboutWorkflow = readFileSync(
  new URL("../.github/workflows/production-about-content.yml", import.meta.url),
  "utf8",
);
const mergeScript = readFileSync(
  new URL("../deploy/merge-duplicate-products.ts", import.meta.url),
  "utf8",
);
const mergeWorkflow = readFileSync(
  new URL("../.github/workflows/production-flat-urls.yml", import.meta.url),
  "utf8",
);

describe("production about content sync", () => {
  it("requires the explicit confirmation and writes only about content", () => {
    expect(aboutScript).toContain('CONFIRM_ABOUT !== "SYNC ABOUT CONTENT"');
    expect(aboutScript).toContain("tx.page.create");
    expect(aboutScript).toContain("tx.review.createMany");
    expect(aboutScript).toContain("tx.thankLetter.createMany");
    expect(aboutScript).toContain("tx.trustStat.update");
    expect(aboutScript).not.toMatch(/prisma\.(product|category|lead|adminUser)\./);
  });

  it("backs up the database and runs after deploy", () => {
    expect(aboutWorkflow).toContain("pg_dump -Fc spectech");
    expect(aboutWorkflow).toContain("CONFIRM_ABOUT='SYNC ABOUT CONTENT'");
    expect(aboutWorkflow).toContain("group: production-deploy");
    expect(aboutWorkflow).toContain("cancel-in-progress: false");
  });
});

describe("production duplicate product merge", () => {
  it("requires the explicit confirmation and a backup path", () => {
    expect(mergeScript).toContain('CONFIRM_PRODUCTS !== "MERGE DUPLICATE PRODUCTS"');
    expect(mergeScript).toContain('backupPath?.startsWith("/opt/spectech/backups/")');
    expect(mergeScript).toContain("tx.lead.updateMany");
    expect(mergeScript).toContain("tx.product.delete");
    expect(mergeScript).toContain("HAVING COUNT(*) > 1");
    expect(mergeScript).not.toMatch(/prisma\.(category|page|service|adminUser)\.(create|update|delete|upsert)/);
  });

  it("backs up the database before merging and stays serial with deploy", () => {
    expect(mergeWorkflow).toContain("pg_dump -Fc spectech");
    expect(mergeWorkflow).toContain("CONFIRM_PRODUCTS='MERGE DUPLICATE PRODUCTS'");
    expect(mergeWorkflow).toContain("group: production-deploy");
    expect(mergeWorkflow).toContain("cancel-in-progress: false");
  });
});
