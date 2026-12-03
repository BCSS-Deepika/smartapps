"""Builds the homepage's sample media in public/media/<slot>/ from reviewed, licensed sources.

Run from app/ after `node scripts/fetch-media.mjs shortlist`:
    py scripts/build-media.py inventory   download the chosen originals, print the inventory table
    py scripts/build-media.py build       convert them, write media-manifest.json and CREDITS.md

Sources, both optional and both reviewed by a person first:
  - .media-cache/selection.json: per slot, the shortlist ids accepted ("accept") and the ones rejected
    with the reason ("reject"). Shortlisted items come from the Pixabay or Pexels API, licence known.
  - .media-cache/manual/<slot>/: files you supply, with sources.txt lines "file | url | author | license".
    A file without a licence line is rejected. Originals are only read, never changed.

Photos: WebP at most 1200px wide, quality 75, plus a half-size thumbnail (Pillow).
Videos: muted H.264 MP4 and VP9 WebM at most 1280px wide (sized per slot: VIDEO_WIDTH), a 6-second seamless loop (the clip's last
half second cross-fades into its first frame), each under 1.5 MB, plus a WebP poster (ffmpeg).
Set FFMPEG / FFPROBE if they are not on PATH.
"""
import json
import os
import shutil
import subprocess
import sys
import urllib.request
from pathlib import Path

from PIL import Image

CACHE = Path('.media-cache')
OUT = Path('public/media')
FFMPEG = os.environ.get('FFMPEG', 'ffmpeg')
FFPROBE = os.environ.get('FFPROBE', 'ffprobe')
VIDEO_EXT = {'.mp4', '.mov', '.webm', '.mkv'}
PHOTO_EXT = {'.jpg', '.jpeg', '.png', '.webp'}
LICENSES = {
    'pixabay': 'Pixabay Content License (https://pixabay.com/service/license-summary/)',
    'pexels': 'Pexels License (https://www.pexels.com/license/)',
}
LOOP, FADE, BUDGET = 6.0, 0.5, 1_536_000
# Widths sized to where each video shows (the hero frame is about 330px wide, the tiles 100-200px),
# within the 1280px ceiling; at 2x for sharp screens.
VIDEO_WIDTH = {'hero-feed': 960}
DEFAULT_VIDEO_WIDTH = 640


def probe(path):
    """Type, size and (for video) duration of a source file."""
    path = Path(path)
    info = {'path': path, 'bytes': path.stat().st_size}
    if path.suffix.lower() in VIDEO_EXT:
        out = json.loads(subprocess.run(
            [FFPROBE, '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:format=duration',
             '-of', 'json', str(path)], capture_output=True, check=True, text=True).stdout)
        st = out['streams'][0]
        info.update(type='video', width=st['width'], height=st['height'], duration=round(float(out['format']['duration']), 2))
    else:
        with Image.open(path) as im:
            info.update(type='photo', width=im.width, height=im.height, duration=None)
    return info


def fetch(url, dest):
    if not dest.exists():
        dest.parent.mkdir(parents=True, exist_ok=True)
        req = urllib.request.Request(url, headers={'User-Agent': 'smartapps-media-build'})
        with urllib.request.urlopen(req) as r, open(dest, 'wb') as f:
            shutil.copyfileobj(r, f)
    return dest


