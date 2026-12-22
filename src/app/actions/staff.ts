"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { loginSchema, type FormState } from "@/lib/validation";
import { createStaffSession, deleteStaffSession, optionalStaffSession, verifyStaff } from "@/lib/session";
import { findStaffForLogin, recordStaffFailedLogin, recordStaffLogin, serviceOf } from "@/lib/staff";
import { DUMMY_HASH } from "@/lib/patients";
import { assertSameOrigin, audit, clientIp, hashIp, rateLimit } from "@/lib/security";
import { sql } from "@/lib/db";

const INVALID = "That email and password combination didn't match our records.";

export async function staffLogin(_prev: FormState, form: FormData): Promise<FormState> {
  if (!(await assertSameOrigin())) return { status: "error", message: "Your request could not be verified. Please reload the page." };
  const ip = await clientIp();
  const rl = await rateLimit(`staff-login:${hashIp(ip)}`, 10, 15 * 60_000);
  if (!rl.allowed) return { status: "error", message: "Too many sign-in attempts. Please wait 15 minutes and try again." };

  const parsed = loginSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { status: "error", message: INVALID };
  const email = parsed.data.email.toLowerCase();

  let staff;
  try {
    staff = await findStaffForLogin(email);
  } catch {
    return { status: "error", message: "Sign-in is temporarily unavailable. Please try again shortly." };
  }
  const ok = await bcrypt.compare(parsed.data.password, staff?.password_hash ?? DUMMY_HASH);
  if (staff?.locked_until && new Date(staff.locked_until) > new Date()) {
    await audit("staff_login_locked", ip, undefined, staff.id);
    return { status: "error", message: "This account is temporarily locked after several failed attempts. Try again in 15 minutes.", values: { email } };
  }
  if (!staff || !ok) {
    if (staff) {
      await recordStaffFailedLogin(staff.id);
      await audit("staff_login_failed", ip, undefined, staff.id);
    } else await audit("staff_login_unknown_email", ip);
    return { status: "error", message: INVALID, values: { email } };
  }
  await recordStaffLogin(staff.id);
  await audit("staff_login_success", ip, undefined, staff.id);
  await createStaffSession({ sub: staff.id, name: staff.name, role: staff.role, doctor: staff.doctor_slug, service: staff.service_slug });
  redirect("/staff");
}

export async function staffLogout() {
  const s = await optionalStaffSession();
  if (s) await audit("staff_logout", await clientIp(), undefined, s.sub);
  await deleteStaffSession();
  redirect("/staff/login?signed_out=1");
}

const apptSchema = z.object({
  id: z.uuid(),
  status: z.enum(["confirmed", "cancelled", "completed", "no-show"]),
});

/** Doctors can only change appointments in their own scope; the WHERE clause enforces it. */
export async function setAppointmentStatus(form: FormData) {
  if (!(await assertSameOrigin())) return;
  const s = await verifyStaff();
  const parsed = apptSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return;
  const { id, status } = parsed.data;
  const isAdmin = s.role === "admin";
  const svc = serviceOf(s.doctor, s.service);
  const rows = await sql`
    UPDATE appointments SET status = ${status}, updated_at = now()
    WHERE id = ${id} AND (${isAdmin} OR doctor_slug = ${s.doctor} OR (doctor_slug IS NULL AND service_slug = ${svc}))
    RETURNING id`;
  if (rows.length) await audit(`appointment_${status}`, await clientIp(), undefined, s.sub);
  revalidatePath("/staff");
}

/** A doctor can claim an unassigned "first available" booking in their service. */
export async function claimAppointment(form: FormData) {
  if (!(await assertSameOrigin())) return;
  const s = await verifyStaff();
  if (s.role !== "doctor" || !s.doctor) return;
  const id = z.uuid().safeParse(form.get("id"));
  if (!id.success) return;
  await sql`UPDATE appointments SET doctor_slug = ${s.doctor}, updated_at = now()
            WHERE id = ${id.data} AND doctor_slug IS NULL AND service_slug = ${serviceOf(s.doctor, s.service)}`;
  revalidatePath("/staff");
}

const msgSchema = z.object({ id: z.uuid(), status: z.enum(["new", "read", "resolved"]) });
export async function setMessageStatus(form: FormData) {
  if (!(await assertSameOrigin())) return;
  await verifyStaff(true);
  const p = msgSchema.safeParse(Object.fromEntries(form));
  if (!p.success) return;
  await sql`UPDATE contact_messages SET status = ${p.data.status} WHERE id = ${p.data.id}`;
  revalidatePath("/staff");
}

const appSchema = z.object({ id: z.uuid(), status: z.enum(["new", "reviewing", "rejected", "hired"]) });
export async function setApplicationStatus(form: FormData) {
  if (!(await assertSameOrigin())) return;
  await verifyStaff(true);
  const p = appSchema.safeParse(Object.fromEntries(form));
  if (!p.success) return;
  await sql`UPDATE job_applications SET status = ${p.data.status} WHERE id = ${p.data.id}`;
  revalidatePath("/staff");
}

const unlockSchema = z.object({ id: z.uuid() });
export async function unlockStaff(form: FormData) {
  if (!(await assertSameOrigin())) return;
  const s = await verifyStaff(true);
  const p = unlockSchema.safeParse(Object.fromEntries(form));
  if (!p.success) return;
  await sql`UPDATE staff SET failed_logins = 0, locked_until = NULL WHERE id = ${p.data.id}`;
  await audit("staff_unlocked", await clientIp(), undefined, s.sub);
  revalidatePath("/staff");
}
