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
    expect(s.dockVisible).toBe(true);
    expect(s.reducedMotion).toBe(false);
  });

  it('updateSettings merges and persists', () => {
    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem');
    useSettingsStore.getState().updateSettings({ dockVisible: false });
    const s = useSettingsStore.getState().settings;
    expect(s.dockVisible).toBe(false);
    expect(setItemSpy).toHaveBeenCalledWith(
      'vk-settings',
      expect.stringContaining('"dockVisible":false')
    );
  });

  it('resetSettings restores defaults', () => {
    useSettingsStore.getState().updateSettings({ dockVisible: false });
    const removeItemSpy = vi.spyOn(Storage.prototype, 'removeItem');
    useSettingsStore.getState().resetSettings();
    const s = useSettingsStore.getState().settings;
    expect(s.dockVisible).toBe(true);
    expect(removeItemSpy).toHaveBeenCalledWith('vk-settings');
  });
});

describe('Settings Store validation', () => {
  it('clamps numbers and ignores unknown or mistyped values', () => {
    useSettingsStore.getState().updateSettings({ dockSize: 500, scrimStrength: 0 });
    const s = useSettingsStore.getState().settings;
    expect(s.dockSize).toBe(64);
    expect(s.scrimStrength).toBe(0.5);
    useSettingsStore.getState().updateSettings({ terminalCursor: 'blink' as never, dockAutoHide: 'yes' as never });
    expect(useSettingsStore.getState().settings.terminalCursor).toBe('block');
    expect(useSettingsStore.getState().settings.dockAutoHide).toBe(false);
  });
});
