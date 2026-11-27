import { Landing } from '@/components/landing/Landing';
import { Wallpaper } from './Wallpaper';
import { TopPanel } from './TopPanel';

export interface DesktopShellProps {
  currentAppTitle?: string;
  children?: React.ReactNode;
}

export const DesktopShell = ({ currentAppTitle, children }: DesktopShellProps) => {
  return (
    <div className="relative w-full h-full overflow-hidden">
      <Wallpaper />
      <TopPanel currentAppTitle={currentAppTitle} />
      <Landing />
      {children}
    </div>
  );
};