def sources():
    """Every candidate: accepted shortlist items, and manual files with their licence (or a rejection)."""
    items, rejected = [], []
    sel = json.loads((CACHE / 'selection.json').read_text(encoding='utf8')) if (CACHE / 'selection.json').exists() else {}
    short = json.loads((CACHE / 'shortlist.json').read_text(encoding='utf8')) if (CACHE / 'shortlist.json').exists() else {}
    for slot, review in sel.items():
        for cid in review.get('accept', []):
            # An item may be reused from another slot's search (the same clip suits two slots).
            c = next(x for lst in [short.get(slot, [])] + list(short.values()) for x in lst if x['id'] == cid)
            ext = '.mp4' if c['kind'] == 'video' else '.jpg'
            path = fetch(c['original'], CACHE / 'originals' / f"{cid}{ext}")
            items.append(dict(slot=slot, id=cid, path=path, source=c['page'], author=c['author'], license=LICENSES[c['source']]))
        for cid, reason in review.get('reject', {}).items():
            rejected.append(dict(slot=slot, id=cid, reason=reason))
    manual = CACHE / 'manual'
    if manual.exists():
        for slot_dir in sorted(p for p in manual.iterdir() if p.is_dir()):
            meta = {}
            txt = slot_dir / 'sources.txt'
            if txt.exists():
                for line in txt.read_text(encoding='utf8').splitlines():
                    parts = [p.strip() for p in line.split('|')]
                    if len(parts) == 4 and parts[0]:
                        meta[parts[0]] = parts[1:]
            for f in sorted(slot_dir.iterdir()):
                if f.name == 'sources.txt' or f.suffix.lower() not in VIDEO_EXT | PHOTO_EXT:
                    continue
                if f.name not in meta or not meta[f.name][2]:
                    rejected.append(dict(slot=slot_dir.name, id=f.name, reason='licence unknown (no sources.txt line)'))
                    continue
                url, author, lic = meta[f.name]
                items.append(dict(slot=slot_dir.name, id=f.name, path=f, source=url, author=author, license=lic))
    return items, rejected


def inventory():
    items, rejected = sources()
    print('| Slot | Item | Type | Size (px) | Duration | File size |')
    print('| --- | --- | --- | --- | --- | --- |')
    for it in items:
        p = probe(it['path'])
        dur = f"{p['duration']}s" if p['duration'] else '—'
        print(f"| {it['slot']} | {it['id']} | {p['type']} | {p['width']}×{p['height']} | {dur} | {p['bytes'] / 1048576:.1f} MB |")
    for r in rejected:
        print(f"rejected {r['slot']} {r['id']}: {r['reason']}")


def ff(*args):
    subprocess.run([FFMPEG, '-y', '-loglevel', 'error', *args], check=True)


def build_video(src, base, info, width):
    """A 6-second loop: frames 0.5–6.5s, with the last half second cross-fading into frames 0–0.5s,
    so the final frame meets the first. Muted, at most 1280px wide, under the size budget."""
    start = 0.0
    if info['duration'] < LOOP + FADE:
        raise ValueError(f"{src.name}: {info['duration']}s is too short for a {LOOP}s loop")
    graph = (f"[0:v]scale='min({width},iw)':-2,fps=24,split[a][b];"
             f"[a]trim={start + FADE}:{start + FADE + LOOP},setpts=PTS-STARTPTS[m];"
             f"[b]trim={start}:{start + FADE},setpts=PTS-STARTPTS[h];"
             f"[m][h]xfade=transition=fade:duration={FADE}:offset={LOOP - FADE},format=yuv420p[v]")
    for ext, codec in (('mp4', ['-c:v', 'libx264', '-profile:v', 'main', '-movflags', '+faststart']),
                       ('webm', ['-c:v', 'libvpx-vp9', '-b:v', '0', '-row-mt', '1'])):
        out = base.with_suffix(f'.{ext}')
        # The WebM, which most browsers pick first, must also come out no larger than the MP4.
        cap = BUDGET if ext == 'mp4' else min(BUDGET, base.with_suffix('.mp4').stat().st_size)
        for crf in ((26, 30, 34, 38) if ext == 'mp4' else (40, 44, 48, 52, 56)):
            ff('-i', str(src), '-filter_complex', graph, '-map', '[v]', '-an', *codec, '-crf', str(crf), str(out))
            if out.stat().st_size <= cap:
                break
        else:
            print(f'  warning: {out.name} is {out.stat().st_size / 1048576:.2f} MB, over budget')
    poster_png = CACHE / f'{base.name}-poster.png'
    ff('-i', str(base.with_suffix('.mp4')), '-frames:v', '1', str(poster_png))
    with Image.open(poster_png) as im:
        im.save(base.parent / f'{base.name}-poster.webp', 'WEBP', quality=72)
        return im.width, im.height


