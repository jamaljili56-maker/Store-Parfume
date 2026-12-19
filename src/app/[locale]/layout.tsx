import type { Metadata, Viewport } from "next";
import { redirect } from "next/navigation";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cormorant-garamond/700.css";
import "@fontsource/cormorant-garamond/400-italic.css";
import "@fontsource/cormorant-garamond/500-italic.css";
import "@fontsource/cairo/400.css";
import "@fontsource/cairo/600.css";
import "@fontsource/cairo/700.css";
import "../globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { MobileCartBar } from "@/components/MobileCartBar";
import { CompareBar } from "@/components/CompareBar";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { Analytics } from "@/components/Analytics";
import { StoreProvider } from "@/components/store-provider";
import { select } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { dir, getDict, isLocale, locales, pick } from "@/lib/i18n";
import type { CatalogItem } from "@/lib/pricing";
import type { CouponInfo } from "@/lib/pricing";

export const dynamic = "force-dynamic";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const viewport: Viewport = {
  themeColor: "#080706",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : "en";
  const dict = getDict(locale);
  const titles: Record<string, string> = {
    en: "NEBULA Parfums — Luxury Fragrances from Grasse",
    ar: "نيبولا للعطور — عطور فاخرة من غراس",
    fr: "NEBULA Parfums — Parfums de luxe de Grasse",
  };
  return {
    metadataBase: new URL(siteUrl),
    title: { default: titles[locale], template: "%s | NEBULA Parfums" },
    description: dict.hero.desc,
    applicationName: "NEBULA Parfums",
    keywords: ["perfume", "parfum", "fragrance", "luxury", "NEBULA", "عطور", "eau de parfum", "extrait"],
    alternates: {
      canonical: `/${locale}`,
      languages: { en: "/en", ar: "/ar", fr: "/fr", "x-default": "/en" },
    },
    openGraph: {
      type: "website",
      siteName: "NEBULA Parfums",
      title: titles[locale],
      description: dict.hero.desc,
      url: `/${locale}`,
      locale: locale === "ar" ? "ar_MA" : locale === "fr" ? "fr_FR" : "en_US",
      images: [{ url: "/images/hero.jpg", width: 1392, height: 752, alt: "NEBULA Parfums collection" }],
    },
    twitter: {
      card: "summary_large_image",
      title: titles[locale],
      description: dict.hero.desc,
      images: ["/images/hero.jpg"],
    },
    icons: { icon: "/icon.svg" },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) redirect(`/en`);
  const locale = raw;

  const [categories, allProducts, allCoupons, user] = await Promise.all([
    select("categories"),
    select("products"),
    select("coupons"),
    getCurrentUser(),
  ]);

  const catalog: CatalogItem[] = allProducts
    .filter((p) => p.active)
    .map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      price: p.price,
      compareAt: p.compareAt,
      image: p.image,
      size: p.size,
      stock: p.stock,
      category: p.category,
      family: p.family,
    }));

  const coupons: CouponInfo[] = allCoupons.filter((c) => c.active).map((c) => ({ code: c.code, percent: c.percent, minSubtotal: c.minSubtotal }));

  const navCategories = categories.map((c) => ({ slug: c.slug, label: pick(locale, c.name) }));

  return (
    <html lang={locale} dir={dir(locale)} data-scroll-behavior="smooth">
      <body className="min-h-screen bg-ink font-sans text-champagne antialiased">
        <StoreProvider locale={locale} catalog={catalog} coupons={coupons}>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-gold focus:px-4 focus:py-2 focus:text-sm focus:text-ink"
          >
            {getDict(locale).nav.home}
          </a>
          <Header locale={locale} user={user ? { name: user.name, role: user.role } : null} categories={navCategories} />
          <main id="main" className="min-h-[60vh]">
            {children}
          </main>
          <Footer locale={locale} categories={navCategories} />
          <CartDrawer />
          <CompareBar />
          <MobileCartBar />
          <WhatsAppButton />
        </StoreProvider>
        <Analytics />
      </body>
    </html>
  );
}

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}
