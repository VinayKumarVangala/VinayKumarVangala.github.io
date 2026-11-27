import { useCallback, useEffect, useState } from 'react';

/** Steps through `count` precomputed steps; `speed` is steps per second while playing. */
export const usePlayback = (count: number, resetKey: unknown) => {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(8);
  const lastIndex = Math.max(0, count - 1);

  useEffect(() => {
    setIndex(0);
    setPlaying(false);
  }, [resetKey]);

  useEffect(() => {
    if (!playing) return;
    if (index >= lastIndex) {
      setPlaying(false);
      return;
    }
    const id = window.setTimeout(() => setIndex((i) => Math.min(lastIndex, i + 1)), 1000 / speed);
    return () => window.clearTimeout(id);
  }, [playing, index, lastIndex, speed]);

  const seek = useCallback((i: number) => setIndex(Math.max(0, Math.min(lastIndex, i))), [lastIndex]);

  const toggle = useCallback(() => {
    if (index >= lastIndex) setIndex(0);
    setPlaying((p) => !p);
  }, [index, lastIndex]);

  return {
    index: Math.min(index, lastIndex),
    playing,
    speed,
    setSpeed,
    toggle,
    next: () => {
      setPlaying(false);
      setIndex((i) => Math.min(lastIndex, i + 1));
    },
    previous: () => {
      setPlaying(false);
      setIndex((i) => Math.max(0, i - 1));
    },
    reset: () => {
      setPlaying(false);
      setIndex(0);
    },
    seek,
    atEnd: index >= lastIndex,
  };
};

export type Playback = ReturnType<typeof usePlayback>;
