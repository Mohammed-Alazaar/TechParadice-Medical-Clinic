-- Aster Medical Clinic schema (PostgreSQL / Neon)
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS citext;

CREATE TABLE IF NOT EXISTS patients (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email         citext UNIQUE NOT NULL,
  password_hash text NOT NULL,
  first_name    text NOT NULL CHECK (char_length(first_name) <= 80),
  last_name     text NOT NULL CHECK (char_length(last_name) <= 80),
  birth_date    date NOT NULL,
  mrn           text UNIQUE NOT NULL,
  blood_type    text,
  allergies     text[] NOT NULL DEFAULT '{}',
  primary_doctor text,
  insurance     text,
  failed_logins int NOT NULL DEFAULT 0,
  locked_until  timestamptz,
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS appointments (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference     text UNIQUE NOT NULL,
  patient_id    uuid REFERENCES patients(id) ON DELETE SET NULL,
  service_slug  text NOT NULL,
  doctor_slug   text,
  visit_type    text NOT NULL CHECK (visit_type IN ('in-person','video')),
  starts_at     timestamptz NOT NULL,
  first_name    text NOT NULL,
  last_name     text NOT NULL,
  email         citext NOT NULL,
  phone         text NOT NULL,
  birth_date    date NOT NULL,
  new_patient   boolean NOT NULL DEFAULT true,
  reason        text CHECK (char_length(reason) <= 600),
  status        text NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed','cancelled','completed','no-show')),
  created_at    timestamptz NOT NULL DEFAULT now()
);
-- One booking per doctor per time slot (double-booking protection at the database level)
CREATE UNIQUE INDEX IF NOT EXISTS appointments_doctor_slot_uniq
  ON appointments (doctor_slug, starts_at) WHERE doctor_slug IS NOT NULL AND status = 'confirmed';
CREATE INDEX IF NOT EXISTS appointments_patient_idx ON appointments (patient_id, starts_at);

CREATE TABLE IF NOT EXISTS lab_results (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  name       text NOT NULL,
  value      text NOT NULL,
  ref_range  text NOT NULL,
  status     text NOT NULL CHECK (status IN ('normal','low','high')),
  note       text,
  taken_on   date NOT NULL
);

CREATE TABLE IF NOT EXISTS prescriptions (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  name       text NOT NULL,
  dose       text NOT NULL,
  refills    int NOT NULL DEFAULT 0,
  prescriber text NOT NULL,
  valid_until date NOT NULL
);

CREATE TABLE IF NOT EXISTS contact_messages (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference  text UNIQUE NOT NULL,
  name       text NOT NULL,
  email      citext NOT NULL,
  phone      text,
  topic      text NOT NULL,
  message    text NOT NULL CHECK (char_length(message) <= 2000),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  email      citext PRIMARY KEY,
  confirmed  boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS job_applications (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference  text UNIQUE NOT NULL,
  name       text NOT NULL,
  email      citext NOT NULL,
  role       text NOT NULL,
  message    text NOT NULL CHECK (char_length(message) <= 1500),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Fixed-window rate limiting shared across serverless instances
CREATE TABLE IF NOT EXISTS rate_limits (
  key          text PRIMARY KEY,
  hits         int NOT NULL,
  window_start timestamptz NOT NULL
);

-- Security audit trail (no PHI stored here)
CREATE TABLE IF NOT EXISTS audit_log (
  id         bigserial PRIMARY KEY,
  event      text NOT NULL,
  patient_id uuid,
  ip_hash    text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS audit_log_created_idx ON audit_log (created_at DESC);

-- Staff (doctors and administrators) for the internal dashboards
CREATE TABLE IF NOT EXISTS staff (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email         citext UNIQUE NOT NULL,
  password_hash text NOT NULL,
  name          text NOT NULL,
  role          text NOT NULL CHECK (role IN ('doctor','admin')),
  doctor_slug   text,
  failed_logins int NOT NULL DEFAULT 0,
  locked_until  timestamptz,
  last_login_at timestamptz,
  created_at    timestamptz NOT NULL DEFAULT now(),
  CHECK (role = 'admin' OR doctor_slug IS NOT NULL)
);
ALTER TABLE contact_messages ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'new' CHECK (status IN ('new','read','resolved'));
ALTER TABLE job_applications ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'new' CHECK (status IN ('new','reviewing','rejected','hired'));
ALTER TABLE appointments ADD COLUMN IF NOT EXISTS updated_at timestamptz;
ALTER TABLE audit_log ADD COLUMN IF NOT EXISTS staff_id uuid;
