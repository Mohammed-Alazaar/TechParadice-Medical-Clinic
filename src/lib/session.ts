import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { cache } from "react";
import { redirect } from "next/navigation";

export const SESSION_COOKIE = "__Host-aster_session";
const SESSION_TTL_SECONDS = 30 * 60; // 30 minutes idle timeout, refreshed on activity

function secretKey() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET must be set to at least 32 characters.");
  }
  return new TextEncoder().encode(secret);
}

export type SessionPayload = { sub: string; name: string; role: "patient" };

export async function encrypt(payload: SessionPayload) {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setIssuedAt()
    .setIssuer("aster-clinic")
    .setAudience("aster-portal")
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(secretKey());
}

export async function decrypt(token: string | undefined) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey(), {
      algorithms: ["HS256"],
      issuer: "aster-clinic",
      audience: "aster-portal",
    });
    return payload as unknown as SessionPayload & { exp: number };
  } catch {
    return null;
  }
}

export async function createSession(payload: SessionPayload) {
  const token = await encrypt(payload);
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    // __Host- cookies require Secure; browsers allow Secure cookies on http://localhost.
    secure: true,
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
    priority: "high",
  });
}

export async function deleteSession() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

/** Data Access Layer check: always verify the session where data is read, not only in the proxy. */
export const verifySession = cache(async () => {
  const store = await cookies();
  const session = await decrypt(store.get(SESSION_COOKIE)?.value);
  if (!session?.sub) redirect("/portal/login");
  return session;
});

export async function optionalSession() {
  const store = await cookies();
  return decrypt(store.get(SESSION_COOKIE)?.value);
}

/* ------------------------------------------------------------------ */
/* Staff sessions: separate cookie, audience and lifetime from patients */
/* ------------------------------------------------------------------ */

export const STAFF_COOKIE = "__Host-aster_staff";
const STAFF_TTL_SECONDS = 60 * 60; // 1 hour

export type StaffSession = { sub: string; name: string; role: "doctor" | "admin"; doctor: string | null; service?: string | null };

export async function createStaffSession(payload: StaffSession) {
  const token = await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setIssuedAt()
    .setIssuer("aster-clinic")
    .setAudience("aster-staff")
    .setExpirationTime(`${STAFF_TTL_SECONDS}s`)
    .sign(secretKey());
  const store = await cookies();
  store.set(STAFF_COOKIE, token, { httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: STAFF_TTL_SECONDS, priority: "high" });
}

export async function deleteStaffSession() {
  (await cookies()).delete(STAFF_COOKIE);
}

export async function optionalStaffSession() {
  const token = (await cookies()).get(STAFF_COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey(), { algorithms: ["HS256"], issuer: "aster-clinic", audience: "aster-staff" });
    const p = payload as unknown as StaffSession;
    if (p.role !== "doctor" && p.role !== "admin") return null;
    return p;
  } catch {
    return null;
  }
}

/**
 * Authoritative check for staff pages, actions and file routes. Besides the signed token, it
 * re-reads the account from the database on every request, so a deactivated doctor or a role
 * change takes effect immediately instead of when the token expires.
 */
export const currentStaff = cache(async (): Promise<StaffSession | null> => {
  const s = await optionalStaffSession();
  if (!s?.sub) return null;
  const { sql } = await import("./db");
  const rows = (await sql`SELECT name, role, doctor_slug, service_slug FROM staff WHERE id = ${s.sub} AND active LIMIT 1`) as
    { name: string; role: "doctor" | "admin"; doctor_slug: string | null; service_slug: string | null }[];
  const r = rows[0];
  if (!r) return null;
  return { sub: s.sub, name: r.name, role: r.role, doctor: r.doctor_slug, service: r.service_slug };
});

export const verifyStaff = cache(async (requireAdmin = false) => {
  const s = await currentStaff();
  if (!s) redirect("/staff/login");
  if (requireAdmin && s.role !== "admin") redirect("/staff");
  return s;
});
