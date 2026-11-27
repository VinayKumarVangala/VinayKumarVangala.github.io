/* Theme definitions. Each theme overrides surface/border/text/accent/shadow and wallpaper. */
import type { ThemeId } from '@/types';

export type Theme = {
  id: ThemeId;
  label: string;
  wallpaper: string;
  surfaceBg: string;
  surfaceElevated: string;
  surfacePanel: string;
  surfaceRaised: string;
  border: string;
  accent: string;
  accentHover: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  shadow: string;
};

export const themes: Theme[] = [
  {
    id: 'obsidian',
    label: 'Obsidian',
    wallpaper: '/media/wallpaper-obsidian.webp',
    surfaceBg: '#101312',
    surfaceElevated: '#171C19',
    surfacePanel: '#202725',
    surfaceRaised: '#29322E',
    border: '#35413B',
    accent: '#A6F28B',
    accentHover: '#C1FFA6',
    textPrimary: '#E7EAE5',
    textSecondary: '#A8B3AB',
    textMuted: '#78847C',
    shadow: '0 4px 24px -4px rgba(0, 0, 0, 0.55)',
  },
  {
    id: 'mist',
    label: 'Mist',
    wallpaper: '/media/wallpaper-mist.webp',
    surfaceBg: '#F4F7F5',
    surfaceElevated: '#E9EFEC',
    surfacePanel: '#FFFFFF',
    surfaceRaised: '#FFFFFF',
    border: '#C9D2CC',
    accent: '#3A7D44',
    accentHover: '#2F6A37',
    textPrimary: '#1A241E',
    textSecondary: '#4A5A50',
    textMuted: '#78847C',
    shadow: '0 4px 20px -4px rgba(0, 0, 0, 0.10)',
  },
  {
    id: 'neon',
    label: 'Neon',
    wallpaper: '/media/wallpaper-neon.webp',
    surfaceBg: '#0B0E10',
    surfaceElevated: '#12181E',
    surfacePanel: '#161E26',
    surfaceRaised: '#1C2630',
    border: '#2A3A4A',
    accent: '#00F2A6',
    accentHover: '#33FFC0',
    textPrimary: '#E7EAE5',
    textSecondary: '#8FE8B8',
    textMuted: '#5A7A8A',
    shadow: '0 0 30px -8px rgba(0, 242, 166, 0.25)',
  },
  {
    id: 'classic',
    label: 'Classic',
    wallpaper: '/media/wallpaper-classic.webp',
    surfaceBg: '#C0C0C0',
    surfaceElevated: '#A8A8A8',
    surfacePanel: '#FFFFFF',
    surfaceRaised: '#FFFFFF',
    border: '#808080',
    accent: '#000080',
    accentHover: '#0000A0',
    textPrimary: '#000000',
    textSecondary: '#404040',
    textMuted: '#808080',
    shadow: '3px 3px 0 0 #000000',
  },
];

export const defaultThemeId: ThemeId = 'obsidian';
