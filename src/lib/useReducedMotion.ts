import { useSyncExternalStore } from 'react';
import { useSettingsStore } from '@/stores/settingsStore';

const QUERY = '(prefers-reduced-motion: reduce)';

const subscribe = (onChange: () => void) => {
  const media = window.matchMedia(QUERY);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
};

const systemPrefersReduced = () => window.matchMedia(QUERY).matches;

/** True when the visitor's system or the workspace setting asks for reduced motion. */
export const useReducedMotion = () => {
  const system = useSyncExternalStore(subscribe, systemPrefersReduced, () => false);
  const setting = useSettingsStore((s) => s.settings.reducedMotion);
  return system || setting;
};

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && (systemPrefersReduced() || useSettingsStore.getState().settings.reducedMotion);
