import { createHash } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { currentStaff } from "@/lib/session";
import { canAccessPatient } from "@/lib/records";
import { MAX_UPLOAD_BYTES, isPdf, safeFilename } from "@/lib/files";
import { assertSameOrigin, audit, clientIp, rateLimit } from "@/lib/security";
import { sql } from "@/lib/db";

const fields = z.object({
  patientId: z.uuid(),
  title: z.string().transform((v) => v.replace(/[\u0000-\u001F\u007F]/g, "").trim()).pipe(z.string().min(2).max(140)),
  category: z.enum(["lab", "imaging", "report", "referral", "other"]),
  shared: z.string().optional(),
});

/** Upload a PDF result to a patient file. Plain form post, answered with a redirect back to the file. */
export async function POST(req: NextRequest) {
  const back = (patientId: string | null, q: string) =>
    NextResponse.redirect(new URL(patientId ? `/staff/patients/${patientId}?${q}#documents` : "/staff/patients", req.url), 303);

  if (!(await assertSameOrigin())) return new NextResponse("Forbidden", { status: 403 });
  const s = await currentStaff();
  if (!s) return NextResponse.redirect(new URL("/staff/login", req.url), 303);

  // Refuse oversized bodies before reading them.
  const length = Number(req.headers.get("content-length") ?? 0);
  if (length > MAX_UPLOAD_BYTES + 64 * 1024) return back(null, "upload_error=size");

  const rl = await rateLimit(`upload:${s.sub}`, 40, 60 * 60_000);
  if (!rl.allowed) return back(null, "upload_error=rate");

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return back(null, "upload_error=invalid");
  }
  const parsed = fields.safeParse(Object.fromEntries([...form.entries()].filter(([, v]) => typeof v === "string")));
  const pid = z.uuid().safeParse(form.get("patientId")).data ?? null;
  if (!parsed.success) return back(pid, "upload_error=fields");
  const { patientId, title, category } = parsed.data;
  if (!(await canAccessPatient(s, patientId))) return new NextResponse("Forbidden", { status: 403 });

  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) return back(patientId, "upload_error=missing");
  if (file.size > MAX_UPLOAD_BYTES) return back(patientId, "upload_error=size");
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!isPdf(bytes)) return back(patientId, "upload_error=type");

  const sha256 = createHash("sha256").update(bytes).digest("hex");
  const b64 = Buffer.from(bytes).toString("base64");
  await sql`
    INSERT INTO documents (patient_id, uploaded_by, title, category, filename, size_bytes, sha256, content, shared)
    VALUES (${patientId}, ${s.sub}, ${title}, ${category}, ${safeFilename(file.name)}, ${bytes.length}, ${sha256},
            decode(${b64}, 'base64'), ${parsed.data.shared === "on"})`;
  await audit("document_uploaded", await clientIp(), patientId, s.sub);
  return back(patientId, "uploaded=1");
}
