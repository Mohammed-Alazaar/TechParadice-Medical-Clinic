import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowLeft, Download, Eye, EyeOff, FileText, FlaskConical, Lock, NotebookPen, Pill, Printer, Stethoscope, Trash2, Upload, UserCog } from "lucide-react";
import { verifyStaff } from "@/lib/session";
import { canAccessPatient, getPatientFile, listDoctorsForAssign } from "@/lib/records";
import { audit, clientIp } from "@/lib/security";
import { formatDate, getDoctor, getService } from "@/lib/data";
import { assignDoctor, removeDocument, setDocumentShared, stopPrescription } from "@/app/actions/records";
import { Badge, ageFrom, fmtDateTime } from "../../ui";
import { LabForm, MedicalForm, NoteForm, PortalAccessForm, PrescriptionForm } from "../forms";

export const metadata: Metadata = { title: "Patient file" };

const kindLabel: Record<string, string> = { visit: "Visit summary", diagnosis: "Diagnosis", plan: "Treatment plan", internal: "Internal" };
const uploadErrors: Record<string, string> = {
  size: "That file is larger than 4 MB.",
  type: "Only real PDF files can be uploaded. The file's contents didn't look like a PDF.",
  missing: "Choose a PDF to upload.",
  fields: "Add a title of at least 2 characters and pick a category.",
  rate: "Too many uploads in the last hour. Please try again later.",
  invalid: "The upload could not be read. Please try again.",
};

function Section({ id, icon: I, title, count, children }: { id: string; icon: React.ElementType; title: string; count?: number; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="card scroll-mt-6 p-6">
      <h2 id={`${id}-h`} className="mb-5 flex items-center gap-2 text-xl font-bold">
        <I className="h-5 w-5 text-brand" aria-hidden="true" /> {title}
        {count !== undefined && <span className="rounded-full bg-sand px-2 py-0.5 text-xs font-semibold text-ink-soft">{count}</span>}
      </h2>
      {children}
    </section>
  );
}

function AddPanel({ label, children, open = false }: { label: string; children: React.ReactNode; open?: boolean }) {
  return (
    <details className="group mb-6 rounded-2xl border border-dashed border-ink/15 bg-sand/50 p-4 open:bg-white" open={open}>
      <summary className="cursor-pointer list-none text-sm font-semibold text-brand group-open:mb-4">+ {label}</summary>
      {children}
    </details>
  );
}

