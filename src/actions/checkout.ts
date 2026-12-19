"use server";

import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { insert, newId, select, update } from "@/lib/db";
import { expiryValid, luhnValid, priceCart, round2 } from "@/lib/pricing";
import { ribValid } from "@/lib/cardBrand";
import { assertSameOrigin, clean } from "@/lib/security";
import { notifyNewOrder } from "@/lib/whatsapp";
import type { PlaceOrderInput, PlaceOrderResult } from "@/lib/checkout";
import type { Order, OrderItem } from "@/lib/types";

const phoneRegex = /^[+]?[\d][\d\s().-]{6,19}$/;

const schema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email().max(120),
  phone: z.string().regex(phoneRegex),
  city: z.string().min(2).max(80),
  address: z.string().min(5).max(240),
  note: z.string().max(400).optional().default(""),
  payment: z.enum(["cod", "card", "paypal", "rib"]),
  coupon: z.string().max(30).nullable().optional(),
  items: z.array(z.object({ id: z.string().min(1).max(60), qty: z.number().int().min(1).max(20) })).min(1).max(30),
  card: z
    .object({
      number: z.string().min(12).max(23),
      expiry: z.string().min(4).max(7),
      cvc: z.string().regex(/^\d{3,4}$/),
      name: z.string().min(2).max(80),
    })
    .optional(),
  rib: z
    .object({
      number: z.string().min(24).max(32),
      name: z.string().min(2).max(80),
    })
    .optional(),
});

export async function placeOrder(locale: string, input: PlaceOrderInput): Promise<PlaceOrderResult> {
  await assertSameOrigin();

  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    const field = parsed.error.issues[0]?.path?.[0];
    if (field === "email") return { ok: false, error: "email" };
    if (field === "phone") return { ok: false, error: "phone" };
    if (field === "items") return { ok: false, error: "empty" };
    return { ok: false, error: "fields" };
  }
  const data = parsed.data;

  // Card and RIB details are validated but never stored. No real charge is made in this demo.
  if (data.payment === "card") {
    if (!data.card || !luhnValid(data.card.number) || !expiryValid(data.card.expiry)) {
      return { ok: false, error: "card" };
    }
  }
  if (data.payment === "rib") {
    if (!data.rib || !ribValid(data.rib.number)) {
      return { ok: false, error: "rib" };
    }
  }

  const allProducts = await select("products");
  const lines: OrderItem[] = [];
  const stockUpdates: { id: string; stock: number }[] = [];

  for (const line of data.items) {
    const product = allProducts.find((p) => p.id === line.id && p.active);
    if (!product) return { ok: false, error: "stock" };
    if (product.stock < line.qty) return { ok: false, error: "stock" };
    lines.push({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: product.image,
      size: product.size,
      price: product.price,
      qty: line.qty,
    });
    stockUpdates.push({ id: product.id, stock: product.stock - line.qty });
  }

  const subtotal = round2(lines.reduce((s, l) => s + l.price * l.qty, 0));

  let coupon: { code: string; percent: number; minSubtotal: number } | null = null;
  if (data.coupon) {
    const found = (await select("coupons")).find((c) => c.code === data.coupon!.toUpperCase() && c.active);
    if (found && subtotal >= found.minSubtotal) coupon = { code: found.code, percent: found.percent, minSubtotal: found.minSubtotal };
  }

  const totals = priceCart(subtotal, coupon);
  const user = await getCurrentUser();
  const safeLocale = locale === "ar" || locale === "fr" ? locale : "en";

  const order: Order = {
    id: newId("o"),
    number: `NB-${Date.now().toString(36).toUpperCase().slice(-6)}`,
    userId: user?.id ?? null,
    customer: { name: clean(data.name, 80), email: clean(data.email, 120).toLowerCase(), phone: clean(data.phone, 24) },
    address: { city: clean(data.city, 80), line: clean(data.address, 240), note: clean(data.note, 400) },
    items: lines,
    subtotal,
    discount: totals.discount,
    coupon: coupon?.code ?? null,
    shipping: totals.shipping,
    total: totals.total,
    payment: data.payment,
    status: data.payment === "card" ? "paid" : "pending",
    createdAt: new Date().toISOString(),
    locale: safeLocale,
  };

  await insert("orders", order);
  for (const u of stockUpdates) {
    await update("products", u.id, { stock: u.stock });
  }

  // Fire the WhatsApp notification; a failure here never blocks the order.
  try {
    await notifyNewOrder(order);
  } catch (error) {
    console.error("[order] whatsapp notification failed", error);
  }

  return { ok: true, orderNumber: order.number };
}
