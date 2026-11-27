import { useRef, useState } from 'react';
import { Info, Keyboard, LayoutPanelTop, Palette, PanelBottom, RotateCcw, SquareTerminal } from 'lucide-react';
import { useSettingsStore, SETTINGS_LIMITS } from '@/stores/settingsStore';
import { useThemeStore } from '@/stores/themeStore';
import { themes } from '@/data/themes';
import type { ThemeId } from '@/types';
import { RadioCardGroup, SegmentedControl, Select, Slider, Switch } from '@/components/controls';
import { Button } from '@/components/shared/Button';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { wallpaperUrl } from '@/lib/assets';
import { useElementWidth } from '@/lib/useElementWidth';
import { cn } from '@/lib/utils';

type SectionId = 'appearance' | 'windows' | 'dock' | 'keyboard' | 'terminal' | 'about';

const SECTIONS: Array<{ id: SectionId; label: string; icon: React.ElementType }> = [
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'windows', label: 'Windows', icon: LayoutPanelTop },
  { id: 'dock', label: 'Dock', icon: PanelBottom },
  { id: 'keyboard', label: 'Keyboard', icon: Keyboard },
  { id: 'terminal', label: 'Terminal', icon: SquareTerminal },
  { id: 'about', label: 'About this workspace', icon: Info },
];

const SHORTCUTS: Array<[string, string]> = [
  ['Super', 'Open or close the launcher'],
  ['Super + D', 'Show the desktop'],
  ['Ctrl + Alt + T', 'Open the terminal'],
  ['Alt + Arrows', 'Move the focused window'],
  ['Alt + Shift + Arrows', 'Resize the focused window'],
  ['Double-click title bar', 'Maximize or restore'],
  ['Esc', 'Close the launcher or a dialog'],
  ['Up / Down (terminal)', 'Walk command history'],
  ['Tab (terminal)', 'Complete commands and paths'],
  ['Ctrl + L (terminal)', 'Clear the screen'],
];

const LICENCES: Array<[string, string]> = [
  ['React', 'MIT'],
  ['Zustand', 'MIT'],
  ['Tailwind CSS', 'MIT'],
  ['Vite', 'MIT'],
  ['Lucide', 'ISC'],
  ['Simple Icons', 'CC0-1.0'],
  ['Inter', 'SIL OFL 1.1'],
  ['JetBrains Mono', 'SIL OFL 1.1'],
  ['Source Serif 4', 'SIL OFL 1.1'],
  ['unified, remark, rehype (build only)', 'MIT'],
];

const REPOSITORY = 'https://github.com/VinayKumarVangala/VinayKumarVangala.github.io';

const ThemePreview = ({ id }: { id: ThemeId }) => (
  <span data-theme={id} aria-hidden="true" className="block overflow-hidden rounded-md border border-border bg-background p-2">
    <span className="block rounded-sm border border-border bg-surface">
      <span className="flex h-3 items-center gap-1 border-b border-border bg-background-elevated px-1.5">
        <span className="h-1 w-6 rounded-full bg-muted-text" />
      </span>
      <span className="flex flex-col gap-1 p-1.5">
        <span className="h-1.5 w-3/4 rounded-full bg-primary-text" />
        <span className="h-1.5 w-1/2 rounded-full bg-secondary-text" />
        <span className="mt-1 h-2.5 w-8 rounded-sm bg-accent" />
      </span>
    </span>
  </span>
);

const Group = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="flex flex-col gap-4 border-b border-border py-5 first:pt-0 last:border-b-0">
    <h3 className="meta-label">{title}</h3>
    {children}
  </section>
);

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex flex-wrap items-center justify-between gap-3">
    <span className="text-sm text-primary-text">{label}</span>
    {children}
  </div>
);

