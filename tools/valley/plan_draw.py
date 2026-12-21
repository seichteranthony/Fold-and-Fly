# plan_draw.py: shade and color the plan view that plan.js made. Usage: python3 -I plan_draw.py DIR OUT.png
import sys, json, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont

d, out = sys.argv[1], sys.argv[2]
meta = json.load(open(os.path.join(d, 'meta.json')))
W, H, M = meta['W'], meta['H'], meta['M']
z = np.fromfile(os.path.join(d, 'z.f32'), dtype=np.float32).reshape(H, W).astype(np.float64)
kind = np.fromfile(os.path.join(d, 'kind.u8'), dtype=np.uint8).reshape(H, W)
trees = json.load(open(os.path.join(d, 'trees.json')))

# hillshade: light from the north-west, 40 degrees up, heights 1.5 times
ex = 1.5
gr, gc = np.gradient(z * ex, M)          # rows run south, columns run east
nx, ny, nz = -gc, gr, np.ones_like(z)    # normal (east, north, up): dz/dnorth = -dz/drow
nn = np.sqrt(nx * nx + ny * ny + nz * nz)
az, alt = np.radians(315), np.radians(40)
L = np.array([np.cos(alt) * np.sin(az), np.cos(alt) * np.cos(az), np.sin(alt)])
shade = np.clip((nx * L[0] + ny * L[1] + nz * L[2]) / nn, 0, 1)
shade = 0.55 + 0.45 * shade / max(1e-6, np.percentile(shade, 99))

col = {1: (220, 228, 200), 2: (160, 196, 214), 3: (214, 199, 168), 4: (150, 128, 104), 5: (226, 214, 186), 6: (229, 219, 176), 7: (244, 239, 228), 0: (255, 255, 255)}
img = np.zeros((H, W, 3), dtype=np.float64)
for k, c in col.items():
    m = kind == k
    img[m] = c
s3 = np.clip(shade, 0.5, 1.15)[..., None]
img = img * s3
img[kind == 2] = col[2]                   # water stays flat
img = np.clip(img, 0, 255).astype(np.uint8)
im = Image.fromarray(img, 'RGB')
dr = ImageDraw.Draw(im, 'RGBA')

# trees: dark green dabs, a little see-through so groves read as one mass
X0, Y1 = meta['X0'], meta['Y1']
for x, y, r in trees:
    cx, cy, rr = (x - X0) / M, (Y1 - y) / M, max(1.0, r / M)
    dr.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], fill=(46, 84, 22, 170))

# labels on the left margin, a scale bar, and the way downstream
try:
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
except Exception:
    font = ImageFont.load_default()
names = {'crevasse': 'crevasse', 'farm': 'farm valley', 'canyon': 'canyon', 'wide': 'wide valley'}
for mk in meta['marks']:
    cy = (Y1 - mk['y']) / M
    dr.rectangle([4, cy - 10, 8 + 8 * len(names[mk['name']]), cy + 8], fill=(255, 255, 255, 210))
    dr.text((7, cy - 9), names[mk['name']], fill=(40, 40, 40), font=font)
bx, by = W - 20 - 200 / M, H - 18
dr.line([bx, by, W - 20, by], fill=(40, 40, 40), width=2)
dr.rectangle([bx - 2, by - 20, W - 18, by - 4], fill=(255, 255, 255, 210))
dr.text((bx, by - 19), '200 m', fill=(40, 40, 40), font=font)
dr.rectangle([W - 120, 6, W - 4, 26], fill=(255, 255, 255, 210))
dr.text((W - 116, 8), 'downstream', fill=(40, 40, 40), font=font)
dr.line([W - 128, 26, W - 128, 8], fill=(40, 40, 40), width=2)
dr.polygon([(W - 133, 13), (W - 128, 6), (W - 123, 13)], fill=(40, 40, 40))
im.save(out)
print(out, im.size)
