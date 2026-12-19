import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { select } from "@/lib/db";
import { getDict, isLocale, pick } from "@/lib/i18n";
import { formatDate, money } from "@/lib/format";
import type { Locale } from "@/lib/types";
import { IconArrow, IconCheck, IconTruck } from "@/components/icons";

export const metadata: Metadata = { title: "Order confirmed", robots: { index: false, follow: false } };

export default async function OrderPage({
  params,
}: {
  params: Promise<{ locale: string; number: string }>;
}) {
  const { locale: raw, number } = await params;
  const locale: Locale = isLocale(raw) ? raw : "en";
  const dict = getDict(locale);
  const orders = await select("orders", { number: decodeURIComponent(number) });
  const order = orders[0];
  if (!order) notFound();

  return (
    <div className="container-x py-14 sm:py-20">
      <div className="mx-auto max-w-3xl">
        <div className="flex flex-col items-center text-center">
          <span className="grid h-16 w-16 place-items-center rounded-full border border-gold/40 bg-gold/10 text-gold">
            <IconCheck className="h-8 w-8" />
          </span>
          <p className="eyebrow mt-6">{dict.order.thanks}</p>
          <h1 className="display mt-3 text-4xl text-champagne sm:text-5xl">{dict.order.thanksTitle}</h1>
          <p className="mt-4 max-w-xl text-mist">{dict.order.thanksDesc}</p>
        </div>

        <div className="card mt-10 overflow-hidden">
          <div className="grid gap-4 border-b border-line p-6 sm:grid-cols-3">
            <div>
              <p className="label">{dict.order.number}</p>
              <p className="font-mono text-lg font-semibold text-goldlight">{order.number}</p>
            </div>
            <div>
              <p className="label">{dict.order.date}</p>
              <p className="text-sm text-champagne">{formatDate(order.createdAt, locale)}</p>
            </div>
            <div>
              <p className="label">{dict.order.status}</p>
              <span className="inline-flex rounded-full border border-gold/35 bg-gold/10 px-3 py-1 text-xs font-semibold text-goldlight">
                {dict.status[order.status]}
              </span>
            </div>
          </div>

          <ul className="divide-y divide-line px-6">
            {order.items.map((item) => (
              <li key={item.productId} className="flex items-center gap-4 py-4">
                <Link href={`/${locale}/product/${item.slug}`} className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-line bg-black">
                  <Image src={item.image} alt={pick(locale, item.name)} fill sizes="80px" className="object-cover" />
                </Link>
                <div className="min-w-0 flex-1">
                  <Link href={`/${locale}/product/${item.slug}`} className="font-display text-xl text-champagne hover:text-goldlight">
                    {pick(locale, item.name)}
                  </Link>
                  <p className="text-xs text-mist">
                    {item.size} · × {item.qty}
                  </p>
                </div>
                <span className="text-sm font-semibold text-goldlight">{money(item.price * item.qty)}</span>
              </li>
            ))}
          </ul>

          <dl className="space-y-2 border-t border-line p-6 text-sm">
            <div className="flex justify-between">
              <dt className="text-mist">{dict.cart.subtotal}</dt>
              <dd>{money(order.subtotal)}</dd>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-gold">
                <dt>{dict.cart.discount} ({order.coupon})</dt>
                <dd>-{money(order.discount)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-mist">{dict.cart.shipping}</dt>
              <dd>{order.shipping === 0 ? dict.cart.free : money(order.shipping)}</dd>
            </div>
            <div className="flex items-baseline justify-between border-t border-line pt-3">
              <dt className="font-semibold text-champagne">{dict.cart.total}</dt>
              <dd className="font-display text-3xl text-goldlight">{money(order.total)}</dd>
            </div>
            <p className="pt-1 text-xs text-mist">
              {dict.order.payment}: {dict.cart[order.payment]}
            </p>
          </dl>
        </div>

        <div className="card mt-5 flex items-start gap-4 p-6">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-gold/30 bg-gold/5 text-gold">
            <IconTruck className="h-5 w-5" />
          </span>
          <div className="text-sm">
            <p className="font-semibold text-champagne">{dict.order.deliveryTitle}</p>
            <p className="mt-1 text-mist">
              {order.customer.name} · {order.address.line}, {order.address.city}
            </p>
            <p className="mt-1 text-mist">{dict.order.deliveryTime}</p>
            <p className="mt-2 text-xs text-gold/90">{dict.order.trackNote}</p>
          </div>
        </div>

        <div className="mt-8 flex justify-center">
          <Link href={`/${locale}/shop`} className="btn btn-gold">
            {dict.order.continue}
            <IconArrow className="h-4 w-4 rtl:rotate-180" />
          </Link>
        </div>
      </div>
    </div>
  );
}
