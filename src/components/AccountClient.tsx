"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState, useTransition } from "react";
import { useStore } from "./store-provider";
import {
  addAddressAction,
  deleteAddressAction,
  setDefaultAddressAction,
  signInAction,
  signOutAction,
  signUpAction,
} from "@/actions/account";
import { getDict, pick } from "@/lib/i18n";
import { formatDate, money } from "@/lib/format";
import type { FormState } from "@/lib/checkout";
import type { Address, Locale, Order } from "@/lib/types";
import { IconArrow, IconCheck, IconHeart, IconPlus, IconTrash, IconTruck, IconUser } from "./icons";

type SafeUser = { id: string; name: string; email: string; phone: string; role: "admin" | "customer"; createdAt: string };
type Tab = "orders" | "addresses" | "wishlist";

export function AccountClient({
  locale,
  user,
  orders,
  addresses,
  initialTab,
}: {
  locale: Locale;
  user: SafeUser | null;
  orders: Order[];
  addresses: Address[];
  initialTab?: string;
}) {
  const dict = getDict(locale);
  const router = useRouter();
  const [tab, setTab] = useState<Tab>(initialTab === "addresses" || initialTab === "wishlist" ? initialTab : "orders");
  const [mode, setMode] = useState<"signin" | "signup">("signin");

  const [signInState, signIn, signInPending] = useActionState<FormState, FormData>(signInAction, { ok: false });
  const [signUpState, signUp, signUpPending] = useActionState<FormState, FormData>(signUpAction, { ok: false });
  const [addrState, addAddr, addrPending] = useActionState<FormState, FormData>(addAddressAction, { ok: false });
  const [addrOpen, setAddrOpen] = useState(false);
  const [, startTransition] = useTransition();

  useEffect(() => {
    if (addrState.ok) {
      setAddrOpen(false);
      router.refresh();
    }
  }, [addrState, router]);

  const errText: Record<string, string> = {
    invalid: dict.account.errInvalid,
    exists: dict.account.errExists,
    fields: dict.account.errFields,
    password: dict.account.errPassword,
  };

  /* ----------------------------- Not signed in ----------------------------- */
  if (!user) {
    const state = mode === "signin" ? signInState : signUpState;
    const pending = mode === "signin" ? signInPending : signUpPending;

    return (
      <div className="container-x py-14 sm:py-20">
        <div className="mx-auto grid max-w-4xl gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <div>
            <p className="eyebrow">NEBULA</p>
            <h1 className="display mt-3 text-5xl text-champagne sm:text-6xl">{dict.account.title}</h1>
            <p className="mt-4 max-w-md text-mist">{dict.account.demoHint}</p>
            <ul className="mt-8 space-y-3 text-sm text-champagne/80">
              <li className="flex items-center gap-3"><IconTruck className="h-4 w-4 text-gold" />{dict.order.trackNote}</li>
              <li className="flex items-center gap-3"><IconHeart className="h-4 w-4 text-gold" />{dict.account.wishlist}</li>
              <li className="flex items-center gap-3"><IconUser className="h-4 w-4 text-gold" />{dict.account.addresses}</li>
            </ul>
          </div>

          <div className="card p-6 sm:p-8">
            <div className="mb-6 grid grid-cols-2 rounded-full border border-line p-1">
              {(["signin", "signup"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  className={`rounded-full py-2.5 text-xs font-semibold uppercase tracking-wider transition ${
                    mode === m ? "bg-gold text-[#120d07]" : "text-mist hover:text-champagne"
                  }`}
                >
                  {m === "signin" ? dict.account.signIn : dict.account.signUp}
                </button>
              ))}
            </div>

            {mode === "signin" ? (
              <form action={signIn} className="space-y-4">
                <input type="hidden" name="locale" value={locale} />
                <div>
                  <label className="label" htmlFor="si-email">{dict.account.email}</label>
                  <input id="si-email" name="email" type="email" required className="field" autoComplete="email" dir="ltr" defaultValue="demo@nebula.com" />
                </div>
                <div>
                  <label className="label" htmlFor="si-pass">{dict.account.password}</label>
                  <input id="si-pass" name="password" type="password" required minLength={8} className="field" autoComplete="current-password" dir="ltr" defaultValue="Demo@2026" />
                </div>
                {state.error && <p role="alert" className="text-sm text-red-300">{errText[state.error] ?? dict.account.errInvalid}</p>}
                <button type="submit" disabled={pending} className="btn btn-gold w-full">
                  {pending ? dict.common.loading : dict.account.signInBtn}
                </button>
              </form>
            ) : (
              <form action={signUp} className="space-y-4">
                <input type="hidden" name="locale" value={locale} />
                <div>
                  <label className="label" htmlFor="su-name">{dict.account.name}</label>
                  <input id="su-name" name="name" required className="field" autoComplete="name" maxLength={80} />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label" htmlFor="su-email">{dict.account.email}</label>
                    <input id="su-email" name="email" type="email" required className="field" autoComplete="email" dir="ltr" />
                  </div>
                  <div>
                    <label className="label" htmlFor="su-phone">{dict.account.phone}</label>
                    <input id="su-phone" name="phone" type="tel" required className="field" autoComplete="tel" dir="ltr" />
                  </div>
                </div>
                <div>
                  <label className="label" htmlFor="su-pass">{dict.account.password}</label>
                  <input id="su-pass" name="password" type="password" required minLength={8} className="field" autoComplete="new-password" dir="ltr" />
                </div>
                {state.error && <p role="alert" className="text-sm text-red-300">{errText[state.error] ?? dict.account.errFields}</p>}
                <button type="submit" disabled={pending} className="btn btn-gold w-full">
                  {pending ? dict.common.loading : dict.account.signUpBtn}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  /* ------------------------------- Signed in ------------------------------- */
  const tabs: { id: Tab; label: string; count?: number }[] = [
    { id: "orders", label: dict.account.orders, count: orders.length },
    { id: "addresses", label: dict.account.addresses, count: addresses.length },
    { id: "wishlist", label: dict.account.wishlist },
  ];

  return (
    <div className="container-x py-12 sm:py-16">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow">{dict.account.title}</p>
          <h1 className="display mt-3 text-5xl text-champagne sm:text-6xl">
            {dict.account.welcome}, <span className="gold-text">{user.name.split(" ")[0]}</span>
          </h1>
          <p className="mt-2 text-sm text-mist">
            {user.email} {user.phone ? `· ${user.phone}` : ""}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {user.role === "admin" && (
            <Link href={`/${locale}/admin`} className="btn btn-outline btn-sm">
              {dict.account.goAdmin}
            </Link>
          )}
          <form action={signOutAction}>
            <input type="hidden" name="locale" value={locale} />
            <button type="submit" className="btn btn-dark btn-sm">{dict.account.logout}</button>
          </form>
        </div>
      </div>

      {user.role === "admin" && (
        <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-4 py-2 text-xs text-goldlight">
          <IconCheck className="h-3.5 w-3.5" />
          {dict.account.adminNote}
        </p>
      )}

      <div className="mt-10 flex flex-wrap gap-2 border-b border-line pb-4">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-full px-5 py-2.5 text-sm font-medium transition ${
              tab === t.id ? "bg-gold text-[#120d07]" : "border border-line text-champagne/80 hover:border-gold/60"
            }`}
          >
            {t.label}
            {typeof t.count === "number" && <span className="ms-2 text-xs opacity-70">{t.count}</span>}
          </button>
        ))}
      </div>

      {/* Orders */}
      {tab === "orders" && (
        <div className="mt-8 space-y-4">
          {orders.length === 0 ? (
            <div className="card flex flex-col items-center gap-3 px-6 py-16 text-center">
              <span className="font-display text-5xl text-gold">✦</span>
              <p className="font-display text-3xl text-champagne">{dict.account.noOrders}</p>
              <p className="text-sm text-mist">{dict.account.noOrdersDesc}</p>
              <Link href={`/${locale}/shop`} className="btn btn-gold mt-2">{dict.common.shopNow}</Link>
            </div>
          ) : (
            orders.map((o) => (
              <div key={o.id} className="card p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-base font-semibold text-goldlight">{o.number}</span>
                    <span className="text-xs text-mist">{formatDate(o.createdAt, locale)}</span>
                    <span className="rounded-full border border-gold/35 bg-gold/10 px-3 py-0.5 text-[0.68rem] font-semibold text-goldlight">
                      {dict.status[o.status]}
                    </span>
                  </div>
                  <Link href={`/${locale}/order/${o.number}`} className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gold hover:text-goldlight">
                    {dict.admin.view}
                    <IconArrow className="h-3.5 w-3.5 rtl:rotate-180" />
                  </Link>
                </div>
                <ul className="mt-4 space-y-3">
                  {o.items.map((it) => (
                    <li key={it.productId} className="flex items-center gap-4">
                      <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-line bg-black">
                        <Image src={it.image} alt={pick(locale, it.name)} fill sizes="56px" className="object-cover" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm text-champagne">{pick(locale, it.name)}</span>
                        <span className="text-xs text-mist">{it.size} · × {it.qty}</span>
                      </span>
                      <span className="text-sm text-goldlight">{money(it.price * it.qty)}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex items-center justify-between border-t border-line pt-4 text-sm">
                  <span className="text-mist">{dict.cart[o.payment]}</span>
                  <span className="text-lg font-semibold text-champagne">{money(o.total)}</span>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Addresses */}
      {tab === "addresses" && (
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {addresses.map((a) => (
            <div key={a.id} className="card flex flex-col p-6">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-display text-2xl text-champagne">{a.label}</h3>
                {a.isDefault && (
                  <span className="rounded-full border border-gold/35 bg-gold/10 px-3 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wider text-goldlight">
                    {dict.account.defaultAddr}
                  </span>
                )}
              </div>
              <p className="mt-3 text-sm leading-relaxed text-champagne/85">{a.line}</p>
              <p className="mt-1 text-sm text-mist">{a.city} · {a.phone}</p>
              <div className="mt-5 flex items-center gap-3 border-t border-line pt-4 text-xs">
                {!a.isDefault && (
                  <button
                    type="button"
                    onClick={() => startTransition(async () => { await setDefaultAddressAction(a.id); router.refresh(); })}
                    className="font-semibold uppercase tracking-wider text-gold hover:text-goldlight"
                  >
                    {dict.account.setDefault}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => startTransition(async () => { await deleteAddressAction(a.id); router.refresh(); })}
                  className="ms-auto inline-flex items-center gap-1.5 text-mist hover:text-red-300"
                >
                  <IconTrash className="h-3.5 w-3.5" />
                  {dict.account.delete}
                </button>
              </div>
            </div>
          ))}

          <div className="card flex flex-col justify-center p-6">
            {addrOpen ? (
              <form action={addAddr} className="space-y-4">
                <h3 className="font-display text-2xl text-champagne">{dict.account.addAddress}</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label" htmlFor="ad-label">{dict.account.label}</label>
                    <input id="ad-label" name="label" required maxLength={40} className="field" placeholder="Home" />
                  </div>
                  <div>
                    <label className="label" htmlFor="ad-city">{dict.account.city}</label>
                    <input id="ad-city" name="city" required maxLength={80} className="field" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="label" htmlFor="ad-line">{dict.account.address}</label>
                    <input id="ad-line" name="line" required maxLength={240} className="field" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="label" htmlFor="ad-phone">{dict.account.phone}</label>
                    <input id="ad-phone" name="phone" type="tel" required maxLength={24} className="field" dir="ltr" />
                  </div>
                </div>
                {addrState.error && <p className="text-sm text-red-300">{dict.account.errFields}</p>}
                <div className="flex gap-3">
                  <button type="submit" disabled={addrPending} className="btn btn-gold btn-sm">{dict.admin.save}</button>
                  <button type="button" onClick={() => setAddrOpen(false)} className="btn btn-dark btn-sm">{dict.nav.close}</button>
                </div>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setAddrOpen(true)}
                className="flex flex-col items-center gap-3 py-6 text-center text-gold transition hover:text-goldlight"
              >
                <span className="grid h-12 w-12 place-items-center rounded-full border border-gold/40 bg-gold/10">
                  <IconPlus className="h-5 w-5" />
                </span>
                <span className="font-display text-2xl">{dict.account.addAddress}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Wishlist */}
      {tab === "wishlist" && <WishlistTab locale={locale} />}
    </div>
  );
}

function WishlistTab({ locale }: { locale: Locale }) {
  const dict = getDict(locale);
  const { wishlist, hydrated, catalog, addToCart, toggleWishlist } = useStore();

  if (!hydrated) return <div className="skeleton mt-8 h-64 w-full" />;

  const items = wishlist.map((id) => catalog.find((p) => p.id === id)).filter((p): p is NonNullable<typeof p> => Boolean(p));

  if (items.length === 0) {
    return (
      <div className="card mt-8 flex flex-col items-center gap-3 px-6 py-16 text-center">
        <IconHeart className="h-10 w-10 text-gold" />
        <p className="font-display text-3xl text-champagne">{dict.nav.wishlist}</p>
        <p className="text-sm text-mist">{dict.cart.emptyDesc}</p>
        <Link href={`/${locale}/shop`} className="btn btn-gold mt-2">{dict.common.shopNow}</Link>
      </div>
    );
  }

  return (
    <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
      {items.map((p) => (
        <article key={p.id} className="group flex flex-col">
          <div className="relative overflow-hidden rounded-2xl border border-line bg-black">
            <Link href={`/${locale}/product/${p.slug}`} className="relative block aspect-square">
              <Image src={p.image} alt={pick(locale, p.name)} fill sizes="(min-width:1024px) 22vw, 50vw" className="object-cover transition duration-700 group-hover:scale-105" />
            </Link>
            <button
              type="button"
              onClick={() => toggleWishlist(p.id)}
              aria-label={dict.cart.remove}
              className="absolute end-3 top-3 grid h-9 w-9 place-items-center rounded-full border border-gold bg-gold/20 text-gold"
            >
              <IconHeart className="h-4 w-4 fill-gold" />
            </button>
          </div>
          <h3 className="mt-4 font-display text-2xl text-champagne">
            <Link href={`/${locale}/product/${p.slug}`} className="hover:text-goldlight">{pick(locale, p.name)}</Link>
          </h3>
          <p className="mt-1 text-xs text-mist">{p.size}</p>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-lg font-semibold text-goldlight">{money(p.price)}</span>
            <button type="button" onClick={() => addToCart(p.id)} className="btn btn-outline btn-sm">{dict.product.addToCart}</button>
          </div>
        </article>
      ))}
    </div>
  );
}
