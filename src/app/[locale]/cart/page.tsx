import type { Metadata } from "next";
import { CartClient } from "@/components/CartClient";
import { getDict, isLocale } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : "en";
  const dict = getDict(locale);
  return {
    title: dict.cart.title,
    robots: { index: false, follow: true },
    alternates: { canonical: `/${locale}/cart` },
  };
}

export default async function CartPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : "en";
  return <CartClient locale={locale} />;
}
