"use client";

import Image from "next/image";
import Link from "next/link";
import { useStore } from "./store-provider";
import { Stars } from "./Stars";
import { getDict, pick, type Dict } from "@/lib/i18n";
import { discountPercent, money } from "@/lib/format";
import type { Locale, Product } from "@/lib/types";
import { IconCart, IconCheck, IconCompare, IconHeart } from "./icons";

type Props = { product: Product; locale: Locale; priority?: boolean };

export function ProductCard({ product, locale, priority = false }: Props) {
  const dict: Dict = getDict(locale);
  const { addToCart, wishlist, compare, hydrated, toggleWishlist, toggleCompare } = useStore();
  const name = pick(locale, product.name);
  const inWishlist = hydrated && wishlist.includes(product.id);
  const inCompare = hydrated && compare.includes(product.id);
  const off = discountPercent(product.price, product.compareAt);
  const soldOut = product.stock <= 0;

  const badges: { text: string; cls: string }[] = [];
  if (off > 0) badges.push({ text: dict.common.off.replace("{n}", String(off)), cls: "bg-gold text-[#120d07]" });
  if (product.badges.includes("new")) badges.push({ text: dict.common.new, cls: "bg-champagne text-ink" });
  else if (product.badges.includes("exclusive")) badges.push({ text: dict.common.exclusive, cls: "border border-gold/50 bg-black/50 text-goldlight" });
  else if (product.badges.includes("bestseller")) badges.push({ text: dict.common.bestseller, cls: "border border-champagne/30 bg-black/50 text-champagne" });

  return (
    <article className="group relative flex flex-col">
      <div className="relative overflow-hidden rounded-2xl border border-line/80 bg-gradient-to-b from-[#14100c] to-[#0a0806] transition-colors duration-500 group-hover:border-gold/40">
        <Link href={`/${locale}/product/${product.slug}`} className="block" aria-label={name}>
          <div className="relative aspect-square overflow-hidden">
            <Image
              src={product.image}
              alt={name}
              fill
              priority={priority}
              sizes="(min-width: 1280px) 22vw, (min-width: 768px) 33vw, 50vw"
              className="object-cover transition-transform duration-[1100ms] ease-out group-hover:scale-[1.07]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/10" />
          </div>
        </Link>

        <div className="pointer-events-none absolute start-3 top-3 flex flex-col items-start gap-1.5">
          {badges.slice(0, 2).map((b) => (
            <span key={b.text} className={`rounded-full px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-[0.12em] ${b.cls}`}>
              {b.text}
            </span>
          ))}
        </div>

        <div className="absolute end-3 top-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            aria-label={dict.product.wishlist}
            aria-pressed={inWishlist}
            className={`grid h-9 w-9 place-items-center rounded-full border backdrop-blur-md transition ${
              inWishlist ? "border-gold bg-gold/20 text-gold" : "border-white/10 bg-black/40 text-champagne hover:border-gold hover:text-gold"
            }`}
          >
            <IconHeart className={`h-4 w-4 ${inWishlist ? "fill-gold" : ""}`} />
          </button>
          <button
            type="button"
            onClick={() => toggleCompare(product.id)}
            aria-label={dict.product.compare}
            aria-pressed={inCompare}
            className={`grid h-9 w-9 place-items-center rounded-full border backdrop-blur-md transition ${
              inCompare ? "border-gold bg-gold/20 text-gold" : "border-white/10 bg-black/40 text-champagne hover:border-gold hover:text-gold"
            }`}
          >
            <IconCompare className="h-4 w-4" />
          </button>
        </div>

        <div className="absolute inset-x-3 bottom-3 hidden translate-y-2 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 lg:block">
          <button
            type="button"
            onClick={() => addToCart(product.id)}
            disabled={soldOut}
            className="btn btn-gold btn-sm w-full"
          >
            {soldOut ? dict.product.outOfStock : dict.product.addToCart}
          </button>
        </div>
      </div>

      <div className="mt-4 flex flex-1 flex-col">
        <p className="text-[0.62rem] font-medium uppercase tracking-[0.22em] text-gold/90">
          {dict.family[product.family] ?? product.family} · {product.size}
        </p>
        <h3 className="mt-1.5 font-display text-2xl leading-tight text-champagne">
          <Link href={`/${locale}/product/${product.slug}`} className="transition hover:text-goldlight">
            {name}
          </Link>
        </h3>
        <p className="mt-1 line-clamp-1 text-xs text-mist">{pick(locale, product.tagline)}</p>
        <div className="mt-2 flex items-center gap-2 text-xs text-mist">
          <Stars value={product.rating} />
          <span>
            {product.rating.toFixed(1)} · {dict.product.reviewCount.replace("{n}", String(product.reviewCount))}
          </span>
        </div>
        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-semibold text-goldlight">{money(product.price)}</span>
            {product.compareAt && <span className="text-xs text-mist line-through">{money(product.compareAt)}</span>}
          </div>
          <button
            type="button"
            onClick={() => addToCart(product.id)}
            disabled={soldOut}
            aria-label={dict.product.addToCart}
            className="grid h-10 w-10 place-items-center rounded-full border border-gold/40 bg-gold/10 text-goldlight transition hover:bg-gold hover:text-[#120d07] disabled:opacity-40 lg:hidden"
          >
            {inWishlist ? <IconCheck className="h-4 w-4" /> : <IconCart className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </article>
  );
}
