import { useEffect, useRef, useState } from "react";
import { SHOP_ZONES } from "../data/zones";
import type { ShopZone } from "../types";
import { makeQrDataUrl, qrPayloadFor } from "../lib/qr";
import { useZoneImage } from "../lib/db";

function QrCard({ zone, onPreview }: { zone: ShopZone; onPreview: (z: ShopZone) => void }) {
  const photo = useZoneImage(zone.id);
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(false);

  const generate = async () => {
    setBusy(true);
    setErr(false);
    try {
      setDataUrl(await makeQrDataUrl(zone.id));
    } catch {
      setErr(true);
    } finally {
      setBusy(false);
    }
  };

  const download = () => {
    if (!dataUrl) return;
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = `${zone.id}-qr.png`;
    a.click();
  };

  return (
    <div className="rounded-xl border border-pine-600 bg-pine-900/70 p-4 flex flex-col">
      <div className="flex items-start gap-2">
        <span className="mt-1 w-2.5 h-2.5 rounded-full shrink-0" style={{ background: zone.accent }} />
        <div className="min-w-0">
          <p className="font-display font-bold text-cream-50 leading-tight">{zone.name}</p>
          <p className="text-[12px] text-marigold-300 leading-tight">{zone.nameGu}</p>
          <p className="text-[10.5px] font-mono text-pine-400 mt-0.5 break-all">{zone.id}</p>
        </div>
        {photo && (
          <span className="ml-auto text-[9.5px] font-bold text-leaf-400 border border-leaf-500/40 rounded px-1.5 py-0.5 shrink-0">
            PHOTO ✓
          </span>
        )}
      </div>

      <div className="mt-3 grid place-items-center rounded-lg border border-dashed border-pine-600 bg-pine-950/60 p-3 min-h-[148px]">
        {dataUrl ? (
          <img src={dataUrl} alt={`QR code for ${zone.name}`} className="w-32 h-32 rounded bg-white p-1" />
        ) : (
          <p className="text-[11.5px] text-pine-400 text-center px-4">
            No QR generated yet — the code only contains the location, never credentials.
          </p>
        )}
      </div>
      {err && (
        <p className="mt-2 text-[11.5px] text-chili-400">QR generation failed — try again.</p>
      )}

      <div className="mt-3 grid grid-cols-2 gap-1.5">
        <button
          onClick={generate}
          disabled={busy}
          className="rounded-lg bg-marigold-500 hover:bg-marigold-400 disabled:opacity-60 px-3 py-2.5 text-xs font-display font-bold text-pine-950 transition-all shadow-[0_2px_0_rgba(0,0,0,0.3)]"
        >
          {busy ? "…" : dataUrl ? "Regenerate QR" : "Generate QR"}
        </button>
        <button
          onClick={() => (dataUrl ? onPreview(zone) : generate())}
          className="rounded-lg border border-pine-600 px-3 py-2.5 text-xs font-bold text-cream-100 hover:border-marigold-500/70 hover:text-marigold-300 transition-colors"
        >
          Print Label · છાપો
        </button>
        {dataUrl && (
          <>
            <button
              onClick={download}
              className="rounded-lg border border-pine-600 px-3 py-2 text-[11px] font-semibold text-pine-200 hover:text-cream-50 hover:border-pine-400 transition-colors"
            >
              ↓ Save PNG
            </button>
            <button
              onClick={() => setDataUrl(null)}
              className="rounded-lg border border-pine-600 px-3 py-2 text-[11px] font-semibold text-pine-300 hover:text-chili-400 hover:border-chili-500/50 transition-colors"
            >
              Clear
            </button>
          </>
        )}
      </div>
    </div>
  );
}

