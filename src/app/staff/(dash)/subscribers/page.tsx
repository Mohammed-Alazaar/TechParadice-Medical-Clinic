import type { Metadata } from "next";
import { verifyStaff } from "@/lib/session";
import { listSubscribers } from "@/lib/staff";
import { Empty, PageTitle, fmtDateTime } from "../ui";

export const metadata: Metadata = { title: "Subscribers" };

export default async function SubscribersPage() {
  await verifyStaff(true);
  const rows = await listSubscribers();
  return (
    <>
      <PageTitle title="Newsletter subscribers" sub={`${rows.length} people signed up for monthly health notes.`} />
      {rows.length ? (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="border-b border-ink/8 text-xs uppercase tracking-wider text-mist"><tr><th className="px-5 py-3 font-medium">Email</th><th className="px-5 py-3 font-medium">Signed up</th><th className="px-5 py-3 font-medium">Confirmed</th></tr></thead>
            <tbody className="divide-y divide-ink/8">
              {rows.map((r) => <tr key={r.email}><td className="px-5 py-3">{r.email}</td><td className="px-5 py-3">{fmtDateTime(r.created_at)}</td><td className="px-5 py-3">{r.confirmed ? "Yes" : <span className="text-mist">Pending</span>}</td></tr>)}
            </tbody>
          </table>
        </div>
      ) : <Empty>No subscribers yet.</Empty>}
    </>
  );
}
