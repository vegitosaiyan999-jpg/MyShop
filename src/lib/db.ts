/**
 * Persistent storage for the twin (IndexedDB).
 *
 * Stores:
 *   products — Product records (keyPath: id)
 *   media    — image blobs: "img:<productId>" and "zone:<zoneId>"
 *   meta     — seeding flags
 *
 * Every write bumps a version key in localStorage, which lets other open
 * tabs (worker page + admin) refresh instantly via the `storage` event.
 */
import { useEffect, useState, useCallback } from "react";
import type { Product, ProductInput } from "../types";

const DB_NAME = "hot-shop-twin";
const DB_VERSION = 1;
const CHANGE_EVT = "hot-twin-change";
const VERSION_KEY = "hot-twin-v";

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains("products"))
          db.createObjectStore("products", { keyPath: "id" });
        if (!db.objectStoreNames.contains("media"))
          db.createObjectStore("media", { keyPath: "key" });
        if (!db.objectStoreNames.contains("meta"))
          db.createObjectStore("meta", { keyPath: "key" });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  return dbPromise;
}

async function withStore<T>(
  store: string,
  mode: IDBTransactionMode,
  fn: (s: IDBObjectStore) => IDBRequest,
): Promise<T> {
  const db = await openDb();
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction(store, mode);
    const req = fn(tx.objectStore(store));
    req.onsuccess = () => resolve(req.result as T);
    req.onerror = () => reject(req.error);
  });
}

const getAllRecs = <T,>(store: string) =>
  withStore<T[]>(store, "readonly", (s) => s.getAll());
const getRec = <T,>(store: string, key: string) =>
  withStore<T | undefined>(store, "readonly", (s) => s.get(key));
const putRec = (store: string, value: unknown) =>
  withStore(store, "readwrite", (s) => s.put(value));
const delRec = (store: string, key: string) =>
  withStore(store, "readwrite", (s) => s.delete(key));

/* ---------------- change signalling ---------------- */

function bump() {
  try {
    localStorage.setItem(VERSION_KEY, String(Date.now()));
  } catch {
    /* private mode — same-tab events still fire */
  }
  window.dispatchEvent(new Event(CHANGE_EVT));
}

export function onDbChange(cb: () => void): () => void {
  const local = () => cb();
  const cross = (e: StorageEvent) => {
    if (e.key === VERSION_KEY) cb();
  };
  window.addEventListener(CHANGE_EVT, local);
  window.addEventListener("storage", cross);
  return () => {
    window.removeEventListener(CHANGE_EVT, local);
    window.removeEventListener("storage", cross);
  };
}

/* ---------------- seed data (small sample — admin adds the real stock) ---------------- */

interface MediaRec {
  key: string;
  blob?: Blob;
  url?: string;
}

