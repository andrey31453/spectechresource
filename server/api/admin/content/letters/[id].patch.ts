import { ThankLetterUpdateSchema } from "#shared/schemas/admin-content";
import { requireAdmin } from "../../../../utils/admin-guard";
import { readValidBody, requirePathParam, throwNotFound } from "../../../../utils/admin-request";
import { toAdminThankLetter } from "../../../../utils/content-admin";

export default defineEventHandler(async (event) => {
  requireAdmin(event);
  const id = requirePathParam(event);
  const input = await readValidBody(event, ThankLetterUpdateSchema);
  const prisma = usePrisma();

  const existing = await prisma.thankLetter.findUnique({ where: { id }, select: { id: true } });
  if (!existing) throwNotFound("Письмо не найдено");

  const item = await prisma.thankLetter.update({ where: { id }, data: input });

  return { item: toAdminThankLetter(item) };
});
