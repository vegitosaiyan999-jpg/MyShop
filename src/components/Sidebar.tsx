import { SHOP_ZONES } from "../data/zones";
import { useShopStore } from "../store/useShopStore";
import { SearchBar } from "./SearchBar";
import { ZoneList } from "./ZoneList";
import { ZoneDetail } from "./ZoneDetail";

export function Sidebar() {
  const hasSelection = useShopStore((s) => s.selectedId !== null);

  return (
    <aside className="hidden md:flex w-[338px] shrink-0 flex-col border-r border-pine-700 bg-pine-900">
      <div className="p-4 pb-3 border-b border-pine-800">
        <SearchBar />
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto panel-scroll p-3">
        <ZoneList />
      </div>

      {hasSelection && (
        <div className="shrink-0 max-h-[46%] overflow-y-auto panel-scroll border-t border-pine-700 bg-pine-850 p-4">
          <ZoneDetail />
        </div>
      )}

      <footer className="px-4 py-2.5 border-t border-pine-800 text-[10.5px] text-pine-400 flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-leaf-400 live-dot shrink-0" />
        Twin online · {SHOP_ZONES.length} zones · inventory data from Phase 2
      </footer>
    </aside>
  );
}
