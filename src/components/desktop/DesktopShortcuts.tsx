import { apps } from '@/applications/registry';
import { AppIcon } from '@/lib/icons';

export interface DesktopShortcutsProps {}

export const DesktopShortcuts = () => {
  return (
    <div className="absolute bottom-8 left-8 flex flex-col gap-4 z-20">
      <div className="flex flex-col gap-2">
        {apps.slice(0, 6).map((app) => (
          <a
            key={app.id}
            href={`#/app/${app.id}`}
            className="flex items-center gap-2 rounded-md bg-surface-raised border border-border px-3 py-2 text-sm text-primary-text hover:bg-accent hover:text-[#101312] transition-colors group"
          >
            <AppIcon icon={app.icon} className="w-5 h-5" />
            <span className="group-hover:underline">{app.title}</span>
          </a>
        ))}
      </div>
    </div>
  );
};
