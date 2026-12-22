import { NextResponse } from "next/server";
import { optionalSession } from "@/lib/session";
import { getPatientFile } from "@/lib/records";
import { privateHeaders } from "@/lib/files";
import { audit, clientIp } from "@/lib/security";

/** A patient's right of access: download everything shared with them as JSON. Internal notes are excluded. */
export async function GET() {
  const session = await optionalSession();
  if (!session?.sub) return new NextResponse("Unauthorized", { status: 401 });
  const f = await getPatientFile(session.sub, { patientView: true });
  if (!f.profile) return new NextResponse("Not found", { status: 404 });
  const p = f.profile;
  await audit("patient_record_exported", await clientIp(), session.sub);
  const body = {
    exportedAt: new Date().toISOString(),
    patient: { mrn: p.mrn, name: `${p.first_name} ${p.last_name}`, birthDate: p.birth_date, bloodType: p.blood_type, allergies: p.allergies, conditions: p.conditions },
    visits: f.visits.map((v) => ({ date: v.starts_at, reference: v.reference, service: v.service_slug, status: v.status })),
    notes: f.notes.map((n) => ({ date: n.created_at, title: n.title, text: n.body, author: n.author })),
    medicines: f.prescriptions.map((r) => ({ name: r.name, dose: r.dose, instructions: r.instructions, validUntil: r.valid_until, status: r.status })),
    labResults: f.labs.map((l) => ({ date: l.taken_on, test: l.name, value: l.value, range: l.ref_range, flag: l.status })),
    documents: f.documents.map((d) => ({ date: d.created_at, title: d.title, file: d.filename })),
  };
  return new NextResponse(JSON.stringify(body, null, 2), { headers: privateHeaders("application/json; charset=utf-8", `my-aster-record-${p.mrn}.json`) });
}
