import type { Metadata } from "next";
import Link from "next/link";
import { Bell, CalendarDays, Download, FileText, FlaskConical, LogOut, MessageSquare, Pill, Receipt, Video } from "lucide-react";
import { verifySession } from "@/lib/session";
import { getPortalData, portalExtras } from "@/lib/patients";
import { formatDate, formatTRY, getDoctor, getService } from "@/lib/data";
import { logout } from "@/app/actions/auth";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "My portal", robots: { index: false, follow: false } };

export default async function PortalPage() {
  // Authoritative check: redirects if the session is missing, expired or tampered with.
  const session = await verifySession();
  const data = await getPortalData(session.sub);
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
      summary: "Visit summary available from your doctor on request.",
    })),
    results: data.results.map((r) => ({ id: r.id, name: r.name, value: r.value, range: r.ref_range, status: r.status, note: r.note ?? "" })),
    prescriptions: data.prescriptions.map((r) => ({ id: r.id, name: r.name, dose: r.dose, refills: r.refills, until: r.valid_until })),
    ...portalExtras,
  };
  const unread = d.messages.filter((m) => m.unread).length;

  return (
    <div className="container-x py-10">
      <div className="flex flex-col justify-between gap-6 border-b border-ink/8 pb-8 md:flex-row md:items-end">
        <div>
          <p className="text-sm text-mist">Patient portal · MRN {p.mrn}</p>
          <h1 className="mt-1 text-4xl font-extrabold">Good to see you, {session.name}.</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/book" className="btn-primary"><CalendarDays className="h-4 w-4" aria-hidden="true" /> New appointment</Link>
          <form action={logout}><button type="submit" className="btn-ghost"><LogOut className="h-4 w-4" aria-hidden="true" /> Sign out</button></form>
        </div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: CalendarDays, k: "Upcoming visits", v: d.upcoming.length },
          { icon: FlaskConical, k: "New results", v: d.results.filter((r) => r.status !== "normal").length + " to review" },
          { icon: Pill, k: "Active prescriptions", v: d.prescriptions.length },
          { icon: Bell, k: "Unread messages", v: unread },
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
            <h2 id="res" className="text-xl font-bold">Latest test results</h2>
            <div className="mt-5 overflow-x-auto">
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
                  <div><p className="font-semibold">{v.service} <span className="font-normal text-mist">· {formatDate(v.date)} · {v.doctor}</span></p><p className="text-sm text-ink-soft">{v.summary}</p></div>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="space-y-6">
          <section className="card p-6" aria-labelledby="prof">
            <h2 id="prof" className="text-xl font-bold">My details</h2>
            <dl className="mt-4 space-y-2.5 text-sm">
              {[["Name", `${p.first_name} ${p.last_name}`], ["Date of birth", formatDate(p.birth_date)], ["Blood type", p.blood_type ?? "—"], ["Allergies", p.allergies.join(", ") || "None recorded"], ["Family doctor", p.primary_doctor ?? "—"], ["Insurance", p.insurance ?? "Self-pay"]].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4"><dt className="text-mist">{k}</dt><dd className="text-right font-medium">{v}</dd></div>
              ))}
            </dl>
          </section>

          <section className="card p-6" aria-labelledby="rx">
            <h2 id="rx" className="text-xl font-bold">Prescriptions</h2>
            <ul className="mt-4 space-y-3">
              {d.prescriptions.map((r) => (
                <li key={r.id} className="rounded-xl bg-sand p-4 text-sm">
                  <p className="font-semibold">{r.name}</p>
                  <p className="text-ink-soft">{r.dose}</p>
                  <p className="mt-1 text-xs text-mist">{r.refills} refills · valid until {formatDate(r.until)}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className="card p-6" aria-labelledby="msg">
            <h2 id="msg" className="flex items-center gap-2 text-xl font-bold"><MessageSquare className="h-5 w-5 text-brand" aria-hidden="true" /> Messages</h2>
            <ul className="mt-4 divide-y divide-ink/8 text-sm">
              {d.messages.map((m) => (
                <li key={m.id} className="flex items-start gap-3 py-3">
                  <span className={`mt-2 h-2 w-2 shrink-0 rounded-full ${m.unread ? "bg-coral" : "bg-transparent"}`} aria-label={m.unread ? "Unread" : undefined} />
                  <div><p className={m.unread ? "font-semibold" : ""}>{m.subject}</p><p className="text-xs text-mist">{m.from} · {formatDate(m.date)}</p></div>
                </li>
              ))}
            </ul>
          </section>

          <section className="card p-6" aria-labelledby="bill">
            <h2 id="bill" className="flex items-center gap-2 text-xl font-bold"><Receipt className="h-5 w-5 text-brand" aria-hidden="true" /> Billing</h2>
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
