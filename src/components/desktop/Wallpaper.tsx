export interface WallpaperProps {
  src: string;
}

export const Wallpaper = ({ src }: WallpaperProps) => {
  return (
    <div
      className="fixed inset-0 z-0"
      style={{ backgroundImage: `url(${src})` }}
    />
  );
};
