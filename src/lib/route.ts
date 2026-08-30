/**
 * Simple indoor routing for a small shop — no GPS, no map APIs.
 *
 * Each zone has an "approach point": where a worker naturally stands in
 * front of that rack. A route is an L-shaped walk along the open central
 * aisle — easy to draw, easy to follow with the eyes.
 */
import { ZONE_BY_ID } from "../data/zones";

export interface FloorPoint {
  x: number;
  z: number;
}

/** Standing spot in front of each zone (shop metres, floor plane). */
const APPROACH: Record<string, FloorPoint> = {
  "front-glass-cabinet": { x: -1.35, z: 1.95 },
  "counter-area": { x: 2.7, z: 1.7 },
  "cold-drink-fridge": { x: 3.45, z: 3.1 },
  "candy-section": { x: -3.65, z: 0.85 },
  "chocolate-section": { x: -3.65, z: -1.25 },
  "left-side-rack": { x: -3.6, z: -3.1 },
  "right-side-rack": { x: 3.55, z: -1.0 },
  "biscuit-section": { x: 3.55, z: 1.75 },
  "back-storage-rack": { x: -1.5, z: -2.55 },
  "top-storage": { x: -1.5, z: -2.55 },
  "floor-storage": { x: 1.85, z: -1.7 },
};

export function approachPoint(zoneId: string): FloorPoint {
  return APPROACH[zoneId] ?? { x: 0, z: 0 };
}

const AISLE_Z = 0.25;

/**
 * Waypoints from zone A's approach point to zone B's — along the central
 * aisle. Returns null when both points are the same zone.
 */
export function routeWaypoints(fromId: string, toId: string): FloorPoint[] | null {
  if (fromId === toId) return null;
  const a = approachPoint(fromId);
  const b = approachPoint(toId);

  // same wall stretch — walk straight along it
  if (Math.abs(a.x - b.x) < 0.5 || Math.abs(a.z - b.z) < 0.5) {
    return [a, b];
  }
  // otherwise: out to the aisle, across, then to the target
  return [a, { x: a.x, z: AISLE_Z }, { x: b.x, z: AISLE_Z }, b];
}

export type Proximity = "same" | "near" | "far";

/** Words, not fake measurements — the shop is one room. */
export function proximity(fromId: string, toId: string): Proximity {
  if (fromId === toId) return "same";
  const a = ZONE_BY_ID.get(fromId)?.position;
  const b = ZONE_BY_ID.get(toId)?.position;
  if (!a || !b) return "far";
  const d = Math.hypot(a.x - b.x, a.z - b.z);
  return d <= 3.2 ? "near" : "far";
}
