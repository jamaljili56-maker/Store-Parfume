import type { CardBrand } from "@/lib/cardBrand";

type P = { className?: string };

const FONT = "Arial, Helvetica, sans-serif";

export function VisaLogo({ className = "h-4 w-12" }: P) {
  return (
    <svg viewBox="0 0 48 16" className={className} role="img" aria-label="Visa">
      <rect width="48" height="16" rx="3" fill="#ffffff" />
      <text x="24" y="12.2" textAnchor="middle" fontFamily={FONT} fontSize="11" fontWeight="800" fontStyle="italic" fill="#1A1F71" letterSpacing="0.2">
        VISA
      </text>
    </svg>
  );
}

export function MastercardLogo({ className = "h-5 w-8" }: P) {
  return (
    <svg viewBox="0 0 48 30" className={className} role="img" aria-label="Mastercard">
      <rect width="48" height="30" rx="4" fill="#ffffff" />
      <circle cx="19" cy="15" r="9.5" fill="#EB001B" />
      <circle cx="29" cy="15" r="9.5" fill="#F79E1B" />
      <path d="M24 7.4a9.5 9.5 0 0 0 0 15.2a9.5 9.5 0 0 0 0-15.2Z" fill="#FF5F00" />
    </svg>
  );
}

export function AmexLogo({ className = "h-4 w-12" }: P) {
  return (
    <svg viewBox="0 0 48 16" className={className} role="img" aria-label="American Express">
      <rect width="48" height="16" rx="3" fill="#2E77BC" />
      <text x="24" y="11.6" textAnchor="middle" fontFamily={FONT} fontSize="9.6" fontWeight="800" fill="#ffffff" letterSpacing="0.6">
        AMEX
      </text>
    </svg>
  );
}

export function PaypalLogo({ className = "h-4 w-[52px]" }: P) {
  return (
    <svg viewBox="0 0 58 18" className={className} role="img" aria-label="PayPal">
      <rect width="58" height="18" rx="3" fill="#ffffff" />
      <text x="29" y="13" textAnchor="middle" fontFamily={FONT} fontSize="11" fontWeight="800" fontStyle="italic">
        <tspan fill="#009CDE">Pay</tspan>
        <tspan fill="#003087">Pal</tspan>
      </text>
    </svg>
  );
}

export function RibLogo({ className = "h-4 w-12" }: P) {
  return (
    <svg viewBox="0 0 48 16" className={className} role="img" aria-label="Moroccan RIB">
      <rect width="48" height="16" rx="3" fill="#0f6b46" />
      <text x="21" y="11.8" textAnchor="middle" fontFamily={FONT} fontSize="9.6" fontWeight="800" fill="#f3e8d2" letterSpacing="0.8">
        RIB
      </text>
      <circle cx="40" cy="8" r="3" fill="none" stroke="#ecd6a4" strokeWidth="1.2" />
      <circle cx="40" cy="8" r="1.1" fill="#ecd6a4" />
    </svg>
  );
}

export function CashLogo({ className = "h-5 w-8" }: P) {
  return (
    <svg viewBox="0 0 48 30" className={className} role="img" aria-label="Cash">
      <rect x="1" y="1" width="46" height="28" rx="4" fill="#0d0b09" stroke="#c8a45c" strokeWidth="1.6" />
      <circle cx="24" cy="15" r="6.5" fill="none" stroke="#c8a45c" strokeWidth="1.4" />
      <path d="M24 11.5v7" stroke="#c8a45c" strokeWidth="1.3" strokeLinecap="round" />
      <circle cx="8" cy="15" r="1.6" fill="#c8a45c" />
      <circle cx="40" cy="15" r="1.6" fill="#c8a45c" />
    </svg>
  );
}

export function CardGenericLogo({ className = "h-5 w-8" }: P) {
  return (
    <svg viewBox="0 0 48 30" className={className} role="img" aria-label="Card">
      <rect x="1.5" y="4" width="45" height="22" rx="4" fill="none" stroke="currentColor" strokeWidth="2" />
      <rect x="1.5" y="9.5" width="45" height="4.5" fill="currentColor" opacity="0.45" />
    </svg>
  );
}

/** Small card-network mark for the number field. Shows the detected brand. */
export function CardBrandLogo({ brand, className = "" }: { brand: CardBrand; className?: string }) {
  if (brand === "visa") return <VisaLogo className={`h-4 w-12 ${className}`} />;
  if (brand === "mastercard") return <MastercardLogo className={`h-5 w-8 ${className}`} />;
  if (brand === "amex") return <AmexLogo className={`h-4 w-12 ${className}`} />;
  return <CardGenericLogo className={`h-5 w-8 text-mist ${className}`} />;
}
