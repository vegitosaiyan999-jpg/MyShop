/**
 * Worker-facing product search.
 * Case-insensitive, partial + multi-word matching over name (EN + Gujarati),
 * category and zone — so "pulse" finds Pulse Mango/Orange and "chocolate"
 * finds everything in the Chocolate Section.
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
    const hay = [
      p.name,
      p.nameGu ?? "",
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
    if (name === q) score += 100; // exact name
    else if (name.startsWith(q) && q.length >= 2) score += 70; // prefix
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

  return scored.sort((a, b) => b.score - a.score || a.product.name.localeCompare(b.product.name)).slice(0, 14);
}
