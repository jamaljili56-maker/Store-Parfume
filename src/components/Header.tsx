"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "./Logo";
import { useStore } from "./store-provider";
import { getDict, locales, localeMeta } from "@/lib/i18n";
import type { Locale } from "@/lib/types";
import { IconCart, IconClose, IconCompare, IconHeart, IconMenu, IconSearch, IconUser } from "./icons";

type HeaderProps = {
  locale: Locale;
  user: { name: string; role: string } | null;
  categories: { slug: string; label: string }[];
};

export function Header({ locale, user, categories }: HeaderProps) {
  const dict = getDict(locale);
  const pathname = usePathname() || `/${locale}`;
  const router = useRouter();
  const { count, wishlist, compare, hydrated, setCartOpen } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const rest = pathname.replace(/^\/(en|ar|fr)(?=\/|$)/, "");
  const href = (p: string) => `/${locale}${p === "/" ? "" : p}`;
  const switchTo = (l: Locale) => `/${l}${rest}`;
  const isActive = (p: string) => pathname === href(p) || (p !== "/" && pathname.startsWith(href(p)));

  const search = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    router.push(`${href("/shop")}${q ? `?q=${encodeURIComponent(q)}` : ""}`);
  };

  const navLinks = [
    { href: href("/shop"), label: dict.nav.shop },
    ...categories.slice(0, 4).map((c) => ({ href: href(`/category/${c.slug}`), label: c.label })),
    { href: href("/about"), label: dict.nav.about },
  ];

  return (
    <header className="sticky top-0 z-50">
      <div className="bg-gradient-to-r from-[#8a6a2c] via-[#d9b970] to-[#8a6a2c] text-center text-[#120d07]">
        <p className="container-x truncate py-2 text-[0.68rem] font-semibold tracking-[0.14em] uppercase">
          {dict.announce}
        </p>
      </div>
      <div
        className={`border-b transition-all duration-300 ${
          scrolled ? "border-line/80 bg-ink/90 backdrop-blur-xl" : "border-transparent bg-ink"
        }`}
      >
        <div className="container-x flex h-[4.5rem] items-center justify-between gap-4">
          {/* Mobile: menu button */}
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="grid h-10 w-10 place-items-center rounded-full text-champagne transition hover:bg-gold/10 xl:hidden"
            aria-label={dict.nav.menu}
          >
            <IconMenu className="h-6 w-6" />
          </button>

          <Logo locale={locale} className="lg:me-6" />

          <nav className="hidden items-center gap-4 xl:flex 2xl:gap-6" aria-label="Main">
            {navLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`relative whitespace-nowrap py-2 text-[0.72rem] font-medium tracking-[0.13em] uppercase transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-center after:scale-x-0 after:bg-gold after:transition-transform hover:text-goldlight hover:after:scale-x-100 ${
                  isActive(l.href.replace(href("/"), "/")) || pathname === l.href ? "text-goldlight after:scale-x-100" : "text-champagne/85"
                }`}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1">
            <form onSubmit={search} className="relative me-1 hidden 2xl:block">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={dict.nav.search}
                aria-label={dict.nav.search}
                className="h-10 w-48 rounded-full border border-line bg-char/60 ps-10 pe-4 text-sm text-champagne outline-none transition focus:border-gold"
              />
              <IconSearch className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mist" />
            </form>

            <Link
              href={href("/shop")}
              className="grid h-10 w-10 place-items-center rounded-full text-champagne transition hover:bg-gold/10 2xl:hidden"
              aria-label={dict.nav.search}
            >
              <IconSearch className="h-5 w-5" />
            </Link>

            <div className="hidden items-center rounded-full border border-line p-0.5 sm:flex">
              {locales.map((l) => (
                <Link
                  key={l}
                  href={switchTo(l)}
                  aria-label={localeMeta[l].label}
                  className={`rounded-full px-2 py-1 text-[0.65rem] font-semibold tracking-wider transition ${
                    l === locale ? "bg-gold text-[#120d07]" : "text-mist hover:text-champagne"
                  }`}
                >
                  {localeMeta[l].flag}
                </Link>
              ))}
            </div>

            <Link
              href={href("/compare")}
              className="relative hidden h-10 w-10 place-items-center rounded-full text-champagne transition hover:bg-gold/10 2xl:grid"
              aria-label={dict.nav.compare}
            >
              <IconCompare className="h-5 w-5" />
              {hydrated && compare.length > 0 && <Badge n={compare.length} />}
            </Link>

            <Link
              href={href("/account")}
              className="hidden h-10 w-10 place-items-center rounded-full text-champagne transition hover:bg-gold/10 sm:grid"
              aria-label={user ? dict.nav.account : dict.nav.signIn}
            >
              <IconUser className="h-5 w-5" />
            </Link>

            <Link
              href={href("/account?tab=wishlist")}
              className="relative hidden h-10 w-10 place-items-center rounded-full text-champagne transition hover:bg-gold/10 sm:grid"
              aria-label={dict.nav.wishlist}
            >
              <IconHeart className="h-5 w-5" />
              {hydrated && wishlist.length > 0 && <Badge n={wishlist.length} />}
            </Link>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative grid h-10 w-10 place-items-center rounded-full text-champagne transition hover:bg-gold/10"
              aria-label={dict.nav.cart}
            >
              <IconCart className="h-5 w-5" />
              {hydrated && count > 0 && <Badge n={count} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        className={`fixed inset-0 z-[70] transition xl:hidden ${menuOpen ? "visible" : "invisible"}`}
        aria-hidden={!menuOpen}
      >
        <button
          type="button"
          aria-label={dict.nav.close}
          onClick={() => setMenuOpen(false)}
          className={`absolute inset-0 bg-black/70 backdrop-blur-sm transition-opacity ${menuOpen ? "opacity-100" : "opacity-0"}`}
        />
        <aside
          className={`absolute inset-y-0 start-0 flex w-[86%] max-w-sm flex-col border-e border-line bg-coal shadow-2xl transition-transform duration-300 ${
            menuOpen ? "translate-x-0" : "-translate-x-full rtl:translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between border-b border-line px-6 py-5">
            <Logo locale={locale} />
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="grid h-10 w-10 place-items-center rounded-full border border-line text-champagne"
              aria-label={dict.nav.close}
            >
              <IconClose className="h-5 w-5" />
            </button>
          </div>
          <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-4 py-5">
            <Link href={href("/")} className="rounded-xl px-4 py-3 font-display text-2xl text-champagne hover:bg-gold/10">
              {dict.nav.home}
            </Link>
            {[{ href: href("/shop"), label: dict.nav.shop }, ...categories.map((c) => ({ href: href(`/category/${c.slug}`), label: c.label }))].map(
              (l) => (
                <Link key={l.href} href={l.href} className="rounded-xl px-4 py-3 font-display text-2xl text-champagne hover:bg-gold/10">
                  {l.label}
                </Link>
              ),
            )}
            <div className="my-3 h-px bg-line" />
            {[
              { href: href("/about"), label: dict.nav.about },
              { href: href("/contact"), label: dict.nav.contact },
              { href: href("/faq"), label: dict.nav.faq },
              { href: href("/returns"), label: dict.nav.returns },
              { href: href("/account"), label: dict.nav.account },
              { href: href("/compare"), label: dict.nav.compare },
            ].map((l) => (
              <Link key={l.href} href={l.href} className="rounded-xl px-4 py-2.5 text-sm tracking-wide text-mist hover:bg-gold/10 hover:text-champagne">
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="border-t border-line px-6 py-5">
            <p className="label">{dict.nav.menu} · {localeMeta[locale].label}</p>
            <div className="flex gap-2">
              {locales.map((l) => (
                <Link
                  key={l}
                  href={switchTo(l)}
                  className={`rounded-full border px-4 py-2 text-xs font-semibold ${
                    l === locale ? "border-gold bg-gold text-[#120d07]" : "border-line text-mist"
                  }`}
                >
                  {localeMeta[l].label}
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </header>
  );
}

function Badge({ n }: { n: number }) {
  return (
    <span className="absolute -end-0.5 -top-0.5 grid h-[1.1rem] min-w-[1.1rem] place-items-center rounded-full bg-gold px-1 text-[0.62rem] font-bold text-[#120d07]">
      {n}
    </span>
  );
}
