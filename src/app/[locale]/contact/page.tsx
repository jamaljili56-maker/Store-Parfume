import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { IconFacebook, IconInstagram, IconWhatsApp } from "@/components/icons";
import { storeInfo } from "@/lib/content";
import { getDict, isLocale, pick } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

const COPY: Record<Locale, { title: string; lead: string; email: string; phone: string; whatsapp: string; address: string; hours: string; writeUs: string }> = {
  en: { title: "Contact us", lead: "A question about a fragrance, an order or a gift? Our team replies within 24 hours, Monday to Saturday.", email: "Email", phone: "Phone", whatsapp: "WhatsApp", address: "Boutique & atelier", hours: "Opening hours", writeUs: "Send us a message" },
  ar: { title: "اتصل بنا", lead: "سؤال عن عطر أو طلب أو هدية؟ يجيبك فريقنا خلال 24 ساعة، من الاثنين إلى السبت.", email: "البريد الإلكتروني", phone: "الهاتف", whatsapp: "واتساب", address: "المتجر والورشة", hours: "ساعات العمل", writeUs: "أرسل لنا رسالة" },
  fr: { title: "Contactez-nous", lead: "Une question sur un parfum, une commande ou un cadeau ? Notre équipe répond sous 24 heures, du lundi au samedi.", email: "E-mail", phone: "Téléphone", whatsapp: "WhatsApp", address: "Boutique & atelier", hours: "Horaires", writeUs: "Envoyez-nous un message" },
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : "en";
  const c = COPY[locale];
  return {
    title: c.title,
    description: c.lead,
    alternates: { canonical: `/${locale}/contact`, languages: { en: "/en/contact", ar: "/ar/contact", fr: "/fr/contact" } },
  };
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : "en";
  const dict = getDict(locale);
  const c = COPY[locale];

  const rows: { label: string; value: string; href?: string; dir?: "ltr" }[] = [
    { label: c.email, value: storeInfo.email, href: `mailto:${storeInfo.email}`, dir: "ltr" },
    { label: c.phone, value: storeInfo.phone, href: `tel:${storeInfo.phone.replace(/\s/g, "")}`, dir: "ltr" },
    { label: c.whatsapp, value: `+${storeInfo.whatsapp}`, href: `https://wa.me/${storeInfo.whatsapp}`, dir: "ltr" },
    { label: c.address, value: pick(locale, storeInfo.address) },
    { label: c.hours, value: pick(locale, storeInfo.hours) },
  ];

  return (
    <div className="container-x py-12 sm:py-16">
      <header className="max-w-2xl">
        <p className="eyebrow">NEBULA · {dict.nav.contact}</p>
        <h1 className="display mt-3 text-5xl text-champagne sm:text-6xl">{c.title}</h1>
        <p className="mt-4 text-mist">{c.lead}</p>
      </header>

      <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-4">
          <div className="card divide-y divide-line">
            {rows.map((r) => (
              <div key={r.label} className="px-6 py-4">
                <p className="label mb-1">{r.label}</p>
                {r.href ? (
                  <a href={r.href} target={r.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="text-champagne transition hover:text-goldlight" dir={r.dir}>
                    {r.value}
                  </a>
                ) : (
                  <p className="text-sm leading-relaxed text-champagne">{r.value}</p>
                )}
              </div>
            ))}
          </div>
          <div className="flex gap-3">
            <a href={`https://wa.me/${storeInfo.whatsapp}`} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm flex-1">
              <IconWhatsApp className="h-4 w-4" /> WhatsApp
            </a>
            <a href={storeInfo.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="grid h-10 w-12 place-items-center rounded-full border border-line text-champagne transition hover:border-gold hover:text-gold">
              <IconInstagram className="h-4 w-4" />
            </a>
            <a href={storeInfo.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="grid h-10 w-12 place-items-center rounded-full border border-line text-champagne transition hover:border-gold hover:text-gold">
              <IconFacebook className="h-4 w-4" />
            </a>
          </div>
        </div>

        <div>
          <h2 className="mb-4 font-display text-3xl text-champagne">{c.writeUs}</h2>
          <ContactForm locale={locale} />
        </div>
      </div>
    </div>
  );
}
