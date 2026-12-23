"""Contrast fixes for the demos (WCAG AA, checked with axe).

Appends one <style id="sa-contrast"> block before </body> in each demo.
Selectors get three :not(#id) clauses plus !important, so they win over
the earlier fix-up rules in the demos. Safe to run again: the block is
replaced, not duplicated.

Superseded by demo-theme.py, which put the demos on the dark site theme: pages it has converted are
skipped here, because these are light-surface colours.

Run from app/:  python scripts/demos/demo-contrast.py
"""
import pathlib, re

ROOT = pathlib.Path(__file__).resolve().parents[2] / "public" / "demos"
X = ":not(#_c1):not(#_c2):not(#_c3)"

T = "#9e4626"   # orange ink: 4.5:1+ on white, pale grey and the pale orange tint
TL = "#c4441a"  # orange for large text and button fills: the site's --color-cta-pressed, 5:1 with white
G = "#196b42"   # green ink on pale green
A = "#85600a"   # amber ink on pale grey
M = "#636569"   # mist ink

# Staged animations dimmed whole cards with opacity, which made their text
# unreadable. Keep them fully opaque; the current step still stands out by
# its border, shadow and weight.
LANES = {
    ".lane": f"opacity:1!important;color:{M}!important",
    ".lane:not(.on)>i": "opacity:.45",
    ".lane.on": "color:var(--ink-2)!important;font-weight:600",
}

FIX = {
    "geo-intelligence": {
        **LANES,
        ".mg .gt": f"color:{T}!important",
        ".depc .dt": f"color:{T}!important",
        ".lc .lt": f"color:{T}!important",
        ".sl-ROADMAP": f"color:{A}!important",
        ".note p": "color:var(--ink-2)!important",
        "p[style*='--ink-2']": "color:var(--ink-2)!important",
    },
    "women-safety-portal": {
        **LANES,
        ".q .n": f"color:{T}!important",
        ".cred-ILLUSTRATIVE": f"color:{A}!important",
        ".sl-ROADMAP": f"color:{A}!important",
        ".mg .gt": f"color:{T}!important",
        ".depc .dt": f"color:{T}!important",
        ".lc .lt": f"color:{T}!important",
    },
    "bluvaani": {
        "h2 em": f"color:{TL}!important",
        "h2 em .w": f"color:{TL}!important",
        "#cineLen": "opacity:1!important",
        ".casecard": "opacity:1!important",
        ".casecard .cid": "color:var(--navy)!important",
        ".side-h": f"color:{M}!important",
        ".st-skip": f"color:{M}!important",
        ".rep .rn": f"color:{T}!important",
    },
    "memo-generator": {
        ".off": "opacity:1!important",
        ".off:not(.on) .av": "background:#606266!important",
        ".off:not(.on)": "border-style:dashed",
        ".off span": f"color:{M}!important",
        ".off .p-b": "color:#205a85!important",
        ".off .p-o": f"color:{T}!important",
        ".role .rt": f"color:{T}!important",
        ".layer .ln": f"color:{T}!important",
        ".slot b": f"color:{M}!important",
        ".slot": f"color:{M}!important",
        ".xrow em": f"color:{T}!important;opacity:1!important",
        ".lv b": "opacity:1!important;color:#636569!important",
        ".lv.on b, .lv.done b": "color:var(--navy)!important",
    },
    "access-genie-retail": {
        ".roi b": f"color:{G}!important",
        ".lvl .lv": f"color:{T}!important",
        ".filters button b": "color:#f0a383!important",
    },
    "blura-saga": {
        ".rail-card.accent b": f"color:{T}!important",
        ".tier-table th": f"color:{M}!important",
        ".comp .rank": "color:#fff!important",
        ".comp:nth-child(4n+2) .rank": f"background:{TL}!important",
        ".pri b": "color:color-mix(in srgb,var(--pc,var(--navy)) 68%,#000)!important",
        ".mat > div.ok b": f"color:{G}!important",
        ".mat > div.dev b": f"color:{T}!important",
        ".why-answer span": f"color:{T}!important",
    },
    "smartcop": {
        ".rail-card.accent b": f"color:{T}!important",
        ".cand-fields dt": f"color:{M}!important",
        ".comp .rank": "color:#fff!important",
        ".comp:nth-child(4n+2) .rank": f"background:{TL}!important",
        ".why-answer span": f"color:{T}!important",
    },
    "bluflow": {
        ".brand b i": "color:#0b7a55!important",
        ".lk": "opacity:1!important",
        ".lk:not(.on)": "opacity:1!important",
        ".lnk": "opacity:1!important;color:var(--mist)!important",
        ".lnk.on": "color:var(--navy)!important",
    },
    "garuda": {
        ".row ~ .btn:not(.o):not([style])": f"background:{TL}!important;color:#fff!important",
        ".p-info": "color:#205a85!important",
    },
}

def selector(s):
    return ",".join(part.strip() + X for part in s.split(","))

for slug, rules in FIX.items():
    f = ROOT / slug / "index.html"
    html = f.read_text(encoding="utf-8")
    if 'name="sa-theme"' in html:
        print(slug, "skipped: on the dark theme")
        continue
    html = re.sub(r'\n?<style id="sa-contrast">.*?</style>', "", html, flags=re.S)
    css = "".join(f"{selector(k)}{{{v}}}" for k, v in rules.items())
    block = f'\n<style id="sa-contrast">{css}</style>'
    i = html.rfind("</body>")
    html = html[:i] + block + "\n" + html[i:]
    f.write_text(html, encoding="utf-8", newline="")
    print(slug, len(rules))