const SAMPLE: Product[] = [
  { id: "pulse-mango", name: "Pulse Mango", nameGu: "પલ્સ મેંગો", aliases: ["Pulse", "Pulse Keri", "Mango Pulse", "પલ્સ કેરી"], category: "candy", zoneId: "candy-section", shelfId: "middle", notes: "ખૂબ ચાલે છે — સ્ટોક જલદી ખાલી થાય", hasImage: false, updatedAt: 0 },
  { id: "pulse-orange", name: "Pulse Orange", nameGu: "પલ્સ ઓરેન્જ", aliases: ["Pulse"], category: "candy", zoneId: "candy-section", shelfId: "bottom", hasImage: false, updatedAt: 0 },
  { id: "alpenliebe", name: "Alpenliebe Toffee", nameGu: "આલ્પેનલીબી ટૉફી", aliases: ["Alpenliebe"], category: "candy", zoneId: "candy-section", shelfId: "upper", hasImage: false, updatedAt: 0 },
  { id: "mango-bite", name: "Mango Bite", nameGu: "મેંગો બાઇટ", aliases: ["Bite", "મેંગો બાઈટ"], category: "candy", zoneId: "candy-section", shelfId: "top", hasImage: false, updatedAt: 0 },
  { id: "kitkat", name: "KitKat", nameGu: "કિટકેટ", aliases: ["Kit Kat", "Kitkat 4F"], category: "chocolate", zoneId: "chocolate-section", shelfId: "upper", notes: "ફ્રિજમાં ના રાખવું", hasImage: false, updatedAt: 0 },
  { id: "perk", name: "Perk", nameGu: "પર્ક", aliases: [], category: "chocolate", zoneId: "chocolate-section", shelfId: "middle", hasImage: false, updatedAt: 0 },
  { id: "dairy-milk", name: "Cadbury Dairy Milk", nameGu: "ડેરી મિલ્ક", aliases: ["Dairy Milk", "Dairy", "Cadbury", "Dairy Milk Chocolate"], category: "chocolate", zoneId: "chocolate-section", shelfId: "middle", hasImage: false, updatedAt: 0 },
  { id: "parle-g", name: "Parle-G", nameGu: "પાર્લે-જી", aliases: ["Parle", "Parleg", "પાર્લે જી"], category: "biscuit", zoneId: "biscuit-section", shelfId: "middle", hasImage: false, updatedAt: 0 },
  { id: "good-day", name: "Good Day Cashew", nameGu: "ગુડ ડે કાજુ", aliases: ["Good Day"], category: "biscuit", zoneId: "biscuit-section", shelfId: "bottom", hasImage: false, updatedAt: 0 },
  { id: "aloo-bhujia", name: "Haldiram Aloo Bhujia", nameGu: "હલ્દીરામ આલુભૂજિયું", aliases: ["Bhujia", "Haldiram", "ભૂજિયું"], category: "namkeen", zoneId: "left-side-rack", shelfId: "mid-strip", hasImage: false, updatedAt: 0 },
  { id: "ratlami-sev", name: "Ratlami Sev", nameGu: "રતલામી સેવ", aliases: ["Ratlami"], category: "namkeen", zoneId: "left-side-rack", shelfId: "top-strip", hasImage: false, updatedAt: 0 },
  { id: "maggi", name: "Maggi Noodles", nameGu: "મેગી નૂડલ્સ", aliases: ["Maggi", "2 Minute", "2min", "મેગી"], category: "instant", zoneId: "right-side-rack", shelfId: "middle", hasImage: false, updatedAt: 0 },
  { id: "thums-up", name: "Thums Up 750ml", nameGu: "થમ્સ અપ", aliases: ["Thums Up", "Cold Drink"], category: "cold-drink", zoneId: "cold-drink-fridge", shelfId: "top-row", hasImage: false, updatedAt: 0 },
  { id: "fortune-oil", name: "Fortune Oil 1L", nameGu: "ફોર્ચ્યુન તેલ", aliases: ["Fortune", "સનફ્લાવર તેલ"], category: "grocery", zoneId: "back-storage-rack", shelfId: "oil-tins", hasImage: false, updatedAt: 0 },
  { id: "toor-dal", name: "Toor Dal 1kg", nameGu: "તુવેર દાળ", aliases: ["Toor", "તુવેર"], category: "grocery", zoneId: "back-storage-rack", shelfId: "grocery", hasImage: false, updatedAt: 0 },
  { id: "chakki-atta", name: "Chakki Atta 10kg", nameGu: "ચક્કીનો લોટ", aliases: ["Atta", "લોટ"], category: "grocery", zoneId: "floor-storage", shelfId: "atta", hasImage: false, updatedAt: 0 },
  { id: "madhur-sugar", name: "Madhur Sugar 5kg", nameGu: "ખાંડ", aliases: ["Sugar", "Cheeni", "ચીની", "ખાંડ"], category: "grocery", zoneId: "floor-storage", shelfId: "sacks", hasImage: false, updatedAt: 0 },
];

/* Reference photos (Phase-14 location photos). Remote URLs seed the media
   store once; admins can replace/remove them — local uploads win offline. */
const SEED_ZONE_IMAGES: Array<[string, string]> = [
  ["zone:candy-section", "https://image.qwenlm.ai/generated-images/d45a7acd-4879-4252-8cdf-f29c1f034dc6/_result.png"],
  ["zone:right-side-rack", "https://image.qwenlm.ai/generated-images/069b315f-cd97-43cd-8c2d-02358ca3d7db/_result.png"],
];

async function ensureSeed() {
  const seeded = await getRec<{ key: string }>("meta", "seeded-v1");
  if (seeded) return;
  for (const p of SAMPLE) await putRec("products", { ...p, updatedAt: Date.now() });
  /* Reference photos seed as URLs (no CORS needed for display).
     An admin-uploaded blob in the same record always takes precedence. */
  for (const [key, url] of SEED_ZONE_IMAGES) {
    const rec: MediaRec = { key, url };
    await putRec("media", rec);
  }
  await putRec("meta", { key: "seeded-v1", at: Date.now() });
  bump();
}

/* ---------------- object-url cache ---------------- */

