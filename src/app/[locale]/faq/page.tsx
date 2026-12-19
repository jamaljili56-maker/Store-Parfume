import type { Metadata } from "next";
import Link from "next/link";
import { faqItems } from "@/lib/content";
import { getDict, isLocale, pick } from "@/lib/i18n";
import type { Locale } from "@/lib/types";
import { IconPlus } from "@/components/icons";

const TITLE: Record<Locale, { title: string; lead: string; more: string; cta: string }> = {
  en: { title: "Frequently asked questions", lead: "Everything you need to know about our fragrances, delivery and returns.", more: "Still have a question?", cta: "Contact our team" },
  ar: { title: "الأسئلة الشائعة", lead: "كل ما تحتاج معرفته عن عطورنا والتوصيل والإرجاع.", more: "ما زال لديك سؤال؟", cta: "تواصل مع فريقنا" },
  fr: { title: "Questions fréquentes", lead: "Tout ce qu'il faut savoir sur nos parfums, la livraison et les retours.", more: "Une autre question ?", cta: "Contacter notre équipe" },
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : "en";
  return {
    title: TITLE[locale].title,
    description: TITLE[locale].lead,
    alternates: { canonical: `/${locale}/faq`, languages: { en: "/en/faq", ar: "/ar/faq", fr: "/fr/faq" } },
  };
}

export default async function FaqPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : "en";
  const t = TITLE[locale];
  const dict = getDict(locale);

  const ld = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map((f) => ({
      "@type": "Question",
      name: pick(locale, f.q),
      acceptedAnswer: { "@type": "Answer", text: pick(locale, f.a) },
    })),
  };

  return (
    <div className="container-x py-12 sm:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <header className="mx-auto max-w-2xl text-center">
        <p className="eyebrow">NEBULA · {dict.nav.faq}</p>
        <h1 className="display mt-3 text-5xl text-champagne sm:text-6xl">{t.title}</h1>
        <p className="mt-4 text-mist">{t.lead}</p>
      </header>

      <div className="mx-auto mt-12 max-w-3xl space-y-3">
        {faqItems.map((f, i) => (
          <details key={i} className="group card overflow-hidden px-6 py-5 open:border-gold/40" open={i === 0}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-start font-display text-2xl text-champagne marker:hidden [&::-webkit-details-marker]:hidden">
              {pick(locale, f.q)}
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-gold/35 text-gold transition group-open:rotate-45">
                <IconPlus className="h-4 w-4" />
              </span>
            </summary>
            <p className="mt-4 text-sm leading-relaxed text-mist">{pick(locale, f.a)}</p>
          </details>
        ))}
      </div>

      <div className="card mx-auto mt-12 flex max-w-3xl flex-col items-center gap-4 p-8 text-center sm:flex-row sm:justify-between sm:text-start">
        <p className="font-display text-2xl text-champagne">{t.more}</p>
        <Link href={`/${locale}/contact`} className="btn btn-gold btn-sm">{t.cta}</Link>
      </div>
    </div>
  );
}
