import { z } from 'zod';

/** Keep in step with the platform list in app/src/pages/contact.astro. */
export const PLATFORMS = ['Access Genie', 'Blura SAGA', 'EduGenie', 'GARUDA', 'Not sure'] as const;

const text = (max: number, required: string) =>
  z.string({ error: required }).trim().min(1, required).max(max, `Keep this under ${max} characters`);

export const Enquiry = z.object({
  name: text(120, 'Enter your name'),
  organisation: text(160, 'Enter your organisation'),
  email: z
    .string({ error: 'Enter your work email address' })
    .trim()
    .min(1, 'Enter your work email address')
    .max(254, 'Keep this under 254 characters')
    .pipe(z.email({ error: 'Enter a valid email address, like name@organisation.gov.in' })),
  phone: z
    .string()
    .trim()
    .max(40, 'Keep this under 40 characters')
    .regex(/^[+()\d\s-]*$/, 'Use digits, spaces, brackets, + and - only')
    .optional()
    .default(''),
  platform: z.enum(PLATFORMS, { error: 'Choose a platform, or “Not sure”' }),
  message: text(4000, 'Tell us what you are trying to change'),
  consent: z.literal(true, { error: 'Tick the box to agree before sending' }),
  turnstileToken: z.string({ error: 'turnstile' }).min(1, 'turnstile').max(2048, 'turnstile'),
  website: z.string().optional(),
});

export type EnquiryInput = z.infer<typeof Enquiry>;

/** The first message for each field, keyed by field name. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? 'form');
    out[key] ??= issue.message;
  }
  return out;
}
