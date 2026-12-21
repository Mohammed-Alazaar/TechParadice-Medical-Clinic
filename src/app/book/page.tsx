import type { Metadata } from "next";
import { Clock, Phone, ShieldCheck } from "lucide-react";
import { doctors, services, timeSlots } from "@/lib/data";
import { BookingForm } from "./BookingForm";

export const metadata: Metadata = {
  title: "Book an appointment",
  description: "Book an in-person or video appointment at Aster Medical Clinic in under a minute.",
};

export default async function BookPage({ searchParams }: PageProps<"/book">) {
  const sp = await searchParams;
  const pick = (v: string | string[] | undefined) => (typeof v === "string" ? v.slice(0, 60) : "");
  const service = services.some((s) => s.slug === pick(sp.service)) ? pick(sp.service) : "";
  const doctor = doctors.some((d) => d.slug === pick(sp.doctor)) ? pick(sp.doctor) : "";

  return (
    <section className="container-x grid gap-12 py-14 lg:grid-cols-12">
      <div className="lg:col-span-4">
        <p className="eyebrow">Book online</p>
        <h1 className="mt-4 text-4xl font-extrabold sm:text-5xl">Book your visit in under a minute.</h1>
        <p className="mt-4 text-ink-soft">Choose a service, pick a time that suits you and you&apos;re done. You&apos;ll get an instant confirmation and a reminder the day before.</p>
        <ul className="mt-8 space-y-4 text-sm">
          <li className="flex gap-3"><Clock className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden="true" /><span><strong>Same-day slots</strong> in family medicine and pediatrics.</span></li>
          <li className="flex gap-3"><ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden="true" /><span><strong>Your data is protected.</strong> Encrypted in transit, never shared, never used for marketing.</span></li>
          <li className="flex gap-3"><Phone className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden="true" /><span>Prefer to talk? Call <a href="tel:+900000000000" className="font-semibold text-brand">+90 000 000 00 00</a>.</span></li>
        </ul>
        <div className="mt-8 rounded-2xl border border-coral/30 bg-coral-soft p-5 text-sm text-[#7d2a1c]">
          <strong>Medical emergency?</strong> Don&apos;t book online. Call <a href="tel:112" className="font-bold underline">112</a> or go to the nearest emergency department.
        </div>
      </div>
      <div className="lg:col-span-8">
        <BookingForm
          services={services.map((s) => ({ slug: s.slug, name: s.name, icon: s.icon, duration: s.duration }))}
          doctors={doctors.map((d) => ({ slug: d.slug, name: d.name, serviceSlug: d.serviceSlug, availability: d.availability, initials: d.initials }))}
          slots={timeSlots}
          initialService={service}
          initialDoctor={doctor}
        />
      </div>
    </section>
  );
}
