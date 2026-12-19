import type { Metadata } from "next";
import { AccountClient } from "@/components/AccountClient";
import { getCurrentUser } from "@/lib/auth";
import { select } from "@/lib/db";
import { getDict, isLocale } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : "en";
  return { title: getDict(locale).account.title, robots: { index: false, follow: true } };
}

export default async function AccountPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const [{ locale: raw }, sp] = await Promise.all([params, searchParams]);
  const locale: Locale = isLocale(raw) ? raw : "en";
  const user = await getCurrentUser();

  const [orders, addresses] = user
    ? await Promise.all([select("orders", { userId: user.id }), select("addresses", { userId: user.id })])
    : [[], []];

  orders.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));

  return (
    <AccountClient
      locale={locale}
      initialTab={typeof sp.tab === "string" ? sp.tab : undefined}
      user={user ? { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role, createdAt: user.createdAt } : null}
      orders={orders}
      addresses={addresses}
    />
  );
}
