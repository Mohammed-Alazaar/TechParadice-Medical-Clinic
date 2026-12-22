import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { verifyStaff } from "@/lib/session";
import { canAccessPatient, getPatientFile } from "@/lib/records";
import { audit, clientIp } from "@/lib/security";
import { formatDate, getDoctor, getService } from "@/lib/data";
import { Logo } from "@/components/Logo";
import { ageFrom, fmtDateTime } from "../../../ui";
import { PrintButton } from "./PrintButton";

export const metadata: Metadata = { title: "Patient report" };

export default async function ReportPage({ params, searchParams }: PageProps<"/staff/patients/[id]/report">) {
  const s = await verifyStaff();
  const { id } = await params;
  const sp = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id) || !(await canAccessPatient(s, id))) notFound();
  const f = await getPatientFile(id);
  const p = f.profile;
  if (!p) notFound();
  await audit("record_report_generated", await clientIp(), id, s.sub);

  // Report options: include internal notes only when asked.
  const withInternal = sp.internal === "1";
  const notes = f.notes.filter((n) => withInternal || n.kind !== "internal");
  const today = new Date().toISOString().slice(0, 10);
  const activeRx = f.prescriptions.filter((r) => r.status === "active" && r.valid_until >= today);
  const th = "border-b border-ink/15 py-2 pr-3 text-left text-[11px] font-semibold uppercase tracking-wider text-mist";
  const td = "border-b border-ink/8 py-2 pr-3 align-top";

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href={`/staff/patients/${id}`} className="inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-ink"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to file</Link>
        <div className="flex flex-wrap items-center gap-3">
          <Link href={withInternal ? "?" : "?internal=1"} className="text-sm font-semibold text-brand underline">{withInternal ? "Hide internal notes" : "Include internal notes"}</Link>
          <PrintButton />
        </div>
      </div>

      <article className="mx-auto max-w-4xl rounded-3xl bg-white p-8 text-sm shadow-sm sm:p-12 print:max-w-none print:rounded-none print:p-0 print:shadow-none">
        <header className="flex items-start justify-between gap-6 border-b-2 border-ink pb-6">
          <div>
            <Logo />
            <p className="mt-2 text-xs text-mist">Aster Medical Clinic · Çankaya, Ankara · Demo data only</p>
          </div>
          <div className="text-right">
            <p className="font-display text-xl font-extrabold">Patient summary report</p>
            <p className="text-xs text-mist">Generated {fmtDateTime(new Date().toISOString())} by {s.name}</p>
            <p className="mt-1 text-[11px] font-semibold uppercase tracking-widest text-coral">Confidential medical record</p>
          </div>
        </header>

        <section className="mt-6 grid gap-x-8 gap-y-2 sm:grid-cols-2">
          {[
            ["Patient", `${p.first_name} ${p.last_name}`], ["MRN", p.mrn],
            ["Date of birth", `${formatDate(p.birth_date)} (${ageFrom(p.birth_date)} yrs)`], ["Blood type", p.blood_type ?? "Unknown"],
            ["Allergies", p.allergies.join(", ") || "None recorded"], ["Conditions", p.conditions.join(", ") || "None recorded"],
            ["Insurance", p.insurance ?? "Self-pay"], ["Care team", f.team.map((t) => t.name).join(", ") || "—"],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 border-b border-ink/8 py-1.5"><span className="text-mist">{k}</span><span className={`text-right font-medium ${k === "Allergies" && p.allergies.length ? "text-coral" : ""}`}>{v}</span></div>
          ))}
        </section>

        <h2 className="mt-8 font-display text-lg font-bold">Current medicines</h2>
        {activeRx.length ? (
          <table className="mt-2 w-full"><thead><tr><th className={th}>Medicine</th><th className={th}>Dose</th><th className={th}>Instructions</th><th className={th}>Until</th><th className={th}>Prescriber</th></tr></thead>
            <tbody>{activeRx.map((r) => <tr key={r.id}><td className={`${td} font-medium`}>{r.name}</td><td className={td}>{r.dose}</td><td className={td}>{r.instructions ?? "—"}</td><td className={td}>{formatDate(r.valid_until)}</td><td className={td}>{r.prescriber}</td></tr>)}</tbody>
          </table>
        ) : <p className="mt-2 text-mist">No active medicines.</p>}

        <h2 className="mt-8 font-display text-lg font-bold">Lab results</h2>
        {f.labs.length ? (
          <table className="mt-2 w-full"><thead><tr><th className={th}>Date</th><th className={th}>Test</th><th className={th}>Result</th><th className={th}>Range</th><th className={th}>Flag</th></tr></thead>
            <tbody>{f.labs.map((l) => <tr key={l.id}><td className={td}>{formatDate(l.taken_on)}</td><td className={`${td} font-medium`}>{l.name}</td><td className={td}>{l.value}</td><td className={td}>{l.ref_range}</td><td className={`${td} capitalize ${l.status !== "normal" ? "font-semibold text-coral" : ""}`}>{l.status}</td></tr>)}</tbody>
          </table>
        ) : <p className="mt-2 text-mist">No lab values recorded.</p>}

        <h2 className="mt-8 font-display text-lg font-bold">Clinical notes</h2>
        <div className="mt-2 space-y-4">
          {notes.map((n) => (
            <div key={n.id} className="break-inside-avoid border-l-2 border-brand pl-4">
              <p className="font-semibold">{n.title} <span className="font-normal text-mist">· {n.kind === "internal" ? "Internal" : n.kind} · {n.author} · {fmtDateTime(n.created_at)}</span></p>
              <p className="mt-1 whitespace-pre-line text-ink-soft">{n.body}</p>
            </div>
          ))}
          {!notes.length && <p className="text-mist">No notes.</p>}
        </div>

        <h2 className="mt-8 font-display text-lg font-bold">Visit history</h2>
        {f.visits.length ? (
          <table className="mt-2 w-full"><thead><tr><th className={th}>Date</th><th className={th}>Service</th><th className={th}>Doctor</th><th className={th}>Status</th></tr></thead>
            <tbody>{f.visits.map((v) => <tr key={v.id}><td className={td}>{fmtDateTime(v.starts_at)}</td><td className={td}>{getService(v.service_slug)?.name ?? v.service_slug}</td><td className={td}>{(v.doctor_slug && getDoctor(v.doctor_slug)?.name) || "First available"}</td><td className={`${td} capitalize`}>{v.status}</td></tr>)}</tbody>
          </table>
        ) : <p className="mt-2 text-mist">No visits.</p>}

        <h2 className="mt-8 font-display text-lg font-bold">Documents on file</h2>
        <ul className="mt-2 list-disc pl-5 text-ink-soft">
          {f.documents.map((d) => <li key={d.id}>{d.title} <span className="text-mist">({d.category}, {formatDate(d.created_at.toString())})</span></li>)}
          {!f.documents.length && <li className="list-none text-mist">None.</li>}
        </ul>

        <footer className="mt-10 border-t border-ink/15 pt-4 text-[11px] text-mist">
          This report contains personal health information. Share it only with the patient or clinicians involved in their care. Fictional demo data.
        </footer>
      </article>
    </>
  );
}
