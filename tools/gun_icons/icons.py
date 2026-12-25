# The other eight guns' icons (spec 13.6), in the brush look of the clothespin crossbow that Tony kept on 2026-12-25. Each is one found object, a little silly, drawn as wood or paper washes,
# black calligraphy and a little steel or color. Usage: python3 icons.py [name ...]
import sys, math
from brushlib import *
def L(*segs, w=17, seed=1, nib=35, taper=(0.1, 0.15)):
    return np.maximum.reduce([ink(bez(p, 80), w, seed + i, nib=nib, taper=taper) for i, p in enumerate(segs)] + [np.zeros((M, M), np.float32)])
def ring(c, rx, ry, w, seed, rot=0, a0=0, a1=360): return ink(ellipse(c, rx, ry, rot, a0, a1), w, seed, nib=20, taper=(0.03, 0.03), closed=(a1 - a0 >= 360))
def dots(pts, seed): return np.maximum.reduce([dot((x, y), r, seed + k) for k, (x, y, r) in enumerate(pts)])
WOOD = lambda wash, edge: [(wash * 0.97, TAN, 'over'), (edge * 0.8, BROWN, 'mul')]
def slingshot():  # a matchstick fork and one band, its pouch a seed packet's corner, a BB in it
    h, he = stroke_wash([(500, 960), (505, 840), (510, 720), (512, 600)], 96, 1)
    l, le = stroke_wash([(512, 620), (450, 470), (340, 330), (230, 210)], 84, 2, side=-1)
    r, re = stroke_wash([(512, 620), (580, 470), (690, 340), (800, 220)], 84, 3)
    band = L([(232, 212), (310, 300), (420, 390), (490, 430)], [(800, 222), (720, 310), (610, 400), (545, 432)], w=15, seed=6)
    pk, pke = area_wash([(440, 400), (590, 415), (580, 525), (430, 510)], 7)
    pko = ink(bez([(440, 400), (590, 415)], 30) + bez([(590, 415), (580, 525)], 30)[1:] + bez([(580, 525), (430, 510)], 30)[1:] + bez([(430, 510), (440, 400)], 30)[1:], 11, 8, closed=True)
    seedline = L([(452, 432), (575, 444)], w=7, seed=12)
    return WOOD(np.clip(h + l + r, 0, 1), np.clip(he + le + re, 0, 1)) + [(pk * 1.2, [0.42, 0.66, 0.36], 'over'), (pke * 0.7, [0.25, 0.42, 0.2], 'mul'), (seedline * 0.8, [0.95, 0.78, 0.2], 'over'), (pko * 0.93, INK, 'over'), (band * 0.93, INK, 'over'), (dot((510, 470), 30, 9), STEEL, 'over'), (dot((500, 460), 9, 10) * 0.9, SHINE, 'over'), (np.maximum(dot((228, 206), 34, 4), dot((806, 214), 34, 5)), RED, 'over')]
def blowgun():  # a striped drinking straw, a sewing-pin dart leaving it, a puff of breath
    w, e, o = tube((150, 880), (700, 330), 110, 11)
    stripes = np.maximum.reduce([ink(bez([(150 + 550 * f - 30, 880 - 550 * f - 30), (150 + 550 * f + 30, 880 - 550 * f + 30)], 20), 22, 12 + i, taper=(0.1, 0.1)) for i, f in enumerate([0.12, 0.3, 0.48, 0.66, 0.84])])
    pin = L([(760, 270), (930, 100)], w=12, seed=24, nib=50)
    fl, fle = area_wash([(700, 300), (775, 225), (800, 255), (728, 330)], 25)
    puff = np.maximum.reduce([ring((110 + dx, 930 + dy), r, r * 0.8, 9, 30 + i, a0=200, a1=430) for i, (dx, dy, r) in enumerate([(0, 0, 46), (-40, -64, 30), (60, 50, 28)])])
    return [(w * 0.95, CREAM, 'over'), (e * 0.5, BROWN, 'mul'), (stripes * 0.85, RED, 'over'), (o * 0.93, INK, 'over'), (fl * 1.2, CREAM, 'over'), (fle * 0.6, BROWN, 'mul'), (pin * 0.95, STEEL_D, 'over'), (dot((935, 95), 15, 26), RED, 'over'), (puff * 0.7, INK, 'over')]
