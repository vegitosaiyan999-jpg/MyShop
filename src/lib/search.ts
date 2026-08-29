/**
 * Worker-facing product search (Phase 3).
 *
 * Matches, case-insensitively and partially, against:
 *   English name · Gujarati name · aliases (spoken names) · category · zone.
 * So "pulse man" → Pulse Mango, "dairy" → Cadbury Dairy Milk,
 * "પલ્સ" → પલ્સ મેંગો — whatever the worker actually says.
 */
import type { Product } from "../types";
import { categoryOf, getZone } from "../data/zones";

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();

export interface SearchResult {
  product: Product;
  score: number;
}

export function searchProducts(products: Product[], query: string): SearchResult[] {
  const q = norm(query);
  if (!q) return [];
  const words = q.split(" ").filter(Boolean);

  const scored: SearchResult[] = [];
  for (const p of products) {
    const zone = getZone(p.zoneId);
    const cat = categoryOf(p.category);
    const name = norm(p.name);
    const aliases = (p.aliases ?? []).map(norm).filter(Boolean);
    const hay = [
      p.name,
      p.nameGu ?? "",
      ...(p.aliases ?? []),
      cat.label,
      cat.labelGu,
      zone?.name ?? "",
      zone?.nameGu ?? "",
      ...(zone?.tags ?? []),
    ]
      .join(" ")
      .toLowerCase();
    const hayTokens = hay.split(/\s+/);

    let score = 0;
    if (name === q) score += 100; // exact official name
    else if (name.startsWith(q) && q.length >= 2) score += 70; // prefix
    if (aliases.some((a) => a === q)) score += 85; // exact spoken alias
    else if (q.length >= 2 && aliases.some((a) => a.startsWith(q))) score += 58; // alias prefix
    if (q.length >= 2 && hay.includes(q)) score += 40; // phrase anywhere
    // every typed word must appear (as prefix) somewhere
    const wordHits = words.filter((w) =>
      hayTokens.some((t) => t.startsWith(w) || t.includes(w)),
    );
    if (wordHits.length === words.length) score += words.length > 1 ? 55 : 25;
    else if (wordHits.length === 0) score = 0;
    else score += wordHits.length * 8;

    if (score > 0) scored.push({ product: p, score });
  }

  return scored
    .sort((a, b) => b.score - a.score || a.product.name.localeCompare(b.product.name))
    .slice(0, 14);
}

/* ------------------------------------------------------------------ */
/*  "Did you mean …" — lightweight typo recovery (no external service)  */
/* ------------------------------------------------------------------ */

/** Levenshtein distance with an early-exit ceiling (keeps it fast). */
function lev(a: string, b: string, max: number): number {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const dp: number[] = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0];
    dp[0] = i;
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j];
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
      if (dp[j] < rowMin) rowMin = dp[j];
    }
    if (rowMin > max) return max + 1;
  }
  return dp[b.length];
}

/**
 * Approximate candidates for a query that produced no results.
 * Returns up to 3 product names, closest typo-distance first.
 */
export function suggestProducts(products: Product[], query: string): string[] {
  const words = norm(query).split(" ").filter(Boolean);
  if (words.length === 0 || words.length > 3) return [];

  const candidates: Array<{ text: string; tokens: string[] }> = [];
  for (const p of products) {
    const zone = getZone(p.zoneId);
    const cat = categoryOf(p.category);
    const push = (raw: string) => {
      const n = norm(raw);
      if (n.length >= 3) candidates.push({ text: p.name, tokens: n.split(/\s+/) });
    };
    push(p.name);
    if (p.nameGu) push(p.nameGu);
    (p.aliases ?? []).forEach(push);
    push(cat.label);
    if (zone) push(zone.name);
  }

  const best = new Map<string, number>();
  for (const c of candidates) {
    let total = 0;
    for (const w of words) {
      const tol = w.length <= 4 ? 1 : 2;
      let d = Infinity;
      for (const t of c.tokens) {
        d = Math.min(d, lev(w, t, tol), lev(w, t.slice(0, w.length), tol));
        if (d === 0) break;
      }
      if (d > tol) {
        total = Infinity;
        break;
      }
      total += d;
    }
    if (total === Infinity) continue;
    const prev = best.get(c.text);
    if (prev === undefined || total < prev) best.set(c.text, total);
  }

  return [...best.entries()]
    .sort((a, b) => a[1] - b[1] || a[0].localeCompare(b[0]))
    .slice(0, 3)
    .map(([text]) => text);
}
