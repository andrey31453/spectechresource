import { BannerCreateSchema, hasBannerTarget } from "#shared/schemas/admin-banners";
import { requireAdmin } from "../../../utils/admin-guard";
import { readValidBody, throwFieldError } from "../../../utils/admin-request";
import { assertValidContent } from "../../../utils/content-render";
import { bannerInclude, bannerTargets, toAdminBanner, validateBannerTargets } from "../../../utils/banners-admin";
export default defineEventHandler(async (event) => {
  requireAdmin(event); const input = await readValidBody(event, BannerCreateSchema); const prisma = usePrisma();
  assertValidContent({ content: input.content });
  if (!hasBannerTarget(input)) throwFieldError("onHome", "Выберите страницы показа");
  await validateBannerTargets(prisma, input);
  const item = await prisma.banner.create({ data: { title: input.title, content: input.content, image: input.image, markerText: input.markerText, markerImage: input.markerImage, sortOrder: input.sortOrder, isPublished: input.isPublished, onHome: input.onHome, paths: input.paths, ...bannerTargets(input, "connect") }, include: bannerInclude });
  setResponseStatus(event, 201); return { banner: toAdminBanner(item) };
});