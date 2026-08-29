import type { ShopZone, ZoneCategory, ZoneGroup } from "../types";

/**
 * Shop coordinate system ( metres, origin at room centre ):
 *   X  : -5 (left wall)  … +5 (right wall)
 *   Z  : -4 (back wall)  … +4 (front wall / entrance)
 *   Y  :  0 (floor)      … +3.4 (ceiling)
 *
 * Zone `position` is the centre of the zone volume, `bounds` its size.
 * `items` stays empty in Phase 1 — inventory IDs will be mapped here later.
 */
export const SHOP_ZONES: ShopZone[] = [
  {
    id: "front-glass-cabinet",
    name: "Front Glass Cabinet",
    nameGu: "આગળનું કાચનું કબાટ",
    description:
      "Glass display counter right inside the entrance. Chips, chocolates and impulse picks live here.",
    descriptionGu: "પ્રવેશદ્વાર પાસેનું કાચનું કબાટ — ચિપ્સ, ચોકલેટ અને નાની ચીજો.",
    category: "front",
    position: { x: -1.35, y: 0.78, z: 3.05 },
    bounds: { w: 3.1, h: 1.55, d: 0.85 },
    accent: "#57b8a6",
    cameraDistance: 4.6,
    tags: ["chips", "display", "glass", "કાચ", "ચિપ્સ"],
    items: [],
  },
  {
    id: "counter-area",
    name: "Counter Area",
    nameGu: "કાઉન્ટર · ગલ્લો",
    description:
      "Shopkeeper's counter with the cash drawer (gullo), weighing scale and billing ledger.",
    descriptionGu: "ગલ્લો, કાંટો અને બિલિંગ — દુકાનદારનું કાઉન્ટર.",
    category: "front",
    position: { x: 3.35, y: 0.53, z: 2.55 },
    bounds: { w: 2.3, h: 1.05, d: 1.0 },
    accent: "#c9803a",
    cameraDistance: 4.4,
    tags: ["billing", "cash", "scale", "ગલ્લો", "કાંટો"],
    items: [],
  },
  {
    id: "cold-drink-fridge",
    name: "Cold Drink Fridge",
    nameGu: "ઠંડા પીણાંનું ફ્રિજ",
    description: "Chilled beverages — cold drinks, water bottles and juices near the entrance.",
    descriptionGu: "ઠંડા પીણાં — કોલ્ડ ડ્રિંક્સ અને પાણીની બોટલ.",
    category: "front",
    position: { x: 4.35, y: 1.0, z: 3.35 },
    bounds: { w: 1.15, h: 2.0, d: 0.85 },
    accent: "#4a9fd8",
    cameraDistance: 4.2,
    tags: ["cold drinks", "water", "juice", "ઠંડુ", "પીણાં"],
    items: [],
  },
  {
    id: "candy-section",
    name: "Candy Section",
    nameGu: "કેન્ડી વિભાગ",
    description: "Glass jars of toffees, lollipops and loose candy sold by weight.",
    descriptionGu: "ટૉફી, લૉલીપૉપ અને વજનથી વેચાતી કેન્ડીની બરણીઓ.",
    category: "walls",
    position: { x: -4.6, y: 1.1, z: 0.85 },
    bounds: { w: 0.7, h: 2.2, d: 1.9 },
    accent: "#e4572e",
    cameraDistance: 4.0,
    tags: ["toffee", "lollipop", "candy", "સોનપરી", "ટૉફી"],
    items: [],
  },
  {
    id: "chocolate-section",
    name: "Chocolate Section",
    nameGu: "ચોકલેટ વિભાગ",
    description: "Chocolate cartons and hanging strips — daily-selling brands at eye level.",
    descriptionGu: "ચોકલેટના કાર્ટન અને લટકતી પટ્ટીઓ.",
    category: "walls",
    position: { x: -4.6, y: 1.1, z: -1.25 },
    bounds: { w: 0.7, h: 2.2, d: 1.9 },
    accent: "#8a5a3b",
    cameraDistance: 4.0,
    tags: ["chocolate", "bars", "ચોકલેટ"],
    items: [],
  },
  {
    id: "left-side-rack",
    name: "Left Side Rack",
    nameGu: "ડાબી બાજુનું રેક",
    description: "Namkeen and farsan — hanging packet strips plus shelf stock.",
    descriptionGu: "નમકીન અને ફરસાણ — લટકતી પટ્ટીઓ અને રાફ પરનો માલ.",
    category: "walls",
    position: { x: -4.5, y: 1.15, z: -3.15 },
    bounds: { w: 0.55, h: 2.3, d: 1.7 },
    accent: "#f0a53c",
    cameraDistance: 4.2,
    tags: ["namkeen", "farsan", "નમકીન", "ફરસાણ", "ગાંઠિયા"],
    items: [],
  },
  {
    id: "right-side-rack",
    name: "Right Side Rack",
    nameGu: "જમણી બાજુનું રેક",
    description: "Chips, wafers, noodles and instant food packets.",
    descriptionGu: "ચિપ્સ, વેફર, નૂડલ્સ અને ઇન્સ્ટન્ટ ખાણું.",
    category: "walls",
    position: { x: 4.5, y: 1.15, z: -1.0 },
    bounds: { w: 0.6, h: 2.3, d: 2.6 },
    accent: "#e07b39",
    cameraDistance: 4.4,
    tags: ["chips", "noodles", "wafer", "ચિપ્સ", "નૂડલ્સ"],
    items: [],
  },
  {
    id: "biscuit-section",
    name: "Biscuit Section",
    nameGu: "બિસ્કિટ વિભાગ",
    description: "Biscuit cartons below, cream-biscuit shelves at eye level.",
    descriptionGu: "બિસ્કિટના કાર્ટન અને ક્રીમ બિસ્કિટના શેલ્ફ.",
    category: "walls",
    position: { x: 4.5, y: 1.05, z: 1.75 },
    bounds: { w: 0.6, h: 2.1, d: 1.9 },
    accent: "#d9a520",
    cameraDistance: 4.2,
    tags: ["biscuit", "cookies", "રસ્ક", "બિસ્કિટ"],
    items: [],
  },
  {
    id: "back-storage-rack",
    name: "Back Storage Rack",
    nameGu: "પાછળનું મોટું રેક",
    description:
      "Main wholesale rack — oil tins, ghee, grain packets and bulk cartons from floor to top.",
    descriptionGu: "મુખ્ય જથ્થાબંધ રેક — તેલ, ઘી, કરિયાણું અને મોટા કાર્ટન.",
    category: "storage",
    position: { x: -1.5, y: 1.25, z: -3.55 },
    bounds: { w: 6.4, h: 2.5, d: 0.8 },
    accent: "#7c9a62",
    cameraDistance: 6.8,
    tags: ["wholesale", "oil", "ghee", "જથ્થો", "કરિયાણું"],
    items: [],
  },
  {
    id: "top-storage",
    name: "Top Storage",
    nameGu: "ઉપરનું સ્ટોરેજ (લૉફ્ટ)",
    description: "Loft above the back rack — seasonal stock and overflow cartons.",
    descriptionGu: "પાછળના રેક ઉપરની લૉફ્ટ — વધારાનો અને મોસમી માલ.",
    category: "storage",
    position: { x: -1.5, y: 2.95, z: -3.45 },
    bounds: { w: 6.4, h: 0.9, d: 0.95 },
    accent: "#a3794a",
    cameraDistance: 6.4,
    tags: ["loft", "seasonal", "લૉફ્ટ", "મોસમી"],
    items: [],
  },
  {
    id: "floor-storage",
    name: "Floor Storage",
    nameGu: "જમીન પરના કોથળા",
    description: "Open jute sacks on the floor — atta, rice, sugar and dal sold loose.",
    descriptionGu: "ખુલ્લા કોથળા — લોટ, ચોખા, ખાંડ અને દાળ.",
    category: "storage",
    position: { x: 2.95, y: 0.55, z: -2.55 },
    bounds: { w: 2.3, h: 1.1, d: 2.3 },
    accent: "#b08a5e",
    cameraDistance: 4.8,
    tags: ["sacks", "atta", "rice", "કોથળા", "લોટ", "ચોખા"],
    items: [],
  },
];

export const ZONE_BY_ID: ReadonlyMap<string, ShopZone> = new Map(
  SHOP_ZONES.map((z) => [z.id, z]),
);

const CATEGORY_META: Record<
  ZoneCategory,
  { label: string; labelGu: string; order: number }
> = {
  front: { label: "Front Area", labelGu: "આગળનો વિભાગ", order: 0 },
  walls: { label: "Side Sections", labelGu: "બાજુના વિભાગો", order: 1 },
  storage: { label: "Back & Storage", labelGu: "પાછળનો જથ્થો", order: 2 },
};

export const ZONE_GROUPS: ZoneGroup[] = (
  Object.keys(CATEGORY_META) as ZoneCategory[]
)
  .sort((a, b) => CATEGORY_META[a].order - CATEGORY_META[b].order)
  .map((category) => ({
    category,
    label: CATEGORY_META[category].label,
    labelGu: CATEGORY_META[category].labelGu,
    zones: SHOP_ZONES.filter((z) => z.category === category),
  }));
