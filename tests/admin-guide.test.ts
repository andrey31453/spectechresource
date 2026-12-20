import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ADMIN_GUIDE, guideTabIndex } from "~/utils/admin-guide";

const settingsGuide = ADMIN_GUIDE.find((guide) => guide.id === "settings")!;

describe("руководство администратора", () => {
  it("содержит семь уникальных табов с инструкциями и существующими маршрутами", () => {
    expect(ADMIN_GUIDE).toHaveLength(7);
    expect(new Set(ADMIN_GUIDE.map((guide) => guide.id)).size).toBe(7);
    for (const guide of ADMIN_GUIDE) {
      expect(guide.steps.length).toBeGreaterThanOrEqual(3);
      expect(guide.notes.length).toBeGreaterThanOrEqual(2);
      expect(existsSync(new URL(`../app/pages${guide.href}/index.vue`, import.meta.url))).toBe(true);
    }
  });

  it("различает доставку email, CRM и контактный адрес сайта", () => {
    expect(ADMIN_GUIDE[0].notes.join(" ")).toContain("не к письмам Rusender");
    expect(settingsGuide.notes.join(" ")).toContain("не меняет получателя заявок");
  });

  it("объясняет источники FAQ и статических блоков главной", () => {
    const content = ADMIN_GUIDE.find((guide) => guide.id === "content")!;
    expect(content.notes.join(" ")).toContain("шаги заказа и поясняющие блоки заданы в вёрстке");
    expect(content.notes.join(" ")).toContain("Общие FAQ используются на главной");
  });

  it("объясняет статический текст страницы компании", () => {
    const content = ADMIN_GUIDE.find((guide) => guide.id === "content")!;
    const pages = ADMIN_GUIDE.find((guide) => guide.id === "pages")!;
    expect(content.notes.join(" ")).toContain("существующие записи не удалены");
    expect(content.steps.join(" ")).toContain("на странице «О компании» не выводятся");
    expect(pages.notes.join(" ")).toContain("SEO-поля и публикация продолжают действовать");
  });

  it("описывает ограничения категорий товаров и снятие публикации", () => {
    const products = ADMIN_GUIDE.find((guide) => guide.id === "products")!;
    const catalog = ADMIN_GUIDE.find((guide) => guide.id === "catalog")!;
    expect(products.steps.join(" ")).toContain("корневые разделы для товаров недоступны");
    expect(products.notes.join(" ")).toContain("публикация автоматически выключается");
    expect(catalog.notes.join(" ")).toContain("Категорию с товарами нельзя сделать корневой");
    expect(catalog.notes.join(" ")).toContain("SEO-текст» — в нижней части");
  });

  it("описывает вкладку компонентов и вставку шорткодов", () => {
    const content = ADMIN_GUIDE.find((guide) => guide.id === "content")!;
    const pages = ADMIN_GUIDE.find((guide) => guide.id === "pages")!;
    expect(content.steps.join(" ")).toContain("Компоненты");
    expect(content.notes.join(" ")).toContain("шорткодом [[Имя");
    expect(pages.steps.join(" ")).toContain("шорткодом [[Имя");
  });

  it.each([
    [0, "ArrowLeft", 6], [6, "ArrowRight", 0], [3, "ArrowRight", 4],
    [3, "ArrowLeft", 2], [3, "Home", 0], [3, "End", 6], [3, "Tab", 3],
  ])("переход с %s по %s ведёт на %s", (current, key, expected) => {
    expect(guideTabIndex(current, key, 7)).toBe(expected);
  });
});