def thimble():  # a thimble on a band arm, throwing a spray of BBs and tacks
    arm, arme = stroke_wash([(230, 860), (330, 740), (440, 620), (540, 530)], 84, 41)
    base, basee = stroke_wash([(90, 900), (260, 910), (420, 905), (560, 890)], 96, 42)
    band = np.maximum(ring((240, 860), 76, 44, 15, 43, rot=-40), ring((262, 840), 70, 40, 13, 44, rot=-40))
    # the cup's outline: a closed rounded end at the arm (low left), widening to an open mouth (up right)
    cup = bez([(520, 520), (500, 440), (560, 380), (610, 380)], 40) + bez([(610, 380), (680, 330), (730, 290), (760, 270)], 40)[1:] + bez([(760, 270), (800, 330), (830, 380), (840, 410)], 40)[1:] + bez([(840, 410), (790, 470), (700, 520), (640, 560)], 40)[1:] + bez([(640, 560), (580, 590), (530, 570), (520, 520)], 40)[1:]
    th, the = area_wash([(x / SS, y / SS) for x, y in cup], 45)
    tho = np.maximum(ink(cup, 15, 46, closed=True), ring((800, 340), 30, 78, 14, 47, rot=-40))
    dimples = np.maximum.reduce([dot((560 + 44 * i + 16 * j, 500 - 40 * i + 32 * j), 8, 50 + i * 3 + j) for i in range(5) for j in range(2)])
    shots = dots([(880, 250, 22), (930, 320, 18), (900, 170, 19), (970, 240, 16), (960, 120, 15), (990, 330, 13)], 60)
    tacks = L([(860, 330), (895, 300)], [(950, 400), (985, 365)], w=11, seed=70)
    return WOOD(np.clip(arm + base, 0, 1), np.clip(arme + basee, 0, 1)) + [(band * 0.92, [0.86, 0.56, 0.18], 'over'), (th * 1.3, STEEL, 'over'), (the * 0.7, STEEL_D, 'over'), (dimples * 0.75, STEEL_D, 'over'), (tho * 0.93, INK, 'over'), (shots, STEEL, 'over'), (tacks * 0.95, INK, 'over')]
def gatling():  # three straw barrels bound with thread, a click wheel at the back like a card in bicycle spokes, a crank, bent paper-clip bits flying
    W = []; E = []; O = []
    for i, off in enumerate([-60, 0, 60]):
        w, e, o = tube((300 + off * 0.71, 720 + off * 0.71), (800 + off * 0.71, 220 + off * 0.71), 62, 80 + 7 * i, iw=12); W.append(w); E.append(e); O.append(o)
    ties = L([(370, 560), (500, 690)], [(620, 310), (750, 440)], w=16, seed=90)
    wheel = ring((270, 750), 150, 150, 16, 95); teeth = np.maximum.reduce([ink(bez([(270 + 150 * math.cos(a), 750 + 150 * math.sin(a)), (270 + 184 * math.cos(a + 0.12), 750 + 184 * math.sin(a + 0.12))], 10), 13, 100 + k, taper=(0.05, 0.4)) for k, a in enumerate([j * math.pi / 8 for j in range(16)])])
    crank = L([(270, 750), (150, 920)], [(150, 920), (80, 880)], w=18, seed=121)
    card, carde = area_wash([(410, 880), (520, 845), (500, 990), (390, 1010)], 122)
    bits = np.maximum.reduce([ink(bez([(x, y), (x + 30, y - 8), (x + 40, y + 18), (x + 10, y + 24)], 30), 9, 130 + k, taper=(0.05, 0.05)) for k, (x, y) in enumerate([(860, 150), (940, 90), (900, 250), (970, 200)])])
    return [(np.clip(sum(W), 0, 1) * 0.95, CREAM, 'over'), (np.clip(sum(E), 0, 1) * 0.6, BROWN, 'mul'), (np.maximum.reduce(O) * 0.93, INK, 'over'), (ties * 0.9, [0.80, 0.22, 0.14], 'over'), (card * 1.1, [0.88, 0.38, 0.32], 'over'), (carde * 0.6, BROWN, 'mul'), (teeth * 0.9, STEEL_D, 'over'), (wheel * 0.95, STEEL, 'over'), (dot((270, 750), 30, 120), STEEL_D, 'over'), (crank * 0.93, INK, 'over'), (bits * 0.95, STEEL_D, 'over')]
def rocket():  # a paper straw launcher, a match-head rocket leaving it on a streak of fire and smoke
    w, e, o = tube((110, 920), (520, 510), 130, 140)
    body = L([(640, 390), (900, 130)], w=30, seed=145, nib=45)
    foil, foile = area_wash([(610, 400), (680, 330), (730, 380), (660, 450)], 146)
    smoke = np.maximum.reduce([ring((520 + dx, 520 + dy), r, r * 0.8, 12, 150 + i, a0=0, a1=330) for i, (dx, dy, r) in enumerate([(30, -30, 56), (-40, 60, 42), (70, 70, 36)])])
    fl, fle = stroke_wash([(640, 400), (600, 440), (570, 470), (540, 500)], 90, 160, prof=lambda t: (1 - t) ** 0.6 + 0.05)
    return [(w * 0.95, CREAM, 'over'), (e * 0.6, BROWN, 'mul'), (o * 0.93, INK, 'over'), (smoke * 0.6, [0.35, 0.34, 0.33], 'over'), (fl * 1.2, [0.98, 0.62, 0.16], 'over'), (fle * 0.8, RED, 'over'), (body * 0.95, [0.86, 0.70, 0.46], 'over'), (foil * 1.3, STEEL, 'over'), (foile * 0.8, STEEL_D, 'over'), (dot((920, 108), 48, 147), RED, 'over'), (dot((905, 92), 13, 148) * 0.8, SHINE, 'over')]
