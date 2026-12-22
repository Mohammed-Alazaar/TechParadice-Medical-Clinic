"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff, KeyRound, UserPlus } from "lucide-react";
import type { FormState } from "@/lib/validation";
import { Field, FormAlert, SubmitButton } from "@/components/FormBits";
import { createStaff, resetStaffPassword } from "@/app/actions/records";

const idle: FormState = { status: "idle" };

function Password({ state, id, name = "password", label }: { state: FormState; id: string; name?: string; label: string }) {
  const [show, setShow] = useState(false);
  const err = state.status === "error" ? state.fieldErrors?.[name]?.[0] : undefined;
  return (
    <div>
      <label htmlFor={id} className="field-label">{label} <span className="text-coral" aria-hidden="true">*</span></label>
      <div className="relative">
        <input id={id} name={name} type={show ? "text" : "password"} required autoComplete="new-password" maxLength={128} aria-invalid={err ? true : undefined} className="field pr-12" />
        <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Hide password" : "Show password"} aria-pressed={show} className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-mist hover:text-ink">
          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      {err ? <p className="field-error">{err}</p> : <p className="mt-1.5 text-xs text-mist">12+ characters, upper and lower case and a number.</p>}
    </div>
  );
}

export function CreateStaffForm({ services }: { services: { slug: string; name: string }[] }) {
  const [state, action] = useActionState<FormState, FormData>(createStaff, idle);
  const [role, setRole] = useState("doctor");
  return (
    <form action={action} key={state.status === "success" ? state.message : "f"} className="space-y-4">
      <FormAlert state={state} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" name="name" required maxLength={80} state={state} idPrefix="st" placeholder="Dr. Ahmet Koç" autoComplete="off" />
        <Field label="Work email" name="email" type="email" required maxLength={254} state={state} idPrefix="st" autoComplete="off" />
        <div>
          <label htmlFor="st-role" className="field-label">Role</label>
          <select id="st-role" name="role" className="field" value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="doctor">Doctor</option><option value="admin">Administrator</option>
          </select>
        </div>
        {role === "doctor" ? (
          <Field label="Specialty" name="service" as="select" required state={state} idPrefix="st" defaultValue="">
            <option value="" disabled>Choose…</option>
            {services.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}
          </Field>
        ) : <div />}
        <div className="sm:col-span-2"><Password state={state} id="st-password" label="Initial password" /></div>
      </div>
      <SubmitButton className="btn-dark !py-2.5" pendingText="Creating…"><UserPlus className="h-4 w-4" aria-hidden="true" /> Add {role === "doctor" ? "doctor" : "administrator"}</SubmitButton>
    </form>
  );
}

export function ResetPasswordForm({ id, name }: { id: string; name: string }) {
  const [state, action] = useActionState<FormState, FormData>(resetStaffPassword, idle);
  return (
    <form action={action} className="space-y-3">
      <FormAlert state={state} />
      <input type="hidden" name="id" value={id} />
      <Password state={state} id={`pw-${id}`} label={`New password for ${name}`} />
      <SubmitButton className="btn-ghost !py-2 text-xs" pendingText="Saving…"><KeyRound className="h-3.5 w-3.5" aria-hidden="true" /> Set password</SubmitButton>
    </form>
  );
}
