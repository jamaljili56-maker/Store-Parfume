"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStore } from "./store-provider";
import { getDict, pick } from "@/lib/i18n";
import { IconClose, IconCompare } from "./icons";

export function CompareBar() {
  const { locale, compare, hydrated, catalog, toggleCompare, clearCompare } = useStore();
  const pathname = usePathname() || "";
  const dict = getDict(locale);

  if (!hydrated || compare.length === 0 || pathname.includes("/compare")) return null;
  const items = compare.map((id) => catalog.find((p) => p.id === id)).filter((p): p is NonNullable<typeof p> => Boolean(p));
  if (items.length === 0) return null;

  return (
    <div className="fixed bottom-6 start-1/2 z-40 hidden -translate-x-1/2 items-center gap-3 rounded-full border border-gold/35 bg-coal/95 py-2 pe-2 ps-4 shadow-2xl shadow-black/60 backdrop-blur-xl md:flex rtl:translate-x-1/2">
      <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gold">
        <IconCompare className="h-4 w-4" />
        {dict.nav.compare} ({items.length})
      </span>
      <div className="flex items-center gap-1.5">
        {items.map((p) => (
          <span key={p.id} className="relative h-10 w-10 overflow-hidden rounded-full border border-line">
            <Image src={p.image} alt={pick(locale, p.name)} fill sizes="40px" className="object-cover" />
            <button
              type="button"
              onClick={() => toggleCompare(p.id)}
              aria-label={dict.cart.remove}
              className="absolute inset-0 grid place-items-center bg-black/60 text-champagne opacity-0 transition hover:opacity-100"
            >
              <IconClose className="h-3.5 w-3.5" />
            </button>
          </span>
        ))}
      </div>
      <button type="button" onClick={clearCompare} className="text-[0.68rem] uppercase tracking-wider text-mist hover:text-champagne">
        {dict.shop.clear}
      </button>
      <Link href={`/${locale}/compare`} className="btn btn-gold btn-sm">
        {dict.nav.compare}
      </Link>
    </div>
  );
}
