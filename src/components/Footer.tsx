"use client";

import Link from "next/link";
import { useState } from "react";
import { Logo } from "./Logo";
import { getDict } from "@/lib/i18n";
import { storeInfo } from "@/lib/content";
import type { Locale } from "@/lib/types";
import { IconArrow, IconFacebook, IconInstagram, IconWhatsApp } from "./icons";

export function Footer({ locale, categories }: { locale: Locale; categories: { slug: string; label: string }[] }) {
  const dict = getDict(locale);
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  const subscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return;
    setDone(true);
    setEmail("");
  };

  return (
    <footer className="relative mt-24 border-t border-line bg-coal">
      <div className="pointer-events-none absolute inset-x-0 -top-px mx-auto h-px w-2/3 bg-gradient-to-r from-transparent via-gold/50 to-transparent" />
      <div className="container-x grid gap-12 py-16 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo locale={locale} />
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-mist">{dict.footer.desc}</p>
          <div className="mt-6 flex gap-3">
            <a
              href={`https://wa.me/${storeInfo.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              className="grid h-10 w-10 place-items-center rounded-full border border-line text-champagne transition hover:border-gold hover:text-gold"
            >
              <IconWhatsApp className="h-5 w-5" />
            </a>
            <a
              href={storeInfo.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="grid h-10 w-10 place-items-center rounded-full border border-line text-champagne transition hover:border-gold hover:text-gold"
            >
              <IconInstagram className="h-5 w-5" />
            </a>
            <a
              href={storeInfo.facebook}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="grid h-10 w-10 place-items-center rounded-full border border-line text-champagne transition hover:border-gold hover:text-gold"
            >
              <IconFacebook className="h-5 w-5" />
            </a>
          </div>
        </div>

        <div>
          <h3 className="eyebrow">{dict.footer.shop}</h3>
          <ul className="mt-5 space-y-3 text-sm text-champagne/80">
            <li>
              <Link href={`/${locale}/shop`} className="transition hover:text-goldlight">
                {dict.nav.shop}
              </Link>
            </li>
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/${locale}/category/${c.slug}`} className="transition hover:text-goldlight">
                  {c.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="eyebrow">{dict.footer.company}</h3>
          <ul className="mt-5 space-y-3 text-sm text-champagne/80">
            <li><Link href={`/${locale}/about`} className="transition hover:text-goldlight">{dict.nav.about}</Link></li>
            <li><Link href={`/${locale}/contact`} className="transition hover:text-goldlight">{dict.nav.contact}</Link></li>
            <li><Link href={`/${locale}/account`} className="transition hover:text-goldlight">{dict.nav.account}</Link></li>
            <li><Link href={`/${locale}/admin`} className="transition hover:text-goldlight">{dict.nav.admin}</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="eyebrow">{dict.footer.help}</h3>
          <ul className="mt-5 space-y-3 text-sm text-champagne/80">
            <li><Link href={`/${locale}/faq`} className="transition hover:text-goldlight">{dict.nav.faq}</Link></li>
            <li><Link href={`/${locale}/returns`} className="transition hover:text-goldlight">{dict.nav.returns}</Link></li>
            <li><Link href={`/${locale}/compare`} className="transition hover:text-goldlight">{dict.nav.compare}</Link></li>
            <li><Link href={`/${locale}/account?tab=wishlist`} className="transition hover:text-goldlight">{dict.nav.wishlist}</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="container-x grid gap-6 py-10 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div>
            <h3 className="font-display text-3xl text-champagne">{dict.home.newsletterTitle}</h3>
            <p className="mt-2 max-w-xl text-sm text-mist">{dict.home.newsletterDesc}</p>
          </div>
          <form onSubmit={subscribe} className="flex gap-2">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={dict.home.newsletterPlaceholder}
              aria-label={dict.home.newsletterPlaceholder}
              className="field flex-1"
            />
            <button type="submit" className="btn btn-gold shrink-0">
              <span className="hidden sm:inline">{dict.home.newsletterCta}</span>
              <IconArrow className="h-4 w-4 rtl:rotate-180" />
            </button>
          </form>
          {done && <p className="-mt-3 text-sm text-gold lg:col-start-2">{dict.home.newsletterOk}</p>}
        </div>
      </div>

      <div className="border-t border-line">
        <div className="container-x flex flex-col gap-2 py-5 text-xs text-mist md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} {storeInfo.brand}. {dict.footer.rights}</p>
          <p>{dict.footer.paymentNote}</p>
        </div>
        <p className="container-x pb-5 text-[0.68rem] text-mist/70">{dict.footer.demoNote}</p>
      </div>
    </footer>
  );
}
