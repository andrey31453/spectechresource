export interface AdminBannerDto {
  id: string; title: string; content: string; image: string; markerText: string | null; markerImage: string | null;
  sortOrder: number; isPublished: boolean; onHome: boolean; categoryIds: string[]; pageIds: string[]; paths: string[];
}
export interface BannerTargetOption { id: string; label: string; }
export interface AdminBannersDto { banners: AdminBannerDto[]; categories: BannerTargetOption[]; pages: BannerTargetOption[]; }
