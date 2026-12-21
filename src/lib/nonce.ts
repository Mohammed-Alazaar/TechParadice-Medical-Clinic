import "server-only";
import { headers } from "next/headers";

/** Reads the per-request CSP nonce set by src/proxy.ts. Also opts the route into dynamic rendering. */
export async function getNonce() {
  return (await headers()).get("x-nonce") ?? undefined;
}
