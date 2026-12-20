/**
 * Серверная обвязка рендера/валидации контента с шорткодами.
 * Сам движок — в `shared/utils/content.ts`; здесь только ошибка поля для админ-API.
 */

import type { FieldError } from "#shared/schemas/errors";
import { renderContentParts, validateContent } from "#shared/utils/content";
import { throwFieldError } from "./admin-request";

export { renderContentParts, validateContent };

/** Поля контента, где разрешены шорткоды: страницы, категории и баннеры. */
export const SHORTCODE_FIELDS = [
  "content",
  "contentBottom",
  "descriptionTop",
  "worksPerformed",
  "seoText",
] as const;

/** Проверить присутствующие поля контента; при ошибке — 400 с ошибкой у конкретного поля. */
export function assertValidContent(fields: Partial<Record<string, string | null | undefined>>): void {
  for (const [field, value] of Object.entries(fields)) {
    const issue = validateContent(value);
    if (issue) throwFieldError(field, issue);
  }
}

export type ContentFieldError = FieldError;
