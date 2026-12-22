import "server-only";
import { randomInt } from "node:crypto";
import { sql } from "./db";
import type { StaffSession } from "./session";

/**
 * Clinical records data layer.
 *
 * Access rule for a patient file, enforced in SQL everywhere:
 *   - admins can open every file;
 *   - a doctor can open a file when they are on the patient's care team,
 *     or the patient has an appointment assigned to them.
 */
export async function canAccessPatient(s: StaffSession, patientId: string) {
  const rows = (await sql`
    SELECT 1 FROM patients p
    WHERE p.id = ${patientId} AND (
      ${s.role === "admin"}
      OR EXISTS (SELECT 1 FROM care_team c WHERE c.patient_id = p.id AND c.staff_id = ${s.sub})
      OR EXISTS (SELECT 1 FROM appointments a WHERE a.patient_id = p.id AND a.doctor_slug = ${s.doctor})
    ) LIMIT 1`) as unknown[];
  return rows.length > 0;
}

export type PatientRow = {
  id: string; mrn: string; first_name: string; last_name: string; email: string; phone: string | null;
  birth_date: string; blood_type: string | null; allergies: string[]; conditions: string[];
  insurance: string | null; has_portal: boolean; created_at: string;
  last_visit: string | null; next_visit: string | null; visits: number;
};

export async function listPatientFiles(s: StaffSession, q?: string) {
  const like = q ? `%${q.replace(/[%_\\]/g, (m) => "\\" + m)}%` : null;
  return (await sql`
    SELECT p.id, p.mrn, p.first_name, p.last_name, p.email::text, p.phone, p.birth_date::text, p.blood_type,
           p.allergies, p.conditions, p.insurance, (p.password_hash IS NOT NULL) AS has_portal, p.created_at,
           (SELECT max(starts_at) FROM appointments a WHERE a.patient_id = p.id AND a.starts_at < now()) AS last_visit,
           (SELECT min(starts_at) FROM appointments a WHERE a.patient_id = p.id AND a.starts_at >= now() AND a.status = 'confirmed') AS next_visit,
           (SELECT count(*)::int FROM appointments a WHERE a.patient_id = p.id) AS visits
    FROM patients p
    WHERE (
      ${s.role === "admin"}
      OR EXISTS (SELECT 1 FROM care_team c WHERE c.patient_id = p.id AND c.staff_id = ${s.sub})
      OR EXISTS (SELECT 1 FROM appointments a WHERE a.patient_id = p.id AND a.doctor_slug = ${s.doctor})
    )
    AND (${like}::text IS NULL OR p.first_name || ' ' || p.last_name ILIKE ${like} OR p.email ILIKE ${like} OR p.mrn ILIKE ${like})
    ORDER BY p.last_name, p.first_name
    LIMIT 500`) as PatientRow[];
}

export type NoteRow = { id: string; kind: string; title: string; body: string; shared: boolean; created_at: string; author: string };
export type RxRow = { id: string; name: string; dose: string; instructions: string | null; refills: number; prescriber: string; valid_until: string; status: string; created_at: string };
export type LabRow = { id: string; name: string; value: string; ref_range: string; status: string; note: string | null; taken_on: string };
export type DocRow = { id: string; title: string; category: string; filename: string; size_bytes: number; shared: boolean; created_at: string; uploader: string };
export type VisitRow = { id: string; reference: string; service_slug: string; doctor_slug: string | null; visit_type: string; starts_at: string; status: string; reason: string | null };

