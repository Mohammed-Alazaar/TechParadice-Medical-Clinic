import type { Metadata } from "next";
import { KeyRound, Lock, ShieldCheck } from "lucide-react";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Patient portal sign in", robots: { index: false, follow: false } };

export default async function LoginPage({ searchParams }: PageProps<"/portal/login">) {
  const sp = await searchParams;
  const signedOut = sp.signed_out === "1";
  return (
    <section className="container-x grid min-h-[75vh] items-center gap-14 py-14 lg:grid-cols-2">
      <div className="relative hidden overflow-hidden rounded-[2rem] bg-ink p-12 text-white lg:block">
        <div className="grid-lines-dark absolute inset-0" aria-hidden="true" />
        <div className="relative">
          <p className="eyebrow !text-mint before:!bg-mint">Patient portal</p>
          <h2 className="mt-4 text-4xl font-extrabold">Your health, in one secure place.</h2>
          <ul className="mt-10 space-y-5 text-white/75">
            {["Book, move or cancel appointments", "See lab results with your doctor's notes", "Renew prescriptions", "Message your care team", "Download invoices for insurance"].map((t) => (
              <li key={t} className="flex items-center gap-3"><span className="h-1.5 w-1.5 rounded-full bg-mint" aria-hidden="true" />{t}</li>
            ))}
          </ul>
          <div className="mt-12 grid grid-cols-3 gap-3 text-xs text-white/60">
            <div className="rounded-2xl bg-white/5 p-4"><Lock className="mb-2 h-5 w-5 text-mint" aria-hidden="true" />TLS 1.3 encryption</div>
            <div className="rounded-2xl bg-white/5 p-4"><ShieldCheck className="mb-2 h-5 w-5 text-mint" aria-hidden="true" />KVKK & GDPR</div>
            <div className="rounded-2xl bg-white/5 p-4"><KeyRound className="mb-2 h-5 w-5 text-mint" aria-hidden="true" />Auto sign-out after 30 min</div>
          </div>
        </div>
      </div>
      <div className="mx-auto w-full max-w-md">
        <h1 className="text-4xl font-extrabold">Welcome back</h1>
        <p className="mt-2 text-ink-soft">Sign in to your Aster patient portal.</p>
        {signedOut && <p role="status" className="mt-6 rounded-xl bg-brand-soft px-4 py-3 text-sm text-brand-deep">You&apos;ve been signed out securely.</p>}
        <LoginForm />
        <div className="mt-8 rounded-2xl border border-dashed border-ink/20 p-5 text-sm">
          <p className="font-semibold">Demo account</p>
          <p className="mt-1 text-ink-soft">Email: <code className="rounded bg-white px-1.5 py-0.5">patient@asterclinic.example</code></p>
          <p className="text-ink-soft">Password: <code className="rounded bg-white px-1.5 py-0.5">AsterDemo!2026</code></p>
        </div>
      </div>
    </section>
  );
}
