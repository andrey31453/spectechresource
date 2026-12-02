import type { PrismaClient } from "../../generated/prisma/client";

/**
 * Категории и товары делят один формат адреса `/arenda-{slug}-v-{city}`,
 * поэтому их коды не должны пересекаться: иначе категория перекрывает товар.
 */
export async function publishedProductSlugTaken(
  prisma: PrismaClient,
  slug: string,
  excludeId?: string,
): Promise<boolean> {
  const clash = await prisma.product.findFirst({
    where: {
      slug,
      isPublished: true,
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
    select: { id: true },
  });

  return Boolean(clash);
}

export async function categorySlugExists(prisma: PrismaClient, slug: string): Promise<boolean> {
  const clash = await prisma.category.findFirst({
    where: { slug },
    select: { id: true },
  });

  return Boolean(clash);
}
