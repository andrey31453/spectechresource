import type { Prisma, PrismaClient } from "../../generated/prisma/client";
import { throwFieldError } from "./admin-request";

export const bannerInclude = { categories: { select: { id: true } }, pages: { select: { id: true } } } satisfies Prisma.BannerInclude;

export function toAdminBanner(item: Prisma.BannerGetPayload<{ include: typeof bannerInclude }>) {
  return { id: item.id, title: item.title, content: item.content, image: item.image, markerText: item.markerText, markerImage: item.markerImage, sortOrder: item.sortOrder, isPublished: item.isPublished, onHome: item.onHome, categoryIds: item.categories.map((x) => x.id), pageIds: item.pages.map((x) => x.id), paths: item.paths };
}

export function bannerTargets(data: { categoryIds?: string[]; pageIds?: string[] }, mode: "set" | "connect" = "set") {
  const relation = (ids: string[] | undefined) => ids === undefined ? undefined : { [mode]: ids.map((id) => ({ id })) };
  return { categories: relation(data.categoryIds), pages: relation(data.pageIds) };
}

export async function validateBannerTargets(prisma: Pick<PrismaClient, "category" | "page">, data: { categoryIds?: string[]; pageIds?: string[] }) {
  const checks = [
    ["categoryIds", data.categoryIds, (ids: string[]) => prisma.category.count({ where: { id: { in: ids } } })],
    ["pageIds", data.pageIds, (ids: string[]) => prisma.page.count({ where: { id: { in: ids } } })],
  ] as const;
  await Promise.all(checks.map(async ([field, ids, countTargets]) => {
    if (!ids?.length) return;
    const count = await countTargets(ids);
    if (count !== ids.length) throwFieldError(field, "Одна из выбранных страниц не существует");
  }));
}
