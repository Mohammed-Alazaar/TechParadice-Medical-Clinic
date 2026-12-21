"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { CalendarCheck, ChevronDown, Menu, Phone, Siren, UserRound, X } from "lucide-react";
import { Logo } from "./Logo";

const nav = [
  { href: "/services", label: "Services" },
  { href: "/doctors", label: "Doctors" },
  {
    label: "Patients",
    children: [
      { href: "/patients", label: "Patient guide", desc: "First visit, forms and what to bring" },
      { href: "/insurance", label: "Insurance & pricing", desc: "Accepted insurers and health checks" },
      { href: "/services/telehealth", label: "Telehealth", desc: "See a doctor by secure video" },
      { href: "/faq", label: "FAQ", desc: "Quick answers to common questions" },
      { href: "/emergency", label: "Urgent & emergency", desc: "When to come in, when to call 112" },
    ],
  },
  { href: "/about", label: "About" },
  { href: "/blog", label: "Health hub" },
  { href: "/contact", label: "Contact" },
] as const;

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-50">
      <div className="bg-ink text-white/80">
        <div className="container-x flex h-9 items-center justify-between text-xs">
          <p className="hidden sm:block">Open today 08:00 – 20:00 · Tunalı Hilmi Cd. 88, Çankaya</p>
          <div className="flex w-full items-center justify-between gap-5 sm:w-auto">
            <Link href="/emergency" className="inline-flex items-center gap-1.5 font-semibold text-[#ff8a75] hover:text-white">
              <Siren className="h-3.5 w-3.5" aria-hidden="true" /> Emergency? Call 112
            </Link>
            <a href="tel:+903125550142" className="inline-flex items-center gap-1.5 hover:text-white">
              <Phone className="h-3.5 w-3.5" aria-hidden="true" /> +90 312 555 0142
            </a>
          </div>
        </div>
      </div>

      <div className={`border-b transition-colors duration-300 ${scrolled ? "border-ink/10 bg-sand/90 backdrop-blur-md" : "border-transparent bg-sand"}`}>
        <div className="container-x flex h-[72px] items-center justify-between gap-6">
          <Logo />

          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {nav.map((item) =>
                "children" in item ? (
                  <li key={item.label} className="group relative">
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-sm font-medium text-ink-soft hover:text-ink"
                      aria-haspopup="true"
                    >
                      {item.label}
                      <ChevronDown className="h-3.5 w-3.5 transition group-hover:rotate-180 group-focus-within:rotate-180" aria-hidden="true" />
                    </button>
                    <div className="invisible absolute left-1/2 top-full w-80 -translate-x-1/2 pt-3 opacity-0 transition-all group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                      <ul className="card p-2 shadow-xl shadow-ink/10">
                        {item.children.map((c) => (
                          <li key={c.href}>
                            <Link href={c.href} className="block rounded-xl px-4 py-3 hover:bg-sand">
                              <span className="block text-sm font-semibold text-ink">{c.label}</span>
                              <span className="block text-xs text-mist">{c.desc}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </li>
                ) : (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={isActive(item.href) ? "page" : undefined}
                      className="rounded-full px-3.5 py-2 text-sm font-medium text-ink-soft transition hover:text-ink aria-[current=page]:bg-white aria-[current=page]:text-ink"
                    >
                      {item.label}
                    </Link>
                  </li>
                ),
              )}
            </ul>
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            <Link href="/portal" className="btn-ghost !px-4">
              <UserRound className="h-4 w-4" aria-hidden="true" /> Patient portal
            </Link>
            <Link href="/book" className="btn-primary">
              <CalendarCheck className="h-4 w-4" aria-hidden="true" /> Book a visit
            </Link>
          </div>

          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-ink/15 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div id="mobile-menu" className="fixed inset-x-0 bottom-0 top-[108px] z-40 overflow-y-auto bg-sand lg:hidden">
          <nav aria-label="Mobile" className="container-x py-6">
            <ul className="divide-y divide-ink/10">
              {nav.flatMap<{ href: string; label: string }>((item) => ("children" in item ? [...item.children] : [item])).map((item) => (
                <li key={item.href}>
                  <Link href={item.href} onClick={() => setOpen(false)} className="flex py-4 font-display text-2xl font-bold text-ink">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-8 grid gap-3">
              <Link href="/book" onClick={() => setOpen(false)} className="btn-primary !py-4">Book a visit</Link>
              <Link href="/portal" onClick={() => setOpen(false)} className="btn-ghost !py-4">Patient portal</Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
