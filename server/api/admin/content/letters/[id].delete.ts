import { requireAdmin } from "../../../../utils/admin-guard";
import { requirePathParam, throwNotFound } from "../../../../utils/admin-request";

export default defineEventHandler(async (event) => {
  requireAdmin(event);
  const id = requirePathParam(event);
  const prisma = usePrisma();

  const existing = await prisma.thankLetter.findUnique({ where: { id }, select: { id: true } });
  if (!existing) throwNotFound("Письмо не найдено");

  await prisma.thankLetter.delete({ where: { id } });

  return { ok: true };
});
