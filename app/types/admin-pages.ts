/** DTO админ-страниц — зеркало `server/utils/pages-admin.ts`. */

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
