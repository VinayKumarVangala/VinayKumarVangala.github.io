import { create } from 'zustand';

export type AnimationIntensity = 'low' | 'standard';
export type TerminalCursor = 'block' | 'bar' | 'underline';

export type Settings = {
  reducedMotion: boolean;
  animationIntensity: AnimationIntensity;
  /** Multiplier on the wallpaper scrim, 0.5 to 1.3. */
  scrimStrength: number;
  /** Wallpaper blur in px, 0 to 12. */
  wallpaperBlur: number;
  dockVisible: boolean;
  dockSize: number;
  dockMagnification: number;
  dockAutoHide: boolean;
  terminalFontSize: number;
  terminalCursor: TerminalCursor;
};

export const defaultSettings: Settings = {
  reducedMotion: false,
  animationIntensity: 'standard',
  scrimStrength: 1,
  wallpaperBlur: 0,
  dockVisible: true,
  dockSize: 50,
  dockMagnification: 70,
  dockAutoHide: false,
  terminalFontSize: 14,
  terminalCursor: 'block',
};

export const SETTINGS_LIMITS = {
  scrimStrength: { min: 0.5, max: 1.3, step: 0.05 },
  wallpaperBlur: { min: 0, max: 12, step: 1 },
  dockSize: { min: 40, max: 64, step: 2 },
  dockMagnification: { min: 40, max: 96, step: 2 },
  terminalFontSize: { min: 12, max: 18, step: 1 },
} as const;

const STORAGE_KEY = 'vk-settings';

/** Keeps only known keys with the right type, so stale or hand-edited storage cannot break the UI. */
const sanitise = (raw: unknown): Settings => {
  const result = { ...defaultSettings };
  if (!raw || typeof raw !== 'object') return result;
  const source = raw as Record<string, unknown>;
  for (const key of Object.keys(defaultSettings) as Array<keyof Settings>) {
    const value = source[key];
    if (typeof value !== typeof defaultSettings[key]) continue;
    if (key in SETTINGS_LIMITS) {
      const { min, max } = SETTINGS_LIMITS[key as keyof typeof SETTINGS_LIMITS];
      (result as Record<string, unknown>)[key] = Math.min(max, Math.max(min, value as number));
    } else {
      (result as Record<string, unknown>)[key] = value;
    }
  }
  if (!['low', 'standard'].includes(result.animationIntensity)) result.animationIntensity = 'standard';
  if (!['block', 'bar', 'underline'].includes(result.terminalCursor)) result.terminalCursor = 'block';
  return result;
};

const loadSettings = (): Settings => {
  if (typeof window === 'undefined') return defaultSettings;
  try {
    return sanitise(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? 'null'));
  } catch {
    return defaultSettings;
  }
};

type SettingsStore = {
  settings: Settings;
  updateSettings: (patch: Partial<Settings>) => void;
  resetSettings: () => void;
};

export const useSettingsStore = create<SettingsStore>((set) => ({
  settings: loadSettings(),

  updateSettings: (patch) =>
    set((state) => {
      const next = sanitise({ ...state.settings, ...patch });
      if (typeof window !== 'undefined') window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return { settings: next };
    }),

  resetSettings: () => {
    if (typeof window !== 'undefined') window.localStorage.removeItem(STORAGE_KEY);
    set({ settings: defaultSettings });
  },
}));
