import type { Metadata } from "next";
import { LegalPage } from "@/components/Legal";

export const metadata: Metadata = { title: "Accessibility statement" };

export default function AccessibilityPage() {
  return (
    <LegalPage eyebrow="Accessibility" title="Accessible to everyone." updated="1 December 2026" href="/accessibility">
      <p>We want everyone to be able to use this website and our clinic, including people with visual, hearing, motor or cognitive disabilities. The website is designed to meet WCAG 2.1 level AA.</p>
      <h2>What we&apos;ve done</h2>
      <ul><li>Full keyboard navigation with visible focus states and a skip-to-content link</li><li>Semantic HTML landmarks, headings and labelled form fields</li><li>Colour contrast that meets AA for body text</li><li>Error messages announced to screen readers and linked to their fields</li><li>Animations disabled when your device asks for reduced motion</li><li>Text that reflows at 400% zoom without horizontal scrolling</li></ul>
      <h2>In the clinic</h2>
      <ul><li>Step-free entrance, lifts to every floor and accessible toilets</li><li>Hearing loop at reception</li><li>Sign-language and spoken-language interpreters on request</li><li>Assistance dogs welcome</li></ul>
      <h2>Feedback</h2>
      <p>If anything on this site is hard to use, email <a href="mailto:hello@asterclinic.example" className="text-brand underline">hello@asterclinic.example</a> or call +90 000 000 00 00. We aim to fix reported issues within 10 working days.</p>
    </LegalPage>
  );
}
