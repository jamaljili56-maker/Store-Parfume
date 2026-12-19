"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useStore } from "./store-provider";
import { placeOrder } from "@/actions/checkout";
import { getDict, pick } from "@/lib/i18n";
import { money } from "@/lib/format";
import { expiryValid, FREE_SHIPPING_THRESHOLD, luhnValid } from "@/lib/pricing";
import { detectCardBrand, formatRib, ribValid } from "@/lib/cardBrand";
import type { Locale, PaymentMethod } from "@/lib/types";
import { IconArrow, IconCheck, IconLock, IconMinus, IconPlus, IconReturn, IconShield, IconTrash, IconTruck } from "./icons";
import { CardBrandLogo, CashLogo, MastercardLogo, PaypalLogo, RibLogo, VisaLogo } from "./PaymentLogos";

type Errors = "fields" | "email" | "phone" | "card" | "rib" | "stock" | "coupon" | null;

export function CartClient({ locale }: { locale: Locale }) {
  const dict = getDict(locale);
  const router = useRouter();
  const { detailed, setQty, removeFromCart, subtotal, totals, coupon, applyCoupon, removeCoupon, clearCart, hydrated, catalog } = useStore();

  const [code, setCode] = useState("");
  const [couponMsg, setCouponMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const [form, setForm] = useState({ name: "", email: "", phone: "", city: "", address: "", note: "" });
  const [payment, setPayment] = useState<PaymentMethod>("cod");
  const [card, setCard] = useState({ number: "", expiry: "", cvc: "", name: "" });
  const [rib, setRib] = useState({ number: "", name: "" });
  const brand = detectCardBrand(card.number);
  const [error, setError] = useState<Errors>(null);
  const [submitting, setSubmitting] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const applyCode = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyCoupon(code);
    if (res.ok) {
      setCouponMsg({ ok: true, text: dict.cart.couponApplied });
      setCode("");
    } else if (res.reason === "min") {
      setCouponMsg({ ok: false, text: dict.cart.couponMin.replace("{n}", money(res.min ?? 0)) });
    } else {
      setCouponMsg({ ok: false, text: dict.cart.couponInvalid });
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!form.name.trim() || !form.email.trim() || !form.phone.trim() || !form.city.trim() || !form.address.trim()) {
      setError("fields");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
      setError("email");
      return;
    }
    if (!/^[+]?[\d][\d\s().-]{6,19}$/.test(form.phone.trim())) {
      setError("phone");
      return;
    }
    if (payment === "card") {
      if (!luhnValid(card.number) || !expiryValid(card.expiry) || !/^\d{3,4}$/.test(card.cvc) || card.name.trim().length < 2) {
        setError("card");
        return;
      }
    }
    if (payment === "rib") {
      if (!ribValid(rib.number) || rib.name.trim().length < 2) {
        setError("rib");
        return;
      }
    }

    // Only send items that still exist in the catalog.
    const items = detailed.filter((l) => catalog.some((p) => p.id === l.item.id)).map((l) => ({ id: l.item.id, qty: l.qty }));
    if (items.length === 0) return;

    setSubmitting(true);
    try {
      const res = await placeOrder(locale, {
        ...form,
        payment,
        coupon: coupon?.code ?? null,
        items,
        card: payment === "card" ? card : undefined,
        rib: payment === "rib" ? { number: rib.number.replace(/\D/g, ""), name: rib.name.trim() } : undefined,
      });
      if (res.ok && res.orderNumber) {
        clearCart();
        router.push(`/${locale}/order/${res.orderNumber}`);
        return;
      }
      setError((res.error as Errors) ?? "fields");
    } catch {
      setError("fields");
    } finally {
      setSubmitting(false);
    }
  };

  const errorText: Record<Exclude<Errors, null>, string> = {
    fields: dict.cart.errFields,
    email: dict.cart.errEmail,
    phone: dict.cart.errPhone,
    card: dict.cart.errCard,
    rib: dict.cart.errRib,
    stock: dict.cart.errStock,
    coupon: dict.cart.couponInvalid,
  };

  if (!hydrated) {
    return (
      <div className="container-x grid gap-6 py-14 lg:grid-cols-[1fr_380px]">
        <div className="space-y-4">
          <div className="skeleton h-28 w-full" />
          <div className="skeleton h-28 w-full" />
          <div className="skeleton h-64 w-full" />
        </div>
        <div className="skeleton h-72 w-full" />
      </div>
    );
  }

  if (detailed.length === 0) {
    return (
      <div className="container-x flex flex-col items-center gap-4 py-24 text-center">
        <span className="grid h-24 w-24 place-items-center rounded-full border border-gold/30 bg-gold/5 font-display text-5xl text-gold">✦</span>
        <h1 className="font-display text-4xl text-champagne sm:text-5xl">{dict.cart.empty}</h1>
        <p className="max-w-md text-mist">{dict.cart.emptyDesc}</p>
        <Link href={`/${locale}/shop`} className="btn btn-gold mt-3">
          {dict.cart.continue}
          <IconArrow className="h-4 w-4 rtl:rotate-180" />
        </Link>
      </div>
    );
  }

  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  return (
    <div className="container-x py-12 sm:py-16">
      <header className="mb-10">
        <p className="eyebrow">NEBULA · {dict.cart.checkoutTitle}</p>
        <h1 className="display mt-3 text-5xl text-champagne sm:text-6xl">{dict.cart.title}</h1>
      </header>

      <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
        {/* Left: items + checkout form */}
        <div className="space-y-10">
          <section aria-label={dict.cart.title} className="space-y-4">
            {detailed.map(({ item, qty, lineTotal }) => (
              <div key={item.id} className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                <Link href={`/${locale}/product/${item.slug}`} className="relative h-28 w-28 shrink-0 overflow-hidden rounded-xl border border-line bg-black">
                  <Image src={item.image} alt={pick(locale, item.name)} fill sizes="112px" className="object-cover" />
                </Link>
                <div className="flex min-w-0 flex-1 items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link href={`/${locale}/product/${item.slug}`} className="font-display text-2xl text-champagne transition hover:text-goldlight">
                      {pick(locale, item.name)}
                    </Link>
                    <p className="mt-1 text-xs text-mist">
                      {item.size} · {money(item.price)}
                    </p>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      className="mt-3 inline-flex items-center gap-1.5 text-xs text-mist transition hover:text-red-300"
                    >
                      <IconTrash className="h-3.5 w-3.5" />
                      {dict.cart.remove}
                    </button>
                  </div>
                  <div className="flex flex-col items-end gap-3">
                    <span className="text-lg font-semibold text-goldlight">{money(lineTotal)}</span>
                    <div className="flex items-center rounded-full border border-line">
                      <button type="button" onClick={() => setQty(item.id, qty - 1)} className="grid h-9 w-9 place-items-center rounded-full transition hover:bg-gold/10" aria-label="-">
                        <IconMinus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm">{qty}</span>
                      <button
                        type="button"
                        onClick={() => setQty(item.id, qty + 1)}
                        disabled={qty >= item.stock}
                        className="grid h-9 w-9 place-items-center rounded-full transition hover:bg-gold/10 disabled:opacity-30"
                        aria-label="+"
                      >
                        <IconPlus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </section>

          <form id="checkout" onSubmit={submit} className="card scroll-mt-32 space-y-8 p-6 sm:p-8" noValidate>
            <div>
              <h2 className="font-display text-3xl text-champagne">{dict.cart.checkoutTitle}</h2>
              <p className="mt-1 text-sm text-mist">{dict.cart.contactInfo}</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="label" htmlFor="name">{dict.cart.fullName}</label>
                <input id="name" className="field" value={form.name} onChange={set("name")} autoComplete="name" required maxLength={80} />
              </div>
              <div>
                <label className="label" htmlFor="email">{dict.cart.email}</label>
                <input id="email" type="email" className="field" value={form.email} onChange={set("email")} autoComplete="email" required maxLength={120} dir="ltr" />
              </div>
              <div>
                <label className="label" htmlFor="phone">{dict.cart.phone}</label>
                <input id="phone" type="tel" className="field" value={form.phone} onChange={set("phone")} autoComplete="tel" required maxLength={20} dir="ltr" placeholder="+212 6 61 23 45 67" />
              </div>
              <div>
                <label className="label" htmlFor="city">{dict.cart.city}</label>
                <input id="city" className="field" value={form.city} onChange={set("city")} autoComplete="address-level2" required maxLength={80} />
              </div>
              <div>
                <label className="label" htmlFor="address">{dict.cart.address}</label>
                <input id="address" className="field" value={form.address} onChange={set("address")} autoComplete="street-address" required maxLength={240} />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="note">{dict.cart.note}</label>
                <textarea id="note" className="field" value={form.note} onChange={set("note")} maxLength={400} rows={2} />
              </div>
            </div>

            <div>
              <h3 className="label">{dict.cart.payment}</h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {(["cod", "card", "paypal", "rib"] as const).map((m) => (
                  <label
                    key={m}
                    className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${
                      payment === m ? "border-gold bg-gold/10" : "border-line hover:border-gold/50"
                    }`}
                  >
                    <input type="radio" name="payment" value={m} checked={payment === m} onChange={() => setPayment(m)} className="mt-1 shrink-0 accent-[#c8a45c]" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-champagne">{dict.cart[m]}</span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-mist">{dict.cart[`${m}Desc`]}</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-1 pt-0.5" aria-hidden="true">
                      {m === "cod" && <CashLogo className="h-5 w-8" />}
                      {m === "card" && (
                        <>
                          <VisaLogo className="h-4 w-9" />
                          <MastercardLogo className="h-5 w-6" />
                        </>
                      )}
                      {m === "paypal" && <PaypalLogo className="h-4 w-11" />}
                      {m === "rib" && <RibLogo className="h-4 w-9" />}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {payment === "card" && (
              <div className="space-y-4 rounded-2xl border border-gold/25 bg-black/30 p-5">
                <div className="flex items-start gap-2 rounded-xl border border-gold/30 bg-gold/5 p-3 text-xs text-goldlight">
                  <IconLock className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{dict.cart.demoPay}</span>
                </div>
                <div>
                  <label className="label" htmlFor="cardNumber">{dict.cart.cardNumber}</label>
                  <div className="relative">
                    <input
                      id="cardNumber"
                      className="field pe-[6.5rem] font-mono tracking-wider"
                      inputMode="numeric"
                      autoComplete="cc-number"
                      dir="ltr"
                      placeholder="4242 4242 4242 4242"
                      value={card.number}
                      onChange={(e) => setCard((c) => ({ ...c, number: e.target.value }))}
                      maxLength={23}
                      required
                    />
                    <span className="pointer-events-none absolute end-3 top-1/2 flex -translate-y-1/2 items-center gap-1.5" aria-live="polite">
                      {brand === "unknown" ? (
                        <>
                          <VisaLogo className="h-4 w-10 opacity-40" />
                          <MastercardLogo className="h-5 w-7 opacity-50" />
                        </>
                      ) : (
                        <CardBrandLogo brand={brand} />
                      )}
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label" htmlFor="expiry">{dict.cart.expiry}</label>
                    <input
                      id="expiry"
                      className="field font-mono"
                      inputMode="numeric"
                      autoComplete="cc-exp"
                      dir="ltr"
                      placeholder="12/28"
                      value={card.expiry}
                      onChange={(e) => setCard((c) => ({ ...c, expiry: e.target.value }))}
                      maxLength={7}
                      required
                    />
                  </div>
                  <div>
                    <label className="label" htmlFor="cvc">{dict.cart.cvc}</label>
                    <input
                      id="cvc"
                      className="field font-mono"
                      inputMode="numeric"
                      autoComplete="cc-csc"
                      dir="ltr"
                      placeholder="123"
                      value={card.cvc}
                      onChange={(e) => setCard((c) => ({ ...c, cvc: e.target.value.replace(/\D/g, "") }))}
                      maxLength={4}
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="label" htmlFor="cardName">{dict.cart.cardName}</label>
                  <input
                    id="cardName"
                    className="field"
                    autoComplete="cc-name"
                    dir="ltr"
                    value={card.name}
                    onChange={(e) => setCard((c) => ({ ...c, name: e.target.value }))}
                    maxLength={80}
                    required
                  />
                </div>
              </div>
            )}

            {payment === "paypal" && (
              <div className="space-y-4 rounded-2xl border border-gold/25 bg-black/30 p-5">
                <div className="flex items-center gap-3">
                  <PaypalLogo className="h-6 w-[78px]" />
                  <span className="text-sm font-semibold text-champagne">{dict.cart.paypal}</span>
                </div>
                <div className="flex items-start gap-2 rounded-xl border border-gold/30 bg-gold/5 p-3 text-xs leading-relaxed text-goldlight">
                  <IconLock className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{dict.cart.paypalNote}</span>
                </div>
              </div>
            )}

            {payment === "rib" && (
              <div className="space-y-4 rounded-2xl border border-gold/25 bg-black/30 p-5">
                <div className="flex items-start gap-2 rounded-xl border border-gold/30 bg-gold/5 p-3 text-xs leading-relaxed text-goldlight">
                  <IconLock className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{dict.cart.ribNote}</span>
                </div>
                <div>
                  <label className="label" htmlFor="ribNumber">{dict.cart.ribNumber}</label>
                  <div className="relative">
                    <input
                      id="ribNumber"
                      className="field pe-16 font-mono tracking-wide"
                      inputMode="numeric"
                      dir="ltr"
                      placeholder="0000 0000 0000 0000 0000 0000"
                      value={rib.number}
                      onChange={(e) => setRib((r) => ({ ...r, number: formatRib(e.target.value) }))}
                      maxLength={29}
                      required
                    />
                    <span className="pointer-events-none absolute end-3 top-1/2 flex -translate-y-1/2">
                      <RibLogo className="h-4 w-10" />
                    </span>
                  </div>
                  <p className="mt-1.5 text-end text-[0.68rem] text-mist" dir="ltr">
                    {rib.number.replace(/\D/g, "").length}/24
                  </p>
                </div>
                <div>
                  <label className="label" htmlFor="ribName">{dict.cart.ribHolder}</label>
                  <input
                    id="ribName"
                    className="field"
                    dir="ltr"
                    value={rib.name}
                    onChange={(e) => setRib((r) => ({ ...r, name: e.target.value }))}
                    maxLength={80}
                    required
                  />
                </div>
              </div>
            )}

            {error && (
              <p role="alert" className="rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                {errorText[error]}
              </p>
            )}

            <button type="submit" disabled={submitting} className="btn btn-gold h-14 w-full text-sm">
              {submitting ? dict.cart.placing : `${dict.cart.placeOrder} · ${money(totals.total)}`}
            </button>
            <p className="flex items-center justify-center gap-2 text-center text-[0.7rem] text-mist">
              <IconLock className="h-3.5 w-3.5 text-gold" />
              {dict.cart.secure}
            </p>
          </form>
        </div>

        {/* Right: summary */}
        <aside className="space-y-5 lg:sticky lg:top-32 lg:self-start">
          <div className="card space-y-4 p-6">
            <h2 className="font-display text-2xl text-champagne">{dict.cart.summary}</h2>

            <div className="rounded-xl border border-line bg-black/30 p-3">
              <div className="flex items-center justify-between text-xs text-mist">
                <span>{remaining > 0 ? `${dict.cart.shipping}: ${money(remaining)}` : dict.common.freeShipShort}</span>
                <span className="text-gold">{Math.round(Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100))}%</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
                <div className="h-full rounded-full bg-gradient-to-r from-[#8a6a2c] to-[#ecd6a4] transition-all duration-500" style={{ width: `${Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100)}%` }} />
              </div>
            </div>

            <form onSubmit={applyCode} className="flex gap-2">
              <input
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder={dict.cart.couponPlaceholder}
                aria-label={dict.cart.couponPlaceholder}
                className="field min-w-0 flex-1 uppercase"
                maxLength={20}
              />
              <button type="submit" className="btn btn-outline btn-sm h-12 shrink-0" disabled={!code.trim()}>
                {dict.cart.apply}
              </button>
            </form>
            {couponMsg && (
              <p className={`text-xs ${couponMsg.ok ? "text-emerald-300" : "text-red-300"}`} role="status">
                {couponMsg.text}
              </p>
            )}
            {coupon && (
              <div className="flex items-center justify-between rounded-xl border border-gold/30 bg-gold/10 px-3 py-2 text-xs text-goldlight">
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <IconCheck className="h-3.5 w-3.5" />
                  {coupon.code} · -{coupon.percent}%
                </span>
                <button type="button" onClick={() => { removeCoupon(); setCouponMsg(null); }} className="text-mist hover:text-champagne">
                  {dict.cart.remove}
                </button>
              </div>
            )}

            <dl className="space-y-2.5 border-t border-line pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-mist">{dict.cart.subtotal}</dt>
                <dd className="text-champagne">{money(subtotal)}</dd>
              </div>
              {totals.discount > 0 && (
                <div className="flex justify-between text-gold">
                  <dt>{dict.cart.discount}</dt>
                  <dd>-{money(totals.discount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-mist">{dict.cart.shipping}</dt>
                <dd className="text-champagne">{totals.shipping === 0 ? dict.cart.free : money(totals.shipping)}</dd>
              </div>
              <div className="flex items-baseline justify-between border-t border-line pt-3">
                <dt className="text-base font-semibold text-champagne">{dict.cart.total}</dt>
                <dd className="font-display text-3xl text-goldlight">{money(totals.total)}</dd>
              </div>
            </dl>

            <a href="#checkout" className="btn btn-gold w-full">
              {dict.cart.checkout} · {money(totals.total)}
            </a>
          </div>

          <ul className="card space-y-3 p-5 text-xs text-mist">
            <li className="flex items-center gap-3"><IconTruck className="h-4 w-4 shrink-0 text-gold" />{dict.product.freeShip}</li>
            <li className="flex items-center gap-3"><IconShield className="h-4 w-4 shrink-0 text-gold" />{dict.product.authentic}</li>
            <li className="flex items-center gap-3"><IconReturn className="h-4 w-4 shrink-0 text-gold" />{dict.product.returnsNote}</li>
          </ul>
        </aside>
      </div>
    </div>
  );
}
