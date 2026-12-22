import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { currentStaff, optionalSession } from "@/lib/session";
import { canAccessPatient } from "@/lib/records";
import { privateHeaders } from "@/lib/files";
import { audit, clientIp } from "@/lib/security";
import { sql } from "@/lib/db";

/**
 * Downloads a stored PDF. Works for both audiences, each with its own rule:
 *   - staff: must be allowed to open the patient's file;
 *   - patient: the document must belong to them and be shared with them.
 * Unknown and forbidden ids get the same 404, so ids can't be probed.
 */
export async function GET(_req: NextRequest, ctx: RouteContext<"/api/files/[id]">) {
  const { id } = await ctx.params;
  const notFound = () => new NextResponse("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  if (!z.uuid().safeParse(id).success) return notFound();

  const meta = ((await sql`SELECT patient_id, filename, shared FROM documents WHERE id = ${id} AND deleted_at IS NULL`) as
    { patient_id: string; filename: string; shared: boolean }[])[0];
  if (!meta) return notFound();

  const staff = await currentStaff();
  let allowed = false;
  let staffId: string | undefined;
  if (staff && (await canAccessPatient(staff, meta.patient_id))) {
    allowed = true;
    staffId = staff.sub;
  } else {
    const patient = await optionalSession();
    allowed = !!patient && patient.sub === meta.patient_id && meta.shared;
  }
  if (!allowed) return notFound();

  const row = ((await sql`SELECT encode(content, 'base64') AS b64 FROM documents WHERE id = ${id}`) as { b64: string }[])[0];
  const body = Buffer.from(row.b64, "base64");
  await audit(staffId ? "document_downloaded_staff" : "document_downloaded_patient", await clientIp(), meta.patient_id, staffId);
  return new NextResponse(body, { headers: { ...privateHeaders("application/pdf", meta.filename), "Content-Length": String(body.length) } });
}
