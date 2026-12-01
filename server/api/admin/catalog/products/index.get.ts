import { requireAdmin } from "../../../../utils/admin-guard";
import { toAdminProduct } from "../../../../utils/catalog-admin";

/**
 * Все товары для редакторской очереди, включая черновики и товары без категории.
 * `status`: `published` — опубликованные, `unpublished` — черновики, иначе все.
 */
export default defineEventHandler(async (event) => {
  requireAdmin(event);
  const status = String(getQuery(event).status ?? "all");
  const where = status === "published" ? { isPublished: true } : status === "unpublished" ? { isPublished: false } : {};
  const products = await usePrisma().product.findMany({
    where,
    orderBy: [{ isPublished: "asc" }, { brand: "asc" }, { model: "asc" }],
    include: {
      specs: { orderBy: [{ sortOrder: "asc" }, { name: "asc" }] },
      category: { select: { id: true, title: true, slug: true } },
    },
  });
  return { products: products.map(toAdminProduct) };
});
