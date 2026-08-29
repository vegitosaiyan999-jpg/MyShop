import { useState } from "react";
import { ZONE_BY_ID } from "../data/zones";
import { useProducts, useZoneImage } from "../lib/db";
import { useShopStore } from "../store/useShopStore";
import { Lightbox, type LightboxData } from "./ui";

const CATEGORY_LABEL: Record<string, string> = {
  front: "Front Area",
  walls: "Side Section",
  storage: "Storage",
};

export function ZoneDetail() {
  const selectedId = useShopStore((s) => s.selectedId);
  const select = useShopStore((s) => s.select);
  const refocus = useShopStore((s) => s.refocusSelected);
  const { products } = useProducts();
  const [lightbox, setLightbox] = useState<LightboxData | null>(null);
  const zone = selectedId ? ZONE_BY_ID.get(selectedId) : undefined;
  const photo = useZoneImage(zone?.id ?? null);

  if (!zone) return null;

  const p = zone.position;
  const count = products?.filter((x) => x.zoneId === zone.id).length ?? null;

  return (
    <div key={zone.id} className="anim-fade-up">
      <div className="flex items-start gap-2.5">
        <span
          className="mt-1 w-3 h-3 rounded-full shrink-0"
          style={{ background: zone.accent, boxShadow: `0 0 10px ${zone.accent}` }}
        />
        <div className="min-w-0">
          <h2 className="font-display font-bold text-lg leading-tight text-cream-50">
            {zone.name}
          </h2>
          <p className="text-[13px] text-marigold-300 leading-tight">{zone.nameGu}</p>
        </div>
        <button
          onClick={() => select(null)}
          aria-label="Close zone details"
          className="ml-auto -mr-1 p-1.5 rounded-md text-pine-300 hover:text-cream-50 hover:bg-pine-700 transition-colors"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      <p className="mt-2.5 text-[13px] leading-snug text-cream-300">{zone.description}</p>
      <p className="mt-1 text-[12px] leading-snug text-pine-300">{zone.descriptionGu}</p>

      <div className="mt-3 grid grid-cols-2 gap-1.5 text-[11px]">
        <div className="rounded-md bg-pine-950/60 border border-pine-700 px-2.5 py-1.5">
          <span className="block text-pine-400 text-[10px] uppercase tracking-wider">Zone ID</span>
          <span className="font-mono text-cream-100 break-all">{zone.id}</span>
        </div>
        <div className="rounded-md bg-pine-950/60 border border-pine-700 px-2.5 py-1.5">
          <span className="block text-pine-400 text-[10px] uppercase tracking-wider">Area</span>
          <span className="text-cream-100">{CATEGORY_LABEL[zone.category]}</span>
        </div>
        <div className="rounded-md bg-pine-950/60 border border-pine-700 px-2.5 py-1.5">
          <span className="block text-pine-400 text-[10px] uppercase tracking-wider">Products</span>
          <span className="text-cream-100">
            {count === null ? "…" : `${count} mapped here`}
          </span>
        </div>
        <div className="rounded-md bg-pine-950/60 border border-pine-700 px-2.5 py-1.5">
          <span className="block text-pine-400 text-[10px] uppercase tracking-wider">Position (m)</span>
          <span className="font-mono text-cream-100">
            {p.x.toFixed(1)} · {p.y.toFixed(1)} · {p.z.toFixed(1)}
          </span>
        </div>
      </div>

      {/* Phase-14: real reference photo of this section */}
      <div className="mt-3 rounded-lg overflow-hidden border border-pine-700">
        {photo ? (
          <>
            <button
              onClick={() =>
                setLightbox({
                  src: photo,
                  title: `${zone.nameGu} · ${zone.name}`,
                  subtitle: "ખરો ફોટો · real shop photo",
                })
              }
              className="block w-full group relative"
              aria-label={`View photo of ${zone.name}`}
            >
              <img
                src={photo}
                alt={`${zone.name} reference photo`}
                loading="lazy"
                className="w-full h-28 object-cover group-hover:opacity-80 transition-opacity"
              />
              <span className="absolute inset-0 grid place-items-center opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="rounded-full bg-pine-950/85 border border-marigold-500/60 px-3 py-1 text-[11px] font-bold text-marigold-300">
                  ફોટો જુઓ · View
                </span>
              </span>
            </button>
            <p className="px-2.5 py-1.5 text-[10.5px] text-pine-300 bg-pine-950/60 flex items-center gap-1.5">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="text-marigold-400" aria-hidden>
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <path d="M21 15l-5-5L5 21" />
              </svg>
              ખરો ફોટો · real shop photo (manage in /admin)
            </p>
          </>
        ) : (
          <p className="px-2.5 py-2 text-[10.5px] text-pine-400 border border-dashed border-pine-600 rounded-lg m-2 text-center">
            No reference photo yet — upload one in /admin → Shop Images.
          </p>
        )}
      </div>

      <button
        onClick={refocus}
        className="mt-3 w-full flex items-center justify-center gap-2 rounded-lg bg-marigold-500 hover:bg-marigold-400 active:scale-[0.98] text-pine-950 font-display font-bold text-sm py-2.5 transition-all shadow-[0_3px_0_rgba(0,0,0,0.3)]"
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <circle cx="12" cy="12" r="3" />
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
        </svg>
        Focus camera · કેમેરા ફોકસ કરો
      </button>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {zone.shelves.map((s) => (
          <span
            key={s.id}
            className="inline-flex items-center gap-1 rounded-full border border-pine-600 bg-pine-950/50 px-2 py-1 text-[10.5px] text-pine-200"
          >
            <span className="w-1 h-1 rounded-full bg-marigold-400" />
            {s.nameGu}
          </span>
        ))}
      </div>

      {lightbox && <Lightbox data={lightbox} onClose={() => setLightbox(null)} />}
    </div>
  );
}
