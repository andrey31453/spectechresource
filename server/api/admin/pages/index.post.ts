import { PageCreateSchema } from "#shared/schemas/admin-pages";
import { requireAdmin } from "../../../utils/admin-guard";
import { readValidBody, throwConflict } from "../../../utils/admin-request";
import { assertValidContent } from "../../../utils/content-render";
import { toAdminPage } from "../../../utils/pages-admin";
import { validatePageCategories } from "../../../utils/page-equipment";
import { isUniqueViolation } from "../../../utils/leads";

/** Новая страница: корневой адрес `/{slug}` должен быть свободен. */
export default defineEventHandler(async (event) => {
  requireAdmin(event);
  const input = await readValidBody(event, PageCreateSchema);
  assertValidContent({ content: input.content, contentBottom: input.contentBottom });
  const prisma = usePrisma();
  const { categoryIds, ...fields } = input;

  await validatePageCategories(prisma, categoryIds);

  try {
    const page = await prisma.page.create({
      data: {
        ...fields,
        categories: { connect: (categoryIds ?? []).map((id) => ({ id })) },
      },
      include: {
        categories: { select: { id: true } },
        _count: { select: { faq: true } },
      },
    });

    setResponseStatus(event, 201);
    return { page: toAdminPage(page) };
  } catch (error) {
    if (isUniqueViolation(error)) throwConflict("Страница с таким кодом уже есть");
    throw error;
  }
});
