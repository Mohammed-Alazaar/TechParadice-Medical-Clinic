import type { Metadata } from "next";
import { verifyStaff } from "@/lib/session";
import { listAudit, listStaff } from "@/lib/staff";
import { PageTitle, fmtDateTime } from "../ui";

export const metadata: Metadata = { title: "Security log" };

export default async function SecurityPage() {
  await verifyStaff(true);
  const [team, audit] = await Promise.all([listStaff(), listAudit()]);
  const names = new Map(team.map((t) => [t.id, t.name]));
  return (
    <>
      <PageTitle title="Security log" sub="Every sign-in, record view, upload, download and export. Manage accounts under Doctors & staff." />
      <section>
        <h2 className="mb-1 text-xl font-bold">Audit log</h2>
        <p className="mb-4 text-sm text-mist">Latest 200 events. IP addresses are stored only as salted hashes.</p>
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-ink/8 text-xs uppercase tracking-wider text-mist"><tr><th className="px-5 py-3 font-medium">Time</th><th className="px-5 py-3 font-medium">Event</th><th className="px-5 py-3 font-medium">Who</th><th className="px-5 py-3 font-medium">IP hash</th></tr></thead>
            <tbody className="divide-y divide-ink/8">
              {audit.map((e) => (
                <tr key={e.id}>
                  <td className="whitespace-nowrap px-5 py-2.5">{fmtDateTime(e.created_at)}</td>
                  <td className="px-5 py-2.5"><code className={`rounded px-1.5 py-0.5 text-xs ${/failed|locked|unknown/.test(e.event) ? "bg-coral-soft text-[#a63a28]" : "bg-sand"}`}>{e.event}</code>{e.patient_id && e.staff_id ? <a href={`/staff/patients/${e.patient_id}`} className="ml-2 text-xs text-brand underline">patient file</a> : null}</td>
                  <td className="px-5 py-2.5">{e.staff_id ? names.get(e.staff_id) ?? "Staff" : e.patient_id ? "Patient (self)" : <span className="text-mist">Unknown</span>}</td>
                  <td className="px-5 py-2.5 font-mono text-xs text-mist">{e.ip_hash?.slice(0, 10)}…</td>
                </tr>
              ))}
              {!audit.length && <tr><td colSpan={4} className="px-5 py-6 text-mist">No events yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
