/*
 * POST /api/contact — store one enquiry from the contact form.
 *
 *   honeypot ("website") filled  → 200, nothing stored
 *   body fails validation         → 422 { error: 'invalid', fields: { name: 'Enter your name', … } }
 *   10 enquiries this hour from
 *   the same (hashed) address     → 429 { error: 'rate_limited' }
 *   Turnstile token rejected      → 400 { error: 'turnstile' }
 *   stored                        → 200 { ok: true }
 *
 * The raw IP address is never stored or logged: it is hashed with IP_HASH_SALT and only the hash is
 * kept, for the rate limit. Failures are logged without any personal data.
 */
import { createHmac } from 'node:crypto';
import { db } from './_lib/db.js';
import { Enquiry, fieldErrors } from './_lib/enquiry.js';
import { clientIp, json, logFailure } from './_lib/http.js';
import { verifyTurnstile } from './_lib/turnstile.js';

const MAX_BODY = 20_000;
const PER_HOUR = 10;

export async function POST(req: Request): Promise<Response> {
  const raw = await req.text().catch(() => '');
  if (raw.length > MAX_BODY) return json(413, { error: 'too_large' });
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return json(400, { error: 'bad_request' });
  }

  // Honeypot: a field people never see. Anything in it is a bot; answer as if it worked.
  const trap = (body as { website?: unknown } | null)?.website;
  if (typeof trap === 'string' && trap.trim() !== '') return json(200, { ok: true });

  const parsed = Enquiry.safeParse(body);
  if (!parsed.success) {
    const fields = fieldErrors(parsed.error);
    if (fields.turnstileToken) {
      delete fields.turnstileToken;
      if (!Object.keys(fields).length) return json(400, { error: 'turnstile' });
    }
    return json(422, { error: 'invalid', fields });
  }
  const e = parsed.data;

  const salt = process.env.IP_HASH_SALT;
  if (!salt) {
    logFailure('contact', { name: 'IP_HASH_SALT missing' });
    return json(500, { error: 'server' });
  }
  const ipHash = createHmac('sha256', salt).update(clientIp(req)).digest('hex');

  try {
    const sql = db();
    const [{ n }] = await sql<{ n: number }[]>`
      select count(*)::int as n from enquiries
      where ip_hash = ${ipHash} and created_at > now() - interval '1 hour'`;
    if (n >= PER_HOUR) return json(429, { error: 'rate_limited' }, { 'Retry-After': '3600' });

    if (!(await verifyTurnstile(e.turnstileToken))) return json(400, { error: 'turnstile' });

    const userAgent = (req.headers.get('user-agent') ?? '').slice(0, 400);
    await sql`
      insert into enquiries (name, organisation, email, phone, platform, message, consent_at, ip_hash, user_agent)
      values (${e.name}, ${e.organisation}, ${e.email}, ${e.phone}, ${e.platform}, ${e.message}, now(), ${ipHash}, ${userAgent})`;
    return json(200, { ok: true });
  } catch (err) {
    logFailure('contact', err);
    return json(500, { error: 'server' });
  }
}
