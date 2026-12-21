import type { Metadata } from "next";
import { verifyStaff } from "@/lib/session";
import { listApplications } from "@/lib/staff";
import { setApplicationStatus } from "@/app/actions/staff";
import { Badge, Empty, PageTitle, fmtDateTime } from "../ui";

export const metadata: Metadata = { title: "Job applications" };

export default async function ApplicationsPage() {
  await verifyStaff(true);
  const rows = await listApplications();
  return (
    <>
      <PageTitle title="Job applications" sub="Submitted from the careers page." />
      {rows.length ? (
        <ul className="grid gap-4 xl:grid-cols-2">
          {rows.map((a) => (
            <li key={a.id} className="card p-5">
              <div className="flex items-start justify-between gap-3">
                <div><p className="font-semibold">{a.name}</p><p className="text-sm text-brand">{a.role}</p><p className="text-xs text-mist">{a.email} · {fmtDateTime(a.created_at)}</p></div>
                <Badge value={a.status} />
              </div>
              <p className="mt-3 text-sm text-ink-soft">{a.message}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {(["reviewing", "hired", "rejected", "new"] as const).filter((st) => st !== a.status).map((st) => (
                  <form key={st} action={setApplicationStatus}>
                    <input type="hidden" name="id" value={a.id} /><input type="hidden" name="status" value={st} />
                    <button type="submit" className="rounded-full border border-ink/15 px-3 py-1.5 text-xs font-semibold capitalize hover:bg-sand">{st === "new" ? "Mark new" : st}</button>
                  </form>
                ))}
              </div>
            </li>
          ))}
        </ul>
      ) : <Empty>No applications yet.</Empty>}
    </>
  );
}
