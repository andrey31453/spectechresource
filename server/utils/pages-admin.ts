/**
 * DTO админ-страниц: Prisma-строки → плоский JSON.
 *
 * В списке контент не нужен — страница политики ПДн весит десятки килобайт,
 * поэтому `content` отдаётся только в карточке (`GET /api/admin/pages/:id`).
 * Даты — ISO, служебные поля наружу не отдаём.
 */

export interface AdminPageListItemDto {
  id: string;
  slug: string;
  title: string;
  isPublished: boolean;
  showOnHome: boolean;
  faqCount: number;
  updatedAt: string;
}

export interface AdminPageDto extends AdminPageListItemDto {
  description: string | null;
  image: string | null;
  content: string | null;
  contentBottom: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  seoText: string | null;
  sortOrder: number;
  categoryIds: string[];
  createdAt: string;
}

export function toAdminPageListItem(page: {
  id: string;
  slug: string;
  title: string;
  isPublished: boolean;
  showOnHome: boolean;
  updatedAt: Date;
  _count?: { faq: number };
}): AdminPageListItemDto {
  return {
    id: page.id,
    slug: page.slug,
    title: page.title,
    isPublished: page.isPublished,
    showOnHome: page.showOnHome,
    faqCount: page._count?.faq ?? 0,
    updatedAt: page.updatedAt.toISOString(),
  };
}

export function toAdminPage(page: {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  image: string | null;
  content: string | null;
  contentBottom: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  seoText: string | null;
  showOnHome: boolean;
  sortOrder: number;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
  _count?: { faq: number };
  categories: Array<{ id: string }>;
}): AdminPageDto {
  return {
    ...toAdminPageListItem(page),
    description: page.description,
    image: page.image,
    content: page.content,
    contentBottom: page.contentBottom,
    seoTitle: page.seoTitle,
    seoDescription: page.seoDescription,
    seoText: page.seoText,
    sortOrder: page.sortOrder,
    categoryIds: page.categories.map((category) => category.id),
    createdAt: page.createdAt.toISOString(),
  };
}
