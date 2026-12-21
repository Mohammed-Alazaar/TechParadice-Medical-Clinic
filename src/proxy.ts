import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

const SESSION_COOKIE = "__Host-aster_session";
const STAFF_COOKIE = "__Host-aster_staff";

function buildCsp(nonce: string) {
  const isDev = process.env.NODE_ENV === "development";
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    // Inline style attributes are needed by the Next.js dev overlay only.
    isDev ? "style-src 'self' 'unsafe-inline'" : `style-src 'self' 'nonce-${nonce}'`,
    "img-src 'self' blob: data:",
    "font-src 'self'",
    "connect-src 'self'",
    "frame-src 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "manifest-src 'self'",
    "worker-src 'self'",
    isDev ? "" : "upgrade-insecure-requests",
  ]
    .filter(Boolean)
    .join("; ");
}

async function hasValidSession(req: NextRequest, cookie = SESSION_COOKIE, audience = "aster-portal") {
  const token = req.cookies.get(cookie)?.value;
  const secret = process.env.SESSION_SECRET;
  if (!token || !secret) return false;
  try {
    await jwtVerify(token, new TextEncoder().encode(secret), {
      algorithms: ["HS256"],
      issuer: "aster-clinic",
      audience,
    });
    return true;
  } catch {
    return false;
  }
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Optimistic auth check for the patient portal. The real check happens again in the
  // data access layer (verifySession) before any patient data is read.
  if (pathname.startsWith("/portal")) {
    const authed = await hasValidSession(request);
    if (pathname === "/portal/login" && authed) return NextResponse.redirect(new URL("/portal", request.url));
    if (pathname !== "/portal/login" && !authed) return NextResponse.redirect(new URL("/portal/login", request.url));
  }

  if (pathname.startsWith("/staff")) {
    const authed = await hasValidSession(request, STAFF_COOKIE, "aster-staff");
    if (pathname === "/staff/login" && authed) return NextResponse.redirect(new URL("/staff", request.url));
    if (pathname !== "/staff/login" && !authed) return NextResponse.redirect(new URL("/staff/login", request.url));
  }

  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const csp = buildCsp(nonce);

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", csp);
  return response;
}

export const config = {
  matcher: [
    {
      source: "/((?!api|_next/static|_next/image|favicon.ico|icon.svg|robots.txt|sitemap.xml|manifest.webmanifest|.well-known).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
