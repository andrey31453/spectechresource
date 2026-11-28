import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ADMIN_GUIDE, guideTabIndex } from "~/utils/admin-guide";

describe("руководство администратора", () => {
  it("содержит восемь уникальных табов с инструкциями и существующими маршрутами", () => {
    expect(ADMIN_GUIDE).toHaveLength(8);
    expect(new Set(ADMIN_GUIDE.map((guide) => guide.id)).size).toBe(8);
    for (const guide of ADMIN_GUIDE) {
      expect(guide.steps.length).toBeGreaterThanOrEqual(3);
      expect(guide.notes.length).toBeGreaterThanOrEqual(2);
      expect(existsSync(new URL(`../app/pages${guide.href}/index.vue`, import.meta.url))).toBe(true);
    }
  });

  it("различает доставку email, CRM и контактный адрес сайта", () => {
    expect(ADMIN_GUIDE[0].notes.join(" ")).toContain("не к письмам Rusender");
    expect(ADMIN_GUIDE[7].notes.join(" ")).toContain("не меняет получателя заявок");
  });

  it.each([
    [0, "ArrowLeft", 7], [7, "ArrowRight", 0], [3, "ArrowRight", 4],
    [3, "ArrowLeft", 2], [3, "Home", 0], [3, "End", 7], [3, "Tab", 3],
  ])("переход с %s по %s ведёт на %s", (current, key, expected) => {
    expect(guideTabIndex(current, key, 8)).toBe(expected);
  });
});