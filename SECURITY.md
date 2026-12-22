# Security

Health data deserves the highest standard. This project implements:

## Transport & browser hardening
- **Content Security Policy** with a fresh nonce per request (`src/proxy.ts`): `script-src 'self' 'nonce-…' 'strict-dynamic'`, no `unsafe-inline` in production, `object-src 'none'`, `frame-ancestors 'none'`, `form-action 'self'`, `base-uri 'self'`.
- **HSTS** (2 years, preload), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, strict `Referrer-Policy`, restrictive `Permissions-Policy`, `Cross-Origin-Opener-Policy` and `Cross-Origin-Resource-Policy` (`next.config.ts`).
- `X-Powered-By` removed. No third-party scripts, fonts or iframes (fonts are self-hosted by `next/font`; the map is an SVG).

## Authentication & sessions
- Passwords hashed with **bcrypt (cost 12)**.
- **Constant-time login**: bcrypt always runs against a dummy hash for unknown emails, and errors are generic, so accounts can't be enumerated.
- **Account lockout** after 5 failed attempts for 15 minutes (stored in Postgres), plus per-IP rate limiting.
- Sessions are **HS256 JWTs** (issuer + audience checked, algorithm pinned) in a `__Host-` cookie: `HttpOnly`, `Secure`, `SameSite=Strict`, 30-minute expiry.
- **Defence in depth**: the proxy redirects unauthenticated portal requests, and the data access layer (`verifySession`) verifies the session again before any patient data is read. Every portal query is scoped to the session's patient id.
- Portal responses send `Cache-Control: no-store` and `X-Robots-Tag: noindex`.

## Input handling
- Every Server Action validates input on the server with **Zod** schemas: types, formats, length limits and control-character stripping.
- **Same-origin check** on every form post (in addition to Next.js's built-in Server Action origin check), body size limited to 64 KB.
- All SQL uses **parameterised tagged templates** (`@neondatabase/serverless`), never string concatenation.
- React escapes all output; the only raw HTML is JSON-LD, which is serialised with `<` escaped and carries the CSP nonce.
- **Bot protection** without CAPTCHAs: hidden honeypot field + minimum fill-time check. Bots receive a fake success response.

## Data protection
- The app connects with a **least-privilege Postgres role** (`aster_app`, read/write on app tables only), not the database owner.
- **Database-backed rate limiting** works across serverless instances, with an in-memory fallback if the database is unreachable.
- Audit log of sign-in events stores a **salted hash of the IP**, never the raw address, and no health data.
- Double-booking is prevented by a **unique index** on doctor + time slot.
- Errors never expose internal messages to users; only an opaque digest is shown.
- Secrets live only in environment variables; `.env*` files are git-ignored.

## Reporting a vulnerability
See `/.well-known/security.txt` or the `/security` page.

## Staff area

- Separate session cookie and JWT audience from the patient portal, so a patient token can never open `/staff`.
- Role checks run on the server (`verifyStaff(requireAdmin)`) in every page and every server action; doctor queries are filtered by doctor and specialty in SQL.
- Same lockout, rate limiting, constant-time login and audit logging as the patient portal. Admins can review the audit log and unlock accounts.
- All staff pages are `no-store` and `noindex`.

## Clinical records

- **Access rule in SQL:** a doctor can open a patient file only if they are on its care team or the patient is booked with them. Admins can open every file. Each page, server action, file download and export checks this.
- **Instant revocation:** each staff request re-reads the account from the database, so removing a doctor or changing a role takes effect at their next click. Their notes and uploads are not deleted.
- **Private files:** PDFs live in the database and are only served by an access-checked route. The route always sends them as `attachment`, with `nosniff`, `no-store` and a locked-down CSP.
- **Upload checks:** the server checks the file's real PDF signature, not just its name or the type the browser reports. Files over 4 MB are refused before they are read. Each upload is stored with a SHA-256 hash, and uploads are rate-limited.
- **Patients see only what is shared with them:** internal notes are never shown to patients, and doctors choose what goes into the portal. Unknown and forbidden file ids return the same 404.
- **Exports:** CSV exports guard against spreadsheet formula injection. Every record view, report, export, upload and download is written to the audit log.
