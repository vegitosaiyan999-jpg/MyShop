import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { isAuthed, lockRemainingMs, login, logout } from "../auth/gate";
import { inputCls } from "../components/ui";
import { ProductsPanel } from "./ProductsPanel";
import { ShopImagesPanel } from "./ShopImagesPanel";
import { QrPanel } from "./QrPanel";

type Tab = "products" | "images" | "qr";

function AdminLogin({ onLogin }: { onLogin: () => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shake, setShake] = useState(0);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setError(null);
    const lockMs = lockRemainingMs();
    if (lockMs > 0) {
      setError(`Too many attempts — wait ${Math.ceil(lockMs / 1000)}s.`);
      return;
    }
    setBusy(true);
    const ok = await login(username, password);
    setBusy(false);
    if (ok) {
      onLogin();
    } else {
      setError("ખોટું યુઝરનેમ કે પાસવર્ડ — wrong username or password.");
      setShake((n) => n + 1);
    }
  };

  return (
    <div className="min-h-full grid place-items-center p-4">
      <div
        key={shake}
        className={`w-full max-w-sm rounded-xl border border-pine-600 bg-pine-900 p-6 shadow-2xl anim-pop ${
          shake ? "anim-shake" : ""
        }`}
      >
        <div className="flex items-center gap-3">
          <div className="grid place-items-center w-10 h-10 rounded-lg bg-marigold-500 text-pine-950">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <rect x="4" y="11" width="16" height="10" rx="2" />
              <path d="M8 11V7a4 4 0 0 1 8 0v4" />
            </svg>
          </div>
          <div>
            <h1 className="font-display font-bold text-cream-50 leading-tight">
              Admin Login
            </h1>
            <p className="text-xs text-pine-300">ખાનગી પેનલ · Private — staff only</p>
          </div>
        </div>

        <form onSubmit={submit} className="mt-5 space-y-3">
          <div>
            <label className="block text-[12.5px] font-bold text-cream-100 mb-1">
              Username · યુઝરનેમ
            </label>
            <input
              className={inputCls}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              autoFocus
              required
            />
          </div>
          <div>
            <label className="block text-[12.5px] font-bold text-cream-100 mb-1">
              Password · પાસવર્ડ
            </label>
            <div className="relative">
              <input
                className={inputCls + " pr-16"}
                type={show ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                onClick={() => setShow((v) => !v)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[11px] font-bold text-pine-300 hover:text-marigold-300 px-2 py-1 transition-colors"
              >
                {show ? "HIDE" : "SHOW"}
              </button>
            </div>
          </div>
          {error && (
            <p className="rounded-lg border border-chili-500/40 bg-chili-600/10 px-3 py-2 text-[12.5px] text-chili-400">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-lg bg-marigold-500 hover:bg-marigold-400 disabled:opacity-60 text-pine-950 font-display font-bold py-3 transition-all shadow-[0_3px_0_rgba(0,0,0,0.3)] active:scale-[0.99]"
          >
            {busy ? "Checking…" : "Login · લૉગિન"}
          </button>
        </form>

        <details className="mt-4 text-[11.5px] text-pine-300">
          <summary className="cursor-pointer select-none hover:text-marigold-300 transition-colors">
            Prototype credentials
          </summary>
          <p className="mt-1.5 rounded-lg border border-dashed border-pine-600 px-3 py-2 font-mono">
            hariomtraders / hariomtraders
          </p>
          <p className="mt-1.5 text-pine-400">
            Verified as a salted SHA-256 digest — the plaintext secret is never
            stored in this app. Swap for a server endpoint in production.
          </p>
        </details>

        <Link
          to="/"
          className="mt-4 flex items-center justify-center gap-1.5 text-[12.5px] font-semibold text-pine-300 hover:text-marigold-300 transition-colors"
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M15 6l-6 6 6 6" />
          </svg>
          Back to shop twin · દુકાન પર પાછા
        </Link>
      </div>
    </div>
  );
}

export function AdminPage() {
  const [authed, setAuthed] = useState(isAuthed);
  const [tab, setTab] = useState<Tab>("products");

  if (!authed) return <AdminLogin onLogin={() => setAuthed(true)} />;

  return (
    <div className="min-h-full flex flex-col">
      <header className="sticky top-0 z-40 border-b border-pine-700 bg-pine-900/95 backdrop-blur">
        <div className="max-w-5xl mx-auto px-4">
          <div className="flex items-center gap-3 h-14">
            <div className="grid place-items-center w-8 h-8 rounded-lg bg-chili-500 text-cream-50">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6z" />
              </svg>
            </div>
            <div className="min-w-0">
              <h1 className="font-display font-bold text-cream-50 text-[15px] leading-none truncate">
                HARI OM TRADERS — ADMIN
              </h1>
              <p className="text-[11px] text-pine-300 mt-0.5">
                ઇન્વેન્ટરી અને લોકેશન મેનેજમેન્ટ
              </p>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <Link
                to="/"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-pine-600 px-3 py-2 text-xs font-semibold text-cream-100 hover:border-marigold-500/70 hover:text-marigold-300 transition-colors"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M4 21V10l8-6 8 6v11" />
                </svg>
                Shop twin
              </Link>
              <button
                onClick={() => {
                  logout();
                  setAuthed(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-chili-600 hover:bg-chili-500 px-3 py-2 text-xs font-bold text-cream-50 transition-colors shadow-[0_2px_0_rgba(0,0,0,0.3)]"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <path d="M16 17l5-5-5-5M21 12H9" />
                </svg>
                Logout
              </button>
            </div>
          </div>
          <nav className="flex gap-1 -mb-px">
            {(
              [
                { id: "products", label: "Products", gu: "પ્રોડક્ટ" },
                { id: "images", label: "Shop Images", gu: "દુકાનના ફોટા" },
                { id: "qr", label: "Location QR Codes", gu: "લોકેશન QR" },
              ] as Array<{ id: Tab; label: string; gu: string }>
            ).map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`px-4 py-2.5 text-sm font-display font-bold border-b-2 transition-colors ${
                  tab === t.id
                    ? "border-marigold-500 text-marigold-300"
                    : "border-transparent text-pine-300 hover:text-cream-100"
                }`}
              >
                {t.label} <span className="text-[11px] font-body font-normal text-pine-400">{t.gu}</span>
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-5">
        {tab === "products" ? <ProductsPanel /> : tab === "images" ? <ShopImagesPanel /> : <QrPanel />}
      </main>
    </div>
  );
}
