import { NextResponse } from "next/server";
import { currentStaff } from "@/lib/session";
import { csvCell, listPatientFiles } from "@/lib/records";
import { privateHeaders } from "@/lib/files";
import { audit, clientIp } from "@/lib/security";

/** CSV of the patients this staff member can see (all for admins, their own for doctors). */
export async function GET() {
  const s = await currentStaff();
  if (!s) return new NextResponse("Unauthorized", { status: 401 });
  const rows = await listPatientFiles(s);
  await audit("patient_list_exported", await clientIp(), undefined, s.sub);
  const header = ["MRN", "First name", "Last name", "Date of birth", "Email", "Phone", "Blood type", "Allergies", "Conditions", "Insurance", "Visits", "Last visit", "Next visit", "Portal access"];
  const lines = rows.map((p) => [p.mrn, p.first_name, p.last_name, p.birth_date, p.email, p.phone, p.blood_type, p.allergies, p.conditions, p.insurance, p.visits, p.last_visit, p.next_visit, p.has_portal ? "yes" : "no"]);
  const csv = "\uFEFF" + [header, ...lines].map((r) => r.map(csvCell).join(",")).join("\r\n");
  return new NextResponse(csv, { headers: privateHeaders("text/csv; charset=utf-8", `aster-patients-${new Date().toISOString().slice(0, 10)}.csv`) });
}
