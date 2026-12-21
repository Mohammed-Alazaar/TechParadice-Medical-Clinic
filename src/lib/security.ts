import "server-only";
import { headers } from "next/headers";
import { createHash, randomBytes } from "node:crypto";
import { sql } from "./db";

/**
 * Fixed-window rate limiter stored in Postgres, so limits hold across every
 * serverless instance (an in-memory Map would reset on each cold start).
 * Keys contain a salted hash of the IP, never the raw address.
 */
export async function rateLimit(key: string, limit: number, windowMs: number) {
  try {
    return await dbRateLimit(key, limit, windowMs);
  } catch {
    // If the database is unreachable, degrade to a per-instance limiter instead of failing open.
    return memoryRateLimit(key, limit, windowMs);
  }
}

const memory = new Map<string, number[]>();
function memoryRateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const hits = (memory.get(key) ?? []).filter((t) => now - t < windowMs);
  const allowed = hits.length < limit;
  if (allowed) hits.push(now);
  if (memory.size > 5000) memory.clear();
  memory.set(key, hits);
  return { allowed, remaining: Math.max(0, limit - hits.length), retryAfterMs: allowed ? 0 : windowMs - (now - hits[0]) };
}

async function dbRateLimit(key: string, limit: number, windowMs: number) {
  const seconds = Math.ceil(windowMs / 1000);
  const rows = (await sql`
    INSERT INTO rate_limits (key, hits, window_start) VALUES (${key}, 1, now())
    ON CONFLICT (key) DO UPDATE SET
      hits = CASE WHEN rate_limits.window_start < now() - make_interval(secs => ${seconds}) THEN 1 ELSE rate_limits.hits + 1 END,
      window_start = CASE WHEN rate_limits.window_start < now() - make_interval(secs => ${seconds}) THEN now() ELSE rate_limits.window_start END
    RETURNING hits, extract(epoch FROM (window_start + make_interval(secs => ${seconds}) - now())) AS remaining_s
  `) as { hits: number; remaining_s: string }[];
  const { hits, remaining_s } = rows[0];
  const allowed = hits <= limit;
  return { allowed, remaining: Math.max(0, limit - hits), retryAfterMs: allowed ? 0 : Math.max(1000, Number(remaining_s) * 1000) };
}

/** Salted, truncated hash so we can rate-limit and audit without storing IP addresses. */
export function hashIp(ip: string) {
  return createHash("sha256").update(`${process.env.SESSION_SECRET ?? ""}:${ip}`).digest("base64url").slice(0, 22);
}

export async function audit(event: string, ip: string, patientId?: string, staffId?: string) {
  try {
    await sql`INSERT INTO audit_log (event, patient_id, staff_id, ip_hash) VALUES (${event}, ${patientId ?? null}, ${staffId ?? null}, ${hashIp(ip)})`;
  } catch {
    // Auditing must never break the user flow.
  }
}

/** Best-effort client IP from proxy headers (trust only your own edge in production). */
export async function clientIp() {
  const h = await headers();
  const fwd = h.get("x-forwarded-for");
  return (fwd?.split(",")[0] ?? h.get("x-real-ip") ?? "unknown").trim().slice(0, 64);
}

/**
 * Rejects cross-site form posts. Next.js server actions already compare Origin and Host;
 * this is an explicit second layer for clarity and for route handlers.
 */
export async function assertSameOrigin() {
  const h = await headers();
  const origin = h.get("origin");
  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Human-friendly, non-guessable reference, e.g. AST-7K2M-9QXD */
export function referenceCode(prefix = "AST") {
  const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  const bytes = randomBytes(8);
  let out = "";
  for (let i = 0; i < 8; i++) out += alphabet[bytes[i] % alphabet.length];
  return `${prefix}-${out.slice(0, 4)}-${out.slice(4)}`;
}

/** Honeypot + minimum fill time check for public forms. */
export function looksLikeBot(form: FormData, minMs = 2500) {
  const trap = form.get("company_website");
  if (typeof trap === "string" && trap.length > 0) return true;
  const started = Number(form.get("_ts"));
  if (!Number.isFinite(started)) return true;
  const elapsed = Date.now() - started;
  return elapsed < minMs || elapsed > 1000 * 60 * 60 * 6;
}
