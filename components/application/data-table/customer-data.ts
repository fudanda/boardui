type StatusColor = "lime" | "yellow" | "rose" | "cyan";
type Status = { label: string; color: StatusColor };

const STATUSES: Status[] = [
  { label: "Shipped", color: "lime" },
  { label: "Delivery waiting", color: "yellow" },
  { label: "Delivery failed", color: "rose" },
  { label: "Confirmed", color: "cyan" },
];

export const PRODUCTS = ["Sneakers", "Backpack", "Smart watch", "Headphones", "Sunglasses", "Wallet"];
export const REGIONS = ["North America", "Europe", "Asia", "Oceania"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const PRICE_BUCKETS: { id: string; label: string; test: (p: number) => boolean }[] = [
  { id: "all", label: "All prices", test: () => true },
  { id: "under-100", label: "Under $100", test: (p) => p < 100 },
  { id: "100-500", label: "$100 – $500", test: (p) => p >= 100 && p <= 500 },
  { id: "500-1000", label: "$500 – $1,000", test: (p) => p > 500 && p <= 1000 },
  { id: "over-1000", label: "Over $1,000", test: (p) => p > 1000 },
];

export type Customer = {
  id: string;
  archived?: boolean;
  name: string;
  avatar?: string;
  initialsColor: "neutral" | "blue";
  purchase: "completed" | "waiting" | "processing";
  status: Status;
  product: string;
  region: string;
  price: number;
  updated: string;
  updatedTs: number;
};

export const PHOTO_PEOPLE: { name: string; avatar: string }[] = [
  { name: "John Clarkson", avatar: "/avatars/john-clarkson.webp" },
  { name: "Aspen Lubin", avatar: "/avatars/aspen-lubin.webp" },
  { name: "Michael Ekstrom", avatar: "/avatars/michael-ekstrom.webp" },
  { name: "Kianna Vaccaro", avatar: "/avatars/kianna-vaccaro.webp" },
  { name: "Livia Saris", avatar: "/avatars/livia-saris.webp" },
  { name: "Jaydon Aminoff", avatar: "/avatars/jaydon-aminoff.webp" },
  { name: "Maria Lubin", avatar: "/avatars/maria-lubin.webp" },
  { name: "Ann Press", avatar: "/avatars/ann-press.webp" },
];

const FIRST_NAMES = ["Marcus", "Cheyenne", "Alfredo", "Talan", "Roger", "Cristofer", "Emery", "Kadin", "Nolan", "Ruben", "Skylar", "Hanna", "Corey", "Miracle", "Zaire", "Cooper", "Leilani", "Alena", "Terry", "Jaxson"];
const LAST_NAMES = ["Culhane", "Herwitz", "Septimus", "Bergson", "Curtis", "Vetrovs", "Rhiel", "Dokidis", "Kenter", "Stanton", "Baptista", "Workman", "Torff", "Calzoni", "Rosser", "Geidt", "Bator", "Vaccaro", "Lipshutz", "Botosh"];

function makeRng(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createCustomers(count: number): Customer[] {
  const rng = makeRng(42);
  const pick = <T,>(arr: T[]) => arr[Math.floor(rng() * arr.length)];
  return Array.from({ length: count }, (_, i) => {
    const status = pick(STATUSES);
    const purchase: Customer["purchase"] =
      rng() < 0.24
        ? "processing"
        : status.label === "Shipped" || status.label === "Confirmed"
          ? "completed"
          : "waiting";
    const price = 20 + Math.floor(rng() * 3980);
    const monthIdx = Math.floor(rng() * 12);
    const day = 1 + Math.floor(rng() * 28);
    const updated = `${MONTHS[monthIdx]} ${String(day).padStart(2, "0")}, 2026`;
    const updatedTs = new Date(2026, monthIdx, day).getTime();
    const base = {
      id: String(i),
      purchase,
      status,
      product: pick(PRODUCTS),
      region: pick(REGIONS),
      price,
      updated,
      updatedTs,
    };
    if (i < PHOTO_PEOPLE.length) {
      return { ...base, name: PHOTO_PEOPLE[i].name, avatar: PHOTO_PEOPLE[i].avatar, initialsColor: "neutral" as const };
    }
    const name = `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`;
    return { ...base, name, initialsColor: rng() > 0.5 ? ("blue" as const) : ("neutral" as const) };
  });
}

export function formatPrice(amount: number) {
  return "$" + amount.toLocaleString("en-US");
}

export const defaultFilters = { price: "all", product: "all", region: "all", query: "" };
export type CustomerFilters = typeof defaultFilters;

export function filterCustomers(rows: Customer[], filters: CustomerFilters, translate = (text: string) => text) {
  const bucket = PRICE_BUCKETS.find(b => b.id === filters.price) ?? PRICE_BUCKETS[0];
  const term = filters.query.trim().toLowerCase();
  return rows.filter(row =>
    bucket.test(row.price) &&
    (filters.product === "all" || row.product === filters.product) &&
    (filters.region === "all" || row.region === filters.region) &&
    (row.name.toLowerCase().includes(term) || translate(row.name).toLowerCase().includes(term))
  );
}
