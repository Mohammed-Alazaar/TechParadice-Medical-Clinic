import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import type { Doctor, Service } from "@/lib/data";
import { formatTRY } from "@/lib/data";
import { ServiceIcon } from "./Icon";

export function PageHero({ eyebrow, title, intro, children, crumbs }: {
  eyebrow: string; title: React.ReactNode; intro?: string; children?: React.ReactNode; crumbs?: { href: string; label: string }[];
}) {
  return (
    <section className="relative overflow-hidden border-b border-ink/8">
      <div className="grid-lines absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent)]" aria-hidden="true" />
      <div className="container-x relative py-16 sm:py-20">
        {crumbs ? (
          <nav aria-label="Breadcrumb" className="mb-6 text-xs text-mist">
            <ol className="flex flex-wrap items-center gap-1.5">
              <li><Link href="/" className="hover:text-ink">Home</Link></li>
              {crumbs.map((c) => (
                <li key={c.href} className="flex items-center gap-1.5">
                  <span aria-hidden="true">/</span>
                  <Link href={c.href} className="hover:text-ink">{c.label}</Link>
                </li>
              ))}
            </ol>
          </nav>
        ) : null}
        <p className="eyebrow animate-rise">{eyebrow}</p>
        <h1 className="mt-4 max-w-4xl animate-rise text-4xl font-extrabold sm:text-6xl">{title}</h1>
        {intro ? <p className="mt-5 max-w-2xl animate-rise text-lg text-ink-soft">{intro}</p> : null}
        {children ? <div className="mt-8 animate-rise">{children}</div> : null}
      </div>
    </section>
  );
}

export function SectionHead({ eyebrow, title, intro, action, light }: {
  eyebrow: string; title: React.ReactNode; intro?: string; action?: { href: string; label: string }; light?: boolean;
}) {
  return (
    <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
      <div className="max-w-2xl">
        <p className={`eyebrow ${light ? "!text-mint before:!bg-mint" : ""}`}>{eyebrow}</p>
        <h2 className={`mt-4 text-3xl font-extrabold sm:text-5xl ${light ? "text-white" : ""}`}>{title}</h2>
        {intro ? <p className={`mt-4 text-lg ${light ? "text-white/65" : "text-ink-soft"}`}>{intro}</p> : null}
      </div>
      {action ? (
        <Link href={action.href} className={`group inline-flex shrink-0 items-center gap-2 text-sm font-semibold ${light ? "text-mint" : "text-brand"}`}>
          {action.label} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden="true" />
        </Link>
      ) : null}
    </div>
  );
}

export function ServiceCard({ service }: { service: Service }) {
  return (
    <Link href={`/services/${service.slug}`} className="card group relative flex h-full flex-col p-7 transition duration-300 hover:-translate-y-1 hover:border-brand/30 hover:shadow-xl hover:shadow-ink/5">
      <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-brand transition group-hover:bg-brand group-hover:text-white">
        <ServiceIcon name={service.icon} className="h-6 w-6" />
      </span>
      <h3 className="mt-6 text-xl font-bold">{service.name}</h3>
      <p className="mt-2 flex-1 text-[15px] text-ink-soft">{service.summary}</p>
      <div className="mt-6 flex items-center justify-between border-t border-ink/8 pt-4 text-sm">
        <span className="text-mist">From <span className="font-semibold text-ink">{formatTRY(service.priceFrom)}</span></span>
        <ArrowRight className="h-4 w-4 text-brand transition group-hover:translate-x-1" aria-hidden="true" />
      </div>
    </Link>
  );
}

const tones = {
  teal: "bg-brand-soft text-brand-deep",
  sand: "bg-sand-2 text-ink",
  ink: "bg-ink text-mint",
  coral: "bg-coral-soft text-[#a63a28]",
  amber: "bg-[#fdf0d5] text-[#8a5a00]",
} as const;

export function DoctorPortrait({ doctor, size = "md" }: { doctor: Doctor; size?: "md" | "lg" }) {
  return (
    <div className={`relative flex items-end justify-center overflow-hidden ${tones[doctor.tone]} ${size === "lg" ? "aspect-[4/5] rounded-3xl" : "aspect-[4/3.4] rounded-2xl"}`}>
      <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full opacity-[0.18]" aria-hidden="true">
        <circle cx="160" cy="40" r="60" fill="currentColor" />
        <circle cx="30" cy="180" r="40" fill="currentColor" />
      </svg>
      <svg viewBox="0 0 200 170" className={`relative ${size === "lg" ? "mb-14 w-full" : "w-[70%]"}`} aria-hidden="true">
        <circle cx="100" cy="62" r="38" fill="currentColor" opacity="0.9" />
        <path d="M24 170c4-44 38-68 76-68s72 24 76 68z" fill="currentColor" opacity="0.9" />
        <path d="M80 104l20 30 20-30" fill="none" stroke="white" strokeWidth="4" strokeLinejoin="round" opacity="0.8" />
      </svg>
      <span className={`absolute left-4 top-4 font-display font-extrabold ${size === "lg" ? "text-5xl" : "text-3xl"}`}>{doctor.initials}</span>
    </div>
  );
}

export function DoctorCard({ doctor }: { doctor: Doctor }) {
  return (
    <Link href={`/doctors/${doctor.slug}`} className="group block">
      <DoctorPortrait doctor={doctor} />
      <div className="mt-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold group-hover:text-brand">{doctor.name}</h3>
          <p className="text-sm text-ink-soft">{doctor.title}</p>
        </div>
        <span className="mt-1 inline-flex shrink-0 items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-semibold">
          <Star className="h-3.5 w-3.5 fill-amber text-amber" aria-hidden="true" /> {doctor.rating.toFixed(1)}
        </span>
      </div>
      <p className="mt-2 text-xs text-mist">{doctor.years} yrs experience · {doctor.languages.join(", ")}</p>
    </Link>
  );
}

export function CtaBand() {
  return (
    <section className="container-x py-20">
      <div className="relative overflow-hidden rounded-[2rem] bg-ink px-8 py-14 sm:px-14">
        <div className="grid-lines-dark absolute inset-0" aria-hidden="true" />
        <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full border-[40px] border-mint/10" aria-hidden="true" />
        <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <h2 className="text-3xl font-extrabold text-white sm:text-4xl">Ready when you are.</h2>
            <p className="mt-3 text-white/65">Book online in under a minute. Same-day appointments in family medicine and pediatrics, every day.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/book" className="btn bg-mint text-ink hover:bg-white">Book an appointment</Link>
            <a href="tel:+900000000000" className="btn border border-white/20 text-white hover:bg-white/10">Call +90 000 000 00 00</a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function JsonLd({ data, nonce }: { data: object; nonce?: string }) {
  // Escape "<" so the JSON can never close the script tag (XSS-safe JSON-LD).
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" nonce={nonce} dangerouslySetInnerHTML={{ __html: json }} />;
}
