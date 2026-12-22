import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { verifyStaff } from "@/lib/session";
import { PageTitle } from "../../ui";
import { NewPatientForm } from "../forms";

export const metadata: Metadata = { title: "New patient" };

export default async function NewPatientPage() {
  const s = await verifyStaff();
  return (
    <div className="max-w-3xl">
      <Link href="/staff/patients" className="mb-4 inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-ink"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> All patients</Link>
      <PageTitle title="New patient file" sub={s.role === "doctor" ? "You'll be added to this patient's care team automatically." : "Assign doctors from the patient file once it's created."} />
      <NewPatientForm />
    </div>
  );
}
