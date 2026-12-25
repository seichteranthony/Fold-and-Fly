# The brush look of the crossbow icon (Tony kept it, 2026-12-25), as a small kit: tan dry-brush washes for wood and paper, black calligraphy for lines, steel and color washes. Coordinates are
# on a 1024 square; it paints at twice that and shrinks.
import math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
N = 1024; SS = 2; M = N * SS
def S(p): return (p[0] * SS, p[1] * SS)
def bez(ps, n=200):
    ps = [S(p) for p in ps]; out = []
    if len(ps) == 2: return [(ps[0][0] + (ps[1][0] - ps[0][0]) * i / n, ps[0][1] + (ps[1][1] - ps[0][1]) * i / n) for i in range(n + 1)]
    for k in range(0, len(ps) - 1, 3):
        a, b, c, d = ps[k], ps[k + 1], ps[k + 2], ps[k + 3]
        for i in range(n + 1):
            if k and i == 0: continue
            t = i / n; u = 1 - t
            out.append((u**3*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t**3*d[0], u**3*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t**3*d[1]))
    return out
def ellipse(c, rx, ry, rot=0, a0=0, a1=360, n=120):
    out = []; cr, sr = math.cos(math.radians(rot)), math.sin(math.radians(rot))
    for i in range(n + 1):
        a = math.radians(a0 + (a1 - a0) * i / n); x, y = rx * math.cos(a), ry * math.sin(a); out.append(((c[0] + x * cr - y * sr) * SS, (c[1] + x * sr + y * cr) * SS))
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
def mask(poly):
    im = Image.new('L', (M, M), 0); ImageDraw.Draw(im).polygon(poly, fill=255); return np.asarray(im, dtype=np.float32) / 255
