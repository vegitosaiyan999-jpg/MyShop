import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mulberry32, hashSeed, range, pick } from "../../utils/random";

/* ------------------------------------------------------------------ */
/*  colour palettes for placeholder inventory blocks                   */
/* ------------------------------------------------------------------ */
const CHIPS = ["#e8a33d", "#d95436", "#4a9fd8", "#f1e8d2", "#2e8c7a", "#b54334"];
const GROCERY = ["#d9a520", "#b98d55", "#e8e0c6", "#4a9fd8", "#c34322", "#8a9a5b"];
const BISCUIT = ["#d9a520", "#c9803a", "#e8e0c6", "#a3542e"];
const CHOC = ["#6b4226", "#8a5a3b", "#f5b32b", "#c34322", "#3d2b1f"];
const CANDY = ["#e4572e", "#f5b32b", "#2e8c7a", "#c94f7c", "#4a9fd8", "#7c9a62"];
const NAMKEEN = ["#e8a33d", "#d9772f", "#c98f3d", "#b5722f", "#e0b25a"];

const WOOD = "#7a4f2e";
const WOOD_DARK = "#5d3c22";
const METAL = "#5b6a62";

/* ------------------------------------------------------------------ */
/*  small reusable bits                                                */
/* ------------------------------------------------------------------ */

interface ProductRowProps {
  length: number;
  depth: number;
  y: number;
  maxHeight?: number;
  palette: string[];
  seed: number;
  fill?: number;
  zOffset?: number;
}

/** A shelf's worth of randomised packet/carton blocks. */
export function ProductRow({
  length,
  depth,
  y,
  maxHeight = 0.3,
  palette,
  seed,
  fill = 0.92,
  zOffset = 0,
}: ProductRowProps) {
  const items = useMemo(() => {
    const rnd = mulberry32(seed);
    const arr: { x: number; w: number; h: number; d: number; c: string; ry: number }[] = [];
    let x = -length / 2 + 0.04;
    while (x < length / 2 - 0.08) {
      const w = range(rnd, 0.13, Math.min(0.4, length / 5));
      const h = range(rnd, maxHeight * 0.55, maxHeight);
      const d = depth * range(rnd, 0.55, 0.92);
      if (rnd() < fill)
        arr.push({ x: x + w / 2, w, h, d, c: pick(rnd, palette), ry: range(rnd, -0.05, 0.05) });
      x += w + range(rnd, 0.008, 0.05);
    }
    return arr;
  }, [length, depth, maxHeight, palette, seed, fill]);

  return (
    <group position={[0, y, zOffset]}>
      {items.map((it, i) => (
        <mesh key={i} position={[it.x, it.h / 2, 0]} rotation={[0, it.ry, 0]}>
          <boxGeometry args={[it.w, it.h, it.d]} />
          <meshStandardMaterial color={it.c} roughness={0.88} />
        </mesh>
      ))}
    </group>
  );
}

