"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/lib/types";

const LABELS: Record<Locale, [string, string, string, string]> = {
  en: ["Days", "Hrs", "Min", "Sec"],
  ar: ["يوم", "ساعة", "دقيقة", "ثانية"],
  fr: ["Jours", "Hrs", "Min", "Sec"],
};

export function Countdown({ endsAt, locale, className = "" }: { endsAt: string; locale: Locale; className?: string }) {
  const target = new Date(endsAt).getTime();
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const diff = Math.max(0, target - (now ?? target));
  const d = Math.floor(diff / 86_400_000);
  const h = Math.floor((diff % 86_400_000) / 3_600_000);
  const m = Math.floor((diff % 3_600_000) / 60_000);
  const s = Math.floor((diff % 60_000) / 1000);
  const values = [d, h, m, s];
  const labels = LABELS[locale];

  return (
    <div className={`flex items-center gap-1.5 ${className}`} suppressHydrationWarning>
      {values.map((v, i) => (
        <div key={i} className="flex min-w-[2.9rem] flex-col items-center rounded-lg border border-gold/25 bg-black/40 px-1.5 py-1.5 backdrop-blur-sm">
          <span className="font-mono text-base font-semibold leading-none text-goldlight tabular-nums">
            {now === null ? "--" : String(v).padStart(2, "0")}
          </span>
          <span className="mt-1 text-[0.55rem] uppercase tracking-wider text-mist">{labels[i]}</span>
        </div>
      ))}
    </div>
  );
}
