import type { Metadata } from "next";
import { verifyStaff } from "@/lib/session";
import { listMessages } from "@/lib/staff";
import { setMessageStatus } from "@/app/actions/staff";
import { Badge, Empty, PageTitle, fmtDateTime } from "../ui";

export const metadata: Metadata = { title: "Messages" };

export default async function MessagesPage() {
  await verifyStaff(true);
  const rows = await listMessages();
  return (
    <>
      <PageTitle title="Messages" sub="Sent from the website contact form." />
      {rows.length ? (
        <ul className="space-y-3">
          {rows.map((m) => (
            <li key={m.id} className={`card p-5 ${m.status === "new" ? "border-l-4 border-l-coral" : ""}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">{m.name} <span className="font-normal text-mist">· {m.email}{m.phone ? ` · ${m.phone}` : ""}</span></p>
                  <p className="text-xs text-mist">{fmtDateTime(m.created_at)} · {m.reference} · <span className="capitalize">{m.topic}</span></p>
                </div>
                <Badge value={m.status} />
              </div>
              <p className="mt-3 whitespace-pre-line text-ink-soft">{m.message}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {(["read", "resolved", "new"] as const).filter((st) => st !== m.status).map((st) => (
                  <form key={st} action={setMessageStatus}>
                    <input type="hidden" name="id" value={m.id} /><input type="hidden" name="status" value={st} />
                    <button type="submit" className="rounded-full border border-ink/15 px-3 py-1.5 text-xs font-semibold hover:bg-sand">Mark {st}</button>
                  </form>
                ))}
                <a href={`mailto:${encodeURIComponent(m.email)}?subject=${encodeURIComponent(`Re: your message (${m.reference})`)}`} className="rounded-full bg-ink px-3 py-1.5 text-xs font-semibold text-white">Reply by email</a>
              </div>
            </li>
          ))}
        </ul>
      ) : <Empty>No messages yet.</Empty>}
    </>
  );
}