function CartonRow({ length, y, seed }: { length: number; y: number; seed: number }) {
  const items = useMemo(() => {
    const rnd = mulberry32(seed);
    const arr: { x: number; w: number; h: number; c: string }[] = [];
    let x = -length / 2 + 0.06;
    while (x < length / 2 - 0.5) {
      const w = range(rnd, 0.42, 0.62);
      arr.push({ x: x + w / 2, w, h: range(rnd, 0.36, 0.5), c: pick(rnd, ["#b98d55", "#a87c46", "#c9a36b"]) });
      x += w + range(rnd, 0.02, 0.1);
    }
    return arr;
  }, [length, seed]);
  return (
    <group position={[0, y, 0]}>
      {items.map((it, i) => (
        <group key={i} position={[it.x, 0, 0]}>
          <mesh castShadow position={[0, it.h / 2, 0]}>
            <boxGeometry args={[it.w, it.h, 0.5]} />
            <meshStandardMaterial color={it.c} roughness={0.95} />
          </mesh>
          <mesh position={[0, it.h + 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.07, 0.5]} />
            <meshStandardMaterial color="#e0cfa4" roughness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function TinRow({ length, y, seed }: { length: number; y: number; seed: number }) {
  const items = useMemo(() => {
    const rnd = mulberry32(seed);
    const arr: { x: number; c: string }[] = [];
    let x = -length / 2 + 0.1;
    while (x < length / 2 - 0.1) {
      arr.push({ x, c: pick(rnd, ["#d9a520", "#4a9fd8", "#c34322", "#2e8c7a"]) });
      x += range(rnd, 0.19, 0.24);
    }
    return arr;
  }, [length, seed]);
  return (
    <group position={[0, y, 0]}>
      {items.map((it, i) => (
        <mesh key={i} position={[it.x, 0.13, 0]}>
          <cylinderGeometry args={[0.085, 0.085, 0.26, 10]} />
          <meshStandardMaterial color={it.c} roughness={0.45} metalness={0.35} />
        </mesh>
      ))}
    </group>
  );
}

function CandyJar({ position, color }: { position: [number, number, number]; color: string }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.13, 0]}>
        <cylinderGeometry args={[0.082, 0.082, 0.19, 10]} />
        <meshStandardMaterial color={color} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.13, 0]}>
        <cylinderGeometry args={[0.1, 0.1, 0.26, 12]} />
        <meshStandardMaterial color="#e9f4ef" roughness={0.12} transparent opacity={0.3} />
      </mesh>
      <mesh position={[0, 0.275, 0]}>
        <cylinderGeometry args={[0.105, 0.105, 0.03, 12]} />
        <meshStandardMaterial color="#c34322" roughness={0.5} />
      </mesh>
    </group>
  );
}

