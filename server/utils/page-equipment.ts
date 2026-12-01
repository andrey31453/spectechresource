import type { PrismaClient } from "../../generated/prisma/client";
import { throwFieldError } from "./admin-request";

/** Проверка справочника категорий до записи связей; undefined у PATCH означает «не менять». */
export async function validatePageCategories(prisma: Pick<PrismaClient, "category">, ids: string[] | undefined) {
  if (!ids?.length) return;
  const count = await prisma.category.count({ where: { id: { in: ids } } });
  if (count !== ids.length) throwFieldError("categoryIds", "Одна из выбранных категорий не существует");
}

export function pageCategoriesRelation(ids: string[] | undefined) {
  return ids === undefined ? undefined : { set: ids.map((id) => ({ id })) };
}
