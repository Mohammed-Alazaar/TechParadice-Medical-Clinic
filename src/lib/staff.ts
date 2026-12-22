import "server-only";
import { sql } from "./db";
import { doctors } from "./data";
import type { StaffSession } from "./session";

export type StaffAuth = {
  id: string; name: string; role: "doctor" | "admin"; doctor_slug: string | null; service_slug: string | null;
  password_hash: string; locked_until: string | null;
};

export async function findStaffForLogin(email: string) {
  const rows = (await sql`
    SELECT id, name, role, doctor_slug, service_slug, password_hash, locked_until FROM staff WHERE email = ${email} AND active LIMIT 1
  `) as StaffAuth[];
  return rows[0] ?? null;
}

export async function recordStaffFailedLogin(id: string) {
  await sql`
    UPDATE staff SET failed_logins = failed_logins + 1,
      locked_until = CASE WHEN failed_logins + 1 >= 5 THEN now() + interval '15 minutes' ELSE locked_until END
    WHERE id = ${id}`;
}

export async function recordStaffLogin(id: string) {
  await sql`UPDATE staff SET failed_logins = 0, locked_until = NULL, last_login_at = now() WHERE id = ${id}`;
}

/** The service a doctor belongs to, so they also see "first available" bookings for it. */
export function serviceOf(doctorSlug: string | null, stored?: string | null) {
  return stored ?? doctors.find((d) => d.slug === doctorSlug)?.serviceSlug ?? null;
}

export type ApptRow = {
  id: string; reference: string; service_slug: string; doctor_slug: string | null; visit_type: string;
  starts_at: string; first_name: string; last_name: string; email: string; phone: string; birth_date: string;
  new_patient: boolean; reason: string | null; status: string;
};

/**
 * Appointments visible to this staff member. The scope is enforced in SQL:
 * admins see everything, doctors only their own bookings plus unassigned ones in their service.
 */
export async function listAppointments(s: StaffSession, opts: { range: "today" | "upcoming" | "past" | "all"; status?: string; q?: string }) {
  const isAdmin = s.role === "admin";
  const doc = s.doctor;
  const svc = serviceOf(doc, s.service);
  const q = opts.q ? `%${opts.q.replace(/[%_\\]/g, (m) => "\\" + m)}%` : null;
  const status = opts.status && ["confirmed", "cancelled", "completed", "no-show"].includes(opts.status) ? opts.status : null;
  return (await sql`
    SELECT id, reference, service_slug, doctor_slug, visit_type, starts_at, first_name, last_name, email, phone,
           birth_date::text, new_patient, reason, status
    FROM appointments
    WHERE (${isAdmin} OR doctor_slug = ${doc} OR (doctor_slug IS NULL AND service_slug = ${svc}))
      AND (${opts.range} <> 'today' OR (starts_at AT TIME ZONE 'Europe/Istanbul')::date = (now() AT TIME ZONE 'Europe/Istanbul')::date)
      AND (${opts.range} <> 'upcoming' OR starts_at >= now())
      AND (${opts.range} <> 'past' OR starts_at < now())
      AND (${status}::text IS NULL OR status = ${status})
      AND (${q}::text IS NULL OR first_name || ' ' || last_name ILIKE ${q} OR email ILIKE ${q} OR reference ILIKE ${q})
    ORDER BY CASE WHEN ${opts.range} = 'past' THEN NULL ELSE starts_at END ASC NULLS LAST, starts_at DESC
    LIMIT 200
  `) as ApptRow[];
}

export async function listPatients(s: StaffSession, q?: string) {
  const isAdmin = s.role === "admin";
  const doc = s.doctor;
  const svc = serviceOf(doc, s.service);
  const like = q ? `%${q.replace(/[%_\\]/g, (m) => "\\" + m)}%` : null;
  return (await sql`
    SELECT lower(email::text) AS email, max(first_name) AS first_name, max(last_name) AS last_name, max(phone) AS phone,
           max(birth_date)::text AS birth_date, count(*)::int AS visits,
           max(starts_at) FILTER (WHERE starts_at < now()) AS last_visit,
           min(starts_at) FILTER (WHERE starts_at >= now() AND status = 'confirmed') AS next_visit,
           bool_or(patient_id IS NOT NULL) AS has_portal
    FROM appointments
    WHERE (${isAdmin} OR doctor_slug = ${doc} OR (doctor_slug IS NULL AND service_slug = ${svc}))
      AND (${like}::text IS NULL OR first_name || ' ' || last_name ILIKE ${like} OR email ILIKE ${like})
    GROUP BY lower(email::text)
    ORDER BY max(starts_at) DESC
    LIMIT 200
  `) as { email: string; first_name: string; last_name: string; phone: string; birth_date: string; visits: number; last_visit: string | null; next_visit: string | null; has_portal: boolean }[];
}