function Crate({
  position,
  rotation = [0, 0, 0],
  seed,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  seed: number;
}) {
  const tips = useMemo(() => {
    const rnd = mulberry32(seed);
    return Array.from({ length: 4 }, (_, i) => ({
      x: range(rnd, -0.12, 0.12),
      z: range(rnd, -0.08, 0.08),
      r: range(rnd, 0.045, 0.07),
      c: pick(rnd, ["#d95436", "#e8a33d", "#7c9a62", "#e8e0c6"]),
      k: i,
    }));
  }, [seed]);
  return (
    <group position={position} rotation={rotation}>
      <mesh castShadow position={[0, 0.14, 0]}>
        <boxGeometry args={[0.46, 0.28, 0.32]} />
        <meshStandardMaterial color="#a97b46" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.27, 0]}>
        <boxGeometry args={[0.4, 0.03, 0.26]} />
        <meshStandardMaterial color="#4a331f" roughness={0.9} />
      </mesh>
      {tips.map((t) => (
        <mesh key={t.k} position={[t.x, 0.3, t.z]}>
          <sphereGeometry args={[t.r, 8, 8]} />
          <meshStandardMaterial color={t.c} roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
}

function Sack({
  position,
  rotation = [0, 0, 0],
  s = 1,
  color = "#c9a36b",
  open = false,
  content = "#e8dcb4",
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  s?: number;
  color?: string;
  open?: boolean;
  content?: string;
}) {
  return (
    <group position={position} rotation={rotation} scale={s}>
      <mesh castShadow position={[0, 0.26, 0]} scale={[1, 0.74, 0.8]}>
        <sphereGeometry args={[0.34, 12, 10]} />
        <meshStandardMaterial color={color} roughness={1} />
      </mesh>
      <mesh position={[0.05, 0.52, 0]}>
        <sphereGeometry args={[0.07, 8, 8]} />
        <meshStandardMaterial color="#a8854f" roughness={1} />
      </mesh>
      {open && (
        <mesh position={[-0.14, 0.46, 0.1]} rotation={[0.4, 0, -0.5]}>
          <cylinderGeometry args={[0.13, 0.1, 0.05, 10]} />
          <meshStandardMaterial color={content} roughness={1} />
        </mesh>
      )}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  rack frame (uprights + shelf boards + back slats)                  */
/* ------------------------------------------------------------------ */
function RackFrame({
  length,
  height,
  depth,
  shelves,
  frame = METAL,
  back = true,
}: {
  length: number;
  height: number;
  depth: number;
  shelves: number;
  frame?: string;
  back?: boolean;
}) {
  const shelfYs = useMemo(
    () => Array.from({ length: shelves }, (_, i) => 0.1 + ((i + 1) / (shelves + 0.35)) * (height - 0.3)),
    [shelves, height],
  );
  const px = length / 2 - 0.03;
  const pz = depth / 2 - 0.03;
  return (
    <group>
      {[
        [-px, -pz],
        [px, -pz],
        [-px, pz],
        [px, pz],
      ].map(([x, z], i) => (
        <mesh key={i} castShadow position={[x, height / 2, z]}>
          <boxGeometry args={[0.055, height, 0.055]} />
          <meshStandardMaterial color={frame} roughness={0.6} metalness={0.25} />
        </mesh>
      ))}
      {back && (
        <mesh position={[0, height / 2, -depth / 2 + 0.012]}>
          <boxGeometry args={[length - 0.04, height - 0.06, 0.024]} />
          <meshStandardMaterial color="#68766d" roughness={0.85} />
        </mesh>
      )}
      <mesh castShadow position={[0, 0.06, 0]}>
        <boxGeometry args={[length, 0.1, depth]} />
        <meshStandardMaterial color={frame} roughness={0.7} />
      </mesh>
      {shelfYs.map((y, i) => (
        <mesh key={i} receiveShadow position={[0, y, 0]}>
          <boxGeometry args={[length - 0.05, 0.035, depth - 0.04]} />
          <meshStandardMaterial color="#8b9a90" roughness={0.75} />
        </mesh>
      ))}
    </group>
  );
}

const shelfYsOf = (shelves: number, height: number) =>
  Array.from({ length: shelves }, (_, i) => 0.1 + ((i + 1) / (shelves + 0.35)) * (height - 0.3));

/* ------------------------------------------------------------------ */
/*  zone builders                                                      */
/* ------------------------------------------------------------------ */

/** Front Glass Cabinet — glass display counter by the entrance. */
export function GlassCabinet() {
  const s = hashSeed("glass-cabinet");
  return (
    <group>
      <mesh castShadow position={[0, 0.36, 0]}>
        <boxGeometry args={[3.1, 0.72, 0.85]} />
        <meshStandardMaterial color={WOOD} roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.36, 0.43]}>
        <boxGeometry args={[2.9, 0.5, 0.02]} />
        <meshStandardMaterial color="#f5b32b" roughness={0.6} />
      </mesh>
      <mesh castShadow position={[0, 0.745, 0]}>
        <boxGeometry args={[3.2, 0.05, 0.95]} />
        <meshStandardMaterial color="#e8e0c6" roughness={0.5} />
      </mesh>
      {/* glass case */}
      {[
        { p: [0, 0.98, 0.41] as const, a: [3.06, 0.44, 0.02] as const },
        { p: [0, 0.98, -0.41] as const, a: [3.06, 0.44, 0.02] as const },
        { p: [-1.52, 0.98, 0] as const, a: [0.02, 0.44, 0.84] as const },
        { p: [1.52, 0.98, 0] as const, a: [0.02, 0.44, 0.84] as const },
        { p: [0, 1.21, 0] as const, a: [3.1, 0.02, 0.86] as const },
      ].map((g, i) => (
        <mesh key={i} position={[g.p[0], g.p[1], g.p[2]]}>
          <boxGeometry args={[g.a[0], g.a[1], g.a[2]]} />
          <meshStandardMaterial color="#bfe8dd" roughness={0.1} transparent opacity={0.17} />
        </mesh>
      ))}
      <mesh position={[0, 0.95, 0]}>
        <boxGeometry args={[3.0, 0.02, 0.78]} />
        <meshStandardMaterial color="#c9a36b" roughness={0.7} />
      </mesh>
      <ProductRow length={2.8} depth={0.62} y={0.965} maxHeight={0.2} palette={CHIPS} seed={s} />
      <ProductRow length={2.8} depth={0.6} y={0.77} maxHeight={0.16} palette={CHOC} seed={s + 7} fill={0.7} />
      {/* jars on the very top */}
      {[-1.2, -0.8, 0.9, 1.3].map((x, i) => (
        <CandyJar key={i} position={[x, 1.22, 0.1]} color={CANDY[(i + 1) % CANDY.length]} />
      ))}
    </group>
  );
}

/** Counter Area — shopkeeper's counter with gullo, scale, ledger. */
export function Counter() {
  return (
    <group>
      <mesh castShadow position={[0, 0.44, 0]}>
        <boxGeometry args={[2.3, 0.88, 1.0]} />
        <meshStandardMaterial color={WOOD_DARK} roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.44, 0.51]}>
        <boxGeometry args={[2.1, 0.62, 0.02]} />
        <meshStandardMaterial color="#8a5a33" roughness={0.85} />
      </mesh>
      <mesh castShadow position={[0, 0.91, 0]}>
        <boxGeometry args={[2.42, 0.06, 1.12]} />
        <meshStandardMaterial color="#c9a36b" roughness={0.45} />
      </mesh>
      {/* cash box (gullo) */}
      <mesh castShadow position={[-0.75, 1.02, 0.15]}>
        <boxGeometry args={[0.42, 0.16, 0.3]} />
        <meshStandardMaterial color="#c34322" roughness={0.4} metalness={0.3} />
      </mesh>
      {/* weighing scale */}
      <group position={[0.35, 0.94, 0.05]}>
        <mesh castShadow position={[0, 0.09, 0]}>
          <boxGeometry args={[0.34, 0.18, 0.26]} />
          <meshStandardMaterial color="#31413a" roughness={0.35} metalness={0.5} />
        </mesh>
        <mesh position={[0, 0.2, 0]}>
          <cylinderGeometry args={[0.16, 0.16, 0.02, 16]} />
          <meshStandardMaterial color="#d8dee2" roughness={0.25} metalness={0.6} />
        </mesh>
        <mesh position={[0, 0.16, 0.1]}>
          <boxGeometry args={[0.16, 0.08, 0.02]} />
          <meshStandardMaterial color="#e8f0ea" emissive="#9fd8c8" emissiveIntensity={0.4} />
        </mesh>
      </group>
      {/* ledgers */}
      <mesh position={[-0.25, 0.955, -0.25]} rotation={[0, 0.2, 0]}>
        <boxGeometry args={[0.3, 0.035, 0.22]} />
        <meshStandardMaterial color="#7c9a62" roughness={0.9} />
      </mesh>
      <mesh position={[-0.23, 0.99, -0.24]} rotation={[0, -0.12, 0]}>
        <boxGeometry args={[0.28, 0.03, 0.2]} />
        <meshStandardMaterial color="#e8e0c6" roughness={0.9} />
      </mesh>
      {/* stool behind the counter */}
      <group position={[-0.55, 0, -0.85]}>
        <mesh castShadow position={[0, 0.42, 0]}>
          <cylinderGeometry args={[0.2, 0.17, 0.06, 12]} />
          <meshStandardMaterial color="#a3542e" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.2, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 0.4, 8]} />
          <meshStandardMaterial color={METAL} roughness={0.5} metalness={0.4} />
        </mesh>
        <mesh position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.16, 0.18, 0.04, 12]} />
          <meshStandardMaterial color={METAL} roughness={0.5} metalness={0.4} />
        </mesh>
      </group>
    </group>
  );
}

