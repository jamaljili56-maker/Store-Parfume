import type { Metadata } from "next";
import { ShopClient } from "@/components/ShopClient";
import { select } from "@/lib/db";
import { getDict, isLocale, pick } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : "en";
  const dict = getDict(locale);
  return {
    title: dict.shop.title,
    description: dict.shop.subtitle,
    alternates: { canonical: `/${locale}/shop`, languages: { en: "/en/shop", ar: "/ar/shop", fr: "/fr/shop" } },
  };
}

export default async function ShopPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string; sort?: string; category?: string }>;
}) {
  const [{ locale: raw }, sp] = await Promise.all([params, searchParams]);
  const locale: Locale = isLocale(raw) ? raw : "en";
  const dict = getDict(locale);
  const [products, categories] = await Promise.all([select("products"), select("categories")]);
  const active = products.filter((p) => p.active);

  return (
    <ShopClient
      locale={locale}
      products={active}
      categories={categories.map((c) => ({ slug: c.slug, name: c.name }))}
      title={dict.shop.title}
      subtitle={dict.shop.subtitle}
      initialQuery={typeof sp.q === "string" ? sp.q : ""}
      initialSort={typeof sp.sort === "string" ? sp.sort : "featured"}
      initialCategory={typeof sp.category === "string" ? sp.category : undefined}
    />
  );
}
