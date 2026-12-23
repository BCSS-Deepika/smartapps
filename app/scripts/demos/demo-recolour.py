"""Move the demo interiors from the light-first palette (sage, warm greys, terracotta) onto the
site's current palette (Blue Cloud blue, cool neutral ink, brand orange).

Every colour keeps its WCAG luminance (same_contrast in demo-shell.py), so no contrast ratio drops:
  sage (the old accent)          -> Blue Cloud blue, hue of #5AA9E6
  warm greys, charcoal           -> cool neutral greys and ink
  terracotta and its pale tints  -> the hue of the brand orange #F15B26 (charts and highlights need
                                    a second colour that is not another blue)
  reds, ambers, clear greens     -> unchanged: they mean status
Surfaces keep their luminance.

Superseded by demo-theme.py, which put the demos on the dark site theme: pages it has converted are
skipped here, because these are light-surface colours.

Stable: running it twice changes nothing more. Run from app/:
  python scripts/demos/demo-recolour.py            recolour every demo
  python scripts/demos/demo-recolour.py --dry-run  list colours by family, change nothing
"""
import re
import sys
from collections import Counter
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import importlib
shell = importlib.import_module('demo-shell')
to_oklch, same_contrast, DEMOS, ROOT = shell.to_oklch, shell.same_contrast, shell.DEMOS, shell.ROOT

BLUE_H = to_oklch(0x5A, 0xA9, 0xE6)[2]      # ~245
ORANGE_H = to_oklch(0xF1, 0x5B, 0x26)[2]    # ~41
NEUTRAL_H, NEUTRAL_C = 255.0, 0.006         # a faint cool cast, like the site's ink greys

# The old body-text ink (--ink-2) was a dark sage. Text should be neutral, not blue, so it is
# treated as a neutral even though its hue and chroma look like the sage accent.
TEXT_INKS = {(0x3e, 0x47, 0x33)}

def family(r, g, b):
    if (r, g, b) in TEXT_INKS:
        return 'warm-neutral'
    L, C, h = to_oklch(r, g, b)
    if 25 <= h <= 60 and 0.012 <= C < 0.07 and L > 0.85:
        return 'orange-tint'                       # pale peach fills and borders
    if C < 0.025:
        # warm (yellowish or sage-grey) neutrals, including the old charcoal; true greys and the
        # mint status tints (hue 155 and up) stay
        return 'warm-neutral' if C > 0.003 and (40 <= h < 150 or (h < 175 and L < 0.5)) else None
    if 95 <= h <= 140 and C <= 0.07:
        return 'sage'
    if 34 <= h <= 52 and C >= 0.07:
        return 'terracotta'
    return None

def remap(r, g, b):
    fam = family(r, g, b)
    L, C, h = to_oklch(r, g, b)
    if fam == 'warm-neutral':
        return same_contrast((r, g, b), NEUTRAL_C if C > 0.006 else C, NEUTRAL_H)
    if fam == 'sage':
        cap = 0.13 if L < 0.75 else 0.07           # pale sage becomes a soft blue, not a vivid one
        return same_contrast((r, g, b), min(max(C * 2.2, 0.04), cap), BLUE_H)
    if fam == 'terracotta':
        if abs(h - ORANGE_H) < 6:
            return (r, g, b)                       # already on the brand hue: leave it
        return same_contrast((r, g, b), min(max(C, 0.12), 0.19), ORANGE_H)
    if fam == 'orange-tint':
        return same_contrast((r, g, b), min(C, 0.06), ORANGE_H)
    return (r, g, b)

HEX, RGB = shell.HEX, shell.RGB

def sub_hex(m):
    v = m.group(1)
    if len(v) == 3:
        v = ''.join(c * 2 for c in v)
    r, g, b = (int(v[i:i + 2], 16) for i in (0, 2, 4))
    out = '#%02x%02x%02x' % remap(r, g, b)
    return m.group(0) if out == '#%02x%02x%02x' % (r, g, b) else out

def sub_rgb(m):
    r, g, b = (int(m.group(i)) for i in (1, 2, 3))
    nr, ng, nb = remap(r, g, b)
    if (nr, ng, nb) == (r, g, b):
        return m.group(0)
    a = m.group(4)
    return f'rgba({nr},{ng},{nb}{a.replace(" ", "")})' if a else f'rgb({nr},{ng},{nb})'

def recolour(text):
    return RGB.sub(sub_rgb, HEX.sub(sub_hex, text))

def survey(text):
    seen = Counter()
    for m in HEX.finditer(text):
        v = m.group(1)
        v = ''.join(c * 2 for c in v) if len(v) == 3 else v
        rgb = tuple(int(v[i:i + 2], 16) for i in (0, 2, 4))
        seen[(family(*rgb) or '-', '#' + v.lower())] += 1
    return seen

if __name__ == '__main__':
    dry = '--dry-run' in sys.argv
    slugs = [a for a in sys.argv[1:] if not a.startswith('--')] or list(DEMOS)
    total = Counter()
    for slug in slugs:
        p = ROOT / slug / 'index.html'
        t = p.read_text(encoding='utf-8')
        if 'name="sa-theme"' in t:
            print(slug, 'skipped: on the dark theme')
            continue
        if dry:
            total.update(survey(t))
            continue
        new = recolour(t)
        if new != t:
            p.write_text(new, encoding='utf-8', newline='')
        print(slug, 'changed' if new != t else 'unchanged')
    if dry:
        for fam in ('sage', 'terracotta', 'orange-tint', 'warm-neutral', '-'):
            items = sorted(((n, c) for (f, c), n in total.items() if f == fam), reverse=True)
            print(f'\n{fam}: {len(items)} colours, {sum(n for n, _ in items)} uses')
            print('  ' + ' '.join(f'{c}x{n}' + ('' if fam == '-' else f'->#%02x%02x%02x' % remap(*(int(c[i:i+2], 16) for i in (1, 3, 5)))) for n, c in items[:40]))
