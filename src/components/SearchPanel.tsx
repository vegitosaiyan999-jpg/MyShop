import { useEffect, useMemo, useRef, useState } from "react";
import type { Product } from "../types";
import { categoryOf, getShelf, getZone } from "../data/zones";
import { searchProducts } from "../lib/search";
import { productImageUrl, useProducts } from "../lib/db";
import { useShopStore } from "../store/useShopStore";

const QUICK = ["Pulse", "KitKat", "Parle-G", "Maggi", "Bhujia", "ખાંડ"];

function ResultCard({ product }: { product: Product }) {
  const showLocation = useShopStore((s) => s.showLocation);
  const zone = getZone(product.zoneId);
  const shelf = getShelf(product.zoneId, product.shelfId);
  const cat = categoryOf(product.category);
  const [img, setImg] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    if (product.hasImage) {
      productImageUrl(product.id).then((u) => {
        if (live) setImg(u);
      });
    }
    return () => {
      live = false;
    };
  }, [product.id, product.hasImage]);

  if (!zone) return null;

  return (
    <li className="anim-fade-up rounded-xl border border-pine-600 bg-pine-850/80 p-3 hover:border-pine-500 transition-colors">
      <div className="flex gap-3">
        <div className="w-14 h-14 shrink-0 rounded-lg overflow-hidden border border-pine-600 bg-pine-950 grid place-items-center">
          {img ? (
            <img src={img} alt={product.name} className="w-full h-full object-cover" />
          ) : (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="text-pine-400" aria-hidden>
              <path d="M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" />
              <path d="M14 2v6h6" />
              <path d="M8 13h8M8 17h5" />
            </svg>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-2">
            <h4 className="font-display font-bold text-cream-50 leading-tight truncate">
              {product.name}
            </h4>
            <span className="ml-auto shrink-0 text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded bg-pine-700 text-pine-100 border border-pine-600">
              {cat.labelGu}
            </span>
          </div>
          {product.nameGu && (
            <p className="text-[12px] text-pine-300 leading-tight">{product.nameGu}</p>
          )}
          <p className="mt-1 flex items-center gap-1 text-[13px] font-semibold text-marigold-300 leading-snug">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="shrink-0" aria-hidden>
              <path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11z" />
              <circle cx="12" cy="10" r="2.5" />
            </svg>
            <span className="truncate">
              {zone.nameGu}
              {shelf ? ` → ${shelf.nameGu}` : ""}
            </span>
          </p>
          <p className="text-[11px] text-pine-400 leading-tight truncate">
            {zone.name}
            {shelf ? ` · ${shelf.name}` : ""}
          </p>
        </div>
      </div>
      {product.notes && (
        <p className="mt-1.5 text-[11.5px] text-pine-300 italic leading-snug">“{product.notes}”</p>
      )}
      <button
        onClick={() => showLocation(product.zoneId, product.shelfId)}
        className="mt-2.5 w-full flex items-center justify-center gap-2 rounded-lg bg-marigold-500 hover:bg-marigold-400 active:scale-[0.98] text-pine-950 font-display font-bold text-sm py-2.5 transition-all shadow-[0_3px_0_rgba(0,0,0,0.3)]"
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <circle cx="12" cy="12" r="3" />
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
        </svg>
        Show Location · જગ્યા બતાવો
      </button>
    </li>
  );
}

export function SearchPanel({ variant }: { variant: "sidebar" | "float" }) {
  const { products, error, reload } = useProducts();
  const [q, setQ] = useState("");
  const [expanded, setExpanded] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const results = useMemo(
    () => searchProducts(products ?? [], q),
    [products, q],
  );
  const searching = q.trim().length > 0;

  /* float variant: tap-away closes the dropdown */
  useEffect(() => {
    if (variant !== "float") return;
    const onDoc = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setExpanded(false);
    };
    document.addEventListener("pointerdown", onDoc);
    return () => document.removeEventListener("pointerdown", onDoc);
  }, [variant]);

  const body = (
    <>
      {error ? (
        <div className="rounded-lg border border-chili-500/40 bg-chili-600/10 p-3 text-sm text-chili-400">
          Inventory could not be loaded.
          <button onClick={reload} className="ml-2 font-bold underline underline-offset-2 hover:text-cream-50">
            Try again
          </button>
        </div>
      ) : products === null ? (
        <div className="space-y-1.5" aria-label="Loading products">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-14 rounded skeleton-row" />
          ))}
        </div>
      ) : searching ? (
        results.length > 0 ? (
          <ul className="space-y-2">
            {results.map((r) => (
              <ResultCard key={r.product.id} product={r.product} />
            ))}
          </ul>
        ) : (
          <div className="rounded-xl border border-dashed border-pine-600 p-4 text-center anim-fade-up">
            <div className="mx-auto mb-2 grid place-items-center w-10 h-10 rounded-full bg-pine-800 text-pine-300">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5M8.5 11h5" />
              </svg>
            </div>
            <p className="font-display font-bold text-cream-100">પ્રોડક્ટ મળી નથી</p>
            <p className="text-xs text-pine-300 mt-0.5">
              Product not found — try another name.
            </p>
          </div>
        )
      ) : (
        <div>
          <p className="text-[11.5px] text-pine-400 mb-1.5">
            {products.length} products mapped · ટૂંકમાં લખો, જેમ કે:
          </p>
          <div className="flex flex-wrap gap-1.5">
            {QUICK.map((s) => (
              <button
                key={s}
                onClick={() => {
                  setQ(s);
                  inputRef.current?.focus();
                }}
                className="rounded-full border border-pine-600 bg-pine-850 px-3 py-1.5 text-xs font-semibold text-cream-100 hover:border-marigold-500/70 hover:text-marigold-300 active:scale-95 transition-all"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );

  const input = (
    <div
      className={`flex items-center gap-2 rounded-lg border bg-pine-950/70 px-3 transition-colors ${
        searching ? "border-marigold-500/60" : "border-pine-600"
      }`}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" className="text-pine-300 shrink-0" aria-hidden>
        <circle cx="11" cy="11" r="7" />
        <path d="M20 20l-3.5-3.5" />
      </svg>
      <input
        ref={inputRef}
        type="text"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onFocus={() => setExpanded(true)}
        placeholder="પ્રોડક્ટ શોધો… e.g. Pulse, KitKat"
        aria-label="Search product"
        className="w-full bg-transparent py-2.5 text-sm text-cream-100 placeholder:text-pine-400 outline-none"
      />
      {q && (
        <button
          onClick={() => {
            setQ("");
            inputRef.current?.focus();
          }}
          aria-label="Clear search"
          className="p-1 rounded text-pine-300 hover:text-cream-50 hover:bg-pine-700 transition-colors"
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      )}
    </div>
  );

  if (variant === "sidebar") {
    return (
      <div>
        {input}
        <div className="mt-2.5">{body}</div>
      </div>
    );
  }

  /* float (mobile) — pinned above the 3D viewport */
  return (
    <div ref={rootRef} className="absolute top-2 inset-x-2 z-30 md:hidden">
      {input}
      {(expanded || searching) && (
        <div className="mt-1.5 max-h-[56vh] overflow-y-auto panel-scroll rounded-xl border border-pine-600 bg-pine-900/97 p-2.5 shadow-2xl anim-fade-up">
          {body}
        </div>
      )}
    </div>
  );
}
