import type { Metadata } from "next";
import { LegalPage } from "@/components/Legal";

export const metadata: Metadata = { title: "Privacy & KVKK notice", description: "How Aster Medical Clinic collects, uses and protects your personal and health data under KVKK and GDPR." };

export default function PrivacyPage() {
  return (
    <LegalPage eyebrow="Privacy & KVKK" title="Your privacy, explained plainly." updated="1 December 2026" href="/privacy">
      <p>Aster Medical Clinic (&quot;Aster&quot;, &quot;we&quot;) is the data controller for the personal data we process about patients and website visitors. We comply with Türkiye&apos;s Personal Data Protection Law No. 6698 (KVKK) and, where it applies, the EU GDPR.</p>
      <h2>What we collect</h2>
      <ul><li>Identity and contact details: name, date of birth, phone, email</li><li>Health data you or your clinicians record, including results and prescriptions</li><li>Insurance and billing information</li><li>Technical data needed to run the website securely, such as IP address for rate limiting</li></ul>
      <h2>Why we use it</h2>
      <ul><li>To provide and coordinate your care (legal basis: provision of health services, KVKK Art. 6/3)</li><li>To manage appointments and send reminders</li><li>To bill you or your insurer</li><li>To meet legal record-keeping obligations</li></ul>
      <h2>What we never do</h2>
      <ul><li>Sell your data, or share it with advertisers</li><li>Use advertising or cross-site tracking cookies</li><li>Put health information in analytics, logs or emails</li></ul>
      <h2>How we protect it</h2>
      <p>Data is encrypted in transit (TLS 1.3) and at rest. Access is role-based, limited to your care team, and every access to a record is logged. Portal sessions expire after 30 minutes of inactivity.</p>
      <h2>How long we keep it</h2>
      <p>Medical records are kept for the period required by Turkish health regulations. Website form messages are deleted after 12 months.</p>
      <h2>Your rights</h2>
      <p>Under KVKK Article 11 you can ask to see, correct, or delete your data, learn who it was shared with, and object to processing. Email <a href="mailto:privacy@asterclinic.example" className="text-brand underline">privacy@asterclinic.example</a>. We reply within 30 days.</p>
      <h2>Cookies</h2>
      <p>We use one strictly necessary cookie to keep you signed in to the patient portal. It is HTTP-only, secure and expires automatically. No consent banner is needed because we use no optional cookies.</p>
    </LegalPage>
  );
}
