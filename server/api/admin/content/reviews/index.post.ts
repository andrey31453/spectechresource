import { ReviewCreateSchema } from "#shared/schemas/admin-content";
import { requireAdmin } from "../../../../utils/admin-guard";
import { readValidBody } from "../../../../utils/admin-request";
import { toAdminReview } from "../../../../utils/content-admin";

export default defineEventHandler(async (event) => {
  requireAdmin(event);
  const input = await readValidBody(event, ReviewCreateSchema);

  const item = await usePrisma().review.create({ data: input });

  setResponseStatus(event, 201);
  return { item: toAdminReview(item) };
});
