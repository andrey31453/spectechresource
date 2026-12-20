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
const bannerScript = readFileSync(
  new URL("../deploy/sync-home-banner.ts", import.meta.url),
  "utf8",
);
const bannerWorkflow = readFileSync(
  new URL("../.github/workflows/production-home-banner.yml", import.meta.url),
  "utf8",
);
const descriptionsScript = readFileSync(
  new URL("../deploy/sync-category-descriptions.ts", import.meta.url),
  "utf8",
);
const descriptionsWorkflow = readFileSync(
  new URL("../.github/workflows/production-category-descriptions.yml", import.meta.url),
  "utf8",
);

describe("production about content sync", () => {
  it("requires the explicit confirmation and writes only about content", () => {
    expect(aboutScript).toContain('CONFIRM_ABOUT !== "SYNC ABOUT CONTENT"');
    expect(aboutScript).toContain("tx.page.create");
    expect(aboutScript).toContain("tx.review.createMany");
    expect(aboutScript).toContain("tx.thankLetter.createMany");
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

describe("production home banner sync", () => {
  it("requires the explicit confirmation, a backup path and touches only banners and settings phone", () => {
    expect(bannerScript).toContain('CONFIRM_BANNER !== "SYNC HOME BANNER"');
    expect(bannerScript).toContain('backupPath?.startsWith("/opt/spectech/backups/")');
    expect(bannerScript).toContain("tx.banner.create");
    expect(bannerScript).toContain("tx.siteSettings.update");
    expect(bannerScript).not.toMatch(/prisma\.(product|category|lead|adminUser|page)\.(create|update|delete|upsert)/);
  });

  it("backs up the database and stays serial with deploy", () => {
    expect(bannerWorkflow).toContain("pg_dump -Fc spectech");
    expect(bannerWorkflow).toContain("CONFIRM_BANNER='SYNC HOME BANNER'");
    expect(bannerWorkflow).toContain("group: production-deploy");
    expect(bannerWorkflow).toContain("cancel-in-progress: false");
  });
});

describe("production category descriptions sync", () => {
  it("requires the explicit confirmation, a backup path and touches only category text fields", () => {
    expect(descriptionsScript).toContain('CONFIRM_CATEGORY_DESCRIPTIONS !== "SYNC CATEGORY DESCRIPTIONS"');
    expect(descriptionsScript).toContain('backupPath?.startsWith("/opt/spectech/backups/")');
    expect(descriptionsScript).toContain("tx.category.updateMany");
    expect(descriptionsScript).toContain("uploadGroupPaths");
    expect(descriptionsScript).not.toMatch(/prisma\.(product|page|lead|adminUser|banner|review|thankLetter|faqItem|city|siteSettings)\.(create|update|delete|upsert)/);
    expect(descriptionsScript).not.toMatch(/category\.(create|delete|upsert)/);
  });

  it("backs up the database and stays serial with deploy", () => {
    expect(descriptionsWorkflow).toContain("pg_dump -Fc spectech");
    expect(descriptionsWorkflow).toContain("CONFIRM_CATEGORY_DESCRIPTIONS='SYNC CATEGORY DESCRIPTIONS'");
    expect(descriptionsWorkflow).toContain("group: production-deploy");
    expect(descriptionsWorkflow).toContain("cancel-in-progress: false");
  });
});
