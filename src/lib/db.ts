import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import catalog from "@/data/catalog.json";
import { hashPassword } from "./password";
import type {
  Address,
  Category,
  Coupon,
  Message,
  Order,
  OrderItem,
  OrderStatus,
  Product,
  Review,
  TableMap,
  TableName,
  User,
} from "./types";

type DB = { [K in TableName]: TableMap[K][] };

const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

export function newId(prefix: string): string {
  return `${prefix}-${randomUUID().slice(0, 8)}`;
}

/* -------------------------------------------------------------------------- */
/*  Seed data                                                                 */
/* -------------------------------------------------------------------------- */

function buildSeed(): DB {
  const now = Date.now();
  const day = 86_400_000;
  const ago = (days: number, hours = 0) => new Date(now - days * day - hours * 3_600_000).toISOString();

  const products: Product[] = (
    catalog.products as unknown as Array<Omit<Product, "dealEndsAt"> & { dealHours?: number | null }>
  ).map((p) => {
    const { dealHours, ...rest } = p;
    return {
      ...rest,
      dealEndsAt: typeof dealHours === "number" ? new Date(now + dealHours * 3_600_000).toISOString() : null,
    };
  });

  const admin: User = {
    id: "u-admin",
    name: "NEBULA Admin",
    email: "admin@nebula.com",
    phone: "+212600000000",
    passwordHash: hashPassword(process.env.SEED_ADMIN_PASSWORD || "Nebula@2026"),
    role: "admin",
    createdAt: ago(240),
  };
  const demo: User = {
    id: "u-demo",
    name: "Lina Moreau",
    email: "demo@nebula.com",
    phone: "+212661234567",
    passwordHash: hashPassword("Demo@2026"),
    role: "customer",
    createdAt: ago(90),
  };

  const addresses: Address[] = [
    { id: "addr-1", userId: "u-demo", label: "Home", city: "Casablanca", line: "12 Rue des Orangers, Gauthier", phone: "+212661234567", isDefault: true },
    { id: "addr-2", userId: "u-demo", label: "Office", city: "Rabat", line: "45 Avenue Mohammed VI, Agdal", phone: "+212661234567", isDefault: false },
  ];

  const bySlug = (slug: string) => products.find((p) => p.slug === slug)!;
  const li = (slug: string, qty: number): OrderItem => {
    const p = bySlug(slug);
    return { productId: p.id, slug: p.slug, name: p.name, image: p.image, size: p.size, price: p.price, qty };
  };
  const couponMap = new Map((catalog.coupons as Coupon[]).map((c) => [c.code, c]));

  let seq = 100000;
  const mkOrder = (o: {
    userId: string | null;
    customer: Order["customer"];
    address: Order["address"];
    items: OrderItem[];
    payment: Order["payment"];
    status: OrderStatus;
    createdAt: string;
    coupon?: string;
  }): Order => {
    const subtotal = o.items.reduce((s, i) => s + i.price * i.qty, 0);
    const c = o.coupon ? couponMap.get(o.coupon) : undefined;
    const discount = c && subtotal >= c.minSubtotal ? Math.round(subtotal * c.percent) / 100 : 0;
    const shipping = subtotal - discount >= 150 ? 0 : 12;
    seq += 1;
    return {
      id: `o-${seq}`,
      number: `NB-${seq}`,
      userId: o.userId,
      customer: o.customer,
      address: o.address,
      items: o.items,
      subtotal,
      discount,
      coupon: discount > 0 && c ? c.code : null,
      shipping,
      total: Math.round((subtotal - discount + shipping) * 100) / 100,
      payment: o.payment,
      status: o.status,
      createdAt: o.createdAt,
      locale: "en",
    };
  };

  const demoCustomer = { name: demo.name, email: demo.email, phone: demo.phone };
  const demoAddress = { city: "Casablanca", line: "12 Rue des Orangers, Gauthier", note: "" };
  const guest = (name: string, email: string, phone: string, city: string, line: string) => ({
    customer: { name, email, phone },
    address: { city, line, note: "" },
  });

  const orders: Order[] = [
    mkOrder({ userId: "u-demo", customer: demoCustomer, address: demoAddress, items: [li("amber-elixir", 1), li("nuit-nebuleuse-candle", 1)], payment: "card", status: "delivered", createdAt: ago(18, 3) }),
    mkOrder({ userId: null, ...guest("Youssef Benali", "youssef@example.com", "+212662114477", "Marrakech", "8 Derb Sidi Bouloukat, Medina"), items: [li("or-absolu", 1)], payment: "cod", status: "delivered", createdAt: ago(15, 6) }),
    mkOrder({ userId: "u-demo", customer: demoCustomer, address: demoAddress, items: [li("rose-celeste", 1)], payment: "card", status: "delivered", createdAt: ago(12, 1) }),
    mkOrder({ userId: null, ...guest("Camille Dupont", "camille@example.com", "+33612345678", "Paris", "22 Rue de Rivoli"), items: [li("bleu-minuit", 2)], payment: "card", status: "shipped", createdAt: ago(9, 4) }),
    mkOrder({ userId: null, ...guest("Salma Amrani", "salma@example.com", "+212663998811", "Tanger", "5 Boulevard Pasteur"), items: [li("discovery-coffret", 2), li("nuit-nebuleuse-candle", 1)], payment: "cod", status: "shipped", createdAt: ago(7, 2) }),
    mkOrder({ userId: "u-demo", customer: demoCustomer, address: demoAddress, items: [li("noir-obsidienne", 1), li("blanc-lunaire", 1)], payment: "card", status: "paid", createdAt: ago(4, 5), coupon: "NEBULA10" }),
    mkOrder({ userId: null, ...guest("Omar Khalil", "omar@example.com", "+971501234567", "Dubai", "Al Wasl Road, Villa 14"), items: [li("emeraude-sauvage", 1)], payment: "cod", status: "pending", createdAt: ago(2, 2) }),
    mkOrder({ userId: null, ...guest("Inès Kabbaj", "ines@example.com", "+212665447788", "Rabat", "3 Avenue de France"), items: [li("violet-astral", 1), li("or-absolu", 1)], payment: "card", status: "pending", createdAt: ago(1, 7) }),
    mkOrder({ userId: null, ...guest("Marc Alain", "marc@example.com", "+32470123456", "Brussels", "10 Rue Neuve"), items: [li("discovery-coffret", 1)], payment: "card", status: "paid", createdAt: ago(0, 3) }),
  ];

  return {
    products,
    categories: catalog.categories as unknown as Category[],
    reviews: catalog.reviews as unknown as Review[],
    coupons: catalog.coupons as unknown as Coupon[],
    users: [admin, demo],
    addresses,
    orders,
    messages: [] as Message[],
  };
}

