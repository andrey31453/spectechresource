import type { ContentPart } from "#shared/utils/shortcodes";

export type BannerPart = ContentPart;

export interface BannerSlide {
  id: string;
  title: string;
  image: string;
  markerText: string | null;
  markerImage: string | null;
  parts: BannerPart[];
}
