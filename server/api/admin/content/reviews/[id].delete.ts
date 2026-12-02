import { requireAdmin } from "../../../../utils/admin-guard";
import { requirePathParam, throwNotFound } from "../../../../utils/admin-request";

export default defineEventHandler(async (event) => {
  requireAdmin(event);
  const id = requirePathParam(event);
  const prisma = usePrisma();

  const existing = await prisma.review.findUnique({ where: { id }, select: { id: true } });
  if (!existing) throwNotFound("Отзыв не найден");

  await prisma.review.delete({ where: { id } });

  return { ok: true };
});
