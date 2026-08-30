import { ZONE_GROUPS } from "../data/zones";
import { useShopStore } from "../store/useShopStore";

export function ZoneList() {
  const selectedId = useShopStore((s) => s.selectedId);
  const select = useShopStore((s) => s.select);

  return (
    <div className="space-y-4">
      {ZONE_GROUPS.map((g) => (
        <section key={g.category}>
          <header className="flex items-baseline gap-2 px-1 mb-1.5">
            <h3 className="text-[11px] font-bold tracking-[0.12em] uppercase text-pine-200">
              {g.label}
            </h3>
            <span className="text-[11px] text-pine-400">{g.labelGu}</span>
            <span className="ml-auto text-[10px] font-semibold text-pine-300 bg-pine-800 rounded-full px-1.5">
              {g.zones.length}
            </span>
          </header>
          <ul className="space-y-1">
            {g.zones.map((z) => {
              const active = z.id === selectedId;
              return (
                <li key={z.id}>
                  <button
                    onClick={() => select(active ? null : z.id)}
                    className={`group w-full flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left border transition-all duration-150 ${
                      active
                        ? "bg-pine-700/70 border-marigold-500/60 shadow-[inset_2.5px_0_0_#f5b32b]"
                        : "border-transparent hover:bg-pine-800 hover:translate-x-0.5"
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0 transition-transform duration-150 group-hover:scale-125"
                      style={{
                        background: z.accent,
                        boxShadow: active ? `0 0 10px ${z.accent}` : "none",
                      }}
                    />
                    <span className="min-w-0">
                      <span
                        className={`block text-sm font-semibold leading-tight ${
                          active ? "text-marigold-300" : "text-cream-100"
                        }`}
                      >
                        {z.name}
                      </span>
                      <span className="block text-[11.5px] text-pine-300 leading-tight">
                        {z.nameGu}
                      </span>
                    </span>
                    <svg
                      className="ml-auto w-3.5 h-3.5 text-pine-400 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden
                    >
                      <path d="M9 6l6 6-6 6" />
                    </svg>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
