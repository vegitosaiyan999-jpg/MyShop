import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { CeilingFan, TubeLight } from "./fixtures";

const UPPER = "#e6ddc2";
const DADO = "#2b5f50";
const MARIGOLD = "#f5b32b";

/** Two-tone painted shop wall (cream over a deep-green dado + marigold trim). */
function PaintedWall({ w, h = 3.4, dadoH = 1.25 }: { w: number; h?: number; dadoH?: number }) {
  return (
    <group>
      <mesh position={[0, dadoH + (h - dadoH) / 2, 0]} receiveShadow>
        <planeGeometry args={[w, h - dadoH]} />
        <meshStandardMaterial color={UPPER} roughness={0.95} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, dadoH / 2, 0]} receiveShadow>
        <planeGeometry args={[w, dadoH]} />
        <meshStandardMaterial color={DADO} roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, dadoH, 0.006]}>
        <planeGeometry args={[w, 0.05]} />
        <meshStandardMaterial color={MARIGOLD} roughness={0.7} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

export function ShopRoom() {
  const front = useRef<THREE.Group>(null);
  const back = useRef<THREE.Group>(null);
  const left = useRef<THREE.Group>(null);
  const right = useRef<THREE.Group>(null);
  const ceil = useRef<THREE.Group>(null);

  /* dollhouse cutaway: hide whichever shell piece sits between camera and interior */
  useFrame(({ camera }) => {
    const p = camera.position;
    if (front.current) front.current.visible = p.z < 4.3;
    if (back.current) back.current.visible = p.z > -4.3;
    if (left.current) left.current.visible = p.x > -5.3;
    if (right.current) right.current.visible = p.x < 5.3;
    if (ceil.current) ceil.current.visible = p.y < 3.72;
  });

  return (
    <group>
      {/* surroundings */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.12, 0]} receiveShadow>
        <planeGeometry args={[80, 80]} />
        <meshStandardMaterial color="#0a1f1a" roughness={1} />
      </mesh>
      <mesh position={[0, -0.06, 6]} receiveShadow>
        <boxGeometry args={[14, 0.12, 5]} />
        <meshStandardMaterial color="#12382f" roughness={0.95} />
      </mesh>

      {/* shop floor */}
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <boxGeometry args={[10, 0.1, 8]} />
        <meshStandardMaterial color="#b3a992" roughness={0.92} />
      </mesh>
      {/* entrance mat */}
      <mesh position={[1.3, 0.012, 3.3]}>
        <boxGeometry args={[1.5, 0.02, 0.85]} />
        <meshStandardMaterial color="#a33b2a" roughness={1} />
      </mesh>

      {/* ---------------- back wall ---------------- */}
      <group ref={back} position={[0, 0, -4]}>
        <PaintedWall w={10} />
        {/* painted brand panels above the rack */}
        <group position={[-3.3, 2.95, 0.03]}>
          <mesh>
            <planeGeometry args={[1.7, 0.72]} />
            <meshStandardMaterial color="#2e8c7a" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0, 0.005]}>
            <planeGeometry args={[1.46, 0.5]} />
            <meshStandardMaterial color="#e8e0c6" roughness={0.9} />
          </mesh>
        </group>
        <group position={[0.55, 2.95, 0.03]}>
          <mesh>
            <planeGeometry args={[1.3, 0.72]} />
            <meshStandardMaterial color="#c34322" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0, 0.005]}>
            <planeGeometry args={[1.08, 0.5]} />
            <meshStandardMaterial color="#f5b32b" roughness={0.9} />
          </mesh>
        </group>
        {/* wall clock */}
        <group position={[-0.9, 3.02, 0.05]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.23, 0.23, 0.035, 24]} />
            <meshStandardMaterial color="#31413a" roughness={0.5} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.02]}>
            <cylinderGeometry args={[0.19, 0.19, 0.02, 24]} />
            <meshStandardMaterial color="#f1e8d2" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.07, 0.045]}>
            <boxGeometry args={[0.02, 0.14, 0.01]} />
            <meshStandardMaterial color="#31413a" />
          </mesh>
          <mesh position={[0.05, 0.02, 0.045]} rotation={[0, 0, -0.9]}>
            <boxGeometry args={[0.02, 0.12, 0.01]} />
            <meshStandardMaterial color="#c34322" />
          </mesh>
        </group>
      </group>

      {/* ---------------- left wall ---------------- */}
      <group ref={left} position={[-5, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <PaintedWall w={8} />
        {/* framed poster (local x = -world z) */}
        <group position={[-2.6, 2.6, 0.03]}>
          <mesh>
            <planeGeometry args={[0.72, 0.95]} />
            <meshStandardMaterial color="#5d3c22" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0, 0.005]}>
            <planeGeometry args={[0.6, 0.83]} />
            <meshStandardMaterial color="#e8e0c6" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.14, 0.01]}>
            <circleGeometry args={[0.17, 24]} />
            <meshStandardMaterial color="#e4572e" roughness={0.9} />
          </mesh>
          <mesh position={[0, -0.2, 0.01]}>
            <planeGeometry args={[0.42, 0.22]} />
            <meshStandardMaterial color="#2e8c7a" roughness={0.9} />
          </mesh>
        </group>
      </group>

      {/* ---------------- right wall ---------------- */}
      <group ref={right} position={[5, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <PaintedWall w={8} />
        {/* rate-list board (local x = world z) */}
        <group position={[-2.9, 2.55, 0.03]}>
          <mesh>
            <planeGeometry args={[0.9, 0.7]} />
            <meshStandardMaterial color="#e8e0c6" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.27, 0.005]}>
            <planeGeometry args={[0.9, 0.16]} />
            <meshStandardMaterial color="#c34322" roughness={0.9} />
          </mesh>
          {[-0.05, -0.18, 0.1].map((y, i) => (
            <mesh key={i} position={[0, y - 0.05, 0.005]}>
              <planeGeometry args={[0.7, 0.028]} />
              <meshStandardMaterial color="#7d8781" roughness={0.9} />
            </mesh>
          ))}
        </group>
      </group>

      {/* ---------------- front wall (entrance) ---------------- */}
      <group ref={front} position={[0, 0, 4]}>
        <group position={[-2.3, 0, 0]} rotation={[0, Math.PI, 0]}>
          <PaintedWall w={5.4} />
        </group>
        <group position={[3.6, 0, 0]} rotation={[0, Math.PI, 0]}>
          <PaintedWall w={2.8} />
        </group>
        {/* header above the door */}
        <group position={[1.3, 0, 0]} rotation={[0, Math.PI, 0]}>
          <mesh position={[0, 3.0, 0]}>
            <planeGeometry args={[1.8, 0.8]} />
            <meshStandardMaterial color={UPPER} roughness={0.95} side={THREE.DoubleSide} />
          </mesh>
        </group>
        {/* door frame */}
        <mesh castShadow position={[0.4, 1.3, 0]}>
          <boxGeometry args={[0.1, 2.6, 0.14]} />
          <meshStandardMaterial color={MARIGOLD} roughness={0.6} />
        </mesh>
        <mesh castShadow position={[2.2, 1.3, 0]}>
          <boxGeometry args={[0.1, 2.6, 0.14]} />
          <meshStandardMaterial color={MARIGOLD} roughness={0.6} />
        </mesh>
        <mesh position={[1.3, 2.66, 0]}>
          <boxGeometry args={[1.94, 0.12, 0.14]} />
          <meshStandardMaterial color={MARIGOLD} roughness={0.6} />
        </mesh>
        {/* rolled shutter */}
        <mesh position={[1.3, 3.04, 0.1]}>
          <boxGeometry args={[1.8, 0.6, 0.07]} />
          <meshStandardMaterial color="#98a29c" roughness={0.4} metalness={0.45} />
        </mesh>
        {[2.86, 3.04, 3.22].map((y) => (
          <mesh key={y} position={[1.3, y, 0.1]}>
            <boxGeometry args={[1.82, 0.022, 0.075]} />
            <meshStandardMaterial color="#7d8781" roughness={0.4} metalness={0.45} />
          </mesh>
        ))}
        {/* parapet + signboard */}
        <mesh castShadow position={[0, 3.58, 0.02]}>
          <boxGeometry args={[10.3, 0.55, 0.2]} />
          <meshStandardMaterial color="#134239" roughness={0.85} />
        </mesh>
        <group position={[-0.6, 3.62, 0.16]}>
          <mesh castShadow>
            <boxGeometry args={[3.1, 0.68, 0.06]} />
            <meshStandardMaterial color="#c34322" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0, -0.045]}>
            <boxGeometry args={[2.94, 0.54, 0.05]} />
            <meshStandardMaterial color={MARIGOLD} roughness={0.55} />
          </mesh>
          {[-1.05, -0.525, 0, 0.525, 1.05].map((x) => (
            <mesh key={x} position={[x, 0, -0.075]} rotation={[0, 0, Math.PI / 4]}>
              <boxGeometry args={[0.15, 0.15, 0.02]} />
              <meshStandardMaterial color="#c34322" roughness={0.6} />
            </mesh>
          ))}
        </group>
        {/* striped awning over the door */}
        <group position={[1.3, 2.8, 0.62]} rotation={[0.24, 0, 0]}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <mesh key={i} castShadow position={[(i - 2.5) * 0.375, 0, 0]}>
              <boxGeometry args={[0.372, 0.05, 1.0]} />
              <meshStandardMaterial color={i % 2 === 0 ? MARIGOLD : "#c34322"} roughness={0.7} />
            </mesh>
          ))}
        </group>
        {/* entrance step */}
        <mesh position={[1.3, -0.02, 0.55]} receiveShadow>
          <boxGeometry args={[2.0, 0.12, 1.1]} />
          <meshStandardMaterial color="#8f9a94" roughness={0.9} />
        </mesh>
      </group>

      {/* ---------------- ceiling ---------------- */}
      <group ref={ceil}>
        <mesh position={[0, 3.46, 0]}>
          <boxGeometry args={[10.4, 0.12, 8.4]} />
          <meshStandardMaterial color="#d8cfb2" roughness={0.95} />
        </mesh>
        {[-1.2, 1.6].map((z) => (
          <mesh key={z} position={[0, 3.36, z]}>
            <boxGeometry args={[10, 0.1, 0.14]} />
            <meshStandardMaterial color="#c2b795" roughness={0.9} />
          </mesh>
        ))}
        <TubeLight position={[0, 3.24, -1.2]} />
        <TubeLight position={[0, 3.24, 1.6]} />
        <CeilingFan position={[0.5, 3.4, 0.3]} />
      </group>
    </group>
  );
}
