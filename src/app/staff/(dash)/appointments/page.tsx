import type { Metadata } from "next";
import Link from "next/link";
import { verifyStaff } from "@/lib/session";
import { listAppointments } from "@/lib/staff";
import { AppointmentTable, PageTitle } from "../ui";

export const metadata: Metadata = { title: "Appointments" };

const ranges = [["upcoming", "Upcoming"], ["today", "Today"], ["past", "Past"], ["all", "All"]] as const;
const statuses = ["", "confirmed", "completed", "cancelled", "no-show"];

export default async function AppointmentsPage({ searchParams }: PageProps<"/staff/appointments">) {
  const s = await verifyStaff();
  const sp = await searchParams;
  const range = (ranges.find(([r]) => r === sp.range)?.[0] ?? "upcoming") as "upcoming" | "today" | "past" | "all";
  const status = typeof sp.status === "string" && statuses.includes(sp.status) ? sp.status : "";
  const q = typeof sp.q === "string" ? sp.q.slice(0, 60) : "";
  const rows = await listAppointments(s, { range, status: status || undefined, q: q || undefined });
  const isAdmin = s.role === "admin";

  return (
    <>
      <PageTitle title="Appointments" sub={isAdmin ? "Every booking across the clinic." : "Your bookings, plus unassigned bookings for your service."} />
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <nav aria-label="Range" className="flex rounded-full bg-white p-1">
          {ranges.map(([r, label]) => (
            <Link key={r} href={{ query: { range: r, ...(status && { status }), ...(q && { q }) } }} aria-current={range === r ? "page" : undefined} className="rounded-full px-4 py-1.5 text-sm text-ink-soft aria-[current=page]:bg-ink aria-[current=page]:text-white">{label}</Link>
          ))}
        </nav>
        <form className="flex flex-1 flex-wrap gap-2" role="search">
          <input type="hidden" name="range" value={range} />
          <label className="sr-only" htmlFor="q">Search patients</label>
          <input id="q" name="q" defaultValue={q} placeholder="Search name, email or reference" maxLength={60} className="field !w-auto flex-1 !py-2" />
          <label className="sr-only" htmlFor="status">Status</label>
          <select id="status" name="status" defaultValue={status} className="field !w-auto !py-2">
            {statuses.map((st) => <option key={st} value={st}>{st ? st[0].toUpperCase() + st.slice(1) : "Any status"}</option>)}
          </select>
          <button type="submit" className="btn-dark !py-2">Filter</button>
        </form>
      </div>
      <p className="mb-3 text-sm text-mist">{rows.length} appointment{rows.length === 1 ? "" : "s"}</p>
      <AppointmentTable rows={rows} canClaim={!isAdmin} showDoctor={isAdmin} />
    </>
  );
}
