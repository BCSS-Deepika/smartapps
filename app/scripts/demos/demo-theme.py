"""Give the interactive demos the site's dark theme (the landing page's tokens and font).

The demos were light pages that used one colour for several jobs (a charcoal was both heading text and
hero background), so colours are mapped by the job they do, not by value:
  text       dark ink -> light ink; blues -> the accent; orange -> the accent, or amber where it warns
  surfaces   white -> card, pale -> band or raised, tints -> dark tints; orange fills -> the call-to-action
             orange on buttons (with dark text) and the accent elsewhere
  lines      pale hairlines -> dark hairlines
  data       colours set from script (categories, charts) -> tones that read on dark
CSS gets the --sa-* tokens from /demos/_shell/theme.css; SVG attributes and script get plain values.
Poppins, Inter and Playfair Display become Outfit, which the demo shell loads. Print rules are kept.

Runs once per demo: a converted page carries <meta name="sa-theme"> and is skipped.
Run from app/:  python scripts/demos/demo-theme.py [demo ...]
"""
import importlib
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
shell = importlib.import_module('demo-shell')
to_oklch, DEMOS, ROOT = shell.to_oklch, shell.DEMOS, shell.ROOT

MARK = '<meta name="sa-theme" content="dark">'
LINK = '<link rel="stylesheet" href="/demos/_shell/theme.css">'
TOKENS = dict(re.findall(r'(--sa-[\w-]+):\s*(#[0-9a-f]{6})', (ROOT / '_shell/theme.css').read_text(encoding='utf-8')))

COLOUR = re.compile(r'#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![\w-])|rgba?\([^()]*\)|(?<![\w-])white(?![\w-])')
VAR = re.compile(r'var\(\s*(--[\w-]+)\s*\)')
CTA = re.compile(r'btn|cta|\.pri\b|primary', re.I)
ALERT = re.compile(r'alert|warn|risk|crit|high|hot|bad|inc\b|danger|esc|miss|flag|p1\b|rsp|fail', re.I)
SELECTED = re.compile(r'\.(on|active|sel|current)\b|aria-(selected|pressed|current)')
DECOR = re.compile(r'\bh[12]\b|hero|eyebrow|htag|rule|\bem\b|brand|kicker|\.num\b|\.ln\b', re.I)   # headline accents, never warnings
BAND = re.compile(r'(^|[\s,])(section|footer|header)\b|\.(alt|band[\w-]*|sec[\w-]*)\b')

def parse(c):
    """-> (r, g, b, alpha) or None"""
    c = c.strip()
    if c.lower() == 'white':
        return 255, 255, 255, 1.0
    if c[0] == '#':
        v = c[1:]
        if len(v) == 3:
            v = ''.join(x * 2 for x in v)
        a = int(v[6:], 16) / 255 if len(v) == 8 else 1.0
        return (*(int(v[i:i + 2], 16) for i in (0, 2, 4)), a)
    n = re.findall(r'[\d.]+', c)
    if len(n) < 3:
        return None
    return int(float(n[0])), int(float(n[1])), int(float(n[2])), float(n[3]) if len(n) > 3 else 1.0

def hue(r, g, b):
    L, C, h = to_oklch(r, g, b)
    if C < 0.028 and not (L > 0.93 and C > 0.012):
        return L, 'grey'
    if 25 <= h < 58 and not (r > 180 and g < 60):
        return L, 'orange' if h > 34 or L > 0.62 else 'red'
    if h < 58 or h >= 340:
        return L, 'red'
    if 58 <= h < 108:
        return L, 'amber'
    if 108 <= h < 182:
        return L, 'green'
    return L, 'blue'

