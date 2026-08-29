import { useEffect, useState, type ReactNode } from "react";
import { SHOP_ZONES, ZONE_BY_ID } from "../data/zones";
import { useShopStore } from "../store/useShopStore";
import { VIEW_PRESETS } from "./three/CameraRig";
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

export function CanvasHud() {
  const hoveredId = useShopStore((s) => s.hoveredId);
  const selectedId = useShopStore((s) => s.selectedId);
  const view = useShopStore((s) => s.view);
  const setView = useShopStore((s) => s.setView);

  const [coarse] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches,
  );
  const [intro, setIntro] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setIntro(false), 5200);
    return () => clearTimeout(t);
  }, []);

  const chipZone = hoveredId ?? selectedId ? ZONE_BY_ID.get(hoveredId ?? selectedId ?? "") : undefined;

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

      {/* top chip — hovered / selected zone (pushed below the mobile search bar) */}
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
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="text-marigold-400" aria-hidden>
              <path d="M9 11V6a1.5 1.5 0 0 1 3 0v5" />
              <path d="M12 11V4.5a1.5 1.5 0 0 1 3 0V11" />
              <path d="M15 10.5a1.5 1.5 0 0 1 3 .5v3a7 7 0 0 1-7 7h-1c-2.5 0-4-1-5.5-3L3 15.5A1.7 1.7 0 0 1 5.5 13L7 14.5V7.5" />
            </svg>
            <span className="text-xs text-pine-200">ઝોન પર ટેપ કરો · Tap a rack to locate it</span>
          </div>
        )}
      </div>

      {/* intro toast */}
      {intro && (
        <div className="absolute top-[104px] md:top-14 left-1/2 -translate-x-1/2 z-20 pointer-events-none anim-fade-up w-max max-w-[92%]">
          <div className="rounded-lg border border-marigold-600/40 bg-pine-900/90 px-3.5 py-2 text-xs text-marigold-300 shadow-xl flex items-center gap-2">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0" aria-hidden>
              <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" />
            </svg>
            <span className="truncate">
              Phase 1 ready — {SHOP_ZONES.length} zones mapped to the shop floor
            </span>
          </div>
        </div>
      )}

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

      {/* control hints */}
      <div className="absolute bottom-4 left-3 z-20 pointer-events-none hidden sm:block">
        <div className="rounded-lg border border-pine-700 bg-pine-900/85 px-3 py-2 text-[11px] text-pine-300 space-y-1.5">
          {coarse ? (
            <>
              <p className="flex items-center gap-1.5">
                <K>1 finger</K> rotate · <K>pinch</K> zoom
              </p>
              <p className="flex items-center gap-1.5">
                <K>2 fingers</K> pan · <K>tap</K> a zone
              </p>
            </>
          ) : (
            <>
              <p className="flex items-center gap-1.5">
                <K>drag</K> rotate · <K>scroll</K> zoom
              </p>
              <p className="flex items-center gap-1.5">
                <K>right-drag</K> pan · <K>click</K> a rack
              </p>
            </>
          )}
        </div>
      </div>
    </>
  );
}
