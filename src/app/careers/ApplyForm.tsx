"use client";

import { useActionState } from "react";
import { applyForJob } from "@/app/actions/forms";
import type { FormState } from "@/lib/validation";
import { BotTraps, Field, FormAlert, SubmitButton } from "@/components/FormBits";

export function ApplyForm({ roles }: { roles: string[] }) {
  const [state, action] = useActionState<FormState, FormData>(applyForJob, { status: "idle" });
  if (state.status === "success") return <div className="mt-6"><FormAlert state={state} /></div>;
  return (
    <form action={action} className="relative mt-6 space-y-5" noValidate>
      <BotTraps />
      <FormAlert state={state} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field state={state} name="name" label="Full name" required autoComplete="name" maxLength={80} />
        <Field state={state} name="email" label="Email" type="email" required autoComplete="email" maxLength={254} />
      </div>
      <Field state={state} name="role" label="Role" as="select" required>
        <option value="">Choose a role</option>
        {roles.map((r) => <option key={r}>{r}</option>)}
        <option>Open application</option>
      </Field>
      <Field state={state} name="message" label="About you" as="textarea" rows={5} required maxLength={1500} />
      <SubmitButton>Send application</SubmitButton>
    </form>
  );
}