/** Cold Drink Fridge — front faces +Z in local space. */
export function Fridge() {
  const glow = useRef<THREE.MeshStandardMaterial>(null);
  useFrame((st) => {
    if (glow.current)
      glow.current.emissiveIntensity = 1.5 + Math.sin(st.clock.elapsedTime * 2.4) * 0.25;
  });
  const bottles = useMemo(() => {
    const rnd = mulberry32(hashSeed("fridge"));
    return Array.from({ length: 8 }, (_, i) => ({
      x: -0.32 + (i % 4) * 0.21,
      y: i < 4 ? 0.55 : 1.15,
      c: pick(rnd, ["#c34322", "#2e8c7a", "#e8a33d", "#4a9fd8"]),
      k: i,
    }));
  }, []);
  return (
    <group>
      <mesh castShadow position={[0, 0.95, 0]}>
        <boxGeometry args={[1.0, 1.9, 0.8]} />
        <meshStandardMaterial color="#dfe5e8" roughness={0.35} metalness={0.25} />
      </mesh>
      <mesh position={[0, 0.95, 0.41]}>
        <boxGeometry args={[0.88, 1.74, 0.02]} />
        <meshStandardMaterial color="#22333b" roughness={0.4} />
      </mesh>
      {/* glass door */}
      <mesh position={[0.02, 0.95, 0.425]}>
        <boxGeometry args={[0.8, 1.6, 0.02]} />
        <meshStandardMaterial color="#bfe0ef" roughness={0.08} transparent opacity={0.3} />
      </mesh>
      <mesh position={[0.44, 0.95, 0.44]}>
        <boxGeometry args={[0.04, 0.9, 0.05]} />
        <meshStandardMaterial color="#31413a" roughness={0.4} metalness={0.4} />
      </mesh>
      {bottles.map((b) => (
        <mesh key={b.k} position={[b.x, b.y, 0.15]}>
          <cylinderGeometry args={[0.055, 0.055, 0.28, 8]} />
          <meshStandardMaterial color={b.c} roughness={0.3} />
        </mesh>
      ))}
      {/* top light box */}
      <mesh castShadow position={[0, 2.06, 0.3]}>
        <boxGeometry args={[0.94, 0.3, 0.14]} />
        <meshStandardMaterial
          ref={glow}
          color="#ffe9b0"
          emissive="#ffc84a"
          emissiveIntensity={1.5}
          roughness={0.4}
        />
      </mesh>
      <mesh position={[0, 0.05, 0]}>
        <boxGeometry args={[1.02, 0.1, 0.82]} />
        <meshStandardMaterial color="#31413a" roughness={0.6} />
      </mesh>
    </group>
  );
}

