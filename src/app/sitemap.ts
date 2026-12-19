import type { MetadataRoute } from "next";
import { select } from "@/lib/db";
import { locales } from "@/lib/i18n";

export const dynamic = "force-dynamic";

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");

function alternates(path: string) {
  return {
    languages: Object.fromEntries(locales.map((l) => [l, `${siteUrl}/${l}${path}`])),
  };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, categories] = await Promise.all([select("products"), select("categories")]);
  const staticPaths = ["", "/shop", "/about", "/contact", "/faq", "/returns"];
  const entries: MetadataRoute.Sitemap = [];

  for (const locale of locales) {
    for (const p of staticPaths) {
      entries.push({
        url: `${siteUrl}/${locale}${p}`,
        lastModified: new Date(),
        changeFrequency: p === "" ? "daily" : "monthly",
        priority: p === "" ? 1 : 0.6,
        alternates: alternates(p),
      });
    }
    for (const c of categories) {
      const path = `/category/${c.slug}`;
      entries.push({ url: `${siteUrl}/${locale}${path}`, changeFrequency: "weekly", priority: 0.7, alternates: alternates(path) });
    }
    for (const prod of products.filter((x) => x.active)) {
      const path = `/product/${prod.slug}`;
      entries.push({
        url: `${siteUrl}/${locale}${path}`,
        lastModified: new Date(prod.createdAt),
        changeFrequency: "weekly",
        priority: 0.8,
        alternates: alternates(path),
      });
    }
  }
  return entries;
}
