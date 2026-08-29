import { create } from "zustand";
import type { ViewPreset } from "../types";

export interface FocusRequest {
  zoneId: string;
  shelfId: string;
  nonce: number;
}

interface ShopState {
  selectedId: string | null;
  hoveredId: string | null;
  view: ViewPreset;
  flightNonce: number;
  focusNonce: number;
  drawerOpen: boolean;
  /** Phase 2 — exact shelf the worker searched for (drives glow + beacon + camera). */
  focusRequest: FocusRequest | null;

  select: (id: string | null) => void;
  toggleSelect: (id: string) => void;
  hover: (id: string | null) => void;
  setView: (v: ViewPreset) => void;
  refocusSelected: () => void;
  setDrawerOpen: (open: boolean) => void;
  /** worker pressed "Show Location" on a search result; null clears it */
  showLocation: (zoneId: string | null, shelfId: string | null) => void;
}

const isMobileWidth = () =>
  typeof window !== "undefined" && window.innerWidth < 768;

export const useShopStore = create<ShopState>((set, get) => ({
  selectedId: null,
  hoveredId: null,
  view: "iso",
  flightNonce: 0,
  focusNonce: 0,
  drawerOpen: false,
  focusRequest: null,

  select: (id) =>
    set((s) => ({
      selectedId: id,
      hoveredId: id === null ? null : s.hoveredId,
      // a plain zone click clears any shelf-level search focus
      focusRequest: null,
      drawerOpen: id !== null && isMobileWidth() ? true : s.drawerOpen,
      flightNonce: id !== null ? s.flightNonce + 1 : s.flightNonce,
    })),

  toggleSelect: (id) => {
    const current = get().selectedId;
    get().select(current === id ? null : id);
  },

  hover: (id) => set({ hoveredId: id }),
  setView: (v) =>
    set((s) => ({ view: v, flightNonce: s.flightNonce + 1 })),
  refocusSelected: () =>
    set((s) => ({
      focusNonce: s.focusNonce + 1,
      flightNonce: s.flightNonce + 1,
    })),
  setDrawerOpen: (open) => set({ drawerOpen: open }),

  showLocation: (zoneId, shelfId) =>
    set((s) =>
      zoneId === null
        ? { selectedId: null, focusRequest: null }
        : {
            selectedId: zoneId,
            focusRequest: { zoneId, shelfId: shelfId ?? "", nonce: s.focusNonce + 1 },
            focusNonce: s.focusNonce + 1,
            // keep the 3D view clear on phones — the beacon tells the story
            drawerOpen: false,
          },
    ),
}));
