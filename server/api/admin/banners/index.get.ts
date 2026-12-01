import { requireAdmin } from "../../../utils/admin-guard";
import { bannerInclude, toAdminBanner } from "../../../utils/banners-admin";
export default defineEventHandler(async (event) => {
  requireAdmin(event);
  const prisma = usePrisma();
  const [banners, categories, pages] = await Promise.all([
    prisma.banner.findMany({ orderBy: [{ sortOrder: "asc" }, { title: "asc" }], include: bannerInclude }),
    prisma.category.findMany({ orderBy: [{ sortOrder: "asc" }, { title: "asc" }], select: { id: true, title: true } }),
    prisma.page.findMany({ orderBy: [{ sortOrder: "asc" }, { title: "asc" }], select: { id: true, title: true } }),
  ]);
  return { banners: banners.map(toAdminBanner), categories: categories.map((x) => ({ id: x.id, label: x.title })), pages: pages.map((x) => ({ id: x.id, label: x.title })) };
});
