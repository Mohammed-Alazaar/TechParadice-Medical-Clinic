import type { Metadata } from "next";
import { verifyStaff } from "@/lib/session";
import { listPatients } from "@/lib/staff";
import { Empty, PageTitle, ageFrom, fmtDateTime } from "../ui";

export const metadata: Metadata = { title: "Patients" };

export default async function PatientsPage({ searchParams }: PageProps<"/staff/patients">) {
  const s = await verifyStaff();
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 60) : "";
  const rows = await listPatients(s, q || undefined);
  return (
    <>
      <PageTitle title="Patients" sub={s.role === "admin" ? "Everyone who has booked with Aster." : "Patients you've seen or are due to see."}>
        <form role="search" className="flex gap-2">
          <label className="sr-only" htmlFor="q">Search patients</label>
          <input id="q" name="q" defaultValue={q} placeholder="Search name or email" maxLength={60} className="field !py-2" />
          <button type="submit" className="btn-dark !py-2">Search</button>
        </form>
      </PageTitle>
      {rows.length ? (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-ink/8 text-xs uppercase tracking-wider text-mist">
              <tr><th className="px-5 py-3 font-medium">Patient</th><th className="px-5 py-3 font-medium">Contact</th><th className="px-5 py-3 font-medium">Visits</th><th className="px-5 py-3 font-medium">Last visit</th><th className="px-5 py-3 font-medium">Next visit</th><th className="px-5 py-3 font-medium">Portal</th></tr>
            </thead>
            <tbody className="divide-y divide-ink/8">
              {rows.map((p) => (
                <tr key={p.email}>
                  <td className="px-5 py-4"><p className="font-semibold">{p.first_name} {p.last_name}</p><p className="text-xs text-mist">{ageFrom(p.birth_date)} yrs</p></td>
                  <td className="px-5 py-4"><p>{p.email}</p><p className="text-xs text-mist">{p.phone}</p></td>
                  <td className="px-5 py-4 font-semibold">{p.visits}</td>
                  <td className="px-5 py-4">{p.last_visit ? fmtDateTime(p.last_visit) : <span className="text-mist">—</span>}</td>
                  <td className="px-5 py-4">{p.next_visit ? fmtDateTime(p.next_visit) : <span className="text-mist">—</span>}</td>
                  <td className="px-5 py-4">{p.has_portal ? <span className="rounded-full bg-brand-soft px-2.5 py-1 text-xs font-semibold text-brand-deep">Active</span> : <span className="text-xs text-mist">No</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <Empty>No patients found.</Empty>}
    </>
  );
}
