import type { Metadata } from "next";
import { LegalPage } from "@/components/Legal";

export const metadata: Metadata = { title: "Terms of use" };

export default function TermsPage() {
  return (
    <LegalPage eyebrow="Terms" title="Terms of use" updated="1 December 2026" href="/terms">
      <p>These terms apply to your use of the Aster Medical Clinic website and patient portal.</p>
      <h2>Not a substitute for medical advice</h2>
      <p>Content on this website is general information. It does not replace a consultation. In an emergency, call 112.</p>
      <h2>Appointments</h2>
      <p>Online bookings are confirmed by email or SMS. Please give at least 12 hours&apos; notice to cancel or reschedule. Repeated missed appointments may incur a fee.</p>
      <h2>Your portal account</h2>
      <ul><li>Keep your password private and use one you don&apos;t use elsewhere</li><li>Sign out on shared devices</li><li>Tell us immediately if you suspect someone else has accessed your account</li></ul>
      <h2>Acceptable use</h2>
      <p>Don&apos;t attempt to access data that isn&apos;t yours, disrupt the service, or probe for vulnerabilities outside our <a href="/security" className="text-brand underline">responsible disclosure policy</a>.</p>
      <h2>Governing law</h2>
      <p>These terms are governed by the laws of the Republic of Türkiye. Ankara courts have jurisdiction.</p>
    </LegalPage>
  );
}
