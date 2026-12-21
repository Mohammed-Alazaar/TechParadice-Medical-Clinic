import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check, Clock, Wallet } from "lucide-react";
import { doctorsFor, formatTRY, getService, services } from "@/lib/data";
import { CtaBand, DoctorCard, JsonLd, PageHero, ServiceCard } from "@/components/ui";
import { ServiceIcon } from "@/components/Icon";
import { getNonce } from "@/lib/nonce";

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/services/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const s = getService(slug);
  return s ? { title: s.name, description: s.summary } : { title: "Service not found" };
}

export default async function ServicePage({ params }: PageProps<"/services/[slug]">) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) notFound();
  const team = doctorsFor(service.slug);
  const related = services.filter((s) => s.slug !== service.slug).slice(0, 3);
  const nonce = await getNonce();

  return (
    <>
      <PageHero
        eyebrow={service.name}
        title={service.summary}
        crumbs={[{ href: "/services", label: "Services" }, { href: `/services/${service.slug}`, label: service.name }]}
      >
        <div className="flex flex-wrap items-center gap-3">
          <Link href={`/book?service=${service.slug}`} className="btn-primary">Book {service.name} <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
          <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm text-ink-soft"><Clock className="h-4 w-4 text-brand" aria-hidden="true" /> {service.duration}</span>
          <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm text-ink-soft"><Wallet className="h-4 w-4 text-brand" aria-hidden="true" /> From {formatTRY(service.priceFrom)}</span>
        </div>
      </PageHero>

      <section className="container-x grid gap-14 py-20 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h2 className="text-3xl font-extrabold">About this service</h2>
          <p className="mt-4 text-lg text-ink-soft">{service.description}</p>

          <h3 className="mt-12 text-xl font-bold">What we treat and offer</h3>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {service.treatments.map((t) => (
              <li key={t} className="flex items-start gap-3 rounded-xl bg-white px-4 py-3 text-[15px]">
                <Check className="mt-1 h-4 w-4 shrink-0 text-brand" aria-hidden="true" /> {t}
              </li>
            ))}
          </ul>

          <h3 className="mt-12 text-xl font-bold">What to expect</h3>
          <ol className="mt-5 space-y-4">
            {service.whatToExpect.map((w, i) => (
              <li key={w.title} className="flex gap-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink font-display font-bold text-mint">{i + 1}</span>
                <div>
                  <p className="font-semibold">{w.title}</p>
                  <p className="text-ink-soft">{w.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <aside className="lg:col-span-5">
          <div className="sticky top-32 overflow-hidden rounded-3xl bg-ink p-8 text-white">
            <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-mint text-ink">
              <ServiceIcon name={service.icon} className="h-7 w-7" />
            </span>
            <h2 className="mt-6 text-2xl font-extrabold">Book {service.name}</h2>
            <p className="mt-2 text-white/60">Online booking takes under a minute. Most insurance plans accepted.</p>
            <dl className="mt-6 space-y-3 border-t border-white/10 pt-6 text-sm">
              <div className="flex justify-between"><dt className="text-white/60">Typical visit</dt><dd>{service.duration}</dd></div>
              <div className="flex justify-between"><dt className="text-white/60">Self-pay from</dt><dd>{formatTRY(service.priceFrom)}</dd></div>
              <div className="flex justify-between"><dt className="text-white/60">Video available</dt><dd>{["telehealth", "family-medicine", "neurology", "dermatology"].includes(service.slug) ? "Yes" : "Follow-ups"}</dd></div>
            </dl>
            <Link href={`/book?service=${service.slug}`} className="btn mt-8 w-full bg-mint text-ink hover:bg-white">Choose a time</Link>
            <a href="tel:+900000000000" className="mt-3 block text-center text-sm text-white/60 hover:text-white">or call +90 000 000 00 00</a>
          </div>
        </aside>
      </section>

      {team.length > 0 && (
        <section className="border-y border-ink/8 bg-white py-20">
          <div className="container-x">
            <h2 className="mb-10 text-3xl font-extrabold">Your {service.name.toLowerCase()} team</h2>
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {team.map((d) => <DoctorCard key={d.slug} doctor={d} />)}
            </div>
          </div>
        </section>
      )}

      <section className="container-x py-20">
        <h2 className="mb-10 text-3xl font-extrabold">Related services</h2>
        <div className="grid gap-5 md:grid-cols-3">
          {related.map((s) => <ServiceCard key={s.slug} service={s} />)}
        </div>
      </section>
      <CtaBand />
      <JsonLd
        nonce={nonce}
        data={{ "@context": "https://schema.org", "@type": "MedicalProcedure", name: service.name, description: service.description }}
      />
    </>
  );
}
