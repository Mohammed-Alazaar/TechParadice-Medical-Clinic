import "server-only";
import { neon } from "@neondatabase/serverless";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set.");

/**
 * Tagged-template SQL client. Every value is sent as a bound parameter,
 * so user input is never concatenated into SQL (no SQL injection).
 */
export const sql = neon(url);

export function isUniqueViolation(e: unknown) {
  return typeof e === "object" && e !== null && "code" in e && (e as { code?: string }).code === "23505";
}
