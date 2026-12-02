/**
 * DTO контентных блоков админки — зеркало `server/utils/content-admin.ts`.
 *
 * `categoryTitle`/`pageTitle` — подписи привязок FAQ: таблица показывает,
 * где именно встретится вопрос, без дополнительных запросов.
 */

export type FaqScopeName = "GLOBAL" | "CATEGORY" | "PAGE";

export interface AdminFaqDto {
  id: string;
  scope: FaqScopeName;
  categoryId: string | null;
  pageId: string | null;
  categoryTitle: string | null;
  pageTitle: string | null;
  question: string;
  answer: string;
  sortOrder: number;
  isPublished: boolean;
  updatedAt: string;
}

export interface AdminAdvantageDto {
  id: string;
  title: string;
  text: string | null;
  icon: string | null;
  sortOrder: number;
  isPublished: boolean;
  updatedAt: string;
}

export interface AdminWorkStepDto {
  id: string;
  title: string;
  text: string | null;
  sortOrder: number;
  isPublished: boolean;
}

export interface AdminTrustStatDto {
  id: string;
  value: string;
  unit: string | null;
  label: string;
  sortOrder: number;
  isPublished: boolean;
}

export interface AdminReviewDto {
  id: string;
  author: string;
  company: string | null;
  position: string | null;
  text: string;
  rating: number;
  source: string | null;
  reviewDate: string | null;
  sortOrder: number;
  isPublished: boolean;
  updatedAt: string;
}

export interface AdminThankLetterDto {
  id: string;
  title: string;
  company: string;
  person: string | null;
  excerpt: string | null;
  image: string | null;
  letterDate: string | null;
  sortOrder: number;
  isPublished: boolean;
  updatedAt: string;
}

/** Справочники для выбора привязки FAQ. */
export interface AdminPageRefDto {
  id: string;
  title: string;
  slug: string;
}

export interface AdminCategoryOptionDto {
  id: string;
  title: string;
  parentTitle: string | null;
}

export interface AdminContentDto {
  faq: AdminFaqDto[];
  advantages: AdminAdvantageDto[];
  steps: AdminWorkStepDto[];
  stats: AdminTrustStatDto[];
  reviews: AdminReviewDto[];
  letters: AdminThankLetterDto[];
  pages: AdminPageRefDto[];
  categories: AdminCategoryOptionDto[];
}
