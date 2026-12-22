import type { Metadata } from "next";
import Link from "next/link";
import { Download, Plus } from "lucide-react";
import { verifyStaff } from "@/lib/session";
import { listPatientFiles } from "@/lib/records";
import { Empty, PageTitle, ageFrom, fmtDateTime } from "../ui";

export const metadata: Metadata = { title: "Patients" };

export default async function PatientsPage({ searchParams }: PageProps<"/staff/patients">) {
  const s = await verifyStaff();
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 60) : "";
  const rows = await listPatientFiles(s, q || undefined);
  return (
    <>
      <PageTitle title="Patients" sub={s.role === "admin" ? "Every patient file at Aster." : "Patients in your care: your care team and anyone booked with you."}>
        <div className="flex flex-wrap gap-2">
          <a href="/api/staff/export/patients" className="btn-ghost !py-2.5"><Download className="h-4 w-4" aria-hidden="true" /> Export CSV</a>
          <Link href="/staff/patients/new" className="btn-dark !py-2.5"><Plus className="h-4 w-4" aria-hidden="true" /> New patient</Link>
        </div>
      </PageTitle>
      <form role="search" className="mb-5 flex max-w-xl gap-2">
        <label className="sr-only" htmlFor="q">Search patients</label>
        <input id="q" name="q" defaultValue={q} placeholder="Search name, email or MRN" maxLength={60} className="field !py-2" />
        <button type="submit" className="btn-dark !py-2">Search</button>
      </form>
      <p className="mb-3 text-sm text-mist">{rows.length} patient file{rows.length === 1 ? "" : "s"}</p>
      {rows.length ? (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="border-b border-ink/8 text-xs uppercase tracking-wider text-mist">
              <tr><th className="px-5 py-3 font-medium">Patient</th><th className="px-5 py-3 font-medium">MRN</th><th className="px-5 py-3 font-medium">Alerts</th><th className="px-5 py-3 font-medium">Last visit</th><th className="px-5 py-3 font-medium">Next visit</th><th className="px-5 py-3 font-medium">Portal</th></tr>
            </thead>
            <tbody className="divide-y divide-ink/8">
              {rows.map((p) => (
                <tr key={p.id} className="hover:bg-sand/60">
                  <td className="px-5 py-4">
                    <Link href={`/staff/patients/${p.id}`} className="font-semibold text-ink hover:text-brand">{p.first_name} {p.last_name}</Link>
                    <p className="text-xs text-mist">{ageFrom(p.birth_date)} yrs · {p.email}</p>
                  </td>
                  <td className="px-5 py-4 font-mono text-xs">{p.mrn}</td>
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap gap-1">
                      {p.allergies.slice(0, 2).map((a) => <span key={a} className="rounded-full bg-coral-soft px-2 py-0.5 text-xs font-semibold text-[#a63a28]">{a}</span>)}
                      {p.conditions.slice(0, 2).map((c) => <span key={c} className="rounded-full bg-sand px-2 py-0.5 text-xs">{c}</span>)}
                      {!p.allergies.length && !p.conditions.length && <span className="text-xs text-mist">None</span>}
                    </div>
                  </td>
                  <td className="px-5 py-4">{p.last_visit ? fmtDateTime(p.last_visit) : <span className="text-mist">—</span>}</td>
                  <td className="px-5 py-4">{p.next_visit ? fmtDateTime(p.next_visit) : <span className="text-mist">—</span>}</td>
                  <td className="px-5 py-4">{p.has_portal ? <span className="rounded-full bg-brand-soft px-2.5 py-1 text-xs font-semibold text-brand-deep">Active</span> : <span className="text-xs text-mist">No login</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <Empty>No patient files yet. Create one, or open a booking and choose &ldquo;Open file&rdquo;.</Empty>}
    </>
  );
}
