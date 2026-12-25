# Tony, 2026-12-25, 15:37: "The middle row fails." The thimble catapult, the gatling and the rocket launcher, painted again: each one bold object that reads at a glance, as the crossbow does.
import sys, math
from brushlib import *
from icons import L, ring, dots, WOOD
def puff(c, r, seed):  # a soft grey wash of smoke, no outline
    w, e = area_wash([(c[0] + r * math.cos(a) * (1 + 0.15 * math.sin(3 * a + seed)), c[1] + r * 0.85 * math.sin(a) * (1 + 0.15 * math.cos(2 * a + seed))) for a in [i * math.pi / 30 for i in range(60)]], seed, strength=0.8)
    return w, e
def thimble():
    base, basee = stroke_wash([(80, 900), (260, 905), (440, 900), (600, 885)], 110, 41)
    arm, arme = stroke_wash([(240, 880), (300, 780), (360, 700), (420, 610)], 100, 42)
    band = np.maximum.reduce([ring((250, 860 - 18 * k), 82, 34, 16, 43 + k, rot=-10) for k in range(3)])
    # the thimble on the arm's end: its rounded crown down in the cup of the arm, its open mouth up and tilted toward the spray
    ang = math.radians(35); ox, oy = 540, 400
    def R(x, y): return ((ox + x * math.cos(ang) - y * math.sin(ang)) * SS, (oy + x * math.sin(ang) + y * math.cos(ang)) * SS)
    rw, H = 115, 250
    cup = [R(*p) for p in [(-rw, 0), (-rw, 90), (-rw + 10, H - 40), (0, H)]]; cup2 = [R(*p) for p in [(0, H), (rw - 10, H - 40), (rw, 90), (rw, 0)]]
    def b4(q): return [(x / SS, y / SS) for x, y in q]
    outline = bez(b4(cup), 50) + bez(b4(cup2), 50)[1:]
    th, the = area_wash([(x / SS, y / SS) for x, y in outline], 45)
    tho = ink(outline, 18, 46, taper=(0.03, 0.03))
    rim = ink(ellipse((ox, oy), rw + 10, 32, math.degrees(ang)), 20, 47, nib=20, closed=True)
    dp = [R(-80 + 32 * i + (16 if j % 2 else 0), 60 + 38 * j) for i in range(6) for j in range(5)]
    dimples = np.maximum.reduce([dot((x / SS, y / SS), 9, 50 + k) for k, (x, y) in enumerate(dp) if abs((-80 + 32 * (k // 5) + (16 if (k % 5) % 2 else 0))) < 98 - 12 * max(0, (k % 5) - 2)])
    shots = dots([(640, 250, 26), (720, 190, 22), (700, 300, 22), (800, 230, 19), (780, 130, 17), (880, 170, 15), (870, 290, 15), (950, 220, 12)], 60)
    return WOOD(np.clip(base + arm, 0, 1), np.clip(basee + arme, 0, 1)) + [(band * 0.92, [0.86, 0.56, 0.18], 'over'), (th * 1.35, [0.74, 0.77, 0.82], 'over'), (the * 0.8, STEEL_D, 'over'), (dimples * 0.8, STEEL_D, 'over'), (tho * 0.95, INK, 'over'), (rim * 0.95, INK, 'over'), (shots, STEEL, 'over'), (shots * 0.0, INK, 'over')]
def gatling():
    # a bicycle wheel with a card clothespinned to its frame, flicking the spokes, and two straw barrels on its hub
    c = (430, 600); R = 290
    rim = np.maximum(ring(c, R, R, 22, 95), ring(c, R - 26, R - 26, 9, 96))
    spokes = np.maximum.reduce([ink(bez([c, (c[0] + (R - 26) * math.cos(a), c[1] + (R - 26) * math.sin(a))], 30), 8, 100 + k, taper=(0.05, 0.05)) for k, a in enumerate([j * math.pi / 8 + 0.1 for j in range(16)])])
    hub = dot(c, 36, 120)
    card, carde = area_wash([(650, 640), (800, 620), (815, 800), (665, 820)], 122)
    cardo = ink(bez([(650, 640), (800, 620)], 20) + bez([(800, 620), (815, 800)], 20)[1:] + bez([(815, 800), (665, 820)], 20)[1:] + bez([(665, 820), (650, 640)], 20)[1:], 13, 123, closed=True)
    heart = dot((735, 720), 28, 124)
    peg, pege = stroke_wash([(900, 600), (860, 640), (830, 670), (800, 700)], 54, 125)
    pegs = ring((855, 645), 22, 22, 9, 126)
    clicks = np.maximum.reduce([ink(bez([(x, y), (x + 26, y + 10)], 10), 12, 130 + k, taper=(0.2, 0.2)) for k, (x, y) in enumerate([(860, 820), (880, 870), (840, 900)])])
    W1 = tube((400, 570), (840, 130), 64, 140); W2 = tube((460, 630), (900, 190), 64, 141); bw = np.clip(W1[0] + W2[0], 0, 1); be = np.clip(W1[1] + W2[1], 0, 1); bo = np.maximum(W1[2], W2[2])
    bits = np.maximum.reduce([ink(bez([(x, y), (x + 30, y - 8), (x + 40, y + 18), (x + 10, y + 24)], 30), 10, 150 + k, taper=(0.05, 0.05)) for k, (x, y) in enumerate([(900, 80), (960, 140)])])
    return [(bw * 0.95, CREAM, 'over'), (be * 0.6, BROWN, 'mul'), (bo * 0.93, INK, 'over'), (spokes * 0.85, STEEL_D, 'over'), (rim * 0.95, INK, 'over'), (hub, STEEL_D, 'over'), (card * 1.3, CREAM, 'over'), (carde * 0.6, BROWN, 'mul'), (heart, RED, 'over'), (cardo * 0.93, INK, 'over'), (peg * 0.97, TAN, 'over'), (pege * 0.8, BROWN, 'mul'), (pegs * 0.95, STEEL, 'over'), (clicks * 0.8, INK, 'over'), (bits * 0.95, STEEL_D, 'over')]
def rocket():
    # one big match rocket leaving a short paper straw, a fat red head, a foil collar, fire and soft smoke behind
    s1, s1e = puff((180, 820), 120, 150); s2, s2e = puff((330, 920), 100, 151); s3, s3e = puff((90, 940), 70, 152)
    smoke = np.clip(s1 + s2 + s3, 0, 1); smokee = np.clip(s1e + s2e + s3e, 0, 1)
    tw, te, to = tube((200, 940), (420, 720), 150, 153)
    fl, fle = stroke_wash([(520, 620), (480, 660), (450, 690), (420, 720)], 130, 160, prof=lambda t: 0.25 + 0.75 * t ** 0.7)
    stick, sticke = stroke_wash([(520, 620), (640, 500), (740, 400), (810, 330)], 80, 161, prof=lambda t: 1.0)
    foil, foile = area_wash([(500, 590), (560, 530), (610, 580), (550, 640)], 146)
    head = dot((860, 290), 92, 147)
    return [(smoke * 0.9, [0.80, 0.79, 0.77], 'over'), (smokee * 0.5, [0.45, 0.44, 0.43], 'mul'), (tw * 0.95, CREAM, 'over'), (te * 0.6, BROWN, 'mul'), (to * 0.93, INK, 'over'), (fl * 1.3, [0.99, 0.66, 0.18], 'over'), (fle * 0.9, RED, 'over'), (stick * 0.97, TAN, 'over'), (sticke * 0.8, BROWN, 'mul'), (foil * 1.4, STEEL, 'over'), (foile * 0.9, STEEL_D, 'over'), (head, RED, 'over'), (ring((860, 290), 92, 92, 10, 149) * 0.5, [0.45, 0.08, 0.05], 'over'), (dot((830, 255), 24, 148) * 0.85, SHINE, 'over')]
ALL = {'thimble': thimble, 'gatling': gatling, 'rocket': rocket}
for name in (sys.argv[1:] or ALL):
    paint(ALL[name](), name + '.png', name + '_256.png'); print(name, 'ok')
