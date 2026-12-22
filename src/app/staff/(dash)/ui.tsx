import { getDoctor, getService } from "@/lib/data";
import type { ApptRow } from "@/lib/staff";
import { claimAppointment, setAppointmentStatus } from "@/app/actions/staff";
import { fileFromAppointment } from "@/app/actions/records";

export const tz = "Europe/Istanbul";
export const fmtTime = (d: string) => new Date(d).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: tz });
export const fmtDay = (d: string) => new Date(d).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: tz });
export const fmtDateTime = (d: string) => `${fmtDay(d)}, ${fmtTime(d)}`;
export const ageFrom = (dob: string) => Math.floor((Date.now() - new Date(dob).getTime()) / (365.25 * 864e5));

export function PageTitle({ title, sub, children }: { title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <h1 className="text-3xl font-extrabold sm:text-4xl">{title}</h1>
        {sub ? <p className="mt-1 text-ink-soft">{sub}</p> : null}
      </div>
      {children}
    </div>
  );
}

export function Stat({ label, value, hint, tone = "default" }: { label: string; value: number | string; hint?: string; tone?: "default" | "dark" | "alert" }) {
  const cls = tone === "dark" ? "bg-ink text-white" : tone === "alert" ? "bg-coral-soft" : "card";
  return (
    <div className={`rounded-2xl p-5 ${cls}`}>
      <p className={`text-xs font-medium uppercase tracking-wider ${tone === "dark" ? "text-mint" : "text-mist"}`}>{label}</p>
      <p className="mt-2 font-display text-4xl font-extrabold">{value}</p>
      {hint ? <p className={`mt-1 text-xs ${tone === "dark" ? "text-white/50" : "text-mist"}`}>{hint}</p> : null}
    </div>
  );
}

const badge: Record<string, string> = {
  confirmed: "bg-brand-soft text-brand-deep",
  completed: "bg-ink/8 text-ink",
  cancelled: "bg-coral-soft text-[#a63a28]",
  "no-show": "bg-[#fdf0d5] text-[#8a5a00]",
  new: "bg-coral-soft text-[#a63a28]",
  read: "bg-ink/8 text-ink",
  resolved: "bg-brand-soft text-brand-deep",
  reviewing: "bg-[#fdf0d5] text-[#8a5a00]",
  rejected: "bg-ink/8 text-mist",
  hired: "bg-brand-soft text-brand-deep",
};
export function Badge({ value }: { value: string }) {
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${badge[value] ?? "bg-sand"}`}>{value}</span>;
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="card p-10 text-center text-ink-soft">{children}</div>;
}

function StatusButton({ id, status, label, className }: { id: string; status: string; label: string; className: string }) {
  return (
    <form action={setAppointmentStatus}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={status} />
      <button type="submit" className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${className}`}>{label}</button>
    </form>
  );
}

export function AppointmentActions({ a, canClaim }: { a: ApptRow; canClaim: boolean }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      <form action={fileFromAppointment}>
        <input type="hidden" name="id" value={a.id} />
        <button type="submit" className="rounded-full border border-brand/40 px-3 py-1.5 text-xs font-semibold text-brand hover:bg-brand-soft">Open file</button>
      </form>
      {canClaim && !a.doctor_slug && a.status === "confirmed" && (
        <form action={claimAppointment}>
          <input type="hidden" name="id" value={a.id} />
          <button type="submit" className="rounded-full bg-ink px-3 py-1.5 text-xs font-semibold text-white hover:bg-ink-2">Assign to me</button>
        </form>
      )}
      {a.status === "confirmed" && (
        <>
          <StatusButton id={a.id} status="completed" label="Complete" className="bg-brand text-white hover:bg-brand-deep" />
          <StatusButton id={a.id} status="no-show" label="No-show" className="border border-ink/15 hover:bg-sand" />
          <StatusButton id={a.id} status="cancelled" label="Cancel" className="border border-coral/30 text-coral hover:bg-coral-soft" />
        </>
      )}
      {a.status !== "confirmed" && <StatusButton id={a.id} status="confirmed" label="Reopen" className="border border-ink/15 hover:bg-sand" />}
    </div>
  );
}

export function AppointmentTable({ rows, canClaim, showDoctor, showDate = true }: { rows: ApptRow[]; canClaim: boolean; showDoctor: boolean; showDate?: boolean }) {
  if (!rows.length) return <Empty>No appointments here.</Empty>;
  return (
    <div className="card overflow-x-auto">
      <table className="w-full min-w-[860px] text-left text-sm">
        <thead className="border-b border-ink/8 text-xs uppercase tracking-wider text-mist">
          <tr>
            <th className="px-5 py-3 font-medium">{showDate ? "When" : "Time"}</th>
            <th className="px-5 py-3 font-medium">Patient</th>
            <th className="px-5 py-3 font-medium">Service</th>
            {showDoctor && <th className="px-5 py-3 font-medium">Doctor</th>}
            <th className="px-5 py-3 font-medium">Reason</th>
            <th className="px-5 py-3 font-medium">Status</th>
            <th className="px-5 py-3 font-medium">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-ink/8">
          {rows.map((a) => (
            <tr key={a.id} className="align-top">
              <td className="whitespace-nowrap px-5 py-4">
                <p className="font-semibold">{showDate ? fmtDateTime(a.starts_at) : fmtTime(a.starts_at)}</p>
                <p className="text-xs text-mist">{a.visit_type === "video" ? "Video" : "In person"} · {a.reference}</p>
              </td>
              <td className="px-5 py-4">
                <p className="font-semibold">{a.first_name} {a.last_name}</p>
                <p className="text-xs text-mist">{ageFrom(a.birth_date)} yrs · {a.new_patient ? "New patient" : "Returning"}</p>
                <p className="text-xs text-mist">{a.phone}</p>
              </td>
              <td className="px-5 py-4">{getService(a.service_slug)?.name ?? a.service_slug}</td>
              {showDoctor && <td className="px-5 py-4">{a.doctor_slug ? getDoctor(a.doctor_slug)?.name ?? a.doctor_slug : <span className="text-mist">Unassigned</span>}</td>}
              <td className="max-w-56 px-5 py-4 text-ink-soft">{a.reason || <span className="text-mist">—</span>}</td>
              <td className="px-5 py-4"><Badge value={a.status} /></td>
              <td className="px-5 py-4"><AppointmentActions a={a} canClaim={canClaim} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
