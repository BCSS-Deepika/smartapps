/*
 * Local preview of the site with its functions: serves app/dist and routes /api/contact and
 * /api/export.xlsx to the handlers in /api, backed by an in-memory Postgres (PGlite) loaded with
 * scripts/db/init.sql. For testing only; nothing persists.
 *   npm run api:serve            (PORT, TURNSTILE_SECRET_KEY etc. from the environment)
 * Unset variables default to Cloudflare's always-pass Turnstile test secret and dummy test values.
 */
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PGlite } from '@electric-sql/pglite';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';

const ROOT = fileURLToPath(new URL('../../app/dist/', import.meta.url));
const PORT = Number(process.env.PORT || 4410);
const DB_PORT = PORT + 1000;

const pg = await PGlite.create();
await pg.exec(readFileSync(new URL('../db/init.sql', import.meta.url), 'utf8'));
await new PGLiteSocketServer({ db: pg, port: DB_PORT, host: '127.0.0.1' }).start();
process.env.POSTGRES_URL = `postgres://postgres@127.0.0.1:${DB_PORT}/postgres`;
process.env.TURNSTILE_SECRET_KEY ||= '1x0000000000000000000000000000000AA';
process.env.IP_HASH_SALT ||= 'local-test-salt';
process.env.ADMIN_EXPORT_USER ||= 'team';
process.env.ADMIN_EXPORT_PASSWORD ||= 'local-test-password';

const { POST } = await import('../../api/contact.js');
const { GET } = await import('../../api/export.js');

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml',
  '.webp': 'image/webp', '.avif': 'image/avif', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2',
  '.json': 'application/json', '.xml': 'application/xml', '.ico': 'image/x-icon', '.mp4': 'video/mp4',
};

createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', `http://localhost:${PORT}`);
  const path = url.pathname.replace(/\/$/, '') || '/';
  if (path === '/api/contact' || path === '/api/export.xlsx') {
    const chunks: Buffer[] = [];
    for await (const c of req) chunks.push(c as Buffer);
    const headers = new Headers();
    for (const [k, v] of Object.entries(req.headers)) if (typeof v === 'string') headers.set(k, v);
    headers.set('x-real-ip', String(req.headers['x-test-ip'] ?? req.socket.remoteAddress ?? ''));
    const request = new Request(url, { method: req.method, headers, body: req.method === 'POST' ? Buffer.concat(chunks) : undefined });
    const handler = path === '/api/contact' ? (req.method === 'POST' ? POST : null) : req.method === 'GET' ? GET : null;
    const out = handler ? await handler(request) : new Response('Method not allowed', { status: 405 });
    res.writeHead(out.status, Object.fromEntries(out.headers));
    res.end(Buffer.from(await out.arrayBuffer()));
    return;
  }
  let file = normalize(join(ROOT, decodeURIComponent(url.pathname)));
  if (!file.startsWith(normalize(ROOT))) { res.writeHead(403).end(); return; }
  try {
    if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' });
    res.end(await readFile(file));
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(await readFile(join(ROOT, '404.html')).catch(() => 'Not found'));
  }
}).listen(PORT, () => console.log(`http://localhost:${PORT}`));
