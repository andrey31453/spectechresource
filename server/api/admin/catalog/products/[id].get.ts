import { requireAdmin } from "../../../../utils/admin-guard";
import { requirePathParam, throwNotFound } from "../../../../utils/admin-request";
import { toAdminProduct } from "../../../../utils/catalog-admin";

/** Карточка товара: поля, характеристики и категория. */
export default defineEventHandler(async (event) => {
  requireAdmin(event);

  const product = await usePrisma().product.findUnique({
    where: { id: requirePathParam(event) },
    include: {
      specs: { orderBy: [{ sortOrder: "asc" }, { name: "asc" }] },
      category: { select: { id: true, title: true, slug: true } },
    },
  });

  if (!product) throwNotFound("Товар не найден");

  return { product: toAdminProduct(product) };
});
