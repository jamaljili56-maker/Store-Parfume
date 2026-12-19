import Image from "next/image";
import Link from "next/link";
import { Hero } from "@/components/Hero";
import { ProductCard } from "@/components/ProductCard";
import { DealCard } from "@/components/DealCard";
import { Stars } from "@/components/Stars";
import { IconArrow, IconCheck, IconLock, IconReturn, IconShield, IconTruck } from "@/components/icons";
import { select } from "@/lib/db";
import { getDict, isLocale, pick } from "@/lib/i18n";
import { storeInfo } from "@/lib/content";
import type { Locale } from "@/lib/types";

const BENEFIT_ICONS = [IconTruck, IconShield, IconLock, IconReturn];

function SectionHead({
  eyebrow,
  title,
  desc,
  href,
  linkLabel,
}: {
  eyebrow: string;
  title: string;
  desc?: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
      <div className="max-w-2xl">
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="display mt-3 text-4xl text-champagne sm:text-5xl">{title}</h2>
        {desc && <p className="mt-3 text-sm leading-relaxed text-mist sm:text-base">{desc}</p>}
      </div>
      {href && linkLabel && (
        <Link href={href} className="group inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-gold transition hover:text-goldlight">
          {linkLabel}
          <IconArrow className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
        </Link>
      )}
    </div>
  );
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : "en";
  const dict = getDict(locale);

  const [products, categories, reviews] = await Promise.all([select("products"), select("categories"), select("reviews")]);
  const active = products.filter((p) => p.active);
  const now = Date.now();

  const bestSellers = active.filter((p) => p.badges.includes("bestseller")).slice(0, 4);
  const deals = active
    .filter((p) => p.dealEndsAt && new Date(p.dealEndsAt).getTime() > now && p.compareAt)
    .sort((a, b) => new Date(a.dealEndsAt!).getTime() - new Date(b.dealEndsAt!).getTime())
    .slice(0, 4);
  const newArrivals = active.filter((p) => p.badges.includes("new")).slice(0, 4);

  const featuredReviewIds = ["r1", "r7", "r3", "r10", "r15", "r19"];
  const featuredReviews = featuredReviewIds
    .map((id) => reviews.find((r) => r.id === id))
    .filter((r): r is NonNullable<typeof r> => Boolean(r));

  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: "NEBULA Parfums",
        url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
        logo: "/logo-mark.svg",
        sameAs: [storeInfo.instagram, storeInfo.facebook],
        contactPoint: { "@type": "ContactPoint", telephone: storeInfo.phone, email: storeInfo.email, contactType: "customer service" },
      },
      {
        "@type": "WebSite",
        name: "NEBULA Parfums",
        inLanguage: ["en", "ar", "fr"],
        potentialAction: {
          "@type": "SearchAction",
          target: `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/${locale}/shop?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />

      <Hero locale={locale} />

      {/* Benefits */}
      <section className="border-y border-line bg-coal/60">
        <div className="container-x grid grid-cols-2 gap-x-6 gap-y-8 py-10 lg:grid-cols-4">
          {dict.home.benefits.map((b, i) => {
            const Icon = BENEFIT_ICONS[i] ?? IconCheck;
            return (
              <div key={b.title} className="flex items-start gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-gold/30 bg-gold/5 text-gold">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-champagne">{b.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-mist">{b.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Collections */}
      <section className="container-x py-20 sm:py-24">
        <SectionHead eyebrow={dict.home.collectionsEyebrow} title={dict.home.collectionsTitle} desc={dict.home.collectionsDesc} href={`/${locale}/shop`} linkLabel={dict.common.viewAll} />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          {categories.map((c, i) => (
            <Link
              key={c.id}
              href={`/${locale}/category/${c.slug}`}
              className={`group relative overflow-hidden rounded-2xl border border-line/80 bg-black transition-colors hover:border-gold/50 ${
                i === 0 ? "col-span-2 md:col-span-1" : ""
              }`}
            >
              <div className="relative aspect-[4/5]">
                <Image
                  src={c.image}
                  alt={pick(locale, c.name)}
                  fill
                  sizes="(min-width: 1024px) 20vw, (min-width: 768px) 33vw, 50vw"
                  className="object-cover transition-transform duration-[1100ms] ease-out group-hover:scale-[1.08]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/25 to-transparent" />
              </div>
              <div className="absolute inset-x-0 bottom-0 p-5">
                <p className="text-[0.6rem] uppercase tracking-[0.24em] text-gold">0{i + 1}</p>
                <h3 className="mt-1 font-display text-2xl leading-tight text-champagne">{pick(locale, c.name)}</h3>
                <p className="mt-1 text-xs text-champagne/65">{pick(locale, c.desc)}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Best sellers */}
      <section className="container-x pb-20 sm:pb-24">
        <SectionHead eyebrow={dict.home.bestEyebrow} title={dict.home.bestTitle} desc={dict.home.bestDesc} href={`/${locale}/shop`} linkLabel={dict.common.viewAll} />
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
          {bestSellers.map((p, i) => (
            <ProductCard key={p.id} product={p} locale={locale} priority={i < 2} />
          ))}
        </div>
      </section>

      {/* Deals with countdown */}
      {deals.length > 0 && (
        <section className="relative overflow-hidden border-y border-line bg-[#0a0806] py-20 sm:py-24">
          <div className="pointer-events-none absolute start-1/2 top-0 h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-gold/10 blur-[140px]" />
          <div className="container-x relative">
            <SectionHead eyebrow={dict.home.dealsEyebrow} title={dict.home.dealsTitle} href={`/${locale}/shop?sort=priceAsc`} linkLabel={dict.common.viewAll} />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {deals.map((p) => (
                <DealCard key={p.id} product={p} locale={locale} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Coffret banner */}
      <section className="container-x py-20 sm:py-24">
        <div className="relative overflow-hidden rounded-3xl border border-gold/25 bg-black">
          <Image src="/images/hero.jpg" alt={dict.home.bannerTitle} fill sizes="100vw" className="object-cover object-[30%_center]" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/20 md:bg-gradient-to-r md:from-ink/10 md:via-ink/55 md:to-ink/95" />
          <div className="relative flex min-h-[440px] items-end justify-end p-7 sm:p-12 md:items-center rtl:justify-start">
            <div className="max-w-lg text-start">
              <p className="eyebrow">{dict.home.bannerEyebrow}</p>
              <h2 className="display mt-3 text-4xl text-champagne sm:text-5xl">{dict.home.bannerTitle}</h2>
              <p className="mt-4 text-sm leading-relaxed text-champagne/75 sm:text-base">{dict.home.bannerDesc}</p>
              <Link href={`/${locale}/product/discovery-coffret`} className="btn btn-gold mt-7">
                {dict.home.bannerCta}
                <IconArrow className="h-4 w-4 rtl:rotate-180" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* New arrivals */}
      {newArrivals.length > 0 && (
        <section className="container-x pb-20 sm:pb-24">
          <SectionHead eyebrow={dict.home.newEyebrow} title={dict.home.newTitle} href={`/${locale}/shop?sort=new`} linkLabel={dict.common.viewAll} />
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
            {newArrivals.map((p) => (
              <ProductCard key={p.id} product={p} locale={locale} />
            ))}
          </div>
        </section>
      )}

      {/* Story */}
      <section className="border-y border-line bg-coal/50 py-20 sm:py-24">
        <div className="container-x grid items-center gap-12 lg:grid-cols-2">
          <div className="relative">
            <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-line">
              <Image src="/images/gold-detail.jpg" alt="NEBULA Or Absolu detail" fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
            </div>
            <div className="float-y absolute -bottom-6 end-6 rounded-2xl border border-gold/30 bg-coal/95 px-6 py-4 backdrop-blur-xl">
              <p className="gold-text font-display text-4xl">{dict.home.stat1v}</p>
              <p className="mt-1 text-[0.65rem] uppercase tracking-[0.16em] text-mist">{dict.home.stat1l}</p>
            </div>
          </div>
          <div>
            <p className="eyebrow">{dict.home.storyEyebrow}</p>
            <h2 className="display mt-3 text-4xl text-champagne sm:text-5xl">{dict.home.storyTitle}</h2>
            <p className="mt-6 leading-relaxed text-champagne/75">{dict.home.storyP1}</p>
            <p className="mt-4 leading-relaxed text-mist">{dict.home.storyP2}</p>
            <div className="mt-8 grid grid-cols-3 gap-4 border-y border-line py-6">
              {[
                [dict.home.stat1v, dict.home.stat1l],
                [dict.home.stat2v, dict.home.stat2l],
                [dict.home.stat3v, dict.home.stat3l],
              ].map(([v, l]) => (
                <div key={l}>
                  <p className="gold-text font-display text-3xl sm:text-4xl">{v}</p>
                  <p className="mt-1 text-[0.65rem] uppercase tracking-[0.14em] text-mist">{l}</p>
                </div>
              ))}
            </div>
            <Link href={`/${locale}/about`} className="btn btn-outline mt-8">
              {dict.home.storyCta}
              <IconArrow className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section className="container-x py-20 sm:py-24">
        <SectionHead eyebrow={dict.home.reviewsEyebrow} title={dict.home.reviewsTitle} />
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {featuredReviews.map((r) => {
            const product = products.find((p) => p.id === r.productId);
            return (
              <figure key={r.id} className="card flex flex-col p-6">
                <Stars value={r.rating} className="h-4 w-4" />
                <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-champagne/85">“{pick(locale, r.text)}”</blockquote>
                <figcaption className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
                  <div>
                    <p className="text-sm font-medium text-champagne">{r.author}</p>
                    {product && (
                      <Link href={`/${locale}/product/${product.slug}`} className="text-xs text-gold hover:text-goldlight">
                        {pick(locale, product.name)}
                      </Link>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-gold/30 px-2.5 py-1 text-[0.6rem] uppercase tracking-wider text-gold">
                    <IconCheck className="h-3 w-3" />
                    {dict.product.verified}
                  </span>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </section>
    </>
  );
}
