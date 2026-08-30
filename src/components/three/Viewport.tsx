import { useEffect, useMemo, useRef, useState, type ComponentType } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { SHOP_ZONES, ZONE_BY_ID, getShelf } from "../../data/zones";
import { approachPoint, routeWaypoints } from "../../lib/route";
import { useShopStore } from "../../store/useShopStore";
import { ShopRoom } from "./ShopRoom";
import { InteractiveZone } from "./InteractiveZone";
import { CameraRig } from "./CameraRig";
import {
  GlassCabinet,
  Counter,
  Fridge,
  CandyUnit,
  ChocolateUnit,
  NamkeenRack,
  SideRack,
  BiscuitUnit,
  BackRack,
  Loft,
  FloorSacks,
} from "./fixtures";

const BUILDERS: Record<string, ComponentType> = {
  "front-glass-cabinet": GlassCabinet,
  "counter-area": Counter,
  "cold-drink-fridge": Fridge,
  "candy-section": CandyUnit,
  "chocolate-section": ChocolateUnit,
  "left-side-rack": NamkeenRack,
  "right-side-rack": SideRack,
  "biscuit-section": BiscuitUnit,
  "back-storage-rack": BackRack,
  "top-storage": Loft,
  "floor-storage": FloorSacks,
};

/** Fixtures built facing +Z get rotated to face the room centre. */
const ROT_Y: Record<string, number> = {
  "candy-section": Math.PI / 2,
  "chocolate-section": Math.PI / 2,
  "left-side-rack": Math.PI / 2,
  "right-side-rack": -Math.PI / 2,
  "biscuit-section": -Math.PI / 2,
  "cold-drink-fridge": -Math.PI / 2,
};

/** Vertical light beam + pulsing floor ring marking a searched location. */
function Beacon({ x, y, z }: { x: number; y: number; z: number }) {
  const ring = useRef<THREE.Mesh>(null);
  const ringMat = useRef<THREE.MeshBasicMaterial>(null);
  const beamMat = useRef<THREE.MeshBasicMaterial>(null);
  const beamH = Math.max(1.2, y + 1.1);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const k = (t % 1.3) / 1.3;
    if (ring.current) ring.current.scale.setScalar(1 + k * 0.9);
    if (ringMat.current) ringMat.current.opacity = 0.55 * (1 - k);
    if (beamMat.current) beamMat.current.opacity = 0.13 + 0.05 * Math.sin(t * 3.2);
  });
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, beamH / 2, 0]}>
        <cylinderGeometry args={[0.05, 0.16, beamH, 12, 1, true]} />
        <meshBasicMaterial
          ref={beamMat}
          color="#ffc84a"
          transparent
          opacity={0.15}
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <ringGeometry args={[0.45, 0.55, 44]} />
        <meshBasicMaterial
          ref={ringMat}
          color="#ffc84a"
          transparent
          opacity={0.5}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, y, 0]}>
        <sphereGeometry args={[0.075, 14, 14]} />
        <meshBasicMaterial color="#ffd977" />
      </mesh>
    </group>
  );
}

/**
 * Walking route on the shop floor — dashed teal line with an animated dash
 * offset, a "you are here" disc and a destination marker.
 */
