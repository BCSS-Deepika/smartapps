/*
 * End-to-end checks for the two functions, against a throwaway in-memory Postgres (PGlite) loaded
 * with scripts/db/init.sql, and Cloudflare's published Turnstile test secrets:
 *   1x0000000000000000000000000000000AA always passes, 2x0000000000000000000000000000000AA always fails.
 * Run: npm run api:test   (needs network access to challenges.cloudflare.com)
 */
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';
import * as XLSX from 'xlsx';

const PASS = '1x0000000000000000000000000000000AA';
const FAIL = '2x0000000000000000000000000000000AA';
const PORT = 55432;

const pg = await PGlite.create();
await pg.exec(readFileSync(new URL('../db/init.sql', import.meta.url), 'utf8'));
const server = new PGLiteSocketServer({ db: pg, port: PORT, host: '127.0.0.1' });
await server.start();

Object.assign(process.env, {
  POSTGRES_URL: `postgres://postgres@127.0.0.1:${PORT}/postgres`,
  TURNSTILE_SECRET_KEY: PASS,
  IP_HASH_SALT: 'test-salt-not-a-secret',
  ADMIN_EXPORT_USER: 'team',
  ADMIN_EXPORT_PASSWORD: 'correct horse battery staple',
});

// Capture everything the functions log, to prove no personal data reaches the logs.
const logged: string[] = [];
for (const k of ['log', 'error', 'warn', 'info'] as const) {
  const orig = console[k].bind(console);
  console[k] = (...a: unknown[]) => { logged.push(a.map(String).join(' ')); if (process.env.VERBOSE) orig(...a); };
}

const { POST } = await import('../../api/contact.js');
const { GET } = await import('../../api/export.js');

let failures = 0;
const check = (name: string, ok: boolean, info = '') => {
  if (!ok) failures++;
  process.stdout.write(`${ok ? 'PASS' : 'FAIL'}  ${name}${info ? `  (${info})` : ''}\n`);
};
const count = async () => (await pg.query<{ n: number }>('select count(*)::int as n from enquiries')).rows[0].n;

const valid = {
  name: 'Asha Test',
  organisation: 'Test Department',
  email: 'asha.test@example.gov.in',
  phone: '+91 90000 00000',
  platform: 'GARUDA',
  message: 'We want to see case management on sample data.',
  consent: true,
  turnstileToken: 'XXXX.DUMMY.TOKEN.XXXX',
  website: '',
};
const send = (body: unknown, ip = '203.0.113.7') =>
  POST(new Request('http://localhost/api/contact', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-real-ip': ip, 'user-agent': 'api-test' },
    body: JSON.stringify(body),
  }));

// 1. A valid submission is stored, with a hashed address and no raw IP.
{
  const r = await send(valid);
  const row = (await pg.query<Record<string, string>>('select * from enquiries')).rows[0];
  check('valid submission → 200 and stored', r.status === 200 && (await count()) === 1, `status ${r.status}`);
  check('IP stored only as a 64-char hash', !!row && /^[0-9a-f]{64}$/.test(row.ip_hash) && !JSON.stringify(row).includes('203.0.113.7'));
  check('consent time recorded', !!row?.consent_at);
}

// 2. An invalid submission is rejected with a message per field, and nothing is stored.
{
  const r = await send({ ...valid, name: ' ', email: 'not-an-email', platform: 'Other', consent: false, message: '' });
  const b = (await r.json()) as { error: string; fields: Record<string, string> };
  check('invalid submission → 422', r.status === 422 && b.error === 'invalid', `status ${r.status}`);
  check('field errors for name, email, platform, message, consent',
    ['name', 'email', 'platform', 'message', 'consent'].every((k) => typeof b.fields?.[k] === 'string'), JSON.stringify(b.fields));
  check('nothing stored for invalid', (await count()) === 1);
}

