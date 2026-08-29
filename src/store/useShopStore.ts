import { create } from "zustand";
import type { ViewPreset } from "../types";

interface ShopState {
  selectedId: string | null;
  hoveredId: string | null;
  view: ViewPreset;
  /** bumped when the user asks to re-focus the selected zone */
  focusNonce: number;
  drawerOpen: boolean;

  select: (id: string | null) => void;
  toggleSelect: (id: string) => void;
  hover: (id: string | null) => void;
  setView: (v: ViewPreset) => void;
  refocusSelected: () => void;
  setDrawerOpen: (open: boolean) => void;
}

const isMobileWidth = () =>
  typeof window !== "undefined" && window.innerWidth < 768;

export const useShopStore = create<ShopState>((set, get) => ({
  selectedId: null,
  hoveredId: null,
  view: "iso",
  focusNonce: 0,
  drawerOpen: false,

  select: (id) =>
    set((s) => ({
      selectedId: id,
      // on phones, open the drawer so workers immediately see zone info
      drawerOpen: id !== null && isMobileWidth() ? true : s.drawerOpen,
    })),

  toggleSelect: (id) => {
    const current = get().selectedId;
    get().select(current === id ? null : id);
  },

  hover: (id) => set({ hoveredId: id }),
  setView: (v) => set({ view: v }),
  refocusSelected: () => set((s) => ({ focusNonce: s.focusNonce + 1 })),
  setDrawerOpen: (open) => set({ drawerOpen: open }),
}));