/** Printable sticker — white label, shop name, friendly zone name, QR, hint. */
function PrintLabel({ zone, onClose }: { zone: ShopZone; onClose: () => void }) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    makeQrDataUrl(zone.id, 640).then(setDataUrl).catch(() => setDataUrl(null));
  }, [zone.id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const print = () => {
    const node = ref.current;
    if (!node || !dataUrl) return;
    const w = window.open("", "_blank", "width=560,height=760");
    if (!w) return;
    w.document.write(`<!doctype html><html><head><title>${zone.name} — QR label</title>
<style>
  @page { margin: 10mm; }
  body { margin: 0; font-family: system-ui, sans-serif; display: grid; place-items: center; min-height: 100vh; background: #fff; }
  .label { width: 300px; border: 2px solid #0c2822; border-radius: 14px; padding: 18px 18px 14px; text-align: center; }
  .shop { font-size: 13px; font-weight: 800; letter-spacing: .12em; color: #0c2822; }
  .strip { height: 6px; margin: 8px 0 12px; border-radius: 3px; background: repeating-linear-gradient(90deg,#f5b32b 0 22px,#c34322 22px 44px,#257263 44px 66px); }
  .gu { font-size: 22px; font-weight: 800; color: #0c2822; line-height: 1.2; }
  .en { font-size: 15px; font-weight: 700; color: #2b5f50; margin-top: 2px; }
  img { width: 190px; height: 190px; margin: 12px auto 6px; display: block; }
  .hint { font-size: 12px; font-weight: 600; color: #0c2822; }
  .sub { font-size: 10px; color: #66756c; margin-top: 6px; }
</style></head><body>
${node.innerHTML}
<script>window.onload=function(){setTimeout(function(){window.print();},150);};<\/script>
</body></html>`);
    w.document.close();
  };

  return (
    <div className="fixed inset-0 z-[70] grid place-items-center p-4">
      <div className="absolute inset-0 bg-black/70 anim-fade-in" onClick={onClose} />
      <div className="relative w-full max-w-sm rounded-xl border border-pine-600 bg-pine-900 p-5 anim-pop shadow-2xl">
        <div className="flex items-center gap-2 mb-4">
          <h3 className="font-display font-bold text-cream-50">Print QR Label</h3>
          <span className="text-[11px] text-pine-300">· {zone.nameGu}</span>
          <button onClick={onClose} aria-label="Close" className="ml-auto p-1.5 rounded-md text-pine-300 hover:text-cream-50 hover:bg-pine-700 transition-colors">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        {/* the label itself (white, print-styled) */}
        <div ref={ref}>
          <div className="label mx-auto rounded-xl border-2 border-pine-950 bg-white p-4 text-center text-[#0c2822]">
            <p className="shop text-[12px] font-extrabold tracking-[0.14em]">HARI OM TRADERS</p>
            <div className="strip h-1.5 my-2 rounded-full" style={{ background: "repeating-linear-gradient(90deg,#f5b32b 0 22px,#c34322 22px 44px,#257263 44px 66px)" }} />
            <p className="gu text-xl font-extrabold leading-tight">{zone.nameGu}</p>
            <p className="en text-[13.5px] font-bold text-[#2b5f50]">{zone.name}</p>
            {dataUrl ? (
              <img src={dataUrl} alt={`QR for ${zone.name}`} className="mx-auto my-2 w-44 h-44" />
            ) : (
              <div className="mx-auto my-2 grid place-items-center w-44 h-44 border border-dashed border-gray-400 text-[11px] text-gray-500">
                generating…
              </div>
            )}
            <p className="hint text-[11.5px] font-bold">Scan to identify location · સ્કેન કરો</p>
            <p className="sub text-[9.5px] text-gray-500 mt-1">Stick this beside the rack — no codes to remember.</p>
          </div>
        </div>

        <div className="mt-4 flex gap-2">
          <button
            onClick={print}
            disabled={!dataUrl}
            className="flex-1 rounded-lg bg-marigold-500 hover:bg-marigold-400 disabled:opacity-60 px-4 py-2.5 text-sm font-display font-bold text-pine-950 transition-all shadow-[0_3px_0_rgba(0,0,0,0.3)]"
          >
            Print · છાપો
          </button>
          <button onClick={onClose} className="rounded-lg border border-pine-600 px-4 py-2.5 text-sm font-semibold text-cream-100 hover:bg-pine-800 transition-colors">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export function QrPanel() {
  const [preview, setPreview] = useState<ShopZone | null>(null);

  return (
    <div className="anim-fade-up">
      <div className="rounded-xl border border-pine-600 bg-pine-850/60 px-4 py-3 mb-5 flex items-start gap-2.5">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-marigold-400 shrink-0 mt-0.5" aria-hidden>
          <rect x="3" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" />
          <path d="M14 14h3v3h-3zM21 14v.01M14 21v.01M17.5 17.5H21V21h-3.5z" />
        </svg>
        <p className="text-[12.5px] text-pine-200 leading-snug">
          Print one label per rack and stick it on the physical shop. Workers scan it with
          <strong className="text-leaf-400"> “I&apos;m here”</strong> to get a walking route. Codes only ever
          contain the location — nothing sensitive — and stay valid forever.
          <span className="block text-pine-400 mt-0.5">
            દરેક રેક પર એક લેબલ ચોંટાડો — કોડમાં ફક્ત જગ્યા હોય છે.
          </span>
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {SHOP_ZONES.map((z) => (
          <QrCard key={z.id} zone={z} onPreview={setPreview} />
        ))}
      </div>

      {preview && <PrintLabel zone={preview} onClose={() => setPreview(null)} />}
    </div>
  );
}

/* keep tree-shaking honest */
export { qrPayloadFor };
