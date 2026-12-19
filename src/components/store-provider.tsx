"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { priceCart, type CatalogItem, type CouponInfo } from "@/lib/pricing";
import type { Locale } from "@/lib/types";

export type { CatalogItem };

type Line = { id: string; qty: number };

type StoreCtx = {
  locale: Locale;
  catalog: CatalogItem[];
  cart: Line[];
  wishlist: string[];
  compare: string[];
  hydrated: boolean;
  cartOpen: boolean;
  setCartOpen: (v: boolean) => void;
  addToCart: (id: string, qty?: number, openDrawer?: boolean) => void;
  removeFromCart: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  clearCart: () => void;
  toggleWishlist: (id: string) => void;
  toggleCompare: (id: string) => void;
  clearCompare: () => void;
  coupon: CouponInfo | null;
  applyCoupon: (code: string) => { ok: boolean; reason?: "invalid" | "min"; min?: number };
  removeCoupon: () => void;
  toast: string | null;
  notify: (msg: string) => void;
  detailed: { item: CatalogItem; qty: number; lineTotal: number }[];
  count: number;
  subtotal: number;
  totals: { discount: number; shipping: number; total: number };
  getProduct: (id: string) => CatalogItem | undefined;
};

const StoreContext = createContext<StoreCtx | null>(null);

const KEYS = {
  cart: "nebula_cart_v1",
  wishlist: "nebula_wishlist_v1",
  compare: "nebula_compare_v1",
  coupon: "nebula_coupon_v1",
};

function readLS<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLS(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage may be full or blocked */
  }
}

