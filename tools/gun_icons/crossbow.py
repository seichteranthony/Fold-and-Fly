# The clothespin crossbow's icon in the game's brush look, from Tony's sketch of 2026-12-25: two tan dry-brush limbs that sweep up from the grip and curl over, a black brush string from tip to tip
# through the grip, and the bolt with an open arrowhead. Spec 5.1: black calligraphy brush on white paper, with brown ink and watercolor earths.
import math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
N = 1024; SS = 2; M = N * SS
rng = random.Random(7); nrs = np.random.default_rng(7)
def P(x, y):  # Tony's sketch (850 x 1770) to the icon's square
    s = 1.12; return ((x - 50) * s + (N - 750 * s) / 2) * SS, ((y - 620) * s + (N - 740 * s) / 2 + 10) * SS
def bez(ps, n=200):
    out = []
    for k in range(0, len(ps) - 1, 3):
        a, b, c, d = ps[k], ps[k + 1], ps[k + 2], ps[k + 3]
        for i in range(n + 1):
            if k and i == 0: continue
            t = i / n; u = 1 - t
            out.append((u**3*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t**3*d[0], u**3*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t**3*d[1]))
    return out
def frame(pts):
    T = []
    for i in range(len(pts)):
        a = pts[min(i + 1, len(pts) - 1)]; b = pts[max(i - 1, 0)]; dx, dy = a[0] - b[0], a[1] - b[1]; l = math.hypot(dx, dy) or 1; T.append((dx / l, dy / l))
    return T
def band(pts, width, seed, rough=0.08):
    r = random.Random(seed); T = frame(pts); L = []; R = []; n = len(pts)
    for i, ((x, y), (tx, ty)) in enumerate(zip(pts, T)):
        hw = width(i / (n - 1)) / 2 * (1 + rough * (r.random() - 0.5)); L.append((x - ty * hw, y + tx * hw)); R.append((x + ty * hw, y - tx * hw))
    return L + R[::-1]
def mask_of(poly):
    im = Image.new('L', (M, M), 0); ImageDraw.Draw(im).polygon(poly, fill=255); return np.asarray(im, dtype=np.float32) / 255