/** Full patient file. Callers must check canAccessPatient first (staff) or pass the session's own id (patient). */
export async function getPatientFile(patientId: string, opts: { patientView?: boolean } = {}) {
  const pv = opts.patientView === true;
  const [p, notes, rx, labs, docs, visits, team] = await Promise.all([
    sql`SELECT id, mrn, first_name, last_name, email::text, phone, birth_date::text, blood_type, allergies, conditions,
               primary_doctor, insurance, (password_hash IS NOT NULL) AS has_portal, created_at
        FROM patients WHERE id = ${patientId}`,
    sql`SELECT n.id, n.kind, n.title, n.body, n.shared, n.created_at, s.name AS author
        FROM clinical_notes n JOIN staff s ON s.id = n.author_id
        WHERE n.patient_id = ${patientId} AND (NOT ${pv} OR (n.shared AND n.kind <> 'internal'))
        ORDER BY n.created_at DESC LIMIT 200`,
    sql`SELECT id, name, dose, instructions, refills, prescriber, valid_until::text, status, created_at
        FROM prescriptions WHERE patient_id = ${patientId}
        ORDER BY (status = 'active' AND valid_until >= current_date) DESC, created_at DESC LIMIT 200`,
    sql`SELECT id, name, value, ref_range, status, note, taken_on::text FROM lab_results
        WHERE patient_id = ${patientId} ORDER BY taken_on DESC, name LIMIT 200`,
    sql`SELECT d.id, d.title, d.category, d.filename, d.size_bytes, d.shared, d.created_at, s.name AS uploader
        FROM documents d JOIN staff s ON s.id = d.uploaded_by
        WHERE d.patient_id = ${patientId} AND d.deleted_at IS NULL AND (NOT ${pv} OR d.shared)
        ORDER BY d.created_at DESC LIMIT 200`,
    sql`SELECT id, reference, service_slug, doctor_slug, visit_type, starts_at, status, reason
        FROM appointments WHERE patient_id = ${patientId} ORDER BY starts_at DESC LIMIT 200`,
    sql`SELECT s.id, s.name, s.service_slug, s.doctor_slug FROM care_team c JOIN staff s ON s.id = c.staff_id
        WHERE c.patient_id = ${patientId} AND s.active ORDER BY s.name`,
  ]);
  const profile = p[0] as (Omit<PatientRow, "last_visit" | "next_visit" | "visits"> & { primary_doctor: string | null }) | undefined;
  return {
    profile,
    notes: notes as NoteRow[],
    prescriptions: rx as RxRow[],
    labs: labs as LabRow[],
    documents: docs as DocRow[],
    visits: visits as VisitRow[],
    team: team as { id: string; name: string; service_slug: string | null; doctor_slug: string | null }[],
  };
}

export async function addToCareTeam(patientId: string, staffId: string) {
  await sql`INSERT INTO care_team (patient_id, staff_id) VALUES (${patientId}, ${staffId}) ON CONFLICT DO NOTHING`;
}

/** Medical record number, e.g. AST-482913. Retries on the rare collision. */
export async function newMrn() {
  for (let i = 0; i < 5; i++) {
    const mrn = `AST-${randomInt(100000, 999999)}`;
    const r = (await sql`SELECT 1 FROM patients WHERE mrn = ${mrn}`) as unknown[];
    if (!r.length) return mrn;
  }
  throw new Error("Could not allocate an MRN");
}

export async function listDoctorsForAssign() {
  return (await sql`SELECT id, name, service_slug FROM staff WHERE role = 'doctor' AND active ORDER BY name`) as
    { id: string; name: string; service_slug: string | null }[];
}

export async function listTeam() {
  return (await sql`
    SELECT s.id, s.name, s.email::text, s.role, s.doctor_slug, s.service_slug, s.active, s.last_login_at, s.locked_until, s.created_at,
           (SELECT count(*)::int FROM care_team c WHERE c.staff_id = s.id) AS patients
    FROM staff s ORDER BY s.active DESC, s.role, s.name`) as
    { id: string; name: string; email: string; role: string; doctor_slug: string | null; service_slug: string | null; active: boolean;
      last_login_at: string | null; locked_until: string | null; created_at: string; patients: number }[];
}

/** Escapes a value for CSV and neutralises spreadsheet formula injection (=, +, -, @, tab, CR). */
export function csvCell(v: unknown) {
  let s = v == null ? "" : Array.isArray(v) ? v.join("; ") : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
