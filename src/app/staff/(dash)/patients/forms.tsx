"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff, Plus, Save } from "lucide-react";
import type { FormState } from "@/lib/validation";
import { Field, FormAlert, SubmitButton } from "@/components/FormBits";
import { addLabResult, addNote, addPrescription, createPatient, setPortalPassword, updateMedicalInfo } from "@/app/actions/records";

type Action = (prev: FormState, form: FormData) => Promise<FormState>;
const idle: FormState = { status: "idle" };

/** Runs a server action and remounts the form after a success so the inputs clear. */
function useRecordForm(action: Action) {
  const [state, run] = useActionState<FormState, FormData>(action, idle);
  const [round, setRound] = useState(0);
  const wrapped = async (form: FormData) => {
    run(form);
    setRound((r) => r + 1);
  };
  return { state, action: wrapped, key: state.status === "success" ? `ok-${round}` : "form" };
}

const bloodTypes = ["A Rh+", "A Rh-", "B Rh+", "B Rh-", "AB Rh+", "AB Rh-", "0 Rh+", "0 Rh-"];

function BloodSelect({ state, idPrefix, defaultValue }: { state: FormState; idPrefix: string; defaultValue?: string }) {
  return (
    <Field label="Blood type" name="bloodType" as="select" state={state} idPrefix={idPrefix} defaultValue={defaultValue ?? ""}>
      <option value="">Unknown</option>
      {bloodTypes.map((b) => <option key={b} value={b}>{b}</option>)}
    </Field>
  );
}

function PasswordField({ state, name, label, idPrefix, required }: { state: FormState; name: string; label: string; idPrefix: string; required?: boolean }) {
  const [show, setShow] = useState(false);
  const err = state.status === "error" ? state.fieldErrors?.[name]?.[0] : undefined;
  const id = `${idPrefix}-${name}`;
  return (
    <div>
      <label htmlFor={id} className="field-label">{label} {required ? <span className="text-coral" aria-hidden="true">*</span> : <span className="font-normal text-mist">(optional)</span>}</label>
      <div className="relative">
        <input id={id} name={name} type={show ? "text" : "password"} autoComplete="new-password" maxLength={128} required={required}
          aria-invalid={err ? true : undefined} aria-describedby={`${id}-hint`} className="field pr-12" />
        <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Hide password" : "Show password"} aria-pressed={show}
          className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-mist hover:text-ink">
          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      {err ? <p className="field-error">{err}</p> : <p id={`${id}-hint`} className="mt-1.5 text-xs text-mist">At least 12 characters with upper and lower case letters and a number.</p>}
    </div>
  );
}

export function NewPatientForm() {
  const [state, action] = useActionState<FormState, FormData>(createPatient, idle);
  return (
    <form action={action} className="card space-y-6 p-6 sm:p-8">
      <FormAlert state={state} />
      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="mb-4 font-display text-lg font-bold">Identity and contact</legend>
        <Field label="First name" name="firstName" required maxLength={80} state={state} idPrefix="np" autoComplete="off" />
        <Field label="Last name" name="lastName" required maxLength={80} state={state} idPrefix="np" autoComplete="off" />
        <Field label="Date of birth" name="birthDate" type="date" required state={state} idPrefix="np" />
        <Field label="Phone" name="phone" type="tel" required maxLength={24} state={state} idPrefix="np" placeholder="+90 000 000 00 00" />
        <Field label="Email" name="email" type="email" required maxLength={254} state={state} idPrefix="np" className="sm:col-span-2" hint="Used for the patient portal login." />
      </fieldset>
      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="mb-4 font-display text-lg font-bold">Medical details</legend>
        <BloodSelect state={state} idPrefix="np" />
        <Field label="Insurance" name="insurance" maxLength={120} state={state} idPrefix="np" />
        <Field label="Allergies" name="allergies" maxLength={600} state={state} idPrefix="np" hint="Separate with commas, e.g. Penicillin, Latex" />
        <Field label="Long-term conditions" name="conditions" maxLength={600} state={state} idPrefix="np" hint="Separate with commas" />
      </fieldset>
      <fieldset>
        <legend className="mb-4 font-display text-lg font-bold">Patient portal</legend>
        <PasswordField state={state} name="portalPassword" label="Initial portal password" idPrefix="np" />
        <p className="mt-2 text-xs text-mist">Leave empty to create the file without portal access. You can add a login later.</p>
      </fieldset>
      <SubmitButton className="btn-dark" pendingText="Creating file…"><Plus className="h-4 w-4" aria-hidden="true" /> Create patient file</SubmitButton>
    </form>
  );
}

export function NoteForm({ patientId }: { patientId: string }) {
  const f = useRecordForm(addNote);
  const [kind, setKind] = useState("visit");
  return (
    <form action={f.action} key={f.key} className="space-y-4">
      <FormAlert state={f.state} />
      <input type="hidden" name="patientId" value={patientId} />
      <div className="grid gap-4 sm:grid-cols-[180px_1fr]">
        <div>
          <label htmlFor="n-kind" className="field-label">Type</label>
          <select id="n-kind" name="kind" className="field" value={kind} onChange={(e) => setKind(e.target.value)}>
            <option value="visit">Visit summary</option>
            <option value="diagnosis">Diagnosis</option>
            <option value="plan">Treatment plan</option>
            <option value="internal">Internal (staff only)</option>
          </select>
        </div>
        <Field label="Title" name="title" required maxLength={140} state={f.state} idPrefix="n" />
      </div>
      <Field label="Note" name="body" as="textarea" rows={5} required maxLength={5000} state={f.state} idPrefix="n" />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className={`flex items-center gap-2 text-sm ${kind === "internal" ? "text-mist" : ""}`}>
          <input type="checkbox" name="shared" disabled={kind === "internal"} className="h-4 w-4 accent-[var(--color-brand)]" />
          Share with the patient in their portal
        </label>
        <SubmitButton className="btn-dark !py-2.5" pendingText="Saving…"><Save className="h-4 w-4" aria-hidden="true" /> Save note</SubmitButton>
      </div>
    </form>
  );
}

