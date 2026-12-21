"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Send } from "lucide-react";
import { sendContact } from "@/app/actions/forms";
import type { FormState } from "@/lib/validation";
import { BotTraps, Field, FormAlert, SubmitButton, fieldError } from "@/components/FormBits";

export function ContactForm() {
  const [state, action] = useActionState<FormState, FormData>(sendContact, { status: "idle" });
  if (state.status === "success") return <div className="mt-8"><FormAlert state={state} /></div>;
  const consentErr = fieldError(state, "consent");
  return (
    <form action={action} className="relative mt-8 space-y-5" noValidate>
      <BotTraps />
      <FormAlert state={state} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field state={state} name="name" label="Full name" required autoComplete="name" maxLength={80} />
        <Field state={state} name="email" label="Email" type="email" required autoComplete="email" maxLength={254} />
        <Field state={state} name="phone" label="Phone" type="tel" autoComplete="tel" maxLength={24} />
        <Field state={state} name="topic" label="Topic" as="select" required>
          <option value="">Choose a topic</option>
          <option value="general">General question</option>
          <option value="appointments">Appointments</option>
          <option value="billing">Billing & insurance</option>
          <option value="records">Medical records</option>
          <option value="feedback">Feedback or complaint</option>
          <option value="press">Press & partnerships</option>
        </Field>
      </div>
      <Field state={state} name="message" label="Message" as="textarea" rows={6} required maxLength={2000} />
      <div>
        <label className="flex items-start gap-3 text-sm text-ink-soft">
          <input type="checkbox" name="consent" required aria-invalid={consentErr ? true : undefined} className="mt-1 h-4 w-4 accent-[#0e8f80]" />
          <span>I agree to Aster using my details to reply to this message, as described in the <Link href="/privacy" className="font-semibold text-brand underline">privacy notice</Link>.</span>
        </label>
        {consentErr ? <p className="field-error">{consentErr}</p> : null}
      </div>
      <SubmitButton><Send className="h-4 w-4" aria-hidden="true" /> Send message</SubmitButton>
    </form>
  );
}
