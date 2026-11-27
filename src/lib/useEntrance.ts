import { useEffect, useState } from 'react';
import { prefersReducedMotion } from './useReducedMotion';

export const ENTRANCE_KEY = 'vk-entrance-played';
const ENTRANCE_MS = 1200;

const shouldPlay = () => {
  if (typeof window === 'undefined') return false;
  if (prefersReducedMotion()) return false;
  return window.sessionStorage.getItem(ENTRANCE_KEY) !== '1';
};

/**
 * Plays the landing entrance once per browser session. While it runs, <html> carries
 * data-entrance="play" so the panel and dock can slide in. Any key or pointer press skips it.
 */
export const useEntrance = () => {
  const [playing, setPlaying] = useState(shouldPlay);

  useEffect(() => {
    if (!playing) return;
    const root = document.documentElement;
    root.dataset.entrance = 'play';
    window.sessionStorage.setItem(ENTRANCE_KEY, '1');

    const finish = () => setPlaying(false);
    const timer = window.setTimeout(finish, ENTRANCE_MS);
    window.addEventListener('keydown', finish, { once: true });
    window.addEventListener('pointerdown', finish, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', finish);
      window.removeEventListener('pointerdown', finish);
      delete root.dataset.entrance;
    };
  }, [playing]);

  return playing;
};
