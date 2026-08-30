import { create } from "zustand";
import type { ViewPreset } from "../types";
import { ZONE_BY_ID } from "../data/zones";

export interface FocusRequest {
  zoneId: string;
  shelfId: string;
  nonce: number;
}

export interface RouteRequest {
  from: string;
  to: string;
  nonce: number;
}

const HERE_KEY = "hot-here-v1";

function readHere(): string | null {
  try {
    const id = sessionStorage.getItem(HERE_KEY);
    return id && ZONE_BY_ID.has(id) ? id : null;
  } catch {
    return null;
  }
}

function writeHere(id: string | null) {
  try {
    if (id) sessionStorage.setItem(HERE_KEY, id);
    else sessionStorage.removeItem(HERE_KEY);
  } catch {
    /* session persistence is a nicety, never fatal */
  }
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
  /** Phase 4 — zone where the worker is standing (scanned QR), if known. */
  hereId: string | null;
  /** Phase 4 — walk route from the worker's zone to a product's zone. */
  route: RouteRequest | null;

  select: (id: string | null) => void;
  toggleSelect: (id: string) => void;
  hover: (id: string | null) => void;
  setView: (v: ViewPreset) => void;
  refocusSelected: () => void;
  setDrawerOpen: (open: boolean) => void;
  /** worker pressed "Show Location" on a search result; null clears it */
  showLocation: (zoneId: string | null, shelfId: string | null) => void;
  /** worker scanned a location QR ("I'm here") */
  setHere: (zoneId: string) => void;
  /** worker pressed "Clear my location" */
  clearHere: () => void;
  /** worker pressed "Show Route" on a result */
  showRoute: (toZoneId: string) => void;
  clearRoute: () => void;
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
  hereId: readHere(),
  route: null,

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
        ? { selectedId: null, focusRequest: null, route: null }
        : {
            selectedId: zoneId,
            focusRequest: { zoneId, shelfId: shelfId ?? "", nonce: s.focusNonce + 1 },
            focusNonce: s.focusNonce + 1,
            // a shelf focus replaces any walking route
            route: null,
            // keep the 3D view clear on phones — the beacon tells the story
            drawerOpen: false,
          },
    ),

  setHere: (zoneId) => {
    writeHere(zoneId);
    set((s) => ({
      hereId: zoneId,
      selectedId: zoneId,
      route: null,
      drawerOpen: isMobileWidth() ? true : s.drawerOpen,
    }));
  },

  clearHere: () => {
    writeHere(null);
    set({ hereId: null, route: null });
  },

  showRoute: (toZoneId) =>
    set((s) => ({
      route: { from: s.hereId ?? "", to: toZoneId, nonce: s.focusNonce + 1 },
      selectedId: toZoneId,
      drawerOpen: false,
    })),

  clearRoute: () => set({ route: null }),
}));
