// Seeds a Supabase project with the NEBULA catalog, coupons and default accounts.
// Usage: node --env-file=.env.local scripts/seed-supabase.mjs
import fs from "node:fs";
import path from "node:path";
import { randomBytes, randomUUID, scryptSync } from "node:crypto";

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY first (see .env.example).");
  process.exit(1);
}

const catalog = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/data/catalog.json"), "utf8"));
const now = Date.now();

function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  return `scrypt$${salt}$${scryptSync(password, salt, 64).toString("hex")}`;
}

async function upsert(table, rows) {
  const res = await fetch(`${url.replace(/\/+$/, "")}/rest/v1/${table}?on_conflict=id`, {
    method: "POST",
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates,return=minimal",
    },
    body: JSON.stringify(rows),
  });
  if (!res.ok) throw new Error(`${table}: ${res.status} ${await res.text()}`);
  console.log(`seeded ${table}: ${rows.length}`);
}

const products = catalog.products.map(({ dealHours, ...p }) => ({
  ...p,
  dealEndsAt: typeof dealHours === "number" ? new Date(now + dealHours * 3_600_000).toISOString() : null,
  // Supabase expects ISO timestamps for timestamptz columns.
  createdAt: /^\d{4}-\d{2}-\d{2}$/.test(p.createdAt) ? `${p.createdAt}T00:00:00.000Z` : p.createdAt,
}));

const users = [
  {
    id: "u-admin",
    name: "NEBULA Admin",
    email: "admin@nebula.com",
    phone: "+212600000000",
    passwordHash: hashPassword(process.env.SEED_ADMIN_PASSWORD || "Nebula@2026"),
    role: "admin",
    createdAt: new Date(now - 240 * 86_400_000).toISOString(),
  },
  {
    id: "u-demo",
    name: "Lina Moreau",
    email: "demo@nebula.com",
    phone: "+212661234567",
    passwordHash: hashPassword("Demo@2026"),
    role: "customer",
    createdAt: new Date(now - 90 * 86_400_000).toISOString(),
  },
];

const addresses = [
  { id: "addr-1", userId: "u-demo", label: "Home", city: "Casablanca", line: "12 Rue des Orangers, Gauthier", phone: "+212661234567", isDefault: true },
  { id: "addr-2", userId: "u-demo", label: "Office", city: "Rabat", line: "45 Avenue Mohammed VI, Agdal", phone: "+212661234567", isDefault: false },
];

try {
  await upsert("categories", catalog.categories);
  await upsert("products", products);
  await upsert("reviews", catalog.reviews);
  await upsert("coupons", catalog.coupons);
  await upsert("users", users);
  await upsert("addresses", addresses);
  console.log(`Done. Order numbers use random ids, e.g. ${randomUUID().slice(0, 8)}.`);
} catch (error) {
  console.error("Seed failed:", error.message);
  process.exit(1);
}
