import type { Metadata, Viewport } from "next";
import { Figtree, Plus_Jakarta_Sans } from "next/font/google";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { JsonLd } from "@/components/ui";
import { clinic } from "@/lib/data";
import { getNonce } from "@/lib/nonce";
import "./globals.css";

const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin", "latin-ext"], weight: ["300", "600", "700", "800"] });
const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin", "latin-ext"], weight: ["400", "500", "600"] });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Aster Medical Clinic · Multi-specialty care in Ankara", template: "%s · Aster Medical Clinic" },
  description:
    "Family medicine, specialists, diagnostics and telehealth under one roof in Çankaya, Ankara. Book online, same-day appointments available.",
  keywords: ["clinic Ankara", "doctor Çankaya", "family medicine", "pediatrician Ankara", "cardiologist", "telehealth Türkiye"],
  openGraph: { type: "website", siteName: clinic.name, locale: "en_GB" },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#0b1f2a",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const nonce = await getNonce();
  return (
    <html lang="en" className={`${figtree.variable} ${jakarta.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="sr-only z-[100] rounded-full bg-ink px-5 py-3 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
          Skip to content
        </a>
        <Header />
        <main id="main" className="flex-1">{children}</main>
        <Footer />
        <JsonLd
          nonce={nonce}
          data={{
            "@context": "https://schema.org",
            "@type": "MedicalClinic",
            name: clinic.name,
            url: siteUrl,
            telephone: clinic.phone,
            email: clinic.email,
            medicalSpecialty: ["PrimaryCare", "Cardiovascular", "Pediatric", "Dermatology", "Neurologic", "Gynecologic", "Dentistry"],
            address: {
              "@type": "PostalAddress",
              streetAddress: clinic.address.street,
              addressLocality: clinic.address.city,
              addressRegion: clinic.address.district,
              postalCode: clinic.address.postal,
              addressCountry: "TR",
            },
            openingHours: ["Mo-Fr 08:00-20:00", "Sa 09:00-17:00", "Su 10:00-16:00"],
          }}
        />
      </body>
    </html>
  );
}