def text(c, sel=''):
    r, g, b, a = c
    L, f = hue(r, g, b)
    if f == 'grey':
        if a < 0.95 and L < 0.4:
            return 'ink-3'
        return None if L > 0.8 else 'ink' if L < 0.32 else 'ink-2' if L < 0.46 else 'ink-3'
    if L > 0.8:                                    # already light; only the old peach changes
        return 'accent-soft' if f == 'orange' and to_oklch(r, g, b)[1] > 0.05 and not ALERT.search(sel) else None
    if f == 'blue':
        return 'accent' if L < 0.72 else 'accent-soft'
    if f in ('orange', 'amber') and DECOR.search(sel):
        return 'accent-soft'
    if f == 'orange':
        return 'warn' if ALERT.search(sel) else 'accent-soft'
    return {'green': 'ok', 'amber': 'warn', 'red': 'bad'}[f]

def surface(c, sel=''):
    r, g, b, a = c
    L, f = hue(r, g, b)
    if L > 0.85 and re.match(r'\s*(html|body)\b(::\w+)?[\w\s,]*$', sel):
        return ('bg', a)
    if sel == 'i' and f == 'blue' and L < 0.47:     # legend swatches: keep the darker blue apart from the mid one
        return 'accent-soft'
    if f == 'grey':
        if a < 0.5:
            return None
        if L > 0.985:
            return 'band' if BAND.search(sel) else 'card'
        if L > 0.93:
            return 'band' if BAND.search(sel) else 'raised'
        if L > 0.8:
            return 'line'
        if L > 0.45:
            return 'line-2'
        return 'on' if SELECTED.search(sel) else 'raised' if CTA.search(sel) else 'band'
    if a < 0.35:
        return None if f != 'orange' or ALERT.search(sel) else ('accent', a)
    pale = L > 0.86
    if f == 'blue':
        return 'tint' if pale or L < 0.42 else 'fill' if L < 0.72 else 'accent'
    if f == 'orange':
        if pale:
            return 'warn-tint' if ALERT.search(sel) else 'tint'
        return 'cta' if CTA.search(sel) else 'warn-fill' if ALERT.search(sel) else 'fill'
    k = {'green': 'ok', 'amber': 'warn', 'red': 'bad'}[f]
    return f'{k}-tint' if pale else f'{k}-fill' if L < 0.62 else k

def line(c, sel=''):
    r, g, b, a = c
    L, f = hue(r, g, b)
    if f == 'grey':
        if L > 0.8:
            return None if a < 0.5 else 'line' if L > 0.88 else 'line-2'
        return 'line' if a < 0.4 else 'line-2' if L > 0.45 else 'ink-3'
    pale = L > 0.86
    if f == 'blue':
        return 'tint-line' if pale else 'accent'
    if f == 'orange':
        return ('warn' if ALERT.search(sel) else 'cta' if CTA.search(sel) else 'tint-line' if pale else 'accent')
    return {'green': 'ok', 'amber': 'warn', 'red': 'bad'}[f] + ('-fill' if pale else '')

def data(c, sel=''):
    """A colour handed out by script: used as text, line and tint, so it must read on dark."""
    r, g, b, a = c
    L, f = hue(r, g, b)
    if f == 'grey':
        return None if L > 0.62 else 'ink-3'
    if L > 0.86 and to_oklch(r, g, b)[1] < 0.09:
        return {'blue': 'tint', 'orange': 'warn-tint', 'green': 'ok-tint', 'amber': 'warn-tint', 'red': 'bad-tint'}[f]
    if f == 'blue':
        return 'accent' if 0.5 < L < 0.7 else 'accent-soft'
    return {'orange': 'warn', 'green': 'ok', 'amber': 'warn', 'red': 'bad'}[f]

def shadow(c, sel=''):
    r, g, b, a = c
    L, f = hue(r, g, b)
    if f == 'grey' and L < 0.5:
        return f'rgba(0,0,0,{min(0.6, round(a * 3, 2))})'
    return ('cta' if CTA.search(sel) else 'accent', a) if f == 'orange' and not ALERT.search(sel) else None

