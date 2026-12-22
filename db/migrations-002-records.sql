-- 002: clinical records system (care teams, notes, medicines, PDF documents, doctor accounts)
ALTER TABLE patients ALTER COLUMN password_hash DROP NOT NULL;   -- staff-created files may have no portal login yet
ALTER TABLE patients ADD COLUMN IF NOT EXISTS phone text;
ALTER TABLE patients ADD COLUMN IF NOT EXISTS conditions text[] NOT NULL DEFAULT '{}';
ALTER TABLE patients ADD COLUMN IF NOT EXISTS created_by uuid REFERENCES staff(id);

ALTER TABLE staff ADD COLUMN IF NOT EXISTS service_slug text;
ALTER TABLE staff ADD COLUMN IF NOT EXISTS active boolean NOT NULL DEFAULT true;
UPDATE staff SET service_slug = 'family-medicine' WHERE doctor_slug = 'elif-arslan' AND service_slug IS NULL;

-- Which doctors may open which patient files (in addition to doctors the patient has booked with)
CREATE TABLE IF NOT EXISTS care_team (
  patient_id uuid NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  staff_id   uuid NOT NULL REFERENCES staff(id) ON DELETE CASCADE,
  added_at   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (patient_id, staff_id)
);

CREATE TABLE IF NOT EXISTS clinical_notes (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id  uuid NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  author_id   uuid NOT NULL REFERENCES staff(id),
  kind        text NOT NULL CHECK (kind IN ('visit','diagnosis','plan','internal')),
  title       text NOT NULL CHECK (char_length(title) <= 140),
  body        text NOT NULL CHECK (char_length(body) <= 5000),
  shared      boolean NOT NULL DEFAULT false,         -- visible to the patient in their portal
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS clinical_notes_patient_idx ON clinical_notes (patient_id, created_at DESC);

ALTER TABLE prescriptions ADD COLUMN IF NOT EXISTS instructions text;
ALTER TABLE prescriptions ADD COLUMN IF NOT EXISTS prescribed_by uuid REFERENCES staff(id);
ALTER TABLE prescriptions ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','stopped'));
ALTER TABLE prescriptions ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now();
ALTER TABLE prescriptions ADD COLUMN IF NOT EXISTS stopped_at timestamptz;

ALTER TABLE lab_results ADD COLUMN IF NOT EXISTS added_by uuid REFERENCES staff(id);

-- PDF results and reports. Stored in Postgres so a file never has a public URL:
-- every download goes through an access-checked route.
CREATE TABLE IF NOT EXISTS documents (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id  uuid NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  uploaded_by uuid NOT NULL REFERENCES staff(id),
  title       text NOT NULL CHECK (char_length(title) <= 140),
  category    text NOT NULL CHECK (category IN ('lab','imaging','report','referral','other')),
  filename    text NOT NULL,
  size_bytes  int  NOT NULL CHECK (size_bytes > 0 AND size_bytes <= 4194304),
  sha256      text NOT NULL,
  content     bytea NOT NULL,
  shared      boolean NOT NULL DEFAULT true,
  created_at  timestamptz NOT NULL DEFAULT now(),
  deleted_at  timestamptz
);
CREATE INDEX IF NOT EXISTS documents_patient_idx ON documents (patient_id, created_at DESC);
