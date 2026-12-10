"""Bring every interactive demo under public/demos/ onto the SMARTAPPS shell and palette.

For each demo's index.html:
  1. Removes the old floating "SmartApps portfolio navigation" pill (#sa-back) and its styles.
  2. Removes the remote Google Fonts links; the demos already load the same fonts from /fonts/.
  3. Remaps colours onto the light-first palette in OKLCH, matching each colour's WCAG luminance so text
     contrast stays where it was: blues, cyans and purples become sage, navy becomes charcoal, orange
     becomes terracotta, cool greys become warm ones. Reds, ambers and clear greens are kept,
     because they mean status.
  4. Adds the shared top bar (/demos/_shell/shell.css) right after <body>: SMARTAPPS, All demos, the
     demo's name, a sample-data label and the product page.

Safe to run again: the shell is replaced, not duplicated, and the palette mapping is stable.
Run from app/:  python scripts/demos/demo-shell.py
"""
import math
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2] / 'public' / 'demos'

# name shown in the bar, and the page the demo belongs to
DEMOS = {
    'access-genie-retail': ('Access Genie Retail', '/products/access-genie-retail/', 'Access Genie Retail'),
    'ai-copwriter': ('AI CopWriter', '/products/ai-copwriter/', 'AI CopWriter'),
    'bluflow': ('BluFlow', '/products/bluflow/', 'BluFlow'),
    'blura-saga': ('Blura SAGA', '/products/blura-saga/', 'Blura SAGA'),
    'bluvaani': ('BluVaani', '/products/bluvaani/', 'BluVaani'),
    'garuda': ('GARUDA', '/products/garuda/', 'GARUDA'),
    'geo-intelligence': ('Geo Intelligence', '/products/geo-intelligence/', 'Geo Intelligence'),
    'memo-generator': ('Compliant Memo Generator', '/products/memo-generator/', 'Memo Generator'),
    'smartcop': ('SmartCOP', '/products/smartcop/', 'SmartCOP'),
    'traffic-analytics': ('Traffic AI Analytics', '/products/access-genie/', 'Access Genie'),
    'women-safety-portal': ('Women Safety Portal', '/products/women-safety-portal/', 'Women Safety Portal'),
}

