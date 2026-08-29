/**
 * Core domain types for the shop digital twin.
 * Phase 1: zones + geometry only.
 * Phase 2+ will hang inventory (items) off each zone.
 */

export type ZoneCategory = "front" | "walls" | "storage";

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface ZoneBounds {
  /** width  — along X */
  w: number;
  /** height — along Y */
  h: number;
  /** depth  — along Z */
  d: number;
}

export interface ShopZone {
  id: string;
  /** Human-readable English name (used in UI + future voice search) */
  name: string;
  /** Gujarati name — workers read this first */
  nameGu: string;
  description: string;
  descriptionGu: string;
  category: ZoneCategory;
  /** World-space centre of the zone volume */
  position: Vec3;
  /** Size of the zone volume (used for highlight shell + camera framing) */
  bounds: ZoneBounds;
  /** Accent colour for dots, highlights and HUD chips */
  accent: string;
  /** Preferred camera distance when focusing this zone */
  cameraDistance: number;
  /** Search tags reserved for Phase 2 product search */
  tags: string[];
  /** Reserved — Phase 2 inventory item IDs mapped to this zone */
  items: string[];
}

export type ViewPreset = "iso" | "top" | "door";

export interface ZoneGroup {
  category: ZoneCategory;
  label: string;
  labelGu: string;
  zones: ShopZone[];
}
