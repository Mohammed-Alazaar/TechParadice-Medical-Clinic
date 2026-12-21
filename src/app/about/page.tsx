import type { Metadata } from "next";
import { Award, HeartHandshake, Leaf, Users } from "lucide-react";
import { doctors, stats } from "@/lib/data";
import { CtaBand, DoctorCard, PageHero, SectionHead } from "@/components/ui";

export const metadata: Metadata = { title: "About us", description: "Independent, doctor-led and patient-first since 2009. The story and values behind Aster Medical Clinic." };

const values = [
  { icon: HeartHandshake, t: "Time is care", b: "Longer appointments lead to better diagnoses and fewer repeat visits. We protect that time." },
  { icon: Users, t: "One team", b: "Specialists and family doctors meet weekly to review shared patients." },
  { icon: Award, t: "Evidence first", b: "Every protocol is reviewed yearly against current international guidelines." },
  { icon: Leaf, t: "Honest pricing", b: "Clear prices published online and written estimates before treatment." },
];

const timeline = [
  { y: "2009", t: "Founded", b: "Dr. Elif Arslan opens a two-room family practice on Tunalı Hilmi." },
  { y: "2014", t: "Specialists join", b: "Cardiology, pediatrics and women's health move in under one roof." },
  { y: "2018", t: "In-house lab", b: "Same-day blood tests and imaging, results to patients within 24 hours." },
  { y: "2021", t: "Telehealth", b: "Secure video visits launch, now 1 in 5 of all appointments." },
  { y: "2026", t: "New digital portal", b: "Results, prescriptions and messaging in one secure patient portal." },
];

export default function AboutPage() {
  return (
    <>
      <PageHero eyebrow="About Aster" title={<>Doctor-led, independent,<br />and built around patients.</>} intro="Aster started with a simple observation: patients felt rushed, and doctors did too. Seventeen years later, time is still the thing we protect most." crumbs={[{ href: "/about", label: "About" }]} />
      <section className="container-x grid gap-14 py-20 lg:grid-cols-2">
        <div>
          <h2 className="text-3xl font-extrabold">Our mission</h2>
          <p className="mt-4 text-lg text-ink-soft">To give every patient the time, clarity and continuity they would want for their own family. That means appointments long enough to listen, doctors who explain, and one shared record so nothing falls through the gaps.</p>
          <p className="mt-4 text-lg text-ink-soft">We are independently owned by our doctors. No investor targets, no pressure to over-test. Just good medicine.</p>
        </div>
        <dl className="grid grid-cols-2 gap-4">
          {stats.map((s) => (
            <div key={s.label} className="card p-6"><dd className="font-display text-4xl font-extrabold text-brand">{s.value}</dd><dt className="mt-1 text-sm text-ink-soft">{s.label}</dt></div>
          ))}
        </dl>
      </section>
      <section className="bg-ink py-20 text-white">
        <div className="container-x">
          <SectionHead light eyebrow="Our values" title="What we stand for." />
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {values.map(({ icon: I, t, b }) => (
              <div key={t} className="rounded-3xl border border-white/10 p-7"><I className="h-7 w-7 text-mint" aria-hidden="true" /><h3 className="mt-5 text-xl font-bold">{t}</h3><p className="mt-2 text-sm text-white/60">{b}</p></div>
            ))}
          </div>
        </div>
      </section>
      <section className="container-x py-20">
        <SectionHead eyebrow="Our story" title="Seventeen years on Tunalı Hilmi." />
        <ol className="relative border-l border-ink/15 pl-8">
          {timeline.map((e) => (
            <li key={e.y} className="relative pb-10 last:pb-0">
              <span className="absolute -left-[41px] top-1 flex h-5 w-5 items-center justify-center rounded-full border-4 border-sand bg-brand" aria-hidden="true" />
              <p className="font-display text-sm font-bold text-brand">{e.y}</p>
              <h3 className="text-xl font-bold">{e.t}</h3>
              <p className="text-ink-soft">{e.b}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="border-y border-ink/8 bg-white py-20">
        <div className="container-x">
          <SectionHead eyebrow="Leadership" title="The people behind Aster." action={{ href: "/doctors", label: "Meet all doctors" }} />
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">{doctors.slice(0, 4).map((d) => <DoctorCard key={d.slug} doctor={d} />)}</div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
