"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";
import { staffLogin } from "@/app/actions/staff";
import type { FormState } from "@/lib/validation";
import { FormAlert, SubmitButton, fieldValue } from "@/components/FormBits";

export function StaffLoginForm() {
  const [state, action] = useActionState<FormState, FormData>(staffLogin, { status: "idle" });
  const [show, setShow] = useState(false);
  return (
    <form action={action} className="mt-8 space-y-5">
      <FormAlert state={state} />
      <div>
        <label htmlFor="email" className="field-label">Work email</label>
        <input id="email" name="email" type="email" required autoComplete="username" maxLength={254} defaultValue={fieldValue(state, "email")} key={fieldValue(state, "email")} className="field" />
      </div>
      <div>
        <label htmlFor="password" className="field-label">Password</label>
        <div className="relative">
          <input id="password" name="password" type={show ? "text" : "password"} required autoComplete="current-password" maxLength={128} className="field pr-12" />
          <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Hide password" : "Show password"} aria-pressed={show} className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-mist hover:text-ink">
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </div>
      <SubmitButton className="btn-dark w-full !py-4" pendingText="Signing in…"><Lock className="h-4 w-4" aria-hidden="true" /> Sign in</SubmitButton>
    </form>
  );
}
