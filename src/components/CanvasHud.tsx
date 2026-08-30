import { useEffect, useState, type ReactNode } from "react";
import { SHOP_ZONES, ZONE_BY_ID } from "../data/zones";
import { proximity } from "../lib/route";
import { useShopStore } from "../store/useShopStore";
import { VIEW_PRESETS } from "./three/CameraRig";
import { ScannerModal } from "./ScannerModal";
import type { ViewPreset } from "../types";

function K({ children }: { children: ReactNode }) {
  return (
    <span className="px-1 py-0.5 rounded bg-pine-800 border border-pine-600 text-pine-100 text-[10px] font-semibold">
      {children}
    </span>
  );
}

const VIEW_ICONS: Record<ViewPreset, ReactNode> = {
  iso: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" />
      <path d="M12 12l8-4.5M12 12L4 7.5M12 12v9" />
    </svg>
  ),
  top: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <path d="M4 12h16M12 4v16" />
    </svg>
  ),
  door: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16" />
      <path d="M3 21h18" />
      <circle cx="15" cy="12" r="1" fill="currentColor" />
    </svg>
  ),
};

const PinGlyph = ({ className = "w-3.5 h-3.5" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11z" />
    <circle cx="12" cy="10" r="2.5" />
  </svg>
);

export function CanvasHud() {
  const hoveredId = useShopStore((s) => s.hoveredId);
  const selectedId = useShopStore((s) => s.selectedId);
  const view = useShopStore((s) => s.view);
  const setView = useShopStore((s) => s.setView);
  const hereId = useShopStore((s) => s.hereId);
  const clearHere = useShopStore((s) => s.clearHere);
  const route = useShopStore((s) => s.route);
  const clearRoute = useShopStore((s) => s.clearRoute);

  const [scannerOpen, setScannerOpen] = useState(false);
  const [coarse] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches,
  );
  const [intro, setIntro] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setIntro(false), 5200);
    return () => clearTimeout(t);
  }, []);

  const chipZone = hoveredId ?? selectedId ? ZONE_BY_ID.get(hoveredId ?? selectedId ?? "") : undefined;
  const hereZone = hereId ? ZONE_BY_ID.get(hereId) : undefined;
  const routeTo = route ? ZONE_BY_ID.get(route.to) : undefined;
  const prox = route && routeTo ? proximity(route.from, route.to) : null;

  return (
    <>
      {/* vignette */}
      <div
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          background:
            "radial-gradient(120% 95% at 50% 42%, transparent 55%, rgba(4,16,13,0.55) 100%)",
        }}
      />

      {/* top chip — hovered / selected zone (below the mobile search bar) */}
      <div className="absolute top-16 md:top-3 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
        {chipZone ? (
          <div
            key={chipZone.id}
            className="anim-pop flex items-center gap-2 rounded-full border border-pine-600 bg-pine-900/90 px-3.5 py-1.5 shadow-lg"
          >
            <span className="w-2 h-2 rounded-full" style={{ background: chipZone.accent }} />
            <span className="font-display font-bold text-sm text-cream-50">{chipZone.nameGu}</span>
            <span className="text-xs text-pine-300">{chipZone.name}</span>
          </div>
        ) : (
          <div className="flex items-center gap-2 rounded-full border border-pine-700 bg-pine-900/80 px-3.5 py-1.5">
            <PinGlyph className="w-3.5 h-3.5 text-marigold-400" />
            <span className="text-xs text-pine-200">ઝોન પર ટેપ કરો · Tap a rack to locate it</span>
          </div>
        )}
      </div>

      {/* active route summary */}
      {route && routeTo && (
        <div className="absolute top-[104px] md:top-14 left-1/2 -translate-x-1/2 z-20 w-max max-w-[94%]">
          <div className="anim-pop flex items-center gap-2.5 rounded-xl border border-leaf-500/50 bg-pine-900/95 px-3.5 py-2 shadow-xl">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="text-leaf-400 shrink-0" aria-hidden>
              <circle cx="6" cy="19" r="2" />
              <circle cx="18" cy="5" r="2" />
              <path d="M8 19h6a4 4 0 0 0 0-8H10a4 4 0 0 1 0-8h6" strokeDasharray="3 3" />
            </svg>
            <div className="min-w-0 leading-tight">
              <p className="text-[12.5px] font-bold text-cream-50 truncate">
                {hereZone?.nameGu ?? "…"} → {routeTo.nameGu}
              </p>
              <p className="text-[10.5px] text-pine-300 truncate">
                {prox === "same"
                  ? "You're already there · તમે ત્યાં જ છો"
                  : prox === "near"
                    ? "Nearby section · પાસેનો વિભાગ"
                    : "Across the shop · સામેની બાજુએ"}
              </p>
            </div>
            <button
              onClick={clearRoute}
              className="ml-1 shrink-0 rounded-md border border-pine-600 px-2 py-1 text-[10.5px] font-bold text-pine-200 hover:text-cream-50 hover:border-pine-400 transition-colors"
            >
              Hide · છુપાવો
            </button>
          </div>
        </div>
      )}

      {/* intro toast */}
      {intro && !route && (
        <div className="absolute top-[104px] md:top-14 left-1/2 -translate-x-1/2 z-20 pointer-events-none anim-fade-up w-max max-w-[92%]">
          <div className="rounded-lg border border-marigold-600/40 bg-pine-900/90 px-3.5 py-2 text-xs text-marigold-300 shadow-xl flex items-center gap-2">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0" aria-hidden>
              <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" />
            </svg>
            <span className="truncate">
              Phase 4 — scan a rack QR with “I&apos;m here” to get a walking route
            </span>
          </div>
        </div>
      )}

      {/* bottom-left stack — I'm here + current location + hints */}
      <div className="absolute bottom-[76px] md:bottom-4 left-3 z-20 flex flex-col items-start gap-2 max-w-[70%]">
        {hereZone && (
          <div className="anim-pop rounded-xl border border-leaf-500/50 bg-pine-900/95 px-3.5 py-2.5 shadow-xl">
            <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-leaf-400">
              <span className="w-1.5 h-1.5 rounded-full bg-leaf-400 live-dot" />
              You are here · તમે અહીં છો
            </p>
            <p className="mt-1 flex items-center gap-1.5 font-display font-bold text-[15px] text-cream-50 leading-tight">
              <PinGlyph className="w-4 h-4 text-leaf-400 shrink-0" />
              <span className="truncate">{hereZone.nameGu}</span>
            </p>
            <p className="pl-[22px] text-[10.5px] text-pine-300 leading-tight truncate">{hereZone.name}</p>
            <button
              onClick={clearHere}
              className="mt-2 w-full rounded-md border border-pine-600 px-2.5 py-1.5 text-[11px] font-bold text-pine-200 hover:text-chili-400 hover:border-chili-500/60 transition-colors"
            >
              ✕ Clear my location · સાફ કરો
            </button>
          </div>
        )}

        {!hereZone && (
          <button
            onClick={() => setScannerOpen(true)}
            className="flex items-center gap-2 rounded-xl bg-leaf-500 hover:bg-leaf-400 active:scale-[0.97] px-4 py-3 font-display font-bold text-cream-50 text-sm shadow-[0_4px_16px_rgba(46,140,122,0.45),0_3px_0_rgba(0,0,0,0.3)] transition-all"
          >
            <PinGlyph className="w-4 h-4" />
            <span className="leading-none">
              I&apos;M HERE
              <span className="block text-[10.5px] font-semibold opacity-90 mt-0.5">સ્કેન કરો · અહીં છું</span>
            </span>
          </button>
        )}

        {/* control hints (desktop) */}
        {!coarse && (
          <div className="pointer-events-none rounded-lg border border-pine-700 bg-pine-900/85 px-3 py-2 text-[11px] text-pine-300 space-y-1.5 hidden md:block">
            <p className="flex items-center gap-1.5">
              <K>drag</K> rotate · <K>scroll</K> zoom
            </p>
            <p className="flex items-center gap-1.5">
              <K>right-drag</K> pan · <K>click</K> a rack
            </p>
          </div>
        )}
      </div>

      {/* view preset controls */}
      <div className="absolute bottom-[76px] md:bottom-4 right-3 z-20 flex flex-col gap-1.5">
        {(["iso", "top", "door"] as ViewPreset[]).map((v) => (
          <button
            key={v}
            title={VIEW_PRESETS[v].label}
            aria-label={VIEW_PRESETS[v].label}
            onClick={() => setView(v)}
            className={`w-10 h-10 grid place-items-center rounded-lg border transition-all duration-150 ${
              view === v
                ? "bg-marigold-500 text-pine-950 border-marigold-400 shadow-[0_4px_14px_rgba(245,179,43,0.35)]"
                : "bg-pine-900/90 text-pine-200 border-pine-600 hover:border-marigold-500/70 hover:text-marigold-300"
            }`}
          >
            {VIEW_ICONS[v]}
          </button>
        ))}
      </div>

      {scannerOpen && <ScannerModal onClose={() => setScannerOpen(false)} />}
    </>
  );
}
