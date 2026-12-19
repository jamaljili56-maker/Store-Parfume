"use server";

import { z } from "zod";
import { insert, newId } from "@/lib/db";
import { assertSameOrigin, clean } from "@/lib/security";
import type { FormState } from "@/lib/checkout";
import type { Message } from "@/lib/types";

const schema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(120),
  subject: z.string().trim().min(2).max(120),
  body: z.string().trim().min(10).max(1500),
});

export async function sendMessageAction(_prev: FormState, formData: FormData): Promise<FormState> {
  try {
    await assertSameOrigin();
  } catch {
    return { ok: false, error: "fields" };
  }
  const parsed = schema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    subject: formData.get("subject"),
    body: formData.get("body"),
  });
  if (!parsed.success) return { ok: false, error: "fields" };

  const message: Message = {
    id: newId("msg"),
    name: clean(parsed.data.name, 80),
    email: clean(parsed.data.email, 120).toLowerCase(),
    subject: clean(parsed.data.subject, 120),
    body: clean(parsed.data.body, 1500),
    createdAt: new Date().toISOString(),
  };
  await insert("messages", message);
  return { ok: true, message: "sent" };
}
