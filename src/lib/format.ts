import type { Locale } from "./types";

const usdWhole = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0, maximumFractionDigits: 0 });
const usdCents = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function money(amount: number): string {
  const value = Number.isFinite(amount) ? amount : 0;
  return Math.abs(value % 1) > 0.004 ? usdCents.format(value) : usdWhole.format(value);
}

export function round2(amount: number): number {
  return Math.round(amount * 100) / 100;
}

export function discountPercent(price: number, compareAt: number | null): number {
  if (!compareAt || compareAt <= price) return 0;
  return Math.round(((compareAt - price) / compareAt) * 100);
}

export function formatDate(iso: string, locale: Locale): string {
  const tag = locale === "ar" ? "ar-MA-u-nu-latn" : locale === "fr" ? "fr-FR" : "en-GB";
  try {
    return new Intl.DateTimeFormat(tag, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(
      new Date(iso),
    );
  } catch {
    return iso.slice(0, 10);
  }
}

export function formatNumber(value: number, locale: Locale): string {
  const tag = locale === "ar" ? "en-US" : locale === "fr" ? "fr-FR" : "en-US";
  return new Intl.NumberFormat(tag).format(value);
}
