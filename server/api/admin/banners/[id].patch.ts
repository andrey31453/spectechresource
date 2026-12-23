import { BannerUpdateSchema, hasBannerTarget, mergeBannerTargets } from "#shared/schemas/admin-banners";
import { requireAdmin } from "../../../utils/admin-guard";
import { readValidBody, requirePathParam, throwNotFound, throwFieldError } from "../../../utils/admin-request";
import { assertValidContent } from "../../../utils/content-render";
import { bannerInclude, bannerTargets, toAdminBanner, validateBannerTargets } from "../../../utils/banners-admin";
export default defineEventHandler(async (event) => {
  requireAdmin(event); const id = requirePathParam(event); const patch = await readValidBody(event, BannerUpdateSchema); const prisma = usePrisma();
  assertValidContent({ content: patch.content });
  const old = await prisma.banner.findUnique({ where: { id }, include: bannerInclude }); if (!old) throwNotFound("Баннер не найден");
  const targets = mergeBannerTargets({ onHome: old.onHome, categoryIds: old.categories.map((x) => x.id), pageIds: old.pages.map((x) => x.id), paths: old.paths }, patch);
  if (!hasBannerTarget(targets)) throwFieldError("onHome", "Выберите страницы показа");
  await validateBannerTargets(prisma, patch);
  const { categoryIds, pageIds, ...fields } = patch;
  const data = { ...fields, ...bannerTargets({ categoryIds, pageIds }) };
  const item = await prisma.banner.update({ where: { id }, data, include: bannerInclude }); return { banner: toAdminBanner(item) };
});