export function StoreProvider({
  locale,
  catalog,
  coupons,
  children,
}: {
  locale: Locale;
  catalog: CatalogItem[];
  coupons: CouponInfo[];
  children: ReactNode;
}) {
  const [cart, setCart] = useState<Line[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [compare, setCompare] = useState<string[]>([]);
  const [couponCode, setCouponCode] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setCart(readLS<Line[]>(KEYS.cart, []).filter((l) => l && typeof l.id === "string" && l.qty > 0));
    setWishlist(readLS<string[]>(KEYS.wishlist, []));
    setCompare(readLS<string[]>(KEYS.compare, []).slice(0, 4));
    setCouponCode(readLS<string | null>(KEYS.coupon, null));
    setHydrated(true);
    // Sync between tabs.
    const onStorage = (e: StorageEvent) => {
      if (e.key === KEYS.cart) setCart(readLS<Line[]>(KEYS.cart, []));
      if (e.key === KEYS.wishlist) setWishlist(readLS<string[]>(KEYS.wishlist, []));
      if (e.key === KEYS.compare) setCompare(readLS<string[]>(KEYS.compare, []));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (hydrated) writeLS(KEYS.cart, cart);
  }, [cart, hydrated]);
  useEffect(() => {
    if (hydrated) writeLS(KEYS.wishlist, wishlist);
  }, [wishlist, hydrated]);
  useEffect(() => {
    if (hydrated) writeLS(KEYS.compare, compare);
  }, [compare, hydrated]);
  useEffect(() => {
    if (hydrated) writeLS(KEYS.coupon, couponCode);
  }, [couponCode, hydrated]);

  // Lock page scroll while the drawer is open.
  useEffect(() => {
    document.body.style.overflow = cartOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [cartOpen]);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2400);
  }, []);

  const getProduct = useCallback((id: string) => catalog.find((p) => p.id === id), [catalog]);

  const addToCart = useCallback(
    (id: string, qty = 1, openDrawer = true) => {
      const product = catalog.find((p) => p.id === id);
      if (!product || product.stock <= 0) return;
      setCart((prev) => {
        const existing = prev.find((l) => l.id === id);
        const nextQty = Math.min(product.stock, (existing?.qty ?? 0) + qty);
        return existing ? prev.map((l) => (l.id === id ? { ...l, qty: nextQty } : l)) : [...prev, { id, qty: nextQty }];
      });
      if (openDrawer) setCartOpen(true);
    },
    [catalog],
  );

  const removeFromCart = useCallback((id: string) => setCart((prev) => prev.filter((l) => l.id !== id)), []);

  const setQty = useCallback(
    (id: string, qty: number) => {
      const product = catalog.find((p) => p.id === id);
      const max = product?.stock ?? 10;
      setCart((prev) =>
        qty <= 0 ? prev.filter((l) => l.id !== id) : prev.map((l) => (l.id === id ? { ...l, qty: Math.min(max, qty) } : l)),
      );
    },
    [catalog],
  );

  const clearCart = useCallback(() => {
    setCart([]);
    setCouponCode(null);
  }, []);

  const toggleWishlist = useCallback((id: string) => {
    setWishlist((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }, []);

  const toggleCompare = useCallback(
    (id: string) => {
      setCompare((prev) => {
        if (prev.includes(id)) return prev.filter((x) => x !== id);
        if (prev.length >= 4) {
          notify("4");
          return prev;
        }
        return [...prev, id];
      });
    },
    [notify],
  );

  const clearCompare = useCallback(() => setCompare([]), []);

  const coupon = useMemo<CouponInfo | null>(() => {
    if (!couponCode) return null;
    return coupons.find((c) => c.code === couponCode) ?? null;
  }, [couponCode, coupons]);

  const applyCoupon = useCallback(
    (code: string): { ok: boolean; reason?: "invalid" | "min"; min?: number } => {
      const normalized = code.trim().toUpperCase();
      const found = coupons.find((c) => c.code === normalized);
      if (!found) return { ok: false, reason: "invalid" };
      const subtotal = cart.reduce((s, l) => s + (catalog.find((p) => p.id === l.id)?.price ?? 0) * l.qty, 0);
      if (subtotal < found.minSubtotal) return { ok: false, reason: "min", min: found.minSubtotal };
      setCouponCode(found.code);
      return { ok: true };
    },
    [cart, catalog, coupons],
  );

  const removeCoupon = useCallback(() => setCouponCode(null), []);

  const detailed = useMemo(
    () =>
      cart
        .map((l) => {
          const item = catalog.find((p) => p.id === l.id);
          return item ? { item, qty: l.qty, lineTotal: item.price * l.qty } : null;
        })
        .filter((x): x is { item: CatalogItem; qty: number; lineTotal: number } => x !== null),
    [cart, catalog],
  );

  const count = useMemo(() => cart.reduce((s, l) => s + l.qty, 0), [cart]);
  const subtotal = useMemo(() => detailed.reduce((s, l) => s + l.lineTotal, 0), [detailed]);
  const totals = useMemo(() => priceCart(subtotal, coupon), [subtotal, coupon]);

  const value = useMemo<StoreCtx>(
    () => ({
      locale,
      catalog,
      cart,
      wishlist,
      compare,
      hydrated,
      cartOpen,
      setCartOpen,
      addToCart,
      removeFromCart,
      setQty,
      clearCart,
      toggleWishlist,
      toggleCompare,
      clearCompare,
      coupon,
      applyCoupon,
      removeCoupon,
      toast,
      notify,
      detailed,
      count,
      subtotal,
      totals,
      getProduct,
    }),
    [
      locale, catalog, cart, wishlist, compare, hydrated, cartOpen, addToCart, removeFromCart, setQty, clearCart,
      toggleWishlist, toggleCompare, clearCompare, coupon, applyCoupon, removeCoupon, toast, notify, detailed, count,
      subtotal, totals, getProduct,
    ],
  );

  return (
    <StoreContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className={`pointer-events-none fixed inset-x-0 bottom-24 z-[90] flex justify-center px-4 transition-all duration-300 md:bottom-10 ${
          toast ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
        }`}
      >
        {toast && (
          <span className="rounded-full border border-gold/40 bg-char/95 px-5 py-2.5 text-sm text-champagne shadow-2xl shadow-black/60">
            {toast}
          </span>
        )}
      </div>
    </StoreContext.Provider>
  );
}

export function useStore(): StoreCtx {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
