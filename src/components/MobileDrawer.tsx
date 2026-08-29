import { ZONE_BY_ID } from "../data/zones";
import { useShopStore } from "../store/useShopStore";
import { SearchBar } from "./SearchBar";
import { ZoneList } from "./ZoneList";
import { ZoneDetail } from "./ZoneDetail";

export function MobileDrawer() {
  const open = useShopStore((s) => s.drawerOpen);
  const setOpen = useShopStore((s) => s.setDrawerOpen);
  const selectedId = useShopStore((s) => s.selectedId);
  const select = useShopStore((s) => s.select);
  const zone = selectedId ? ZONE_BY_ID.get(selectedId) : undefined;

  if (!open) {
    return (
      <div className="md:hidden fixed inset-x-0 bottom-0 z-40">
        <button
          onClick={() => setOpen(true)}
          className="relative w-full flex items-center justify-center gap-2.5 px-4 pt-4 pb-3.5 rounded-t-2xl border-t border-x border-pine-600 bg-pine-900 shadow-[0_-10px_30px_rgba(0,0,0,0.45)] active:bg-pine-850 transition-colors"
        >
          <span className="absolute left-1/2 -translate-x-1/2 top-1.5 w-10 h-1 rounded-full bg-pine-600" />
          {zone ? (
            <>
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ background: zone.accent, boxShadow: `0 0 8px ${zone.accent}` }}
              />
              <span className="font-display font-bold text-cream-50">{zone.nameGu}</span>
              <span className="text-xs text-pine-300">{zone.name}</span>
            </>
          ) : (
            <>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="text-marigold-400" aria-hidden>
                <rect x="3" y="3" width="7" height="7" rx="1.5" />
                <rect x="14" y="3" width="7" height="7" rx="1.5" />
                <rect x="3" y="14" width="7" height="7" rx="1.5" />
                <rect x="14" y="14" width="7" height="7" rx="1.5" />
              </svg>
              <span className="font-display font-bold text-cream-50">ઝોન પસંદ કરો</span>
              <span className="text-xs text-pine-300">Browse 11 zones</span>
            </>
          )}
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="text-pine-300 ml-1" aria-hidden>
            <path d="M6 15l6-6 6 6" />
          </svg>
        </button>
      </div>
    );
  }

  return (
    <div className="md:hidden fixed inset-x-0 bottom-0 z-40">
      <div className="anim-drawer max-h-[76vh] flex flex-col rounded-t-2xl border-t border-x border-pine-600 bg-pine-900 shadow-[0_-14px_44px_rgba(0,0,0,0.55)]">
        <div className="relative flex items-center gap-3 px-4 pt-4 pb-2">
          <span className="absolute left-1/2 -translate-x-1/2 top-1.5 w-10 h-1 rounded-full bg-pine-600" />
          <h2 className="font-display font-bold text-cream-50 text-base">ઝોન · Zones</h2>
          <button
            onClick={() => setOpen(false)}
            aria-label="Close zone panel"
            className="ml-auto p-1.5 rounded-md text-pine-300 hover:text-cream-50 hover:bg-pine-700 transition-colors"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        <div className="px-4 pb-2">
          <SearchBar />
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto panel-scroll px-3 pb-8">
          {zone ? (
            <div className="p-1">
              <button
                onClick={() => select(null)}
                className="flex items-center gap-1.5 text-[12.5px] font-semibold text-marigold-300 hover:text-marigold-400 transition-colors px-1 py-1"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M15 6l-6 6 6 6" />
                </svg>
                બધા ઝોન · All zones
              </button>
              <div className="mt-2">
                <ZoneDetail />
              </div>
            </div>
          ) : (
            <ZoneList />
          )}
        </div>
      </div>
    </div>
  );
}
