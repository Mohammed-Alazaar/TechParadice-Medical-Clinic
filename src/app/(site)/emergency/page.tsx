import type { Metadata } from "next";
import Link from "next/link";
import { Ambulance, Bandage, Phone, Siren, Thermometer } from "lucide-react";

export const metadata: Metadata = { title: "Urgent & emergency care", description: "When to call 112, when to visit Aster urgent care, and when to book a regular appointment." };

const tiers = [
  {
    icon: Siren, tone: "bg-coral text-white", label: "Call 112 now",
    items: ["Chest pain or pressure", "Difficulty breathing", "Signs of stroke: face drooping, arm weakness, speech problems", "Severe bleeding", "Loss of consciousness or seizure", "Severe allergic reaction"],
  },
  {
    icon: Bandage, tone: "bg-amber text-ink", label: "Aster urgent care, walk in today",
    items: ["Sprains, minor fractures and cuts needing stitches", "High fever that won't come down", "Ear, throat or urinary infections", "Minor burns", "Asthma flare not responding to your inhaler"],
  },
  {
    icon: Thermometer, tone: "bg-brand text-white", label: "Book a regular or video appointment",
    items: ["Ongoing or mild symptoms", "Prescription renewals", "Test result reviews", "Check-ups and vaccinations"],
  },
];

export default function EmergencyPage() {
  return (
    <>
      <section className="bg-coral text-white">
        <div className="container-x flex flex-col items-start justify-between gap-6 py-10 md:flex-row md:items-center">
          <div className="flex items-center gap-4"><Ambulance className="h-10 w-10" aria-hidden="true" /><div><p className="font-display text-2xl font-extrabold">Life-threatening emergency?</p><p className="text-white/85">Don&apos;t wait. Call emergency services immediately.</p></div></div>
          <a href="tel:112" className="btn bg-white !px-8 !py-4 text-lg text-coral hover:bg-ink hover:text-white"><Phone className="h-5 w-5" aria-hidden="true" /> Call 112</a>
        </div>
      </section>
      <section className="container-x py-16">
        <p className="eyebrow">Urgent & emergency</p>
        <h1 className="mt-4 max-w-3xl text-4xl font-extrabold sm:text-5xl">Know where to go, fast.</h1>
        <p className="mt-4 max-w-2xl text-lg text-ink-soft">Aster urgent care is open 7 days a week for problems that need attention today but aren&apos;t life-threatening. No appointment needed.</p>
        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {tiers.map(({ icon: I, tone, label, items }) => (
            <div key={label} className="card overflow-hidden">
              <div className={`flex items-center gap-3 px-6 py-5 ${tone}`}><I className="h-6 w-6" aria-hidden="true" /><h2 className="font-display text-lg font-bold">{label}</h2></div>
              <ul className="space-y-2.5 p-6 text-[15px] text-ink-soft">{items.map((i) => <li key={i} className="flex gap-2"><span aria-hidden="true">·</span>{i}</li>)}</ul>
            </div>
          ))}
        </div>
        <div className="mt-12 grid gap-5 md:grid-cols-2">
          <div className="rounded-3xl bg-ink p-8 text-white"><h2 className="text-2xl font-bold">Urgent care hours</h2><dl className="mt-5 space-y-2 text-white/75"><div className="flex justify-between"><dt>Mon–Fri</dt><dd>08:00 – 20:00</dd></div><div className="flex justify-between"><dt>Saturday</dt><dd>09:00 – 17:00</dd></div><div className="flex justify-between"><dt>Sunday</dt><dd>10:00 – 16:00</dd></div></dl></div>
          <div className="card p-8"><h2 className="text-2xl font-bold">Not sure?</h2><p className="mt-2 text-ink-soft">Call our nurse line on <a href="tel:+900000000000" className="font-semibold text-brand">+90 000 000 00 00</a>. A nurse will tell you where to go.</p><Link href="/book" className="btn-primary mt-6">Book an appointment</Link></div>
        </div>
      </section>
    </>
  );
}
