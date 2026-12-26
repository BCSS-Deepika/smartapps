"""Cut the hero picture into layers so its four islands can float: python scripts/hero/cut-islands.py SOURCE.png
Writes public/images/home/hero/{base,ops,digital,education,safety}[-sm].webp and prints each layer's box
in % of the picture (used in src/components/home/HeroIslands.astro).
1. The painted connection lines and lights are removed (the component draws live ones).
2. Each island is cut along its outline with a soft edge.
3. The base is the picture without the islands, filled in from the surrounding sky."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parents[2] / 'public/images/home/hero'
OUT.mkdir(parents=True, exist_ok=True)
im = Image.open(sys.argv[1]).convert('RGB')
W, H = im.size
ISLANDS = {
    'ops': [(535,330),(545,250),(560,190),(620,165),(690,150),(705,145),(740,155),(800,155),(870,160),(895,142),(960,142),(966,122),(1015,122),(1022,160),(1085,180),(1100,260),(1108,340),(1104,375),(1060,407),(980,432),(880,448),(770,448),(660,438),(580,417),(538,392),(528,360)],
    'digital': [(1143,140),(1275,140),(1285,130),(1400,124),(1410,130),(1470,124),(1505,124),(1530,143),(1655,143),(1660,215),(1628,265),(1602,285),(1642,340),(1648,375),(1632,402),(1560,432),(1450,447),(1340,447),(1240,434),(1170,407),(1140,378),(1148,330),(1188,300),(1240,290),(1160,240),(1143,200)],
    'education': [(495,640),(505,570),(545,505),(640,485),(700,486),(780,492),(850,500),(870,505),(925,500),(938,474),(962,458),(985,474),(998,499),(1060,503),(1082,510),(1108,550),(1118,640),(1118,710),(1090,745),(1020,782),(900,810),(780,817),(660,810),(560,782),(497,735)],
    'safety': [(1138,640),(1140,560),(1165,522),(1205,503),(1290,492),(1430,495),(1450,482),(1560,480),(1600,515),(1690,520),(1690,800),(1600,820),(1500,827),(1380,817),(1260,792),(1180,762),(1140,728)],
}
CURVES = [((828,427),(890,487),(1010,476),(1061,497)), ((1061,497),(1090,460),(1112,449),(1133,449)), ((1133,449),(1165,449),(1192,470),(1213,495)),
          ((1213,495),(1270,482),(1345,488),(1407,427)), ((1052,408),(1064,436),(1105,448),(1133,449)), ((1133,449),(1170,449),(1200,434),(1210,418)),
          ((1050,762),(1075,782),(1105,789),(1131,789)), ((1131,789),(1160,789),(1188,780),(1206,764))]
NODES = [(828,427),(1407,427),(1061,497),(1213,495),(1133,449),(1131,789)]

def fill(a, known):
    """Smoothly fill where known == 0 (push-pull pyramid, then a short relaxation)."""
    def pp(v, w):
        if min(w.shape) <= 2:
            m = w.sum(); return np.broadcast_to((v * w[..., None]).sum((0, 1)) / max(m, 1e-6), v.shape).copy()
        h, k = w.shape; h2, k2 = (h + 1) // 2, (k + 1) // 2
        pv = np.pad(v * w[..., None], ((0, h2*2-h), (0, k2*2-k), (0, 0))); pw = np.pad(w, ((0, h2*2-h), (0, k2*2-k)))
        sw = pw.reshape(h2, 2, k2, 2).sum((1, 3)); sv = pv.reshape(h2, 2, k2, 2, 3).sum((1, 3)) / np.maximum(sw, 1e-6)[..., None]
        low = pp(sv, np.minimum(sw, 1))
        up = np.stack([np.asarray(Image.fromarray(low[..., c].astype('f4')).resize((k2*2, h2*2), Image.BILINEAR))[:h, :k] for c in range(3)], -1)
        return v * w[..., None] + up * (1 - w[..., None])
    r = pp(a * known[..., None], known.astype('f4')); hole = known < 1
    for _ in range(250):
        p = np.pad(r, ((1, 1), (1, 1), (0, 0)), 'edge'); s = (p[:-2, 1:-1] + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:]) / 4
        r[hole] = s[hole]
    return r

def mask(draw):
    m = Image.new('L', (W, H)); draw(ImageDraw.Draw(m)); return m
def lines(d):
    for a, b, c, e in CURVES:
        t = np.linspace(0, 1, 60)[:, None]; p = (1-t)**3*np.array(a) + 3*(1-t)**2*t*np.array(b) + 3*(1-t)*t*t*np.array(c) + t**3*np.array(e)
        d.line([tuple(q) for q in p], fill=255, width=26)
    for x, y in NODES: d.ellipse((x-17, y-17, x+17, y+17), fill=255)
src = np.asarray(im).astype('f4')
near = np.asarray(mask(lines)) > 0
near[455:505, 943:982] = False  # the campus dome's spire, which the line passes behind
# only the bright line pixels (and a little around them), so buildings beside a line stay sharp
lum = src.mean(-1); soft = np.asarray(Image.fromarray(lum.astype('u1')).filter(ImageFilter.MedianFilter(15))).astype('f4')
hot = Image.fromarray(((near & (lum - soft > 9)) * 255).astype('u1')).filter(ImageFilter.MaxFilter(7))
nodes = np.asarray(mask(lambda d: [d.ellipse((x-17, y-17, x+17, y+17), fill=255) for x, y in NODES])) > 0
clean = fill(src, 1 - (((np.asarray(hot) > 0) & near) | nodes).astype('f4'))

hole = np.zeros((H, W), bool)
def save(img, name):
    img.save(OUT / f'{name}.webp', quality=82, method=6)
    img.resize((round(img.width * .55), round(img.height * .55)), Image.LANCZOS).save(OUT / f'{name}-sm.webp', quality=78, method=6)
for name, pts in ISLANDS.items():
    m = mask(lambda d: d.polygon(pts, fill=255)); hole |= np.asarray(m.filter(ImageFilter.MaxFilter(9))) > 0
    a = m.filter(ImageFilter.GaussianBlur(3)); x0, y0, x1, y1 = a.getbbox()
    rgba = Image.fromarray(np.clip(clean, 0, 255).astype('u1')).convert('RGBA'); rgba.putalpha(a); save(rgba.crop((x0, y0, x1, y1)), name)
    print(name, f'left:{x0/W:.3%};top:{y0/H:.3%};width:{(x1-x0)/W:.3%}', (x1-x0, y1-y0))
base = np.clip(fill(clean, 1 - hole.astype('f4')) + np.random.default_rng(1).normal(0, .6, (H, W, 1)), 0, 255).astype('u1')
save(Image.fromarray(base), 'base')
