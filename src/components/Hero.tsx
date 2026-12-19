"use client";

import Image from "next/image";
import Link from "next/link";
import { getDict } from "@/lib/i18n";
import type { Locale } from "@/lib/types";
import { IconArrow } from "./icons";

const DROPLETS = [
  { left: "6%", top: "22%", size: 10, delay: "0s", dur: "7s" },
  { left: "14%", top: "64%", size: 6, delay: "1.2s", dur: "9s" },
  { left: "26%", top: "14%", size: 5, delay: "2.4s", dur: "8s" },
  { left: "38%", top: "72%", size: 8, delay: "0.6s", dur: "10s" },
  { left: "47%", top: "30%", size: 4, delay: "3s", dur: "7s" },
  { left: "58%", top: "56%", size: 7, delay: "1.8s", dur: "9s" },
  { left: "68%", top: "18%", size: 5, delay: "2.1s", dur: "8s" },
  { left: "80%", top: "40%", size: 9, delay: "0.9s", dur: "11s" },
  { left: "90%", top: "70%", size: 4, delay: "2.8s", dur: "9s" },
  { left: "72%", top: "82%", size: 6, delay: "1.5s", dur: "8s" },
];

export function Hero({ locale }: { locale: Locale }) {
  const dict = getDict(locale);
  const h = dict.hero;

  return (
    <section className="relative isolate overflow-hidden">
      <div className="relative h-[86svh] min-h-[600px] max-h-[940px] w-full">
        <Image
          src="/images/hero.jpg"
          alt="The NEBULA perfume collection on a black reflective water surface"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[32%_center] slow-zoom md:object-center"
        />
        {/* Physical overlays: keep the right half dark and calm for copy, in every language */}
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-ink/20 md:bg-gradient-to-r md:from-ink/5 md:via-ink/45 md:to-ink/95" />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-ink to-transparent" />
        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-ink/70 to-transparent" />

        {/* Slow-motion light droplets */}
        <div className="pointer-events-none absolute inset-0 hidden md:block" aria-hidden="true">
          {DROPLETS.map((d, i) => (
            <span
              key={i}
              className="absolute rounded-full bg-gradient-to-br from-white/80 to-gold/30 opacity-60 blur-[1px] shadow-[0_0_12px_rgba(236,214,164,0.7)]"
              style={{
                left: d.left,
                top: d.top,
                width: d.size,
                height: d.size,
                animation: `floatY ${d.dur} ease-in-out ${d.delay} infinite`,
              }}
            />
          ))}
        </div>

        <div className="absolute end-[6%] top-1/2 h-[420px] w-[420px] -translate-y-1/2 rounded-full bg-gold/15 blur-[130px] glow-pulse" aria-hidden="true" />

        <div className="container-x absolute inset-0 flex items-end justify-end pb-16 md:items-center md:pb-0 rtl:justify-start">
          <div className="w-full max-w-xl text-start">
            <p className="eyebrow fade-up">{h.eyebrow}</p>
            <h1 className="display fade-up mt-5 text-[2.9rem] leading-[1.02] text-champagne sm:text-6xl lg:text-[4.6rem]" style={{ animationDelay: "90ms" }}>
              {h.title} <span className="gold-text italic">{h.titleAccent}</span>
            </h1>
            <p className="fade-up mt-6 max-w-lg text-base leading-relaxed text-champagne/80 sm:text-lg" style={{ animationDelay: "180ms" }}>
              {h.desc}
            </p>
            <div className="fade-up mt-9 flex flex-wrap items-center gap-3" style={{ animationDelay: "270ms" }}>
              <Link href={`/${locale}/shop`} className="btn btn-gold">
                {h.cta1}
                <IconArrow className="h-4 w-4 rtl:rotate-180" />
              </Link>
              <Link href={`/${locale}/product/discovery-coffret`} className="btn btn-outline">
                {h.cta2}
              </Link>
            </div>
            <p className="fade-up mt-8 flex items-center gap-3 text-xs tracking-wide text-mist" style={{ animationDelay: "360ms" }}>
              <span className="h-px w-9 bg-gold/60" />
              {h.note}
            </p>
          </div>
        </div>

        <div className="absolute bottom-6 start-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-mist md:flex rtl:translate-x-1/2" aria-hidden="true">
          <span className="text-[0.6rem] uppercase tracking-[0.3em]">Scroll</span>
          <span className="h-10 w-px bg-gradient-to-b from-gold to-transparent" />
        </div>
      </div>
    </section>
  );
}
