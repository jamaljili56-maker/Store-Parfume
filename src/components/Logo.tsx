import Link from "next/link";
import type { Locale } from "@/lib/types";

export function Logo({ locale, compact = false, className = "" }: { locale: Locale; compact?: boolean; className?: string }) {
  return (
    <Link href={`/${locale}`} aria-label="NEBULA Parfums — home" className={`group inline-flex items-center gap-3 ${className}`}>
      <svg viewBox="0 0 64 64" className="h-9 w-9 shrink-0 transition-transform duration-500 group-hover:rotate-12" aria-hidden="true">
        <defs>
          <linearGradient id="nb-logo-gold" x1="8" y1="8" x2="56" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#F8E7B8" />
            <stop offset="0.45" stopColor="#C8A45C" />
            <stop offset="1" stopColor="#8A6A2C" />
          </linearGradient>
        </defs>
        <ellipse cx="32" cy="32" rx="27" ry="10.5" fill="none" stroke="url(#nb-logo-gold)" strokeWidth="1.7" transform="rotate(-24 32 32)" />
        <path d="M32 8C33.4 23.4 36.6 28.8 52 32C36.6 35.2 33.4 40.6 32 56C30.6 40.6 27.4 35.2 12 32C27.4 28.8 30.6 23.4 32 8Z" fill="url(#nb-logo-gold)" />
        <circle cx="53.5" cy="19.5" r="2.3" fill="#F8E7B8" />
      </svg>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="logo-word font-display text-[1.5rem] font-semibold" style={{ letterSpacing: "0.3em" }}>
            <span className="gold-text">NEBULA</span>
          </span>
          <span className="mt-1.5 text-[0.52rem] font-medium uppercase text-mist" style={{ letterSpacing: "0.5em" }}>
            Parfums
          </span>
        </span>
      )}
    </Link>
  );
}