/* -------------------------------------------------------------------------- */
/*  JSON file backend (default, works with zero configuration)                */
/* -------------------------------------------------------------------------- */

type Holder = { data: DB | null; queue: Promise<void> };
const globalStore = globalThis as unknown as { __nebulaDb?: Holder };

async function loadJsonDb(): Promise<DB> {
  const holder = (globalStore.__nebulaDb ??= { data: null, queue: Promise.resolve() });
  if (holder.data) return holder.data;
  try {
    const raw = await fs.readFile(DB_FILE, "utf8");
    holder.data = JSON.parse(raw) as DB;
  } catch {
    const seeded = buildSeed();
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DB_FILE, JSON.stringify(seeded, null, 2), "utf8");
    holder.data = seeded;
  }
  return holder.data;
}

function persistJsonDb(data: DB): Promise<void> {
  const holder = globalStore.__nebulaDb!;
  holder.queue = holder.queue
    .then(async () => {
      await fs.mkdir(DATA_DIR, { recursive: true });
      await fs.writeFile(DB_FILE, JSON.stringify(data, null, 2), "utf8");
    })
    .catch((e) => console.error("[db] persist failed", e));
  return holder.queue;
}

/* -------------------------------------------------------------------------- */
/*  Supabase REST backend (used when SUPABASE_URL + SERVICE_ROLE_KEY are set) */
/* -------------------------------------------------------------------------- */

