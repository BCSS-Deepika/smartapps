/** Preview clips of the interactive demos (public/media/clips, made by scripts/clips/record-demo-clips.cjs). */
import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';

/** The clip's base path (/media/clips/<demo>) for a demo link such as /demos/garuda/, or null if none.
    Checked at build time; the build runs from app/, so public/ is relative to the working directory. */
export function clipFor(href: string | undefined | null): string | null {
  const slug = href?.match(/^\/demos\/([^/]+)\/?$/)?.[1];
  if (!slug) return null;
  const base = `/media/clips/${slug}`;
  return existsSync(join(process.cwd(), 'public', `${base}.mp4`)) ? base : null;
}

/** The clip's sources, smaller file first: browsers play the first one they support. */
export function clipSources(base: string): { src: string; type: string }[] {
  const size = (f: string) => statSync(join(process.cwd(), 'public', f)).size;
  return [
    { src: `${base}.webm`, type: 'video/webm' },
    { src: `${base}.mp4`, type: 'video/mp4' },
  ]
    .filter((x) => existsSync(join(process.cwd(), 'public', x.src)))
    .sort((a, b) => size(a.src) - size(b.src));
}
