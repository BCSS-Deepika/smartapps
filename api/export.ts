/*
 * GET /api/export.xlsx (rewritten here in vercel.json) — every enquiry as an Excel workbook with one
 * sheet, "Enquiries", newest first. Basic auth against ADMIN_EXPORT_USER / ADMIN_EXPORT_PASSWORD,
 * compared in constant time; anything else gets 401. Never cached. Nothing personal is logged.
 * The hashed address and user agent stay in the database and are not exported.
 */
import { createHash, timingSafeEqual } from 'node:crypto';
import * as XLSX from 'xlsx';
import { db } from './_lib/db.js';
import { logFailure } from './_lib/http.js';

const NO_STORE = { 'Cache-Control': 'no-store' };

/** Constant-time string comparison (hashing first makes both sides the same length). */
const same = (a: string, b: string) =>
  timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest());

export function authorised(header: string | null): boolean {
  const user = process.env.ADMIN_EXPORT_USER ?? '';
  const pass = process.env.ADMIN_EXPORT_PASSWORD ?? '';
  if (!user || !pass || !header?.startsWith('Basic ')) return false;
  let decoded = '';
  try {
    decoded = Buffer.from(header.slice(6).trim(), 'base64').toString('utf8');
  } catch {
    return false;
  }
  const i = decoded.indexOf(':');
  if (i < 0) return false;
  // Evaluate both comparisons, so timing does not reveal which half was wrong.
  const u = same(decoded.slice(0, i), user);
  const p = same(decoded.slice(i + 1), pass);
  return u && p;
}

export async function GET(req: Request): Promise<Response> {
  if (!authorised(req.headers.get('authorization'))) {
    return new Response('Authentication required.', {
      status: 401,
      headers: { ...NO_STORE, 'WWW-Authenticate': 'Basic realm="SmartApps enquiries", charset="UTF-8"', 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }
  try {
    const rows = await db()<
      { created_at: Date; name: string; organisation: string; email: string; phone: string; platform: string; message: string; consent_at: Date }[]
    >`select created_at, name, organisation, email, phone, platform, message, consent_at
      from enquiries order by created_at desc`;
    const sheet = XLSX.utils.json_to_sheet(
      rows.map((r) => ({
        'Received (UTC)': r.created_at,
        Name: r.name,
        Organisation: r.organisation,
        Email: r.email,
        Phone: r.phone,
        Platform: r.platform,
        Message: r.message,
        'Consent given (UTC)': r.consent_at,
      })),
      { dateNF: 'yyyy-mm-dd hh:mm', cellDates: true },
    );
    sheet['!cols'] = [18, 24, 28, 30, 18, 16, 60, 18].map((wch) => ({ wch }));
    const book = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(book, sheet, 'Enquiries');
    const file = XLSX.write(book, { type: 'buffer', bookType: 'xlsx', cellDates: true }) as Buffer;
    const day = new Date().toISOString().slice(0, 10);
    return new Response(new Uint8Array(file), {
      status: 200,
      headers: {
        ...NO_STORE,
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="smartapps-enquiries-${day}.xlsx"`,
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (err) {
    logFailure('export', err);
    return new Response('The export could not be created.', { status: 500, headers: { ...NO_STORE, 'Content-Type': 'text/plain; charset=utf-8' } });
  }
}
