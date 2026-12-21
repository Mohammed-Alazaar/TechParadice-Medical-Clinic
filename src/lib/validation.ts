import { z } from "zod";

/** Removes control characters and trims. Output is always rendered as text by React, never as HTML. */
const clean = (max: number) =>
  z
    .string()
    .transform((v) => v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim())
    .pipe(z.string().max(max));

const name = clean(80).pipe(
  z
    .string()
    .min(2, "Please enter your full name.")
    .regex(/^[\p{L}\p{M}' .-]+$/u, "Names can only contain letters, spaces, apostrophes and hyphens."),
);
const email = clean(254).pipe(z.email("Please enter a valid email address."));
const phone = clean(24).pipe(
  z.string().regex(/^\+?[0-9 ()-]{7,24}$/, "Please enter a valid phone number."),
);

export const bookingSchema = z.object({
  service: clean(60).pipe(z.string().min(1, "Choose a service.")),
  doctor: clean(60).optional().default(""),
  visitType: z.enum(["in-person", "video"], { message: "Choose a visit type." }),
  date: clean(10).pipe(
    z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date.")
      .refine((d) => {
        const day = new Date(d + "T00:00:00");
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const max = new Date(today);
        max.setDate(max.getDate() + 90);
        return day >= today && day <= max;
      }, "Choose a date within the next 90 days."),
  ),
  time: clean(5).pipe(z.string().regex(/^\d{2}:\d{2}$/, "Choose a time.")),
  firstName: name,
  lastName: name,
  email,
  phone,
  birthDate: clean(10).pipe(
    z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Enter your date of birth.")
      .refine((d) => {
        const t = new Date(d).getTime();
        return t < Date.now() && t > new Date("1900-01-01").getTime();
      }, "Enter a valid date of birth."),
  ),
  newPatient: z.enum(["yes", "no"]).default("yes"),
  reason: clean(600).optional().default(""),
  consent: z.literal("on", { message: "Please accept the privacy notice to continue." }),
});

export const contactSchema = z.object({
  name,
  email,
  phone: z.union([z.literal(""), phone]).optional().default(""),
  topic: z.enum(["general", "appointments", "billing", "records", "feedback", "press"], {
    message: "Choose a topic.",
  }),
  message: clean(2000).pipe(z.string().min(10, "Please write at least a short message (10+ characters).")),
  consent: z.literal("on", { message: "Please accept the privacy notice to continue." }),
});

export const loginSchema = z.object({
  email: clean(254).pipe(z.email("Enter a valid email address.")),
  password: z.string().min(1, "Enter your password.").max(128),
});

export const newsletterSchema = z.object({ email });

export const careerSchema = z.object({
  name,
  email,
  role: clean(80).pipe(z.string().min(1)),
  message: clean(1500).pipe(z.string().min(20, "Tell us a little about yourself (20+ characters).")),
});

export type FieldErrors = Record<string, string[] | undefined>;
export type FormState =
  | { status: "idle" }
  | { status: "error"; message: string; fieldErrors?: FieldErrors; values?: Record<string, string> }
  | { status: "success"; message: string; reference?: string; details?: Record<string, string> };

export function formValues(form: FormData) {
  const out: Record<string, string> = {};
  for (const [k, v] of form.entries()) {
    if (typeof v === "string" && !k.startsWith("$") && k !== "password" && !k.startsWith("_")) out[k] = v.slice(0, 2000);
  }
  return out;
}
