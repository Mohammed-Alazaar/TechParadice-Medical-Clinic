import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageSquare, Phone } from "lucide-react";
import { clinic } from "@/lib/data";
import { PageHero } from "@/components/ui";
import { ContactForm } from "./ContactForm";

export const metadata: Metadata = { title: "Contact", description: "Call, message or visit Aster Medical Clinic in Çankaya, Ankara. Opening hours, directions and contact form." };

export default function ContactPage() {
  return (
    <>
      <PageHero eyebrow="Contact" title="We're here to help." intro="Call, message or drop in. Our patient team replies to every message within one working day." crumbs={[{ href: "/contact", label: "Contact" }]} />
      <section className="container-x grid gap-10 py-16 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          {[
            { icon: Phone, t: "Call us", v: clinic.phone, href: clinic.phoneHref, s: "Mon–Sat, 08:00–20:00" },
            { icon: MessageSquare, t: "WhatsApp", v: clinic.whatsapp, href: "https://wa.me/905325550142", s: "Booking and general questions" },
            { icon: Mail, t: "Email", v: clinic.email, href: `mailto:${clinic.email}`, s: "Reply within one working day" },
          ].map(({ icon: I, t, v, href, s }) => (
            <a key={t} href={href} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="card flex items-center gap-5 p-6 transition hover:border-brand/40">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand"><I className="h-5 w-5" aria-hidden="true" /></span>
              <span><span className="block text-sm text-mist">{t}</span><span className="block font-display text-lg font-bold">{v}</span><span className="block text-xs text-mist">{s}</span></span>
            </a>
          ))}
          <div className="card p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold"><Clock className="h-5 w-5 text-brand" aria-hidden="true" /> Opening hours</h2>
            <dl className="mt-4 space-y-2 text-sm">{clinic.hours.map((h) => <div key={h.day} className="flex justify-between gap-4"><dt className="text-mist">{h.day}</dt><dd className="text-right font-medium">{h.time}</dd></div>)}</dl>
          </div>
          {/* Stylised map: no third-party embed, so no tracking cookies and a strict CSP. */}
          <a href="https://www.openstreetmap.org/search?query=Tunal%C4%B1%20Hilmi%20Caddesi%20Ankara" target="_blank" rel="noopener noreferrer" className="group relative block overflow-hidden rounded-3xl bg-ink p-6 text-white">
            <svg viewBox="0 0 400 200" className="absolute inset-0 h-full w-full opacity-40" aria-hidden="true">
              <g stroke="#5eead4" strokeOpacity=".35" fill="none" strokeWidth="1.5"><path d="M0 60h400M0 140h400M90 0v200M220 0v200M320 0v200M0 200L260 0" /></g>
              <g stroke="#fff" strokeOpacity=".2" strokeWidth="6"><path d="M0 100h400M160 0v200" /></g>
            </svg>
            <span className="relative flex items-start gap-3"><MapPin className="h-6 w-6 shrink-0 text-mint" aria-hidden="true" /><span><span className="block font-display text-lg font-bold">{clinic.address.street}</span><span className="text-sm text-white/60">{clinic.address.district}, {clinic.address.city} {clinic.address.postal}</span><span className="mt-6 block text-sm font-semibold text-mint group-hover:underline">Open in maps ↗</span></span></span>
          </a>
        </div>
        <div className="lg:col-span-7">
          <div className="card p-6 sm:p-10">
            <h2 className="text-2xl font-extrabold">Send us a message</h2>
            <p className="mt-1 text-sm text-ink-soft">Please don&apos;t include detailed medical information. For urgent symptoms call us, or 112 in an emergency.</p>
            <ContactForm />
          </div>
        </div>
      </section>
    </>
  );
}
