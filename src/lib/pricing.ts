import type { Product } from "./types";

export const FREE_SHIPPING_THRESHOLD = 150;
export const SHIPPING_FEE = 12;

export type CouponInfo = { code: string; percent: number; minSubtotal: number };

export type CatalogItem = Pick<
  Product,
  "id" | "slug" | "name" | "price" | "compareAt" | "image" | "size" | "stock" | "category" | "family"
>;

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function priceCart(subtotal: number, coupon?: CouponInfo | null): { discount: number; shipping: number; total: number } {
  const usable = coupon && subtotal >= coupon.minSubtotal ? coupon : null;
  const discount = usable ? round2((subtotal * usable.percent) / 100) : 0;
  const shipping = subtotal <= 0 ? 0 : subtotal - discount >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  return { discount, shipping, total: round2(subtotal - discount + shipping) };
}

/** Luhn check for demo card validation. */
export function luhnValid(cardNumber: string): boolean {
  const digits = cardNumber.replace(/[\s-]/g, "");
  if (!/^\d{13,19}$/.test(digits)) return false;
  let sum = 0;
  let alt = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = Number(digits[i]);
    if (alt) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alt = !alt;
  }
  return sum % 10 === 0;
}

export function expiryValid(value: string): boolean {
  const m = value.match(/^(\d{2})\s*\/\s*(\d{2})$/);
  if (!m) return false;
  const month = Number(m[1]);
  const year = 2000 + Number(m[2]);
  if (month < 1 || month > 12) return false;
  const end = new Date(year, month, 1).getTime();
  return end > Date.now();
}
