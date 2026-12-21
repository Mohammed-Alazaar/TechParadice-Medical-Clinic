import Link from "next/link";
import {
  ArrowRight, BadgeCheck, CalendarCheck, Clock, FlaskConical, HeartHandshake, Languages, Quote,
  ShieldCheck, Siren, Star, Timer, Video,
} from "lucide-react";
import { articles, doctors, formatDate, insurers, services, stats, testimonials } from "@/lib/data";
import { CtaBand, DoctorCard, DoctorPortrait, SectionHead, ServiceCard } from "@/components/ui";

const quick = [
  { href: "/book", icon: CalendarCheck, title: "Book a visit", body: "Real-time availability, confirmed in seconds." },
  { href: "/services/telehealth", icon: Video, title: "Video consult", body: "See a doctor from home, today." },
  { href: "/portal", icon: FlaskConical, title: "Test results", body: "View results and doctor notes in the portal." },
  { href: "/emergency", icon: Siren, title: "Urgent care", body: "Walk-in urgent care, 7 days a week." },
];

const reasons = [
  { icon: Timer, title: "Time to talk", body: "25-minute appointments as standard, never a rushed 7." },
  { icon: HeartHandshake, title: "One team, one record", body: "Family doctors and specialists share your notes, so you tell your story once." },
  { icon: Languages, title: "Care in your language", body: "Every doctor consults in English, and many in German, Arabic, French or Russian." },
  { icon: ShieldCheck, title: "Private by design", body: "Encrypted records, KVKK and GDPR compliant, access logged and limited to your care team." },
];

