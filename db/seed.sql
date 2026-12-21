-- Demo patient. Password: AsterDemo!2026 (bcrypt, cost 12)
INSERT INTO patients (email, password_hash, first_name, last_name, birth_date, mrn, blood_type, allergies, primary_doctor, insurance)
VALUES ('patient@asterclinic.example', '$2b$12$0gaR0HW8StcBQgNl1NDcXOZsWDgS5gQud4HcXzDvrdLoVKx3sJUGO', 'Deniz', 'Yıldız', '1988-04-17', 'AST-104582', 'A Rh+', ARRAY['Penicillin'], 'Dr. Elif Arslan', 'Allianz · Policy ending 4471')
ON CONFLICT (email) DO NOTHING;

INSERT INTO appointments (reference, patient_id, service_slug, doctor_slug, visit_type, starts_at, first_name, last_name, email, phone, birth_date, new_patient, status)
SELECT r.ref, p.id, r.svc, r.doc, r.vt, r.ts::timestamptz, p.first_name, p.last_name, p.email, '+90 000 000 00 00', p.birth_date, false, r.st
FROM patients p, (VALUES
  ('AST-DEMO-0001','family-medicine','elif-arslan','in-person','2027-01-08 10:30+03','confirmed'),
  ('AST-DEMO-0002','cardiology','murat-demir','video','2027-01-21 15:00+03','confirmed'),
  ('AST-DEMO-0003','family-medicine','elif-arslan','in-person','2026-11-14 09:00+03','completed'),
  ('AST-DEMO-0004','dermatology','deniz-aydin','in-person','2026-08-02 11:00+03','completed')
) AS r(ref, svc, doc, vt, ts, st)
WHERE p.email = 'patient@asterclinic.example'
ON CONFLICT (reference) DO NOTHING;

INSERT INTO lab_results (patient_id, name, value, ref_range, status, note, taken_on)
SELECT p.id, r.* FROM patients p, (VALUES
  ('Vitamin D (25-OH)','18 ng/mL','30 – 100','low','Start 2000 IU daily, recheck in 3 months.','2026-11-14'::date),
  ('HbA1c','5.3 %','< 5.7','normal','Normal.','2026-11-14'::date),
  ('LDL Cholesterol','112 mg/dL','< 130','normal','Good. Keep up the walking.','2026-11-14'::date),
  ('TSH','2.1 mIU/L','0.4 – 4.0','normal','Normal thyroid function.','2026-11-14'::date)
) AS r WHERE p.email = 'patient@asterclinic.example'
AND NOT EXISTS (SELECT 1 FROM lab_results l WHERE l.patient_id = p.id);

INSERT INTO prescriptions (patient_id, name, dose, refills, prescriber, valid_until)
SELECT p.id, r.* FROM patients p, (VALUES
  ('Cholecalciferol 2000 IU','1 tablet daily',2,'Dr. Elif Arslan','2027-02-14'::date),
  ('Cetirizine 10 mg','1 tablet as needed',1,'Dr. Elif Arslan','2027-05-01'::date)
) AS r WHERE p.email = 'patient@asterclinic.example'
AND NOT EXISTS (SELECT 1 FROM prescriptions x WHERE x.patient_id = p.id);

-- Demo staff. Doctor: elif.arslan@asterclinic.example / AsterDoctor!2026 · Admin: admin@asterclinic.example / AsterAdmin!2026
INSERT INTO staff (email, password_hash, name, role, doctor_slug) VALUES
  ('elif.arslan@asterclinic.example', '$2b$12$cKiNsNs5h7lKbsbSqY3VC.7LRnAJDuKoFe8hgxg7zZAjoQb.qYkqG', 'Dr. Elif Arslan', 'doctor', 'elif-arslan'),
  ('admin@asterclinic.example', '$2b$12$WID1waDaZFEg6QP3H30Mo.AAx3gJLWXP0aZp03/z/l6Olxf9IZHEu', 'Clinic Administrator', 'admin', NULL)
ON CONFLICT (email) DO NOTHING;
