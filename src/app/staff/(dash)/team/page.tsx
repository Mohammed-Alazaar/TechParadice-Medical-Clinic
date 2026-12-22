import type { Metadata } from "next";
import { verifyStaff } from "@/lib/session";
import { listTeam } from "@/lib/records";
import { services, getService } from "@/lib/data";
import { setStaffActive } from "@/app/actions/records";
import { unlockStaff } from "@/app/actions/staff";
import { PageTitle, Stat, fmtDateTime } from "../ui";
import { CreateStaffForm, ResetPasswordForm } from "./forms";

export const metadata: Metadata = { title: "Doctors & staff" };

export default async function TeamPage() {
  const me = await verifyStaff(true);
  const team = await listTeam();
  const doctors = team.filter((t) => t.role === "doctor" && t.active).length;
  return (
    <>
      <PageTitle title="Doctors & staff" sub="Add doctors, remove access, and reset passwords." />
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <Stat label="Active doctors" value={doctors} tone="dark" />
        <Stat label="Administrators" value={team.filter((t) => t.role === "admin" && t.active).length} />
        <Stat label="Removed accounts" value={team.filter((t) => !t.active).length} hint="Records they wrote are kept" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_400px]">
        <section aria-labelledby="team-h" className="card overflow-x-auto">
          <h2 id="team-h" className="sr-only">Accounts</h2>
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-ink/8 text-xs uppercase tracking-wider text-mist">
              <tr><th className="px-5 py-3 font-medium">Name</th><th className="px-5 py-3 font-medium">Role</th><th className="px-5 py-3 font-medium">Patients</th><th className="px-5 py-3 font-medium">Last sign-in</th><th className="px-5 py-3 font-medium">Access</th></tr>
            </thead>
            <tbody className="divide-y divide-ink/8">
              {team.map((t) => {
                const locked = t.locked_until && new Date(t.locked_until) > new Date();
                const self = t.id === me.sub;
                return (
                  <tr key={t.id} className={`align-top ${t.active ? "" : "opacity-60"}`}>
                    <td className="px-5 py-4">
                      <p className="font-semibold">{t.name}{self ? <span className="ml-2 text-xs font-normal text-mist">(you)</span> : null}</p>
                      <p className="text-xs text-mist">{t.email}</p>
                      {t.active && (
                        <details className="mt-2">
                          <summary className="cursor-pointer text-xs font-semibold text-brand">Reset password</summary>
                          <div className="mt-3 max-w-xs"><ResetPasswordForm id={t.id} name={t.name} /></div>
                        </details>
                      )}
                    </td>
                    <td className="px-5 py-4"><p className="capitalize">{t.role}</p>{t.service_slug ? <p className="text-xs text-mist">{getService(t.service_slug)?.name}</p> : null}</td>
                    <td className="px-5 py-4">{t.role === "doctor" ? t.patients : "All"}</td>
                    <td className="px-5 py-4">{t.last_login_at ? fmtDateTime(t.last_login_at) : <span className="text-mist">Never</span>}</td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap items-center gap-2">
                        {!t.active ? <span className="rounded-full bg-ink/8 px-2.5 py-1 text-xs font-semibold">Removed</span>
                          : locked ? <span className="rounded-full bg-coral-soft px-2.5 py-1 text-xs font-semibold text-[#a63a28]">Locked</span>
                          : <span className="rounded-full bg-brand-soft px-2.5 py-1 text-xs font-semibold text-brand-deep">Active</span>}
                        {locked && t.active && (
                          <form action={unlockStaff}><input type="hidden" name="id" value={t.id} /><button type="submit" className="text-xs font-semibold text-brand underline">Unlock</button></form>
                        )}
                        {!self && (
                          <form action={setStaffActive}>
                            <input type="hidden" name="id" value={t.id} /><input type="hidden" name="active" value={String(!t.active)} />
                            <button type="submit" className={`rounded-full px-3 py-1.5 text-xs font-semibold ${t.active ? "border border-coral/30 text-coral hover:bg-coral-soft" : "border border-ink/15 hover:bg-sand"}`}>
                              {t.active ? (t.role === "doctor" ? "Remove doctor" : "Remove access") : "Restore access"}
                            </button>
                          </form>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>

        <section aria-labelledby="add-h" className="card h-fit p-6">
          <h2 id="add-h" className="mb-1 text-xl font-bold">Add a team member</h2>
          <p className="mb-5 text-sm text-ink-soft">They can sign in straight away at /staff/login. Share the password in person and ask them to keep it private.</p>
          <CreateStaffForm services={services.map((s) => ({ slug: s.slug, name: s.name }))} />
        </section>
      </div>
      <p className="mt-6 text-xs text-mist">Removing someone signs them out at their next click: every request re-checks the account in the database. Their notes and uploads stay in the patient record.</p>
    </>
  );
}
