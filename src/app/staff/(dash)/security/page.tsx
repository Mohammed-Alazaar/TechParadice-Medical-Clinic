import type { Metadata } from "next";
import { verifyStaff } from "@/lib/session";
import { listAudit, listStaff } from "@/lib/staff";
import { unlockStaff } from "@/app/actions/staff";
import { getDoctor } from "@/lib/data";
import { PageTitle, fmtDateTime } from "../ui";

export const metadata: Metadata = { title: "Staff & security" };

export default async function SecurityPage() {
  await verifyStaff(true);
  const [team, audit] = await Promise.all([listStaff(), listAudit()]);
  const names = new Map(team.map((t) => [t.id, t.name]));
  return (
    <>
      <PageTitle title="Staff & security" sub="Who can access the dashboards, and every sign-in event." />
      <section>
        <h2 className="mb-4 text-xl font-bold">Staff accounts</h2>
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-ink/8 text-xs uppercase tracking-wider text-mist"><tr><th className="px-5 py-3 font-medium">Name</th><th className="px-5 py-3 font-medium">Role</th><th className="px-5 py-3 font-medium">Specialty</th><th className="px-5 py-3 font-medium">Last sign-in</th><th className="px-5 py-3 font-medium">Status</th></tr></thead>
            <tbody className="divide-y divide-ink/8">
              {team.map((t) => {
                const locked = t.locked_until && new Date(t.locked_until) > new Date();
                return (
                  <tr key={t.id}>
                    <td className="px-5 py-3"><p className="font-semibold">{t.name}</p><p className="text-xs text-mist">{t.email}</p></td>
                    <td className="px-5 py-3 capitalize">{t.role}</td>
                    <td className="px-5 py-3">{t.doctor_slug ? getDoctor(t.doctor_slug)?.specialty : "—"}</td>
                    <td className="px-5 py-3">{t.last_login_at ? fmtDateTime(t.last_login_at) : <span className="text-mist">Never</span>}</td>
                    <td className="px-5 py-3">
                      {locked ? (
                        <form action={unlockStaff} className="flex items-center gap-2">
                          <span className="rounded-full bg-coral-soft px-2.5 py-1 text-xs font-semibold text-[#a63a28]">Locked</span>
                          <input type="hidden" name="id" value={t.id} />
                          <button type="submit" className="text-xs font-semibold text-brand underline">Unlock</button>
                        </form>
                      ) : <span className="rounded-full bg-brand-soft px-2.5 py-1 text-xs font-semibold text-brand-deep">Active</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
      <section className="mt-10">
        <h2 className="mb-1 text-xl font-bold">Audit log</h2>
        <p className="mb-4 text-sm text-mist">Latest 100 events. IP addresses are stored only as salted hashes.</p>
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-ink/8 text-xs uppercase tracking-wider text-mist"><tr><th className="px-5 py-3 font-medium">Time</th><th className="px-5 py-3 font-medium">Event</th><th className="px-5 py-3 font-medium">Who</th><th className="px-5 py-3 font-medium">IP hash</th></tr></thead>
            <tbody className="divide-y divide-ink/8">
              {audit.map((e) => (
                <tr key={e.id}>
                  <td className="whitespace-nowrap px-5 py-2.5">{fmtDateTime(e.created_at)}</td>
                  <td className="px-5 py-2.5"><code className={`rounded px-1.5 py-0.5 text-xs ${/failed|locked|unknown/.test(e.event) ? "bg-coral-soft text-[#a63a28]" : "bg-sand"}`}>{e.event}</code></td>
                  <td className="px-5 py-2.5">{e.staff_id ? names.get(e.staff_id) ?? "Staff" : e.patient_id ? "Patient" : <span className="text-mist">Unknown</span>}</td>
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
