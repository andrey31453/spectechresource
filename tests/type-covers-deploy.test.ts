import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

it("restricts cover transfer to backed-up galleries in a guarded transaction", () => {
  const script = readFileSync(new URL("../deploy/sync-type-covers.ts", import.meta.url), "utf8");
  const workflow = readFileSync(new URL("../.github/workflows/production-type-covers.yml", import.meta.url), "utf8");
  expect(script).toContain('CONFIRM_COVERS !== "SYNC 39 TYPE COVERS"');
  expect(script).toContain("originals.length !== 39");
  expect(script.indexOf("writeFileSync(process.argv[3]")).toBeLessThan(script.indexOf("prisma.$transaction"));
  expect(script).toContain("gallery: { equals: original.gallery }");
  expect(script).toContain("data: { gallery }");
  expect(script).not.toMatch(/prisma\.(service|lead|category|equipmentModel)\./);
  expect(workflow).toContain("pg_dump -Fc spectech");
  expect(workflow).toContain("group: production-deploy");
  expect(workflow).not.toContain("sync-services.ts");
});