DONE = '\x01'   # stands in for '#' on a finished plain value, so a second pass over a script leaves it alone

def out(tok, a, css):
    if isinstance(tok, tuple):
        tok, a = tok
        h = TOKENS['--sa-' + tok]
        return 'rgba(%d,%d,%d,%g)' % (*(int(h[i:i + 2], 16) for i in (1, 3, 5)), round(a, 2))
    if tok.startswith('rgba'):
        return tok
    h = TOKENS['--sa-' + tok]
    if a < 0.99:
        return 'rgba(%d,%d,%d,%g)' % (*(int(h[i:i + 2], 16) for i in (1, 3, 5)), round(a, 2))
    return f'var(--sa-{tok})' if css else DONE + h[1:]

def paint(value, role, sel, roots, css=True):
    def one(m):
        c = parse(m.group(0))
        t = role(c, sel) if c else None
        return out(t, c[3], css) if t else m.group(0)
    def var(m):
        v = roots.get(m.group(1))
        if v is None:
            return m.group(0)
        if 'gradient(' in v:                       # a brand gradient: one flat colour, by its middle stop
            v = COLOUR.findall(v)[1]
        if COLOUR.fullmatch(v):
            c = parse(v)
            t = role(c, sel)
            return out(t, c[3], css) if t else v
        return m.group(0)
    if 'url(' in value:
        return value
    return VAR.sub(var, COLOUR.sub(one, value))

def role_of(prop, sel):
    p = prop.strip().lower()
    if p in ('color', '-webkit-text-fill-color', 'caret-color', 'text-decoration-color', 'text-decoration', 'accent-color'):
        return text
    if p.startswith('background') or p in ('stop-color', 'scrollbar-color'):
        return surface
    if p.startswith(('border', 'outline', 'column-rule')):
        return line
    if p == 'stroke':
        return lambda c, s: text(c, s) if hue(*c[:3])[0] < 0.62 else line(c, s)
    if p == 'fill':
        return text if re.search(r'text|lbl|label|-l\b|-t\b|tspan|\.t\b|\.sub', sel) else surface
    if 'shadow' in p or p == 'filter':
        return shadow
    if p.startswith('--') and p not in FONT_VARS:
        return data
    return None

FONT_VARS = {'--display', '--body', '--mono', '--font-display', '--font-body', '--font-mono', '--font-telugu'}

def split(body):
    parts, depth, cur, q = [], 0, '', None
    for ch in body:
        if q:
            q = None if ch == q else q
        elif ch in '"\'':
            q = ch
        elif ch == '(':
            depth += 1
        elif ch == ')':
            depth -= 1
        if ch == ';' and depth <= 0 and not q:
            parts.append(cur)
            cur = ''
        else:
            cur += ch
    return parts + [cur]

def decls(body, sel, roots, css=True):
    sel = re.sub(r':not\([^()]*\)|/\*.*?\*/', '', sel, flags=re.S)   # what a rule excludes says nothing about it
    items = split(body)
    done, bg, ink = [], None, None
    clipped = re.search(r'background-clip:\s*text', body)   # a gradient that colours letters is ink
    for d in items:
        if ':' not in d:
            done.append(d)
            continue
        prop, val = d.split(':', 1)
        name = re.sub(r'/\*.*?\*/', '', prop, flags=re.S)
        role = text if clipped and name.strip().startswith('background') else role_of(name, sel)
        if role:
            val = paint(val, role, sel, roots, css)
        if name.strip() in ('background', 'background-color'):
            bg = val
        if name.strip() == 'color':
            ink = len(done)
        done.append(f'{prop}:{val}')
    # Dark text on the orange button and on fills that take a category colour, which are now light.
    if bg and ink is not None and re.fullmatch(r'\s*(var\(--sa-(cta|accent|accent-soft|ok|warn|bad)\)|var\(--(?!sa-)[a-z]{1,3}(,[^()]*(\([^()]*\))?)?\))\s*(!important)?\s*', bg):
        done[ink] = re.sub(r':.*', ':var(--sa-cta-ink)' + ('!important' if '!important' in done[ink] else ''), done[ink], flags=re.S)
        done = [re.sub(r'(var\(--[a-z]+,)var\(--sa-fill\)', r'\1var(--sa-accent)', d) for d in done]
    return ';'.join(done)

