import type { Metadata } from "next";
import { verifyStaff } from "@/lib/session";
import { staffLogout } from "@/app/actions/staff";
import { Logo } from "@/components/Logo";
import { StaffNav } from "./StaffNav";
import { LogOut } from "lucide-react";

export const metadata: Metadata = { title: { default: "Dashboard", template: "%s · Aster staff" }, robots: { index: false, follow: false } };

export default async function DashLayout({ children }: { children: React.ReactNode }) {
  const s = await verifyStaff();
  return (
    <div className="flex min-h-dvh bg-sand print:bg-white">
      <aside className="sticky top-0 hidden print:!hidden h-dvh w-64 shrink-0 flex-col bg-ink p-5 text-white lg:flex">
        <Logo light />
        <p className="mt-6 rounded-lg bg-white/5 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-widest text-mint">{s.role === "admin" ? "Admin dashboard" : "Doctor dashboard"}</p>
        <StaffNav role={s.role} />
        <div className="mt-auto border-t border-white/10 pt-4">
          <p className="text-sm font-semibold">{s.name}</p>
          <p className="text-xs capitalize text-white/50">{s.role}</p>
          <form action={staffLogout} className="mt-3">
            <button type="submit" className="inline-flex items-center gap-2 text-sm text-white/70 hover:text-white"><LogOut className="h-4 w-4" aria-hidden="true" /> Sign out</button>
          </form>
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-ink/8 bg-white px-5 py-3 lg:hidden print:hidden">
          <Logo />
          <form action={staffLogout}><button type="submit" className="btn-ghost !px-4 !py-2 text-xs"><LogOut className="h-3.5 w-3.5" aria-hidden="true" /> Sign out</button></form>
        </header>
        <div className="border-b border-ink/8 bg-white lg:hidden print:hidden"><StaffNav role={s.role} mobile /></div>
        <main id="main" className="flex-1 p-5 sm:p-8 lg:p-10 print:p-0">{children}</main>
      </div>
    </div>
  );
}
