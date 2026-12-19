"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useStore } from "./store-provider";
import { getDict, type Dict } from "@/lib/i18n";
import type { Locale, Product } from "@/lib/types";
import { IconCart, IconCheck, IconCompare, IconHeart, IconMinus, IconPlus } from "./icons";

export function ProductPurchase({ product, locale }: { product: Product; locale: Locale }) {
  const dict: Dict = getDict(locale);
  const router = useRouter();
  const { addToCart, wishlist, compare, hydrated, toggleWishlist, toggleCompare } = useStore();
  const [qty, setQty] = useState(1);

  const soldOut = product.stock <= 0;
  const low = !soldOut && product.stock <= 5;
  const inWishlist = hydrated && wishlist.includes(product.id);
  const inCompare = hydrated && compare.includes(product.id);

  const buyNow = () => {
    addToCart(product.id, qty, false);
    router.push(`/${locale}/cart#checkout`);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-sm">
        <span className={`h-2 w-2 rounded-full ${soldOut ? "bg-red-400" : low ? "bg-amber-400" : "bg-emerald-400"}`} />
        <span className={soldOut ? "text-red-300" : low ? "text-amber-300" : "text-emerald-300"}>
          {soldOut ? dict.product.outOfStock : low ? `${dict.product.lowStock} · ${dict.product.onlyLeft.replace("{n}", String(product.stock))}` : dict.product.inStock}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex h-12 items-center rounded-full border border-line bg-char/60">
          <button
            type="button"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            disabled={qty <= 1}
            className="grid h-12 w-12 place-items-center rounded-full text-champagne transition hover:bg-gold/10 disabled:opacity-30"
            aria-label="-"
          >
            <IconMinus className="h-4 w-4" />
          </button>
          <span className="w-8 text-center text-base font-semibold" aria-label={dict.product.qty}>
            {qty}
          </span>
          <button
            type="button"
            onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
            disabled={qty >= product.stock}
            className="grid h-12 w-12 place-items-center rounded-full text-champagne transition hover:bg-gold/10 disabled:opacity-30"
            aria-label="+"
          >
            <IconPlus className="h-4 w-4" />
          </button>
        </div>

        <button type="button" onClick={() => addToCart(product.id, qty)} disabled={soldOut} className="btn btn-gold h-12 flex-1 min-w-[12rem]">
          <IconCart className="h-4 w-4" />
          {dict.product.addToCart}
        </button>
      </div>

      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={buyNow} disabled={soldOut} className="btn btn-outline h-12 flex-1 min-w-[10rem]">
          {dict.product.buyNow}
        </button>
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-pressed={inWishlist}
          className={`btn h-12 ${inWishlist ? "btn-gold" : "btn-dark"}`}
        >
          <IconHeart className={`h-4 w-4 ${inWishlist ? "fill-current" : ""}`} />
          {dict.product.wishlist}
        </button>
        <button
          type="button"
          onClick={() => toggleCompare(product.id)}
          aria-pressed={inCompare}
          className={`btn h-12 ${inCompare ? "btn-gold" : "btn-dark"}`}
        >
          {inCompare ? <IconCheck className="h-4 w-4" /> : <IconCompare className="h-4 w-4" />}
          {dict.product.compare}
        </button>
      </div>
    </div>
  );
}