def noise(scale, seed):
    g = np.random.default_rng(seed).random((M // scale + 2, M // scale + 2)).astype(np.float32)
    return np.asarray(Image.fromarray((g * 255).astype(np.uint8)).resize((M, M), Image.BICUBIC), dtype=np.float32) / 255
def blur(a, r): return np.asarray(Image.fromarray(np.clip(a * 255, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), dtype=np.float32) / 255
GRAIN = noise(2, 11) * 0.5 + noise(6, 12) * 0.5
def bristles(pts, width, seed, count, offs=(-0.5, 0.5), tmin=0.0, dryness=0.25, wr=(1.2, 3.2)):
    r = random.Random(seed); T = frame(pts); n = len(pts); im = Image.new('L', (M, M), 0); d = ImageDraw.Draw(im)
    for k in range(count):
        o = r.uniform(*offs); a = r.uniform(60, 200); line = []; ph = r.random() * 9; fr = r.uniform(2, 6); w = max(1, int(r.uniform(*wr) * SS))
        for i, ((x, y), (tx, ty)) in enumerate(zip(pts, T)):
            t = i / (n - 1); hw = width(t)
            if t < tmin or 0.5 + 0.5 * math.sin(ph + fr * t * 6.28) < dryness + 0.5 * t * abs(o) * 2 * (dryness > 0.3):
                if len(line) > 1: d.line(line, fill=int(a), width=w)
                line = []; continue
            line.append((x - ty * hw * o * 1.05, y + tx * hw * o * 1.05))
        if len(line) > 1: d.line(line, fill=int(a), width=w)
    return np.asarray(im, dtype=np.float32) / 255
def stroke_wash(ctrl, w0, seed, prof=None, side=1, pts=None):
    """A dry-brush wash along a path, like the crossbow's limbs: returns (wash, edge)."""
    pts = pts or bez(ctrl, 300)
    width = prof or (lambda t: w0 * SS * (0.9 - 0.25 * t) * min(1, t / 0.04 + 0.4) * min(1, (1 - t) / 0.06 + 0.3))
    if prof: width = lambda t, p=prof: p(t) * w0 * SS
    body = mask(band(pts, width, seed, 0.22)); soft = blur(body, 2 * SS) * (0.55 + 0.45 * noise(3, seed + 50) ** 0.5)
    st = bristles(pts, width, seed + 1, 110); dk = bristles(pts, width, seed + 2, 24, offs=(0.22 * side, 0.52 * side) if side > 0 else (0.52 * side, 0.22 * side), tmin=0.3, dryness=0.45, wr=(1.0, 2.4)) * (0.5 + 0.5 * GRAIN)
    wash = np.clip(soft * (0.38 + 0.3 * GRAIN) + st * 0.6, 0, 1); edge = np.clip(np.clip(soft - blur(soft, 7 * SS), 0, 1) * 2.2 * soft + dk, 0, 1)
    return wash, edge
def area_wash(poly, seed, strength=0.8):
    """A flat watercolor wash over an area, with pigment pooled at its edge: returns (wash, edge)."""
    body = mask([(x * SS, y * SS) for x, y in poly])
    soft = blur(body, 2.5 * SS) * (0.6 + 0.4 * noise(4, seed) ** 0.6)
    wash = np.clip(soft * (0.45 + 0.35 * GRAIN) * strength, 0, 1); edge = np.clip((soft - blur(soft, 6 * SS)) * 2.4, 0, 1)
    return wash, edge
def ink(pts, w0, seed, nib=35, taper=(0.12, 0.2), rough=0.14, closed=False):
    """Black calligraphy along points (already at the painting's scale): a broad nib, pressed at the middle."""
    T = frame(pts); n = len(pts); na = math.radians(nib)
    def width(t):
        i = min(n - 1, int(t * (n - 1))); tx, ty = T[i]; ang = abs(math.sin(math.atan2(ty, tx) - na))
        pr = 1 if closed else min(1, t / taper[0]) * min(1, (1 - t) / taper[1]); return w0 * SS * (0.35 + 0.65 * ang) * (0.2 + 0.8 * math.sin(pr * math.pi / 2)) * (0.85 + 0.3 * math.sin(math.pi * t))
    m = mask(band(pts, width, seed, rough)); return np.clip(blur(m, 0.8 * SS) * (0.86 + 0.14 * GRAIN), 0, 1)
def dot(c, r, seed):
    return np.clip(blur(mask(ellipse(c, r, r * 0.95)), 0.8 * SS) * (0.85 + 0.15 * GRAIN), 0, 1)
TAN = np.array([0.93, 0.72, 0.49]); BROWN = np.array([0.45, 0.30, 0.18]); INK = np.array([0.11, 0.10, 0.09]); STEEL = np.array([0.42, 0.46, 0.52]); STEEL_D = np.array([0.16, 0.17, 0.20])
SHINE = np.array([0.95, 0.97, 1.0]); RED = np.array([0.80, 0.22, 0.14]); CREAM = np.array([0.97, 0.93, 0.82]); PAPER = (250, 247, 240)
def paint(layers, out_png, out_256):
    out = np.ones((M, M, 3), np.float32) * np.array(PAPER, np.float32)[None, None, :] / 255 * (0.975 + 0.025 * GRAIN[..., None]); alpha = np.zeros((M, M), np.float32)
    for a, c, mode in layers:
        a3 = np.clip(a, 0, 1)[..., None]; c = np.asarray(c, np.float32)
        out = out * (1 - a3) + ((out * c) if mode == 'mul' else c) * a3; alpha = np.maximum(alpha, np.clip(a, 0, 1))
    img = Image.fromarray(np.clip(out * 255, 0, 255).astype(np.uint8)); img.resize((N, N), Image.LANCZOS).save(out_png)
    rgba = np.dstack([out, alpha]); Image.fromarray(np.clip(rgba * 255, 0, 255).astype(np.uint8), 'RGBA').resize((256, 256), Image.LANCZOS).save(out_256)
def tube(a, b, w, seed, color=None, mouth=True, back=True, iw=15):
    """A tube from a to b, w wide: a paper-colored wash, an ink line along each side, and an open mouth at b (an ellipse across it)."""
    dx, dy = b[0] - a[0], b[1] - a[1]; l = math.hypot(dx, dy); nx, ny = -dy / l * w / 2, dx / l * w / 2
    wash, edge = area_wash([(a[0] + nx, a[1] + ny), (b[0] + nx, b[1] + ny), (b[0] - nx, b[1] - ny), (a[0] - nx, a[1] - ny)], seed)
    st = bristles(bez([a, b], 200), lambda t: w * SS * 0.9, seed + 3, 60, dryness=0.2) * 0.5
    sides = np.maximum(ink(bez([(a[0] + nx, a[1] + ny), (b[0] + nx, b[1] + ny)], 120), iw, seed + 1, taper=(0.04, 0.04)), ink(bez([(a[0] - nx, a[1] - ny), (b[0] - nx, b[1] - ny)], 120), iw, seed + 2, taper=(0.04, 0.04)))
    ang = math.degrees(math.atan2(dy, dx)); caps = []
    if mouth: caps.append(ink(ellipse(b, w * 0.18, w / 2, ang), iw * 0.9, seed + 4, nib=20, closed=True))
    if back: caps.append(ink(ellipse(a, w * 0.18, w / 2, ang, 90, 270), iw * 0.9, seed + 5, nib=20, taper=(0.05, 0.05)))
    return np.clip(wash * 1.1 + st, 0, 1), edge, np.maximum.reduce([sides] + caps)
