"use client";

import { useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import { CircleAlert, CircleCheck, LoaderCircle } from "lucide-react";
import type { FormState } from "@/lib/validation";

/** Hidden honeypot + render timestamp. Real users never see or fill these. */
export function BotTraps() {
  const [ts, setTs] = useState("");
  useEffect(() => setTs(String(Date.now())), []);
  return (
    <>
      <input type="hidden" name="_ts" value={ts} readOnly />
      <div aria-hidden="true" className="absolute -left-[10000px] h-px w-px overflow-hidden">
        <label>
          Leave this field empty
          <input type="text" name="company_website" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>
    </>
  );
}

export function SubmitButton({ children, className = "btn-primary", pendingText = "Sending…" }: { children: React.ReactNode; className?: string; pendingText?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={pending} aria-disabled={pending}>
      {pending ? (
        <>
          <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> {pendingText}
        </>
      ) : (
        children
      )}
    </button>
  );
}

export function FormAlert({ state }: { state: FormState }) {
  if (state.status === "idle") return null;
  const ok = state.status === "success";
  return (
    <div
      role={ok ? "status" : "alert"}
      className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${ok ? "border-brand/30 bg-brand-soft text-brand-deep" : "border-coral/30 bg-coral-soft text-[#a63a28]"}`}
    >
      {ok ? <CircleCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> : <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />}
      <p>
        {state.message}
        {ok && state.reference ? <span className="block font-semibold">Reference: {state.reference}</span> : null}
      </p>
    </div>
  );
}

export function fieldError(state: FormState, name: string) {
  return state.status === "error" ? state.fieldErrors?.[name]?.[0] : undefined;
}
export function fieldValue(state: FormState, name: string) {
  return state.status === "error" ? state.values?.[name] : undefined;
}

export function Field({
  label, name, state, type = "text", required, autoComplete, placeholder, hint, as, rows, maxLength, children, className = "",
  idPrefix = "f", defaultValue, min, max,
}: {
  label: string; name: string; state: FormState; type?: string; required?: boolean; autoComplete?: string; placeholder?: string;
  hint?: string; as?: "textarea" | "select"; rows?: number; maxLength?: number; children?: React.ReactNode; className?: string;
  idPrefix?: string; defaultValue?: string; min?: string | number; max?: string | number;
}) {
  const err = fieldError(state, name);
  const val = fieldValue(state, name) ?? defaultValue;
  const id = `${idPrefix}-${name}`;
  const describedBy = [hint ? `${id}-hint` : "", err ? `${id}-err` : ""].filter(Boolean).join(" ") || undefined;
  const common = {
    id, name, required, "aria-invalid": err ? true : undefined, "aria-describedby": describedBy, className: "field",
  } as const;
  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">
        {label} {required ? <span className="text-coral" aria-hidden="true">*</span> : <span className="font-normal text-mist">(optional)</span>}
      </label>
      {as === "textarea" ? (
        <textarea {...common} rows={rows ?? 4} maxLength={maxLength} placeholder={placeholder} defaultValue={val} key={val} />
      ) : as === "select" ? (
        <select {...common} defaultValue={val ?? ""} key={val}>{children}</select>
      ) : (
        <input {...common} type={type} min={min} max={max} autoComplete={autoComplete} placeholder={placeholder} maxLength={maxLength} defaultValue={val} key={val} />
      )}
      {hint && !err ? <p id={`${id}-hint`} className="mt-1.5 text-xs text-mist">{hint}</p> : null}
      {err ? <p id={`${id}-err`} className="field-error">{err}</p> : null}
    </div>
  );
}