export default async function PatientFilePage({ params, searchParams }: PageProps<"/staff/patients/[id]">) {
  const s = await verifyStaff();
  const { id } = await params;
  const sp = await searchParams;
  // Same 404 for "doesn't exist" and "not yours", so file ids can't be probed.
  if (!/^[0-9a-f-]{36}$/i.test(id) || !(await canAccessPatient(s, id))) notFound();
  const [f, doctorsList] = await Promise.all([getPatientFile(id), s.role === "admin" ? listDoctorsForAssign() : Promise.resolve([])]);
  const p = f.profile;
  if (!p) notFound();
  await audit("record_viewed", await clientIp(), id, s.sub);

  const activeRx = f.prescriptions.filter((r) => r.status === "active" && r.valid_until >= new Date().toISOString().slice(0, 10));
  const pastRx = f.prescriptions.filter((r) => !activeRx.includes(r));
  const uploadError = typeof sp.upload_error === "string" ? uploadErrors[sp.upload_error] : undefined;
  const isAdmin = s.role === "admin";

  return (
    <>
      <Link href="/staff/patients" className="mb-4 inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-ink"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> All patients</Link>

      {sp.created ? <p role="status" className="mb-5 rounded-xl border border-brand/30 bg-brand-soft px-4 py-3 text-sm text-brand-deep">Patient file created. MRN {p.mrn}.</p> : null}

      {/* Header */}
      <div className="mb-6 rounded-3xl bg-ink p-6 text-white sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-mint">Patient file · MRN {p.mrn}</p>
            <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">{p.first_name} {p.last_name}</h1>
            <p className="mt-2 text-sm text-white/60">{ageFrom(p.birth_date)} years · born {formatDate(p.birth_date)} · {p.email}{p.phone ? ` · ${p.phone}` : ""}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href={`/staff/patients/${id}/report`} className="btn-light !py-2.5"><Printer className="h-4 w-4" aria-hidden="true" /> Patient report</Link>
            <a href={`/api/staff/patients/${id}/export?format=csv`} className="btn !border !border-white/20 !py-2.5 text-white hover:bg-white/10"><Download className="h-4 w-4" aria-hidden="true" /> CSV</a>
            <a href={`/api/staff/patients/${id}/export?format=json`} className="btn !border !border-white/20 !py-2.5 text-white hover:bg-white/10"><Download className="h-4 w-4" aria-hidden="true" /> JSON</a>
          </div>
        </div>
        <dl className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className={`rounded-2xl p-4 ${p.allergies.length ? "bg-coral text-white" : "bg-white/5"}`}>
            <dt className="flex items-center gap-1.5 text-xs uppercase tracking-wider opacity-80"><AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" /> Allergies</dt>
            <dd className="mt-1 font-semibold">{p.allergies.join(", ") || "None recorded"}</dd>
          </div>
          <div className="rounded-2xl bg-white/5 p-4"><dt className="text-xs uppercase tracking-wider text-white/60">Conditions</dt><dd className="mt-1 font-semibold">{p.conditions.join(", ") || "None recorded"}</dd></div>
          <div className="rounded-2xl bg-white/5 p-4"><dt className="text-xs uppercase tracking-wider text-white/60">Blood type</dt><dd className="mt-1 font-semibold">{p.blood_type ?? "Unknown"}</dd></div>
          <div className="rounded-2xl bg-white/5 p-4"><dt className="text-xs uppercase tracking-wider text-white/60">Active medicines</dt><dd className="mt-1 font-semibold">{activeRx.length}</dd></div>
        </dl>
      </div>

      <nav aria-label="Sections" className="mb-6 flex flex-wrap gap-2 text-sm">
        {[["notes", "Notes"], ["medicines", "Medicines"], ["documents", "PDF results"], ["labs", "Lab values"], ["visits", "Visits"], ["details", "Details & access"]].map(([h, l]) => (
          <a key={h} href={`#${h}`} className="rounded-full bg-white px-4 py-1.5 text-ink-soft hover:text-ink">{l}</a>
        ))}
      </nav>

      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <Section id="notes" icon={NotebookPen} title="Clinical notes" count={f.notes.length}>
            <AddPanel label="Add a note"><NoteForm patientId={id} /></AddPanel>
            <ol className="space-y-4">
              {f.notes.map((n) => (
                <li key={n.id} className={`rounded-2xl border p-5 ${n.kind === "internal" ? "border-[#f0d9a8] bg-[#fffaf0]" : "border-ink/8"}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold">{n.title}</p>
                    <span className="flex items-center gap-1.5 text-xs text-mist">
                      {n.kind === "internal" ? <Lock className="h-3.5 w-3.5" aria-hidden="true" /> : n.shared ? <Eye className="h-3.5 w-3.5" aria-hidden="true" /> : <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />}
                      {kindLabel[n.kind]} · {n.kind === "internal" ? "Staff only" : n.shared ? "Shared with patient" : "Not shared"}
                    </span>
                  </div>
                  <p className="mt-2 whitespace-pre-line text-sm text-ink-soft">{n.body}</p>
                  <p className="mt-3 text-xs text-mist">{n.author} · {fmtDateTime(n.created_at)}</p>
                </li>
              ))}
              {!f.notes.length && <li className="text-sm text-mist">No notes yet.</li>}
            </ol>
          </Section>

          <Section id="medicines" icon={Pill} title="Medicines" count={activeRx.length}>
            <AddPanel label="Prescribe a medicine"><PrescriptionForm patientId={id} /></AddPanel>
            <ul className="space-y-3">
              {activeRx.map((r) => (
                <li key={r.id} className="flex flex-col justify-between gap-3 rounded-2xl bg-sand p-4 sm:flex-row sm:items-center">
                  <div>
                    <p className="font-semibold">{r.name} <span className="font-normal text-ink-soft">· {r.dose}</span></p>
                    {r.instructions ? <p className="text-sm text-ink-soft">{r.instructions}</p> : null}
                    <p className="mt-1 text-xs text-mist">{r.refills} refills · until {formatDate(r.valid_until)} · {r.prescriber}</p>
                  </div>
                  <form action={stopPrescription}>
                    <input type="hidden" name="patientId" value={id} /><input type="hidden" name="id" value={r.id} />
                    <button type="submit" className="rounded-full border border-coral/30 px-3 py-1.5 text-xs font-semibold text-coral hover:bg-coral-soft">Stop</button>
                  </form>
                </li>
              ))}
              {!activeRx.length && <li className="text-sm text-mist">No active medicines.</li>}
            </ul>
            {pastRx.length > 0 && (
              <details className="mt-4 text-sm">
                <summary className="cursor-pointer font-semibold text-ink-soft">Past and stopped ({pastRx.length})</summary>
                <ul className="mt-3 divide-y divide-ink/8">
                  {pastRx.map((r) => <li key={r.id} className="py-2 text-ink-soft">{r.name} · {r.dose} <span className="text-xs text-mist">({r.status === "stopped" ? "stopped" : `ended ${formatDate(r.valid_until)}`})</span></li>)}
                </ul>
              </details>
            )}
          </Section>

          <Section id="documents" icon={FileText} title="PDF results and reports" count={f.documents.length}>
            {sp.uploaded ? <p role="status" className="mb-4 rounded-xl border border-brand/30 bg-brand-soft px-4 py-3 text-sm text-brand-deep">PDF uploaded.</p> : null}
            {uploadError ? <p role="alert" className="mb-4 rounded-xl border border-coral/30 bg-coral-soft px-4 py-3 text-sm text-[#a63a28]">{uploadError}</p> : null}
            <AddPanel label="Upload a PDF" open={!!uploadError}>
              <form action="/api/staff/documents" method="post" encType="multipart/form-data" className="space-y-4">
                <input type="hidden" name="patientId" value={id} />
                <div className="grid gap-4 sm:grid-cols-[1fr_180px]">
                  <div><label htmlFor="d-title" className="field-label">Title</label><input id="d-title" name="title" required minLength={2} maxLength={140} placeholder="e.g. Complete blood count, 12 Dec" className="field" /></div>
                  <div>
                    <label htmlFor="d-cat" className="field-label">Category</label>
                    <select id="d-cat" name="category" className="field" defaultValue="lab">
                      <option value="lab">Lab result</option><option value="imaging">Imaging</option><option value="report">Report</option><option value="referral">Referral</option><option value="other">Other</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label htmlFor="d-file" className="field-label">PDF file</label>
                  <input id="d-file" name="file" type="file" accept="application/pdf,.pdf" required aria-describedby="d-file-hint" className="field file:mr-3 file:rounded-full file:border-0 file:bg-ink file:px-3 file:py-1 file:text-xs file:font-semibold file:text-white" />
                  <p id="d-file-hint" className="mt-1.5 text-xs text-mist">PDF only, up to 4 MB. Files are stored privately and only open through an access check.</p>
                </div>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="shared" defaultChecked className="h-4 w-4 accent-[var(--color-brand)]" /> Show in the patient&apos;s portal</label>
                <button type="submit" className="btn-dark !py-2.5"><Upload className="h-4 w-4" aria-hidden="true" /> Upload PDF</button>
              </form>
            </AddPanel>
            <ul className="divide-y divide-ink/8">
              {f.documents.map((d) => (
                <li key={d.id} className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-coral-soft text-xs font-bold text-[#a63a28]">PDF</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{d.title}</p>
                    <p className="text-xs text-mist"><span className="capitalize">{d.category}</span> · {(d.size_bytes / 1024).toFixed(0)} KB · {d.uploader} · {fmtDateTime(d.created_at)} · {d.shared ? "Visible to patient" : "Staff only"}</p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <a href={`/api/files/${d.id}`} className="rounded-full bg-ink px-3 py-1.5 text-xs font-semibold text-white"><Download className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />Download</a>
                    <form action={setDocumentShared}>
                      <input type="hidden" name="patientId" value={id} /><input type="hidden" name="id" value={d.id} /><input type="hidden" name="shared" value={String(!d.shared)} />
                      <button type="submit" className="rounded-full border border-ink/15 px-3 py-1.5 text-xs font-semibold hover:bg-sand">{d.shared ? "Hide from patient" : "Share with patient"}</button>
                    </form>
                    <form action={removeDocument}>
                      <input type="hidden" name="patientId" value={id} /><input type="hidden" name="id" value={d.id} />
                      <button type="submit" aria-label={`Remove ${d.title}`} className="rounded-full border border-coral/30 px-2.5 py-1.5 text-coral hover:bg-coral-soft"><Trash2 className="h-3.5 w-3.5" aria-hidden="true" /></button>
                    </form>
                  </div>
                </li>
              ))}
              {!f.documents.length && <li className="py-2 text-sm text-mist">No PDFs uploaded yet.</li>}
            </ul>
          </Section>

          <Section id="labs" icon={FlaskConical} title="Lab values" count={f.labs.length}>
            <AddPanel label="Add a lab value"><LabForm patientId={id} /></AddPanel>
            {f.labs.length ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead className="text-xs uppercase tracking-wider text-mist"><tr><th className="pb-3 font-medium">Date</th><th className="pb-3 font-medium">Test</th><th className="pb-3 font-medium">Result</th><th className="pb-3 font-medium">Range</th><th className="pb-3 font-medium">Note</th></tr></thead>
                  <tbody className="divide-y divide-ink/8">
                    {f.labs.map((l) => (
                      <tr key={l.id}>
                        <td className="py-3 whitespace-nowrap">{formatDate(l.taken_on)}</td>
                        <td className="py-3 font-medium">{l.name}</td>
                        <td className="py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${l.status === "normal" ? "bg-brand-soft text-brand-deep" : "bg-coral-soft text-[#a63a28]"}`}>{l.value}{l.status !== "normal" ? ` · ${l.status}` : ""}</span></td>
                        <td className="py-3 text-mist">{l.ref_range}</td>
                        <td className="py-3 text-ink-soft">{l.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <p className="text-sm text-mist">No lab values recorded.</p>}
          </Section>
        </div>

        <div className="space-y-6">
          <Section id="visits" icon={Stethoscope} title="Visits" count={f.visits.length}>
            <ul className="space-y-3">
              {f.visits.map((v) => (
                <li key={v.id} className="rounded-xl bg-sand p-3 text-sm">
                  <div className="flex items-center justify-between gap-2"><p className="font-semibold">{getService(v.service_slug)?.name ?? v.service_slug}</p><Badge value={v.status} /></div>
                  <p className="text-xs text-mist">{fmtDateTime(v.starts_at)} · {(v.doctor_slug && getDoctor(v.doctor_slug)?.name) || "First available"}</p>
                  {v.reason ? <p className="mt-1 text-ink-soft">{v.reason}</p> : null}
                </li>
              ))}
              {!f.visits.length && <li className="text-sm text-mist">No appointments linked.</li>}
            </ul>
          </Section>

          <Section id="details" icon={UserCog} title="Details & access">
            <MedicalForm patientId={id} p={p} />
            <hr className="my-6 border-ink/8" />
            <h3 className="mb-1 font-semibold">Patient portal</h3>
            <p className="mb-4 text-sm text-ink-soft">{p.has_portal ? "This patient can sign in to see shared notes, medicines and PDFs." : "No portal login yet."}</p>
            <PortalAccessForm patientId={id} hasPortal={p.has_portal} />
            <hr className="my-6 border-ink/8" />
            <h3 className="mb-3 font-semibold">Care team</h3>
            <ul className="space-y-2 text-sm">
              {f.team.map((t) => (
                <li key={t.id} className="flex items-center justify-between gap-2">
                  <span>{t.name} <span className="text-xs text-mist">· {getService(t.service_slug ?? "")?.name ?? "Doctor"}</span></span>
                  {isAdmin && (
                    <form action={assignDoctor}>
                      <input type="hidden" name="patientId" value={id} /><input type="hidden" name="staffId" value={t.id} /><input type="hidden" name="remove" value="1" />
                      <button type="submit" className="text-xs font-semibold text-coral underline">Remove</button>
                    </form>
                  )}
                </li>
              ))}
              {!f.team.length && <li className="text-mist">No doctors assigned yet.</li>}
            </ul>
            {isAdmin && doctorsList.length > 0 && (
              <form action={assignDoctor} className="mt-4 flex gap-2">
                <input type="hidden" name="patientId" value={id} />
                <label htmlFor="assign" className="sr-only">Assign a doctor</label>
                <select id="assign" name="staffId" className="field !py-2" required defaultValue="">
                  <option value="" disabled>Assign a doctor…</option>
                  {doctorsList.filter((d) => !f.team.some((t) => t.id === d.id)).map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
                <button type="submit" className="btn-dark !py-2">Add</button>
              </form>
            )}
          </Section>
        </div>
      </div>
    </>
  );
}