def fonts(t):
    t = re.sub(r'@font-face\s*\{[^{}]*font-family:\s*["\'](?:Poppins|Inter|Playfair Display)["\'][^{}]*\}\s*', '', t)
    # Only the name changes: the quotes around it may belong to a script string.
    return re.sub(r'\b(?:Poppins|Inter|Playfair Display)\b(?=["\']?\s*[,;}"\'])', 'SA Outfit', t)

def style_block(css, roots):
    css = fonts(css)
    keep = []
    # Leave print rules as they are: paper is white.
    def stash(m):
        keep.append(m.group(0))
        return f'/*KEEP{len(keep) - 1}*/'
    css = re.sub(r'@media print\s*\{(?:[^{}]|\{[^{}]*\})*\}', stash, css)
    css = re.sub(r'([^{};]*)\{([^{}]*)\}', lambda m: m.group(0) if m.group(1).lstrip().startswith('@font-face') else f'{m.group(1)}{{{decls(m.group(2), m.group(1), roots)}}}', css)
    css = css.replace('color-scheme:light', 'color-scheme:dark').replace('color-scheme: light', 'color-scheme: dark')
    return re.sub(r'/\*KEEP(\d+)\*/', lambda m: keep[int(m.group(1))], css)

def markup(t, roots):
    """HTML, inline SVG and the strings scripts build them from."""
    def tag(m):
        name, body = m.group(1).lower(), m.group(2)
        is_text = name in ('text', 'tspan')
        body = re.sub(r'(style=)(["\'])(.*?)\2', lambda s: f'{s.group(1)}{s.group(2)}{decls(s.group(3), "text" if is_text else name, roots, False)}{s.group(2)}', body, flags=re.S)
        def attr(s):
            role = text if is_text else surface if s.group(1) != 'stroke' else role_of('stroke', '')
            return f'{s.group(1)}={s.group(2)}{paint(s.group(3), role, "", roots, False)}{s.group(2)}'
        return f'<{m.group(1)}{re.sub(chr(92) + "b(fill|stroke|stop-color)=([" + chr(34) + chr(39) + "])([^" + chr(34) + chr(39) + "]*)" + chr(92) + "2", attr, body)}>'
    return re.sub(r'<(\w+)((?:[^<>"\']|"[^"]*"|\'[^\']*\')*)>', tag, t)

def script(t, roots):
    t = markup(t, roots)
    # el('text', {... fill: '#abc'}): the fill of SVG lettering is ink
    t = re.sub(r"(el\('t(?:ext|span)',\{[^{}]*?fill:')(#[0-9a-fA-F]{3,6})(?=')", lambda m: m.group(1) + paint(m.group(2), text, '', roots, False), t)
    def pair(m):
        key = m.group(1).lower()
        if key in ('background', 'bg', 'light', 'soft', 'tint', 'fill'):
            role = surface
        elif key in ('color', 'ink', 'text', 'fg'):
            role = text
        elif key in ('stroke', 'line', 'border'):
            role = role_of('stroke', '')
        else:
            role = data
        return m.group(1) + m.group(2) + paint(m.group(3), role, '', roots, False)
    # name: '#abc', name = '#abc', 'name', '#abc'  (and --name:#abc inside a style string)
    return re.sub(r'([\w-]+)(["\']?\s*[:=,]\s*["\'`]?)(#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b|var\(--[\w-]+\))', pair, t)

