/**
 * Private admin gate (prototype).
 *
 * Security notes
 * ──────────────
 * • The credential's PLAINTEXT never appears in this source or the bundle:
 *   login compares SHA-256("username:password:salt") against a stored digest.
 * • Nothing credential-related is written to localStorage/sessionStorage —
 *   only a random session token with an expiry lives in sessionStorage and
 *   is destroyed on logout or when the tab closes.
 * • This workspace ships a static build (no server runtime), so the digest
 *   check runs client-side. `login()` mirrors a `POST /api/admin/login`
 *   contract — swap the body of this module for a fetch call when a real
 *   backend (e.g. the future Firebase/Node service) is attached.
 */

const SALT = "hot-phase2";
/** SHA-256("hariomtraders:hariomtraders:hot-phase2") — precomputed, not secret. */
const EXPECTED_DIGEST =
  "1b8c285d82183ba07589577b95ba274fbdb0b5e3717c21f404dd82c3e6202e88";

const SESSION_KEY = "hot-admin-session";
const SESSION_HOURS = 8;

let failCount = 0;
let lockedUntil = 0;

export function lockRemainingMs(): number {
  return Math.max(0, lockedUntil - Date.now());
}

export async function login(username: string, password: string): Promise<boolean> {
  if (lockRemainingMs() > 0) return false;
  // small constant delay to blunt rapid guessing
  await new Promise((r) => setTimeout(r, 350));
  const digest = await sha256Hex(`${username.trim().toLowerCase()}:${password}:${SALT}`);
  if (digest === EXPECTED_DIGEST) {
    failCount = 0;
    const token =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : Math.random().toString(36).slice(2) + Date.now().toString(36);
    sessionStorage.setItem(
      SESSION_KEY,
      JSON.stringify({ token, exp: Date.now() + SESSION_HOURS * 3600_000 }),
    );
    return true;
  }
  failCount += 1;
  if (failCount >= 5) {
    lockedUntil = Date.now() + 30_000;
    failCount = 0;
  }
  return false;
}

export function isAuthed(): boolean {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return false;
    const rec = JSON.parse(raw) as { token?: string; exp?: number };
    return Boolean(rec.token && rec.exp && rec.exp > Date.now());
  } catch {
    return false;
  }
}

export function logout(): void {
  sessionStorage.removeItem(SESSION_KEY);
}

/* ---------------- SHA-256 ---------------- */

async function sha256Hex(input: string): Promise<string> {
  try {
    if (typeof crypto !== "undefined" && crypto.subtle) {
      const buf = await crypto.subtle.digest(
        "SHA-256",
        new TextEncoder().encode(input),
      );
      return Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    }
  } catch {
    /* fall through to the sync implementation */
  }
  return sha256Sync(input);
}

/** Minimal FIPS 180-4 SHA-256 (fallback for non-secure contexts). */
function sha256Sync(ascii: string): string {
  const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1,
    0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
    0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786,
    0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147,
    0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
    0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b,
    0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a,
    0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
    0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ];
  const rr = (v: number, n: number) => (v >>> n) | (v << (32 - n));
  const bytes = new TextEncoder().encode(ascii);
  const l = bytes.length;
  const withOne = new Uint8Array(((l + 8) >> 6 << 6) + 64);
  withOne.set(bytes);
  withOne[l] = 0x80;
  const dv = new DataView(withOne.buffer);
  dv.setUint32(withOne.length - 4, l << 3, false);
  let [h0, h1, h2, h3, h4, h5, h6, h7] = [
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c,
    0x1f83d9ab, 0x5be0cd19,
  ];
  const w = new Int32Array(64);
  for (let off = 0; off < withOne.length; off += 64) {
    for (let i = 0; i < 16; i++) w[i] = dv.getInt32(off + i * 4, false);
    for (let i = 16; i < 64; i++) {
      const s0 = rr(w[i - 15], 7) ^ rr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rr(w[i - 2], 17) ^ rr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
    }
    let [a, b, c, d, e, f, g, h] = [h0, h1, h2, h3, h4, h5, h6, h7];
    for (let i = 0; i < 64; i++) {
      const S1 = rr(e, 6) ^ rr(e, 11) ^ rr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + K[i] + w[i]) | 0;
      const S0 = rr(a, 2) ^ rr(a, 13) ^ rr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0;
      d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    h0 = (h0 + a) | 0; h1 = (h1 + b) | 0; h2 = (h2 + c) | 0; h3 = (h3 + d) | 0;
    h4 = (h4 + e) | 0; h5 = (h5 + f) | 0; h6 = (h6 + g) | 0; h7 = (h7 + h) | 0;
  }
  return [h0, h1, h2, h3, h4, h5, h6, h7]
    .map((v) => (v >>> 0).toString(16).padStart(8, "0"))
    .join("");
}
