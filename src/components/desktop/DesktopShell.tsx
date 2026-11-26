import { Wallpaper } from './Wallpaper';
import { IdentityWidget } from './IdentityWidget';
import { TopPanel } from './TopPanel';

export interface DesktopShellProps {
  currentAppTitle?: string;
  children?: React.ReactNode;
}

export const DesktopShell = ({ currentAppTitle, children }: DesktopShellProps) => {
  return (
    <div className="relative w-full h-full overflow-hidden">
      <Wallpaper src="/media/wallpaper.jpg" />
      <TopPanel currentAppTitle={currentAppTitle} />
      <main className="relative z-10 flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] px-4">
        <IdentityWidget />
        {children}
      </main>
    </div>
  );
};
