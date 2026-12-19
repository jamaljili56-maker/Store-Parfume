"use client";

import { usePathname } from "next/navigation";
import { useStore } from "./store-provider";
import { getDict } from "@/lib/i18n";
import { money } from "@/lib/format";
import { IconCart } from "./icons";

export function MobileCartBar() {
  const { locale, count, subtotal, hydrated, setCartOpen } = useStore();
  const pathname = usePathname() || "";
  const dict = getDict(locale);

  if (!hydrated || count === 0 || pathname.endsWith("/cart")) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-gold/30 bg-coal/95 p-3 backdrop-blur-xl md:hidden">
      <button type="button" onClick={() => setCartOpen(true)} className="btn btn-gold w-full justify-between">
        <span className="flex items-center gap-2">
          <span className="relative grid h-7 w-7 place-items-center rounded-full bg-[#120d07]/15">
            <IconCart className="h-4 w-4" />
          </span>
          {dict.cart.viewCart} · {count}
        </span>
        <span>{money(subtotal)}</span>
      </button>
    </div>
  );
}
