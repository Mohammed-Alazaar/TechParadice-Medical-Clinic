import "server-only";
import { sql } from "./db";

/** Used to keep login timing constant when the email is unknown. */
export const DUMMY_HASH = "$2b$12$t5xNAlP.m8DNUTPmLhMZye25XtcgZh35qVdRWyiY.qQMPINij4fIa";

export type PatientAuth = {
  id: string;
  first_name: string;
  password_hash: string;
  failed_logins: number;
  locked_until: string | null;
};

export async function findPatientForLogin(email: string) {
  const rows = (await sql`
    SELECT id, first_name, password_hash, failed_logins, locked_until
    FROM patients WHERE email = ${email} LIMIT 1
  `) as PatientAuth[];
  return rows[0] ?? null;
}

const MAX_FAILED = 5;
const LOCK_MINUTES = 15;

export async function recordFailedLogin(id: string) {
  await sql`
    UPDATE patients SET
      failed_logins = failed_logins + 1,
      locked_until = CASE WHEN failed_logins + 1 >= ${MAX_FAILED} THEN now() + make_interval(mins => ${LOCK_MINUTES}) ELSE locked_until END
    WHERE id = ${id}
  `;
}

export async function recordSuccessfulLogin(id: string) {
  await sql`UPDATE patients SET failed_logins = 0, locked_until = NULL WHERE id = ${id}`;
}

/**
 * Every query is scoped to the session's patient id. A patient can never read
 * another patient's rows, even if they tamper with a URL or form.
 */
export async function getPortalData(patientId: string) {
  const [profile, upcoming, past, results, prescriptions] = await Promise.all([
    sql`SELECT first_name, last_name, birth_date::text, mrn, blood_type, allergies, primary_doctor, insurance FROM patients WHERE id = ${patientId}`,
    sql`SELECT id, reference, service_slug, doctor_slug, visit_type, starts_at FROM appointments
        WHERE patient_id = ${patientId} AND status = 'confirmed' AND starts_at >= now() ORDER BY starts_at LIMIT 10`,
    sql`SELECT id, service_slug, doctor_slug, starts_at FROM appointments
        WHERE patient_id = ${patientId} AND (status = 'completed' OR starts_at < now()) ORDER BY starts_at DESC LIMIT 10`,
    sql`SELECT id, name, value, ref_range, status, note, taken_on::text FROM lab_results WHERE patient_id = ${patientId} ORDER BY taken_on DESC, name LIMIT 20`,
    sql`SELECT id, name, dose, refills, prescriber, valid_until::text FROM prescriptions WHERE patient_id = ${patientId} AND valid_until >= current_date ORDER BY valid_until`,
  ]);
  return {
    profile: profile[0] as {
      first_name: string; last_name: string; birth_date: string; mrn: string; blood_type: string | null;
      allergies: string[]; primary_doctor: string | null; insurance: string | null;
    } | undefined,
    upcoming: upcoming as { id: string; reference: string; service_slug: string; doctor_slug: string | null; visit_type: string; starts_at: string }[],
    past: past as { id: string; service_slug: string; doctor_slug: string | null; starts_at: string }[],
    results: results as { id: string; name: string; value: string; ref_range: string; status: string; note: string | null; taken_on: string }[],
    prescriptions: prescriptions as { id: string; name: string; dose: string; refills: number; prescriber: string; valid_until: string }[],
  };
}

/** Static demo content that isn't modelled in the database yet. */
export const portalExtras = {
  messages: [
    { id: "m1", from: "Dr. Elif Arslan", subject: "Your vitamin D result", date: "2026-11-15", unread: true },
    { id: "m2", from: "Aster Billing", subject: "Receipt for 14 November", date: "2026-11-14", unread: false },
  ],
  invoices: [
    { id: "INV-20931", date: "2026-11-14", amount: 7900, status: "Paid by insurance" },
    { id: "INV-20118", date: "2026-08-02", amount: 1800, status: "Paid" },
  ],
};
