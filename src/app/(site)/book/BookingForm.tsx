"use client";

import Link from "next/link";
import { useActionState, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, CalendarCheck, Check, MapPin, Video } from "lucide-react";
import { bookAppointment } from "@/app/actions/forms";
import type { FormState } from "@/lib/validation";
import type { IconName } from "@/lib/data";
import { ServiceIcon } from "@/components/Icon";
import { BotTraps, Field, FormAlert, SubmitButton } from "@/components/FormBits";

type Svc = { slug: string; name: string; icon: IconName; duration: string };
type Doc = { slug: string; name: string; serviceSlug: string; availability: string[]; initials: string };

const steps = ["Service", "Date & time", "Your details", "Review"];
const dayKeys = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function toISO(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Deterministic pseudo-availability so the demo calendar looks realistic. */
function isTaken(date: string, time: string, doctor: string) {
  let h = 0;
  for (const c of date + time + doctor) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h % 3 === 0;
}

export function BookingForm({ services, doctors, slots, initialService, initialDoctor }: {
  services: Svc[]; doctors: Doc[]; slots: string[]; initialService: string; initialDoctor: string;
}) {
  const [state, action] = useActionState<FormState, FormData>(bookAppointment, { status: "idle" });
  const [step, setStep] = useState(initialService ? 1 : 0);
  const [service, setService] = useState(initialService);
  const [doctor, setDoctor] = useState(initialDoctor);
  const [visitType, setVisitType] = useState<"in-person" | "video">("in-person");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [stepError, setStepError] = useState("");
  const detailsRef = useRef<HTMLDivElement>(null);

  const days = useMemo(() => {
    const out: { iso: string; label: string; dow: string; day: number }[] = [];
    const d = new Date();
    while (out.length < 14) {
      if (d.getDay() !== 0) {
        out.push({ iso: toISO(d), label: d.toLocaleDateString("en-GB", { month: "short" }), dow: dayKeys[d.getDay()], day: d.getDate() });
      }
      d.setDate(d.getDate() + 1);
    }
    return out;
  }, []);

  const svcDoctors = doctors.filter((d) => d.serviceSlug === service);
  const chosenSvc = services.find((s) => s.slug === service);
  const chosenDoc = doctors.find((d) => d.slug === doctor);
  const chosenDay = days.find((d) => d.iso === date);
  const doctorWorks = (dow: string) => !chosenDoc || chosenDoc.availability.includes(dow);

  function next() {
    setStepError("");
    if (step === 0 && !service) return setStepError("Please choose a service to continue.");
    if (step === 1 && (!date || !time)) return setStepError("Please choose a date and time.");
    if (step === 2) {
      const inputs = detailsRef.current?.querySelectorAll<HTMLInputElement>("input[required], select[required]");
      for (const el of inputs ?? []) {
        if (!el.checkValidity()) {
          el.reportValidity();
          return;
        }
      }
    }
    setStep((s) => Math.min(s + 1, steps.length - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (state.status === "success") {
    return (
      <div className="card overflow-hidden" role="status">
        <div className="bg-ink p-8 text-white sm:p-10">
          <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-mint text-ink"><Check className="h-7 w-7" aria-hidden="true" /></span>
          <h2 className="mt-6 text-3xl font-extrabold">You&apos;re booked in.</h2>
          <p className="mt-2 text-white/65">We&apos;ve sent a confirmation to your email and phone. Please arrive 10 minutes early for in-person visits.</p>
          <p className="mt-6 inline-block rounded-xl bg-white/10 px-4 py-2 font-display text-lg font-bold tracking-wide text-mint">{state.reference}</p>
        </div>
        <dl className="divide-y divide-ink/8 p-8 sm:p-10">
          {Object.entries(state.details ?? {}).map(([k, v]) => (
            <div key={k} className="flex justify-between gap-6 py-3 text-sm"><dt className="text-mist">{k}</dt><dd className="text-right font-semibold">{v}</dd></div>
          ))}
        </dl>
        <div className="flex flex-wrap gap-3 border-t border-ink/8 p-8 sm:px-10">
          <Link href="/portal" className="btn-primary">Manage in patient portal</Link>
          <Link href="/patients" className="btn-ghost">Prepare for your visit</Link>
        </div>
      </div>
    );
  }

  return (
    <form action={action} className="card relative overflow-hidden" noValidate>
      <BotTraps />
      <input type="hidden" name="service" value={service} />
      <input type="hidden" name="doctor" value={doctor} />
      <input type="hidden" name="visitType" value={visitType} />
      <input type="hidden" name="date" value={date} />
      <input type="hidden" name="time" value={time} />

      {/* Stepper */}
      <ol className="grid grid-cols-4 border-b border-ink/8">
        {steps.map((s, i) => (
          <li key={s} aria-current={i === step ? "step" : undefined} className={`relative px-3 py-4 text-center text-xs font-semibold sm:text-sm ${i <= step ? "text-ink" : "text-mist"}`}>
            <span className={`mx-auto mb-1 flex h-7 w-7 items-center justify-center rounded-full text-xs ${i < step ? "bg-brand text-white" : i === step ? "bg-ink text-mint" : "bg-sand text-mist"}`}>
              {i < step ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : i + 1}
            </span>
            <span className="hidden sm:inline">{s}</span>
            <span className={`absolute inset-x-0 bottom-0 h-0.5 ${i <= step ? "bg-brand" : "bg-transparent"}`} />
          </li>
        ))}
      </ol>

      <div className="p-6 sm:p-10">
        <FormAlert state={state} />

        {/* STEP 1 */}
        <fieldset hidden={step !== 0} className="space-y-8">
          <legend className="font-display text-2xl font-bold">What do you need help with?</legend>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s) => (
              <button
                type="button" key={s.slug} aria-pressed={service === s.slug}
                onClick={() => { setService(s.slug); setDoctor(""); setStepError(""); }}
                className="flex items-center gap-3 rounded-2xl border border-ink/10 p-4 text-left transition hover:border-brand aria-pressed:border-brand aria-pressed:bg-brand-soft aria-pressed:ring-2 aria-pressed:ring-brand/20"
              >
                <ServiceIcon name={s.icon} className="h-6 w-6 shrink-0 text-brand" />
                <span><span className="block text-sm font-semibold">{s.name}</span><span className="text-xs text-mist">{s.duration}</span></span>
              </button>
            ))}
          </div>
          {service && (
            <div className="space-y-6 border-t border-ink/8 pt-8">
              <div>
                <p className="field-label">Visit type</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  {([["in-person", "In person", "Çankaya clinic", MapPin], ["video", "Video consult", "From anywhere", Video]] as const).map(([v, t, sub, I]) => (
                    <button type="button" key={v} aria-pressed={visitType === v} onClick={() => setVisitType(v)} className="flex items-center gap-3 rounded-2xl border border-ink/10 p-4 text-left aria-pressed:border-brand aria-pressed:bg-brand-soft">
                      <I className="h-5 w-5 text-brand" aria-hidden="true" /><span><span className="block text-sm font-semibold">{t}</span><span className="text-xs text-mist">{sub}</span></span>
                    </button>
                  ))}
                </div>
              </div>
              {svcDoctors.length > 0 && (
                <div>
                  <p className="field-label">Preferred doctor <span className="font-normal text-mist">(optional)</span></p>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" aria-pressed={doctor === ""} onClick={() => setDoctor("")} className="rounded-full border border-ink/10 px-4 py-2 text-sm aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white">First available</button>
                    {svcDoctors.map((d) => (
                      <button type="button" key={d.slug} aria-pressed={doctor === d.slug} onClick={() => { setDoctor(d.slug); setDate(""); setTime(""); }} className="rounded-full border border-ink/10 px-4 py-2 text-sm aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white">{d.name}</button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </fieldset>

        {/* STEP 2 */}
        <fieldset hidden={step !== 1} className="space-y-8">
          <legend className="font-display text-2xl font-bold">Pick a date and time</legend>
          <div>
            <p className="field-label">Date</p>
            <div className="-mx-2 flex gap-2 overflow-x-auto px-2 pb-2">
              {days.map((d) => {
                const off = !doctorWorks(d.dow);
                return (
                  <button
                    type="button" key={d.iso} disabled={off} aria-pressed={date === d.iso}
                    aria-label={`${d.dow} ${d.day} ${d.label}${off ? ", unavailable" : ""}`}
                    onClick={() => { setDate(d.iso); setTime(""); }}
                    className="flex w-16 shrink-0 flex-col items-center rounded-2xl border border-ink/10 py-3 transition hover:border-brand disabled:cursor-not-allowed disabled:opacity-35 aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white"
                  >
                    <span className="text-[11px] uppercase tracking-wider opacity-70">{d.dow}</span>
                    <span className="font-display text-xl font-bold">{d.day}</span>
                    <span className="text-[11px] opacity-70">{d.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
          {date && (
            <div>
              <p className="field-label">Time</p>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-7">
                {slots.map((t) => {
                  const taken = isTaken(date, t, doctor);
                  return (
                    <button
                      type="button" key={t} disabled={taken} aria-pressed={time === t}
                      onClick={() => setTime(t)}
                      className="rounded-xl border border-ink/10 py-2.5 text-sm font-medium transition hover:border-brand disabled:cursor-not-allowed disabled:bg-sand disabled:text-mist/60 disabled:line-through aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-white"
                    >
                      {t}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </fieldset>

        {/* STEP 3 */}
        <fieldset hidden={step !== 2} className="space-y-6">
          <legend className="font-display text-2xl font-bold">Tell us about you</legend>
          <div ref={detailsRef} className="grid gap-5 sm:grid-cols-2">
            <Field state={state} name="firstName" label="First name" required autoComplete="given-name" maxLength={80} />
            <Field state={state} name="lastName" label="Last name" required autoComplete="family-name" maxLength={80} />
            <Field state={state} name="email" label="Email" type="email" required autoComplete="email" maxLength={254} />
            <Field state={state} name="phone" label="Mobile phone" type="tel" required autoComplete="tel" placeholder="+90 5xx xxx xx xx" maxLength={24} />
            <Field state={state} name="birthDate" label="Date of birth" type="date" required autoComplete="bday" />
            <Field state={state} name="newPatient" label="Have you visited Aster before?" as="select" required>
              <option value="yes">No, I&apos;m a new patient</option>
              <option value="no">Yes, I&apos;m a returning patient</option>
            </Field>
            <Field state={state} name="reason" label="Reason for visit" as="textarea" rows={3} maxLength={600} hint="A few words help your doctor prepare. Don't include anything you'd rather say in person." className="sm:col-span-2" />
          </div>
        </fieldset>

        {/* STEP 4 */}
        <div hidden={step !== 3} className="space-y-6">
          <h2 className="font-display text-2xl font-bold">Review and confirm</h2>
          <dl className="divide-y divide-ink/8 rounded-2xl bg-sand px-5">
            {[
              ["Service", chosenSvc?.name ?? "—", 0],
              ["Doctor", chosenDoc?.name ?? "First available", 0],
              ["Visit", visitType === "video" ? "Video consultation" : "In person, Çankaya", 0],
              ["When", chosenDay ? `${chosenDay.dow} ${chosenDay.day} ${chosenDay.label}, ${time}` : "—", 1],
            ].map(([k, v, s]) => (
              <div key={k as string} className="flex items-center justify-between gap-4 py-3.5 text-sm">
                <dt className="text-mist">{k}</dt>
                <dd className="flex items-center gap-3 text-right font-semibold">{v}<button type="button" onClick={() => setStep(s as number)} className="text-xs font-semibold text-brand underline-offset-2 hover:underline">Edit</button></dd>
              </div>
            ))}
          </dl>
          <label className="flex items-start gap-3 text-sm text-ink-soft">
            <input type="checkbox" name="consent" required className="mt-1 h-4 w-4 accent-[#0e8f80]" />
            <span>I agree to Aster processing my details to manage this appointment, as described in the <Link href="/privacy" className="font-semibold text-brand underline">privacy notice</Link>.</span>
          </label>
        </div>

        {stepError && <p role="alert" className="mt-6 text-sm text-coral">{stepError}</p>}

        <div className="mt-10 flex items-center justify-between gap-3 border-t border-ink/8 pt-6">
          {step > 0 ? (
            <button type="button" onClick={() => setStep((s) => s - 1)} className="btn-ghost"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back</button>
          ) : <span />}
          {step < steps.length - 1 ? (
            <button type="button" onClick={next} className="btn-dark">Continue <ArrowRight className="h-4 w-4" aria-hidden="true" /></button>
          ) : (
            <SubmitButton pendingText="Booking…"><CalendarCheck className="h-4 w-4" aria-hidden="true" /> Confirm booking</SubmitButton>
          )}
        </div>
      </div>
    </form>
  );
}
