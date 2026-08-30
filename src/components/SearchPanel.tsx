import { useEffect, useMemo, useRef, useState } from "react";
import type { Product } from "../types";
import { categoryOf, getShelf, getZone } from "../data/zones";
import { searchProducts, suggestProducts } from "../lib/search";
import { proximity } from "../lib/route";
import { productImageUrl, useProducts, useZoneImage } from "../lib/db";
import {
  getFreqCounts,
  getRecent,
  recordFrequent,
  recordRecent,
  useSearchMemoryVersion,
} from "../lib/memory";
import { useVoiceSearch, voiceErrorMessage, VOICE_LANGS } from "../lib/voice";
import { Lightbox, type LightboxData } from "./ui";
import { useShopStore } from "../store/useShopStore";

const PinIcon = ({ size = 15 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="shrink-0" aria-hidden>
    <path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11z" />
    <circle cx="12" cy="10" r="2.5" />
  </svg>
);

/* ------------------------------------------------------------------ */
/*  result card — big name, unmistakable location, two big actions      */
/* ------------------------------------------------------------------ */

function ResultCard({
  product,
  query,
  onPhoto,
}: {
  product: Product;
  query: string;
  onPhoto: (d: LightboxData) => void;
}) {
  const showLocation = useShopStore((s) => s.showLocation);
  const showRoute = useShopStore((s) => s.showRoute);
  const hereId = useShopStore((s) => s.hereId);
  const zone = getZone(product.zoneId);
  const shelf = getShelf(product.zoneId, product.shelfId);
  const cat = categoryOf(product.category);
  const zonePhoto = useZoneImage(product.zoneId);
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

  const locate = () => {
    recordRecent(query);
    recordFrequent(product.id);
    showLocation(product.zoneId, product.shelfId);
  };

  const canRoute = Boolean(hereId) && hereId !== product.zoneId;
  const routeIt = () => {
    recordRecent(query);
    recordFrequent(product.id);
    if (hereId) showRoute(product.zoneId);
  };
  const cols = 1 + (zonePhoto ? 1 : 0) + (canRoute ? 1 : 0);

  return (
    <li className="anim-fade-up rounded-xl border border-pine-600 bg-pine-850/80 p-3.5 hover:border-pine-500 transition-colors">
      <div className="flex gap-3">
        {img && (
          <button
            onClick={() =>
              onPhoto({ src: img, title: product.name, subtitle: product.nameGu })
            }
            className="w-16 h-16 shrink-0 rounded-lg overflow-hidden border border-pine-600 bg-pine-950 active:scale-95 transition-transform"
            aria-label={`View photo of ${product.name}`}
          >
            <img src={img} alt={product.name} loading="lazy" className="w-full h-full object-cover" />
          </button>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-2">
            <div className="min-w-0">
              <h4 className="font-display font-bold text-[16px] text-cream-50 leading-tight">
                {product.name}
              </h4>
              {product.nameGu && (
                <p className="text-[12.5px] text-pine-300 leading-tight">{product.nameGu}</p>
              )}
            </div>
            <span className="ml-auto shrink-0 text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded bg-pine-700 text-pine-100 border border-pine-600">
              {cat.labelGu}
            </span>
          </div>

          {/* the location — the one line that matters */}
          <div className="mt-2 rounded-lg bg-pine-950/70 border border-pine-700 px-3 py-2">
            <p className="flex items-center gap-1.5 text-[14.5px] font-bold text-marigold-300 leading-snug">
              <PinIcon />
              <span className="truncate">
                {zone.nameGu}
                {shelf ? ` → ${shelf.nameGu}` : ""}
              </span>
            </p>
            <p className="text-[11.5px] text-pine-300 leading-tight pl-[21px] truncate">
              {zone.name}
              {shelf ? ` · ${shelf.name}` : ""}
            </p>
            {hereId && (
              <p className="mt-1 text-[11px] font-semibold leading-tight pl-[21px] truncate text-leaf-400">
                {proximity(hereId, product.zoneId) === "same"
                  ? "તમે ત્યાં જ છો · you're already there"
                  : proximity(hereId, product.zoneId) === "near"
                    ? "પાસેનો વિભાગ · nearby section"
                    : "સામેની બાજુએ · across the shop"}
              </p>
            )}
          </div>

          {product.notes && (
            <p className="mt-1.5 text-[11.5px] text-pine-300 italic leading-snug">
              “{product.notes}”
            </p>
          )}
        </div>
      </div>

      <div
        className={`mt-2.5 grid gap-1.5 ${
          cols === 3 ? "grid-cols-3" : cols === 2 ? "grid-cols-2" : "grid-cols-1"
        }`}
      >
        <button
          onClick={locate}
          className="min-h-[48px] flex items-center justify-center gap-2 rounded-lg bg-marigold-500 hover:bg-marigold-400 active:scale-[0.98] text-pine-950 font-display font-bold text-sm py-3 transition-all shadow-[0_3px_0_rgba(0,0,0,0.3)]"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <circle cx="12" cy="12" r="3" />
            <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
          </svg>
          <span className="leading-none">
            Show Location
            <span className="block text-[10.5px] font-semibold opacity-80 mt-0.5">જગ્યા બતાવો</span>
          </span>
        </button>
        {canRoute && (
          <button
            onClick={routeIt}
            className="min-h-[48px] flex items-center justify-center gap-2 rounded-lg bg-leaf-500 hover:bg-leaf-400 active:scale-[0.98] text-cream-50 font-display font-bold text-sm py-3 transition-all shadow-[0_3px_0_rgba(0,0,0,0.3)]"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <circle cx="6" cy="19" r="2" />
              <circle cx="18" cy="5" r="2" />
              <path d="M8 19h6a4 4 0 0 0 0-8H10a4 4 0 0 1 0-8h6" strokeDasharray="3 3" />
            </svg>
            <span className="leading-none">
              Show Route
              <span className="block text-[10.5px] font-semibold opacity-80 mt-0.5">રસ્તો બતાવો</span>
            </span>
          </button>
        )}
        {zonePhoto && (
          <button
            onClick={() =>
              onPhoto({
                src: zonePhoto,
                title: `${zone.nameGu} · ${zone.name}`,
                subtitle: shelf
                  ? `${zone.name} → ${shelf.name} — ખરો ફોટો`
                  : "ખરો ફોટો · real shop photo",
              })
            }
            className="min-h-[48px] flex items-center justify-center gap-2 rounded-lg border border-marigold-500/60 bg-marigold-500/10 hover:bg-marigold-500/20 active:scale-[0.98] text-marigold-300 font-display font-bold text-sm py-3 transition-all"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <path d="M21 15l-5-5L5 21" />
            </svg>
            <span className="leading-none">
              View Photo
              <span className="block text-[10.5px] font-semibold opacity-80 mt-0.5">ફોટો જુઓ</span>
            </span>
          </button>
        )}
      </div>
    </li>
  );
}

/* ------------------------------------------------------------------ */
/*  the panel                                                           */
/* ------------------------------------------------------------------ */

export function SearchPanel({ variant }: { variant: "sidebar" | "float" }) {
  const { products, error, reload } = useProducts();
  const showLocation = useShopStore((s) => s.showLocation);
  const memVersion = useSearchMemoryVersion();

  const [q, setQ] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [lightbox, setLightbox] = useState<LightboxData | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const voice = useVoiceSearch((text) => {
    setQ(text);
    setExpanded(true);
    recordRecent(text);
  });

  const results = useMemo(() => searchProducts(products ?? [], q), [products, q]);
  const searching = q.trim().length > 0;

  const suggestions = useMemo(
    () => (searching && results.length === 0 ? suggestProducts(products ?? [], q) : []),
    [searching, results.length, products, q],
  );

  const recents = useMemo(() => getRecent(), [memVersion]); // eslint-disable-line react-hooks/exhaustive-deps
  const frequent = useMemo(() => {
    const counts = getFreqCounts();
    return Object.entries(counts)
      .map(([id, c]) => ({ p: (products ?? []).find((x) => x.id === id), c }))
      .filter((x): x is { p: Product; c: number } => Boolean(x.p))
      .sort((a, b) => b.c - a.c)
      .slice(0, 5);
  }, [products, memVersion]); // eslint-disable-line react-hooks/exhaustive-deps

  /* float variant: tap-away closes the dropdown */
  useEffect(() => {
    if (variant !== "float") return;
    const onDoc = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setExpanded(false);
    };
    document.addEventListener("pointerdown", onDoc);
    return () => document.removeEventListener("pointerdown", onDoc);
  }, [variant]);

  const clear = () => {
    setQ("");
    voice.clearError();
    showLocation(null, null); // remove the 3D highlight too
    inputRef.current?.focus();
  };

  const runQuery = (text: string) => {
    setQ(text);
    setExpanded(true);
    recordRecent(text);
    inputRef.current?.focus();
  };

  /* ---------------- shared input row ---------------- */
  const inputRow = (
    <div className="flex items-stretch gap-2">
      <div
        className={`flex-1 flex items-center gap-2 rounded-xl border bg-pine-950/70 px-3 transition-colors ${
          searching ? "border-marigold-500/60" : "border-pine-600"
        }`}
      >
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" className="text-pine-300 shrink-0" aria-hidden>
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" />
        </svg>
        <input
          ref={inputRef}
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => setExpanded(true)}
          placeholder="પ્રોડક્ટ શોધો… e.g. Pulse, ખાંડ"
          aria-label="Search product · ઉત્પાદન શોધો"
          className="w-full bg-transparent py-3 text-[15px] text-cream-100 placeholder:text-pine-400 outline-none"
        />
        {q && (
          <button
            onClick={clear}
            aria-label="Clear search · શોધ સાફ કરો"
            className="p-1.5 rounded-md text-pine-300 hover:text-cream-50 hover:bg-pine-700 transition-colors"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        )}
      </div>

      <button
        onClick={() => (voice.listening ? voice.stop() : voice.start())}
        aria-label={voice.listening ? "Stop listening" : "Voice search · અવાજથી શોધો"}
        title={voice.listening ? "Stop" : "Voice search · અવાજથી શોધો"}
        className={`relative w-[54px] shrink-0 rounded-xl grid place-items-center border transition-all ${
          voice.listening
            ? "mic-live bg-chili-500 border-chili-400 text-cream-50"
            : "bg-pine-800 border-pine-600 text-marigold-300 hover:border-marigold-500/70 active:scale-95"
        }`}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <rect x="9" y="2.5" width="6" height="11" rx="3" />
          <path d="M5 11a7 7 0 0 0 14 0M12 18v3.5" />
        </svg>
      </button>
    </div>
  );

  /* ---------------- voice status / language row ---------------- */
  const voiceRow = (
    <>
      {voice.supported && (
        <div className="mt-1.5 flex items-center gap-1 flex-wrap">
          <span className="text-[10.5px] text-pine-400 mr-0.5">Voice · વૉઇસ:</span>
          {VOICE_LANGS.map((l) => (
            <button
              key={l.id}
              onClick={() => voice.setLang(l.id)}
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold border transition-colors ${
                voice.lang === l.id
                  ? "bg-leaf-600/25 border-leaf-500/60 text-leaf-400"
                  : "border-pine-600 text-pine-300 hover:border-pine-400 hover:text-cream-100"
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
      )}
      {voice.listening && (
        <p className="mt-1.5 flex items-center gap-1.5 text-[12px] font-semibold text-leaf-400">
          <span className="w-1.5 h-1.5 rounded-full bg-leaf-400 live-dot shrink-0" />
          સાંભળી રહ્યા છીએ — બોલો · Listening…
          {voice.interim && <span className="text-cream-100 font-normal">“{voice.interim}”</span>}
        </p>
      )}
      {voice.error && (
        <p className="mt-1.5 text-[11.5px] leading-snug text-chili-400">{voiceErrorMessage(voice.error)}</p>
      )}
    </>
  );

  /* ---------------- body under the input ---------------- */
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
            <div key={i} className="h-16 rounded skeleton-row" />
          ))}
        </div>
      ) : searching ? (
        results.length > 0 ? (
          <ul className="space-y-2">
            {results.map((r) => (
              <ResultCard key={r.product.id} product={r.product} query={q} onPhoto={setLightbox} />
            ))}
          </ul>
        ) : (
          <div className="rounded-xl border border-dashed border-pine-600 p-4 text-center anim-fade-up">
            <p className="font-display font-bold text-cream-100">પ્રોડક્ટ મળી નથી</p>
            <p className="text-xs text-pine-300 mt-0.5">Product not found.</p>

            {suggestions.length > 0 && (
              <div className="mt-3">
                <p className="text-[11.5px] text-pine-300 mb-1.5">Did you mean · કદાચ આ હશે:</p>
                <div className="flex flex-wrap justify-center gap-1.5">
                  {suggestions.map((s) => (
                    <button
                      key={s}
                      onClick={() => setQ(s)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-marigold-500/60 bg-marigold-500/10 px-3 py-1.5 text-[12.5px] font-semibold text-marigold-300 hover:bg-marigold-500/20 active:scale-95 transition-all"
                    >
                      {s}
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <path d="M9 6l6 6-6 6" />
                      </svg>
                    </button>
                  ))}
                </div>
              </div>
            )}
            <p className="mt-3 text-[11px] text-pine-400">Try another name · બીજું નામ અજમાવો</p>
          </div>
        )
      ) : (
        <div className="space-y-3">
          {frequent.length > 0 && (
            <div>
              <p className="text-[11px] font-bold tracking-wide uppercase text-pine-300 mb-1.5">
                Frequently used · વારંવાર વપરાતું
              </p>
              <div className="flex flex-wrap gap-1.5">
                {frequent.map(({ p }) => (
                  <button
                    key={p.id}
                    onClick={() => runQuery(p.name)}
                    className="rounded-full border border-leaf-500/40 bg-leaf-600/10 px-3 py-1.5 text-xs font-semibold text-leaf-400 hover:bg-leaf-600/20 active:scale-95 transition-all"
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {recents.length > 0 && (
            <div>
              <p className="text-[11px] font-bold tracking-wide uppercase text-pine-300 mb-1.5">
                Recent searches · તાજેતરની શોધ
              </p>
              <div className="flex flex-wrap gap-1.5">
                {recents.map((r) => (
                  <button
                    key={r}
                    onClick={() => runQuery(r)}
                    className="inline-flex items-center gap-1 rounded-full border border-pine-600 bg-pine-850 px-3 py-1.5 text-xs font-semibold text-cream-100 hover:border-marigold-500/70 hover:text-marigold-300 active:scale-95 transition-all"
                  >
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="text-pine-400" aria-hidden>
                      <circle cx="12" cy="12" r="9" />
                      <path d="M12 7v5l3 3" />
                    </svg>
                    {r}
                  </button>
                ))}
              </div>
            </div>
          )}

          {recents.length === 0 && frequent.length === 0 && (
            <p className="text-[12px] text-pine-400 leading-snug">
              {products.length} products mapped.
              <br />
              લખો અથવા માઇક દબાવીને બોલો — type or speak a product name.
            </p>
          )}
        </div>
      )}
    </>
  );

  if (variant === "sidebar") {
    return (
      <div>
        {inputRow}
        {voiceRow}
        <div className="mt-2.5">{body}</div>
        {lightbox && <Lightbox data={lightbox} onClose={() => setLightbox(null)} />}
      </div>
    );
  }

  /* float (mobile) — pinned above the 3D viewport */
  return (
    <div ref={rootRef} className="absolute top-2 inset-x-2 z-30 md:hidden">
      {inputRow}
      {(expanded || searching || voice.listening) && (
        <div className="mt-1.5 max-h-[58vh] overflow-y-auto panel-scroll rounded-xl border border-pine-600 bg-pine-900/97 p-2.5 shadow-2xl anim-fade-up">
          {voiceRow}
          <div className="mt-1.5">{body}</div>
        </div>
      )}
      {lightbox && <Lightbox data={lightbox} onClose={() => setLightbox(null)} />}
    </div>
  );
}