function RouteOverlay({ from, to }: { from: string; to: string }) {
  const startRing = useRef<THREE.Mesh>(null);
  const walker = useRef<THREE.Mesh>(null);
  const [pts] = useState(() => {
    const wps = routeWaypoints(from, to) ?? [approachPoint(from), approachPoint(to)];
    return wps.map((p) => new THREE.Vector3(p.x, 0.07, p.z));
  });

  /* cumulative distances for the walking-dot animation */
  const { line, cum, total } = useMemo(() => {
    const g = new THREE.BufferGeometry().setFromPoints(pts);
    const c: number[] = [0];
    for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + pts[i].distanceTo(pts[i - 1]));
    const m = new THREE.LineDashedMaterial({
      color: "#3fbf9f",
      dashSize: 0.3,
      gapSize: 0.17,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
    });
    const l = new THREE.Line(g, m);
    l.computeLineDistances();
    l.raycast = () => {};
    return { line: l, cum: c, total: c[c.length - 1] || 1 };
  }, [pts]);

  useEffect(
    () => () => {
      line.geometry.dispose();
      (line.material as THREE.Material).dispose();
    },
    [line],
  );

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (startRing.current) {
      const k = (t % 1.4) / 1.4;
      startRing.current.scale.setScalar(1 + k * 0.7);
      (startRing.current.material as THREE.MeshBasicMaterial).opacity = 0.55 * (1 - k);
    }
    if (walker.current && total > 0.2) {
      const d = ((t * 1.15) % (total + 1.2)) - 0.6; // pause briefly at each end
      const dist = Math.min(Math.max(d, 0), total);
      let seg = 0;
      while (seg < cum.length - 2 && cum[seg + 1] < dist) seg++;
      const span = cum[seg + 1] - cum[seg] || 1;
      const f = (dist - cum[seg]) / span;
      walker.current.position.lerpVectors(pts[seg], pts[seg + 1], f);
      walker.current.position.y = 0.14 + Math.abs(Math.sin(t * 7)) * 0.05;
    }
  });

  const start = pts[0];
  const end = pts[pts.length - 1];

  return (
    <group>
      <primitive object={line} />

      {/* walking dot */}
      <mesh ref={walker} position={[start.x, 0.14, start.z]}>
        <sphereGeometry args={[0.085, 14, 14]} />
        <meshBasicMaterial color="#a9f0dc" />
      </mesh>

      {/* you are here — pulsing teal disc */}
      <mesh position={[start.x, 0.045, start.z]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.26, 28]} />
        <meshBasicMaterial color="#3fbf9f" transparent opacity={0.85} depthWrite={false} />
      </mesh>
      <mesh ref={startRing} position={[start.x, 0.05, start.z]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.3, 0.4, 28]} />
        <meshBasicMaterial color="#3fbf9f" transparent opacity={0.5} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[start.x, 0.32, start.z]}>
        <sphereGeometry args={[0.09, 12, 12]} />
        <meshBasicMaterial color="#7fe3c8" />
      </mesh>

      {/* destination — marigold pin */}
      <mesh position={[end.x, 0.045, end.z]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.24, 28]} />
        <meshBasicMaterial color="#f5b32b" transparent opacity={0.9} depthWrite={false} />
      </mesh>
      <mesh position={[end.x, 0.42, end.z]}>
        <coneGeometry args={[0.11, 0.3, 12]} />
        <meshBasicMaterial color="#ffc84a" />
      </mesh>
      <mesh position={[end.x, 0.62, end.z]}>
        <sphereGeometry args={[0.075, 12, 12]} />
        <meshBasicMaterial color="#ffd977" />
      </mesh>
    </group>
  );
}

export function Viewport() {
  const select = useShopStore((s) => s.select);
  const route = useShopStore((s) => s.route);
  const focusRequest = useShopStore((s) => s.focusRequest);
  const focusZone = focusRequest ? ZONE_BY_ID.get(focusRequest.zoneId) : undefined;
  const focusShelf = focusRequest
    ? getShelf(focusRequest.zoneId, focusRequest.shelfId)
    : undefined;

  return (
    <div className="absolute inset-0">
      <Canvas
        shadows
        dpr={[1, 1.75]}
        camera={{ position: [9.2, 7.4, 11.6], fov: 42, near: 0.1, far: 120 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        onPointerMissed={() => select(null)}
      >
        <color attach="background" args={["#0c2822"]} />
        <fog attach="fog" args={["#0c2822", 24, 54]} />

        <ambientLight intensity={0.55} color="#fff2dd" />
        <directionalLight
          position={[7, 9, 9]}
          intensity={1.15}
          color="#ffeccc"
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-left={-11}
          shadow-camera-right={11}
          shadow-camera-top={11}
          shadow-camera-bottom={-11}
          shadow-camera-far={32}
          shadow-bias={-0.0004}
        />
        <pointLight position={[0, 3.1, 0.4]} intensity={0.5} distance={13} color="#ffe9c4" />
        <pointLight position={[3.7, 1.3, 3.1]} intensity={0.45} distance={3.6} color="#9fd8ff" />

        {/* clicking any room surface clears the selection */}
        <group onClick={() => select(null)}>
          <ShopRoom />
        </group>

        {SHOP_ZONES.map((zone) => {
          const Builder = BUILDERS[zone.id];
          if (!Builder) return null;
          return (
            <InteractiveZone key={zone.id} zone={zone} rotY={ROT_Y[zone.id] ?? 0}>
              <Builder />
            </InteractiveZone>
          );
        })}

        {focusZone && (
          <Beacon
            x={focusZone.position.x}
            y={focusShelf?.y ?? focusZone.position.y}
            z={focusZone.position.z}
          />
        )}

        {route && <RouteOverlay key={`${route.from}-${route.to}-${route.nonce}`} from={route.from} to={route.to} />}

        <CameraRig />
      </Canvas>
    </div>
  );
}

/* re-export for the HUD */
export { ZONE_BY_ID };
