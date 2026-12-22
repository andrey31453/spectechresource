import { categoryHref, productHref } from "../utils/dto";
import { loadCityUrlSlug } from "../utils/site-city";

/** Карта сайта: статические страницы + категории каталога + товары + страницы. */
export default defineEventHandler(async (event) => {
  const prisma = usePrisma();
  const {
    public: { siteUrl },
  } = useRuntimeConfig();
  const base = String(siteUrl).replace(/\/+$/, "");

  const [citySlug, categories, products, pages] = await Promise.all([
    loadCityUrlSlug(prisma),
    prisma.category.findMany({
      where: { isPublished: true },
      orderBy: { sortOrder: "asc" },
      select: { id: true, parentId: true, slug: true, updatedAt: true },
    }),
    prisma.product.findMany({
      where: { isPublished: true, category: { isPublished: true } },
      orderBy: { sortOrder: "asc" },
      select: { slug: true, updatedAt: true },
    }),
    prisma.page.findMany({
      where: { isPublished: true },
      orderBy: { sortOrder: "asc" },
      select: { slug: true, updatedAt: true },
    }),
  ]);

  const day = (date: Date) => date.toISOString().slice(0, 10);

  const entries: Array<{ path: string; lastmod?: string; priority: string }> = [
    { path: "/", priority: "1.0" },
    { path: "/catalog", priority: "0.9" },
    { path: "/stoimost", priority: "0.8" },
    { path: "/zakupki", priority: "0.7" },
    { path: "/kontakty", priority: "0.6" },
    ...categories.map((category) => ({
      path: categoryHref(category.slug, citySlug),
      lastmod: day(category.updatedAt),
      priority: category.parentId ? "0.8" : "0.9",
    })),
    ...products.map((product) => ({
      path: productHref(product.slug, citySlug),
      lastmod: day(product.updatedAt),
      priority: "0.7",
    })),
    ...pages.map((page) => ({
      path: `/${page.slug}`,
      lastmod: day(page.updatedAt),
      priority: "0.5",
    })),
  ];

  const urls = entries
    .map((entry) => {
      const lastmod = entry.lastmod ? `<lastmod>${entry.lastmod}</lastmod>` : "";
      return `  <url><loc>${base}${entry.path}</loc>${lastmod}<priority>${entry.priority}</priority></url>`;
    })
    .join("\n");

  setHeader(event, "Content-Type", "application/xml; charset=utf-8");
  setHeader(event, "Cache-Control", "public, max-age=3600");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
});
