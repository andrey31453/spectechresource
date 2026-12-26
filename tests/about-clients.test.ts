import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

const about = read("app/components/AboutCompany.vue");

describe("блок «Клиенты и партнёры» на /o-kompanii", () => {
  it("показывает 11 логотипов двумя рядами 5 + 6 в заданном порядке", () => {
    const sources = [...about.matchAll(/src: "(\/images\/clients\/[^"]+)"/g)].map(([, src]) => src);

    expect(sources).toHaveLength(11);
    expect(new Set(sources).size).toBe(11);
    expect(about.match(/name: "/g)).toHaveLength(11);
    expect(about).toContain("const clientsRow1: ClientLogo[] = [");
    expect(about).toContain("const clientsRow2: ClientLogo[] = [");

    const [row1] = about.split("clientsRow2");
    expect([...row1.matchAll(/\/images\/clients\//g)]).toHaveLength(5);
    expect(sources[0]).toContain("01-obedinennaya-energeticheskaya-kompaniya.png");
    expect(sources[4]).toContain("05-avtomobilnye-dorogi.png");
    expect(sources[5]).toContain("06-moskollektor.png");
    expect(sources[10]).toContain("11-inteh.png");
  });

  it("рисует два ряда, разделённые фирменными жёлтыми линиями, без карточек", () => {
    const section = about.slice(about.indexOf('id="about-clients-title"'));

    expect(about).toContain('<section class="bg-canvas" aria-labelledby="about-clients-title"');
    expect(section).toContain("border-y-2 border-flame");
    expect(section).toContain("border-t-2 border-flame");
    expect(section.match(/grid list-none!/g)).toHaveLength(2);
    expect(section).toContain("lg:grid-cols-5");
    expect(section).toContain("lg:grid-cols-6");
    expect(section).toContain("object-contain");
    expect(section).not.toMatch(/rounded-card|border-rail|shadow-/);
    expect(section).not.toMatch(/#ffd500|#ffd600|#ffdd00/i);
  });

  it("сохраняет пропорции: у каждого логотипа заданы исходные width и height", () => {
    expect(about.match(/width: \d+, height: \d+/g)).toHaveLength(11);
    expect(about.match(/:width="client\.width" :height="client\.height"/g)).toHaveLength(2);
  });
});
