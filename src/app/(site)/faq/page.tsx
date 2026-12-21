import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { faqs } from "@/lib/data";
import { JsonLd, PageHero } from "@/components/ui";
import { getNonce } from "@/lib/nonce";

export const metadata: Metadata = { title: "FAQ", description: "Answers to common questions about appointments, insurance, your visit and privacy at Aster Medical Clinic." };

export default async function FaqPage() {
  const nonce = await getNonce();
  return (
    <>
      <PageHero eyebrow="FAQ" title="Questions, answered." intro="Can't find what you're looking for? Call us or send a message, we reply within one working day." crumbs={[{ href: "/faq", label: "FAQ" }]} />
      <section className="container-x grid gap-12 py-20 lg:grid-cols-12">
        <nav aria-label="FAQ categories" className="lg:col-span-3">
          <ul className="sticky top-32 space-y-1">
            {faqs.map((c) => <li key={c.category}><a href={`#${c.category.replace(/\W+/g, "-").toLowerCase()}`} className="block rounded-xl px-4 py-2.5 text-sm font-medium text-ink-soft hover:bg-white hover:text-ink">{c.category}</a></li>)}
          </ul>
        </nav>
        <div className="space-y-14 lg:col-span-9">
          {faqs.map((c) => (
            <div key={c.category} id={c.category.replace(/\W+/g, "-").toLowerCase()} className="scroll-mt-32">
              <h2 className="mb-5 text-2xl font-extrabold">{c.category}</h2>
              <div className="space-y-3">
                {c.items.map((f) => (
                  <details key={f.q} className="card group p-0 open:border-brand/30">
                    <summary className="flex items-center justify-between gap-4 px-6 py-5 font-semibold">
                      {f.q}
                      <ChevronDown className="h-5 w-5 shrink-0 text-brand transition group-open:rotate-180" aria-hidden="true" />
                    </summary>
                    <p className="px-6 pb-6 text-ink-soft">{f.a}</p>
                  </details>
                ))}
              </div>
            </div>
          ))}
          <div className="rounded-3xl bg-ink p-8 text-white">
            <h2 className="text-2xl font-bold">Still have a question?</h2>
            <p className="mt-2 text-white/60">Our patient team is here Monday to Saturday.</p>
            <Link href="/contact" className="btn mt-6 bg-mint text-ink hover:bg-white">Contact us</Link>
          </div>
        </div>
      </section>
      <JsonLd nonce={nonce} data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.flatMap((c) => c.items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } }))) }} />
    </>
  );
}
