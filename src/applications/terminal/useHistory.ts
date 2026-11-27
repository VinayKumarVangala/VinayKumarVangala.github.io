import { useCallback, useRef, useState } from 'react';

const STORAGE_KEY = 'vk-terminal-history';
const MAX_ENTRIES = 200;

const load = (): string[] => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
};

/** Command history persisted in localStorage, with Up/Down navigation that keeps the unsent draft. */
export const useHistory = () => {
  const [entries, setEntries] = useState<string[]>(load);
  const cursor = useRef<number | null>(null);
  const draft = useRef('');

  const push = useCallback((command: string) => {
    cursor.current = null;
    if (!command.trim()) return;
    setEntries((prev) => {
      const next = prev[prev.length - 1] === command ? prev : [...prev, command].slice(-MAX_ENTRIES);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  /** Returns the entry to show, or null when there is nowhere to move. */
  const step = useCallback(
    (direction: -1 | 1, currentInput: string): string | null => {
      if (!entries.length) return null;
      if (cursor.current === null) {
        if (direction === 1) return null;
        draft.current = currentInput;
        cursor.current = entries.length - 1;
        return entries[cursor.current];
      }
      const next = cursor.current + direction;
      if (next < 0) return entries[0];
      if (next >= entries.length) {
        cursor.current = null;
        return draft.current;
      }
      cursor.current = next;
      return entries[next];
    },
    [entries],
  );

  const resetCursor = useCallback(() => {
    cursor.current = null;
  }, []);

  return { entries, push, step, resetCursor };
};
