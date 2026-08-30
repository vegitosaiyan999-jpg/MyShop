/**
 * Tiny persistent search memory — localStorage only (no second database).
 * Both SearchPanel instances (sidebar + mobile) stay in sync through a
 * module-level version counter + useSyncExternalStore.
 */
import { useSyncExternalStore } from "react";

const RECENT_KEY = "hot-recent-v1";
const FREQ_KEY = "hot-freq-v1";
const MAX_RECENT = 8;

let version = 0;
const listeners = new Set<() => void>();
const emit = () => {
  version++;
  listeners.forEach((l) => l());
};
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
};
const snapshot = () => version;

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    emit();
  } catch {
    /* private mode etc. — memory is a nicety, never fatal */
  }
}

export function getRecent(): string[] {
  return read<string[]>(RECENT_KEY, []).slice(0, MAX_RECENT);
}

export function recordRecent(queryRaw: string) {
  const q = queryRaw.trim();
  if (q.length < 2) return;
  const rest = getRecent().filter((x) => x.toLowerCase() !== q.toLowerCase());
  write(RECENT_KEY, [q, ...rest].slice(0, MAX_RECENT));
}

export function getFreqCounts(): Record<string, number> {
  return read<Record<string, number>>(FREQ_KEY, {});
}

export function recordFrequent(productId: string) {
  const counts = getFreqCounts();
  counts[productId] = (counts[productId] ?? 0) + 1;
  write(FREQ_KEY, counts);
}

/** Re-renders the caller whenever recent/frequent data changes anywhere. */
export function useSearchMemoryVersion(): number {
  return useSyncExternalStore(subscribe, snapshot);
}
