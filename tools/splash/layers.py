# Splits a still of tools/splash/shot.js into the splash's two layers: python3 -I tools/splash/layers.py DIR OUT NAME WIDTH. It needs Pillow.
# DIR holds NAME_full.png and NAME_far.png. What differs between them is the near layer, with what it closes in.
import sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageOps
d, out, name, width = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4])
full, far = (Image.open(f'{d}/{name}_{k}.png').convert('RGB') for k in ('full', 'far'))
r, g, b = ImageChops.difference(full, far).split(); D = ImageChops.lighter(ImageChops.lighter(r, g), b)
k = 2 * round(full.width * 0.009 / 2) + 1
a = D.point(lambda v: max(0, min(255, round((v - 2) * 255 / 7)))).filter(ImageFilter.MaxFilter(3))
half = lambda im, f: im.resize((im.width // 2, im.height // 2)).filter(f(k if k % 2 else k + 1)).resize(im.size)
shut = half(half(a, ImageFilter.MaxFilter), ImageFilter.MinFilter)  # what lies between the strokes goes with them
q = ImageOps.expand(ImageChops.lighter(a, shut).resize((full.width // 2, full.height // 2)).point(lambda v: 255 if v > 70 else 0), 1, 0); ImageDraw.floodfill(q, (0, 0), 128)
hole = q.crop((1, 1, q.width - 1, q.height - 1)).point(lambda v: 0 if v == 128 else 255).filter(ImageFilter.MinFilter(5)).resize(full.size)  # and what they close in: the dart's paper hides the meadow
a = ImageChops.lighter(ImageChops.lighter(a, shut), hole).filter(ImageFilter.GaussianBlur(1.2)); a = ImageChops.lighter(a, D.point(lambda v: min(255, v * 40)))
near = full.copy(); near.putalpha(a); size = (width, round(width * full.height / full.width))
rest = Image.composite(full, far, a); e = ImageChops.difference(rest, full).convert('L').histogram(); print(name, 'error at rest', round(sum(i * v for i, v in enumerate(e)) / full.width / full.height, 3), 'covers', round(sum(i * v for i, v in enumerate(a.histogram())) / 255 / full.width / full.height, 3))
far.resize(size, Image.LANCZOS).save(f'{out}/{name}_far.webp', quality=78, method=6); near.resize(size, Image.LANCZOS).save(f'{out}/{name}_near.webp', quality=80, alpha_quality=80, method=6)
