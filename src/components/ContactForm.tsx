"use client";

import { useActionState } from "react";
import { sendMessageAction } from "@/actions/contact";
import { getDict } from "@/lib/i18n";
import type { FormState } from "@/lib/checkout";
import type { Locale } from "@/lib/types";
import { IconCheck } from "./icons";

const LABELS: Record<Locale, { name: string; email: string; subject: string; body: string; send: string; ok: string; err: string; sent: string }> = {
  en: { name: "Full name", email: "Email address", subject: "Subject", body: "Your message", send: "Send message", ok: "Thank you. Your message is on its way. We reply within 24 hours.", err: "Please fill in every field. The message needs at least 10 characters.", sent: "Message sent" },
  ar: { name: "الاسم الكامل", email: "البريد الإلكتروني", subject: "الموضوع", body: "رسالتك", send: "إرسال الرسالة", ok: "شكراً لك. رسالتك في طريقها إلينا. نرد خلال 24 ساعة.", err: "يرجى ملء جميع الحقول. يجب أن تحتوي الرسالة على 10 أحرف على الأقل.", sent: "تم الإرسال" },
  fr: { name: "Nom complet", email: "Adresse e-mail", subject: "Objet", body: "Votre message", send: "Envoyer le message", ok: "Merci. Votre message est en route. Nous répondons sous 24 heures.", err: "Veuillez remplir tous les champs. Le message doit contenir au moins 10 caractères.", sent: "Message envoyé" },
};

export function ContactForm({ locale }: { locale: Locale }) {
  const dict = getDict(locale);
  const l = LABELS[locale];
  const [state, action, pending] = useActionState<FormState, FormData>(sendMessageAction, { ok: false });

  if (state.ok) {
    return (
      <div className="card flex flex-col items-center gap-4 p-10 text-center">
        <span className="grid h-14 w-14 place-items-center rounded-full border border-gold/40 bg-gold/10 text-gold">
          <IconCheck className="h-7 w-7" />
        </span>
        <p className="font-display text-3xl text-champagne">{l.sent}</p>
        <p className="max-w-sm text-sm text-mist">{l.ok}</p>
      </div>
    );
  }

  return (
    <form action={action} className="card space-y-4 p-6 sm:p-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="c-name">{l.name}</label>
          <input id="c-name" name="name" required maxLength={80} className="field" autoComplete="name" />
        </div>
        <div>
          <label className="label" htmlFor="c-email">{l.email}</label>
          <input id="c-email" name="email" type="email" required maxLength={120} className="field" autoComplete="email" dir="ltr" />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="c-subject">{l.subject}</label>
          <input id="c-subject" name="subject" required maxLength={120} className="field" />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="c-body">{l.body}</label>
          <textarea id="c-body" name="body" required minLength={10} maxLength={1500} rows={5} className="field" />
        </div>
      </div>
      {state.error && <p role="alert" className="text-sm text-red-300">{l.err}</p>}
      <button type="submit" disabled={pending} className="btn btn-gold w-full sm:w-auto">
        {pending ? dict.common.loading : l.send}
      </button>
    </form>
  );
}
