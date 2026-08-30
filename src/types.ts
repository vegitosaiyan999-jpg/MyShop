/**
 * Core domain types for the shop digital twin.
 * Phase 1: zones + geometry.
 * Phase 2: shelves per zone + searchable products + media.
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

/**
 * A human-readable shelf / tier inside a zone.
 * `y` is the world-space height of the shelf surface (metres),
 * mirrored from the 3D fixture geometry so camera + highlight line up.
 */
export interface Shelf {
  id: string;
  name: string;
  nameGu: string;
  y: number;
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
  /** Size of the zone volume (highlight shell + camera framing) */
  bounds: ZoneBounds;
  /** Accent colour for dots, highlights and HUD chips */
  accent: string;
  /** Preferred camera distance when focusing this zone */
  cameraDistance: number;
  /** Search tags */
  tags: string[];
  /** Human-readable shelves / tiers inside this zone */
  shelves: Shelf[];
  /** Reserved — inventory item IDs mapped to this zone */
  items: string[];
}

export interface Product {
  id: string;
  name: string;
  nameGu?: string;
  /** Spoken / alternate names workers might say or type (Phase 3) */
  aliases: string[];
  category: string;
  zoneId: string;
  shelfId: string;
  notes?: string;
  hasImage: boolean;
  updatedAt: number;
}

export interface ProductInput {
  name: string;
  nameGu?: string;
  aliases?: string[];
  category: string;
  zoneId: string;
  shelfId: string;
  notes?: string;
}

export interface ZoneGroup {
  category: ZoneCategory;
  label: string;
  labelGu: string;
  zones: ShopZone[];
}

export interface CategoryDef {
  id: string;
  label: string;
  labelGu: string;
}

export type ViewPreset = "iso" | "top" | "door";
