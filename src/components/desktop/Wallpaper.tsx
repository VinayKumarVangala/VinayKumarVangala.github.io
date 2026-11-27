export const Wallpaper = () => {
  const baseUrl = import.meta.env.BASE_URL || '/';

  return (
    <>
      <img
        src={`${baseUrl}media/wallpaper.jpg`}
        alt=""
        className="fixed inset-0 z-0 w-full h-full object-cover"
        aria-hidden="true"
      />
      <div
        className="fixed inset-0 z-0"
        style={{
          background: 'linear-gradient(90deg, var(--wallpaper-scrim) 72%, transparent)',
        }}
      />
    </>
  );
};