/** Wall unit with candy jars (front faces +Z local). */
export function CandyUnit() {
  const s = hashSeed("candy-unit");
  const ys = shelfYsOf(4, 2.2);
  return (
    <group>
      <mesh position={[0, 1.1, -0.22]}>
        <boxGeometry args={[1.9, 2.2, 0.06]} />
        <meshStandardMaterial color="#7e3b24" roughness={0.85} />
      </mesh>
      <mesh position={[0, 2.28, 0]}>
        <boxGeometry args={[1.94, 0.16, 0.5]} />
        <meshStandardMaterial color="#c34322" roughness={0.6} />
      </mesh>
      {ys.map((y, i) => (
        <group key={i}>
          <mesh receiveShadow position={[0, y, 0]}>
            <boxGeometry args={[1.86, 0.035, 0.46]} />
            <meshStandardMaterial color="#c9a36b" roughness={0.7} />
          </mesh>
          {[-0.72, -0.44, -0.16, 0.12, 0.4, 0.68].map((x, j) =>
            (i + j) % 3 === 0 ? (
              <mesh key={j} position={[x, y + 0.14, 0.02]}>
                <boxGeometry args={[0.2, 0.24, 0.3]} />
                <meshStandardMaterial color={pick(mulberry32(s + i * 13 + j), CANDY)} roughness={0.8} />
              </mesh>
            ) : (
              <CandyJar key={j} position={[x, y + 0.02, 0.02]} color={CANDY[(i + j) % CANDY.length]} />
            ),
          )}
        </group>
      ))}
    </group>
  );
}

