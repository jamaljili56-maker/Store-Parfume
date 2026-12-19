"use client";

import Image from "next/image";
import Link from "next/link";
import { useStore } from "./store-provider";
import { Countdown } from "./Countdown";
import { Stars } from "./Stars";
import { getDict, pick } from "@/lib/i18n";
import { discountPercent, money } from "@/lib/format";
import type { Locale, Product } from "@/lib/types";
import { IconCart } from "./icons";

export function DealCard({ product, locale }: { product: Product; locale: Locale }) {
  const dict = getDict(locale);
  const { addToCart } = useStore();
  const name = pick(locale, product.name);
  const off = discountPercent(product.price, product.compareAt);

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-gold/25 bg-gradient-to-b from-[#191309] via-[#100c08] to-[#0a0806] p-3 transition-colors duration-500 hover:border-gold/60">
      <div className="pointer-events-none absolute -end-16 -top-16 h-44 w-44 rounded-full bg-gold/15 blur-3xl" />
      <Link href={`/${locale}/product/${product.slug}`} className="relative block overflow-hidden rounded-xl bg-black">
        <div className="relative aspect-[4/5]">
          <Image
            src={product.image}
            alt={name}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-[1100ms] ease-out group-hover:scale-[1.06]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        </div>
        {off > 0 && (
          <span className="absolute start-3 top-3 rounded-full bg-gold px-3 py-1 text-[0.65rem] font-bold uppercase tracking-[0.12em] text-[#120d07]">
            {dict.common.off.replace("{n}", String(off))}
          </span>
        )}
      </Link>

      <div className="relative mt-4 flex flex-1 flex-col px-1 pb-1">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[11px] text-mist">
            <Stars value={product.rating} className="h-3 w-3" />
            <span>{product.rating.toFixed(1)}</span>
          </div>
          <span className="text-[0.62rem] font-medium uppercase tracking-[0.2em] text-gold/90">{product.size}</span>
        </div>
        <h3 className="mt-1.5 font-display text-2xl leading-tight text-champagne">
          <Link href={`/${locale}/product/${product.slug}`} className="transition hover:text-goldlight">
            {name}
          </Link>
        </h3>
        <p className="mt-1 line-clamp-1 text-xs text-mist">{pick(locale, product.tagline)}</p>

        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-2xl font-semibold text-goldlight">{money(product.price)}</span>
          {product.compareAt && <span className="text-sm text-mist line-through">{money(product.compareAt)}</span>}
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="text-[0.62rem] font-medium uppercase tracking-[0.16em] text-mist">{dict.home.dealsEnds}</span>
          {product.dealEndsAt && <Countdown endsAt={product.dealEndsAt} locale={locale} />}
        </div>

        <button
          type="button"
          onClick={() => addToCart(product.id)}
          disabled={product.stock <= 0}
          className="btn btn-gold btn-sm mt-4 w-full"
        >
          <IconCart className="h-4 w-4" />
          {product.stock <= 0 ? dict.product.outOfStock : dict.product.addToCart}
        </button>
      </div>
    </article>
  );
}
