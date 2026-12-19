import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminDashboard } from "@/components/AdminDashboard";
import { requireAdmin } from "@/lib/auth";
import { select } from "@/lib/db";
import { getDict, isLocale } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : "en";
  return { title: getDict(locale).admin.title, robots: { index: false, follow: false } };
}

export default async function AdminPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : "en";

  const admin = await requireAdmin();
  if (!admin) redirect(`/${locale}/account`);

  const [products, orders, users, categories] = await Promise.all([
    select("products"),
    select("orders"),
    select("users"),
    select("categories"),
  ]);

  orders.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));

  return (
    <AdminDashboard
      locale={locale}
      products={products}
      orders={orders}
      categories={categories.map((c) => ({ slug: c.slug, name: c.name }))}
      customers={users.map((u) => ({ id: u.id, name: u.name, email: u.email, phone: u.phone, role: u.role, createdAt: u.createdAt }))}
    />
  );
}