/** Chocolate wall unit (front +Z local). */
export function ChocolateUnit() {
  const s = hashSeed("chocolate-unit");
  const ys = shelfYsOf(4, 2.2);
  return (
    <group>
      <mesh position={[0, 1.1, -0.22]}>
        <boxGeometry args={[1.9, 2.2, 0.06]} />
        <meshStandardMaterial color="#4a3020" roughness={0.85} />
      </mesh>
      <mesh position={[0, 2.28, 0]}>
        <boxGeometry args={[1.94, 0.16, 0.5]} />
        <meshStandardMaterial color="#6b4226" roughness={0.6} />
      </mesh>
      {ys.map((y, i) => (
        <group key={i}>
          <mesh receiveShadow position={[0, y, 0]}>
            <boxGeometry args={[1.86, 0.035, 0.46]} />
            <meshStandardMaterial color="#8a5a3b" roughness={0.7} />
          </mesh>
          <ProductRow
            length={1.72}
            depth={0.36}
            y={y + 0.02}
            maxHeight={0.22}
            palette={CHOC}
            seed={s + i * 31}
            zOffset={0.02}
          />
        </group>
      ))}
      {/* hanging strips on the front edge */}
      {[-0.6, 0, 0.6].map((x, i) => (
        <HangingStrip key={i} position={[x, 1.95, 0.2]} palette={CHOC} seed={s + 90 + i} short />
      ))}
    </group>
  );
}

function HangingStrip({
  position,
  palette,
  seed,
  short = false,
}: {
  position: [number, number, number];
  palette: string[];
  seed: number;
  short?: boolean;
}) {
  const n = short ? 4 : 6;
  const packets = useMemo(() => {
    const rnd = mulberry32(seed);
    return Array.from({ length: n }, (_, i) => ({
      y: -0.09 - i * (short ? 0.1 : 0.09),
      c: pick(rnd, palette),
      ry: range(rnd, -0.15, 0.15),
      k: i,
    }));
  }, [seed, n, palette, short]);
  return (
    <group position={position}>
      {packets.map((p) => (
        <mesh key={p.k} position={[0, p.y, 0]} rotation={[0, p.ry, 0]}>
          <boxGeometry args={[0.11, 0.085, 0.015]} />
          <meshStandardMaterial color={p.c} roughness={0.7} />
        </mesh>
      ))}
    </group>
  );
}

/** Namkeen / farsan rack with hanging packet strips (front +Z local). */
export function NamkeenRack() {
  const s = hashSeed("namkeen");
  const sway = useRef<THREE.Group>(null);
  useFrame((st) => {
    if (sway.current)
      sway.current.rotation.z = Math.sin(st.clock.elapsedTime * 0.9) * 0.022;
  });
  const barYs = [1.95, 1.45, 0.95];
  return (
    <group>
      <mesh position={[0, 1.15, -0.2]}>
        <boxGeometry args={[1.7, 2.3, 0.05]} />
        <meshStandardMaterial color="#8a6a3f" roughness={0.9} />
      </mesh>
      {[
        [-0.82],
        [0.82],
      ].map(([x], i) => (
        <mesh key={i} castShadow position={[x, 1.15, 0]}>
          <boxGeometry args={[0.05, 2.3, 0.05]} />
          <meshStandardMaterial color={WOOD_DARK} roughness={0.7} />
        </mesh>
      ))}
      <group ref={sway}>
        {barYs.map((y, bi) => (
          <group key={bi}>
            <mesh position={[0, y, 0.08]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.016, 0.016, 1.64, 8]} />
              <meshStandardMaterial color={METAL} roughness={0.4} metalness={0.5} />
            </mesh>
            {[-0.7, -0.47, -0.24, 0, 0.24, 0.47, 0.7].map((x, i) => (
              <HangingStrip key={i} position={[x, y, 0.08]} palette={NAMKEEN} seed={s + bi * 17 + i} />
            ))}
          </group>
        ))}
      </group>
      {/* bottom shelf with tins + packets */}
      <mesh receiveShadow position={[0, 0.4, 0.02]}>
        <boxGeometry args={[1.6, 0.04, 0.42]} />
        <meshStandardMaterial color="#c9a36b" roughness={0.8} />
      </mesh>
      <ProductRow length={1.5} depth={0.34} y={0.42} maxHeight={0.24} palette={NAMKEEN} seed={s + 3} zOffset={0.02} />
      <mesh receiveShadow position={[0, 0.1, 0.02]}>
        <boxGeometry args={[1.6, 0.04, 0.42]} />
        <meshStandardMaterial color="#c9a36b" roughness={0.8} />
      </mesh>
      <TinRow length={1.4} y={0.12} seed={s + 11} />
    </group>
  );
}