export async function stats(s: StaffSession) {
  const isAdmin = s.role === "admin";
  const doc = s.doctor;
  const svc = serviceOf(doc, s.service);
  const [a] = (await sql`
    SELECT
      count(*) FILTER (WHERE (starts_at AT TIME ZONE 'Europe/Istanbul')::date = (now() AT TIME ZONE 'Europe/Istanbul')::date AND status <> 'cancelled')::int AS today,
      count(*) FILTER (WHERE starts_at >= now() AND status = 'confirmed')::int AS upcoming,
      count(*) FILTER (WHERE status = 'completed')::int AS completed,
      count(*) FILTER (WHERE status = 'cancelled')::int AS cancelled,
      count(*) FILTER (WHERE status = 'no-show')::int AS no_show,
      count(*) FILTER (WHERE created_at >= now() - interval '7 days')::int AS booked_7d,
      count(*) FILTER (WHERE visit_type = 'video')::int AS video,
      count(DISTINCT lower(email::text))::int AS patients
    FROM appointments
    WHERE (${isAdmin} OR doctor_slug = ${doc} OR (doctor_slug IS NULL AND service_slug = ${svc}))
  `) as Record<string, number>[];
  return a;
}

export async function adminCounts() {
  const [c] = (await sql`
    SELECT (SELECT count(*) FROM contact_messages WHERE status = 'new')::int AS new_messages,
           (SELECT count(*) FROM job_applications WHERE status = 'new')::int AS new_applications,
           (SELECT count(*) FROM newsletter_subscribers)::int AS subscribers,
           (SELECT count(*) FROM patients)::int AS portal_accounts,
           (SELECT count(*) FROM audit_log WHERE event LIKE '%failed%' AND created_at >= now() - interval '24 hours')::int AS failed_logins_24h
  `) as Record<string, number>[];
  return c;
}

export async function bookingsByService() {
  return (await sql`
    SELECT service_slug, count(*)::int AS n FROM appointments WHERE status <> 'cancelled'
    GROUP BY service_slug ORDER BY n DESC
  `) as { service_slug: string; n: number }[];
}

export async function listMessages() {
  return (await sql`SELECT id, reference, name, email, phone, topic, message, status, created_at FROM contact_messages ORDER BY created_at DESC LIMIT 100`) as
    { id: string; reference: string; name: string; email: string; phone: string | null; topic: string; message: string; status: string; created_at: string }[];
}
export async function listApplications() {
  return (await sql`SELECT id, reference, name, email, role, message, status, created_at FROM job_applications ORDER BY created_at DESC LIMIT 100`) as
    { id: string; reference: string; name: string; email: string; role: string; message: string; status: string; created_at: string }[];
}
export async function listSubscribers() {
  return (await sql`SELECT email, confirmed, created_at FROM newsletter_subscribers ORDER BY created_at DESC LIMIT 200`) as
    { email: string; confirmed: boolean; created_at: string }[];
}
export async function listStaff() {
  return (await sql`SELECT id, name, email, role, doctor_slug, last_login_at, locked_until FROM staff ORDER BY role, name`) as
    { id: string; name: string; email: string; role: string; doctor_slug: string | null; last_login_at: string | null; locked_until: string | null }[];
}
export async function listAudit() {
  return (await sql`SELECT id, event, patient_id, staff_id, ip_hash, created_at FROM audit_log ORDER BY created_at DESC LIMIT 200`) as
    { id: number; event: string; patient_id: string | null; staff_id: string | null; ip_hash: string | null; created_at: string }[];
}
