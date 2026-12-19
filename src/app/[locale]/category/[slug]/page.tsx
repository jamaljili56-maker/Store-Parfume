import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ShopClient } from "@/components/ShopClient";
import { select } from "@/lib/db";
import { getDict, isLocale, pick } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale: raw, slug } = await params;
  const locale: Locale = isLocale(raw) ? raw : "en";
  const cats = await select("categories", { slug });
  const cat = cats[0];
  if (!cat) return { title: "Collection" };
  return {
    title: pick(locale, cat.name),
    description: pick(locale, cat.desc),
    alternates: {
      canonical: `/${locale}/category/${slug}`,
      languages: { en: `/en/category/${slug}`, ar: `/ar/category/${slug}`, fr: `/fr/category/${slug}` },
    },
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<{ q?: string; sort?: string }>;
}) {
  const [{ locale: raw, slug }, sp] = await Promise.all([params, searchParams]);
  const locale: Locale = isLocale(raw) ? raw : "en";
  const [categories, products] = await Promise.all([select("categories"), select("products")]);
  const cat = categories.find((c) => c.slug === slug);
  if (!cat) notFound();

  const inCategory = products.filter((p) => p.active && p.category === slug);
  const dict = getDict(locale);

  return (
    <ShopClient
      locale={locale}
      products={inCategory}
      categories={categories.map((c) => ({ slug: c.slug, name: c.name }))}
      title={pick(locale, cat.name)}
      subtitle={pick(locale, cat.desc)}
      lockCategory
      initialCategory={slug}
      initialQuery={typeof sp.q === "string" ? sp.q : ""}
      initialSort={typeof sp.sort === "string" ? sp.sort : "featured"}
      key={`${slug}-${dict.shop.title}`}
    />
  );
}
