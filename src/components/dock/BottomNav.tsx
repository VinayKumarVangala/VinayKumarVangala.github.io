import { LayoutGrid } from 'lucide-react';
import { appById } from '@/applications/registry';
import { useLauncherStore } from '@/stores/launcherStore';
import { useWindowStore } from '@/stores/windowStore';
import { openApp, windowIdFor } from '@/lib/openApp';
import { cn } from '@/lib/utils';

const PRIMARY = ['about', 'experience', 'projects', 'contact'] as const;

/** Phone navigation: four primary apps plus "All apps", which opens the launcher. */
export const BottomNav = () => {
  const focusedId = useWindowStore((s) => s.focusedWindowId);
  const setLauncherOpen = useLauncherStore((s) => s.setOpen);
  const items = PRIMARY.flatMap((id) => {
    const app = appById.get(id);
    return app ? [app] : [];
  });

  const itemClass = (active: boolean) =>
    cn(
      'flex flex-1 flex-col items-center justify-center gap-0.5 rounded-md py-1.5 text-[11px] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-accent',
      active ? 'text-accent' : 'text-secondary-text hover:text-primary-text',
    );

  return (
    <nav
      aria-label="Apps"
      className="fixed inset-x-0 bottom-0 z-[60] flex h-16 items-stretch gap-1 border-t border-border bg-background/90 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur-md"
    >
      {items.map((app) => {
        const active = focusedId === windowIdFor(app.id);
        return (
          <button key={app.id} type="button" aria-current={active ? 'page' : undefined} onClick={() => openApp(app.id)} className={itemClass(active)}>
            <app.icon className="h-5 w-5" aria-hidden="true" />
            {app.title}
          </button>
        );
      })}
      <button type="button" onClick={() => setLauncherOpen(true)} className={itemClass(false)}>
        <LayoutGrid className="h-5 w-5" aria-hidden="true" />
        All apps
      </button>
    </nav>
  );
};
