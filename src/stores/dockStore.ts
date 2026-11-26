import { create } from 'zustand';

type DockItem = {
  id: string;
  label: string;
  icon: string;
};

type DockStore = {
  items: DockItem[];
  activeAppId: string | null;
  minimizedAppIds: Set<string>;
  visible: boolean;
  setActiveApp: (id: string | null) => void;
  toggleMinimized: (id: string) => void;
  isMinimized: (id: string) => boolean;
  setVisible: (v: boolean) => void;
};

export const useDockStore = create<DockStore>((set, get) => ({
  items: [],
  activeAppId: null,
  minimizedAppIds: new Set(),
  visible: true,

  setActiveApp: (id) => set({ activeAppId: id }),

  toggleMinimized: (id) =>
    set((state) => {
      const next = new Set(state.minimizedAppIds);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return { minimizedAppIds: next };
    }),

  isMinimized: (id) => get().minimizedAppIds.has(id),

  setVisible: (v) => set({ visible: v }),
}));
