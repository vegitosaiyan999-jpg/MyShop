import type {
  CategoryDef,
  Shelf,
  ShopZone,
  ZoneCategory,
  ZoneGroup,
} from "../types";

/**
 * Shop coordinate system ( metres, origin at room centre ):
 *   X  : -5 (left wall)  … +5 (right wall)
 *   Z  : -4 (back wall)  … +4 (front wall / entrance)
 *   Y  :  0 (floor)      … +3.4 (ceiling)
 *
 * Zone `position` is the centre of the zone volume, `bounds` its size.
 *
 * `shelves` are the human-readable tiers inside a zone. Their `y` values
 * mirror the 3D fixture geometry: racks compute shelf heights with
 * `0.1 + ((i+1)/(n+0.35)) * (height-0.3)`, so the numbers below are those
 * exact world-space heights — camera framing + highlights line up with
 * the real shelves in the model.
 */

/* shelf heights copied from the fixture builder math */
const RACK4_22 = [0.537, 0.974, 1.41, 1.847]; // 4 shelves, height 2.2 (candy, chocolate)
const RACK4_23 = [0.56, 1.02, 1.479, 1.939]; // 4 shelves, height 2.3 (right rack)
const RACK3_21 = [0.639, 1.176, 1.713]; // 3 shelves, height 2.1 (biscuit)
const RACK4_25 = [0.605, 1.109, 1.614, 2.118]; // 4 shelves, height 2.5 (back rack)

const rackShelves = (ys: number[]): Shelf[] => [
  { id: "top", name: "Top Shelf", nameGu: "સૌથી ઉપરની છાજલી", y: ys[3] ?? ys[ys.length - 1] },
  { id: "upper", name: "Upper Shelf", nameGu: "ઉપરની છાજલી", y: ys[2] },
  { id: "middle", name: "Middle Shelf", nameGu: "વચ્ચેની છાજલી", y: ys[1] },
  { id: "bottom", name: "Bottom Shelf", nameGu: "નીચેની છાજલી", y: ys[0] },
];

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
    shelves: [
      { id: "top-jars", name: "Top (Candy Jars)", nameGu: "ઉપરની બરણીઓ", y: 1.22 },
      { id: "glass-case", name: "Glass Case", nameGu: "કાચનું ખાનું", y: 0.965 },
      { id: "mid-tray", name: "Middle Tray", nameGu: "વચ્ચેની ટ્રે", y: 0.77 },
      { id: "base", name: "Base Cabinet", nameGu: "પાયાનું ખાનું", y: 0.36 },
    ],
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
    shelves: [
      { id: "counter-top", name: "Counter Top", nameGu: "ગલ્લા પર", y: 0.94 },
      { id: "under", name: "Under Counter", nameGu: "ગલ્લા નીચે", y: 0.44 },
    ],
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
    shelves: [
      { id: "top-row", name: "Top Row", nameGu: "ઉપરની હાર", y: 1.15 },
      { id: "bottom-row", name: "Bottom Row", nameGu: "નીચેની હાર", y: 0.55 },
    ],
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
    shelves: rackShelves(RACK4_22),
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
    shelves: rackShelves(RACK4_22),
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
    shelves: [
      { id: "top-strip", name: "Top Hanging Strip", nameGu: "ઉપરની લટકતી પટ્ટી", y: 1.95 },
      { id: "mid-strip", name: "Middle Strip", nameGu: "વચ્ચેની લટકતી પટ્ટી", y: 1.45 },
      { id: "low-strip", name: "Lower Strip", nameGu: "નીચેની લટકતી પટ્ટી", y: 0.95 },
      { id: "bottom", name: "Bottom Shelf", nameGu: "નીચેની છાજલી", y: 0.4 },
    ],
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
    shelves: rackShelves(RACK4_23),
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
    shelves: [
      { id: "top", name: "Top Shelf", nameGu: "ઉપરની છાજલી", y: RACK3_21[2] },
      { id: "middle", name: "Middle Shelf", nameGu: "વચ્ચેની છાજલી", y: RACK3_21[1] },
      { id: "bottom", name: "Bottom Shelf", nameGu: "નીચેની છાજલી", y: RACK3_21[0] },
    ],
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
    shelves: [
      { id: "top", name: "Top Row", nameGu: "ઉપરની હાર", y: RACK4_25[3] },
      { id: "mixed", name: "Mixed Boxes", nameGu: "મિશ્ર બૉક્સ", y: RACK4_25[2] },
      { id: "oil-tins", name: "Oil Tins Row", nameGu: "તેલના ડબ્બા", y: RACK4_25[1] },
      { id: "grocery", name: "Grocery Boxes", nameGu: "કરિયાણાના બૉક્સ", y: RACK4_25[0] },
      { id: "cartons", name: "Bottom Cartons", nameGu: "નીચેના કાર્ટન", y: 0.11 },
    ],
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
    shelves: [{ id: "loft", name: "Loft", nameGu: "લૉફ્ટ પર", y: 2.6 }],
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
    shelves: [
      { id: "atta", name: "Atta Bags", nameGu: "લોટની થેલીઓ", y: 0.5 },
      { id: "sacks", name: "Open Sacks", nameGu: "ખુલ્લા કોથળા", y: 0.25 },
    ],
    items: [],
  },
];

export const ZONE_BY_ID: ReadonlyMap<string, ShopZone> = new Map(
  SHOP_ZONES.map((z) => [z.id, z]),
);

export const getZone = (id: string): ShopZone | undefined => ZONE_BY_ID.get(id);

export const getShelf = (zoneId: string, shelfId: string): Shelf | undefined =>
  ZONE_BY_ID.get(zoneId)?.shelves.find((s) => s.id === shelfId);

export const CATEGORIES: CategoryDef[] = [
  { id: "candy", label: "Candy", labelGu: "કેન્ડી" },
  { id: "chocolate", label: "Chocolate", labelGu: "ચોકલેટ" },
  { id: "biscuit", label: "Biscuit", labelGu: "બિસ્કિટ" },
  { id: "namkeen", label: "Namkeen", labelGu: "નમકીન" },
  { id: "instant", label: "Instant Food", labelGu: "ઇન્સ્ટન્ટ" },
  { id: "cold-drink", label: "Cold Drink", labelGu: "ઠંડા પીણાં" },
  { id: "grocery", label: "Grocery", labelGu: "કરિયાણું" },
  { id: "household", label: "Household", labelGu: "ઘરવપરાશ" },
  { id: "other", label: "Other", labelGu: "અન્ય" },
];

export const categoryOf = (id: string): CategoryDef =>
  CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[CATEGORIES.length - 1];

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
