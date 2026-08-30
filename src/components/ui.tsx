import {
  Component,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { fileToBlob } from "../lib/db";

/* ================= toasts ================= */

interface ToastMsg {
  id: number;
  text: string;
  kind: "ok" | "err" | "info";
}

const listeners = new Set<(t: ToastMsg) => void>();
let toastSeq = 1;

export function toast(text: string, kind: ToastMsg["kind"] = "ok") {
  const t = { id: toastSeq++, text, kind };
  listeners.forEach((fn) => fn(t));
}

export function Toasts() {
  const [items, setItems] = useState<ToastMsg[]>([]);
  useEffect(() => {
    const fn = (t: ToastMsg) => {
      setItems((xs) => [...xs.slice(-3), t]);
      setTimeout(() => setItems((xs) => xs.filter((x) => x.id !== t.id)), 3800);
    };
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  }, []);
  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[70] flex flex-col items-center gap-2 pointer-events-none px-4 w-full max-w-md">
      {items.map((t) => (
        <div
          key={t.id}
          className={`toast-in w-full rounded-lg border px-3.5 py-2.5 text-sm shadow-xl backdrop-blur-sm ${
            t.kind === "ok"
              ? "bg-leaf-600/95 border-leaf-400 text-cream-50"
              : t.kind === "err"
                ? "bg-chili-600/95 border-chili-400 text-cream-50"
                : "bg-pine-800/95 border-pine-600 text-cream-100"
          }`}
        >
          {t.text}
        </div>
      ))}
    </div>
  );
}

/* ================= error boundary ================= */

export class ErrorBoundary extends Component<
  { message?: string; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) {
      return (
        <div className="h-full grid place-items-center p-6">
          <div className="max-w-sm w-full rounded-xl border border-pine-600 bg-pine-900 p-6 text-center anim-pop">
            <div className="mx-auto mb-3 grid place-items-center w-12 h-12 rounded-full bg-chili-500/15 text-chili-400">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                <path d="M12 9v4M12 17h.01" />
              </svg>
            </div>
            <h2 className="font-display font-bold text-cream-50 text-lg">
              {this.props.message ?? "Something went wrong."}
            </h2>
            <p className="mt-1 text-sm text-pine-300">
              કંઈક ભૂલ થઈ — ફરી પ્રયાસ કરો.
            </p>
            <button
              onClick={() => this.setState({ failed: false })}
              className="mt-4 rounded-lg bg-marigold-500 hover:bg-marigold-400 text-pine-950 font-display font-bold px-5 py-2.5 transition-colors shadow-[0_3px_0_rgba(0,0,0,0.3)]"
            >
              Try Again · ફરી પ્રયાસ
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

/* ================= confirm dialog ================= */

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Delete",
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  message: ReactNode;
  confirmLabel?: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onCancel]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] grid place-items-center p-4">
      <div className="absolute inset-0 bg-black/60 anim-fade-in" onClick={onCancel} />
      <div className="relative w-full max-w-sm rounded-xl border border-pine-600 bg-pine-900 p-5 anim-pop shadow-2xl">
        <h3 className="font-display font-bold text-cream-50 text-lg">{title}</h3>
        <div className="mt-2 text-sm text-pine-200 leading-snug">{message}</div>
        <div className="mt-5 flex gap-2 justify-end">
          <button
            autoFocus
            onClick={onCancel}
            className="rounded-lg border border-pine-600 px-4 py-2.5 text-sm font-semibold text-cream-100 hover:bg-pine-800 transition-colors"
          >
            Cancel · રહેવા દો
          </button>
          <button
            onClick={onConfirm}
            className="rounded-lg bg-chili-500 hover:bg-chili-400 px-4 py-2.5 text-sm font-bold text-cream-50 transition-colors shadow-[0_3px_0_rgba(0,0,0,0.35)]"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ================= form primitives ================= */

