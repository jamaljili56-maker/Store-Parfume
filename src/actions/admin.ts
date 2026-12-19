"use server";

import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { insert, newId, remove, select, update } from "@/lib/db";
import { assertSameOrigin } from "@/lib/security";
import type { FormState } from "@/lib/checkout";
import type { OrderStatus, Product } from "@/lib/types";

async function guard(): Promise<void> {
  await assertSameOrigin();
  const admin = await requireAdmin();
  if (!admin) throw new Error("Unauthorized");
}

const productSchema = z.object({
  nameEn: z.string().trim().min(2).max(80),
  nameAr: z.string().trim().min(2).max(80),
  nameFr: z.string().trim().min(2).max(80),
  price: z.coerce.number().min(1).max(100000),
  compareAt: z.coerce.number().min(0).max(100000),
  stock: z.coerce.number().int().min(0).max(100000),
  category: z.string().trim().min(1).max(40),
  family: z.enum(["amber", "floral", "woody", "fresh", "oriental"]),
  concentration: z.enum(["edp", "extrait", "candle", "set"]),
  size: z.string().trim().min(1).max(24),
  image: z.string().trim().regex(/^\/images\/[a-z-]+\.jpg$/),
  descEn: z.string().trim().max(600).optional().default(""),
});

const IMAGES = ["/images/amber.jpg", "/images/blue.jpg", "/images/pink.jpg", "/images/gold.jpg", "/images/black.jpg", "/images/emerald.jpg", "/images/ivory.jpg", "/images/violet.jpg", "/images/candle.jpg", "/images/hero.jpg"];

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "fragrance";
}

export async function adminSaveProduct(_prev: FormState, formData: FormData): Promise<FormState> {
  try {
    await guard();
  } catch {
    return { ok: false, error: "auth" };
  }

  const parsed = productSchema.safeParse({
    nameEn: formData.get("nameEn"),
    nameAr: formData.get("nameAr"),
    nameFr: formData.get("nameFr"),
    price: formData.get("price"),
    compareAt: formData.get("compareAt") || 0,
    stock: formData.get("stock"),
    category: formData.get("category"),
    family: formData.get("family"),
    concentration: formData.get("concentration"),
    size: formData.get("size"),
    image: formData.get("image"),
    descEn: formData.get("descEn") ?? "",
  });
  if (!parsed.success) return { ok: false, error: "fields" };
  const d = parsed.data;
  if (!IMAGES.includes(d.image)) return { ok: false, error: "fields" };

  const id = String(formData.get("id") ?? "");
  const active = formData.get("active") === "on";
  const compareAt = d.compareAt > d.price ? d.compareAt : null;

  if (id) {
    const existing = (await select("products", { id }))[0];
    if (!existing) return { ok: false, error: "fields" };
    await update("products", id, {
      name: { en: d.nameEn, ar: d.nameAr, fr: d.nameFr },
      price: d.price,
      compareAt,
      stock: d.stock,
      category: d.category,
      family: d.family,
      concentration: d.concentration,
      size: d.size,
      image: d.image,
      gallery: [d.image, ...existing.gallery.filter((g) => g !== d.image && g !== existing.image)].slice(0, 3),
      active,
    });
    return { ok: true, message: "saved" };
  }

  const all = await select("products");
  let slug = slugify(d.nameEn);
  let n = 2;
  while (all.some((p) => p.slug === slug)) slug = `${slugify(d.nameEn)}-${n++}`;

  const desc = d.descEn || `${d.nameEn} — a NEBULA creation composed in Grasse.`;
  const product: Product = {
    id: newId("p"),
    slug,
    name: { en: d.nameEn, ar: d.nameAr, fr: d.nameFr },
    tagline: { en: d.nameEn, ar: d.nameAr, fr: d.nameFr },
    desc: { en: desc, ar: desc, fr: desc },
    notes: {
      top: { en: "—", ar: "—", fr: "—" },
      heart: { en: "—", ar: "—", fr: "—" },
      base: { en: "—", ar: "—", fr: "—" },
    },
    price: d.price,
    compareAt,
    category: d.category,
    family: d.family,
    concentration: d.concentration,
    size: d.size,
    sizeMl: parseInt(d.size, 10) || 0,
    image: d.image,
    gallery: [d.image],
    stock: d.stock,
    rating: 4.8,
    reviewCount: 0,
    badges: ["new"],
    dealEndsAt: null,
    sku: `NB-${slug.slice(0, 3).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`,
    longevity: "8–10 h",
    sillage: "Moderate",
    madeIn: "Grasse, France",
    createdAt: new Date().toISOString().slice(0, 10),
    active,
  };
  await insert("products", product);
  return { ok: true, message: "added" };
}

export async function adminDeleteProduct(id: string): Promise<FormState> {
  try {
    await guard();
    await remove("products", id);
    return { ok: true };
  } catch {
    return { ok: false, error: "auth" };
  }
}

export async function adminAdjustStock(id: string, delta: number): Promise<FormState> {
  try {
    await guard();
    const product = (await select("products", { id }))[0];
    if (!product) return { ok: false, error: "fields" };
    const step = Math.max(-50, Math.min(50, Math.trunc(delta)));
    await update("products", id, { stock: Math.max(0, product.stock + step) });
    return { ok: true };
  } catch {
    return { ok: false, error: "auth" };
  }
}

const statusValues: OrderStatus[] = ["pending", "paid", "shipped", "delivered", "cancelled"];

export async function adminSetOrderStatus(id: string, status: string): Promise<FormState> {
  try {
    await guard();
    if (!statusValues.includes(status as OrderStatus)) return { ok: false, error: "fields" };
    await update("orders", id, { status: status as OrderStatus });
    return { ok: true };
  } catch {
    return { ok: false, error: "auth" };
  }
}
