import { useRef, useState } from "react";
import type { ShopZone } from "../types";
import { SHOP_ZONES } from "../data/zones";
import { deleteZoneImage, fileToBlob, setZoneImage, useZoneImage } from "../lib/db";
import { ConfirmDialog, toast } from "../components/ui";

function ZoneImageCard({ zone, onAskRemove }: { zone: ShopZone; onAskRemove: (z: ShopZone) => void }) {
  const url = useZoneImage(zone.id);
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const replace = async (f: File | undefined) => {
    if (!f) return;
    setBusy(true);
    try {
      await setZoneImage(zone.id, await fileToBlob(f, 960));
      toast(`Photo updated — ${zone.name}.`);
    } catch {
      toast("Upload failed — try another image.", "err");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="rounded-xl border border-pine-600 bg-pine-900/70 overflow-hidden">
      <div className="relative h-36 bg-pine-950">
        {url ? (
          <img src={url} alt={`${zone.name} reference`} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full grid place-items-center text-pine-400">
            <div className="text-center">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="mx-auto" aria-hidden>
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <path d="M21 15l-5-5L5 21" />
              </svg>
              <p className="text-[11px] mt-1 font-semibold">No photo yet</p>
            </div>
          </div>
        )}
        <span
          className="absolute top-2 left-2 inline-flex items-center gap-1.5 rounded-full bg-pine-950/85 border border-pine-600 px-2 py-0.5 text-[10.5px] font-bold text-cream-100"
        >
          <span className="w-2 h-2 rounded-full" style={{ background: zone.accent }} />
          {zone.nameGu}
        </span>
      </div>
      <div className="p-3">
        <p className="text-sm font-display font-bold text-cream-50 leading-tight">{zone.name}</p>
        <p className="text-[11px] text-pine-400 font-mono mt-0.5">{zone.id}</p>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => replace(e.target.files?.[0])}
        />
        <div className="mt-2.5 flex gap-1.5">
          <button
            onClick={() => fileRef.current?.click()}
            disabled={busy}
            className="flex-1 rounded-lg bg-marigold-500 hover:bg-marigold-400 disabled:opacity-60 px-3 py-2 text-xs font-display font-bold text-pine-950 transition-all shadow-[0_2px_0_rgba(0,0,0,0.3)]"
          >
            {busy ? "Saving…" : url ? "Replace Image" : "Upload Image"}
          </button>
          {url && (
            <button
              onClick={() => onAskRemove(zone)}
              className="rounded-lg border border-chili-500/50 px-3 py-2 text-xs font-bold text-chili-400 hover:bg-chili-600 hover:text-cream-50 transition-colors"
            >
              Remove
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function ShopImagesPanel() {
  const [toRemove, setToRemove] = useState<ShopZone | null>(null);
  const [removing, setRemoving] = useState(false);

  const confirm = async () => {
    if (!toRemove) return;
    setRemoving(true);
    try {
      await deleteZoneImage(toRemove.id);
      toast(`Photo removed — ${toRemove.name}.`, "info");
    } catch {
      toast("Could not remove the photo.", "err");
    } finally {
      setRemoving(false);
      setToRemove(null);
    }
  };

  return (
    <div className="anim-fade-up">
      <div className="rounded-xl border border-pine-600 bg-pine-850/60 px-4 py-3 mb-5 flex items-start gap-2.5">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="text-marigold-400 shrink-0 mt-0.5" aria-hidden>
          <circle cx="12" cy="12" r="10" />
          <path d="M12 16v-4M12 8h.01" />
        </svg>
        <p className="text-[12.5px] text-pine-200 leading-snug">
          Reference photos of the real shop — one per section. Workers may see these beside
          the 3D location in a future phase. Uploading never changes the 3D model.
          <span className="block text-pine-400 mt-0.5">
            દરેક વિભાગનો ખરો ફોટો — 3D મોડેલ બદલાશે નહીં.
          </span>
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {SHOP_ZONES.map((z) => (
          <ZoneImageCard key={z.id} zone={z} onAskRemove={setToRemove} />
        ))}
      </div>

      <ConfirmDialog
        open={!!toRemove}
        title="Remove photo?"
        message={
          <>
            Remove the reference photo of{" "}
            <strong className="text-cream-50">{toRemove?.name}</strong>? You can upload a new
            one anytime.
          </>
        }
        confirmLabel={removing ? "Removing…" : "Remove · કાઢો"}
        onCancel={() => setToRemove(null)}
        onConfirm={confirm}
      />
    </div>
  );
}
