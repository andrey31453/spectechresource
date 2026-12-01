import { requireAdmin } from "../../../utils/admin-guard";
import { readValidBody } from "../../../utils/admin-request";
import { BannerUpdateSchema } from "#shared/schemas/admin-banners";
import { bannerParts } from "../../../utils/banners";
export default defineEventHandler(async (event) => {
  requireAdmin(event);
  const input = await readValidBody(event, BannerUpdateSchema);
  return { parts: bannerParts(input.content || "") };
});