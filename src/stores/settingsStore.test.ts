import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useSettingsStore } from './settingsStore';

beforeEach(() => {
  vi.restoreAllMocks();
  // Reset to defaults
  useSettingsStore.getState().resetSettings();
});

describe('Settings Store', () => {
  it('has default settings', () => {
    const s = useSettingsStore.getState().settings;
    expect(s.theme).toBe('obsidian');
    expect(s.soundEffects).toBe(false);
    expect(s.dockVisible).toBe(true);
    expect(s.reducedMotion).toBe(false);
  });

  it('updateSettings merges and persists', () => {
    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem');
    useSettingsStore.getState().updateSettings({ soundEffects: true });
    const s = useSettingsStore.getState().settings;
    expect(s.soundEffects).toBe(true);
    expect(s.theme).toBe('obsidian'); // unchanged
    expect(setItemSpy).toHaveBeenCalledWith(
      'vk-settings',
      expect.stringContaining('"soundEffects":true')
    );
  });

  it('resetSettings restores defaults', () => {
    useSettingsStore.getState().updateSettings({ soundEffects: true });
    const removeItemSpy = vi.spyOn(Storage.prototype, 'removeItem');
    useSettingsStore.getState().resetSettings();
    const s = useSettingsStore.getState().settings;
    expect(s.soundEffects).toBe(false);
    expect(removeItemSpy).toHaveBeenCalledWith('vk-settings');
  });
});