function useSupabase(): boolean {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

function sbHeaders(extra: Record<string, string> = {}): Record<string, string> {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  return { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", ...extra };
}

function sbUrl(table: string, query = ""): string {
  return `${process.env.SUPABASE_URL!.replace(/\/+$/, "")}/rest/v1/${table}${query}`;
}

async function sbRequest<T>(url: string, init: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Supabase ${init.method ?? "GET"} failed (${res.status}): ${await res.text()}`);
  }
  const text = await res.text();
  return (text ? JSON.parse(text) : null) as T;
}

/* -------------------------------------------------------------------------- */
/*  Generic table API                                                         */
/* -------------------------------------------------------------------------- */

export async function select<T extends TableName>(
  table: T,
  eq?: Partial<Record<string, string | number | boolean | null>>,
): Promise<TableMap[T][]> {
  if (useSupabase()) {
    const parts: string[] = ["select=*"];
    for (const [k, v] of Object.entries(eq ?? {})) {
      if (v === undefined) continue;
      parts.push(`${encodeURIComponent(k)}=eq.${encodeURIComponent(v === null ? "null" : String(v))}`);
    }
    return sbRequest<TableMap[T][]>(sbUrl(table, `?${parts.join("&")}`), { method: "GET", headers: sbHeaders() });
  }
  const db = await loadJsonDb();
  const rows = db[table] as TableMap[T][];
  if (!eq) return rows.slice();
  return rows.filter((row) => {
    const rec = row as Record<string, unknown>;
    return Object.entries(eq).every(([k, v]) => v === undefined || rec[k] === v);
  });
}

export async function insert<T extends TableName>(table: T, row: TableMap[T]): Promise<TableMap[T]> {
  if (useSupabase()) {
    const rows = await sbRequest<TableMap[T][]>(sbUrl(table), {
      method: "POST",
      headers: sbHeaders({ Prefer: "return=representation" }),
      body: JSON.stringify(row),
    });
    return rows[0];
  }
  const db = await loadJsonDb();
  (db[table] as TableMap[T][]).push(row);
  await persistJsonDb(db);
  return row;
}

export async function update<T extends TableName>(
  table: T,
  id: string,
  patch: Partial<TableMap[T]>,
): Promise<TableMap[T] | null> {
  if (useSupabase()) {
    const rows = await sbRequest<TableMap[T][]>(sbUrl(table, `?id=eq.${encodeURIComponent(id)}`), {
      method: "PATCH",
      headers: sbHeaders({ Prefer: "return=representation" }),
      body: JSON.stringify(patch),
    });
    return rows[0] ?? null;
  }
  const db = await loadJsonDb();
  const rows = db[table] as TableMap[T][];
  const idx = rows.findIndex((r) => (r as { id: string }).id === id);
  if (idx === -1) return null;
  rows[idx] = { ...rows[idx], ...patch };
  await persistJsonDb(db);
  return rows[idx];
}

export async function remove<T extends TableName>(table: T, id: string): Promise<void> {
  if (useSupabase()) {
    await sbRequest<null>(sbUrl(table, `?id=eq.${encodeURIComponent(id)}`), { method: "DELETE", headers: sbHeaders() });
    return;
  }
  const db = await loadJsonDb();
  const rows = db[table] as TableMap[T][];
  const idx = rows.findIndex((r) => (r as { id: string }).id === id);
  if (idx !== -1) {
    rows.splice(idx, 1);
    await persistJsonDb(db);
  }
}

export function backendName(): "supabase" | "local-json" {
  return useSupabase() ? "supabase" : "local-json";
}
