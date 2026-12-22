import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { currentStaff } from "@/lib/session";
import { canAccessPatient, csvCell, getPatientFile } from "@/lib/records";
import { privateHeaders } from "@/lib/files";
import { audit, clientIp } from "@/lib/security";
import { getDoctor, getService } from "@/lib/data";

/** Exports one patient's full record as JSON (machine-readable) or CSV (spreadsheet). Every export is audited. */
export async function GET(req: NextRequest, ctx: RouteContext<"/api/staff/patients/[id]/export">) {
  const { id } = await ctx.params;
  const s = await currentStaff();
  if (!s) return new NextResponse("Unauthorized", { status: 401 });
  if (!z.uuid().safeParse(id).success || !(await canAccessPatient(s, id))) return new NextResponse("Not found", { status: 404 });

  const f = await getPatientFile(id);
  if (!f.profile) return new NextResponse("Not found", { status: 404 });
  const p = f.profile;
  const format = req.nextUrl.searchParams.get("format") === "csv" ? "csv" : "json";
  await audit(`record_exported_${format}`, await clientIp(), id, s.sub);
  const stamp = new Date().toISOString().slice(0, 10);

  const record = {
    exportedAt: new Date().toISOString(),
    exportedBy: s.name,
    patient: {
      mrn: p.mrn, firstName: p.first_name, lastName: p.last_name, birthDate: p.birth_date, email: p.email, phone: p.phone,
      bloodType: p.blood_type, allergies: p.allergies, conditions: p.conditions, insurance: p.insurance,
    },
    careTeam: f.team.map((t) => t.name),
    visits: f.visits.map((v) => ({
      date: v.starts_at, reference: v.reference, service: getService(v.service_slug)?.name ?? v.service_slug,
      doctor: (v.doctor_slug && getDoctor(v.doctor_slug)?.name) || null, type: v.visit_type, status: v.status, reason: v.reason,
    })),
    notes: f.notes.map((n) => ({ date: n.created_at, type: n.kind, title: n.title, text: n.body, author: n.author, sharedWithPatient: n.shared })),
    medicines: f.prescriptions.map((r) => ({ name: r.name, dose: r.dose, instructions: r.instructions, refills: r.refills, prescriber: r.prescriber, validUntil: r.valid_until, status: r.status })),
    labResults: f.labs.map((l) => ({ date: l.taken_on, test: l.name, value: l.value, range: l.ref_range, flag: l.status, note: l.note })),
    documents: f.documents.map((d) => ({ date: d.created_at, title: d.title, category: d.category, file: d.filename, bytes: d.size_bytes })),
  };

  if (format === "json") {
    return new NextResponse(JSON.stringify(record, null, 2), { headers: privateHeaders("application/json; charset=utf-8", `${p.mrn}-record-${stamp}.json`) });
  }
  const rows: unknown[][] = [["section", "date", "item", "detail", "extra", "by"]];
  rows.push(["patient", p.birth_date, `${p.first_name} ${p.last_name}`, p.mrn, `Allergies: ${p.allergies.join("; ") || "none"}`, ""]);
  record.visits.forEach((v) => rows.push(["visit", v.date, v.service, v.status, v.reason, v.doctor]));
  record.notes.forEach((n) => rows.push(["note", n.date, n.title, n.text, n.type, n.author]));
  record.medicines.forEach((m) => rows.push(["medicine", m.validUntil, m.name, m.dose, m.status, m.prescriber]));
  record.labResults.forEach((l) => rows.push(["lab", l.date, l.test, `${l.value} (${l.range})`, l.flag, ""]));
  record.documents.forEach((d) => rows.push(["document", d.date, d.title, d.file, d.category, ""]));
  const csv = "\uFEFF" + rows.map((r) => r.map(csvCell).join(",")).join("\r\n");
  return new NextResponse(csv, { headers: privateHeaders("text/csv; charset=utf-8", `${p.mrn}-record-${stamp}.csv`) });
}