export const SettingsApp = () => {
  const rootRef = useRef<HTMLDivElement>(null);
  const narrow = useElementWidth(rootRef) < 640;
  const [section, setSection] = useState<SectionId>('appearance');
  const [confirmReset, setConfirmReset] = useState(false);
  const settings = useSettingsStore((s) => s.settings);
  const update = useSettingsStore((s) => s.updateSettings);
  const resetSettings = useSettingsStore((s) => s.resetSettings);
  const themeId = useThemeStore((s) => s.themeId);
  const setTheme = useThemeStore((s) => s.setTheme);
  const current = SECTIONS.find((s) => s.id === section)!;

  const reset = () => {
    resetSettings();
    setTheme('obsidian');
    window.localStorage.removeItem('vk-terminal-history');
    window.localStorage.removeItem('vk-tour-dismissed');
    setConfirmReset(false);
  };

  const resetButton = (
    <Button variant="danger" size="sm" onClick={() => setConfirmReset(true)} className="w-full">
      <RotateCcw className="h-4 w-4" aria-hidden="true" /> Reset workspace
    </Button>
  );

  return (
    <div ref={rootRef} className={cn('h-full', narrow ? 'flex flex-col' : 'grid grid-cols-[208px_1fr]')}>
      {narrow ? (
        <div className="flex items-center gap-2 border-b border-border p-3">
          <Select
            label="Section"
            hideLabel
            value={section}
            onChange={setSection}
            options={SECTIONS.map((s) => ({ value: s.id, label: s.label }))}
            className="flex-1"
          />
        </div>
      ) : (
        <nav aria-label="Settings sections" className="flex flex-col justify-between border-r border-border bg-[var(--sidebar-bg)] p-2">
          <ul className="flex flex-col gap-0.5">
            {SECTIONS.map(({ id, label, icon: Icon }) => (
              <li key={id}>
                <button
                  type="button"
                  aria-current={section === id ? 'page' : undefined}
                  onClick={() => setSection(id)}
                  className={cn(
                    'flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-accent',
                    section === id ? 'bg-surface-raised font-medium text-primary-text' : 'text-secondary-text hover:bg-surface-raised/60 hover:text-primary-text',
                  )}
                >
                  <Icon className={cn('h-4 w-4', section === id && 'text-accent')} aria-hidden="true" />
                  {label}
                </button>
              </li>
            ))}
          </ul>
          <div className="p-1">{resetButton}</div>
        </nav>
      )}

      <div className="min-h-0 overflow-y-auto">
        <div className="mx-auto max-w-2xl px-6 py-5">
          <h2 className="section-title mb-5 text-primary-text">{current.label}</h2>

          {section === 'appearance' && (
            <>
              <Group title="Theme">
                <RadioCardGroup
                  name="theme"
                  label="Theme"
                  value={themeId}
                  onChange={setTheme}
                  options={themes.map((t) => ({ value: t.id, label: t.label, description: t.description, preview: <ThemePreview id={t.id} /> }))}
                />
              </Group>
              <Group title="Wallpaper">
                <div className="relative aspect-video w-full max-w-sm overflow-hidden rounded-lg border border-border" aria-hidden="true">
                  <img src={wallpaperUrl} alt="" className="h-full w-full scale-105 object-cover" style={{ filter: `blur(${settings.wallpaperBlur / 3}px)` }} />
                  <span className="wallpaper-scrim absolute inset-0" style={{ '--scrim-strength': settings.scrimStrength } as React.CSSProperties} />
                  <span className="absolute left-3 top-1/2 flex -translate-y-1/2 flex-col gap-1">
                    <span className="h-2 w-24 rounded-full bg-primary-text" />
                    <span className="h-1.5 w-16 rounded-full bg-secondary-text" />
                  </span>
                </div>
                <Slider
                  label="Scrim strength"
                  description="How strongly the wallpaper darkens behind the intro text."
                  value={settings.scrimStrength}
                  {...SETTINGS_LIMITS.scrimStrength}
                  format={(v) => `${Math.round(v * 100)}%`}
                  onChange={(scrimStrength) => update({ scrimStrength })}
                />
                <Slider
                  label="Wallpaper blur"
                  value={settings.wallpaperBlur}
                  {...SETTINGS_LIMITS.wallpaperBlur}
                  format={(v) => `${v} px`}
                  onChange={(wallpaperBlur) => update({ wallpaperBlur })}
                />
              </Group>
            </>
          )}

          {section === 'windows' && (
            <Group title="Motion">
              <Switch
                label="Reduce motion"
                description="Removes animations everywhere, including the terminal cursor blink."
                checked={settings.reducedMotion}
                onChange={(reducedMotion) => update({ reducedMotion })}
              />
              <Row label="Animation">
                <SegmentedControl
                  label="Animation"
                  value={settings.animationIntensity}
                  onChange={(animationIntensity) => update({ animationIntensity })}
                  segments={[
                    { value: 'low', label: 'Low' },
                    { value: 'standard', label: 'Standard' },
                  ]}
                />
              </Row>
              <p className="text-[13px] text-muted-text">Low keeps hover and focus feedback but skips window and entrance animations.</p>
            </Group>
          )}

          {section === 'dock' && (
            <Group title="Dock">
              <Switch label="Show dock" checked={settings.dockVisible} onChange={(dockVisible) => update({ dockVisible })} />
              <Switch
                label="Auto-hide"
                description="The dock slides away until the pointer reaches the bottom edge."
                checked={settings.dockAutoHide}
                onChange={(dockAutoHide) => update({ dockAutoHide })}
              />
              <Slider label="Icon size" value={settings.dockSize} {...SETTINGS_LIMITS.dockSize} format={(v) => `${v} px`} onChange={(dockSize) => update({ dockSize })} />
              <Slider
                label="Magnification"
                value={settings.dockMagnification}
                {...SETTINGS_LIMITS.dockMagnification}
                format={(v) => (v <= settings.dockSize ? 'Off' : `${v} px`)}
                onChange={(dockMagnification) => update({ dockMagnification })}
              />
            </Group>
          )}

          {section === 'keyboard' && (
            <table className="w-full border-collapse text-sm">
              <caption className="sr-only">Keyboard shortcuts</caption>
              <tbody>
                {SHORTCUTS.map(([keys, action]) => (
                  <tr key={keys} className="border-b border-border/70 last:border-b-0">
                    <th scope="row" className="py-2.5 pr-4 text-left font-normal">
                      <kbd className="whitespace-nowrap rounded border border-border bg-surface-raised px-1.5 py-0.5 font-mono text-xs text-primary-text">{keys}</kbd>
                    </th>
                    <td className="py-2.5 text-secondary-text">{action}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {section === 'terminal' && (
            <Group title="Terminal">
              <Slider
                label="Font size"
                value={settings.terminalFontSize}
                {...SETTINGS_LIMITS.terminalFontSize}
                format={(v) => `${v} px`}
                onChange={(terminalFontSize) => update({ terminalFontSize })}
              />
              <Row label="Cursor">
                <SegmentedControl
                  label="Cursor style"
                  value={settings.terminalCursor}
                  onChange={(terminalCursor) => update({ terminalCursor })}
                  segments={[
                    { value: 'block', label: 'Block' },
                    { value: 'bar', label: 'Bar' },
                    { value: 'underline', label: 'Underline' },
                  ]}
                />
              </Row>
            </Group>
          )}

          {section === 'about' && (
            <>
              <Group title="Build">
                <dl className="grid grid-cols-[120px_1fr] gap-y-2 text-sm">
                  <dt className="text-muted-text">Version</dt>
                  <dd className="font-mono text-primary-text">{__APP_VERSION__}</dd>
                  <dt className="text-muted-text">Commit</dt>
                  <dd className="font-mono text-primary-text">{__COMMIT_HASH__}</dd>
                  <dt className="text-muted-text">Source</dt>
                  <dd>
                    <a href={REPOSITORY} target="_blank" rel="noopener noreferrer" className="break-all hover:underline">
                      github.com/VinayKumarVangala/VinayKumarVangala.github.io
                    </a>
                  </dd>
                </dl>
              </Group>
              <Group title="Open-source licences">
                <ul className="grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
                  {LICENCES.map(([name, licence]) => (
                    <li key={name} className="flex justify-between gap-3">
                      <span className="text-secondary-text">{name}</span>
                      <span className="font-mono text-xs text-muted-text">{licence}</span>
                    </li>
                  ))}
                </ul>
              </Group>
            </>
          )}

          {narrow && <div className="mt-6 border-t border-border pt-5">{resetButton}</div>}
        </div>
      </div>

      <ConfirmDialog
        open={confirmReset}
        title="Reset the workspace?"
        body="Theme, wallpaper, dock and terminal settings return to their defaults. Terminal history and the dismissed tour are cleared too."
        confirmLabel="Reset"
        danger
        onConfirm={reset}
        onCancel={() => setConfirmReset(false)}
      />
    </div>
  );
};
