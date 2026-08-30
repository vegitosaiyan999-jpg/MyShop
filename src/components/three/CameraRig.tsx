import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { useShopStore } from "../../store/useShopStore";
import { ZONE_BY_ID } from "../../data/zones";
import { approachPoint } from "../../lib/route";
import type { ViewPreset } from "../../types";

export const VIEW_PRESETS: Record<
  ViewPreset,
  { pos: [number, number, number]; tgt: [number, number, number]; label: string }
> = {
  iso: { pos: [9.2, 7.4, 11.6], tgt: [0, 0.9, 0], label: "Overview" },
  top: { pos: [0.4, 15.5, 1.4], tgt: [0, 0, -0.3], label: "Top view" },
  door: { pos: [1.3, 2.3, 12.6], tgt: [0.3, 1.3, -0.6], label: "From door" },
};

export function CameraRig() {
  const controls = useRef<OrbitControlsImpl>(null);
  const camera = useThree((s) => s.camera);
  const view = useShopStore((s) => s.view);
  const selectedId = useShopStore((s) => s.selectedId);
  const focusNonce = useShopStore((s) => s.focusNonce);
  const focusRequest = useShopStore((s) => s.focusRequest);

  const goal = useRef({
    pos: new THREE.Vector3(...VIEW_PRESETS.iso.pos),
    tgt: new THREE.Vector3(...VIEW_PRESETS.iso.tgt),
    active: false,
  });

  /* fly to a view preset */
  useEffect(() => {
    const p = VIEW_PRESETS[view];
    goal.current.pos.set(...p.pos);
    goal.current.tgt.set(...p.tgt);
    goal.current.active = true;
  }, [view]);

  /* fly to the selected zone (keeps current viewing direction) */
  useEffect(() => {
    if (!selectedId) return;
    const zone = ZONE_BY_ID.get(selectedId);
    if (!zone) return;
    const center = new THREE.Vector3(zone.position.x, zone.position.y, zone.position.z);
    const dir = camera.position.clone().sub(center);
    dir.y = 0;
    if (dir.lengthSq() < 0.01) dir.set(0.5, 0, 1);
    dir.normalize();
    const dist = zone.cameraDistance;
    goal.current.pos.copy(center).addScaledVector(dir, dist);
    goal.current.pos.y = center.y + dist * 0.5 + 0.5;
    goal.current.tgt.copy(center);
    goal.current.active = true;
  }, [selectedId, focusNonce, camera]);

  /* fly to the searched shelf — closer than a plain zone focus */
  useEffect(() => {
    if (!focusRequest) return;
    const zone = ZONE_BY_ID.get(focusRequest.zoneId);
    if (!zone) return;
    const shelf = zone.shelves.find((s) => s.id === focusRequest.shelfId);
    const cy = shelf ? shelf.y : zone.position.y;
    const center = new THREE.Vector3(zone.position.x, cy, zone.position.z);
    const dir = camera.position.clone().sub(center);
    dir.y = 0;
    if (dir.lengthSq() < 0.01) dir.set(0.5, 0, 1);
    dir.normalize();
    const dist = Math.max(2.3, zone.cameraDistance * 0.78);
    goal.current.pos.copy(center).addScaledVector(dir, dist);
    goal.current.pos.y = cy + dist * 0.42 + 0.35;
    goal.current.tgt.copy(center);
    goal.current.active = true;
  }, [focusRequest, camera]);

  /* Phase 4 — when a walking route is shown, pull back to frame both ends.
     Declared last so it overrides the plain zone-focus flight. */
  const route = useShopStore((s) => s.route);
  useEffect(() => {
    if (!route) return;
    const a = approachPoint(route.from);
    const b = approachPoint(route.to);
    const mid = new THREE.Vector3((a.x + b.x) / 2, 0.5, (a.z + b.z) / 2);
    const span = Math.hypot(a.x - b.x, a.z - b.z);
    const h = Math.max(7, 5 + span * 0.55);
    goal.current.pos.set(mid.x + 1.5, h, mid.z + h * 0.72);
    goal.current.tgt.copy(mid);
    goal.current.active = true;
  }, [route]);

  useFrame((_, delta) => {
    const c = controls.current;
    if (!c) return;
    if (goal.current.active) {
      const k = 1 - Math.pow(0.0001, Math.min(delta, 0.05));
      c.target.lerp(goal.current.tgt, k);
      camera.position.lerp(goal.current.pos, k);
      if (
        camera.position.distanceTo(goal.current.pos) < 0.04 &&
        c.target.distanceTo(goal.current.tgt) < 0.03
      ) {
        goal.current.active = false;
      }
    }
  });

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={0.85}
      minDistance={2.2}
      maxDistance={28}
      minPolarAngle={0.02}
      maxPolarAngle={Math.PI * 0.495}
      screenSpacePanning
      target={[0, 0.9, 0]}
      onStart={() => {
        goal.current.active = false;
      }}
    />
  );
}
