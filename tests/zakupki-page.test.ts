import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

describe("страница «Закупки»", () => {
  it("рендерит контент, SEO и форму в полноэкранной полосе", () => {
    const page = read("app/pages/zakupki.vue");

    expect(page).toContain("definePageMeta({ fullBleed: true })");
    expect(page).toContain('path: "/zakupki"');
    expect(page).toContain("Участие в закупках");
    expect(page).toContain("КП для обоснования НМЦК");
    expect(page).toContain("Приглашение к участию");
    expect(page).toContain("Что приложить к запросу");
    expect(page).toContain("<TenderLeadForm");
    expect(page).toContain('<PageBanner scope="path" path="/zakupki" />');
  });

  it("форма собирает обязательные поля закупки и отправляет по месту «tender»", () => {
    const form = read("app/components/TenderLeadForm.vue");

    for (const name of ["requestType", "organization", "purchaseRef", "responseDeadline"]) {
      expect(form, name).toContain(`name="${name}"`);
    }
    expect(form).toContain('place: "tender"');
    expect(form).toContain('id="tender-form"');
    expect(form).toContain("LeadSchema");
    expect(form).toContain("buildLeadPayload");
  });

  it("ссылка на страницу есть в шапке, подвале и карте сайта", () => {
    expect(read("app/components/SiteHeader.vue")).toContain('to="/zakupki"');
    expect(read("app/components/SiteFooter.vue")).toContain('to="/zakupki"');
    expect(read("server/routes/sitemap.xml.ts")).toContain('path: "/zakupki"');
  });
});
