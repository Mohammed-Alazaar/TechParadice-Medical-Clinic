import type { Metadata } from "next";
import { services } from "@/lib/data";
import { CtaBand, PageHero, ServiceCard } from "@/components/ui";

export const metadata: Metadata = {
  title: "Services",
  description: "Family medicine, cardiology, pediatrics, women's health, dental, diagnostics and more at Aster Medical Clinic, Ankara.",
};

export default function ServicesPage() {
  return (
    <>
      <PageHero
        eyebrow="Services"
        title={<>Everything you need,<br />under one roof.</>}
        intro="Twelve specialties, an in-house laboratory and secure video visits. Your doctors share one record, so care stays joined up."
        crumbs={[{ href: "/services", label: "Services" }]}
      />
      <section className="container-x py-20">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => <ServiceCard key={s.slug} service={s} />)}
        </div>
      </section>
      <CtaBand />
    </>
  );
}
