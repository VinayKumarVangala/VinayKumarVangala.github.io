import { wallpaperUrl } from '@/lib/assets';

export const Wallpaper = () => (
  <div aria-hidden="true" className="wallpaper-layer fixed inset-0 z-0 bg-background">
    <img
      src={wallpaperUrl}
      alt=""
      decoding="async"
      fetchPriority="high"
      className="h-full w-full object-cover"
    />
    <div className="wallpaper-scrim absolute inset-0" />
  </div>
);
