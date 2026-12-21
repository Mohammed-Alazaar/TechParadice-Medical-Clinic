import type { Metadata } from "next";
import { Briefcase, GraduationCap, HeartPulse, Timer } from "lucide-react";
import { jobs } from "@/lib/data";
import { PageHero, SectionHead } from "@/components/ui";
import { ApplyForm } from "./ApplyForm";

export const metadata: Metadata = { title: "Careers", description: "Join the team at Aster Medical Clinic. Open roles for physicians, nurses and patient experience staff in Ankara." };

const perks = [
  { icon: Timer, t: "Time to practise well", b: "25-minute appointments. No conveyor-belt medicine." },
  { icon: GraduationCap, t: "Learning budget", b: "₺40,000 a year for courses and conferences." },
  { icon: HeartPulse, t: "Private health cover", b: "For you and your family, from day one." },
  { icon: Briefcase, t: "Flexible rotas", b: "Four-day weeks and school-hour shifts available." },
];

export default function CareersPage() {
  return (
    <>
      <PageHero eyebrow="Careers" title="Do the medicine you trained for." intro="Join a doctor-led clinic where time with patients is protected, teams actually talk to each other, and your growth is funded." crumbs={[{ href: "/careers", label: "Careers" }]} />
      <section className="container-x py-20">
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {perks.map(({ icon: I, t, b }) => <div key={t} className="card p-7"><I className="h-7 w-7 text-brand" aria-hidden="true" /><h3 className="mt-4 text-lg font-bold">{t}</h3><p className="mt-1 text-sm text-ink-soft">{b}</p></div>)}
        </div>
      </section>
      <section className="border-y border-ink/8 bg-white py-20">
        <div className="container-x grid gap-14 lg:grid-cols-2">
          <div>
            <SectionHead eyebrow="Open roles" title={`${jobs.length} positions open.`} />
            <ul className="divide-y divide-ink/8 border-y border-ink/8">
              {jobs.map((j) => (
                <li key={j.title} className="flex flex-wrap items-center justify-between gap-3 py-5">
                  <div><p className="font-display text-lg font-bold">{j.title}</p><p className="text-sm text-mist">{j.team} · {j.location}</p></div>
                  <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand-deep">{j.type}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-2xl font-extrabold">Apply in two minutes</h2>
            <p className="mt-2 text-ink-soft">Tell us who you are. We&apos;ll ask for your CV by secure link if there&apos;s a fit.</p>
            <ApplyForm roles={jobs.map((j) => j.title)} />
          </div>
        </div>
      </section>
    </>
  );
}
