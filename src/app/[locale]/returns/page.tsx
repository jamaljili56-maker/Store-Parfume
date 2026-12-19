import type { Metadata } from "next";
import Link from "next/link";
import { returnPolicy } from "@/lib/content";
import { getDict, isLocale, pick } from "@/lib/i18n";
import type { Locale } from "@/lib/types";
import { IconReturn } from "@/components/icons";

const TITLE: Record<Locale, { title: string; lead: string; cta: string }> = {
  en: { title: "Return Policy", lead: "Shop with confidence. If a fragrance is not right for you, we make returns simple and free.", cta: "Start a return" },
  ar: { title: "سياسة الاسترجاع", lead: "تسوّق بثقة. إذا لم يناسبك عطر، نجعل الإرجاع بسيطاً ومجانياً.", cta: "ابدأ عملية إرجاع" },
  fr: { title: "Politique de retour", lead: "Achetez en confiance. Si un parfum ne vous convient pas, le retour est simple et gratuit.", cta: "Demander un retour" },
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : "en";
  return {
    title: TITLE[locale].title,
    description: TITLE[locale].lead,
    alternates: { canonical: `/${locale}/returns`, languages: { en: "/en/returns", ar: "/ar/returns", fr: "/fr/returns" } },
  };
}

export default async function ReturnsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : "en";
  const t = TITLE[locale];
  const dict = getDict(locale);

  return (
    <div className="container-x py-12 sm:py-16">
      <header className="mx-auto max-w-2xl text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-gold/35 bg-gold/5 text-gold">
          <IconReturn className="h-6 w-6" />
        </span>
        <p className="eyebrow mt-5">NEBULA · {dict.nav.returns}</p>
        <h1 className="display mt-3 text-5xl text-champagne sm:text-6xl">{t.title}</h1>
        <p className="mt-4 text-mist">{t.lead}</p>
      </header>

      <div className="mx-auto mt-12 max-w-3xl space-y-4">
        {returnPolicy.map((s, i) => (
          <section key={i} className="card p-6 sm:p-8">
            <div className="flex items-start gap-4">
              <span className="gold-text font-display text-4xl leading-none">0{i + 1}</span>
              <div>
                <h2 className="font-display text-2xl text-champagne">{pick(locale, s.title)}</h2>
                <p className="mt-2 text-sm leading-relaxed text-mist">{pick(locale, s.body)}</p>
              </div>
            </div>
          </section>
        ))}
      </div>

      <div className="mt-10 flex justify-center">
        <Link href={`/${locale}/contact`} className="btn btn-gold">{t.cta}</Link>
      </div>
    </div>
  );
}
