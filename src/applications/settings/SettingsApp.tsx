import { useSettingsStore, useThemeStore } from '@/stores';
import { Button } from '@/components/shared/Button';
import { Card } from '@/components/shared/Card';
import { Check } from 'lucide-react';

export const SettingsApp = () => {
  const { settings, updateSettings, resetSettings } = useSettingsStore();
  const { setTheme, getTheme } = useThemeStore();
  const theme = getTheme();

  const themes = [
    { id: 'obsidian' as const, label: 'Obsidian' },
    { id: 'mist' as const, label: 'Mist' },
    { id: 'neon' as const, label: 'Neon' },
    { id: 'classic' as const, label: 'Classic' },
  ];

  return (
    <div className="h-full overflow-y-auto p-6 gap-6 max-w-lg mx-auto">
      <Card raised padded>
        <h2 className="font-semibold text-primary-text mb-4">Theme</h2>
        <div className="grid gap-2">
          {themes.map((t) => (
            <Button
              key={t.id}
              variant={theme.id === t.id ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setTheme(t.id)}
              className="w-full justify-start text-left"
            >
              {theme.id === t.id ? <Check className="w-4 h-4 mr-2" /> : null}
              {t.label}
            </Button>
          ))}
        </div>
      </Card>

      <Card raised padded>
        <h2 className="font-semibold text-primary-text mb-4">Preferences</h2>
        <div className="space-y-4">
          <label className="flex items-center gap-3 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={settings.reducedMotion}
              onChange={() => updateSettings({ reducedMotion: !settings.reducedMotion })}
              className="rounded border-border text-accent focus:ring-accent"
            />
            <span className="text-sm text-secondary-text">Reduced motion</span>
          </label>
          <label className="flex items-center gap-3 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={settings.soundEffects}
              onChange={() => updateSettings({ soundEffects: !settings.soundEffects })}
              className="rounded border-border text-accent focus:ring-accent"
            />
            <span className="text-sm text-secondary-text">Sound effects (disabled by default)</span>
          </label>
          <label className="flex items-center gap-3 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={settings.dockVisible}
              onChange={() => updateSettings({ dockVisible: !settings.dockVisible })}
              className="rounded border-border text-accent focus:ring-accent"
            />
            <span className="text-sm text-secondary-text">Show dock</span>
          </label>
        </div>
      </Card>

      <Card raised padded>
        <h2 className="font-semibold text-primary-text mb-4">Reset</h2>
        <Button variant="danger" size="sm" onClick={resetSettings}>
          Reset to defaults
        </Button>
      </Card>
    </div>
  );
};
