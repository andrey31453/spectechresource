import { requireAdmin } from "../../../../utils/admin-guard";
import { requirePathParam, throwNotFound } from "../../../../utils/admin-request";
import { toAdminCategory } from "../../../../utils/catalog-admin";

/** Карточка категории: поля, товары с характеристиками и «похожие категории». */
export default defineEventHandler(async (event) => {
  requireAdmin(event);
  const id = requirePathParam(event);

  const category = await usePrisma().category.findUnique({
    where: { id },
    include: {
      parent: { select: { title: true } },
      _count: { select: { children: true, products: true } },
      products: {
        orderBy: [{ sortOrder: "asc" }, { brand: "asc" }],
        include: {
          specs: { orderBy: [{ sortOrder: "asc" }, { name: "asc" }] },
          category: { select: { id: true, title: true, slug: true } },
        },
      },
      relatedFrom: {
        orderBy: [{ sortOrder: "asc" }],
        include: { target: { select: { id: true, slug: true, title: true } } },
      },
    },
  });

  if (!category) throwNotFound("Категория не найдена");

  return { category: toAdminCategory(category) };
});
