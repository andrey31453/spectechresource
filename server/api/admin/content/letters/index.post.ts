import { ThankLetterCreateSchema } from "#shared/schemas/admin-content";
import { requireAdmin } from "../../../../utils/admin-guard";
import { readValidBody } from "../../../../utils/admin-request";
import { toAdminThankLetter } from "../../../../utils/content-admin";

export default defineEventHandler(async (event) => {
  requireAdmin(event);
  const input = await readValidBody(event, ThankLetterCreateSchema);

  const item = await usePrisma().thankLetter.create({ data: input });

  setResponseStatus(event, 201);
  return { item: toAdminThankLetter(item) };
});
