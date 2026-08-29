import { ZONE_BY_ID } from "../data/zones";
import { useShopStore } from "../store/useShopStore";

const CATEGORY_LABEL: Record<string, string> = {
  front: "Front Area",
  walls: "Side Section",
  storage: "Storage",
};

export function ZoneDetail() {
  const selectedId = useShopStore((s) => s.selectedId);
  const select = useShopStore((s) => s.select);
  const refocus = useShopStore((s) => s.refocusSelected);
  const zone = selectedId ? ZONE_BY_ID.get(selectedId) : undefined;
  if (!zone) return null;

  const p = zone.position;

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
        <div className="col-span-2 rounded-md bg-pine-950/60 border border-pine-700 px-2.5 py-1.5">
          <span className="block text-pine-400 text-[10px] uppercase tracking-wider">
            Position (shop metres)
          </span>
          <span className="font-mono text-cream-100">
            x {p.x.toFixed(2)} · y {p.y.toFixed(2)} · z {p.z.toFixed(2)}
          </span>
        </div>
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

      <div className="mt-3 rounded-lg border border-dashed border-pine-600 p-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-bold tracking-wide uppercase text-pine-200">
            Inventory slots
          </span>
          <span className="text-[10px] font-bold text-leaf-400">RESERVED · PHASE 2</span>
        </div>
        <div className="space-y-1.5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-7 rounded skeleton-row" />
          ))}
        </div>
        <p className="mt-2 text-[11px] text-pine-400">
          Items mapped to this zone will appear here.
        </p>
      </div>
    </div>
  );
}
