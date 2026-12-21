import type { Metadata } from "next";
import Link from "next/link";
import { Accessibility, Bus, ClipboardList, Coffee, Download, FileText, Languages, SquareParking, TrainFront, Wifi } from "lucide-react";
import { clinic } from "@/lib/data";
import { CtaBand, PageHero, SectionHead } from "@/components/ui";

export const metadata: Metadata = { title: "Patient guide", description: "Everything you need for your visit to Aster Medical Clinic: what to bring, forms, getting here, and your rights." };

const bring = ["Photo ID or passport", "Insurance card or policy number", "List of current medications and doses", "Previous test results or doctor letters", "Glasses or hearing aids if you use them"];
const forms = [
  { t: "New patient registration", s: "PDF · 2 pages" },
  { t: "Medical history questionnaire", s: "PDF · 4 pages" },
  { t: "Consent for treatment of a minor", s: "PDF · 1 page" },
  { t: "Medical records request (KVKK)", s: "PDF · 1 page" },
];

export default function PatientsPage() {
  return (
    <>
      <PageHero eyebrow="Patient guide" title="Everything you need for a smooth visit." intro="What to bring, forms you can fill in before you arrive, how to get here and what to expect on the day." crumbs={[{ href: "/patients", label: "Patient guide" }]} />
      <section className="container-x grid gap-6 py-20 lg:grid-cols-3">
        <div className="card p-8 lg:col-span-2">
          <ClipboardList className="h-7 w-7 text-brand" aria-hidden="true" />
          <h2 className="mt-4 text-2xl font-bold">Your first visit</h2>
          <ol className="mt-6 grid gap-5 sm:grid-cols-3">
            {[["Arrive 10 min early", "Check in at reception on the ground floor."], ["Meet your nurse", "Height, weight and blood pressure before you see the doctor."], ["See your doctor", "A full 25-minute consultation, then a written plan."]].map(([t, b], i) => (
              <li key={t}><span className="font-display text-3xl font-extrabold text-brand">0{i + 1}</span><p className="mt-1 font-semibold">{t}</p><p className="text-sm text-ink-soft">{b}</p></li>
            ))}
          </ol>
          <h3 className="mt-10 text-lg font-bold">What to bring</h3>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">{bring.map((b) => <li key={b} className="rounded-xl bg-sand px-4 py-2.5 text-sm">{b}</li>)}</ul>
        </div>
        <div className="card p-8">
          <FileText className="h-7 w-7 text-brand" aria-hidden="true" />
          <h2 className="mt-4 text-2xl font-bold">Forms</h2>
          <p className="mt-2 text-sm text-ink-soft">Save time by filling these in before you arrive. Returning patients can complete them in the portal.</p>
          <ul className="mt-6 space-y-2">
            {forms.map((f) => (
              <li key={f.t} className="flex items-center justify-between gap-3 rounded-xl border border-ink/10 px-4 py-3">
                <div><p className="text-sm font-semibold">{f.t}</p><p className="text-xs text-mist">{f.s}</p></div>
                <Download className="h-4 w-4 text-brand" aria-label="Download" />
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="border-y border-ink/8 bg-white py-20">
        <div className="container-x grid gap-14 lg:grid-cols-2">
          <div>
            <SectionHead eyebrow="Getting here" title="In the heart of Çankaya." />
            <address className="not-italic text-lg">{clinic.address.district}, {clinic.address.city}<br /><span className="text-sm text-mist">Placeholder location for this demo clinic</span></address>
            <ul className="mt-8 space-y-4 text-ink-soft">
              <li className="flex gap-3"><TrainFront className="h-5 w-5 shrink-0 text-brand" aria-hidden="true" />Central Çankaya, close to metro and bus lines</li>
              <li className="flex gap-3"><Bus className="h-5 w-5 shrink-0 text-brand" aria-hidden="true" />Several city bus routes stop nearby</li>
              <li className="flex gap-3"><SquareParking className="h-5 w-5 shrink-0 text-brand" aria-hidden="true" />Free underground patient parking, validate at reception</li>
            </ul>
          </div>
          <div>
            <SectionHead eyebrow="Facilities" title="Comfortable, accessible, calm." />
            <ul className="grid grid-cols-2 gap-3">
              {[[Accessibility, "Step-free access & lifts"], [Languages, "Interpreters on request"], [Wifi, "Free guest Wi-Fi"], [Coffee, "Café & family room"]].map(([I, t]) => {
                const Ico = I as typeof Wifi;
                return <li key={t as string} className="flex items-center gap-3 rounded-2xl bg-sand p-5 text-sm font-medium"><Ico className="h-5 w-5 text-brand" aria-hidden="true" />{t as string}</li>;
              })}
            </ul>
          </div>
        </div>
      </section>
      <section className="container-x py-20">
        <SectionHead eyebrow="Your rights" title="Patient rights & responsibilities." />
        <div className="grid gap-6 md:grid-cols-2">
          <div className="card p-8"><h3 className="text-lg font-bold">You have the right to</h3><ul className="mt-4 list-disc space-y-2 pl-5 text-ink-soft"><li>Respectful care, free from discrimination</li><li>Clear information about your diagnosis and options</li><li>Privacy and confidentiality of your records</li><li>A copy of your medical records</li><li>A second opinion, and to refuse treatment</li></ul></div>
          <div className="card p-8"><h3 className="text-lg font-bold">We ask that you</h3><ul className="mt-4 list-disc space-y-2 pl-5 text-ink-soft"><li>Give accurate health information</li><li>Arrive on time, or give 12 hours&apos; notice to cancel</li><li>Treat staff and other patients with respect</li><li>Tell us if something isn&apos;t working, <Link href="/contact" className="text-brand underline">we want to know</Link></li></ul></div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
