import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, Download, FileDown, FileText, FlaskConical, LogOut, NotebookPen, Pill, Receipt, Video } from "lucide-react";
import { verifySession } from "@/lib/session";
import { getPortalData, portalExtras } from "@/lib/patients";
import { getPatientFile } from "@/lib/records";
import { formatDate, formatTRY, getDoctor, getService } from "@/lib/data";
import { logout } from "@/app/actions/auth";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "My portal", robots: { index: false, follow: false } };

export default async function PortalPage() {
  // Authoritative check: redirects if the session is missing, expired or tampered with.
  const session = await verifySession();
  const [data, file] = await Promise.all([getPortalData(session.sub), getPatientFile(session.sub, { patientView: true })]);
  const p = data.profile;
  if (!p) redirect("/portal/login");
  const d = {
    upcoming: data.upcoming.map((a) => {
      const at = new Date(a.starts_at);
      return {
        id: a.id,
        date: at.toISOString(),
        time: at.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" }),
        service: getService(a.service_slug)?.name ?? a.service_slug,
        doctor: (a.doctor_slug && getDoctor(a.doctor_slug)?.name) || "First available doctor",
        type: a.visit_type === "video" ? "Video" : "In person",
        room: a.visit_type === "video" ? "Telehealth" : `Ref ${a.reference}`,
      };
    }),
    past: data.past.map((v) => ({
      id: v.id,
      date: v.starts_at,
      service: getService(v.service_slug)?.name ?? v.service_slug,
      doctor: (v.doctor_slug && getDoctor(v.doctor_slug)?.name) || "Aster doctor",
      status: "completed",
    })),
    results: data.results.map((r) => ({ id: r.id, name: r.name, value: r.value, range: r.ref_range, status: r.status, note: r.note ?? "" })),
    prescriptions: file.prescriptions.filter((r) => r.status === "active" && r.valid_until >= new Date().toISOString().slice(0, 10)),
    pastPrescriptions: file.prescriptions.filter((r) => r.status !== "active" || r.valid_until < new Date().toISOString().slice(0, 10)),
    notes: file.notes,
    documents: file.documents,
    invoices: portalExtras.invoices,
  };

  return (
    <div className="container-x py-10">
      <div className="flex flex-col justify-between gap-6 border-b border-ink/8 pb-8 md:flex-row md:items-end">
        <div>
          <p className="text-sm text-mist">Patient portal · MRN {p.mrn}</p>
          <h1 className="mt-1 text-4xl font-extrabold">Good to see you, {session.name}.</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href="/api/portal/export" className="btn-ghost"><FileDown className="h-4 w-4" aria-hidden="true" /> Download my record</a>
          <Link href="/book" className="btn-primary"><CalendarDays className="h-4 w-4" aria-hidden="true" /> New appointment</Link>
          <form action={logout}><button type="submit" className="btn-ghost"><LogOut className="h-4 w-4" aria-hidden="true" /> Sign out</button></form>
        </div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: CalendarDays, k: "Upcoming visits", v: d.upcoming.length },
          { icon: FileText, k: "Result documents", v: d.documents.length },
          { icon: Pill, k: "Active medicines", v: d.prescriptions.length },
          { icon: NotebookPen, k: "Notes from your doctor", v: d.notes.length },
        ].map(({ icon: I, k, v }) => (
          <div key={k} className="card flex items-center gap-4 p-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft text-brand"><I className="h-5 w-5" aria-hidden="true" /></span>
            <div><p className="text-xs text-mist">{k}</p><p className="font-display text-xl font-bold">{v}</p></div>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="card p-6" aria-labelledby="up">
            <h2 id="up" className="text-xl font-bold">Upcoming appointments</h2>
            <ul className="mt-5 space-y-3">
              {d.upcoming.length === 0 && <li className="rounded-2xl bg-sand p-4 text-sm text-ink-soft">No upcoming appointments. <Link href="/book" className="font-semibold text-brand">Book one now</Link>.</li>}
              {d.upcoming.map((a) => (
                <li key={a.id} className="flex flex-col gap-4 rounded-2xl bg-sand p-4 sm:flex-row sm:items-center">
                  <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl bg-ink text-white">
                    <span className="text-[10px] uppercase tracking-widest text-mint">{new Date(a.date).toLocaleDateString("en-GB", { month: "short", timeZone: "Europe/Istanbul" })}</span>
                    <span className="font-display text-2xl font-bold">{new Date(a.date).toLocaleDateString("en-GB", { day: "numeric", timeZone: "Europe/Istanbul" })}</span>
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold">{a.service} · {a.time}</p>
                    <p className="text-sm text-ink-soft">{a.doctor} · {a.room}</p>
                  </div>
                  <div className="flex gap-2">
                    {a.type === "Video" ? <span className="btn-primary !px-4 !py-2 text-xs"><Video className="h-3.5 w-3.5" aria-hidden="true" /> Join on the day</span> : null}
                    <Link href="/book" className="btn-ghost !px-4 !py-2 text-xs">Reschedule</Link>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="card p-6" aria-labelledby="res">
            <h2 id="res" className="text-xl font-bold">Test results</h2>
            <ul className="mt-5 divide-y divide-ink/8">
              {d.documents.map((doc) => (
                <li key={doc.id} className="flex items-center gap-4 py-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-coral-soft text-xs font-bold text-[#a63a28]">PDF</span>
                  <div className="min-w-0 flex-1"><p className="truncate font-semibold">{doc.title}</p><p className="text-xs text-mist">Uploaded by {doc.uploader} · {formatDate(String(doc.created_at))}</p></div>
                  <a href={`/api/files/${doc.id}`} className="btn-ghost !px-4 !py-2 text-xs"><Download className="h-3.5 w-3.5" aria-hidden="true" /> Download</a>
                </li>
              ))}
              {!d.documents.length && <li className="py-2 text-sm text-mist">No result documents yet. Your doctor will upload them here.</li>}
            </ul>
            <h3 className="mt-6 font-semibold"><FlaskConical className="mr-1.5 inline h-4 w-4 text-brand" aria-hidden="true" />Lab values</h3>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead className="text-xs uppercase tracking-wider text-mist">
                  <tr><th className="pb-3 font-medium">Test</th><th className="pb-3 font-medium">Result</th><th className="pb-3 font-medium">Range</th><th className="pb-3 font-medium">Doctor&apos;s note</th></tr>
                </thead>
                <tbody className="divide-y divide-ink/8">
                  {d.results.map((r) => (
                    <tr key={r.id}>
                      <td className="py-3 font-medium">{r.name}</td>
                      <td className="py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${r.status === "normal" ? "bg-brand-soft text-brand-deep" : "bg-coral-soft text-[#a63a28]"}`}>{r.value}</span></td>
                      <td className="py-3 text-mist">{r.range}</td>
                      <td className="py-3 text-ink-soft">{r.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="card p-6" aria-labelledby="hist">
            <h2 id="hist" className="text-xl font-bold">Visit history</h2>
            <ul className="mt-5 space-y-4">
              {d.past.map((v) => (
                <li key={v.id} className="flex gap-4">
                  <FileText className="mt-1 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
                  <div><p className="font-semibold">{v.service} <span className="font-normal text-mist">· {formatDate(v.date)} · {v.doctor}</span></p></div>
                </li>
              ))}
            </ul>
          </section>

          <section className="card p-6" aria-labelledby="notes">
            <h2 id="notes" className="flex items-center gap-2 text-xl font-bold"><NotebookPen className="h-5 w-5 text-brand" aria-hidden="true" /> Notes from your doctor</h2>
            <ol className="mt-5 space-y-4">
              {d.notes.map((n) => (
                <li key={n.id} className="border-l-2 border-brand pl-4">
                  <p className="font-semibold">{n.title}</p>
                  <p className="mt-1 whitespace-pre-line text-sm text-ink-soft">{n.body}</p>
                  <p className="mt-2 text-xs text-mist">{n.author} · {formatDate(String(n.created_at))}</p>
                </li>
              ))}
              {!d.notes.length && <li className="text-sm text-mist">Your doctor hasn&apos;t shared any notes yet.</li>}
            </ol>
          </section>
        </div>

        <div className="space-y-6">
          <section className="card p-6" aria-labelledby="prof">
            <h2 id="prof" className="text-xl font-bold">My details</h2>
            <dl className="mt-4 space-y-2.5 text-sm">
              {[["Name", `${p.first_name} ${p.last_name}`], ["Date of birth", formatDate(p.birth_date)], ["Blood type", p.blood_type ?? "—"], ["Allergies", p.allergies.join(", ") || "None recorded"], ["Conditions", file.profile?.conditions.join(", ") || "None recorded"], ["Family doctor", p.primary_doctor ?? "—"], ["Insurance", p.insurance ?? "Self-pay"]].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4"><dt className="text-mist">{k}</dt><dd className="text-right font-medium">{v}</dd></div>
              ))}
            </dl>
          </section>

          <section className="card p-6" aria-labelledby="rx">
            <h2 id="rx" className="text-xl font-bold">My medicines</h2>
            <ul className="mt-4 space-y-3">
              {d.prescriptions.map((r) => (
                <li key={r.id} className="rounded-xl bg-sand p-4 text-sm">
                  <p className="font-semibold">{r.name}</p>
                  <p className="text-ink-soft">{r.dose}</p>
                  {r.instructions ? <p className="text-ink-soft">{r.instructions}</p> : null}
                  <p className="mt-1 text-xs text-mist">{r.refills} refills · valid until {formatDate(r.valid_until)} · {r.prescriber}</p>
                </li>
              ))}
              {!d.prescriptions.length && <li className="text-sm text-mist">No active medicines.</li>}
            </ul>
            {d.pastPrescriptions.length > 0 && (
              <details className="mt-4 text-sm">
                <summary className="cursor-pointer font-semibold text-ink-soft">Past medicines ({d.pastPrescriptions.length})</summary>
                <ul className="mt-2 space-y-1 text-ink-soft">{d.pastPrescriptions.map((r) => <li key={r.id}>{r.name} · {r.dose}</li>)}</ul>
              </details>
            )}
          </section>


          <section className="card p-6" aria-labelledby="bill">
            <h2 id="bill" className="flex items-center gap-2 text-xl font-bold"><Receipt className="h-5 w-5 text-brand" aria-hidden="true" /> Billing <span className="text-xs font-normal text-mist">(sample)</span></h2>
            <ul className="mt-4 space-y-3 text-sm">
              {d.invoices.map((i) => (
                <li key={i.id} className="flex items-center justify-between gap-3">
                  <div><p className="font-semibold">{i.id}</p><p className="text-xs text-mist">{formatDate(i.date)} · {i.status}</p></div>
                  <span className="inline-flex items-center gap-2 font-semibold">{formatTRY(i.amount)} <Download className="h-4 w-4 text-mist" aria-label="Download" /></span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
      <p className="mt-10 text-center text-xs text-mist">For your security you&apos;ll be signed out automatically after 30 minutes of inactivity. Demo data only, stored in a Neon Postgres database.</p>
    </div>
  );
}
