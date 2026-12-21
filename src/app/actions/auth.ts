"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { loginSchema, type FormState } from "@/lib/validation";
import { createSession, deleteSession, optionalSession } from "@/lib/session";
import { DUMMY_HASH, findPatientForLogin, recordFailedLogin, recordSuccessfulLogin } from "@/lib/patients";
import { assertSameOrigin, audit, clientIp, hashIp, rateLimit } from "@/lib/security";

const INVALID = "That email and password combination didn't match our records.";
const LOCKED = "This account is temporarily locked after several failed attempts. Try again in 15 minutes or contact us to reset your password.";

export async function login(_prev: FormState, form: FormData): Promise<FormState> {
  if (!(await assertSameOrigin())) return { status: "error", message: "Your request could not be verified. Please reload the page." };

  const ip = await clientIp();
  const ipLimit = await rateLimit(`login-ip:${hashIp(ip)}`, 20, 15 * 60_000);
  if (!ipLimit.allowed) return { status: "error", message: "Too many sign-in attempts. Please wait 15 minutes and try again." };

  const parsed = loginSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { status: "error", message: INVALID, values: { email: String(form.get("email") ?? "").slice(0, 254) } };
  const email = parsed.data.email.toLowerCase();

  let patient;
  try {
    patient = await findPatientForLogin(email);
  } catch {
    return { status: "error", message: "Sign-in is temporarily unavailable. Please try again shortly." };
  }

  // Always run bcrypt so response time doesn't reveal whether the email exists.
  const ok = await bcrypt.compare(parsed.data.password, patient?.password_hash ?? DUMMY_HASH);

  if (patient?.locked_until && new Date(patient.locked_until) > new Date()) {
    await audit("login_locked", ip, patient.id);
    return { status: "error", message: LOCKED, values: { email } };
  }
  if (!patient || !ok) {
    if (patient) {
      await recordFailedLogin(patient.id);
      await audit("login_failed", ip, patient.id);
    } else {
      await audit("login_unknown_email", ip);
    }
    return { status: "error", message: INVALID, values: { email } };
  }

  await recordSuccessfulLogin(patient.id);
  await audit("login_success", ip, patient.id);
  await createSession({ sub: patient.id, name: patient.first_name, role: "patient" });
  redirect("/portal");
}

export async function logout() {
  const session = await optionalSession();
  if (session?.sub) await audit("logout", await clientIp(), session.sub);
  await deleteSession();
  redirect("/portal/login?signed_out=1");
}
