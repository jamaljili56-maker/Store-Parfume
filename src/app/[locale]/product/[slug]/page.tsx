import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductGallery } from "@/components/ProductGallery";
import { ProductPurchase } from "@/components/ProductPurchase";
import { ProductCard } from "@/components/ProductCard";
import { Stars } from "@/components/Stars";
import { IconCheck, IconDrop, IconReturn, IconShield, IconTruck } from "@/components/icons";
import { select } from "@/lib/db";
import { getDict, isLocale, pick } from "@/lib/i18n";
import { discountPercent, formatDate, money } from "@/lib/format";
import type { Locale } from "@/lib/types";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale: raw, slug } = await params;
  const locale: Locale = isLocale(raw) ? raw : "en";
  const found = await select("products", { slug });
  const product = found.find((p) => p.active);
  if (!product) return { title: "Fragrance" };
  const dict = getDict(locale);
  const name = pick(locale, product.name);
  const desc = pick(locale, product.desc);
  const title = `${name} — ${dict.conc[product.concentration] ?? ""} ${product.size}`;
  return {
    title,
    description: desc.slice(0, 158),
    alternates: {
      canonical: `/${locale}/product/${slug}`,
      languages: { en: `/en/product/${slug}`, ar: `/ar/product/${slug}`, fr: `/fr/product/${slug}` },
    },
    openGraph: {
      type: "website",
      title: `${name} | NEBULA Parfums`,
      description: pick(locale, product.tagline),
      url: `/${locale}/product/${slug}`,
      images: [{ url: product.image, width: 900, height: 900, alt: name }],
    },
    twitter: { card: "summary_large_image", title, description: pick(locale, product.tagline), images: [product.image] },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: raw, slug } = await params;
  const locale: Locale = isLocale(raw) ? raw : "en";
  const dict = getDict(locale);

  const [products, categories, reviews] = await Promise.all([select("products"), select("categories"), select("reviews")]);
  const product = products.find((p) => p.slug === slug && p.active);
  if (!product) notFound();

  const category = categories.find((c) => c.slug === product.category);
  const productReviews = reviews.filter((r) => r.productId === product.id).sort((a, b) => +new Date(b.date) - +new Date(a.date));
  const related = products
    .filter((p) => p.active && p.id !== product.id && (p.category === product.category || p.family === product.family))
    .slice(0, 4);

  const name = pick(locale, product.name);
  const off = discountPercent(product.price, product.compareAt);

  const ld = {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    description: pick(locale, product.desc),
    image: product.gallery.map((g) => `${siteUrl}${g}`),
    sku: product.sku,
    brand: { "@type": "Brand", name: "NEBULA" },
    category: category ? pick(locale, category.name) : product.category,
    aggregateRating: { "@type": "AggregateRating", ratingValue: product.rating, reviewCount: product.reviewCount, bestRating: 5 },
    review: productReviews.slice(0, 3).map((r) => ({
      "@type": "Review",
      author: { "@type": "Person", name: r.author },
      datePublished: r.date,
      reviewRating: { "@type": "Rating", ratingValue: r.rating, bestRating: 5 },
      reviewBody: pick(locale, r.text),
    })),
    offers: {
      "@type": "Offer",
      url: `${siteUrl}/${locale}/product/${product.slug}`,
      priceCurrency: "USD",
      price: product.price,
      availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@type": "Organization", name: "NEBULA Parfums" },
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingRate: { "@type": "MonetaryAmount", value: 0, currency: "USD" },
        shippingDestination: { "@type": "DefinedRegion", addressCountry: ["MA", "FR", "AE", "SA", "US", "GB"] },
      },
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        applicableCountry: ["MA", "FR", "AE", "SA", "US", "GB"],
        returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
        merchantReturnDays: 30,
        returnMethod: "https://schema.org/ReturnByMail",
        returnFees: "https://schema.org/FreeReturn",
      },
    },
  };

  const notes = [
    { label: dict.product.top, value: pick(locale, product.notes.top), n: "01" },
    { label: dict.product.heart, value: pick(locale, product.notes.heart), n: "02" },
    { label: dict.product.base, value: pick(locale, product.notes.base), n: "03" },
  ];

  const specs: [string, string][] = [
    [dict.product.sku, product.sku],
    [dict.product.size, product.size],
    [dict.product.concentration, dict.conc[product.concentration] ?? product.concentration],
    [dict.product.family, dict.family[product.family] ?? product.family],
    [dict.product.longevity, product.longevity],
    [dict.product.sillage, product.sillage],
    [dict.product.madeIn, product.madeIn],
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />

      <div className="container-x py-8 sm:py-12">
        <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-2 text-xs text-mist">
          <Link href={`/${locale}`} className="hover:text-goldlight">{dict.nav.home}</Link>
          <span>/</span>
          <Link href={`/${locale}/shop`} className="hover:text-goldlight">{dict.nav.shop}</Link>
          {category && (
            <>
              <span>/</span>
              <Link href={`/${locale}/category/${category.slug}`} className="hover:text-goldlight">{pick(locale, category.name)}</Link>
            </>
          )}
          <span>/</span>
          <span className="text-champagne">{name}</span>
        </nav>

        <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <ProductGallery images={product.gallery.length ? product.gallery : [product.image]} alt={name} zoomHint={dict.product.zoomHint} />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="eyebrow">
                {dict.family[product.family]} · {dict.conc[product.concentration]}
              </span>
              {product.badges.includes("exclusive") && (
                <span className="rounded-full border border-gold/50 bg-gold/10 px-2.5 py-0.5 text-[0.6rem] font-bold uppercase tracking-wider text-goldlight">
                  {dict.common.exclusive}
                </span>
              )}
              {product.badges.includes("new") && (
                <span className="rounded-full bg-champagne px-2.5 py-0.5 text-[0.6rem] font-bold uppercase tracking-wider text-ink">
                  {dict.common.new}
                </span>
              )}
            </div>

            <h1 className="display mt-3 text-5xl text-champagne sm:text-6xl">{name}</h1>
            <p className="mt-2 font-display text-xl italic text-goldlight/90">{pick(locale, product.tagline)}</p>

            <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
              <Stars value={product.rating} className="h-4 w-4" />
              <span className="text-champagne">{product.rating.toFixed(1)}</span>
              <a href="#reviews" className="text-mist underline-offset-4 hover:text-goldlight hover:underline">
                {dict.product.reviewCount.replace("{n}", String(product.reviewCount))}
              </a>
            </div>

            <div className="mt-6 flex flex-wrap items-baseline gap-3">
              <span className="font-display text-5xl text-goldlight">{money(product.price)}</span>
              {product.compareAt && <span className="text-lg text-mist line-through">{money(product.compareAt)}</span>}
              {off > 0 && (
                <span className="rounded-full bg-gold px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#120d07]">
                  {dict.product.save.replace("{n}", String(off))}
                </span>
              )}
            </div>

            <p className="mt-6 leading-relaxed text-champagne/80">{pick(locale, product.desc)}</p>

            {/* Notes pyramid */}
            <div className="mt-8">
              <p className="eyebrow">{dict.product.notes}</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {notes.map((n) => (
                  <div key={n.n} className="rounded-2xl border border-line bg-char/50 p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-gold">{n.label}</span>
                      <span className="font-display text-2xl text-line">{n.n}</span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-champagne/90">{n.value}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 border-t border-line pt-8">
              <ProductPurchase product={product} locale={locale} />
            </div>

            <ul className="mt-8 grid gap-3 rounded-2xl border border-line bg-char/40 p-5 text-sm text-champagne/85 sm:grid-cols-3">
              <li className="flex items-center gap-2"><IconTruck className="h-4 w-4 shrink-0 text-gold" />{dict.product.freeShip}</li>
              <li className="flex items-center gap-2"><IconShield className="h-4 w-4 shrink-0 text-gold" />{dict.product.authentic}</li>
              <li className="flex items-center gap-2"><IconReturn className="h-4 w-4 shrink-0 text-gold" />{dict.product.returnsNote}</li>
            </ul>

            <div className="mt-8">
              <p className="eyebrow">{dict.product.specs}</p>
              <dl className="mt-4 divide-y divide-line border-y border-line text-sm">
                {specs.map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between gap-4 py-3">
                    <dt className="text-mist">{k}</dt>
                    <dd className="text-end font-medium text-champagne">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>

        {/* Reviews */}
        <section id="reviews" className="mt-20 scroll-mt-32 border-t border-line pt-14 sm:mt-24">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow">{dict.product.reviewsTitle}</p>
              <h2 className="display mt-3 text-4xl text-champagne sm:text-5xl">{dict.product.reviewCount.replace("{n}", String(product.reviewCount))}</h2>
            </div>
            <div className="flex items-center gap-4 rounded-2xl border border-line bg-char/50 px-5 py-4">
              <span className="gold-text font-display text-5xl">{product.rating.toFixed(1)}</span>
              <div>
                <Stars value={product.rating} className="h-4 w-4" />
                <p className="mt-1 text-xs text-mist">{dict.product.verified}</p>
              </div>
            </div>
          </div>

          {productReviews.length > 0 ? (
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              {productReviews.map((r) => (
                <figure key={r.id} className="card p-6">
                  <div className="flex items-center justify-between gap-3">
                    <Stars value={r.rating} className="h-4 w-4" />
                    <span className="inline-flex items-center gap-1 rounded-full border border-gold/30 px-2.5 py-1 text-[0.6rem] uppercase tracking-wider text-gold">
                      <IconCheck className="h-3 w-3" />
                      {dict.product.verified}
                    </span>
                  </div>
                  <blockquote className="mt-4 text-sm leading-relaxed text-champagne/85">“{pick(locale, r.text)}”</blockquote>
                  <figcaption className="mt-4 flex items-center justify-between border-t border-line pt-4 text-xs text-mist">
                    <span className="font-medium text-champagne">{r.author}</span>
                    <time dateTime={r.date}>{formatDate(r.date, locale)}</time>
                  </figcaption>
                </figure>
              ))}
            </div>
          ) : (
            <p className="mt-8 flex items-center gap-2 text-sm text-mist">
              <IconDrop className="h-4 w-4 text-gold" />
              {productReviews.length === 0 ? dict.product.verified : ""}
            </p>
          )}
        </section>

        {/* Related */}
        {related.length > 0 && (
          <section className="mt-20 border-t border-line pt-14 sm:mt-24">
            <p className="eyebrow">{dict.product.related}</p>
            <h2 className="display mt-3 text-4xl text-champagne sm:text-5xl">{dict.shop.title}</h2>
            <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} locale={locale} />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
