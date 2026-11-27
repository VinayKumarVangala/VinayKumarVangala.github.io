import { useEffect } from 'react';
import { useLauncherStore } from '@/stores/launcherStore';
import { useWindowStore } from '@/stores/windowStore';

export const showDesktop = () => useWindowStore.getState().minimizeAll();

/**
 * Super (Meta) on its own toggles the launcher, Super+D shows the desktop,
 * Ctrl+Alt+T opens the terminal. Super alone fires on key-up so that
 * Super+<key> combinations do not also open the launcher.
 */
export const useGlobalShortcuts = (openTerminal: () => void) => {
  useEffect(() => {
    let superPressedAlone = false;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Meta' || e.key === 'OS') {
        superPressedAlone = true;
        return;
      }
      superPressedAlone = false;
      if (e.metaKey && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        showDesktop();
        return;
      }
      if (e.ctrlKey && e.altKey && e.key.toLowerCase() === 't') {
        e.preventDefault();
        openTerminal();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if ((e.key === 'Meta' || e.key === 'OS') && superPressedAlone) {
        const launcher = useLauncherStore.getState();
        launcher.setOpen(!launcher.open);
      }
      superPressedAlone = false;
    };

    const onBlur = () => {
      superPressedAlone = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [openTerminal]);
};
