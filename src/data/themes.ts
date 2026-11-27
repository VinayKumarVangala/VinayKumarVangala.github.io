import type { ThemeId } from '@/types';

// Colour values live in src/styles/globals.css under [data-theme='<id>'].
export type Theme = {
  id: ThemeId;
  label: string;
  description: string;
  isDark: boolean;
};

export const themes: Theme[] = [
  { id: 'obsidian', label: 'Obsidian', description: 'Graphite with signal green', isDark: true },
  { id: 'mist', label: 'Mist', description: 'Soft light surfaces', isDark: false },
  { id: 'neon', label: 'Neon', description: 'Deep blue-black with mint', isDark: true },
  { id: 'classic', label: 'Classic', description: 'Grey bevels and navy', isDark: false },
];

export const defaultThemeId: ThemeId = 'obsidian';

export const isThemeId = (value: unknown): value is ThemeId =>
  typeof value === 'string' && themes.some((t) => t.id === value);