def noise(scale, seed):  # smooth value noise, 0..1
    g = np.random.default_rng(seed).random((M // scale + 2, M // scale + 2)).astype(np.float32)
    im = Image.fromarray((g * 255).astype(np.uint8)).resize((M, M), Image.BICUBIC); return np.asarray(im, dtype=np.float32) / 255
def blur(a, r): return np.asarray(Image.fromarray(np.clip(a * 255, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), dtype=np.float32) / 255
grain = noise(2, 11) * 0.5 + noise(6, 12) * 0.5
# ---- the limbs: a watercolor wash with dry-brush streaks along the stroke and pooled, darker edges
def limb(ctrl, w0, seed, side=1):
    pts = bez([P(*c) for c in ctrl], 300); n = len(pts); T = frame(pts)
    width = lambda t: w0 * SS * (0.9 - 0.25 * t + 0.35 * max(0, 0.2 - t) / 0.2) * (1 - 0.6 * t ** 4) * min(1, (1 - t) / 0.06 + 0.25)
    body = mask_of(band(pts, width, seed, 0.22)); soft = blur(body, 2 * SS) * (0.55 + 0.45 * noise(3, seed + 50) ** 0.5)
    streak = np.zeros((M, M), np.float32); im = Image.new('L', (M, M), 0); d = ImageDraw.Draw(im); r = random.Random(seed + 1)
    for k in range(110):  # bristles: each a thin line at its own offset, with gaps where the brush ran dry
        o = r.uniform(-0.5, 0.5); a = r.uniform(60, 200); line = []; ph = r.random() * 9; fr = r.uniform(2, 6)
        for i, ((x, y), (tx, ty)) in enumerate(zip(pts, T)):
            t = i / (n - 1); hw = width(t)
            dry = 0.5 + 0.5 * math.sin(ph + fr * t * 6.28)
            if dry < 0.25 + 0.5 * t * abs(o) * 2: 
                if len(line) > 1: d.line(line, fill=int(a), width=max(1, int(r.uniform(1.2, 3.2) * SS)))
                line = []; continue
            line.append((x - ty * hw * o * 1.05, y + tx * hw * o * 1.05))
        if len(line) > 1: d.line(line, fill=int(a), width=max(1, int(r.uniform(1.2, 3.2) * SS)))
    streak = np.asarray(im, dtype=np.float32) / 255
    im2 = Image.new('L', (M, M), 0); d2 = ImageDraw.Draw(im2)  # a few dark bristles on the outer side of the curl, as in Tony's sketch
    for k in range(26):
        o = r.uniform(0.22, 0.52) * side; a = r.uniform(70, 190); line = []; ph = r.random() * 9; fr = r.uniform(3, 8)
        for i, ((x, y), (tx, ty)) in enumerate(zip(pts, T)):
            t = i / (n - 1); hw = width(t)
            if t < 0.42 or 0.5 + 0.5 * math.sin(ph + fr * t * 6.28) < 0.45:
                if len(line) > 1: d2.line(line, fill=int(a), width=max(1, int(r.uniform(1.0, 2.4) * SS)))
                line = []; continue
            line.append((x - ty * hw * o * 1.1, y + tx * hw * o * 1.1))
        if len(line) > 1: d2.line(line, fill=int(a), width=max(1, int(r.uniform(1.0, 2.4) * SS)))
    dark = np.asarray(im2, dtype=np.float32) / 255 * (0.5 + 0.5 * grain)
    wash = soft * (0.38 + 0.3 * grain) + streak * 0.6
    edge = np.clip(soft - blur(soft, 7 * SS), 0, 1) * 2.2  # the pigment pools at the wash's edge
    return np.clip(wash, 0, 1), np.clip(edge * soft + dark, 0, 1), soft
# ---- black calligraphy: a broad nib at 35 degrees, pressed at the middle, tapered at both ends, its edge a little rough
def ink(ctrl, w0, seed, nib=35, taper=(0.12, 0.2), poly=False):
    pts = bez([P(*c) for c in ctrl], 200) if not poly else poly; T = frame(pts); n = len(pts); na = math.radians(nib)
    def width(t):
        i = min(n - 1, int(t * (n - 1))); tx, ty = T[i]; ang = abs(math.sin(math.atan2(ty, tx) - na))
        pr = min(1, t / taper[0]) * min(1, (1 - t) / taper[1]); return w0 * SS * (0.35 + 0.65 * ang) * (0.2 + 0.8 * math.sin(pr * math.pi / 2)) * (0.85 + 0.3 * math.sin(math.pi * t))
    m = mask_of(band(pts, width, seed, 0.14)); m = blur(m, 0.8 * SS)
    return np.clip(m * (0.86 + 0.14 * grain), 0, 1)
# Tony's lines, smoothed. The grip lies at the low left. The left limb sweeps up and curls back to its tip; the right limb sweeps up, arcs over and comes down to its tip
import sys
SIDE_L, SIDE_R = int(sys.argv[1]), int(sys.argv[2])
L1 = [(128, 1352), (240, 1110), (370, 890), (436, 770), (476, 690), (290, 672), (150, 748)]
R1 = [(128, 1352), (270, 1160), (420, 920), (560, 880), (690, 845), (760, 990), (752, 1150)]
wa, ea, sa = limb(L1, 86, 1, SIDE_L); wb, eb, sb = limb(R1, 86, 2, SIDE_R)
wash = np.clip(wa + wb, 0, 1); edge = np.clip(ea + eb, 0, 1)
string = np.maximum(ink([(150, 750), (118, 950), (80, 1150), (58, 1322)], 14, 3, taper=(0.05, 0.02)), ink([(58, 1322), (300, 1290), (560, 1220), (750, 1155)], 14, 4, taper=(0.02, 0.08)))
bolt = ink([(86, 1306), (260, 1090), (440, 860), (618, 636)], 15, 5, taper=(0.06, 0.03))
head = np.maximum.reduce([ink(None, 13, 6, taper=(0.04, 0.04), poly=bez([P(505, 662), P(560, 640), P(600, 630), P(625, 625)], 60)), ink(None, 13, 7, taper=(0.03, 0.03), poly=bez([P(625, 625), P(635, 670), P(645, 710), P(652, 738)], 60)), ink(None, 12, 8, taper=(0.03, 0.08), poly=bez([P(652, 738), P(600, 715), P(550, 690), P(512, 678)], 60))])
black = np.maximum.reduce([string, bolt, head])
# ---- the clothespin's spring (Tony, 2026-12-25, 14:29: "Needs more spring in, like a clothespin." and "That part was grey and really poor on my image."): the two limbs are the pin's two
# legs, and a bold steel coil holds them where they part from the stock, seen from the side as three fat stacked rings, with a short wire end pressed on each leg
LP = bez([P(*c) for c in L1], 300); RP = bez([P(*c) for c in R1], 300)
def at(pts, t): return pts[int(t * (len(pts) - 1))]
t0 = 0.2; cx = (at(LP, t0)[0] + at(RP, t0)[0]) / 2; cy = (at(LP, t0)[1] + at(RP, t0)[1]) / 2; rr = 52 * SS
rings = []
for k in range(3):
    ox, oy = cx + (k - 1) * 16 * SS, cy - (k - 1) * 11 * SS
    rings.append([(ox + rr * math.cos(a * 2 * math.pi / 120), oy + rr * 0.8 * math.sin(a * 2 * math.pi / 120)) for a in range(121)])
coil = np.maximum.reduce([ink(None, 17, 20 + k, nib=10, taper=(0.01, 0.01), poly=q) for k, q in enumerate(rings)])
TL = frame(LP); TR = frame(RP); iL = int(t0 * (len(LP) - 1)); iR = int(t0 * (len(RP) - 1))
def wire(pts, T, i, seed):  # a wire end: from the coil's side, pressed along its leg toward the leg's tip
    x, y = pts[i]; tx, ty = T[i]; j = min(len(pts) - 1, i + 45); x2, y2 = pts[j]
    return ink(None, 15, seed, nib=10, taper=(0.02, 0.35), poly=bez([(x + tx * 30 * SS, y + ty * 30 * SS), (x + tx * 60 * SS, y + ty * 60 * SS), (x2, y2), (x2 + tx * 20 * SS, y2 + ty * 20 * SS)], 40))
ends = np.maximum(wire(LP, TL, iL, 30), wire(RP, TR, iR, 31))
glint = np.zeros((M, M), np.float32)
for k, q in enumerate(rings):
    glint = np.maximum(glint, ink(None, 4.5, 40 + k, nib=10, taper=(0.3, 0.3), poly=[(x - 2 * SS, y - 4 * SS) for (x, y) in q[66:96]]))
shade = np.zeros((M, M), np.float32)
for k, q in enumerate(rings):
    shade = np.maximum(shade, ink(None, 9, 50 + k, nib=10, taper=(0.3, 0.3), poly=[(x + 3 * SS, y + 4 * SS) for (x, y) in q[8:42]]))
spring = np.maximum(coil, ends)
def paint(bg):
    out = np.ones((M, M, 3), np.float32) * np.array(bg, np.float32)[None, None, :] / 255 * (0.975 + 0.025 * grain[..., None])
    tan = np.array([0.93, 0.72, 0.49]); brown = np.array([0.45, 0.30, 0.18]); inkc = np.array([0.11, 0.10, 0.09])
    def lay(a, c, mode='mul'):
        nonlocal out; a = a[..., None]; out = out * (1 - a) + (out * c if mode == 'mul' else c) * a
    steel = np.array([0.42, 0.46, 0.52]); dark = np.array([0.16, 0.17, 0.20]); shine = np.array([0.95, 0.97, 1.0])
    lay(bolt * 0.93, inkc, 'over')  # the bolt lies behind the wood, as in Tony's sketch, and shows through where the brush ran dry
    lay(np.clip(wash * 1.15, 0, 1) * 0.97, tan * (0.97 + 0.06 * grain[..., None]), 'over'); lay(edge * 0.8, brown)
    lay(spring * 0.97, steel, 'over'); lay(shade * spring * 0.8, dark, 'over'); lay(glint * 0.9, shine, 'over')
    lay(np.maximum(string, head) * 0.93, inkc, 'over')
    return Image.fromarray(np.clip(out * 255, 0, 255).astype(np.uint8)).resize((N, N), Image.LANCZOS)
paint((250, 247, 240)).save('crossbow_brush.png')
# a cut-out on clear ground, for the game's own paper
alpha = np.clip(np.maximum.reduce([wash * 0.95, edge * 0.6, black, spring]), 0, 1)
rgb = np.asarray(paint((250, 247, 240)).resize((M, M)), np.float32) / 255
rgba = np.dstack([rgb, alpha]); Image.fromarray((rgba * 255).astype(np.uint8), 'RGBA').resize((256, 256), Image.LANCZOS).save('crossbow_brush_256.png')
print('ok')
