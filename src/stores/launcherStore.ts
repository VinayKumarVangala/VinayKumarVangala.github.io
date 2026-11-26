import { create } from 'zustand';

type LauncherStore = {
  open: boolean;
  query: string;
  highlightedIndex: number;
  setOpen: (v: boolean) => void;
  setQuery: (v: string) => void;
  setHighlighted: (i: number) => void;
  reset: () => void;
};

export const useLauncherStore = create<LauncherStore>((set) => ({
  open: false,
  query: '',
  highlightedIndex: 0,

  setOpen: (v) => set({ open: v, query: '', highlightedIndex: 0 }),

  setQuery: (v) => set({ query: v, highlightedIndex: 0 }),

  setHighlighted: (i) => set({ highlightedIndex: i }),

  reset: () => set({ open: false, query: '', highlightedIndex: 0 }),
}));