/** Right side rack — chips / noodles (front +Z local). */
export function SideRack() {
  const s = hashSeed("side-rack");
  const ys = shelfYsOf(4, 2.3);
  return (
    <group>
      <RackFrame length={2.6} height={2.3} depth={0.55} shelves={4} />
      {ys.map((y, i) => (
        <ProductRow
          key={i}
          length={2.44}
          depth={0.42}
          y={y + 0.02}
          maxHeight={0.3}
          palette={CHIPS}
          seed={s + i * 41}
        />
      ))}
      <ProductRow length={2.44} depth={0.42} y={0.11} maxHeight={0.26} palette={GROCERY} seed={s + 99} />
    </group>
  );
}

/** Biscuit section (front +Z local). */
export function BiscuitUnit() {
  const s = hashSeed("biscuit");
  const ys = shelfYsOf(3, 2.1);
  return (
    <group>
      <RackFrame length={1.9} height={2.1} depth={0.55} shelves={3} frame={WOOD_DARK} />
      {ys.map((y, i) => (
        <ProductRow
          key={i}
          length={1.74}
          depth={0.42}
          y={y + 0.02}
          maxHeight={0.24}
          palette={BISCUIT}
          seed={s + i * 23}
        />
      ))}
      <CartonRow length={1.7} y={0.11} seed={s + 5} />
    </group>
  );
}

/** Back Storage Rack — big wholesale rack (front +Z local). */
export function BackRack() {
  const s = hashSeed("back-rack");
  const ys = shelfYsOf(4, 2.5);
  return (
    <group>
      <RackFrame length={6.4} height={2.5} depth={0.8} shelves={4} frame="#4c5a52" />
      {/* bottom: bulk cartons */}
      <CartonRow length={6.1} y={0.11} seed={s + 1} />
      {/* shelf 2: grocery boxes */}
      <ProductRow length={6.15} depth={0.6} y={ys[0] + 0.02} maxHeight={0.32} palette={GROCERY} seed={s + 2} />
      {/* shelf 3: oil tins */}
      <TinRow length={6.0} y={ys[1] + 0.02} seed={s + 3} />
      {/* shelf 4 + top: mixed boxes */}
      <ProductRow length={6.15} depth={0.6} y={ys[2] + 0.02} maxHeight={0.3} palette={GROCERY} seed={s + 4} fill={0.85} />
      <ProductRow length={6.15} depth={0.58} y={ys[3] + 0.02} maxHeight={0.3} palette={CHIPS} seed={s + 5} fill={0.8} />
    </group>
  );
}

/** Loft above the back rack (front +Z local). */
export function Loft() {
  const s = hashSeed("loft");
  return (
    <group>
      <mesh castShadow position={[0, 0.05, 0]}>
        <boxGeometry args={[6.4, 0.1, 0.95]} />
        <meshStandardMaterial color="#8a6a45" roughness={0.9} />
      </mesh>
      {/* front lip */}
      <mesh position={[0, 0.16, 0.44]}>
        <boxGeometry args={[6.4, 0.14, 0.04]} />
        <meshStandardMaterial color="#6e5236" roughness={0.9} />
      </mesh>
      {[-2.7, -1.9, -0.8, 0.3, 1.2, 2.2].map((x, i) => (
        <Crate key={i} position={[x, 0.1, (i % 2 === 0 ? -0.12 : 0.1)]} rotation={[0, (i % 3) * 0.3 - 0.3, 0]} seed={s + i} />
      ))}
      {[-1.3, 1.8].map((x, i) => (
        <Sack key={i} position={[x, 0.1, -0.05]} s={0.7} color="#bfa06a" />
      ))}
    </group>
  );
}

