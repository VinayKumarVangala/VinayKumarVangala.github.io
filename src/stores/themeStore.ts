import { create } from 'zustand';
import type { ThemeId } from '@/types';
import { themes, defaultThemeId, isThemeId, type Theme } from '@/data/themes';

const STORAGE_KEY = 'vk-theme';

type ThemeStore = {
  themeId: ThemeId;
  setTheme: (id: ThemeId) => void;
  getTheme: () => Theme;
};

export const loadSavedTheme = (): ThemeId => {
  if (typeof window === 'undefined') return defaultThemeId;
  const saved = window.localStorage.getItem(STORAGE_KEY);
  return isThemeId(saved) ? saved : defaultThemeId;
};

export const applyThemeToDocument = (id: ThemeId) => {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.theme = id;
};

export const useThemeStore = create<ThemeStore>((set, get) => ({
  themeId: loadSavedTheme(),

  setTheme: (id) => {
    if (!isThemeId(id)) return;
    if (typeof window !== 'undefined') window.localStorage.setItem(STORAGE_KEY, id);
    applyThemeToDocument(id);
    set({ themeId: id });
  },

  getTheme: () => themes.find((t) => t.id === get().themeId) ?? themes[0],
}));
