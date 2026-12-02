import type { PrismaClient } from "../../generated/prisma/client";
import type { FaqTarget } from "#shared/schemas/admin-content";
import type { FieldError } from "#shared/schemas/errors";

/**
 * DTO контентных блоков: Prisma-строки → плоский JSON.
 *
 * Привязки FAQ отдаём и id (`форма выбирает значение`), и подписями (`таблица показывает,
 * где встретится вопрос`): справочники уже загружены вместе со списками.
 */

export interface AdminFaqDto {
  id: string;
  scope: FaqTarget["scope"];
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

export function toAdminFaq(item: {
  id: string;
  scope: FaqTarget["scope"];
  categoryId: string | null;
  pageId: string | null;
  question: string;
  answer: string;
  sortOrder: number;
  isPublished: boolean;
  updatedAt: Date;
  category?: { title: string } | null;
  page?: { title: string } | null;
}): AdminFaqDto {
  return {
    id: item.id,
    scope: item.scope,
    categoryId: item.categoryId,
    pageId: item.pageId,
    categoryTitle: item.category?.title ?? null,
    pageTitle: item.page?.title ?? null,
    question: item.question,
    answer: item.answer,
    sortOrder: item.sortOrder,
    isPublished: item.isPublished,
    updatedAt: item.updatedAt.toISOString(),
  };
}

/**
 * Привязка FAQ должна указывать на существующую запись: иначе Prisma упадёт на внешнем ключе.
 * Проверяем до записи и отвечаем обычной ошибкой поля.
 */
export async function findFaqTargetIssue(prisma: PrismaClient, target: FaqTarget): Promise<FieldError | null> {
  if (target.scope === "CATEGORY" && target.categoryId) {
    const exists = await prisma.category.findUnique({
      where: { id: target.categoryId },
      select: { id: true },
    });

    if (!exists) return { field: "categoryId", message: "Такой категории нет" };
  }

  if (target.scope === "PAGE" && target.pageId) {
    const exists = await prisma.page.findUnique({
      where: { id: target.pageId },
      select: { id: true },
    });

    if (!exists) return { field: "pageId", message: "Такой страницы нет" };
  }

  return null;
}

/** Справочник страниц для выбора привязки FAQ. */
export interface AdminPageRefDto {
  id: string;
  title: string;
  slug: string;
}

export function toAdminPageRef(page: { id: string; title: string; slug: string }): AdminPageRefDto {
  return { id: page.id, title: page.title, slug: page.slug };
}

/** Справочник категорий для выбора привязки FAQ: подпись включает родителя. */
export interface AdminCategoryOptionDto {
  id: string;
  title: string;
  parentTitle: string | null;
}

export function toAdminCategoryOption(category: {
  id: string;
  title: string;
  parent?: { title: string } | null;
}): AdminCategoryOptionDto {
  return {
    id: category.id,
    title: category.title,
    parentTitle: category.parent?.title ?? null,
  };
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

export function toAdminAdvantage(item: {
  id: string;
  title: string;
  text: string | null;
  icon: string | null;
  sortOrder: number;
  isPublished: boolean;
  updatedAt: Date;
}): AdminAdvantageDto {
  return {
    id: item.id,
    title: item.title,
    text: item.text,
    icon: item.icon,
    sortOrder: item.sortOrder,
    isPublished: item.isPublished,
    updatedAt: item.updatedAt.toISOString(),
  };
}

export interface AdminWorkStepDto {
  id: string;
  title: string;
  text: string | null;
  sortOrder: number;
  isPublished: boolean;
}

export function toAdminWorkStep(item: {
  id: string;
  title: string;
  text: string | null;
  sortOrder: number;
  isPublished: boolean;
}): AdminWorkStepDto {
  return {
    id: item.id,
    title: item.title,
    text: item.text,
    sortOrder: item.sortOrder,
    isPublished: item.isPublished,
  };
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

export function toAdminReview(item: {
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
  updatedAt: Date;
}): AdminReviewDto {
  return {
    id: item.id,
    author: item.author,
    company: item.company,
    position: item.position,
    text: item.text,
    rating: item.rating,
    source: item.source,
    reviewDate: item.reviewDate,
    sortOrder: item.sortOrder,
    isPublished: item.isPublished,
    updatedAt: item.updatedAt.toISOString(),
  };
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

export function toAdminThankLetter(item: {
  id: string;
  title: string;
  company: string;
  person: string | null;
  excerpt: string | null;
  image: string | null;
  letterDate: string | null;
  sortOrder: number;
  isPublished: boolean;
  updatedAt: Date;
}): AdminThankLetterDto {
  return {
    id: item.id,
    title: item.title,
    company: item.company,
    person: item.person,
    excerpt: item.excerpt,
    image: item.image,
    letterDate: item.letterDate,
    sortOrder: item.sortOrder,
    isPublished: item.isPublished,
    updatedAt: item.updatedAt.toISOString(),
  };
}

export interface AdminTrustStatDto {
  id: string;
  value: string;
  unit: string | null;
  label: string;
  sortOrder: number;
  isPublished: boolean;
}

export function toAdminTrustStat(item: {
  id: string;
  value: string;
  unit: string | null;
  label: string;
  sortOrder: number;
  isPublished: boolean;
}): AdminTrustStatDto {
  return {
    id: item.id,
    value: item.value,
    unit: item.unit,
    label: item.label,
    sortOrder: item.sortOrder,
    isPublished: item.isPublished,
  };
}
