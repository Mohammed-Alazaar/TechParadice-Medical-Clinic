# Aster Medical Clinic

A complete, production-grade website for a multi-specialty medical clinic, designed and built by **[TechParadice](https://techparadice.com)** as a portfolio project.

**Live site:** https://aster-clinic.techparadice.com

> Aster Medical Clinic is fictional. All doctors, patients and data are demo content.

## Highlights

- **25+ pages**: home, services (12 detail pages), doctors directory with filters (8 profiles), multi-step online booking, patient portal, insurance & pricing, patient guide, FAQ, health blog, careers, contact, urgent care, privacy (KVKK/GDPR), terms, accessibility and security pages, custom 404 and error pages.
- **Patient portal**: sign-in, upcoming visits, lab results with doctor notes, prescriptions, messages and billing, all read from Postgres and scoped to the signed-in patient.
- **Real database**: Neon serverless Postgres stores appointments, contact messages, newsletter sign-ups, job applications, rate limits and a security audit log.
- **Security first**: see [SECURITY.md](SECURITY.md).
- **SEO**: per-page metadata, JSON-LD (MedicalClinic, Physician, FAQPage, MedicalWebPage), sitemap, robots and web manifest.
- **Accessibility**: semantic landmarks, skip link, keyboard navigation, labelled and announced form errors, reduced-motion support.

## Stack

Next.js 16 (App Router, Server Actions, Proxy) · React 19 · TypeScript · Tailwind CSS v4 · Neon Postgres · Zod · jose · bcryptjs · lucide-react

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in SESSION_SECRET and DATABASE_URL
psql "$DATABASE_URL_OWNER" -f db/schema.sql
psql "$DATABASE_URL_OWNER" -f db/seed.sql
npm run dev
```

Demo portal login: `patient@asterclinic.example` / `AsterDemo!2026`

## Environment variables

| Name | Purpose |
| --- | --- |
| `DATABASE_URL` | Neon pooled connection string for the least-privilege `aster_app` role |
| `SESSION_SECRET` | 32+ random characters used to sign portal sessions |
| `NEXT_PUBLIC_SITE_URL` | Public URL used for canonical links, sitemap and JSON-LD |

## Project structure

```
db/                 schema.sql and seed.sql
src/proxy.ts        per-request CSP nonce + optimistic portal auth check
src/app/            routes (pages, server actions, sitemap, robots, manifest)
src/components/     header, footer, form primitives, UI building blocks
src/lib/            data, db client, session, validation, security helpers
```

---

Designed & built by Tech/Paradice · Your digital world, built.

## Staff dashboards

`/staff/login` signs staff into a separate, role-based area (own cookie `__Host-aster_staff`, 60-minute JWT, audience `aster-staff`).

| Role | Sees |
| --- | --- |
| Doctor | Today's schedule and bookings; patient files for their care team (create patients, clinical notes, prescriptions, lab values, PDF result uploads, share or hide items from the patient); printable patient report; CSV/JSON exports |
| Admin | Everything a doctor can do for every patient, plus clinic-wide stats, assigning doctors to patients, adding/removing doctors and admins, password resets, messages, job applications, subscribers and the security log |
| Patient (portal) | Upcoming visits, visit history, notes their doctor shared, current and past medicines, lab values, PDF results to download, and a full download of their own record |

Scope is enforced in SQL for every query and every server action, not only in the UI.

Demo accounts (fictional data only):

- Doctor: `elif.arslan@asterclinic.example` / `AsterDoctor!2026`
- Admin: `admin@asterclinic.example` / `AsterAdmin!2026`

### Clinical records

- Database changes: `db/migrations-002-records.sql`, demo data: `db/seed-002-records.sql`.
- PDFs are stored in Postgres (`documents.content`), never in public storage. Uploads go to `POST /api/staff/documents`, downloads to `GET /api/files/:id`, and both check access on every request.
