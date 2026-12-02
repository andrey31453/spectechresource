import { describe, expect, it } from "vitest";
import { categoryPath, productPath } from "~/utils/routes";

describe("categoryPath", () => {
  it("строит плоский адрес из кода категории и города", () => {
    expect(categoryPath("ekskavator", "moskve")).toBe("/arenda-ekskavator-v-moskve");
    expect(categoryPath("gusenichnogo-ekskavatora", "moskve")).toBe(
      "/arenda-gusenichnogo-ekskavatora-v-moskve",
    );
  });

  it("не зависит от вложенности и не ставит завершающий слеш", () => {
    expect(categoryPath("mini-pogruzchik", "moskve")).not.toContain("/catalog/");
    expect(categoryPath("mini-pogruzchik", "moskve")).not.toMatch(/\/$/);
  });
});

describe("productPath", () => {
  it("строит адрес товара с префиксом аренды и городом", () => {
    const path = productPath("jcb-3cx", "moskve");

    expect(path).toBe("/arenda-jcb-3cx-v-moskve");
    expect(path).not.toMatch(/\/$/);
  });

  it("не включает категорию в адрес", () => {
    expect(productPath("cat-320", "moskve")).toBe("/arenda-cat-320-v-moskve");
  });
});
