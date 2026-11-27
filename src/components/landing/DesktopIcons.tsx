import { Github } from 'lucide-react';
import { appById } from '@/applications/registry';
import { openApp } from '@/lib/openApp';

type DesktopIcon = { id: string; label: string; icon: React.ElementType } & ({ appId: string } | { href: string });

const ICONS: DesktopIcon[] = [
  ...(['terminal', 'resume', 'blog'] as const).flatMap((appId) => {
    const app = appById.get(appId);
    return app ? [{ id: appId, label: app.title, icon: app.icon, appId }] : [];
  }),
  { id: 'github', label: 'GitHub', icon: Github, href: 'https://github.com/VinayKumarVangala' },
];

const tileClass =
  'group flex w-[72px] flex-col items-center gap-1.5 rounded-md p-1.5 text-center outline-none transition-colors hover:bg-background/40 focus-visible:bg-background/40 focus-visible:ring-2 focus-visible:ring-accent';

/** Single-click desktop shortcuts on the left edge, below the panel. */
export const DesktopIcons = () => (
  <nav aria-label="Desktop shortcuts" className="flex flex-col gap-2">
    {ICONS.map((item) => {
      const body = (
        <>
          <span className="flex h-12 w-12 items-center justify-center rounded-lg border border-border/70 bg-background/70 text-primary-text shadow-sm backdrop-blur-md group-hover:border-accent/60 group-hover:text-accent">
            <item.icon className="h-6 w-6" strokeWidth={1.6} aria-hidden="true" />
          </span>
          <span className="rounded-sm bg-background/50 px-1 text-xs font-medium text-primary-text">{item.label}</span>
        </>
      );
      return 'href' in item ? (
        <a key={item.id} href={item.href} target="_blank" rel="noopener noreferrer" className={tileClass} data-tour={item.id}>
          {body}
        </a>
      ) : (
        <button key={item.id} type="button" onClick={() => openApp(item.appId)} className={tileClass} data-tour={item.id}>
          {body}
        </button>
      );
    })}
  </nav>
);
