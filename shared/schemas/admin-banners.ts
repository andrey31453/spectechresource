import * as v from "valibot";
import { optionalText, requiredText, sortOrderField } from "#shared/schemas/catalog";
import { isBannerImageUrl, validBannerContent } from "#shared/utils/banners";

const image = v.pipe(v.string("Загрузите изображение"), v.trim(), v.minLength(1, "Загрузите изображение"), v.maxLength(2048), v.check(isBannerImageUrl, "Укажите публичный путь или HTTP(S)-адрес"));
const ids = v.pipe(v.array(v.pipe(v.string(), v.trim(), v.minLength(1), v.maxLength(100))), v.maxLength(1000), v.check((items) => new Set(items).size === items.length, "Значения не должны повторяться"));
const common = {
  title: requiredText(120, "название"),
  content: v.pipe(requiredText(4000, "текст баннера"), v.check(validBannerContent, "Шорткоды отдельной строкой: [lead-button:Текст кнопки] или [badge:❄ ЗИМА], до 80 символов")),
  image,
  markerText: optionalText(80, "текст маркера"),
  markerImage: v.pipe(optionalText(2048, "адрес значка"), v.check((url) => !url || isBannerImageUrl(url), "Укажите публичный путь или HTTP(S)-адрес")),
  sortOrder: sortOrderField,
  isPublished: v.boolean(),
  onHome: v.boolean(),
  categoryIds: ids,
  pageIds: ids,
};

export const BannerCreateSchema = v.object({ ...common, categoryIds: v.optional(ids, []), pageIds: v.optional(ids, []), onHome: v.optional(common.onHome, false), sortOrder: v.optional(common.sortOrder, 10), isPublished: v.optional(common.isPublished, true) });
export const BannerUpdateSchema = v.partial(v.object(common));
export type BannerCreateInput = v.InferOutput<typeof BannerCreateSchema>;

export function mergeBannerTargets(existing: { onHome: boolean; categoryIds: string[]; pageIds: string[] }, patch: Partial<BannerCreateInput>) {
  return {
    onHome: patch.onHome ?? existing.onHome,
    categoryIds: patch.categoryIds ?? existing.categoryIds,
    pageIds: patch.pageIds ?? existing.pageIds,
  };
}

export function hasBannerTarget(target: { onHome: boolean; categoryIds: string[]; pageIds: string[] }) {
  return target.onHome || target.categoryIds.length > 0 || target.pageIds.length > 0;
}
