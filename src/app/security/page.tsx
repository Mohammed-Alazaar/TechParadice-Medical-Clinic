import type { Metadata } from "next";
import { Ban, Bot, Cookie, FileLock2, Gauge, KeyRound, Lock, ScrollText, ShieldCheck, UserRoundCheck } from "lucide-react";
import { PageHero } from "@/components/ui";

export const metadata: Metadata = { title: "Security", description: "How the Aster website and patient portal protect your data." };

const controls = [
  { icon: ShieldCheck, t: "Strict Content Security Policy", b: "A fresh cryptographic nonce on every request. Only scripts we ship can run, which blocks cross-site scripting (XSS) and injected trackers." },
  { icon: Lock, t: "HTTPS everywhere", b: "HSTS with preload forces encrypted connections. Mixed content is upgraded automatically." },
  { icon: Ban, t: "Clickjacking & sniffing protection", b: "Frame embedding is denied, MIME sniffing is off, and sensitive browser features (camera, microphone, location) are disabled by policy." },
  { icon: KeyRound, t: "Hardened sign-in", b: "Passwords hashed with bcrypt (cost 12). Constant-time checks so attackers can't discover which emails exist. Generic error messages." },
  { icon: Gauge, t: "Rate limiting & account lockout", b: "Every form is rate-limited per IP. Five failed sign-ins lock an account for 15 minutes to stop password guessing." },
  { icon: Cookie, t: "Secure sessions", b: "Signed JWT sessions in a __Host- prefixed cookie: HTTP-only, Secure, SameSite=Strict, 30-minute expiry." },
  { icon: UserRoundCheck, t: "Defence in depth for the portal", b: "Access is checked at the edge and again right before any patient data is read. Portal pages are never cached or indexed." },
  { icon: FileLock2, t: "Server-side validation", b: "Every input is validated on the server with strict schemas, length limits and control-character stripping. Cross-origin form posts are rejected." },
  { icon: Bot, t: "Spam & bot protection", b: "Invisible honeypot fields and timing checks stop automated submissions without annoying CAPTCHAs." },
  { icon: ScrollText, t: "Privacy by design", b: "No third-party trackers, fonts or map embeds. Health details are never written to logs or analytics." },
];

export default function SecurityPage() {
  return (
    <>
      <PageHero eyebrow="Security" title="Built to protect what matters most." intro="Health data deserves the highest standard. Here is exactly how this website and patient portal keep your information safe." crumbs={[{ href: "/security", label: "Security" }]} />
      <section className="container-x py-16">
        <div className="grid gap-5 md:grid-cols-2">
          {controls.map(({ icon: I, t, b }) => (
            <div key={t} className="card flex gap-5 p-7">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-ink text-mint"><I className="h-5 w-5" aria-hidden="true" /></span>
              <div><h2 className="text-lg font-bold">{t}</h2><p className="mt-1 text-[15px] text-ink-soft">{b}</p></div>
            </div>
          ))}
        </div>
        <div className="mt-12 rounded-3xl bg-ink p-8 text-white sm:p-10">
          <h2 className="text-2xl font-extrabold">Responsible disclosure</h2>
          <p className="mt-2 max-w-2xl text-white/65">Found a vulnerability? Please email <a href="mailto:security@asterclinic.example" className="font-semibold text-mint underline">security@asterclinic.example</a>. We acknowledge reports within 48 hours and won&apos;t take legal action against good-faith research. Our policy is also published at <code className="rounded bg-white/10 px-1.5">/.well-known/security.txt</code>.</p>
        </div>
      </section>
    </>
  );
}
