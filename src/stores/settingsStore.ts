import { create } from 'zustand';

type Settings = {
  theme: string;
  wallpaper: string;
  reducedMotion: boolean;
  soundEffects: boolean;
  dockVisible: boolean;
  animationIntensity: 'low' | 'medium' | 'high';
  desktopDensity: 'compact' | 'comfortable' | 'spacious';
};

const defaultSettings: Settings = {
  theme: 'obsidian',
  wallpaper: '/media/wallpaper.jpg',
  reducedMotion: false,
  soundEffects: false,
  dockVisible: true,
  animationIntensity: 'medium',
  desktopDensity: 'comfortable',
};

const loadSettings = (): Settings => {
  if (typeof window === 'undefined') return defaultSettings;
  const raw = localStorage.getItem('vk-settings');
  try {
    return raw ? { ...defaultSettings, ...JSON.parse(raw) } : defaultSettings;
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
      const next = { ...state.settings, ...patch };
      if (typeof window !== 'undefined') {
        localStorage.setItem('vk-settings', JSON.stringify(next));
      }
      return { settings: next };
    }),

  resetSettings: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('vk-settings');
    }
    set({ settings: defaultSettings });
  },
}));