ON_DARK_LOGO = {'blura-saga': '/logos/blura-saga-on-dark.webp'}   # its own wordmark is navy
# One-off decisions, applied after conversion: (from, to), each must be there.
FIXES = {
    'garuda': [('font-size:9px;color:#fff;font-weight:600;box-shadow:0 2px 6px', 'font-size:9px;color:var(--sa-cta-ink);font-weight:600;box-shadow:0 2px 6px')],
    'smartcop': [('<span><i style="background:rgba(42,116,176,0.45)"></i>Crime hotspot', '<span><i style="background:rgba(245,165,36,0.45)"></i>Crime hotspot')],
    'geo-intelligence': [('.wsrow.off{opacity:.38}', '.wsrow.off{opacity:.8}'), ('border:1px solid rgba(255,255,255,.15);color:rgba(255,255,255,.4)}', 'border:1px solid rgba(255,255,255,.15);color:rgba(255,255,255,.6)}')],
    'blura-saga': [('<i style="background:#2a74b0"></i>Detection', '<i style="background:#f5a524"></i>Detection')],
    'access-genie-retail': [('font-size:11px;opacity:.8}', 'font-size:11px}')],
    'bluvaani': [('class="tech-only" style="opacity:.75"', 'class="tech-only" style="opacity:.9"'), ('.snode code{font-size:10.5px;font-weight:400;color:var(--sa-ink-3)}', '.snode code{font-size:10.5px;font-weight:400;color:var(--sa-ink-2)}'), ('.wa-h small{font-size:10.5px;opacity:.8}', '.wa-h small{font-size:10.5px}')],
}

# Small per-demo rules, added last.
EXTRA = {
    'ai-copwriter': '.glass{border-color:var(--sa-line)!important}.btn{background:var(--sa-cta)!important;color:var(--sa-cta-ink)!important}.brand-tile,.org-tile{border:1px solid var(--sa-line)}',
    'blura-saga': '.ticket .pri{background:var(--sa-bad-fill)!important;color:#fff!important}',
    'smartcop': '.ticket .pri{background:var(--sa-bad-fill)!important;color:#fff!important}',
    'bluvaani': '.hubemb{clip-path:inset(0 round 22px)}.endlogo,.orb .core{background:#fff!important}',   # the BluVaani mark is drawn for white
}

def convert(slug, t):
    if MARK in t:
        return None
    styles = re.findall(r'<style[^>]*>(.*?)</style>', t, re.S)
    root = ' '.join(re.findall(r':root\s*\{([^{}]*)\}', ' '.join(styles)))
    roots = {k: v.strip() for k, v in re.findall(r'(--[\w-]+)\s*:\s*([^;]+)', root)}
    # The older contrast pass set inks for light surfaces with !important; keep only its text sizes.
    strip = lambda m: m.group(1) + re.sub(r'(?<=[{;])color:[^;{}]*;?', '', m.group(2))
    t = re.sub(r'(<style id="sa-contrast">)(.*?)(?=</style>)', strip, t, flags=re.S)
    t = re.sub(r'(:not\(\[aria-pressed=true\]\)(?::not\([^()]*\))*)(\{[^{}]*\})', strip, t)
    t = re.sub(r'(<img[^>]*?src=")data:[^"]*("[^>]*alt="Blue Cloud Softech Solutions Limited")', r'\1/logos/blue-cloud-white.webp\2', t)
    if slug in ON_DARK_LOGO:
        t = re.sub(r'<img src="data:[^"]*" alt="Blura SAGA">', f'<img src="{ON_DARK_LOGO[slug]}" alt="Blura SAGA">', t)
    done, pos = [], 0
    for m in re.finditer(r'(<style[^>]*>)(.*?)(</style>)|(<script(?![^>]*src=)[^>]*>)(.*?)(</script>)', t, re.S):
        done.append(markup(t[pos:m.start()], roots))
        done.append(m.group(1) + style_block(m.group(2), roots) + m.group(3) if m.group(1) else m.group(4) + script(fonts(m.group(5)), roots) + m.group(6))
        pos = m.end()
    done.append(markup(t[pos:], roots))
    t = ''.join(done).replace(DONE, '#')
    for a, b in FIXES.get(slug, []):
        assert a in t, (slug, a)
        t = t.replace(a, b)
    if slug == 'bluvaani':
        t = re.sub(r"const BCS_LOGO='data:[^']*'", "const BCS_LOGO='/logos/blue-cloud-white.webp'", t).replace("if(BCS_LOGO.startsWith('data:'))", 'if(BCS_LOGO)')
    if slug in EXTRA:
        i = t.rindex('</body>')
        t = f'{t[:i]}<style id="sa-theme-extra">{EXTRA[slug]}</style>\n{t[i:]}'
    t = re.sub(r'<meta name="theme-color"[^>]*>', '<meta name="theme-color" content="#060606">', t)
    return t.replace('<link rel="stylesheet" href="/demos/_shell/shell.css">', f'{MARK}\n{LINK}\n<link rel="stylesheet" href="/demos/_shell/shell.css">', 1)

