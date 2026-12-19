import "server-only";
import { headers } from "next/headers";

/**
 * Extra CSRF protection for server actions: the Origin header must match the host.
 * Server actions already reject cross-origin requests, this adds a second check.
 */
export async function assertSameOrigin(): Promise<void> {
  const h = await headers();
  const origin = h.get("origin");
  if (!origin) return;
  const host = h.get("x-forwarded-host") ?? h.get("host");
  let parsed: URL;
  try {
    parsed = new URL(origin);
  } catch {
    throw new Error("Invalid origin");
  }
  if (host && parsed.host !== host) {
    throw new Error("Cross-origin request blocked");
  }
}

/** Trim, strip control characters and limit length of user text. */
export function clean(value: unknown, max = 300): string {
  return String(value ?? "")
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

/** Escape text for embedding in HTML (e.g. WhatsApp / email bodies). */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
