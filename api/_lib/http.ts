export function json(status: number, body: unknown, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers },
  });
}

/** The visitor's address as Vercel reports it. Used only to compute the hashed rate-limit key. */
export function clientIp(req: Request): string {
  return (
    req.headers.get('x-real-ip') ||
    (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() ||
    'unknown'
  );
}

/** Log a failure without any personal data: a label and, at most, a database error code. */
export function logFailure(where: string, err: unknown): void {
  const code = (err as { code?: unknown })?.code;
  const name = (err as { name?: unknown })?.name;
  console.error(`[${where}] failed`, typeof code === 'string' ? code : '', typeof name === 'string' ? name : '');
}
