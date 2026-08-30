import { useEffect, useRef, useState } from "react";
import jsQR from "jsqr";
import { parseLocationPayload } from "../lib/qr";
import { ZONE_BY_ID } from "../data/zones";
import { useShopStore } from "../store/useShopStore";

type ScanState = "starting" | "scanning" | "denied" | "unsupported" | "error";

/**
 * Full-screen camera QR scanner for "I'm here".
 * Decodes continuously with jsQR; closes itself once a valid shop-location
 * code is recognised. Every failure mode shows plain bilingual copy.
 */
export function ScannerModal({ onClose }: { onClose: () => void }) {
  const setHere = useShopStore((s) => s.setHere);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef(0);
  const [state, setState] = useState<ScanState>("starting");
  const [flash, setFlash] = useState<string | null>(null);

  const stopAll = () => {
    cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  };

  const tick = () => {
    const video = videoRef.current;
    if (video && video.readyState >= 2 && video.videoWidth > 0) {
      const canvas =
        canvasRef.current ?? (canvasRef.current = document.createElement("canvas"));
      const w = video.videoWidth;
      const h = video.videoHeight;
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (ctx) {
        ctx.drawImage(video, 0, 0, w, h);
        const img = ctx.getImageData(0, 0, w, h);
        const code = jsQR(img.data, w, h, { inversionAttempts: "dontInvert" });
        if (code?.data) {
          const zoneId = parseLocationPayload(code.data);
          if (zoneId) {
            const zone = ZONE_BY_ID.get(zoneId);
            stopAll();
            setHere(zoneId);
            setFlash(`${zone?.nameGu ?? zoneId} ✓`);
            window.setTimeout(onClose, 900);
            return; // success — stop the loop
          }
          setFlash("QR મળ્યો, પણ દુકાનની જગ્યા નથી · not a shop location code");
        }
      }
    }
    rafRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    let cancelled = false;

    const start = async () => {
      if (
        typeof navigator === "undefined" ||
        !navigator.mediaDevices?.getUserMedia ||
        typeof MediaStream === "undefined"
      ) {
        setState("unsupported");
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        const video = videoRef.current;
        if (!video) return;
        video.srcObject = stream;
        await video.play();
        setState("scanning");
        rafRef.current = requestAnimationFrame(tick);
      } catch {
        setState((prev) => (cancelled ? prev : "denied"));
      }
    };

    start();
    return () => {
      cancelled = true;
      stopAll();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="fixed inset-0 z-[65] bg-black/90 anim-fade-in" role="dialog" aria-modal="true" aria-label="Scan location QR code">
      <video ref={videoRef} playsInline muted className="absolute inset-0 w-full h-full object-cover" />

      {/* scan frame */}
      {state === "scanning" && (
        <div className="absolute inset-0 grid place-items-center pointer-events-none">
          <div className="relative w-[250px] h-[250px]">
            {(["top-0 left-0 border-t-4 border-l-4", "top-0 right-0 border-t-4 border-r-4", "bottom-0 left-0 border-b-4 border-l-4", "bottom-0 right-0 border-b-4 border-r-4"]).map((c) => (
              <span key={c} className={`absolute w-10 h-10 border-marigold-400 ${c}`} />
            ))}
            <span
              className="absolute left-2 right-2 h-0.5 bg-marigold-400/90 shadow-[0_0_12px_rgba(255,200,74,0.9)]"
              style={{ animation: "scanline 2s ease-in-out infinite" }}
            />
          </div>
        </div>
      )}

      {/* top bar */}
      <div className="absolute top-0 inset-x-0 flex items-center gap-3 p-4 bg-gradient-to-b from-black/80 to-transparent">
        <div className="min-w-0">
          <p className="font-display font-bold text-cream-50 text-lg leading-tight">
            સ્થાન સ્કેન કરો
          </p>
          <p className="text-xs text-cream-300/90">Scan the QR on your rack · I&apos;m here</p>
        </div>
        <button
          onClick={onClose}
          aria-label="Close scanner"
          className="ml-auto grid place-items-center w-11 h-11 rounded-full bg-pine-950/80 border border-pine-600 text-cream-100 hover:text-marigold-300 hover:border-marigold-500/70 transition-colors shrink-0"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      {/* status strip */}
      <div className="absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-black/85 to-transparent">
        {state === "starting" && (
          <p className="text-center text-sm text-cream-100">કેમેરા ચાલુ થાય છે… · starting camera</p>
        )}
        {state === "scanning" && (
          <>
            {flash && (
              <p key={flash} className="text-center text-[12.5px] font-semibold text-chili-400 mb-1.5 anim-fade-up">
                {flash}
              </p>
            )}
            <p className="text-center text-sm text-cream-100">
              રેક પરનો QR ફ્રેમમાં રાખો · point at the QR code
            </p>
          </>
        )}
        {state === "denied" && (
          <div className="max-w-sm mx-auto text-center rounded-xl border border-chili-500/50 bg-pine-950/90 p-4 anim-pop">
            <p className="text-sm font-semibold text-cream-50">
              Camera permission is required to scan the location QR code.
            </p>
            <p className="text-[12px] text-pine-300 mt-1">
              કેમેરાની પરવાનગી આપો — બ્રાઉઝર સેટિંગ્સમાં Allow કરો.
            </p>
            <div className="mt-3 flex gap-2 justify-center">
              <button
                onClick={() => {
                  setState("starting");
                  stopAll();
                  // re-run the start sequence
                  const v = videoRef.current;
                  navigator.mediaDevices
                    .getUserMedia({ video: { facingMode: "environment" }, audio: false })
                    .then((stream) => {
                      streamRef.current = stream;
                      if (v) {
                        v.srcObject = stream;
                        v.play();
                        setState("scanning");
                        rafRef.current = requestAnimationFrame(tick);
                      }
                    })
                    .catch(() => setState("denied"));
                }}
                className="rounded-lg bg-marigold-500 hover:bg-marigold-400 px-4 py-2.5 text-sm font-display font-bold text-pine-950 transition-all"
              >
                Try Again · ફરી
              </button>
              <button onClick={onClose} className="rounded-lg border border-pine-600 px-4 py-2.5 text-sm font-semibold text-cream-100 hover:bg-pine-800 transition-colors">
                Close
              </button>
            </div>
          </div>
        )}
        {state === "unsupported" && (
          <div className="max-w-sm mx-auto text-center rounded-xl border border-pine-600 bg-pine-950/90 p-4 anim-pop">
            <p className="text-sm font-semibold text-cream-50">
              QR scanning is not available on this device/browser.
            </p>
            <p className="text-[12px] text-pine-300 mt-1">
              આ ફોન પર QR સ્કેન નથી — try Chrome on Android, or ask at the counter.
            </p>
            <button onClick={onClose} className="mt-3 rounded-lg bg-marigold-500 hover:bg-marigold-400 px-4 py-2.5 text-sm font-display font-bold text-pine-950 transition-all">
              OK
            </button>
          </div>
        )}
        {state === "error" && (
          <p className="text-center text-sm text-chili-400">Something went wrong — close and try again.</p>
        )}
      </div>

      {/* success flash */}
      {flash && flash.includes("✓") && (
        <div className="absolute inset-0 grid place-items-center pointer-events-none">
          <div className="rounded-2xl bg-pine-950/95 border-2 border-leaf-400 px-8 py-6 text-center anim-pop shadow-2xl">
            <p className="text-leaf-400 text-sm font-bold uppercase tracking-widest">You are here</p>
            <p className="font-display font-bold text-2xl text-cream-50 mt-1">{flash.replace(" ✓", "")}</p>
          </div>
        </div>
      )}
    </div>
  );
}
