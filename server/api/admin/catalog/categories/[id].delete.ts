import { requireAdmin } from "../../../../utils/admin-guard";
import { requirePathParam, throwConflict, throwNotFound } from "../../../../utils/admin-request";

/**
 * Удаление категории. Если внутри есть подкатегории или товары — 409: каскадно удалять
 * посадочные страницы вместе с товарами и текстами слишком дорого для случайного клика.
 */
export default defineEventHandler(async (event) => {
  requireAdmin(event);
  const id = requirePathParam(event);
  const prisma = usePrisma();

  const existing = await prisma.category.findUnique({
    where: { id },
    include: { _count: { select: { children: true, products: true } } },
  });

  if (!existing) throwNotFound("Категория не найдена");

  if (existing._count.children > 0) {
    throwConflict(
      `В категории подкатегорий: ${existing._count.children}. Сначала перенесите их в другую категорию или удалите.`,
    );
  }

  if (existing._count.products > 0) {
    throwConflict(
      `В категории товаров: ${existing._count.products}. Сначала перенесите их в другую категорию или удалите.`,
    );
  }

  await prisma.category.delete({ where: { id } });

  return { ok: true };
});
