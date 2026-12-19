import "server-only";
import type { Order } from "./types";
import { money } from "./format";

export function orderMessage(order: Order): string {
  const lines = [
    `New NEBULA order ${order.number}`,
    `Customer: ${order.customer.name} · ${order.customer.phone}`,
    `City: ${order.address.city} · ${order.address.line}`,
    `Payment: ${
      order.payment === "cod"
        ? "Cash on delivery"
        : order.payment === "card"
          ? "Card"
          : order.payment === "paypal"
            ? "PayPal"
            : "Moroccan RIB (bank transfer)"
    }`,
    "",
    ...order.items.map((i) => `• ${i.name.en} (${i.size}) × ${i.qty} — ${money(i.price * i.qty)}`),
    "",
    `Subtotal: ${money(order.subtotal)}`,
    order.discount > 0 ? `Discount (${order.coupon}): -${money(order.discount)}` : null,
    `Shipping: ${order.shipping === 0 ? "Free" : money(order.shipping)}`,
    `Total: ${money(order.total)}`,
  ].filter(Boolean);
  return lines.join("\n");
}

/**
 * Sends a WhatsApp message to the store owner for every new order.
 * Uses the WhatsApp Cloud API when WHATSAPP_TOKEN, WHATSAPP_PHONE_ID and
 * WHATSAPP_TO are set. Otherwise the message is logged and a wa.me link is returned.
 */
export async function notifyNewOrder(order: Order): Promise<{ sent: boolean; link: string }> {
  const text = orderMessage(order);
  const to = (process.env.WHATSAPP_TO ?? "").replace(/\D/g, "");
  const link = to ? `https://wa.me/${to}?text=${encodeURIComponent(text)}` : "";
  const token = process.env.WHATSAPP_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_ID;

  if (!token || !phoneId || !to) {
    console.info(`[whatsapp] not configured. Order message:\n${text}`);
    return { sent: false, link };
  }

  try {
    const res = await fetch(`https://graph.facebook.com/v21.0/${phoneId}/messages`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ messaging_product: "whatsapp", to, type: "text", text: { body: text } }),
      cache: "no-store",
    });
    if (!res.ok) {
      console.error(`[whatsapp] send failed (${res.status}): ${await res.text()}`);
      return { sent: false, link };
    }
    return { sent: true, link };
  } catch (error) {
    console.error("[whatsapp] send error", error);
    return { sent: false, link };
  }
}