def mortar():  # a chewed pen's barrel, steep, its spring below, a gel capsule of BBs lobbed high
    w, e, o = tube((300, 960), (430, 500), 150, 170)
    coil = np.maximum.reduce([ring((300 + 6 * k, 960 - 22 * k), 78, 28, 13, 180 + k, rot=-16) for k in range(4)])
    bite = L([(380, 520), (395, 545), (410, 520), (425, 545)], w=8, seed=185)
    pill, pille = area_wash([(x, y) for x, y in [(660 + 90 * math.cos(a) * math.cos(-0.55) - 48 * math.sin(a) * math.sin(-0.55), 230 + 90 * math.cos(a) * math.sin(-0.55) + 48 * math.sin(a) * math.cos(-0.55)) for a in [i * math.pi / 30 for i in range(60)]]], 190)
    po = np.maximum(ring((660, 230), 92, 50, 13, 191, rot=-32), L([(630, 180), (690, 280)], w=9, seed=192))
    arc = dots([(450, 430, 10), (475, 360, 10), (505, 300, 10), (545, 250, 10), (790, 210, 10), (850, 230, 10), (900, 270, 10), (940, 320, 10)], 200)
    return [(w * 0.95, [0.52, 0.66, 0.88], 'over'), (e * 0.6, [0.2, 0.3, 0.5], 'mul'), (coil * 0.95, STEEL, 'over'), (o * 0.93, INK, 'over'), (bite * 0.8, INK, 'over'), (pill * 1.3, [0.96, 0.52, 0.24], 'over'), (pille * 0.7, RED, 'over'), (po * 0.93, INK, 'over'), (arc * 0.8, INK, 'over')]
def glue():  # a mini glue stick in a paper sleeve, a hot glob dripping off its nozzle
    st, ste, sto = tube((60, 900), (200, 790), 120, 212, mouth=False)
    w, e, o = tube((180, 810), (640, 450), 170, 210, mouth=False)
    noz = L([(640, 450), (760, 370)], w=40, seed=213, nib=40)
    glob, globe = area_wash([(805 + 62 * math.cos(a) * (1 + 0.5 * max(0, math.sin(a)) ** 3), 400 + 62 * math.sin(a) * (1 + 1.6 * max(0, math.sin(a)) ** 4)) for a in [i * math.pi / 30 for i in range(60)]], 214)
    return [(st * 0.95, [0.95, 0.88, 0.62], 'over'), (ste * 0.6, BROWN, 'mul'), (sto * 0.9, INK, 'over'), (w * 0.95, CREAM, 'over'), (e * 0.6, BROWN, 'mul'), (o * 0.93, INK, 'over'), (noz * 0.93, STEEL_D, 'over'), (glob * 1.4, [0.98, 0.84, 0.40], 'over'), (globe * 0.8, [0.72, 0.52, 0.14], 'mul'), (dot((805, 690), 34, 215) * 0.95, [0.98, 0.84, 0.40], 'over'), (dot((795, 680), 10, 216) * 0.9, SHINE, 'over'), (dot((790, 380), 12, 217) * 0.8, SHINE, 'over')]
def lens():  # a magnifying glass, sunlight gathered to a hot spot that smokes
    handle, handlee = stroke_wash([(100, 960), (200, 860), (290, 770), (370, 690)], 96, 230)
    c = (520, 530); R = 210
    gl, gle = area_wash([(c[0] + R * math.cos(a), c[1] + R * math.sin(a)) for a in [i * math.pi / 30 for i in range(60)]], 231, strength=0.75)
    rim = ring(c, R, R, 24, 232)
    beam, beame = area_wash([(560, 330), (720, 490), (900, 140)], 233, strength=0.9)
    smoke = np.maximum(ink(bez([(900, 110), (870, 60), (930, 30), (900, -10)], 60), 12, 235, taper=(0.1, 0.4)), ink(bez([(925, 118), (955, 70), (925, 40), (965, 5)], 60), 9, 236, taper=(0.1, 0.4)))
    glint = ink(ellipse(c, 160, 160, 0, 200, 250), 15, 237, nib=20, taper=(0.3, 0.3))
    return WOOD(handle, handlee) + [(beam * 1.2, [0.99, 0.86, 0.36], 'over'), (gl, [0.70, 0.86, 0.95], 'over'), (gle * 0.6, [0.3, 0.5, 0.7], 'mul'), (rim * 0.95, [0.62, 0.48, 0.22], 'over'), (glint * 0.9, SHINE, 'over'), (dot((900, 140), 36, 234), [0.98, 0.42, 0.12], 'over'), (smoke * 0.6, INK, 'over')]
ALL = {'slingshot': slingshot, 'blowgun': blowgun, 'thimble': thimble, 'gatling': gatling, 'rocket': rocket, 'mortar': mortar, 'glue': glue, 'lens': lens}
if __name__ == "__main__":
  for name in (sys.argv[1:] or ALL):
    paint(ALL[name](), name + '.png', name + '_256.png'); print(name, 'ok')
