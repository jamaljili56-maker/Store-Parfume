"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createSession, destroySession, getCurrentUser } from "@/lib/auth";
import { hashPassword, verifyPassword } from "@/lib/password";
import { insert, newId, select, update, remove } from "@/lib/db";
import { assertSameOrigin, clean } from "@/lib/security";
import type { FormState } from "@/lib/checkout";
import type { Address, User } from "@/lib/types";

const emailSchema = z.string().trim().toLowerCase().email().max(120);

export async function signInAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await assertSameOrigin();
  const locale = clean(formData.get("locale"), 5) || "en";
  const email = emailSchema.safeParse(formData.get("email"));
  const password = String(formData.get("password") ?? "");
  if (!email.success || password.length < 8) return { ok: false, error: "invalid" };

  const users = await select("users", { email: email.data });
  const user = users[0];
  if (!user || !verifyPassword(password, user.passwordHash)) return { ok: false, error: "invalid" };

  await createSession(user.id);
  redirect(`/${locale}/account`);
}

export async function signUpAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await assertSameOrigin();
  const locale = clean(formData.get("locale"), 5) || "en";
  const name = clean(formData.get("name"), 80);
  const phone = clean(formData.get("phone"), 24);
  const email = emailSchema.safeParse(formData.get("email"));
  const password = String(formData.get("password") ?? "");

  if (name.length < 2 || !email.success || phone.length < 6) return { ok: false, error: "fields" };
  if (password.length < 8) return { ok: false, error: "password" };

  const existing = await select("users", { email: email.data });
  if (existing.length > 0) return { ok: false, error: "exists" };

  const user: User = {
    id: newId("u"),
    name,
    email: email.data,
    phone,
    passwordHash: hashPassword(password),
    role: "customer",
    createdAt: new Date().toISOString(),
  };
  await insert("users", user);
  await createSession(user.id);
  redirect(`/${locale}/account`);
}

export async function signOutAction(formData: FormData): Promise<void> {
  await assertSameOrigin();
  const locale = clean(formData.get("locale"), 5) || "en";
  await destroySession();
  redirect(`/${locale}`);
}

const addressSchema = z.object({
  label: z.string().trim().min(1).max(40),
  city: z.string().trim().min(2).max(80),
  line: z.string().trim().min(5).max(240),
  phone: z.string().trim().min(6).max(24),
});

export async function addAddressAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await assertSameOrigin();
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "auth" };
  const parsed = addressSchema.safeParse({
    label: formData.get("label"),
    city: formData.get("city"),
    line: formData.get("line"),
    phone: formData.get("phone"),
  });
  if (!parsed.success) return { ok: false, error: "fields" };

  const existing = await select("addresses", { userId: user.id });
  const address: Address = {
    id: newId("addr"),
    userId: user.id,
    label: clean(parsed.data.label, 40),
    city: clean(parsed.data.city, 80),
    line: clean(parsed.data.line, 240),
    phone: clean(parsed.data.phone, 24),
    isDefault: existing.length === 0,
  };
  await insert("addresses", address);
  return { ok: true, message: "saved" };
}

export async function deleteAddressAction(id: string): Promise<void> {
  await assertSameOrigin();
  const user = await getCurrentUser();
  if (!user) return;
  const rows = await select("addresses", { id });
  if (rows[0] && rows[0].userId === user.id) await remove("addresses", id);
}

export async function setDefaultAddressAction(id: string): Promise<void> {
  await assertSameOrigin();
  const user = await getCurrentUser();
  if (!user) return;
  const rows = await select("addresses", { userId: user.id });
  if (!rows.some((r) => r.id === id)) return;
  for (const r of rows) {
    await update("addresses", r.id, { isDefault: r.id === id });
  }
}
