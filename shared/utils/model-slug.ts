import { latinSlug } from "./translit";

/** Начальное значение кода; после создания код хранится отдельно от названия. */
export function modelSlug(brand: string, model: string): string {
  const slug = latinSlug(`${brand}-${model}`).slice(0, 80).replace(/-$/, "");
  return slug.length >= 2 ? slug : `model${slug ? `-${slug}` : ""}`;
}
