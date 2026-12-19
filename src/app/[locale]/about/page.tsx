import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { aboutCopy } from "@/lib/content";
import { getDict, isLocale } from "@/lib/i18n";
import type { Locale } from "@/lib/types";
import { IconArrow, IconCheck } from "@/components/icons";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : "en";
  const copy = aboutCopy[locale];
  return {
    title: copy.eyebrow,
    description: copy.lead,
    alternates: { canonical: `/${locale}/about`, languages: { en: "/en/about", ar: "/ar/about", fr: "/fr/about" } },
  };
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : "en";
  const copy = aboutCopy[locale];
  const dict = getDict(locale);

  return (
    <div className="container-x py-12 sm:py-16">
      <header className="mx-auto max-w-3xl text-center">
        <p className="eyebrow">{copy.eyebrow}</p>
        <h1 className="display mt-4 text-5xl text-champagne sm:text-6xl">{copy.title}</h1>
        <p className="mt-5 text-lg leading-relaxed text-mist">{copy.lead}</p>
      </header>

      <div className="mt-14 grid items-center gap-10 lg:grid-cols-2">
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-line">
          <Image src="/images/hero.jpg" alt="NEBULA perfume collection" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover object-[30%_center]" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
        </div>
        <div className="space-y-5 leading-relaxed text-champagne/80">
          {copy.paragraphs.map((p) => (
            <p key={p.slice(0, 24)}>{p}</p>
          ))}
          <p className="border-s-2 border-gold ps-5 font-display text-2xl italic leading-snug text-goldlight">{copy.quote}</p>
        </div>
      </div>

      <section className="mt-20">
        <h2 className="display text-center text-4xl text-champagne sm:text-5xl">{copy.valuesTitle}</h2>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {copy.values.map((v, i) => (
            <div key={v.title} className="card relative overflow-hidden p-7">
              <span className="gold-text font-display text-6xl">0{i + 1}</span>
              <h3 className="mt-3 font-display text-2xl text-champagne">{v.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-mist">{v.desc}</p>
              <IconCheck className="absolute end-6 top-7 h-5 w-5 text-gold/60" />
            </div>
          ))}
        </div>
      </section>

      <div className="card mt-16 flex flex-col items-center gap-5 p-10 text-center">
        <h2 className="display text-4xl text-champagne">{dict.home.collectionsTitle}</h2>
        <Link href={`/${locale}/shop`} className="btn btn-gold">
          {dict.hero.cta1}
          <IconArrow className="h-4 w-4 rtl:rotate-180" />
        </Link>
      </div>
    </div>
  );
}
