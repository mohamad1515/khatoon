export type BannerWindow = {
  isActive: boolean;
  startsAt: Date | null;
  endsAt: Date | null;
  sortOrder: number;
};

export function isBannerVisible(banner: BannerWindow, now: Date): boolean {
  if (!banner.isActive) return false;
  if (banner.startsAt && banner.startsAt.getTime() > now.getTime()) return false;
  if (banner.endsAt && banner.endsAt.getTime() < now.getTime()) return false;
  return true;
}

export function filterVisibleBanners<T extends BannerWindow>(banners: T[], now: Date): T[] {
  return banners
    .filter((banner) => isBannerVisible(banner, now))
    .sort((a, b) => a.sortOrder - b.sortOrder);
}
