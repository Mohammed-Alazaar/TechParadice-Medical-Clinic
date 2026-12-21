"use server";

import { z } from "zod";
import {
  bookingSchema,
  careerSchema,
  contactSchema,
  formValues,
  newsletterSchema,
  type FormState,
} from "@/lib/validation";
import { assertSameOrigin, clientIp, hashIp, looksLikeBot, rateLimit, referenceCode } from "@/lib/security";
import { isUniqueViolation, sql } from "@/lib/db";
import { optionalSession } from "@/lib/session";
import { doctors, getService } from "@/lib/data";

const GENERIC_ERROR = "Something went wrong. Please try again or call us on +90 000 000 00 00.";
const BOT_SUCCESS: FormState = { status: "success", message: "Thank you. We'll be in touch shortly." };

async function guard(form: FormData, bucket: string, limit: number, windowMs: number): Promise<FormState | null> {
  if (!(await assertSameOrigin())) return { status: "error", message: "Your request could not be verified. Please reload the page." };
  // Bots get a fake success so they learn nothing about the filter.
  if (looksLikeBot(form)) return BOT_SUCCESS;
  const ip = await clientIp();
  const rl = await rateLimit(`${bucket}:${hashIp(ip)}`, limit, windowMs);
  if (!rl.allowed) {
    const mins = Math.ceil(rl.retryAfterMs / 60000);
    return { status: "error", message: `Too many attempts. Please try again in ${mins} minute${mins === 1 ? "" : "s"}.` };
  }
  return null;
}

function invalid(error: z.ZodError, form: FormData): FormState {
  return {
    status: "error",
    message: "Please check the highlighted fields.",
    fieldErrors: z.flattenError(error).fieldErrors as Record<string, string[]>,
    values: formValues(form),
  };
}

export async function bookAppointment(_prev: FormState, form: FormData): Promise<FormState> {
  try {
    const blocked = await guard(form, "booking", 5, 10 * 60_000);
    if (blocked) return blocked;

    const parsed = bookingSchema.safeParse(Object.fromEntries(form));
    if (!parsed.success) return invalid(parsed.error, form);
    const data = parsed.data;

    const service = getService(data.service);
    if (!service) return { status: "error", message: "Please choose a valid service.", values: formValues(form) };
    const doctor = data.doctor ? doctors.find((d) => d.slug === data.doctor && d.serviceSlug === service.slug) : undefined;
    if (data.doctor && !doctor) return { status: "error", message: "That doctor isn't available for this service.", values: formValues(form) };

    // Clinic runs on Istanbul time (UTC+3, no DST).
    const startsAt = new Date(`${data.date}T${data.time}:00+03:00`);
    if (startsAt.getTime() < Date.now()) return { status: "error", message: "That time has already passed. Please pick another slot.", values: formValues(form) };

    const session = await optionalSession();
    const reference = referenceCode();
    try {
      await sql`
        INSERT INTO appointments (reference, patient_id, service_slug, doctor_slug, visit_type, starts_at,
          first_name, last_name, email, phone, birth_date, new_patient, reason)
        VALUES (${reference}, ${session?.sub ?? null}, ${service.slug}, ${doctor?.slug ?? null}, ${data.visitType}, ${startsAt.toISOString()},
          ${data.firstName}, ${data.lastName}, ${data.email.toLowerCase()}, ${data.phone}, ${data.birthDate}, ${data.newPatient === "yes"}, ${data.reason || null})
      `;
    } catch (e) {
      if (isUniqueViolation(e)) {
        return { status: "error", message: "Sorry, that slot was just taken. Please choose another time.", values: formValues(form) };
      }
      throw e;
    }
    // We deliberately never log patient details (PHI) to the console or analytics.
    return {
      status: "success",
      message: "Your appointment request is confirmed.",
      reference,
      details: {
        Service: service.name,
        Doctor: doctor?.name ?? "First available doctor",
        Date: new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long" }).format(new Date(data.date + "T00:00:00")),
        Time: data.time,
        Visit: data.visitType === "video" ? "Video consultation" : "In person, Çankaya clinic",
      },
    };
  } catch {
    return { status: "error", message: GENERIC_ERROR };
  }
}

export async function sendContact(_prev: FormState, form: FormData): Promise<FormState> {
  try {
    const blocked = await guard(form, "contact", 5, 10 * 60_000);
    if (blocked) return blocked;
    const parsed = contactSchema.safeParse(Object.fromEntries(form));
    if (!parsed.success) return invalid(parsed.error, form);
    const d = parsed.data;
    const reference = referenceCode("MSG");
    await sql`INSERT INTO contact_messages (reference, name, email, phone, topic, message)
              VALUES (${reference}, ${d.name}, ${d.email.toLowerCase()}, ${d.phone || null}, ${d.topic}, ${d.message})`;
    return { status: "success", message: "Thanks, your message has reached our patient team. We reply within one working day.", reference };
  } catch {
    return { status: "error", message: GENERIC_ERROR };
  }
}

export async function subscribe(_prev: FormState, form: FormData): Promise<FormState> {
  try {
    const blocked = await guard(form, "newsletter", 3, 10 * 60_000);
    if (blocked) return blocked;
    const parsed = newsletterSchema.safeParse(Object.fromEntries(form));
    if (!parsed.success) return invalid(parsed.error, form);
    await sql`INSERT INTO newsletter_subscribers (email) VALUES (${parsed.data.email.toLowerCase()}) ON CONFLICT (email) DO NOTHING`;
    // Double opt-in: we'd send a confirmation link here. Same response whether or not the address exists.
    return { status: "success", message: "Check your inbox to confirm your subscription." };
  } catch {
    return { status: "error", message: GENERIC_ERROR };
  }
}

export async function applyForJob(_prev: FormState, form: FormData): Promise<FormState> {
  try {
    const blocked = await guard(form, "career", 3, 30 * 60_000);
    if (blocked) return blocked;
    const parsed = careerSchema.safeParse(Object.fromEntries(form));
    if (!parsed.success) return invalid(parsed.error, form);
    const d = parsed.data;
    const reference = referenceCode("JOB");
    await sql`INSERT INTO job_applications (reference, name, email, role, message) VALUES (${reference}, ${d.name}, ${d.email.toLowerCase()}, ${d.role}, ${d.message})`;
    return { status: "success", message: "Application received. Our people team will reply within a week.", reference };
  } catch {
    return { status: "error", message: GENERIC_ERROR };
  }
}