# ---------- colour: sRGB <-> OKLCH ----------
def _lin(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

def _gam(c):
    c = max(0.0, min(1.0, c))
    return 12.92 * c if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055

def to_oklch(r, g, b):
    r, g, b = _lin(r / 255), _lin(g / 255), _lin(b / 255)
    l = (0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b) ** (1 / 3)
    m = (0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b) ** (1 / 3)
    s = (0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b) ** (1 / 3)
    L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s
    A = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s
    B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s
    return L, math.hypot(A, B), math.degrees(math.atan2(B, A)) % 360

def from_oklch(L, C, h):
    A, B = C * math.cos(math.radians(h)), C * math.sin(math.radians(h))
    l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3
    m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3
    s = (L - 0.0894841775 * A - 1.2914855480 * B) ** 3
    r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s
    g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s
    b = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
    return tuple(round(_gam(x) * 255) for x in (r, g, b))

SAGE_H, WARM_H, CHAR_H, TERRA_H = 128.0, 85.0, 150.0, 40.0

def lum(rgb):
    """WCAG relative luminance."""
    r, g, b = (_lin(c / 255) for c in rgb)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b

def same_contrast(orig, C, h):
    """The colour at hue h and chroma C whose WCAG luminance matches orig's, so no contrast ratio
    drops: dark colours (usually text on light) never come out lighter, light ones never darker."""
    target, dark = lum(orig), lum(orig) < 0.18
    lo, hi = 0.0, 1.0
    for _ in range(40):
        mid = (lo + hi) / 2
        if lum(from_oklch(mid, C, h)) < target: lo = mid
        else: hi = mid
    best = from_oklch((lo + hi) / 2, C, h)
    for step in range(64):                        # rounding: nudge to the safe side
        y = lum(best)
        if (dark and y <= target) or (not dark and y >= target): break
        L = to_oklch(*best)[0] + (-0.002 if dark else 0.002)
        best = from_oklch(L, C, h)
    return best

def remap(r, g, b):
    L, C, h = to_oklch(r, g, b)
    if C < 0.02:                                   # neutrals
        if 180 <= h <= 320 and C > 0.004:          # cool grey -> warm grey
            return same_contrast((r, g, b), min(C, 0.008), WARM_H)
        return (r, g, b)
    if 170 <= h <= 335:                            # cyan, blue, indigo, purple
        if L < 0.36:                               # navy -> charcoal
            return same_contrast((r, g, b), min(C, 0.006), CHAR_H)
        return same_contrast((r, g, b), min(C * 0.55, 0.05), SAGE_H)
    if 42 <= h < 68:                               # orange -> terracotta
        return same_contrast((r, g, b), min(C, 0.15), TERRA_H)
    return (r, g, b)                               # reds, ambers, greens: status colours

HEX = re.compile(r'#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-zA-Z_-])')
RGB = re.compile(r'rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*(,\s*[\d.]+\s*)?\)')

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
    # Colours in CSS, inline styles, SVG and script strings; base64 data never contains "#" or "rgb(".
    return RGB.sub(sub_rgb, HEX.sub(sub_hex, text))

# ---------- markup ----------
OLD_NAV = re.compile(r'\n?<!-- SmartApps portfolio navigation \(added\) -->\s*<style>.*?</style>\s*<nav id="sa-back".*?</nav>\n?', re.S)
OLD_NAV_TWEAK = re.compile(r'#sa-back\{[^}]*\}\n?')
GFONTS = re.compile(r'<link[^>]+fonts\.(?:googleapis|gstatic)\.com[^>]*>\n?')
SHELL = re.compile(r'<!-- SMARTAPPS demo shell -->.*?<!-- /SMARTAPPS demo shell -->\n?', re.S)
SHELL_CSS = '<link rel="stylesheet" href="/demos/_shell/shell.css">'
SHELL_JS = '<script src="/demos/_shell/shell.js" defer></script>'

def shell(name, href, page):
    return (
        '<!-- SMARTAPPS demo shell -->\n'
        '<div id="sa-shell"><nav class="sa-in" aria-label="SMARTAPPS demos">'
        '<a class="sa-brand" href="/">SMART<b>APPS</b></a>'
        '<span class="sa-sep" aria-hidden="true"></span>'
        '<a href="/demos/"><span aria-hidden="true">&larr;</span> <span class="sa-u">All demos</span></a>'
        '<span class="sa-sep sa-sep2" aria-hidden="true"></span>'
        f'<span class="sa-here"><span>{name} demo</span>'
        '<span class="sa-tag" title="Figures, names and records in this demo are illustrative sample data, not a live system.">Sample data</span></span>'
        f'<a class="sa-prod" href="{href}"><span class="sa-u">{page} page</span> <span aria-hidden="true">&rarr;</span></a>'
        '</nav></div>\n'
        '<!-- /SMARTAPPS demo shell -->\n'
    )

def process(slug):
    name, href, page = DEMOS[slug]
    p = ROOT / slug / 'index.html'
    t = p.read_text(encoding='utf-8')
    t = SHELL.sub('', t)
    t = OLD_NAV.sub('\n', t)
    t = OLD_NAV_TWEAK.sub('', t)
    t = GFONTS.sub('', t)
    t = recolour(t)
    if SHELL_CSS not in t:
        t = t.replace('</head>', SHELL_CSS + '\n</head>', 1)
    if SHELL_JS not in t:
        t = t.replace('</head>', SHELL_JS + '\n</head>', 1)
    t = re.sub(r'(<body[^>]*>)', lambda m: m.group(1) + '\n' + shell(name, href, page), t, count=1)
    assert 'id="sa-back"' not in t, slug
    p.write_text(t, encoding='utf-8', newline='')
    return slug

if __name__ == '__main__':
    for s in sys.argv[1:] or DEMOS:
        print(process(s))
