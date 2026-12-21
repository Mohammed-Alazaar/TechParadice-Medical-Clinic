import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Award, CalendarDays, GraduationCap, Languages, Star } from "lucide-react";
import { doctors, getDoctor, getService } from "@/lib/data";
import { CtaBand, DoctorCard, DoctorPortrait, JsonLd } from "@/components/ui";
import { getNonce } from "@/lib/nonce";

const week = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function generateStaticParams() {
  return doctors.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: PageProps<"/doctors/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const d = getDoctor(slug);
  return d ? { title: `${d.name}, ${d.specialty}`, description: d.bio } : { title: "Doctor not found" };
}

export default async function DoctorPage({ params }: PageProps<"/doctors/[slug]">) {
  const { slug } = await params;
  const doctor = getDoctor(slug);
  if (!doctor) notFound();
  const service = getService(doctor.serviceSlug);
  const others = doctors.filter((d) => d.slug !== doctor.slug).slice(0, 4);
  const nonce = await getNonce();

  return (
    <>
      <section className="container-x py-14">
        <nav aria-label="Breadcrumb" className="mb-8 text-xs text-mist">
          <ol className="flex gap-1.5"><li><Link href="/" className="hover:text-ink">Home</Link></li><li>/</li><li><Link href="/doctors" className="hover:text-ink">Doctors</Link></li><li>/</li><li aria-current="page" className="text-ink">{doctor.name}</li></ol>
        </nav>
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <DoctorPortrait doctor={doctor} size="lg" />
          </div>
          <div className="lg:col-span-8">
            <p className="eyebrow">{doctor.specialty}</p>
            <h1 className="mt-3 text-5xl font-extrabold">{doctor.name}</h1>
            <p className="mt-2 text-lg text-ink-soft">{doctor.title}</p>
            <div className="mt-5 flex flex-wrap gap-2 text-sm">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5"><Star className="h-4 w-4 fill-amber text-amber" aria-hidden="true" /> {doctor.rating.toFixed(1)} · {doctor.reviews} reviews</span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5"><Award className="h-4 w-4 text-brand" aria-hidden="true" /> {doctor.years} years experience</span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5"><Languages className="h-4 w-4 text-brand" aria-hidden="true" /> {doctor.languages.join(", ")}</span>
            </div>
            <p className="mt-8 max-w-2xl text-lg text-ink-soft">{doctor.bio}</p>

            <div className="mt-10 grid gap-5 md:grid-cols-2">
              <div className="card p-6">
                <h2 className="flex items-center gap-2 text-lg font-bold"><GraduationCap className="h-5 w-5 text-brand" aria-hidden="true" /> Education</h2>
                <ul className="mt-4 space-y-2 text-sm text-ink-soft">{doctor.education.map((e) => <li key={e}>{e}</li>)}</ul>
              </div>
              <div className="card p-6">
                <h2 className="text-lg font-bold">Clinical focus</h2>
                <ul className="mt-4 flex flex-wrap gap-2">{doctor.focus.map((f) => <li key={f} className="rounded-full bg-brand-soft px-3 py-1 text-sm text-brand-deep">{f}</li>)}</ul>
                <h2 className="mt-6 flex items-center gap-2 text-lg font-bold"><CalendarDays className="h-5 w-5 text-brand" aria-hidden="true" /> Clinic days</h2>
                <ul className="mt-3 grid grid-cols-6 gap-1.5 text-center text-xs font-semibold">
                  {week.map((d) => {
                    const on = doctor.availability.includes(d);
                    return <li key={d} className={`rounded-lg py-2 ${on ? "bg-ink text-mint" : "bg-sand text-mist line-through"}`}><span className="sr-only">{on ? "Available" : "Not available"} </span>{d}</li>;
                  })}
                </ul>
              </div>
            </div>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link href={`/book?service=${doctor.serviceSlug}&doctor=${doctor.slug}`} className="btn-primary !px-7 !py-4">Book an appointment <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
              {service && <Link href={`/services/${service.slug}`} className="btn-ghost !px-7 !py-4">About {service.name}</Link>}
            </div>
          </div>
        </div>
      </section>
      <section className="border-t border-ink/8 bg-white py-20">
        <div className="container-x">
          <h2 className="mb-10 text-3xl font-extrabold">Other Aster doctors</h2>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">{others.map((d) => <DoctorCard key={d.slug} doctor={d} />)}</div>
        </div>
      </section>
      <CtaBand />
      <JsonLd nonce={nonce} data={{ "@context": "https://schema.org", "@type": "Physician", name: doctor.name, medicalSpecialty: doctor.specialty, knowsLanguage: doctor.languages, aggregateRating: { "@type": "AggregateRating", ratingValue: doctor.rating, reviewCount: doctor.reviews } }} />
    </>
  );
}
