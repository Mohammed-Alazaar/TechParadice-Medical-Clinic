import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { clinic, services } from "@/lib/data";
import { Logo } from "./Logo";
import { Newsletter } from "./Newsletter";

const cols = [
  {
    title: "Clinic",
    links: [
      { href: "/about", label: "About us" },
      { href: "/doctors", label: "Our doctors" },
      { href: "/careers", label: "Careers" },
      { href: "/blog", label: "Health hub" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Patients",
    links: [
      { href: "/book", label: "Book an appointment" },
      { href: "/portal", label: "Patient portal" },
      { href: "/patients", label: "Patient guide" },
      { href: "/insurance", label: "Insurance & pricing" },
      { href: "/faq", label: "FAQ" },
      { href: "/emergency", label: "Urgent & emergency" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-ink text-white/70">
      <div className="grid-lines-dark absolute inset-0 opacity-60" aria-hidden="true" />
      <div className="container-x relative">
        <div className="grid gap-12 border-b border-white/10 py-16 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Logo light />
            <p className="mt-5 max-w-sm text-sm">{clinic.tagline} Independent multi-specialty clinic in the heart of Çankaya since {clinic.founded}.</p>
            <div className="mt-8">
              <p className="mb-3 text-sm font-semibold text-white">Monthly health notes, no spam</p>
              <Newsletter />
            </div>
          </div>

          {cols.map((c) => (
            <div key={c.title} className="lg:col-span-2">
              <h2 className="font-display text-sm font-semibold uppercase tracking-[0.16em] text-white">{c.title}</h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                {c.links.map((l) => (
                  <li key={l.href}><Link href={l.href} className="hover:text-mint">{l.label}</Link></li>
                ))}
              </ul>
            </div>
          ))}

          <div className="lg:col-span-2">
            <h2 className="font-display text-sm font-semibold uppercase tracking-[0.16em] text-white">Services</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {services.slice(0, 6).map((s) => (
                <li key={s.slug}><Link href={`/services/${s.slug}`} className="hover:text-mint">{s.name}</Link></li>
              ))}
            </ul>
          </div>

          <address className="not-italic lg:col-span-2">
            <h2 className="font-display text-sm font-semibold uppercase tracking-[0.16em] text-white">Visit</h2>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex gap-2.5"><MapPin className="mt-1 h-4 w-4 shrink-0 text-mint" aria-hidden="true" />{clinic.address.district}, {clinic.address.city} (demo location)</li>
              <li className="flex gap-2.5"><Phone className="mt-1 h-4 w-4 shrink-0 text-mint" aria-hidden="true" /><a href={clinic.phoneHref} className="hover:text-mint">{clinic.phone}</a></li>
              <li className="flex gap-2.5"><Mail className="mt-1 h-4 w-4 shrink-0 text-mint" aria-hidden="true" /><a href={`mailto:${clinic.email}`} className="hover:text-mint">{clinic.email}</a></li>
              <li className="flex gap-2.5"><Clock className="mt-1 h-4 w-4 shrink-0 text-mint" aria-hidden="true" />Mon–Fri 08–20 · Sat 09–17</li>
            </ul>
          </address>
        </div>

        <div className="flex flex-col gap-4 py-6 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Aster Medical Clinic. A demonstration project. Not a real healthcare provider.</p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            <li><Link href="/privacy" className="hover:text-mint">Privacy & KVKK</Link></li>
            <li><Link href="/terms" className="hover:text-mint">Terms</Link></li>
            <li><Link href="/accessibility" className="hover:text-mint">Accessibility</Link></li>
            <li><Link href="/security" className="hover:text-mint">Security</Link></li>
            <li><Link href="/staff/login" className="hover:text-mint">Staff login</Link></li>
          </ul>
          <p>
            Designed & built by{" "}
            <a href="https://techparadice.com" target="_blank" rel="noopener noreferrer" className="font-display font-extrabold text-white hover:text-mint">
              Tech<span className="text-mint">/</span><span className="font-light text-white/40">Paradice</span>
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
