import { Link } from "react-router-dom";
import { SHOP_ZONES } from "../data/zones";

export function Header() {
  return (
    <header className="relative z-30 shrink-0">
      <div className="flex items-center gap-3 px-4 md:px-5 h-[58px] bg-pine-900 border-b border-pine-700">
        <div className="grid place-items-center w-9 h-9 rounded-lg bg-marigold-500 text-pine-950 shadow-[0_2px_0_rgba(0,0,0,0.3)] shrink-0">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M4 21V10l8-6 8 6v11" />
            <path d="M9.5 21v-7h5v7" />
            <path d="M2.5 10h19" />
          </svg>
        </div>
        <div className="min-w-0">
          <h1 className="font-display font-bold text-[17px] md:text-[19px] leading-none text-cream-50 truncate">
            શ્રી ગણેશ કિરાણા <span className="text-marigold-400">·</span> ડિજિટલ ટ્વિન
          </h1>
          <p className="text-[11px] md:text-xs text-pine-300 leading-tight mt-1 truncate">
            Internal inventory locator — find products inside the shop
          </p>
        </div>
        <div className="ml-auto flex items-center gap-2 shrink-0">
          <span className="hidden lg:inline-flex items-center gap-1.5 text-[11px] font-semibold text-pine-200 border border-pine-600 rounded-full px-2.5 py-1 bg-pine-800">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11z" />
              <circle cx="12" cy="10" r="2.5" />
            </svg>
            {SHOP_ZONES.length} zones mapped
          </span>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-marigold-300 border border-marigold-600/50 rounded-full px-2.5 py-1 bg-marigold-500/10">
            <span className="w-1.5 h-1.5 rounded-full bg-leaf-400 live-dot" />
            PHASE 2 · INTERNAL
          </span>
          <Link
            to="/admin"
            title="Private admin"
            aria-label="Private admin panel"
            className="grid place-items-center w-8 h-8 rounded-lg border border-pine-600 text-pine-300 hover:text-marigold-300 hover:border-marigold-500/60 transition-colors"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <rect x="4" y="11" width="16" height="10" rx="2" />
              <path d="M8 11V7a4 4 0 0 1 8 0v4" />
            </svg>
          </Link>
        </div>
      </div>
      {/* shop awning strip */}
      <svg className="block w-full h-[11px]" aria-hidden="true">
        <defs>
          <pattern id="awning" width="66" height="11" patternUnits="userSpaceOnUse">
            <path d="M0 0 H22 L11 11 Z" fill="#f5b32b" />
            <path d="M22 0 H44 L33 11 Z" fill="#c34322" />
            <path d="M44 0 H66 L55 11 Z" fill="#257263" />
          </pattern>
        </defs>
        <rect width="100%" height="11" fill="url(#awning)" />
      </svg>
    </header>
  );
}