export function Field({
  label,
  gu,
  children,
  optional,
}: {
  label: string;
  gu?: string;
  children: ReactNode;
  optional?: boolean;
}) {
  return (
    <label className="block">
      <span className="flex items-baseline gap-1.5 mb-1">
        <span className="text-[12.5px] font-bold text-cream-100">{label}</span>
        {gu && <span className="text-[11.5px] text-pine-300">{gu}</span>}
        {optional && (
          <span className="ml-auto text-[10px] uppercase tracking-wider text-pine-400">
            optional
          </span>
        )}
      </span>
      {children}
    </label>
  );
}

export const inputCls =
  "w-full rounded-lg border border-pine-600 bg-pine-950/70 px-3 py-2.5 text-sm text-cream-100 placeholder:text-pine-400 outline-none focus:border-marigold-500/70 focus:ring-2 focus:ring-marigold-500/20 transition-colors";

export const selectCls = inputCls + " appearance-none";

/* ================= image picker ================= */

export function ImageField({
  label,
  gu,
  url,
  onBlob,
  onClear,
}: {
  label: string;
  gu?: string;
  url: string | null;
  onBlob: (b: Blob) => void;
  onClear: () => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const handleFile = async (f: File | undefined) => {
    if (!f) return;
    setBusy(true);
    try {
      onBlob(await fileToBlob(f, 720));
    } catch {
      toast("Image could not be read — try another file.", "err");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <Field label={label} gu={gu} optional>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
      {url ? (
        <div className="relative rounded-lg overflow-hidden border border-pine-600 group">
          <img src={url} alt="" className="w-full h-32 object-cover" />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="rounded-md bg-pine-900/90 border border-pine-600 px-3 py-1.5 text-xs font-semibold text-cream-100 hover:border-marigold-500 transition-colors"
            >
              Replace
            </button>
            <button
              type="button"
              onClick={onClear}
              className="rounded-md bg-chili-600/90 px-3 py-1.5 text-xs font-bold text-cream-50 hover:bg-chili-500 transition-colors"
            >
              Remove
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={busy}
          className="w-full h-24 rounded-lg border-2 border-dashed border-pine-600 hover:border-marigold-500/60 grid place-items-center gap-1 text-pine-300 hover:text-marigold-300 transition-colors"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <path d="M21 15l-5-5L5 21" />
          </svg>
          <span className="text-xs font-semibold">
            {busy ? "Processing…" : "Upload photo · ફોટો મૂકો"}
          </span>
        </button>
      )}
    </Field>
  );
}

/* ================= photo lightbox (workers + admin) ================= */

export interface LightboxData {
  src: string;
  title: string;
  subtitle?: string;
}

export function Lightbox({ data, onClose }: { data: LightboxData; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={data.title}
    >
      <div className="absolute inset-0 bg-black/85 anim-fade-in" onClick={onClose} />
      <figure className="relative w-full sm:max-w-3xl anim-pop">
        <div className="relative bg-pine-950 rounded-t-2xl sm:rounded-2xl border border-pine-600 overflow-hidden shadow-2xl">
          <img
            src={data.src}
            alt={data.title}
            loading="lazy"
            className="w-full max-h-[72vh] object-contain bg-pine-950"
          />
          <button
            onClick={onClose}
            aria-label="Close photo · બંધ કરો"
            className="absolute top-2.5 right-2.5 grid place-items-center w-10 h-10 rounded-full bg-pine-950/85 border border-pine-600 text-cream-100 hover:text-marigold-300 hover:border-marigold-500/70 transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <figcaption className="px-4 py-3 rounded-b-2xl sm:rounded-b-xl bg-pine-900/95 sm:bg-pine-900 border-x border-b border-pine-600 sm:border">
          <p className="font-display font-bold text-cream-50 leading-tight">{data.title}</p>
          {data.subtitle && (
            <p className="text-[12.5px] text-pine-300 mt-0.5 leading-snug">{data.subtitle}</p>
          )}
        </figcaption>
      </figure>
    </div>
  );
}
