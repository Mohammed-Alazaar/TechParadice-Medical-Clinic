import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { verifyStaff } from "@/lib/session";
import { adminCounts, bookingsByService, listAppointments, stats } from "@/lib/staff";
import { getService } from "@/lib/data";
import { AppointmentTable, PageTitle, Stat } from "./ui";

export default async function Overview() {
  const s = await verifyStaff();
  const isAdmin = s.role === "admin";
  const [st, today, upcoming, admin, bySvc] = await Promise.all([
    stats(s),
    listAppointments(s, { range: "today" }),
    listAppointments(s, { range: "upcoming", status: "confirmed" }),
    isAdmin ? adminCounts() : Promise.resolve(null),
    isAdmin ? bookingsByService() : Promise.resolve([]),
  ]);
  const todayLabel = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Istanbul" });
  const max = Math.max(1, ...bySvc.map((b) => b.n));

  return (
    <>
      <PageTitle title={`Good to see you, ${s.name}.`} sub={`${todayLabel} · ${isAdmin ? "Clinic-wide view" : "Your schedule and patients"}`}>
        <Link href="/staff/appointments" className="btn-primary">All appointments <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
      </PageTitle>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat tone="dark" label="Today" value={st.today} hint="Appointments, excluding cancelled" />
        <Stat label="Upcoming" value={st.upcoming} hint="Confirmed from now on" />
        <Stat label="Patients" value={st.patients} hint={isAdmin ? "Unique patients, all services" : "Unique patients you've seen or will see"} />
        <Stat label="Booked last 7 days" value={st.booked_7d} hint={`${st.video} video visits in total`} />
      </div>

      {isAdmin && admin && (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <Link href="/staff/messages"><Stat tone={admin.new_messages ? "alert" : "default"} label="New messages" value={admin.new_messages} /></Link>
          <Link href="/staff/applications"><Stat label="New applications" value={admin.new_applications} /></Link>
          <Link href="/staff/subscribers"><Stat label="Subscribers" value={admin.subscribers} /></Link>
          <Stat label="Portal accounts" value={admin.portal_accounts} />
          <Link href="/staff/security"><Stat tone={admin.failed_logins_24h > 5 ? "alert" : "default"} label="Failed logins 24h" value={admin.failed_logins_24h} /></Link>
        </div>
      )}

      <section className="mt-10">
        <h2 className="mb-4 text-xl font-bold">Today&apos;s schedule</h2>
        <AppointmentTable rows={today} canClaim={!isAdmin} showDoctor={isAdmin} showDate={false} />
      </section>

      <div className="mt-10 grid gap-6 xl:grid-cols-3">
        <section className="xl:col-span-2">
          <h2 className="mb-4 text-xl font-bold">Next up</h2>
          <div className="card divide-y divide-ink/8">
            {upcoming.slice(0, 6).map((a) => (
              <div key={a.id} className="flex items-center justify-between gap-4 px-5 py-3.5 text-sm">
                <div><p className="font-semibold">{a.first_name} {a.last_name}</p><p className="text-xs text-mist">{getService(a.service_slug)?.name} · {a.visit_type === "video" ? "Video" : "In person"}</p></div>
                <p className="whitespace-nowrap text-right font-medium">{new Date(a.starts_at).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" })}</p>
              </div>
            ))}
            {!upcoming.length && <p className="px-5 py-6 text-sm text-mist">No upcoming appointments.</p>}
          </div>
        </section>
        <section>
          <h2 className="mb-4 text-xl font-bold">{isAdmin ? "Bookings by service" : "Outcomes"}</h2>
          <div className="card space-y-3 p-5">
            {isAdmin
              ? bySvc.map((b) => (
                  <div key={b.service_slug}>
                    <div className="flex justify-between text-sm"><span>{getService(b.service_slug)?.name ?? b.service_slug}</span><span className="font-semibold">{b.n}</span></div>
                    <svg className="mt-1 h-2 w-full" aria-hidden="true"><rect width="100%" height="8" rx="4" className="fill-sand" /><rect width={`${(b.n / max) * 100}%`} height="8" rx="4" className="fill-brand" /></svg>
                  </div>
                ))
              : [["Completed", st.completed], ["Cancelled", st.cancelled], ["No-show", st.no_show]].map(([k, v]) => (
                  <div key={k as string} className="flex justify-between text-sm"><span className="text-ink-soft">{k}</span><span className="font-semibold">{v}</span></div>
                ))}
          </div>
        </section>
      </div>
    </>
  );
}