export function PrescriptionForm({ patientId }: { patientId: string }) {
  const f = useRecordForm(addPrescription);
  const inThreeMonths = new Date(Date.now() + 90 * 864e5).toISOString().slice(0, 10);
  return (
    <form action={f.action} key={f.key} className="space-y-4">
      <FormAlert state={f.state} />
      <input type="hidden" name="patientId" value={patientId} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Medicine" name="name" required maxLength={120} state={f.state} idPrefix="rx" placeholder="e.g. Amlodipine 5 mg" />
        <Field label="Dose" name="dose" required maxLength={120} state={f.state} idPrefix="rx" placeholder="1 tablet, once daily" />
        <Field label="Refills" name="refills" type="number" min={0} max={12} required state={f.state} idPrefix="rx" defaultValue="0" />
        <Field label="Valid until" name="validUntil" type="date" required state={f.state} idPrefix="rx" defaultValue={inThreeMonths} />
      </div>
      <Field label="Instructions" name="instructions" maxLength={400} state={f.state} idPrefix="rx" placeholder="Take with food. Avoid grapefruit." />
      <SubmitButton className="btn-dark !py-2.5" pendingText="Saving…"><Plus className="h-4 w-4" aria-hidden="true" /> Add medicine</SubmitButton>
    </form>
  );
}

export function LabForm({ patientId }: { patientId: string }) {
  const f = useRecordForm(addLabResult);
  return (
    <form action={f.action} key={f.key} className="space-y-4">
      <FormAlert state={f.state} />
      <input type="hidden" name="patientId" value={patientId} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Field label="Test" name="name" required maxLength={120} state={f.state} idPrefix="lab" placeholder="e.g. HbA1c" />
        <Field label="Value" name="value" required maxLength={60} state={f.state} idPrefix="lab" placeholder="5.4 %" />
        <Field label="Reference range" name="refRange" required maxLength={60} state={f.state} idPrefix="lab" placeholder="4.0 – 5.6 %" />
        <Field label="Flag" name="status" as="select" state={f.state} idPrefix="lab" defaultValue="normal">
          <option value="normal">Normal</option><option value="low">Low</option><option value="high">High</option>
        </Field>
        <Field label="Sample date" name="takenOn" type="date" required state={f.state} idPrefix="lab" defaultValue={new Date().toISOString().slice(0, 10)} />
        <Field label="Doctor's note" name="note" maxLength={400} state={f.state} idPrefix="lab" />
      </div>
      <SubmitButton className="btn-dark !py-2.5" pendingText="Saving…"><Plus className="h-4 w-4" aria-hidden="true" /> Add result</SubmitButton>
    </form>
  );
}

export function MedicalForm({ patientId, p }: { patientId: string; p: { phone: string | null; blood_type: string | null; allergies: string[]; conditions: string[]; insurance: string | null } }) {
  const [state, action] = useActionState<FormState, FormData>(updateMedicalInfo, idle);
  return (
    <form action={action} className="space-y-4">
      <FormAlert state={state} />
      <input type="hidden" name="patientId" value={patientId} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Phone" name="phone" type="tel" required maxLength={24} state={state} idPrefix="md" defaultValue={p.phone ?? ""} />
        <BloodSelect state={state} idPrefix="md" defaultValue={p.blood_type ?? ""} />
        <Field label="Allergies" name="allergies" maxLength={600} state={state} idPrefix="md" defaultValue={p.allergies.join(", ")} hint="Separate with commas" />
        <Field label="Long-term conditions" name="conditions" maxLength={600} state={state} idPrefix="md" defaultValue={p.conditions.join(", ")} hint="Separate with commas" />
        <Field label="Insurance" name="insurance" maxLength={120} state={state} idPrefix="md" defaultValue={p.insurance ?? ""} className="sm:col-span-2" />
      </div>
      <SubmitButton className="btn-dark !py-2.5" pendingText="Saving…"><Save className="h-4 w-4" aria-hidden="true" /> Save details</SubmitButton>
    </form>
  );
}

export function PortalAccessForm({ patientId, hasPortal }: { patientId: string; hasPortal: boolean }) {
  const f = useRecordForm(setPortalPassword);
  return (
    <form action={f.action} key={f.key} className="space-y-4">
      <FormAlert state={f.state} />
      <input type="hidden" name="patientId" value={patientId} />
      <PasswordField state={f.state} name="portalPassword" label={hasPortal ? "New portal password" : "Portal password"} idPrefix="pp" required />
      <SubmitButton className="btn-ghost !py-2.5" pendingText="Saving…">{hasPortal ? "Reset portal password" : "Give portal access"}</SubmitButton>
    </form>
  );
}
