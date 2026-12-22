"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, FileUser, LayoutDashboard, Mail, Newspaper, ShieldCheck, UserCog, Users } from "lucide-react";

const items = [
  { href: "/staff", label: "Overview", icon: LayoutDashboard, admin: false },
  { href: "/staff/appointments", label: "Appointments", icon: CalendarDays, admin: false },
  { href: "/staff/patients", label: "Patients", icon: Users, admin: false },
  { href: "/staff/team", label: "Doctors & staff", icon: UserCog, admin: true },
  { href: "/staff/messages", label: "Messages", icon: Mail, admin: true },
  { href: "/staff/applications", label: "Job applications", icon: FileUser, admin: true },
  { href: "/staff/subscribers", label: "Subscribers", icon: Newspaper, admin: true },
  { href: "/staff/security", label: "Security log", icon: ShieldCheck, admin: true },
];

export function StaffNav({ role, mobile = false }: { role: "doctor" | "admin"; mobile?: boolean }) {
  const path = usePathname();
  const visible = items.filter((i) => !i.admin || role === "admin");
  const active = (href: string) => (href === "/staff" ? path === "/staff" : path.startsWith(href));
  if (mobile) {
    return (
      <nav aria-label="Dashboard" className="flex gap-1 overflow-x-auto px-3 py-2">
        {visible.map((i) => (
          <Link key={i.href} href={i.href} aria-current={active(i.href) ? "page" : undefined} className="shrink-0 rounded-full px-3 py-1.5 text-sm text-ink-soft aria-[current=page]:bg-ink aria-[current=page]:text-white">{i.label}</Link>
        ))}
      </nav>
    );
  }
  return (
    <nav aria-label="Dashboard" className="mt-6">
      <ul className="space-y-1">
        {visible.map(({ href, label, icon: I }) => (
          <li key={href}>
            <Link href={href} aria-current={active(href) ? "page" : undefined} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-white/70 transition hover:bg-white/5 hover:text-white aria-[current=page]:bg-white/10 aria-[current=page]:text-white">
              <I className="h-4 w-4" aria-hidden="true" /> {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
