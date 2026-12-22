"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { verifyStaff, type StaffSession } from "@/lib/session";
import { addToCareTeam, canAccessPatient, newMrn } from "@/lib/records";
import { serviceOf } from "@/lib/staff";
import { assertSameOrigin, audit, clientIp } from "@/lib/security";
import { sql, isUniqueViolation } from "@/lib/db";
import { services } from "@/lib/data";
import { formValues, type FormState } from "@/lib/validation";

/* ------------------------------ helpers ------------------------------ */

const text = (max: number, min = 0) =>
  z.string()
    .transform((v) => v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim())
    .pipe(z.string().min(min, min ? "This field is required." : undefined).max(max, `Keep this under ${max} characters.`));
const optText = (max: number) => text(max).optional().transform((v) => v || null);
const list = z.string().optional().transform((v) =>
  (v ?? "").split(",").map((x) => x.replace(/[\u0000-\u001F\u007F]/g, "").trim()).filter(Boolean).slice(0, 20).map((x) => x.slice(0, 80)));
const personName = text(80, 2).pipe(z.string().regex(/^[\p{L}\p{M}' .-]+$/u, "Letters, spaces, apostrophes and hyphens only."));
const password = z.string().min(12, "Use at least 12 characters.").max(128)
  .refine((v) => /[a-z]/.test(v) && /[A-Z]/.test(v) && /\d/.test(v), "Mix upper and lower case letters and a number.");
const checkbox = z.string().optional().transform((v) => v === "on");

const bad = (message: string, fieldErrors?: Record<string, string[] | undefined>, form?: FormData): FormState => ({
  status: "error", message, fieldErrors,
  // Echo typed values back so the form keeps them, never passwords.
  values: form ? Object.fromEntries(Object.entries(formValues(form)).filter(([k]) => !/password/i.test(k))) : undefined,
});
const ok = (message: string): FormState => ({ status: "success", message });
const NOT_ALLOWED = "You don't have access to this patient file.";

/** Common gate for every record write: same-origin, signed-in active staff, and access to this patient. */
async function gate(form: FormData): Promise<{ s: StaffSession; patientId: string } | FormState> {
  if (!(await assertSameOrigin())) return bad("Your request could not be verified. Please reload the page.");
  const s = await verifyStaff();
  const id = z.uuid().safeParse(form.get("patientId"));
  if (!id.success || !(await canAccessPatient(s, id.data))) return bad(NOT_ALLOWED);
  return { s, patientId: id.data };
}
const isState = (x: unknown): x is FormState => typeof x === "object" && x !== null && "status" in x;
const done = (patientId: string) => revalidatePath(`/staff/patients/${patientId}`);

/* ------------------------------ patients ------------------------------ */

const patientSchema = z.object({
  firstName: personName, lastName: personName,
  email: text(254).pipe(z.email("Enter a valid email address.")),
  phone: text(24).pipe(z.string().regex(/^\+?[0-9 ()-]{7,24}$/, "Enter a valid phone number.")),
  birthDate: z.iso.date("Enter a valid date of birth.").refine((d) => new Date(d) < new Date() && new Date(d) > new Date("1900-01-01"), "Enter a valid date of birth."),
  bloodType: z.enum(["", "A Rh+", "A Rh-", "B Rh+", "B Rh-", "AB Rh+", "AB Rh-", "0 Rh+", "0 Rh-"]).optional(),
  allergies: list, conditions: list,
  insurance: optText(120),
  portalPassword: z.union([z.literal(""), password]).optional(),
});

export async function createPatient(_p: FormState, form: FormData): Promise<FormState> {
  if (!(await assertSameOrigin())) return bad("Your request could not be verified. Please reload the page.");
  const s = await verifyStaff();
  const parsed = patientSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return bad("Please check the highlighted fields.", z.flattenError(parsed.error).fieldErrors, form);
  const d = parsed.data;
  const hash = d.portalPassword ? await bcrypt.hash(d.portalPassword, 12) : null;
  let id: string;
  try {
    const mrn = await newMrn();
    const rows = (await sql`
      INSERT INTO patients (email, password_hash, first_name, last_name, birth_date, mrn, phone, blood_type, allergies, conditions, insurance, primary_doctor, created_by)
      VALUES (${d.email.toLowerCase()}, ${hash}, ${d.firstName}, ${d.lastName}, ${d.birthDate}, ${mrn}, ${d.phone}, ${d.bloodType || null},
              ${d.allergies}, ${d.conditions}, ${d.insurance}, ${s.role === "doctor" ? s.name : null}, ${s.sub})
      RETURNING id`) as { id: string }[];
    id = rows[0].id;
  } catch (e) {
    if (isUniqueViolation(e)) return bad("A patient with this email already has a file.", { email: ["A patient with this email already has a file."] }, form);
    return bad("The patient file could not be saved. Please try again.");
  }
  if (s.role === "doctor") await addToCareTeam(id, s.sub);
  // Link earlier bookings made with the same email.
  await sql`UPDATE appointments SET patient_id = ${id} WHERE patient_id IS NULL AND lower(email::text) = ${d.email.toLowerCase()}`;
  await audit("patient_created", await clientIp(), id, s.sub);
  redirect(`/staff/patients/${id}?created=1`);
}

/** Opens (or creates) a patient file from a booking. Scope: the booking must be visible to this doctor. */
export async function fileFromAppointment(form: FormData) {
  if (!(await assertSameOrigin())) return;
  const s = await verifyStaff();
  const id = z.uuid().safeParse(form.get("id"));
  if (!id.success) return;
  const svc = serviceOf(s.doctor, s.service);
  const appt = ((await sql`
    SELECT id, patient_id, first_name, last_name, email::text, phone, birth_date::text FROM appointments
    WHERE id = ${id.data} AND (${s.role === "admin"} OR doctor_slug = ${s.doctor} OR (doctor_slug IS NULL AND service_slug = ${svc}))`) as
    { id: string; patient_id: string | null; first_name: string; last_name: string; email: string; phone: string; birth_date: string }[])[0];
  if (!appt) return;
  let patientId = appt.patient_id;
  if (!patientId) {
    const existing = (await sql`SELECT id FROM patients WHERE email = ${appt.email}`) as { id: string }[];
    patientId = existing[0]?.id ?? null;
    if (!patientId) {
      const rows = (await sql`
        INSERT INTO patients (email, first_name, last_name, birth_date, mrn, phone, created_by)
        VALUES (${appt.email}, ${appt.first_name}, ${appt.last_name}, ${appt.birth_date}, ${await newMrn()}, ${appt.phone}, ${s.sub})
        RETURNING id`) as { id: string }[];
      patientId = rows[0].id;
      await audit("patient_created", await clientIp(), patientId, s.sub);
    }
    await sql`UPDATE appointments SET patient_id = ${patientId} WHERE patient_id IS NULL AND lower(email::text) = ${appt.email.toLowerCase()}`;
  }
  if (s.role === "doctor") await addToCareTeam(patientId, s.sub);
  redirect(`/staff/patients/${patientId}`);
}

const medicalSchema = z.object({
  phone: text(24).pipe(z.string().regex(/^\+?[0-9 ()-]{7,24}$/, "Enter a valid phone number.")),
  bloodType: patientSchema.shape.bloodType,
  allergies: list, conditions: list, insurance: optText(120),
});
export async function updateMedicalInfo(_p: FormState, form: FormData): Promise<FormState> {
  const g = await gate(form);
  if (isState(g)) return g;
  const parsed = medicalSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return bad("Please check the highlighted fields.", z.flattenError(parsed.error).fieldErrors, form);
  const d = parsed.data;
  await sql`UPDATE patients SET phone = ${d.phone}, blood_type = ${d.bloodType || null}, allergies = ${d.allergies},
            conditions = ${d.conditions}, insurance = ${d.insurance} WHERE id = ${g.patientId}`;
  await audit("patient_updated", await clientIp(), g.patientId, g.s.sub);
  done(g.patientId);
  return ok("Medical details updated.");
}

/** Gives the patient a portal login, or resets it. */
export async function setPortalPassword(_p: FormState, form: FormData): Promise<FormState> {
  const g = await gate(form);
  if (isState(g)) return g;
  const parsed = password.safeParse(form.get("portalPassword"));
  if (!parsed.success) return bad(parsed.error.issues[0].message, { portalPassword: [parsed.error.issues[0].message] });
  await sql`UPDATE patients SET password_hash = ${await bcrypt.hash(parsed.data, 12)}, failed_logins = 0, locked_until = NULL WHERE id = ${g.patientId}`;
  await audit("patient_portal_password_set", await clientIp(), g.patientId, g.s.sub);
  done(g.patientId);
  return ok("Portal password saved. Share it with the patient in person.");
}

/* ------------------------------ notes ------------------------------ */

const noteSchema = z.object({
  kind: z.enum(["visit", "diagnosis", "plan", "internal"]),
  title: text(140, 2), body: text(5000, 2), shared: checkbox,
});
export async function addNote(_p: FormState, form: FormData): Promise<FormState> {
  const g = await gate(form);
  if (isState(g)) return g;
  const parsed = noteSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return bad("Please check the highlighted fields.", z.flattenError(parsed.error).fieldErrors, form);
  const d = parsed.data;
  const shared = d.kind !== "internal" && d.shared; // internal notes are never shown to patients
  await sql`INSERT INTO clinical_notes (patient_id, author_id, kind, title, body, shared)
            VALUES (${g.patientId}, ${g.s.sub}, ${d.kind}, ${d.title}, ${d.body}, ${shared})`;
  await audit("note_added", await clientIp(), g.patientId, g.s.sub);
  done(g.patientId);
  return ok(shared ? "Note saved and shared with the patient." : "Note saved.");
}

/* ------------------------------ medicines ------------------------------ */

const rxSchema = z.object({
  name: text(120, 2), dose: text(120, 1), instructions: optText(400),
  refills: z.coerce.number().int().min(0).max(12),
  validUntil: z.iso.date("Pick an end date.").refine((d) => new Date(d) >= new Date(new Date().toDateString()), "The end date can't be in the past."),
});
export async function addPrescription(_p: FormState, form: FormData): Promise<FormState> {
  const g = await gate(form);
  if (isState(g)) return g;
  const parsed = rxSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return bad("Please check the highlighted fields.", z.flattenError(parsed.error).fieldErrors, form);
  const d = parsed.data;
  await sql`INSERT INTO prescriptions (patient_id, name, dose, instructions, refills, prescriber, prescribed_by, valid_until)
            VALUES (${g.patientId}, ${d.name}, ${d.dose}, ${d.instructions}, ${d.refills}, ${g.s.name}, ${g.s.sub}, ${d.validUntil})`;
  await audit("prescription_added", await clientIp(), g.patientId, g.s.sub);
  done(g.patientId);
  return ok(`${d.name} added to the medicine list.`);
}

export async function stopPrescription(form: FormData) {
  const g = await gate(form);
  if (isState(g)) return;
  const id = z.uuid().safeParse(form.get("id"));
  if (!id.success) return;
  const r = await sql`UPDATE prescriptions SET status = 'stopped', stopped_at = now()
                      WHERE id = ${id.data} AND patient_id = ${g.patientId} AND status = 'active' RETURNING id`;
  if (r.length) await audit("prescription_stopped", await clientIp(), g.patientId, g.s.sub);
  done(g.patientId);
}

/* ------------------------------ lab values ------------------------------ */

const labSchema = z.object({
  name: text(120, 2), value: text(60, 1), refRange: text(60, 1),
  status: z.enum(["normal", "low", "high"]), note: optText(400),
  takenOn: z.iso.date("Pick the sample date.").refine((d) => new Date(d) <= new Date(), "The date can't be in the future."),
});
export async function addLabResult(_p: FormState, form: FormData): Promise<FormState> {
  const g = await gate(form);
  if (isState(g)) return g;
  const parsed = labSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return bad("Please check the highlighted fields.", z.flattenError(parsed.error).fieldErrors, form);
  const d = parsed.data;
  await sql`INSERT INTO lab_results (patient_id, name, value, ref_range, status, note, taken_on, added_by)
            VALUES (${g.patientId}, ${d.name}, ${d.value}, ${d.refRange}, ${d.status}, ${d.note}, ${d.takenOn}, ${g.s.sub})`;
  await audit("lab_result_added", await clientIp(), g.patientId, g.s.sub);
  done(g.patientId);
  return ok(`${d.name} result saved.`);
}

/* ------------------------------ documents ------------------------------ */

export async function setDocumentShared(form: FormData) {
  const g = await gate(form);
  if (isState(g)) return;
  const id = z.uuid().safeParse(form.get("id"));
  if (!id.success) return;
  const shared = form.get("shared") === "true";
  await sql`UPDATE documents SET shared = ${shared} WHERE id = ${id.data} AND patient_id = ${g.patientId} AND deleted_at IS NULL`;
  await audit(shared ? "document_shared" : "document_unshared", await clientIp(), g.patientId, g.s.sub);
  done(g.patientId);
}

/** Soft delete: the file is hidden everywhere but kept for the medical record's retention period. */
export async function removeDocument(form: FormData) {
  const g = await gate(form);
  if (isState(g)) return;
  const id = z.uuid().safeParse(form.get("id"));
  if (!id.success) return;
  await sql`UPDATE documents SET deleted_at = now() WHERE id = ${id.data} AND patient_id = ${g.patientId} AND deleted_at IS NULL`;
  await audit("document_removed", await clientIp(), g.patientId, g.s.sub);
  done(g.patientId);
}

/* ------------------------------ care team (admin) ------------------------------ */

export async function assignDoctor(form: FormData) {
  if (!(await assertSameOrigin())) return;
  const s = await verifyStaff(true);
  const p = z.object({ patientId: z.uuid(), staffId: z.uuid(), remove: z.string().optional() }).safeParse(Object.fromEntries(form));
  if (!p.success) return;
  if (p.data.remove) await sql`DELETE FROM care_team WHERE patient_id = ${p.data.patientId} AND staff_id = ${p.data.staffId}`;
  else await sql`INSERT INTO care_team (patient_id, staff_id)
                 SELECT ${p.data.patientId}, id FROM staff WHERE id = ${p.data.staffId} AND role = 'doctor' AND active
                 ON CONFLICT DO NOTHING`;
  await audit(p.data.remove ? "care_team_removed" : "care_team_added", await clientIp(), p.data.patientId, s.sub);
  done(p.data.patientId);
}

/* ------------------------------ staff accounts (admin) ------------------------------ */

const slugify = (v: string) =>
  v.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i").replace(/^dr\.?\s+/, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

const staffSchema = z.object({
  name: text(80, 3).pipe(z.string().regex(/^[\p{L}\p{M}' .-]+$/u, "Letters, spaces, dots and hyphens only.")),
  email: text(254).pipe(z.email("Enter a valid email address.")),
  role: z.enum(["doctor", "admin"]),
  service: z.string().optional(),
  password,
}).refine((d) => d.role === "admin" || services.some((s) => s.slug === d.service), { path: ["service"], message: "Choose the doctor's specialty." });

export async function createStaff(_p: FormState, form: FormData): Promise<FormState> {
  if (!(await assertSameOrigin())) return bad("Your request could not be verified. Please reload the page.");
  const s = await verifyStaff(true);
  const parsed = staffSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return bad("Please check the highlighted fields.", z.flattenError(parsed.error).fieldErrors, form);
  const d = parsed.data;
  const isDoctor = d.role === "doctor";
  let slug: string | null = null;
  if (isDoctor) {
    const base = slugify(d.name) || "doctor";
    const taken = (await sql`SELECT doctor_slug FROM staff WHERE doctor_slug LIKE ${base + "%"}`) as { doctor_slug: string }[];
    slug = base;
    for (let i = 2; taken.some((t) => t.doctor_slug === slug); i++) slug = `${base}-${i}`;
  }
  try {
    await sql`INSERT INTO staff (email, password_hash, name, role, doctor_slug, service_slug)
              VALUES (${d.email.toLowerCase()}, ${await bcrypt.hash(d.password, 12)}, ${d.name}, ${d.role}, ${slug}, ${isDoctor ? d.service! : null})`;
  } catch (e) {
    if (isUniqueViolation(e)) return bad("An account with this email already exists.", { email: ["An account with this email already exists."] }, form);
    return bad("The account could not be created. Please try again.");
  }
  await audit(`staff_created_${d.role}`, await clientIp(), undefined, s.sub);
  revalidatePath("/staff/team");
  return ok(`${d.name} can now sign in at /staff/login.`);
}

/** Removing a doctor deactivates the account: they lose access at once, but their records stay attributed. */
export async function setStaffActive(form: FormData) {
  if (!(await assertSameOrigin())) return;
  const s = await verifyStaff(true);
  const p = z.object({ id: z.uuid(), active: z.enum(["true", "false"]) }).safeParse(Object.fromEntries(form));
  if (!p.success || p.data.id === s.sub) return; // an admin can't lock themselves out
  const active = p.data.active === "true";
  await sql`UPDATE staff SET active = ${active}, failed_logins = 0, locked_until = NULL WHERE id = ${p.data.id}`;
  await audit(active ? "staff_reactivated" : "staff_deactivated", await clientIp(), undefined, s.sub);
  revalidatePath("/staff/team");
}

export async function resetStaffPassword(_p: FormState, form: FormData): Promise<FormState> {
  if (!(await assertSameOrigin())) return bad("Your request could not be verified. Please reload the page.");
  const s = await verifyStaff(true);
  const id = z.uuid().safeParse(form.get("id"));
  const pw = password.safeParse(form.get("password"));
  if (!id.success) return bad("Unknown account.");
  if (!pw.success) return bad(pw.error.issues[0].message, { password: [pw.error.issues[0].message] });
  await sql`UPDATE staff SET password_hash = ${await bcrypt.hash(pw.data, 12)}, failed_logins = 0, locked_until = NULL WHERE id = ${id.data}`;
  await audit("staff_password_reset", await clientIp(), undefined, s.sub);
  return ok("Password updated.");
}