def build_photo(src, base):
    with Image.open(src) as im:
        im = im.convert('RGB')
        if im.width > 1200:
            im = im.resize((1200, round(im.height * 1200 / im.width)), Image.LANCZOS)
        im.save(base.with_suffix('.webp'), 'WEBP', quality=75, method=6)
        thumb = im.resize((im.width // 2, im.height // 2), Image.LANCZOS)
        thumb.save(base.parent / f'{base.name}-thumb.webp', 'WEBP', quality=75, method=6)
        return im.width, im.height


def build():
    items, rejected = sources()
    if OUT.exists():
        shutil.rmtree(OUT)
    manifest, counts = [], {}
    by_slot = {}
    for it in items:
        by_slot.setdefault(it['slot'], []).append(it)
    for slot, group in by_slot.items():
        (OUT / slot).mkdir(parents=True, exist_ok=True)
        for n, it in enumerate(group, 1):
            info = probe(it['path'])
            name = slot if len(group) == 1 else f'{slot}-{n}'
            base = OUT / slot / name
            if info['type'] == 'video':
                w, h = build_video(it['path'], base, info, VIDEO_WIDTH.get(slot, DEFAULT_VIDEO_WIDTH))
                files = [f'{name}.mp4', f'{name}.webm', f'{name}-poster.webp']
                duration = LOOP
            else:
                w, h = build_photo(it['path'], base)
                files = [f'{name}.webp', f'{name}-thumb.webp']
                duration = None
            for f in files:
                path = OUT / slot / f
                kind = 'poster' if f.endswith('-poster.webp') else 'thumbnail' if f.endswith('-thumb.webp') else info['type']
                if kind == 'thumbnail':
                    with Image.open(path) as im:
                        fw, fh = im.size
                else:
                    fw, fh = w, h
                manifest.append(dict(slot=slot, file=f'/media/{slot}/{f}', type=kind, width=fw, height=fh,
                                     duration=duration if kind == 'video' else None, bytes=path.stat().st_size,
                                     source=it['source'], license=it['license'], author=it['author']))
            counts.setdefault(slot, [0, 0])[0] += 1
    for r in rejected:
        counts.setdefault(r['slot'], [0, 0])[1] += 1
    (OUT / 'media-manifest.json').write_text(json.dumps(manifest, indent=2) + '\n', encoding='utf8')
    rows = sorted({(m['file'].rsplit('/', 1)[1], m['slot'], m['author'], m['source'], m['license']) for m in manifest
                   if m['type'] in ('video', 'photo')})
    (OUT / 'CREDITS.md').write_text(
        '# Sample imagery\n\nSample photos and video loops used as feed content inside the homepage illustrations.\n'
        'Every item was reviewed against the selection rules (no faces in focus, plates, logos, watermarks,\n'
        'text, children, or buildings as the subject). Built by `scripts/build-media.py`.\n\n'
        '| File | Slot | Author | Source | Licence |\n| --- | --- | --- | --- | --- |\n'
        + ''.join(f'| `{f}` | {s} | {a} | {u} | {l} |\n' for f, s, a, u, l in rows), encoding='utf8')
    total = sum(p.stat().st_size for p in OUT.rglob('*') if p.is_file())
    print('\n| Slot | Accepted | Rejected |\n| --- | --- | --- |')
    for slot, (a, r) in sorted(counts.items()):
        print(f'| {slot} | {a} | {r} |')
    print(f'\nTotal output: {total / 1048576:.2f} MB in {OUT}')
    empty = [s for s, (a, _) in counts.items() if a == 0]
    print('Slots with no usable items:', ', '.join(empty) if empty else 'none')


if __name__ == '__main__':
    {'inventory': inventory, 'build': build}.get(sys.argv[1] if len(sys.argv) > 1 else '', lambda: print(__doc__))()
