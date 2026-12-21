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
