import { useSettingsStore } from '@/stores/settingsStore';
import { useThemeStore } from '@/stores/themeStore';
import { themes } from '@/data/themes';
import type { ThemeId } from '@/types';
import { RadioCardGroup, SegmentedControl, Switch } from '@/components/controls';
import { Button } from '@/components/shared/Button';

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

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="flex flex-col gap-4 border-b border-border py-6 last:border-b-0">
    <h3 className="meta-label">{title}</h3>
    {children}
  </section>
);

export const SettingsApp = () => {
  const settings = useSettingsStore((s) => s.settings);
  const updateSettings = useSettingsStore((s) => s.updateSettings);
  const resetSettings = useSettingsStore((s) => s.resetSettings);
  const themeId = useThemeStore((s) => s.themeId);
  const setTheme = useThemeStore((s) => s.setTheme);

  return (
    <div className="mx-auto max-w-3xl px-6 pb-6">
      <Section title="Appearance">
        <RadioCardGroup
          name="theme"
          label="Theme"
          value={themeId}
          onChange={setTheme}
          options={themes.map((t) => ({
            value: t.id,
            label: t.label,
            description: t.description,
            preview: <ThemePreview id={t.id} />,
          }))}
        />
      </Section>
      <Section title="Windows">
        <Switch
          label="Reduce motion"
          description="Turns off window and entrance animations."
          checked={settings.reducedMotion}
          onChange={(reducedMotion) => updateSettings({ reducedMotion })}
        />
        <div className="flex items-center justify-between gap-4">
          <span className="text-sm text-primary-text">Animation intensity</span>
          <SegmentedControl
            label="Animation intensity"
            value={settings.animationIntensity}
            onChange={(animationIntensity) => updateSettings({ animationIntensity })}
            segments={[
              { value: 'low', label: 'Low' },
              { value: 'medium', label: 'Medium' },
              { value: 'high', label: 'High' },
            ]}
          />
        </div>
      </Section>
      <Section title="Dock">
        <Switch label="Show dock" checked={settings.dockVisible} onChange={(dockVisible) => updateSettings({ dockVisible })} />
      </Section>
      <Section title="Reset">
        <div className="flex items-center justify-between gap-4">
          <p className="text-sm text-secondary-text">Restore the default theme and preferences.</p>
          <Button
            variant="danger"
            onClick={() => {
              if (window.confirm('Reset all workspace settings to their defaults?')) {
                resetSettings();
                setTheme('obsidian');
              }
            }}
          >
            Reset to defaults
          </Button>
        </div>
      </Section>
    </div>
  );
};
