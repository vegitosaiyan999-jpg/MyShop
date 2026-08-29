import { useMemo, useRef, type ReactNode } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { Html, useCursor } from "@react-three/drei";
import * as THREE from "three";
import type { ShopZone } from "../../types";
import { useShopStore } from "../../store/useShopStore";

const noRaycast = () => {};

interface Props {
  zone: ShopZone;
  /** rotate the physical fixture inside the (world-aligned) zone volume */
  rotY?: number;
  children: ReactNode;
}

/**
 * Pulsing highlight frame drawn on a searched-for shelf.
 * Rendered in the zone's local (rotated) rack space, so it sits exactly on
 * the real shelf geometry. Pure basic materials → always readable.
 */
function ShelfGlow({ y, w, d }: { y: number; w: number; d: number }) {
  const mat = useRef<THREE.MeshBasicMaterial>(null);
  useFrame(({ clock }) => {
    if (mat.current)
      mat.current.opacity =
        0.32 + 0.3 * (0.5 + 0.5 * Math.sin(clock.elapsedTime * 4.2));
  });
  const t = 0.04;
  const bar = "#ffcf5e";
  return (
    <group position={[0, y + 0.045, 0]}>
      <mesh position={[0, 0, d / 2]}>
        <boxGeometry args={[w, t * 1.4, t]} />
        <meshBasicMaterial color={bar} />
      </mesh>
      <mesh position={[0, 0, -d / 2]}>
        <boxGeometry args={[w, t * 1.4, t]} />
        <meshBasicMaterial color={bar} />
      </mesh>
      <mesh position={[-w / 2, 0, 0]}>
        <boxGeometry args={[t, t * 1.4, d]} />
        <meshBasicMaterial color={bar} />
      </mesh>
      <mesh position={[w / 2, 0, 0]}>
        <boxGeometry args={[t, t * 1.4, d]} />
        <meshBasicMaterial color={bar} />
      </mesh>
      <mesh position={[0, -0.01, 0]}>
        <boxGeometry args={[w - 0.06, 0.014, d - 0.06]} />
        <meshBasicMaterial
          ref={mat}
          color="#ffc84a"
          transparent
          opacity={0.5}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

export function InteractiveZone({ zone, rotY = 0, children }: Props) {
  const selected = useShopStore((s) => s.selectedId === zone.id);
  const hovered = useShopStore((s) => s.hoveredId === zone.id);
  const toggleSelect = useShopStore((s) => s.toggleSelect);
  const hover = useShopStore((s) => s.hover);
  const focusRequest = useShopStore((s) => s.focusRequest);
  useCursor(hovered);

  const { w, h, d } = zone.bounds;
  const baseY = zone.position.y - h / 2;
  const focusedShelf =
    focusRequest && focusRequest.zoneId === zone.id
      ? zone.shelves.find((s) => s.id === focusRequest.shelfId)
      : undefined;
  const oddRotation = Math.round(rotY / (Math.PI / 2)) % 2 !== 0;
  const glowW = (oddRotation ? d : w) - 0.14;
  const glowD = (oddRotation ? w : d) - 0.1;
  const r = Math.max(w, d) / 2 + 0.22;

  const edges = useMemo(
    () => new THREE.EdgesGeometry(new THREE.BoxGeometry(w * 1.03, h * 1.03, d * 1.03)),
    [w, h, d],
  );

  const faceMat = useRef<THREE.MeshBasicMaterial>(null);
  const edgeMat = useRef<THREE.LineBasicMaterial>(null);
  const ringMat = useRef<THREE.MeshBasicMaterial>(null);
  const sonarMat = useRef<THREE.MeshBasicMaterial>(null);
  const sonar = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const pulse = 0.5 + 0.5 * Math.sin(t * 3.4);
    if (faceMat.current)
      faceMat.current.opacity = selected ? 0.07 + 0.05 * pulse : hovered ? 0.05 : 0;
    if (edgeMat.current)
      edgeMat.current.opacity = selected ? 0.7 + 0.3 * pulse : hovered ? 0.5 : 0;
    if (ringMat.current)
      ringMat.current.opacity = selected ? 0.45 + 0.3 * pulse : hovered ? 0.3 : 0;
    if (sonar.current && sonarMat.current) {
      const k = (t % 1.5) / 1.5;
      sonar.current.scale.setScalar(1 + k * 0.55);
      sonarMat.current.opacity = 0.4 * (1 - k);
    }
  });

  return (
    <group
      position={[zone.position.x, baseY, zone.position.z]}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        toggleSelect(zone.id);
      }}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        hover(zone.id);
      }}
      onPointerOut={() => hover(null)}
    >
      <group rotation={[0, rotY, 0]}>{children}</group>

      {/* Phase 2 — exact shelf highlight for "Show Location" */}
      {focusedShelf && (
        <group rotation={[0, rotY, 0]}>
          <ShelfGlow y={focusedShelf.y - baseY} w={glowW} d={glowD} />
        </group>
      )}

      {(selected || hovered) && (
        <>
          <group position={[0, h / 2, 0]}>
            <mesh raycast={noRaycast}>
              <boxGeometry args={[w * 1.03, h * 1.03, d * 1.03]} />
              <meshBasicMaterial
                ref={faceMat}
                color={zone.accent}
                transparent
                opacity={0}
                depthWrite={false}
              />
            </mesh>
            <lineSegments geometry={edges} raycast={noRaycast}>
              <lineBasicMaterial
                ref={edgeMat}
                color={selected ? "#f5b32b" : zone.accent}
                transparent
                opacity={0}
              />
            </lineSegments>
          </group>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} raycast={noRaycast}>
            <ringGeometry args={[r * 0.82, r, 48]} />
            <meshBasicMaterial
              ref={ringMat}
              color={zone.accent}
              transparent
              opacity={0}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        </>
      )}

      {selected && (
        <>
          <mesh
            ref={sonar}
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, 0.015, 0]}
            raycast={noRaycast}
          >
            <ringGeometry args={[r * 0.9, r * 0.98, 48]} />
            <meshBasicMaterial
              ref={sonarMat}
              color="#f5b32b"
              transparent
              opacity={0}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
          <Html
            position={[0, h + 0.5, 0]}
            distanceFactor={9}
            zIndexRange={[30, 10]}
            style={{ pointerEvents: "none" }}
          >
            <div className="zone-label">
              <div className="zone-label-inner">
                <span style={{ color: "#ffc84a", fontSize: 16, fontWeight: 700, lineHeight: 1.2 }}>
                  {zone.nameGu}
                </span>
                <span style={{ color: "#a8cdbf", fontSize: 11, letterSpacing: "0.05em" }}>
                  {zone.name}
                </span>
              </div>
            </div>
          </Html>
        </>
      )}
    </group>
  );
}