export default function Home() {
  const featured = doctors.slice(0, 4);
  const lead = doctors[0];
  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="grid-lines absolute inset-0 [mask-image:radial-gradient(ellipse_at_top_left,black_30%,transparent_70%)]" aria-hidden="true" />
        <div className="container-x relative grid items-center gap-14 pb-20 pt-14 lg:grid-cols-12 lg:pt-20">
          <div className="lg:col-span-6">
            <p className="inline-flex animate-rise items-center gap-2 rounded-full border border-ink/10 bg-white px-3 py-1.5 text-xs font-medium text-ink-soft">
              <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-60" /><span className="relative inline-flex h-2 w-2 rounded-full bg-brand" /></span>
              Same-day appointments available today
            </p>
            <h1 className="mt-6 animate-rise text-5xl font-extrabold leading-[1.02] sm:text-7xl">
              Unhurried care,<br />
              from people who<br />
              <span className="relative inline-block text-brand">
                know your name.
                <svg viewBox="0 0 300 12" className="absolute -bottom-2 left-0 w-full" aria-hidden="true"><path d="M2 9c60-6 160-8 296-4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity=".35" /></svg>
              </span>
            </h1>
            <p className="mt-7 max-w-xl animate-rise text-lg text-ink-soft">
              Family medicine, twelve specialties, an in-house lab and secure video visits, all under one roof in Çankaya. Book online in under a minute.
            </p>
            <div className="mt-9 flex animate-rise flex-wrap gap-3">
              <Link href="/book" className="btn-primary !px-7 !py-4 text-base">Book an appointment <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
              <Link href="/services" className="btn-ghost !px-7 !py-4 text-base">Explore services</Link>
            </div>
            <dl className="mt-12 flex animate-rise flex-wrap gap-x-10 gap-y-4 text-sm">
              <div className="flex items-center gap-2"><Star className="h-4 w-4 fill-amber text-amber" aria-hidden="true" /><dt className="sr-only">Rating</dt><dd><strong className="text-ink">4.9/5</strong> <span className="text-mist">from 2,100+ reviews</span></dd></div>
              <div className="flex items-center gap-2"><BadgeCheck className="h-4 w-4 text-brand" aria-hidden="true" /><dt className="sr-only">Accreditation</dt><dd className="text-mist"><strong className="text-ink">JCI-standard</strong> processes</dd></div>
              <div className="flex items-center gap-2"><Clock className="h-4 w-4 text-brand" aria-hidden="true" /><dt className="sr-only">Hours</dt><dd className="text-mist"><strong className="text-ink">7 days</strong> a week</dd></div>
            </dl>
          </div>

          {/* Hero visual */}
          <div className="relative lg:col-span-6" aria-hidden="true">
            <div className="relative mx-auto max-w-lg">
              <div className="absolute -inset-6 rounded-[2.5rem] bg-ink" />
              <div className="grid-lines-dark absolute -inset-6 rounded-[2.5rem]" />
              <div className="relative grid grid-cols-5 gap-4 p-2">
                <div className="relative col-span-3 row-span-2">
                  <DoctorPortrait doctor={lead} size="lg" />
                  <div className="absolute inset-x-3 bottom-3 rounded-2xl bg-white/90 px-4 py-3 backdrop-blur">
                    <p className="font-display text-sm font-bold text-ink">{lead.name}</p>
                    <p className="text-xs text-mist">{lead.specialty} · ★ {lead.rating}</p>
                  </div>
                </div>
                <div className="col-span-2 rounded-3xl bg-mint p-5 text-ink">
                  <p className="text-xs font-semibold uppercase tracking-widest opacity-70">Next available</p>
                  <p className="mt-2 font-display text-3xl font-extrabold">Today</p>
                  <p className="font-display text-xl font-bold">14:30</p>
                  <p className="mt-3 text-xs">Family Medicine</p>
                </div>
                <div className="col-span-2 rounded-3xl bg-white/8 p-5 text-white ring-1 ring-white/10">
                  <p className="font-display text-4xl font-extrabold">98<span className="text-mint">%</span></p>
                  <p className="mt-1 text-xs text-white/60">would recommend us to family</p>
                </div>
              </div>
              <div className="absolute -bottom-20 -left-12 hidden w-64 animate-float rounded-2xl bg-white p-4 shadow-2xl shadow-ink/30 sm:block">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand"><FlaskConical className="h-5 w-5" /></span>
                  <div>
                    <p className="text-sm font-semibold text-ink">Lab results ready</p>
                    <p className="text-xs text-mist">Reviewed by Dr. Arslan · 2m ago</p>
                  </div>
                </div>
              </div>
              <div className="absolute -right-6 -top-10 hidden rounded-2xl bg-white px-4 py-3 shadow-2xl shadow-ink/30 [animation-delay:1.5s] sm:block sm:animate-float">
                <p className="text-xs text-mist">Appointment confirmed</p>
                <p className="font-display text-sm font-bold text-ink">AST-7K2M-9QXD ✓</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* QUICK ACTIONS */}
      <section aria-label="Quick actions" className="container-x -mt-4 pb-20">
        <ul className="grid gap-px overflow-hidden rounded-3xl border border-ink/8 bg-ink/8 sm:grid-cols-2 lg:grid-cols-4">
          {quick.map(({ href, icon: I, title, body }) => (
            <li key={href}>
              <Link href={href} className="group flex h-full items-start gap-4 bg-white p-6 transition hover:bg-brand-soft/50">
                <I className="mt-1 h-6 w-6 shrink-0 text-brand" aria-hidden="true" strokeWidth={1.6} />
                <span>
                  <span className="flex items-center gap-2 font-display text-lg font-bold">{title}<ArrowRight className="h-4 w-4 opacity-0 transition group-hover:translate-x-1 group-hover:opacity-100" aria-hidden="true" /></span>
                  <span className="text-sm text-ink-soft">{body}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* SERVICES */}
      <section className="container-x pb-24">
        <SectionHead
          eyebrow="Our services"
          title={<>Twelve specialties.<br />One front door.</>}
          intro="From your child's first vaccine to your heart check at fifty, our teams work together so care feels joined up."
          action={{ href: "/services", label: "All services" }}
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.slice(0, 6).map((s) => <ServiceCard key={s.slug} service={s} />)}
        </div>
      </section>

      {/* WHY + STATS */}
      <section className="relative overflow-hidden bg-ink py-24 text-white">
        <div className="grid-lines-dark absolute inset-0" aria-hidden="true" />
        <div className="container-x relative">
          <SectionHead light eyebrow="Why Aster" title={<>Medicine works better<br />when nobody is rushing.</>} intro="We built Aster around the things patients told us they missed: time, clarity and continuity." />
          <div className="grid gap-px overflow-hidden rounded-3xl bg-white/10 md:grid-cols-2 lg:grid-cols-4">
            {reasons.map(({ icon: I, title, body }) => (
              <div key={title} className="bg-ink p-8">
                <I className="h-7 w-7 text-mint" aria-hidden="true" strokeWidth={1.5} />
                <h3 className="mt-6 text-xl font-bold">{title}</h3>
                <p className="mt-2 text-sm text-white/60">{body}</p>
              </div>
            ))}
          </div>
          <dl className="mt-16 grid grid-cols-2 gap-8 lg:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="border-l border-mint/40 pl-5">
                <dd className="font-display text-5xl font-extrabold">{s.value}</dd>
                <dt className="mt-1 text-sm text-white/60">{s.label}</dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="container-x py-24">
        <SectionHead eyebrow="How it works" title="From booking to better, in three steps." />
        <ol className="grid gap-5 md:grid-cols-3">
          {[
            { n: "01", t: "Book in a minute", b: "Choose a service, doctor and time online, or call us. You'll get an instant confirmation and reminder." },
            { n: "02", t: "See your doctor", b: "In person in Çankaya or by secure video. Tests are usually done the same day, on site." },
            { n: "03", t: "Follow up in the portal", b: "Results, prescriptions, invoices and messages with your doctor, all in one secure place." },
          ].map((s) => (
            <li key={s.n} className="card relative overflow-hidden p-8">
              <span className="font-display text-7xl font-extrabold text-sand-2">{s.n}</span>
              <h3 className="mt-2 text-xl font-bold">{s.t}</h3>
              <p className="mt-2 text-ink-soft">{s.b}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* DOCTORS */}
      <section className="border-y border-ink/8 bg-white py-24">
        <div className="container-x">
          <SectionHead eyebrow="Meet the team" title="Doctors you'll want to see again." action={{ href: "/doctors", label: "All doctors" }} />
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((d) => <DoctorCard key={d.slug} doctor={d} />)}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="container-x py-24">
        <SectionHead eyebrow="Patient stories" title="In their words." />
        <div className="grid gap-5 md:grid-cols-2">
          {testimonials.map((t, i) => (
            <figure key={t.name} className={`rounded-3xl p-8 ${i === 0 ? "bg-brand text-white" : "card"}`}>
              <Quote className={`h-8 w-8 ${i === 0 ? "text-mint" : "text-brand"}`} aria-hidden="true" />
              <blockquote className="mt-4 font-display text-xl font-semibold leading-snug">“{t.quote}”</blockquote>
              <figcaption className={`mt-6 text-sm ${i === 0 ? "text-white/75" : "text-mist"}`}>
                <strong className={i === 0 ? "text-white" : "text-ink"}>{t.name}</strong> · {t.detail}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* INSURANCE */}
      <section className="container-x pb-8">
        <div className="card flex flex-col items-start gap-6 p-8 lg:flex-row lg:items-center">
          <div className="shrink-0 lg:w-64">
            <p className="font-display text-lg font-bold">We work with your insurer</p>
            <Link href="/insurance" className="text-sm font-semibold text-brand">See coverage & prices →</Link>
          </div>
          <ul className="flex flex-wrap gap-2">
            {insurers.map((i) => <li key={i} className="rounded-full border border-ink/10 px-4 py-2 text-sm text-ink-soft">{i}</li>)}
          </ul>
        </div>
      </section>

      {/* BLOG */}
      <section className="container-x py-24">
        <SectionHead eyebrow="Health hub" title="Clear advice from our doctors." action={{ href: "/blog", label: "All articles" }} />
        <div className="grid gap-5 md:grid-cols-3">
          {articles.slice(0, 3).map((a) => (
            <Link key={a.slug} href={`/blog/${a.slug}`} className="card group flex flex-col p-7 transition hover:border-brand/30">
              <span className="text-xs font-semibold uppercase tracking-widest text-brand">{a.category}</span>
              <h3 className="mt-3 text-xl font-bold group-hover:text-brand">{a.title}</h3>
              <p className="mt-2 flex-1 text-sm text-ink-soft">{a.excerpt}</p>
              <p className="mt-6 text-xs text-mist">{a.author} · {formatDate(a.date)} · {a.readMinutes} min read</p>
            </Link>
          ))}
        </div>
      </section>

      <CtaBand />
    </>
  );
}
