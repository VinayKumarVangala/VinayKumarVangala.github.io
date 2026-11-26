import { create } from 'zustand';
import { ThemeId } from '@/types';
import { themes, defaultThemeId } from '@/data/themes';

type ThemeStore = {
  themeId: ThemeId;
  setTheme: (id: ThemeId) => void;
  getTheme: () => (typeof themes)[number];
};

const loadTheme = (): ThemeId => {
  if (typeof window === 'undefined') return defaultThemeId;
  const saved = localStorage.getItem('vk-theme') as ThemeId | null;
  return saved && themes.some((t) => t.id === saved) ? saved : defaultThemeId;
};

export const useThemeStore = create<ThemeStore>((set, get) => ({
  themeId: loadTheme(),

  setTheme: (id) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('vk-theme', id);
    }
    set({ themeId: id });
  },

  getTheme: () => themes.find((t) => t.id === get().themeId)!,
}));
