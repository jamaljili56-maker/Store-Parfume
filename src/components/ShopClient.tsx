"use client";

import { useEffect, useMemo, useState } from "react";
import { ProductCard } from "./ProductCard";
import { getDict, pick } from "@/lib/i18n";
import { money } from "@/lib/format";
import type { Category, L10n, Locale, Product } from "@/lib/types";
import { IconClose, IconSearch } from "./icons";

type Props = {
  locale: Locale;
  products: Product[];
  categories: Pick<Category, "slug" | "name">[];
  title: string;
  subtitle: string;
  lockCategory?: boolean;
  initialCategory?: string;
  initialQuery?: string;
  initialSort?: string;
};

const FAMILIES = ["amber", "floral", "woody", "fresh", "oriental"] as const;

export function ShopClient({
  locale,
  products,
  categories,
  title,
  subtitle,
  lockCategory = false,
  initialCategory,
  initialQuery = "",
  initialSort = "featured",
}: Props) {
  const dict = getDict(locale);
  const s = dict.shop;

  const prices = products.map((p) => p.price);
  const minPrice = prices.length ? Math.floor(Math.min(...prices)) : 0;
  const maxPrice = prices.length ? Math.ceil(Math.max(...prices)) : 300;
  const sizes = useMemo(() => Array.from(new Set(products.map((p) => p.size))), [products]);

  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory ?? "all");
  const [family, setFamily] = useState("all");
  const [size, setSize] = useState("all");
  const [price, setPrice] = useState(maxPrice);
  const [sort, setSort] = useState(initialSort);
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => setQuery(initialQuery), [initialQuery]);
  useEffect(() => {
    if (initialSort) setSort(initialSort);
  }, [initialSort]);

  const activeFilters =
    (query.trim() ? 1 : 0) + (category !== "all" && !lockCategory ? 1 : 0) + (family !== "all" ? 1 : 0) + (size !== "all" ? 1 : 0) + (price < maxPrice ? 1 : 0);

  const clearAll = () => {
    setQuery("");
    setCategory(lockCategory ? initialCategory ?? "all" : "all");
    setFamily("all");
    setSize("all");
    setPrice(maxPrice);
    setSort("featured");
  };

  const filtered = useMemo(() => {
    let list = products.slice();
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter((p) =>
        [
          p.name.en, p.name.ar, p.name.fr, p.tagline.en, p.tagline.ar, p.tagline.fr,
          p.family, p.sku, p.size, p.notes.top.en, p.notes.heart.en, p.notes.base.en,
        ]
          .join(" ")
          .toLowerCase()
          .includes(q),
      );
    }
    if (!lockCategory && category !== "all") list = list.filter((p) => p.category === category);
    if (family !== "all") list = list.filter((p) => p.family === family);
    if (size !== "all") list = list.filter((p) => p.size === size);
    list = list.filter((p) => p.price <= price);

    switch (sort) {
      case "priceAsc":
        list.sort((a, b) => a.price - b.price);
        break;
      case "priceDesc":
        list.sort((a, b) => b.price - a.price);
        break;
      case "new":
        list.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
        break;
      case "rating":
        list.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
        break;
      default:
        break;
    }
    return list;
  }, [products, query, category, family, size, price, sort, lockCategory]);

  const pill = (active: boolean) =>
    `rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
      active ? "border-gold bg-gold text-[#120d07]" : "border-line text-champagne/80 hover:border-gold/60 hover:text-champagne"
    }`;

  const filtersPanel = (
    <div className="space-y-7">
      <div>
        <p className="label">{s.searchPlaceholder}</p>
        <div className="relative">
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={s.searchPlaceholder} className="field ps-10" aria-label={s.searchPlaceholder} />
          <IconSearch className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mist" />
        </div>
      </div>

      {!lockCategory && (
        <div>
          <p className="label">{s.category}</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setCategory("all")} className={pill(category === "all")}>
              {s.all}
            </button>
            {categories.map((c) => (
              <button key={c.slug} type="button" onClick={() => setCategory(c.slug)} className={pill(category === c.slug)}>
                {pick(locale, c.name)}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <p className="label">{s.family}</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setFamily("all")} className={pill(family === "all")}>
            {s.all}
          </button>
          {FAMILIES.map((f) => (
            <button key={f} type="button" onClick={() => setFamily(f)} className={pill(family === f)}>
              {dict.family[f]}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="label">{s.size}</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setSize("all")} className={pill(size === "all")}>
            {s.all}
          </button>
          {sizes.map((sz) => (
            <button key={sz} type="button" onClick={() => setSize(sz)} className={pill(size === sz)}>
              {sz}
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <p className="label mb-0">{s.maxPrice}</p>
          <span className="text-sm font-semibold text-goldlight">{money(price)}</span>
        </div>
        <input
          type="range"
          min={minPrice}
          max={maxPrice}
          step={5}
          value={price}
          onChange={(e) => setPrice(Number(e.target.value))}
          className="w-full accent-[#c8a45c]"
          aria-label={s.maxPrice}
        />
        <div className="mt-1 flex justify-between text-[11px] text-mist">
          <span>{money(minPrice)}</span>
          <span>{money(maxPrice)}</span>
        </div>
      </div>

      {activeFilters > 0 && (
        <button type="button" onClick={clearAll} className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gold hover:text-goldlight">
          <IconClose className="h-3.5 w-3.5" />
          {s.clear}
        </button>
      )}
    </div>
  );

  return (
    <div className="container-x py-12 sm:py-16">
      <header className="mb-10 max-w-2xl">
        <p className="eyebrow">NEBULA · {dict.nav.shop}</p>
        <h1 className="display mt-3 text-5xl text-champagne sm:text-6xl">{title}</h1>
        <p className="mt-3 text-mist">{subtitle}</p>
      </header>

      <div className="grid gap-10 lg:grid-cols-[250px_1fr]">
        <aside className="lg:sticky lg:top-32 lg:self-start">
          <button
            type="button"
            onClick={() => setFiltersOpen((v) => !v)}
            className="btn btn-outline mb-4 w-full lg:hidden"
            aria-expanded={filtersOpen}
          >
            {s.filters}
            {activeFilters > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1.5 text-[0.65rem] font-bold text-[#120d07]">{activeFilters}</span>}
          </button>
          <div className={`${filtersOpen ? "card block p-5" : "hidden"} lg:card lg:block lg:p-6`}>{filtersPanel}</div>
        </aside>

        <div>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-mist">
              <span className="font-semibold text-champagne">{filtered.length}</span> {filtered.length === 1 ? s.result : s.results}
            </p>
            <label className="flex items-center gap-3 text-sm text-mist">
              <span className="label mb-0">{s.sort}</span>
              <select value={sort} onChange={(e) => setSort(e.target.value)} className="field h-10 w-auto pe-8 text-sm" aria-label={s.sort}>
                <option value="featured">{s.sortFeatured}</option>
                <option value="priceAsc">{s.sortPriceAsc}</option>
                <option value="priceDesc">{s.sortPriceDesc}</option>
                <option value="new">{s.sortNew}</option>
                <option value="rating">{s.sortRating}</option>
              </select>
            </label>
          </div>

          {filtered.length === 0 ? (
            <div className="card flex flex-col items-center gap-3 px-6 py-20 text-center">
              <span className="font-display text-5xl text-gold">✦</span>
              <p className="font-display text-3xl text-champagne">{s.noResults}</p>
              <p className="text-sm text-mist">{s.noResultsDesc}</p>
              <button type="button" onClick={clearAll} className="btn btn-gold mt-3">
                {s.clear}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-5 md:grid-cols-3">
              {filtered.map((p, i) => (
                <ProductCard key={p.id} product={p} locale={locale} priority={i < 3} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
