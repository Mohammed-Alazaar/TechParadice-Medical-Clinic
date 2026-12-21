import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { Logo } from "@/components/Logo";
import { StaffLoginForm } from "./StaffLoginForm";

export const metadata: Metadata = { title: "Staff sign in", robots: { index: false, follow: false } };

export default async function StaffLoginPage({ searchParams }: PageProps<"/staff/login">) {
  const sp = await searchParams;
  return (
    <main id="main" className="grid min-h-dvh lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-ink p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="grid-lines-dark absolute inset-0" aria-hidden="true" />
        <div className="relative"><Logo light /></div>
        <div className="relative">
          <p className="eyebrow !text-mint before:!bg-mint">Staff workspace</p>
          <h1 className="mt-4 text-5xl font-extrabold">Everything for today&apos;s clinic, in one place.</h1>
          <p className="mt-4 max-w-md text-white/60">Schedules, patients, bookings and messages. Access is limited by role and every sign-in is audited.</p>
        </div>
        <p className="relative flex items-center gap-2 text-xs text-white/50"><ShieldCheck className="h-4 w-4 text-mint" aria-hidden="true" /> Authorised staff only. Sessions expire after 60 minutes.</p>
      </div>
      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">
          <div className="lg:hidden"><Logo /></div>
          <h2 className="mt-8 text-4xl font-extrabold lg:mt-0">Staff sign in</h2>
          <p className="mt-2 text-ink-soft">Doctors and administrators.</p>
          {sp.signed_out === "1" && <p role="status" className="mt-6 rounded-xl bg-brand-soft px-4 py-3 text-sm text-brand-deep">You&apos;ve been signed out securely.</p>}
          <StaffLoginForm />
          <div className="mt-8 space-y-3 rounded-2xl border border-dashed border-ink/20 p-5 text-sm">
            <p className="font-semibold">Demo accounts</p>
            <p className="text-ink-soft"><span className="font-medium text-ink">Doctor:</span> <code className="rounded bg-white px-1.5 py-0.5">elif.arslan@asterclinic.example</code> / <code className="rounded bg-white px-1.5 py-0.5">AsterDoctor!2026</code></p>
            <p className="text-ink-soft"><span className="font-medium text-ink">Admin:</span> <code className="rounded bg-white px-1.5 py-0.5">admin@asterclinic.example</code> / <code className="rounded bg-white px-1.5 py-0.5">AsterAdmin!2026</code></p>
          </div>
          <Link href="/" className="mt-6 inline-block text-sm font-semibold text-brand">← Back to the website</Link>
        </div>
      </div>
    </main>
  );
}
