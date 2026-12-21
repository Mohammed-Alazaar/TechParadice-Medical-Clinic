"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { Doctor } from "@/lib/data";
import { DoctorCard } from "@/components/ui";

export function DoctorsDirectory({ doctors }: { doctors: Doctor[] }) {
  const [q, setQ] = useState("");
  const [specialty, setSpecialty] = useState("All");
  const [language, setLanguage] = useState("Any");

  const specialties = useMemo(() => ["All", ...new Set(doctors.map((d) => d.specialty))], [doctors]);
  const languages = useMemo(() => ["Any", ...new Set(doctors.flatMap((d) => d.languages))], [doctors]);

  const list = doctors.filter((d) => {
    const text = `${d.name} ${d.specialty} ${d.focus.join(" ")}`.toLocaleLowerCase("tr");
    return (
      text.includes(q.toLocaleLowerCase("tr").trim()) &&
      (specialty === "All" || d.specialty === specialty) &&
      (language === "Any" || d.languages.includes(language))
    );
  });

  return (
    <section className="container-x py-16">
      <div className="card mb-10 grid gap-3 p-3 md:grid-cols-[1fr_auto_auto]">
        <label className="relative">
          <span className="sr-only">Search doctors</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-mist" aria-hidden="true" />
          <input value={q} onChange={(e) => setQ(e.target.value.slice(0, 60))} placeholder="Search by name, specialty or condition" className="field !border-transparent !bg-sand pl-11" />
        </label>
        <label>
          <span className="sr-only">Specialty</span>
          <select value={specialty} onChange={(e) => setSpecialty(e.target.value)} className="field !border-transparent !bg-sand">
            {specialties.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label>
          <span className="sr-only">Language</span>
          <select value={language} onChange={(e) => setLanguage(e.target.value)} className="field !border-transparent !bg-sand">
            {languages.map((l) => <option key={l} value={l}>{l === "Any" ? "Any language" : l}</option>)}
          </select>
        </label>
      </div>
      <p className="mb-6 text-sm text-mist" aria-live="polite">{list.length} doctor{list.length === 1 ? "" : "s"} found</p>
      {list.length ? (
        <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {list.map((d) => <DoctorCard key={d.slug} doctor={d} />)}
        </div>
      ) : (
        <div className="card p-12 text-center">
          <p className="font-display text-xl font-bold">No doctors match those filters.</p>
          <button type="button" onClick={() => { setQ(""); setSpecialty("All"); setLanguage("Any"); }} className="btn-ghost mt-4">Clear filters</button>
        </div>
      )}
    </section>
  );
}
