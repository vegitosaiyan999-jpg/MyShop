import { useState } from "react";

/** Placeholder search — functionality lands in Phase 2. */
export function SearchBar() {
  const [touched, setTouched] = useState(false);

  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-[11px] font-bold tracking-[0.14em] text-pine-300 uppercase">
          Product search
        </span>
        <span className="text-[10px] font-bold text-marigold-400 bg-marigold-500/10 border border-marigold-600/40 rounded px-1.5 py-0.5">
          PHASE 2
        </span>
      </div>
      <div
        className={`flex items-center gap-2 rounded-lg border bg-pine-950/60 px-3 transition-colors duration-200 ${
          touched ? "border-marigold-500/70" : "border-pine-600"
        }`}
      >
        <svg
          className="w-4 h-4 text-pine-300 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          aria-hidden
        >
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" />
        </svg>
        <input
          type="text"
          placeholder="પ્રોડક્ટ શોધો… e.g. ચોકલેટ, ઘઉંનો લોટ"
          className="w-full bg-transparent py-2.5 text-sm text-cream-100 placeholder:text-pine-400 outline-none"
          onFocus={() => setTouched(true)}
          onBlur={() => setTouched(false)}
          aria-label="Product search (arrives in Phase 2)"
        />
      </div>
      <p
        className={`mt-1.5 text-[11px] leading-snug transition-colors duration-200 ${
          touched ? "text-marigold-300" : "text-pine-400"
        }`}
      >
        {touched
          ? "આ Phase 2 માં આવશે — search will light up the exact shelf."
          : "Search + shelf highlighting arrives in Phase 2."}
      </p>
    </div>
  );
}
