import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useThemeStore, loadSavedTheme } from './themeStore';
import { themes } from '@/data/themes';

beforeEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
  useThemeStore.setState({ themeId: 'obsidian' });
});

describe('Theme Store', () => {
  it('defaults to obsidian when nothing is saved', () => {
    expect(loadSavedTheme()).toBe('obsidian');
    expect(useThemeStore.getState().themeId).toBe('obsidian');
  });

  it('setTheme updates state, persists, and writes data-theme on <html>', () => {
    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem');
    useThemeStore.getState().setTheme('mist');
    expect(useThemeStore.getState().themeId).toBe('mist');
    expect(setItemSpy).toHaveBeenCalledWith('vk-theme', 'mist');
    expect(document.documentElement.dataset.theme).toBe('mist');
  });

  it('getTheme returns the matching theme object', () => {
    const theme = useThemeStore.getState().getTheme();
    expect(theme.id).toBe('obsidian');
    expect(theme.label).toBe('Obsidian');
  });

  it('ignores invalid saved theme values', () => {
    localStorage.setItem('vk-theme', 'not-a-theme');
    expect(loadSavedTheme()).toBe('obsidian');
  });

  it('defines exactly the four themes', () => {
    expect(themes.map((t) => t.id)).toEqual(['obsidian', 'mist', 'neon', 'classic']);
  });
});
