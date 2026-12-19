"use client";

import Image from "next/image";
import Link from "next/link";
import { useStore } from "./store-provider";
import { getDict, pick } from "@/lib/i18n";
import { money } from "@/lib/format";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/pricing";
import { IconArrow, IconClose, IconMinus, IconPlus, IconTrash } from "./icons";

export function CartDrawer() {
  const { locale, cartOpen, setCartOpen, detailed, setQty, removeFromCart, subtotal, count, totals, hydrated, coupon } = useStore();
  const dict = getDict(locale);

  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <div className={`fixed inset-0 z-[80] ${cartOpen ? "visible" : "invisible"}`} aria-hidden={!cartOpen}>
      <button
        type="button"
        aria-label={dict.nav.close}
        onClick={() => setCartOpen(false)}
        className={`absolute inset-0 bg-black/70 backdrop-blur-sm transition-opacity duration-300 ${cartOpen ? "opacity-100" : "opacity-0"}`}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={dict.cart.title}
        className={`absolute inset-y-0 end-0 flex w-full max-w-md flex-col border-s border-line bg-coal shadow-2xl shadow-black/60 transition-transform duration-300 ease-out ${
          cartOpen ? "translate-x-0" : "translate-x-full rtl:-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-5">
          <div>
            <h2 className="font-display text-3xl text-champagne">{dict.cart.title}</h2>
            <p className="mt-0.5 text-xs tracking-wide text-mist">
              {hydrated ? dict.cart.itemsCount.replace("{n}", String(count)) : "\u00a0"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            className="grid h-10 w-10 place-items-center rounded-full border border-line text-champagne transition hover:border-gold"
            aria-label={dict.nav.close}
          >
            <IconClose className="h-5 w-5" />
          </button>
        </div>

        {detailed.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
            <span className="grid h-20 w-20 place-items-center rounded-full border border-gold/30 bg-gold/5 font-display text-4xl text-gold">✦</span>
            <p className="font-display text-2xl text-champagne">{dict.cart.empty}</p>
            <p className="text-sm text-mist">{dict.cart.emptyDesc}</p>
            <Link href={`/${locale}/shop`} onClick={() => setCartOpen(false)} className="btn btn-gold mt-2">
              {dict.cart.continue}
            </Link>
          </div>
        ) : (
          <>
            <div className="border-b border-line px-6 py-4">
              <div className="mb-2 flex items-center justify-between text-xs text-mist">
                <span>{remaining > 0 ? `${dict.cart.shipping}: ${money(remaining)}` : dict.common.freeShipShort}</span>
                <span className="text-gold">{Math.round(progress)}%</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-line">
                <div className="h-full rounded-full bg-gradient-to-r from-[#8a6a2c] to-[#ecd6a4] transition-all duration-500" style={{ width: `${progress}%` }} />
              </div>
            </div>

            <ul className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
              {detailed.map(({ item, qty, lineTotal }) => (
                <li key={item.id} className="flex gap-4">
                  <Link
                    href={`/${locale}/product/${item.slug}`}
                    onClick={() => setCartOpen(false)}
                    className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-line bg-[#0a0806]"
                  >
                    <Image src={item.image} alt={pick(locale, item.name)} fill sizes="96px" className="object-cover" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          href={`/${locale}/product/${item.slug}`}
                          onClick={() => setCartOpen(false)}
                          className="block truncate text-sm font-medium text-champagne hover:text-goldlight"
                        >
                          {pick(locale, item.name)}
                        </Link>
                        <p className="mt-0.5 text-xs text-mist">{item.size}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        className="text-mist transition hover:text-red-300"
                        aria-label={dict.cart.remove}
                      >
                        <IconTrash className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="mt-auto flex items-center justify-between pt-2">
                      <div className="flex items-center rounded-full border border-line">
                        <button
                          type="button"
                          onClick={() => setQty(item.id, qty - 1)}
                          className="grid h-8 w-8 place-items-center rounded-full text-champagne transition hover:bg-gold/10"
                          aria-label="-"
                        >
                          <IconMinus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-7 text-center text-sm">{qty}</span>
                        <button
                          type="button"
                          onClick={() => setQty(item.id, qty + 1)}
                          disabled={qty >= item.stock}
                          className="grid h-8 w-8 place-items-center rounded-full text-champagne transition hover:bg-gold/10 disabled:opacity-30"
                          aria-label="+"
                        >
                          <IconPlus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold text-goldlight">{money(lineTotal)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="space-y-4 border-t border-line px-6 py-5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-mist">{dict.cart.subtotal}</span>
                <span className="text-lg font-semibold text-champagne">{money(subtotal)}</span>
              </div>
              {totals.discount > 0 && (
                <div className="flex items-center justify-between text-sm text-gold">
                  <span>
                    {dict.cart.discount} ({coupon?.code})
                  </span>
                  <span>-{money(totals.discount)}</span>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <Link href={`/${locale}/cart`} onClick={() => setCartOpen(false)} className="btn btn-outline">
                  {dict.cart.viewCart}
                </Link>
                <Link href={`/${locale}/cart#checkout`} onClick={() => setCartOpen(false)} className="btn btn-gold">
                  {dict.cart.checkout}
                  <IconArrow className="h-4 w-4 rtl:rotate-180" />
                </Link>
              </div>
              <p className="text-center text-[0.68rem] text-mist">{dict.cart.secure}</p>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
