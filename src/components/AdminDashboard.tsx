"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useMemo, useState, useTransition } from "react";
import { adminAdjustStock, adminDeleteProduct, adminSaveProduct, adminSetOrderStatus } from "@/actions/admin";
import { getDict, pick } from "@/lib/i18n";
import { formatDate, money } from "@/lib/format";
import type { FormState } from "@/lib/checkout";
import type { Category, Locale, Order, OrderStatus, Product } from "@/lib/types";
import { IconArrow, IconMinus, IconPlus, IconTrash } from "./icons";

type Customer = { id: string; name: string; email: string; phone: string; role: string; createdAt: string };
type Tab = "overview" | "products" | "orders" | "inventory" | "customers";

const IMAGES = [
  "/images/amber.jpg", "/images/blue.jpg", "/images/pink.jpg", "/images/gold.jpg", "/images/black.jpg",
  "/images/emerald.jpg", "/images/ivory.jpg", "/images/violet.jpg", "/images/candle.jpg", "/images/hero.jpg",
];
const STATUSES: OrderStatus[] = ["pending", "paid", "shipped", "delivered", "cancelled"];

export function AdminDashboard({
  locale,
  products,
  orders,
  customers,
  categories,
}: {
  locale: Locale;
  products: Product[];
  orders: Order[];
  customers: Customer[];
  categories: Pick<Category, "slug" | "name">[];
}) {
  const dict = getDict(locale);
  const a = dict.admin;
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("overview");
  const [editor, setEditor] = useState<{ product: Product | null } | null>(null);
  const [pending, startTransition] = useTransition();
  const [saveState, saveAction, saving] = useActionState<FormState, FormData>(adminSaveProduct, { ok: false });

  useEffect(() => {
    if (saveState.ok) {
      setEditor(null);
      router.refresh();
    }
  }, [saveState, router]);

  const stats = useMemo(() => {
    const valid = orders.filter((o) => o.status !== "cancelled");
    const confirmed = valid.filter((o) => o.status !== "pending");
    const revenue = confirmed.reduce((s, o) => s + o.total, 0);
    const avg = confirmed.length ? revenue / confirmed.length : 0;
    const lowStock = products.filter((p) => p.stock <= 10);
    const pendingOrders = orders.filter((o) => o.status === "pending").length;

    const dayList: { key: string; label: string; total: number }[] = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86_400_000);
      const key = d.toISOString().slice(0, 10);
      dayList.push({
        key,
        label: `${String(d.getUTCDate()).padStart(2, "0")}/${String(d.getUTCMonth() + 1).padStart(2, "0")}`,
        total: valid.filter((o) => o.createdAt.slice(0, 10) === key).reduce((s, o) => s + o.total, 0),
      });
    }
    const maxDay = Math.max(1, ...dayList.map((d) => d.total));

    const units = new Map<string, { name: Product["name"] | null; qty: number; revenue: number }>();
    for (const o of valid) {
      for (const it of o.items) {
        const cur = units.get(it.productId) ?? { name: null, qty: 0, revenue: 0 };
        cur.qty += it.qty;
        cur.revenue += it.price * it.qty;
        cur.name = it.name;
        units.set(it.productId, cur);
      }
    }
    const top = Array.from(units.entries())
      .map(([id, v]) => ({ id, ...v }))
      .sort((x, y) => y.revenue - x.revenue)
      .slice(0, 5);

    return { revenue, avg, confirmedCount: confirmed.length, lowStock, pendingOrders, dayList, maxDay, top };
  }, [orders, products]);

  const customerRows = useMemo(() => {
    return customers.map((c) => {
      const own = orders.filter((o) => o.userId === c.id || o.customer.email === c.email);
      return {
        ...c,
        count: own.length,
        spent: own.filter((o) => o.status !== "cancelled").reduce((s, o) => s + o.total, 0),
      };
    });
  }, [customers, orders]);

  const run = (fn: () => Promise<unknown>) => {
    startTransition(async () => {
      await fn();
      router.refresh();
    });
  };

  const tabs: { id: Tab; label: string }[] = [
    { id: "overview", label: a.overview },
    { id: "products", label: a.products },
    { id: "orders", label: a.orders },
    { id: "inventory", label: a.inventory },
    { id: "customers", label: a.customers },
  ];

  return (
    <div className="container-x py-10 sm:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">NEBULA · {a.title}</p>
          <h1 className="display mt-3 text-4xl text-champagne sm:text-5xl">{a.title}</h1>
        </div>
        <Link href={`/${locale}/shop`} className="btn btn-outline btn-sm">
          {a.backToStore}
          <IconArrow className="h-4 w-4 rtl:rotate-180" />
        </Link>
      </div>

      <div className="no-scrollbar mt-8 flex gap-2 overflow-x-auto border-b border-line pb-4">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-medium transition ${
              tab === t.id ? "bg-gold text-[#120d07]" : "border border-line text-champagne/80 hover:border-gold/60"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ------------------------------ Overview ------------------------------ */}
      {tab === "overview" && (
        <div className="mt-8 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Kpi label={a.revenue} value={money(stats.revenue)} hint={`${stats.confirmedCount} ${a.ordersCount}`} />
            <Kpi label={a.ordersCount} value={String(orders.length)} hint={`${stats.pendingOrders} ${a.pendingOrders}`} />
            <Kpi label={a.avgOrder} value={money(stats.avg)} hint={a.avgOrder} />
            <Kpi label={a.lowStock} value={String(stats.lowStock.length)} hint={a.lowStockAlert} danger={stats.lowStock.length > 0} />
          </div>

          <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
            <section className="card p-6">
              <h2 className="font-display text-2xl text-champagne">{a.trend}</h2>
              <div className="mt-6 flex h-52 items-end gap-1.5 sm:gap-2" role="img" aria-label={a.trend}>
                {stats.dayList.map((d) => (
                  <div key={d.key} className="group flex flex-1 flex-col items-center justify-end gap-2">
                    <span className="pointer-events-none rounded-md border border-gold/30 bg-coal px-1.5 py-0.5 text-[0.6rem] text-goldlight opacity-0 transition group-hover:opacity-100">
                      {money(d.total)}
                    </span>
                    <div
                      className="w-full rounded-t-md bg-gradient-to-t from-[#6f5526] to-[#e3c27c] transition-all group-hover:from-[#8a6a2c] group-hover:to-[#f6e3ae]"
                      style={{ height: `${Math.max(4, (d.total / stats.maxDay) * 100)}%` }}
                    />
                    <span className="text-[0.58rem] text-mist">{d.label}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="card p-6">
              <h2 className="font-display text-2xl text-champagne">{a.topProducts}</h2>
              <ul className="mt-4 space-y-3">
                {stats.top.map((t, i) => (
                  <li key={t.id} className="flex items-center gap-3">
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-gold/30 font-display text-sm text-gold">{i + 1}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm text-champagne">{t.name ? pick(locale, t.name) : t.id}</span>
                      <span className="text-xs text-mist">{t.qty} {a.units}</span>
                    </span>
                    <span className="text-sm font-semibold text-goldlight">{money(t.revenue)}</span>
                  </li>
                ))}
                {stats.top.length === 0 && <li className="text-sm text-mist">{a.noOrdersYet}</li>}
              </ul>
            </section>
          </div>

          <section className="card overflow-hidden">
            <h2 className="border-b border-line px-6 py-4 font-display text-2xl text-champagne">{a.recentOrders}</h2>
            <OrdersTable orders={orders.slice(0, 6)} locale={locale} />
          </section>
        </div>
      )}

      {/* ------------------------------ Products ------------------------------ */}
      {tab === "products" && (
        <div className="mt-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-mist">
              {a.totalProducts}: <span className="font-semibold text-champagne">{products.filter((p) => p.active).length}</span> / {products.length}
            </p>
            <button type="button" onClick={() => setEditor({ product: null })} className="btn btn-gold btn-sm">
              <IconPlus className="h-4 w-4" />
              {a.addProduct}
            </button>
          </div>

          {editor && (
            <form key={editor.product?.id ?? "new"} action={saveAction} className="card space-y-5 p-6">
              <h2 className="font-display text-2xl text-champagne">{editor.product ? `${a.edit} — ${pick(locale, editor.product.name)}` : a.newProduct}</h2>
              {editor.product && <input type="hidden" name="id" value={editor.product.id} />}
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="label">{a.nameEn}</label>
                  <input name="nameEn" required maxLength={80} className="field" defaultValue={editor.product?.name.en ?? ""} />
                </div>
                <div>
                  <label className="label">{a.nameAr}</label>
                  <input name="nameAr" required maxLength={80} className="field" dir="rtl" defaultValue={editor.product?.name.ar ?? ""} />
                </div>
                <div>
                  <label className="label">{a.nameFr}</label>
                  <input name="nameFr" required maxLength={80} className="field" defaultValue={editor.product?.name.fr ?? ""} />
                </div>
                <div>
                  <label className="label">{a.price} ($)</label>
                  <input name="price" type="number" min={1} step="1" required className="field" defaultValue={editor.product?.price ?? 150} />
                </div>
                <div>
                  <label className="label">{a.compareAt} ($)</label>
                  <input name="compareAt" type="number" min={0} step="1" className="field" defaultValue={editor.product?.compareAt ?? 0} />
                </div>
                <div>
                  <label className="label">{a.stock}</label>
                  <input name="stock" type="number" min={0} step="1" required className="field" defaultValue={editor.product?.stock ?? 20} />
                </div>
                <div>
                  <label className="label">{a.category}</label>
                  <select name="category" className="field" defaultValue={editor.product?.category ?? categories[0]?.slug}>
                    {categories.map((c) => (
                      <option key={c.slug} value={c.slug}>{pick(locale, c.name)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">{dict.product.family}</label>
                  <select name="family" className="field" defaultValue={editor.product?.family ?? "amber"}>
                    {(["amber", "floral", "woody", "fresh", "oriental"] as const).map((f) => (
                      <option key={f} value={f}>{dict.family[f]}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">{dict.product.concentration}</label>
                  <select name="concentration" className="field" defaultValue={editor.product?.concentration ?? "edp"}>
                    {(["edp", "extrait", "candle", "set"] as const).map((c) => (
                      <option key={c} value={c}>{dict.conc[c]}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">{dict.product.size}</label>
                  <input name="size" required maxLength={24} className="field" defaultValue={editor.product?.size ?? "100 ml"} />
                </div>
                <div>
                  <label className="label">Image</label>
                  <select name="image" className="field" defaultValue={editor.product?.image ?? IMAGES[0]}>
                    {IMAGES.map((img) => (
                      <option key={img} value={img}>{img.replace("/images/", "")}</option>
                    ))}
                  </select>
                </div>
                <label className="flex items-center gap-3 self-end rounded-xl border border-line px-4 py-3 text-sm text-champagne">
                  <input type="checkbox" name="active" defaultChecked={editor.product ? editor.product.active : true} className="h-4 w-4 accent-[#c8a45c]" />
                  {a.active}
                </label>
              </div>
              <div>
                <label className="label">Description (EN)</label>
                <textarea name="descEn" rows={2} maxLength={600} className="field" defaultValue={editor.product?.desc.en ?? ""} />
              </div>
              {saveState.error && <p className="text-sm text-red-300">{saveState.error === "auth" ? "Session expired. Sign in again." : dict.account.errFields}</p>}
              <div className="flex flex-wrap gap-3">
                <button type="submit" disabled={saving} className="btn btn-gold btn-sm">{saving ? dict.common.loading : a.save}</button>
                <button type="button" onClick={() => setEditor(null)} className="btn btn-dark btn-sm">{dict.nav.close}</button>
              </div>
            </form>
          )}

          <div className="card overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead className="border-b border-line text-start text-[0.65rem] uppercase tracking-wider text-mist">
                <tr>
                  <th className="px-4 py-3 text-start font-medium">{a.products}</th>
                  <th className="px-4 py-3 text-start font-medium">SKU</th>
                  <th className="px-4 py-3 text-start font-medium">{a.price}</th>
                  <th className="px-4 py-3 text-start font-medium">{a.stock}</th>
                  <th className="px-4 py-3 text-start font-medium">{a.active}</th>
                  <th className="px-4 py-3 text-end font-medium" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-gold/[0.04]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-line bg-black">
                          <Image src={p.image} alt="" fill sizes="44px" className="object-cover" />
                        </span>
                        <span>
                          <span className="block font-medium text-champagne">{p.name.en}</span>
                          <span className="text-xs text-mist">{pick(locale, p.name)}</span>
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-mist">{p.sku}</td>
                    <td className="px-4 py-3 text-goldlight">{money(p.price)}</td>
                    <td className="px-4 py-3">
                      <span className={p.stock <= 0 ? "text-red-300" : p.stock <= 10 ? "text-amber-300" : "text-champagne"}>{p.stock}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-0.5 text-[0.65rem] font-semibold ${p.active ? "bg-emerald-500/15 text-emerald-300" : "bg-white/10 text-mist"}`}>
                        {p.active ? a.yes : a.no}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => setEditor({ product: p })} className="btn btn-dark btn-sm h-8 px-3">{a.edit}</button>
                        <button
                          type="button"
                          disabled={pending}
                          onClick={() => {
                            if (window.confirm(a.confirmDelete)) run(() => adminDeleteProduct(p.id));
                          }}
                          className="grid h-8 w-8 place-items-center rounded-full border border-red-400/30 text-red-300 transition hover:bg-red-500/15"
                          aria-label={a.delete}
                        >
                          <IconTrash className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ------------------------------- Orders ------------------------------- */}
      {tab === "orders" && (
        <div className="card mt-8 overflow-hidden">
          <OrdersTable orders={orders} locale={locale} editable onStatus={(id, status) => run(() => adminSetOrderStatus(id, status))} />
        </div>
      )}

      {/* ------------------------------ Inventory ----------------------------- */}
      {tab === "inventory" && (
        <div className="mt-8 space-y-4">
          <p className="text-sm text-mist">{a.adjustHint}</p>
          <div className="card divide-y divide-line">
            {products.map((p) => (
              <div key={p.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
                <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-line bg-black">
                  <Image src={p.image} alt="" fill sizes="48px" className="object-cover" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-champagne">{p.name.en}</p>
                  <p className="text-xs text-mist">{p.sku} · {p.size}</p>
                </div>
                {p.stock <= 0 ? (
                  <span className="rounded-full bg-red-500/15 px-3 py-1 text-xs font-semibold text-red-300">{a.outOfStock}</span>
                ) : p.stock <= 10 ? (
                  <span className="rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-300">{a.lowStockAlert} · {p.stock}</span>
                ) : (
                  <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">{p.stock} {a.units}</span>
                )}
                <div className="flex items-center gap-1.5">
                  <button type="button" disabled={pending || p.stock <= 0} onClick={() => run(() => adminAdjustStock(p.id, -1))} className="grid h-9 w-9 place-items-center rounded-full border border-line text-champagne transition hover:border-gold disabled:opacity-30" aria-label="-1">
                    <IconMinus className="h-3.5 w-3.5" />
                  </button>
                  <button type="button" disabled={pending} onClick={() => run(() => adminAdjustStock(p.id, 1))} className="grid h-9 w-9 place-items-center rounded-full border border-line text-champagne transition hover:border-gold disabled:opacity-30" aria-label="+1">
                    <IconPlus className="h-3.5 w-3.5" />
                  </button>
                  <button type="button" disabled={pending} onClick={() => run(() => adminAdjustStock(p.id, 10))} className="btn btn-dark btn-sm h-9 px-3">+10</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ------------------------------ Customers ----------------------------- */}
      {tab === "customers" && (
        <div className="card mt-8 overflow-x-auto">
          {customerRows.length === 0 ? (
            <p className="p-8 text-center text-mist">{a.noCustomers}</p>
          ) : (
            <table className="w-full min-w-[680px] text-sm">
              <thead className="border-b border-line text-[0.65rem] uppercase tracking-wider text-mist">
                <tr>
                  <th className="px-4 py-3 text-start font-medium">{a.customer}</th>
                  <th className="px-4 py-3 text-start font-medium">{dict.account.phone}</th>
                  <th className="px-4 py-3 text-start font-medium">{a.orderCount}</th>
                  <th className="px-4 py-3 text-start font-medium">{a.spent}</th>
                  <th className="px-4 py-3 text-start font-medium">{a.registered}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {customerRows.map((c) => (
                  <tr key={c.id} className="hover:bg-gold/[0.04]">
                    <td className="px-4 py-3">
                      <span className="block font-medium text-champagne">
                        {c.name}
                        {c.role === "admin" && <span className="ms-2 rounded-full border border-gold/40 px-2 py-0.5 text-[0.6rem] uppercase text-gold">{dict.nav.admin}</span>}
                      </span>
                      <span className="text-xs text-mist" dir="ltr">{c.email}</span>
                    </td>
                    <td className="px-4 py-3 text-mist" dir="ltr">{c.phone || "—"}</td>
                    <td className="px-4 py-3 text-champagne">{c.count}</td>
                    <td className="px-4 py-3 text-goldlight">{money(c.spent)}</td>
                    <td className="px-4 py-3 text-mist">{formatDate(c.createdAt, locale)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}

function Kpi({ label, value, hint, danger = false }: { label: string; value: string; hint: string; danger?: boolean }) {
  return (
    <div className="card relative overflow-hidden p-6">
      <div className="pointer-events-none absolute -end-10 -top-10 h-28 w-28 rounded-full bg-gold/10 blur-2xl" />
      <p className="text-[0.65rem] font-medium uppercase tracking-[0.2em] text-mist">{label}</p>
      <p className={`mt-2 font-display text-4xl ${danger ? "text-amber-300" : "text-goldlight"}`}>{value}</p>
      <p className="mt-1 text-xs text-mist">{hint}</p>
    </div>
  );
}

function OrdersTable({
  orders,
  locale,
  editable = false,
  onStatus,
}: {
  orders: Order[];
  locale: Locale;
  editable?: boolean;
  onStatus?: (id: string, status: OrderStatus) => void;
}) {
  const dict = getDict(locale);
  const a = dict.admin;
  if (orders.length === 0) return <p className="p-8 text-center text-mist">{a.noOrdersYet}</p>;

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-sm">
        <thead className="border-b border-line text-[0.65rem] uppercase tracking-wider text-mist">
          <tr>
            <th className="px-4 py-3 text-start font-medium">{dict.order.number}</th>
            <th className="px-4 py-3 text-start font-medium">{a.customer}</th>
            <th className="px-4 py-3 text-start font-medium">{a.orderItems}</th>
            <th className="px-4 py-3 text-start font-medium">{dict.cart.total}</th>
            <th className="px-4 py-3 text-start font-medium">{dict.order.payment}</th>
            <th className="px-4 py-3 text-start font-medium">{a.status}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {orders.map((o) => (
            <tr key={o.id} className="hover:bg-gold/[0.04]">
              <td className="px-4 py-3">
                <Link href={`/${locale}/order/${o.number}`} className="font-mono font-semibold text-goldlight hover:underline">{o.number}</Link>
                <span className="block text-xs text-mist">{formatDate(o.createdAt, locale)}</span>
              </td>
              <td className="px-4 py-3">
                <span className="block text-champagne">{o.customer.name}</span>
                <span className="text-xs text-mist">{o.address.city}</span>
              </td>
              <td className="px-4 py-3 text-mist">
                {o.items.map((it) => `${it.name.en} ×${it.qty}`).join(", ")}
              </td>
              <td className="px-4 py-3 font-semibold text-goldlight">{money(o.total)}</td>
              <td className="px-4 py-3 text-xs text-mist">{dict.cart[o.payment]}</td>
              <td className="px-4 py-3">
                {editable && onStatus ? (
                  <select
                    value={o.status}
                    onChange={(e) => onStatus(o.id, e.target.value as OrderStatus)}
                    className="field h-9 w-auto pe-8 text-xs"
                    aria-label={a.status}
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>{dict.status[s]}</option>
                    ))}
                  </select>
                ) : (
                  <span className="rounded-full border border-gold/35 bg-gold/10 px-3 py-1 text-xs font-semibold text-goldlight">{dict.status[o.status]}</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
