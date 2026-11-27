import { wallpaperUrl } from '@/lib/assets';

export const Wallpaper = () => (
  <div aria-hidden="true" className="fixed inset-0 z-0 bg-background">
    <img
      src={wallpaperUrl}
      alt=""
      decoding="async"
      fetchPriority="high"
      className="h-full w-full object-cover"
    />
    <div
      className="absolute inset-0"
      style={{
        background: 'linear-gradient(90deg, rgb(var(--scrim-rgb) / 0.72) 0%, rgb(var(--scrim-rgb) / 0) 70%)',
      }}
    />
  </div>
);