# Traffic Analytics was already dark, from its own <style id="sa-dark">: that block takes the site's tokens.
TRAFFIC = {
    '--bg:#0f1013;--card:#212225;--line:#333538;--line2:#0b4469;--text:#ebeef2;--text2:#c4c7ca;--muted:#8aadca;':
        '--bg:var(--sa-bg);--card:var(--sa-card);--line:var(--sa-line);--line2:var(--sa-line-2);--text:var(--sa-ink);--text2:var(--sa-ink-2);--muted:var(--sa-ink-3);',
    '--brand:#8fbbdf;--brand-soft:rgba(143,187,223,.14);--ok:#6FDCA4;': '--brand:var(--sa-accent);--brand-soft:var(--sa-tint);--ok:var(--sa-ok);',
    '--warn:#FFC56E;': '--warn:var(--sa-warn);', '--bad:#FF9494;': '--bad:var(--sa-bad);',
    '.side{background:#16171a;': '.side{background:var(--sa-band);',
    '.sel{background-color:#111215;': '.sel{background-color:var(--sa-raised);',
    '.sel option{background:#212225;color:#ebeef2}': '.sel option{background:var(--sa-card);color:var(--sa-ink)}',
    'color:#0f1013}': 'color:var(--sa-cta-ink)}', 'th{background:#25272a;': 'th{background:var(--sa-raised);',
    '.samples div{background:#25272a}': '.samples div{background:var(--sa-raised)}', 'td img,td canvas{background:#2a2c2f}': 'td img,td canvas{background:var(--sa-raised)}',
    'fill:#c4c7ca': 'fill:var(--sa-ink-2)', 'fill:#8aadca': 'fill:var(--sa-ink-3)', 'stroke:#333538': 'stroke:var(--sa-line)', 'stroke:#212225': 'stroke:var(--sa-card)',
}

def traffic(t):
    if MARK in t:
        return None
    i = t.index('<style id="sa-dark">')
    head, dark = t[:i], t[i:]
    for a, b in TRAFFIC.items():
        assert a in dark, a
        dark = dark.replace(a, b)
    t = re.sub(r'(font:[^;{}]*?)\bInter,', r"\1'SA Outfit',", head + dark)
    return t.replace('<link rel="stylesheet" href="/demos/_shell/shell.css">', f'{MARK}\n{LINK}\n<link rel="stylesheet" href="/demos/_shell/shell.css">', 1)

if __name__ == '__main__':
    for slug in sys.argv[1:] or DEMOS:
        p = ROOT / slug / 'index.html'
        t = p.read_text(encoding='utf-8')
        new = traffic(t) if slug == 'traffic-analytics' else convert(slug, t)
        if new:
            p.write_text(new, encoding='utf-8', newline='')
        print(slug, 'converted' if new else 'already converted')
