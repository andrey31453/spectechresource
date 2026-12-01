import { requireAdmin } from "../../../utils/admin-guard";
import { requirePathParam, throwNotFound } from "../../../utils/admin-request";
export default defineEventHandler(async (event) => {
  requireAdmin(event);
  const id = requirePathParam(event);
  const result = await usePrisma().banner.deleteMany({ where: { id } });
  if (!result.count) throwNotFound("Баннер не найден");
  return { ok: true };
});