const urlCache = new Map<string, string>();
const objectUrlFor = (key: string, blob: Blob): string => {
  const cached = urlCache.get(key);
  if (cached) return cached;
  const url = URL.createObjectURL(blob);
  urlCache.set(key, url);
  return url;
};
const forgetUrl = (key: string) => {
  const cached = urlCache.get(key);
  if (cached) {
    URL.revokeObjectURL(cached);
    urlCache.delete(key);
  }
};

/* ---------------- products API ---------------- */

export async function listProducts(): Promise<Product[]> {
  await ensureSeed();
  const all = await getAllRecs<Product>("products");
  return all.sort((a, b) => a.name.localeCompare(b.name));
}

/** Trim, de-duplicate (case-insensitively) and drop empty aliases. */
export function cleanAliases(list: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of list) {
    const t = raw.trim();
    if (!t) continue;
    const k = t.toLowerCase();
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(t);
  }
  return out;
}

const slug = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\u0A80-\u0AFF]+/gi, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40) || "product";

export async function saveProduct(
  input: ProductInput,
  opts: { id?: string; imageBlob?: Blob | null; removeImage?: boolean } = {},
): Promise<Product> {
  await ensureSeed();
  const id = opts.id ?? `${slug(input.name)}-${Math.random().toString(36).slice(2, 7)}`;
  let hasImage = false;
  if (opts.id) {
    const existing = await getRec<Product>("products", opts.id);
    hasImage = existing?.hasImage ?? false;
  }
  const mediaKey = `img:${id}`;
  if (opts.removeImage) {
    await delRec("media", mediaKey);
    forgetUrl(mediaKey);
    hasImage = false;
  } else if (opts.imageBlob) {
    await putRec("media", { key: mediaKey, blob: opts.imageBlob } satisfies MediaRec);
    forgetUrl(mediaKey);
    hasImage = true;
  }
  const rec: Product = {
    ...input,
    name: input.name.trim(),
    aliases: cleanAliases(input.aliases ?? []),
    id,
    hasImage,
    updatedAt: Date.now(),
  };
  await putRec("products", rec);
  bump();
  return rec;
}

export async function deleteProduct(id: string): Promise<void> {
  await delRec("products", id);
  await delRec("media", `img:${id}`);
  forgetUrl(`img:${id}`);
  bump();
}

export async function productImageUrl(id: string): Promise<string | null> {
  const rec = await getRec<MediaRec>("media", `img:${id}`);
  if (!rec) return null;
  if (rec.blob) return objectUrlFor(`img:${id}`, rec.blob);
  return rec.url ?? null;
}

/* ---------------- zone reference images API ---------------- */

export async function setZoneImage(zoneId: string, blob: Blob): Promise<void> {
  const key = `zone:${zoneId}`;
  await putRec("media", { key, blob } satisfies MediaRec);
  forgetUrl(key);
  bump();
}

export async function deleteZoneImage(zoneId: string): Promise<void> {
  const key = `zone:${zoneId}`;
  await delRec("media", key);
  forgetUrl(key);
  bump();
}

export async function zoneImageUrl(zoneId: string): Promise<string | null> {
  const rec = await getRec<MediaRec>("media", `zone:${zoneId}`);
  if (!rec) return null;
  if (rec.blob) return objectUrlFor(`zone:${zoneId}`, rec.blob);
  return rec.url ?? null;
}

/* ---------------- image helpers ---------------- */

/** Downscale an upload to ≤ max px and re-encode as JPEG to keep the DB small. */
export function fileToBlob(file: File, max = 900): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        URL.revokeObjectURL(url);
        resolve(file);
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      canvas.toBlob(
        (b) => (b ? resolve(b) : resolve(file)),
        "image/jpeg",
        0.82,
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("image-load-failed"));
    };
    img.src = url;
  });
}

/* ---------------- react hooks ---------------- */

export function useProducts() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState(false);

  const reload = useCallback(() => {
    listProducts()
      .then((ps) => {
        setProducts(ps);
        setError(false);
      })
      .catch(() => setError(true));
  }, []);

  useEffect(() => {
    reload();
    return onDbChange(reload);
  }, [reload]);

  return { products, error, reload };
}

export function useZoneImage(zoneId: string | null) {
  const [url, setUrl] = useState<string | null>(null);

  const reload = useCallback(() => {
    if (!zoneId) {
      setUrl(null);
      return;
    }
    let live = true;
    zoneImageUrl(zoneId).then((u) => {
      if (live) setUrl(u);
    });
    return () => {
      live = false;
    };
  }, [zoneId]);

  useEffect(() => {
    const cleanup = reload();
    const off = onDbChange(reload);
    return () => {
      off();
      cleanup?.();
    };
  }, [reload]);

  return url;
}
