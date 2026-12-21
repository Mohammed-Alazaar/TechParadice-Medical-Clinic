import type { Metadata } from "next";
import { doctors } from "@/lib/data";
import { DoctorsDirectory } from "./DoctorsDirectory";
import { CtaBand, PageHero } from "@/components/ui";

export const metadata: Metadata = {
  title: "Our doctors",
  description: "Meet the physicians, specialists and dentists at Aster Medical Clinic. Filter by specialty and language.",
};

export default function DoctorsPage() {
  return (
    <>
      <PageHero
        eyebrow="Our doctors"
        title="Experienced, multilingual, and never in a hurry."
        intro="Every Aster doctor is board-certified and consults in English. Filter by specialty or language to find your match."
        crumbs={[{ href: "/doctors", label: "Doctors" }]}
      />
      <DoctorsDirectory doctors={doctors} />
      <CtaBand />
    </>
  );
}
