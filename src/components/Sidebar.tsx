import { SHOP_ZONES } from "../data/zones";
import { useShopStore } from "../store/useShopStore";
import { SearchPanel } from "./SearchPanel";
import { ZoneList } from "./ZoneList";
import { ZoneDetail } from "./ZoneDetail";

export function Sidebar() {
  const hasSelection = useShopStore((s) => s.selectedId !== null);

  return (
    <aside className="hidden md:flex w-[338px] shrink-0 flex-col border-r border-pine-700 bg-pine-900">
      <div className="p-4 pb-3 border-b border-pine-800 shrink-0 max-h-[56%] overflow-y-auto panel-scroll">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-bold tracking-[0.14em] text-pine-300 uppercase">
            Product search
          </span>
          <span className="text-[10px] font-bold text-leaf-400 bg-leaf-600/15 border border-leaf-500/40 rounded px-1.5 py-0.5">
            LIVE · VOICE + PHOTO
          </span>
        </div>
        <SearchPanel variant="sidebar" />
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto panel-scroll p-3">
        <p className="flex items-center justify-between px-1 mb-2">
          <span className="text-[11px] font-bold tracking-[0.12em] uppercase text-pine-300">
            Or browse zones
          </span>
          <span className="text-[11px] text-pine-400">ઝોન યાદી</span>
        </p>
        <ZoneList />
      </div>

      {hasSelection && (
        <div className="shrink-0 max-h-[46%] overflow-y-auto panel-scroll border-t border-pine-700 bg-pine-850 p-4">
          <ZoneDetail />
        </div>
      )}

      <footer className="px-4 py-2.5 border-t border-pine-800 text-[10.5px] text-pine-400 flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-leaf-400 live-dot shrink-0" />
        Twin online · {SHOP_ZONES.length} zones · edits in /admin appear instantly
      </footer>
    </aside>
  );
}
