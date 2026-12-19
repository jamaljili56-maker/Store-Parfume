"use client";

import Image from "next/image";
import Link from "next/link";
import { useStore } from "./store-provider";
import { Stars } from "./Stars";
import { getDict, pick } from "@/lib/i18n";
import { money } from "@/lib/format";
import type { Locale, Product } from "@/lib/types";
import { IconClose } from "./icons";

export function CompareClient({ locale, products }: { locale: Locale; products: Product[] }) {
  const dict = getDict(locale);
  const { compare, hydrated, toggleCompare, clearCompare, addToCart } = useStore();

  if (!hydrated) return <div className="container-x py-16"><div className="skeleton h-80 w-full" /></div>;

  const items = compare.map((id) => products.find((p) => p.id === id)).filter((p): p is Product => Boolean(p));

  if (items.length === 0) {
    return (
      <div className="container-x flex flex-col items-center gap-4 py-24 text-center">
        <span className="grid h-20 w-20 place-items-center rounded-full border border-gold/30 bg-gold/5 font-display text-4xl text-gold">⇄</span>
        <h1 className="font-display text-4xl text-champagne sm:text-5xl">{dict.nav.compare}</h1>
        <p className="max-w-md text-mist">{dict.shop.noResultsDesc}</p>
        <Link href={`/${locale}/shop`} className="btn btn-gold mt-2">{dict.common.shopNow}</Link>
      </div>
    );
  }

  const rows: { label: string; render: (p: Product) => React.ReactNode }[] = [
    { label: dict.product.price, render: (p) => <span className="text-lg font-semibold text-goldlight">{money(p.price)}</span> },
    { label: dict.product.family, render: (p) => dict.family[p.family] ?? p.family },
    { label: dict.product.concentration, render: (p) => dict.conc[p.concentration] ?? p.concentration },
    { label: dict.product.size, render: (p) => p.size },
    { label: dict.product.longevity, render: (p) => p.longevity },
    { label: dict.product.sillage, render: (p) => p.sillage },
    { label: dict.product.notes, render: (p) => <span className="text-xs leading-relaxed">{[p.notes.top, p.notes.heart, p.notes.base].map((n) => pick(locale, n)).join(" · ")}</span> },
    { label: dict.product.reviewsTitle, render: (p) => (
      <span className="inline-flex items-center gap-2">
        <Stars value={p.rating} /> {p.rating.toFixed(1)} ({p.reviewCount})
      </span>
    ) },
    { label: dict.product.inStock, render: (p) => (p.stock > 0 ? <span className="text-emerald-300">{dict.product.inStock}</span> : <span className="text-red-300">{dict.product.outOfStock}</span>) },
  ];

  return (
    <div className="container-x py-12 sm:py-16">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">NEBULA · {dict.nav.compare}</p>
          <h1 className="display mt-3 text-5xl text-champagne sm:text-6xl">{dict.nav.compare}</h1>
        </div>
        <button type="button" onClick={clearCompare} className="btn btn-outline btn-sm">{dict.shop.clear}</button>
      </header>

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-line">
              <th className="w-40 p-5 text-start align-bottom text-[0.65rem] uppercase tracking-[0.2em] text-mist">NEBULA</th>
              {items.map((p) => (
                <th key={p.id} className="min-w-[190px] p-5 text-start align-top font-normal">
                  <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-line bg-black">
                    <Image src={p.image} alt={pick(locale, p.name)} fill sizes="200px" className="object-cover" />
                    <button
                      type="button"
                      onClick={() => toggleCompare(p.id)}
                      aria-label={dict.cart.remove}
                      className="absolute end-2 top-2 grid h-8 w-8 place-items-center rounded-full border border-white/15 bg-black/60 text-champagne hover:border-gold hover:text-gold"
                    >
                      <IconClose className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <Link href={`/${locale}/product/${p.slug}`} className="mt-3 block font-display text-2xl leading-tight text-champagne hover:text-goldlight">
                    {pick(locale, p.name)}
                  </Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={r.label} className="hover:bg-gold/[0.03]">
                <th className="p-5 text-start align-top text-xs font-medium uppercase tracking-wider text-mist">{r.label}</th>
                {items.map((p) => (
                  <td key={p.id} className="p-5 align-top text-champagne/90">{r.render(p)}</td>
                ))}
              </tr>
            ))}
            <tr>
              <th className="p-5" />
              {items.map((p) => (
                <td key={p.id} className="p-5">
                  <button type="button" onClick={() => addToCart(p.id)} disabled={p.stock <= 0} className="btn btn-gold btn-sm w-full">
                    {p.stock <= 0 ? dict.product.outOfStock : dict.product.addToCart}
                  </button>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
