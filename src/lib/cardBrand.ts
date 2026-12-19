export type CardBrand = "visa" | "mastercard" | "amex" | "unknown";

/** Detect the card network from the digits typed so far. */
export function detectCardBrand(input: string): CardBrand {
  const d = input.replace(/\D/g, "");
  if (!d) return "unknown";
  if (/^3[47]/.test(d)) return "amex";
  if (/^4/.test(d)) return "visa";
  if (/^(5[1-5]|222[1-9]|22[3-9]\d|2[3-6]\d{2}|27[01]\d|2720)/.test(d)) return "mastercard";
  return "unknown";
}

/** Moroccan RIB: exactly 24 digits. */
export function ribValid(input: string): boolean {
  return /^\d{24}$/.test(input.replace(/[\s-]/g, ""));
}

/** Format a RIB in groups of 4 digits for easy reading. */
export function formatRib(input: string): string {
  const digits = input.replace(/\D/g, "").slice(0, 24);
  return digits.replace(/(.{4})/g, "$1 ").trim();
}