// 3. Honeypot filled: answered 200, nothing stored.
{
  const r = await send({ ...valid, website: 'http://spam.example' });
  check('honeypot → 200 and nothing stored', r.status === 200 && (await count()) === 1, `status ${r.status}`);
}

// 4. Turnstile rejects the token: 400, nothing stored.
{
  process.env.TURNSTILE_SECRET_KEY = FAIL;
  const r = await send(valid, '198.51.100.20');
  const b = (await r.json()) as { error: string };
  check('failed Turnstile → 400 turnstile', r.status === 400 && b.error === 'turnstile', `status ${r.status}`);
  const r2 = await send({ ...valid, turnstileToken: '' }, '198.51.100.20');
  check('missing Turnstile token → 400 turnstile', r2.status === 400 && ((await r2.json()) as { error: string }).error === 'turnstile');
  check('nothing stored after Turnstile failure', (await count()) === 1);
  process.env.TURNSTILE_SECRET_KEY = PASS;
}

// 5. Ten an hour per address: the 11th from one address is refused; another address still works.
{
  const ip = '192.0.2.55';
  const statuses: number[] = [];
  for (let i = 0; i < 11; i++) statuses.push((await send({ ...valid, name: `Rate ${i}` }, ip)).status);
  check('10 accepted from one address', statuses.slice(0, 10).every((s) => s === 200), statuses.join(','));
  check('11th from the same address → 429', statuses[10] === 429);
  check('a different address is not affected', (await send(valid, '192.0.2.56')).status === 200);
}

// 6. Export: right password gives the workbook; wrong or missing password gives 401. Never cached.
{
  const auth = (u: string, p: string) => ({ authorization: 'Basic ' + Buffer.from(`${u}:${p}`).toString('base64') });
  const ok = await GET(new Request('http://localhost/api/export.xlsx', { headers: auth('team', 'correct horse battery staple') }));
  const buf = Buffer.from(await ok.arrayBuffer());
  const wb = XLSX.read(buf, { type: 'buffer', cellDates: true });
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(wb.Sheets.Enquiries ?? {});
  check('export with right password → 200 xlsx', ok.status === 200 && (ok.headers.get('content-type') ?? '').includes('spreadsheetml'), `status ${ok.status}`);
  check('one sheet named "Enquiries"', wb.SheetNames.length === 1 && wb.SheetNames[0] === 'Enquiries', wb.SheetNames.join(','));
  check('every stored enquiry exported', rows.length === (await count()), `${rows.length} rows`);
  check('no hash or user agent in export', !Object.keys(rows[0] ?? {}).some((k) => /ip|agent/i.test(k)), Object.keys(rows[0] ?? {}).join(', '));
  check('export Cache-Control: no-store', ok.headers.get('cache-control') === 'no-store');
  const bad = await GET(new Request('http://localhost/api/export.xlsx', { headers: auth('team', 'wrong') }));
  const badUser = await GET(new Request('http://localhost/api/export.xlsx', { headers: auth('someone', 'correct horse battery staple') }));
  const none = await GET(new Request('http://localhost/api/export.xlsx'));
  check('wrong password → 401', bad.status === 401 && !!bad.headers.get('www-authenticate'));
  check('wrong user → 401', badUser.status === 401);
  check('no credentials → 401', none.status === 401);
  check('401 is no-store too', bad.headers.get('cache-control') === 'no-store');
}

// 7. Nothing personal in the logs.
{
  const all = logged.join('\n');
  check('logs contain no names, emails, phones or IPs',
    !/Asha|asha\.test|90000|203\.0\.113|192\.0\.2|198\.51/.test(all), `${logged.length} log lines`);
}

const { db } = await import('../../api/_lib/db.js');
await db().end({ timeout: 1 });
await server.stop();
await pg.close();
process.stdout.write(failures ? `\n${failures} check(s) failed\n` : '\nAll checks passed\n');
process.exit(failures ? 1 : 0);
