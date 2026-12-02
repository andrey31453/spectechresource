import { ReviewUpdateSchema } from "#shared/schemas/admin-content";
import { requireAdmin } from "../../../../utils/admin-guard";
import { readValidBody, requirePathParam, throwNotFound } from "../../../../utils/admin-request";
import { toAdminReview } from "../../../../utils/content-admin";

export default defineEventHandler(async (event) => {
  requireAdmin(event);
  const id = requirePathParam(event);
  const input = await readValidBody(event, ReviewUpdateSchema);
  const prisma = usePrisma();

  const existing = await prisma.review.findUnique({ where: { id }, select: { id: true } });
  if (!existing) throwNotFound("Отзыв не найден");

  const item = await prisma.review.update({ where: { id }, data: input });

  return { item: toAdminReview(item) };
});
