import { wallpaperUrl } from '@/lib/assets';

const base = import.meta.env.BASE_URL;

export const Wallpaper = () => (
  <div aria-hidden="true" className="wallpaper-layer fixed inset-0 z-0 bg-background">
    <picture>
      <source type="image/webp" srcSet={`${base}media/wallpaper-1280.webp 1280w, ${base}media/wallpaper.webp 2560w`} sizes="100vw" />
      <img
        src={wallpaperUrl}
        alt=""
        decoding="async"
        fetchPriority="high"
        className="h-full w-full object-cover"
        style={{ filter: 'blur(var(--wallpaper-blur, 0px))', transform: 'scale(1.04)' }}
      />
    </picture>
    <div className="wallpaper-scrim absolute inset-0" />
  </div>
);
