import type { Metadata } from "next";
import Link from "next/link";
import { Check, CreditCard, ShieldCheck, Wallet } from "lucide-react";
import { formatTRY, insurers, plans, services } from "@/lib/data";
import { CtaBand, PageHero, SectionHead } from "@/components/ui";

export const metadata: Metadata = { title: "Insurance & pricing", description: "Accepted insurers, transparent self-pay prices, health check packages and membership at Aster Medical Clinic." };

export default function InsurancePage() {
  return (
    <>
      <PageHero eyebrow="Insurance & pricing" title="Clear prices. No surprises." intro="We work directly with SGK and most private insurers, publish our self-pay prices, and give you a written estimate before any test or procedure." crumbs={[{ href: "/insurance", label: "Insurance & pricing" }]} />
      <section className="container-x py-20">
        <SectionHead eyebrow="Health checks & membership" title="Packages that pay for themselves." />
        <div className="grid gap-6 lg:grid-cols-3">
          {plans.map((p) => (
            <div key={p.name} className={`relative flex flex-col rounded-3xl p-8 ${p.featured ? "bg-ink text-white" : "card"}`}>
              {p.featured && <span className="absolute right-6 top-6 rounded-full bg-mint px-3 py-1 text-xs font-bold text-ink">Most popular</span>}
              <h3 className="text-xl font-bold">{p.name}</h3>
              <p className={`mt-2 text-sm ${p.featured ? "text-white/60" : "text-ink-soft"}`}>{p.description}</p>
              <p className="mt-6 font-display text-5xl font-extrabold">{formatTRY(p.price)}<span className={`ml-1 text-sm font-medium ${p.featured ? "text-white/50" : "text-mist"}`}>/{p.cadence}</span></p>
              <ul className="mt-8 flex-1 space-y-3 text-sm">
                {p.features.map((f) => <li key={f} className="flex gap-3"><Check className={`mt-0.5 h-4 w-4 shrink-0 ${p.featured ? "text-mint" : "text-brand"}`} aria-hidden="true" />{f}</li>)}
              </ul>
              <Link href="/book?service=family-medicine" className={`btn mt-8 ${p.featured ? "bg-mint text-ink hover:bg-white" : "bg-ink text-white hover:bg-ink-2"}`}>Get started</Link>
            </div>
          ))}
        </div>
      </section>
      <section className="border-y border-ink/8 bg-white py-20">
        <div className="container-x grid gap-14 lg:grid-cols-2">
          <div>
            <SectionHead eyebrow="Insurance" title="Insurers we work with." intro="We bill these insurers directly. For others, we provide itemised invoices for reimbursement." />
            <ul className="grid grid-cols-2 gap-3">{insurers.map((i) => <li key={i} className="flex items-center gap-2 rounded-xl bg-sand px-4 py-3 text-sm"><ShieldCheck className="h-4 w-4 text-brand" aria-hidden="true" />{i}</li>)}</ul>
          </div>
          <div>
            <SectionHead eyebrow="Self-pay" title="Consultation prices." />
            <table className="w-full text-sm">
              <caption className="sr-only">Self-pay consultation prices</caption>
              <thead><tr className="text-left text-xs uppercase tracking-wider text-mist"><th className="pb-3 font-medium">Service</th><th className="pb-3 font-medium">Duration</th><th className="pb-3 text-right font-medium">From</th></tr></thead>
              <tbody className="divide-y divide-ink/8">
                {services.map((s) => <tr key={s.slug}><td className="py-3"><Link href={`/services/${s.slug}`} className="font-medium hover:text-brand">{s.name}</Link></td><td className="py-3 text-mist">{s.duration}</td><td className="py-3 text-right font-semibold">{formatTRY(s.priceFrom)}</td></tr>)}
              </tbody>
            </table>
            <p className="mt-4 text-xs text-mist">Prices include VAT and are reviewed every January. Tests and procedures are quoted separately.</p>
          </div>
        </div>
      </section>
      <section className="container-x grid gap-6 py-20 md:grid-cols-2">
        <div className="card p-8"><CreditCard className="h-7 w-7 text-brand" aria-hidden="true" /><h3 className="mt-4 text-xl font-bold">Payment options</h3><p className="mt-2 text-ink-soft">Cash, all major cards and contactless. Installments of up to 6 months on treatment plans over ₺10,000.</p></div>
        <div className="card p-8"><Wallet className="h-7 w-7 text-brand" aria-hidden="true" /><h3 className="mt-4 text-xl font-bold">Written estimates</h3><p className="mt-2 text-ink-soft">Before any test or procedure not fully covered, you get a written estimate to approve. No surprise bills.</p></div>
      </section>
      <CtaBand />
    </>
  );
}
