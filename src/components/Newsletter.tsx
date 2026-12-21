"use client";

import { useActionState } from "react";
import { subscribe } from "@/app/actions/forms";
import type { FormState } from "@/lib/validation";
import { BotTraps, FormAlert, SubmitButton, fieldError } from "./FormBits";

export function Newsletter() {
  const [state, action] = useActionState<FormState, FormData>(subscribe, { status: "idle" });
  const err = fieldError(state, "email");
  return (
    <form action={action} className="relative space-y-3" noValidate>
      <BotTraps />
      <label htmlFor="nl-email" className="sr-only">Email address</label>
      <div className="flex gap-2 rounded-full border border-white/15 bg-white/5 p-1.5 focus-within:border-mint">
        <input
          id="nl-email" name="email" type="email" required autoComplete="email" placeholder="you@example.com"
          aria-invalid={err ? true : undefined}
          className="min-w-0 flex-1 bg-transparent px-4 text-sm text-white placeholder:text-white/40 outline-none"
        />
        <SubmitButton className="btn bg-mint !px-5 !py-2.5 text-ink hover:bg-white" pendingText="…">Subscribe</SubmitButton>
      </div>
      {err ? <p className="text-sm text-[#ff8a75]">{err}</p> : state.status !== "error" || !state.fieldErrors ? <FormAlert state={state} /> : null}
    </form>
  );
}