/** Floor storage — jute sacks + crates, loose grains (front +Z local). */
export function FloorSacks() {
  return (
    <group>
      {/* low wooden platform */}
      <mesh receiveShadow position={[0, 0.03, 0]}>
        <boxGeometry args={[2.2, 0.06, 2.2]} />
        <meshStandardMaterial color="#6e5236" roughness={0.95} />
      </mesh>
      <Sack position={[-0.6, 0.06, -0.55]} s={1.05} color="#c9a36b" />
      <Sack position={[0.15, 0.06, -0.7]} rotation={[0, 0.7, 0]} color="#bfa06a" />
      <Sack position={[-0.75, 0.06, 0.35]} rotation={[0, -0.5, 0]} s={0.95} color="#d1b078" open content="#e8dcb4" />
      <Sack position={[0.05, 0.06, 0.45]} rotation={[0, 0.25, 0]} color="#c9a36b" open content="#f0e6c4" />
      <Sack position={[0.75, 0.06, -0.1]} rotation={[0, 1.2, 0]} s={1.0} color="#b5935c" />
      {/* stacked atta bags */}
      <group position={[0.75, 0.06, 0.75]} rotation={[0, -0.35, 0]}>
        <mesh castShadow position={[0, 0.3, 0]}>
          <boxGeometry args={[0.5, 0.6, 0.26]} />
          <meshStandardMaterial color="#e8e0c6" roughness={0.95} />
        </mesh>
        <mesh position={[0, 0.42, 0.131]}>
          <planeGeometry args={[0.42, 0.16]} />
          <meshStandardMaterial color="#c34322" roughness={0.9} />
        </mesh>
        <mesh castShadow position={[0.06, 0.88, -0.02]} rotation={[0, 0.15, 0]}>
          <boxGeometry args={[0.5, 0.56, 0.26]} />
          <meshStandardMaterial color="#ddd2b4" roughness={0.95} />
        </mesh>
        <mesh position={[0.06, 0.98, 0.112]} rotation={[0, 0.15, 0]}>
          <planeGeometry args={[0.42, 0.15]} />
          <meshStandardMaterial color="#2e8c7a" roughness={0.9} />
        </mesh>
      </group>
      <Crate position={[-0.55, 0.06, 0.95]} rotation={[0, 0.4, 0]} seed={41} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  ambient shop fixtures (non-interactive)                            */
/* ------------------------------------------------------------------ */

export function CeilingFan({ position }: { position: [number, number, number] }) {
  const blades = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (blades.current) blades.current.rotation.y -= dt * 2.4;
  });
  return (
    <group position={position}>
      <mesh position={[0, 0.1, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 0.32, 8]} />
        <meshStandardMaterial color="#31413a" roughness={0.5} metalness={0.4} />
      </mesh>
      <group ref={blades} position={[0, -0.08, 0]}>
        <mesh>
          <cylinderGeometry args={[0.07, 0.09, 0.08, 10]} />
          <meshStandardMaterial color="#7a4f2e" roughness={0.6} />
        </mesh>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} position={[0, 0, 0]} rotation={[0, (i * Math.PI) / 2, 0]}>
            <group position={[0.5, 0, 0]}>
              <mesh>
                <boxGeometry args={[0.92, 0.02, 0.17]} />
                <meshStandardMaterial color="#8a5a33" roughness={0.7} />
              </mesh>
            </group>
          </mesh>
        ))}
      </group>
    </group>
  );
}

export function TubeLight({ position }: { position: [number, number, number] }) {
  const mat = useRef<THREE.MeshStandardMaterial>(null);
  useFrame((st) => {
    if (mat.current) {
      const t = st.clock.elapsedTime;
      mat.current.emissiveIntensity =
        1.55 + Math.sin(t * 21) * 0.07 + (Math.sin(t * 1.3) > 0.986 ? -0.7 : 0);
    }
  });
  return (
    <group position={position}>
      {[-1, 1].map((x) => (
        <mesh key={x} position={[x, 0.09, 0]}>
          <cylinderGeometry args={[0.008, 0.008, 0.18, 6]} />
          <meshStandardMaterial color="#31413a" />
        </mesh>
      ))}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[2.6, 0.055, 0.13]} />
        <meshStandardMaterial
          ref={mat}
          color="#fff8e8"
          emissive="#ffedb8"
          emissiveIntensity={1.55}
          roughness={0.3}
        />
      </mesh>
    </group>
  );
}
