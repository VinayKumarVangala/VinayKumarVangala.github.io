import { useSyncExternalStore } from 'react';
import { MOBILE_BREAKPOINT } from './windowGeometry';

const QUERY = `(max-width: ${MOBILE_BREAKPOINT - 1}px)`;

const subscribe = (onChange: () => void) => {
  const media = window.matchMedia(QUERY);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
};

/** True below the 768px breakpoint, where windows fill the screen and the bottom navigation replaces the dock. */
export const useIsMobile = () => useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false);
