import type { Metadata } from "next";
import { CompareClient } from "@/components/CompareClient";
import { select } from "@/lib/db";
import { getDict, isLocale } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : "en";
  return {
    title: getDict(locale).nav.compare,
    robots: { index: false, follow: true },
    alternates: { canonical: `/${locale}/compare` },
  };
}

export default async function ComparePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : "en";
  const products = (await select("products")).filter((p) => p.active);
  return <CompareClient locale={locale} products={products} />;
}
