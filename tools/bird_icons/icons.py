# The birds' icons (spec 12), in the brush look of the guns' icons (tools/gun_icons, whose kit it uses): colored washes, black calligraphy. Drafts for Tony to keep or change.
# Usage: python3 icons.py OUTDIR [name ...]   writes NAME.png (1024), NAME_256.png (clear ground) and NAME_96.png
import sys, os, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'gun_icons'))
from brushlib import *
SLATE = [0.36, 0.43, 0.54]; SLATE_D = [0.20, 0.25, 0.33]; BUFF = [0.93, 0.78, 0.58]; YELLOW = [0.95, 0.74, 0.20]; RAVEN = [0.17, 0.19, 0.27]; RAVEN_D = [0.07, 0.08, 0.12]; SHEEN = [0.42, 0.50, 0.68]
def L(*segs, w=17, seed=1, nib=35, taper=(0.1, 0.15)):
    return np.maximum.reduce([ink(bez(p, 80), w, seed + i, nib=nib, taper=taper) for i, p in enumerate(segs)])
def shape(*segs):  # a closed outline from Bezier parts, as points on the 1024 square
    out = []
    for p in segs: out += bez(p, 40)[(1 if out else 0):]
    return [(x / SS, y / SS) for x, y in out]
def fill(poly, seed, k=1.0): return area_wash(poly, seed, k)
def dry(ctrl, w0, seed, side=1): return stroke_wash(ctrl, w0, seed, side=side)
def merlin():  # its head in profile, the fierce brow, a torn paper square in the hooked beak
    cap = shape([(120, 640), (150, 420), (260, 200), (480, 150)], [(480, 150), (610, 125), (720, 190), (770, 300)], [(770, 300), (690, 330), (600, 320), (520, 380)], [(520, 380), (420, 450), (330, 560), (300, 760)], [(300, 760), (240, 760), (160, 740), (120, 640)])
    back = shape([(120, 640), (90, 760), (70, 880), (60, 985)], [(60, 985), (180, 985), (260, 985), (330, 985)], [(330, 985), (290, 900), (290, 820), (300, 750)], [(300, 750), (240, 740), (160, 720), (120, 640)])
    face_ = shape([(770, 300), (690, 330), (600, 320), (520, 380)], [(520, 380), (420, 450), (320, 560), (300, 760)], [(300, 760), (290, 840), (300, 920), (330, 985)], [(330, 985), (480, 985), (640, 985), (780, 985)], [(780, 985), (800, 860), (750, 720), (690, 620)], [(690, 620), (680, 570), (740, 520), (770, 480)], [(770, 480), (772, 420), (772, 360), (770, 300)])
    c, ce = fill(cap, 1, 1.15); b, be = fill(back, 2, 1.15); f, fe = fill(face_, 3, 1.0)
    st = bristles(bez([(140, 640), (220, 330), (420, 180), (740, 270)], 200), lambda t: 150 * SS, 4, 70, dryness=0.3) * np.clip(c * 1.6, 0, 1) * 0.6
    streaks = L(*[[(x, y), (x + 6, y + 26), (x + 4, y + 52), (x - 6, y + 78)] for x, y in [(420, 700), (500, 670), (580, 690), (650, 740), (460, 810), (540, 790), (620, 830), (700, 850), (400, 870), (500, 880), (590, 885)]], w=26, seed=20, nib=80, taper=(0.25, 0.5))
    stache = L([(690, 440), (680, 500), (650, 560), (610, 600)], w=40, seed=40, nib=60, taper=(0.15, 0.6))
    cere, ceree = fill(shape([(752, 330), (790, 318), (815, 330), (822, 352)], [(822, 352), (815, 400), (800, 440), (790, 470)], [(790, 470), (775, 478), (765, 478), (752, 480)], [(752, 480), (758, 430), (758, 380), (752, 330)]), 50, 1.2)
    beak = shape([(812, 338), (900, 345), (950, 420), (925, 545)], [(925, 545), (905, 500), (880, 480), (790, 474)], [(790, 474), (808, 430), (814, 390), (812, 338)]); bk, bke = fill(beak, 51, 1.3)
    paper = shape([(850, 452), (890, 456), (915, 470), (930, 480)], [(930, 480), (960, 520), (985, 570), (1005, 610)], [(1005, 610), (960, 640), (900, 690), (850, 715)], [(850, 715), (838, 690), (850, 672), (822, 655)], [(822, 655), (806, 640), (822, 610), (796, 596)], [(796, 596), (786, 570), (800, 540), (778, 520)], [(778, 520), (800, 490), (820, 470), (850, 452)])
    p, pe = fill(paper, 60, 1.2); po = ink([(x * SS, y * SS) for x, y in paper], 13, 61, closed=True); grid = L([(850, 560), (900, 535), (930, 515), (950, 505)], w=6, seed=62)
    out = L([(60, 985), (80, 700), (180, 210), (480, 150)], [(480, 150), (620, 125), (730, 190), (775, 310)], [(690, 620), (760, 730), (800, 850), (785, 985)], [(790, 474), (740, 500), (690, 560), (690, 625)], w=20, seed=70, taper=(0.06, 0.1))
    bo = ink([(x * SS, y * SS) for x, y in beak], 13, 80, closed=True); brow = L([(500, 330), (590, 262), (690, 290), (762, 352)], w=34, seed=81, nib=70, taper=(0.3, 0.1)); lid = L([(520, 352), (600, 300), (690, 318), (752, 372)], w=22, seed=82, taper=(0.3, 0.2))
    return [(b * 1.35, SLATE, 'over'), (c * 1.45, SLATE, 'over'), (np.clip(ce + be, 0, 1) * 0.8, SLATE_D, 'over'), (st, SLATE_D, 'over'), (f * 1.25, BUFF, 'over'), (fe * 0.5, BROWN, 'mul'), (streaks * 0.75, [0.48, 0.33, 0.2], 'over'), (stache * 0.8, SLATE_D, 'over'), (lid, CREAM, 'over'), (cere * 1.6, YELLOW, 'over'), (ceree * 0.6, BROWN, 'mul'),
            (p * 1.5, [0.99, 0.97, 0.92], 'over'), (pe * 0.5, BROWN, 'mul'), (grid * 0.5, INK, 'over'), (po * 0.93, INK, 'over'), (bk * 1.7, [0.25, 0.29, 0.36], 'over'), (bke * 0.7, INK, 'over'), (bo * 0.93, INK, 'over'), (brow * 0.95, INK, 'over'), (out * 0.93, INK, 'over'), (dot((640, 392), 62, 90), YELLOW, 'over'), (dot((643, 392), 49, 91), INK, 'over'), (dot((660, 372), 13, 92), SHINE, 'over')]
def crow():  # the trader: it stands and waits, a match in its beak and a rubber band round it, to trade
    body = shape([(640, 250), (560, 240), (510, 300), (480, 390)], [(480, 390), (400, 450), (280, 560), (200, 700)], [(200, 700), (150, 780), (110, 850), (60, 930)], [(60, 930), (110, 945), (160, 935), (210, 900)], [(210, 900), (270, 850), (330, 800), (390, 770)], [(390, 770), (500, 790), (620, 760), (690, 660)], [(690, 660), (760, 560), (760, 470), (750, 400)], [(750, 400), (770, 320), (730, 255), (640, 250)])
    b, be = fill(body, 1, 1.3); st = bristles(bez([(650, 300), (540, 480), (360, 640), (110, 900)], 200), lambda t: 250 * SS * (1 - 0.55 * t), 2, 120, dryness=0.3) * np.clip(b * 1.5, 0, 1)
    wing = L([(560, 450), (470, 500), (340, 640), (190, 830)], [(560, 450), (600, 560), (520, 680), (380, 740)], [(500, 560), (420, 630), (330, 720), (240, 815)], [(540, 610), (460, 680), (370, 750), (290, 800)], w=16, seed=10, taper=(0.12, 0.3))
    sheen = L([(520, 420), (430, 480), (330, 590), (260, 690)], [(600, 280), (650, 262), (700, 280), (728, 330)], [(560, 520), (490, 590), (410, 660), (330, 720)], w=30, seed=20, nib=80, taper=(0.3, 0.5))
    up = shape([(742, 322), (820, 318), (900, 350), (955, 420)], [(955, 420), (880, 405), (820, 402), (748, 402)], [(748, 402), (752, 376), (750, 350), (742, 322)]); lo = shape([(746, 410), (800, 412), (860, 420), (905, 438)], [(905, 438), (850, 446), (800, 450), (744, 440)], [(744, 440), (746, 430), (746, 420), (746, 410)])
    u, ue = fill(up, 30, 1.3); l, le = fill(lo, 31, 1.3); bo = np.maximum(ink([(x * SS, y * SS) for x, y in up], 12, 32, closed=True), ink([(x * SS, y * SS) for x, y in lo], 9, 33, closed=True))
    legs = L([(520, 770), (530, 830), (520, 880), (530, 940)], [(600, 750), (620, 820), (610, 880), (625, 935)], [(530, 938), (570, 940), (600, 948), (625, 965)], [(530, 938), (500, 950), (470, 958), (440, 962)], [(530, 938), (550, 955), (560, 970), (580, 985)], [(625, 933), (670, 935), (700, 945), (725, 960)], [(625, 933), (650, 950), (665, 965), (680, 980)], w=20, seed=40, taper=(0.03, 0.2))
    m, me = stroke_wash([(700, 545), (800, 470), (890, 400), (985, 325)], 30, 50); head = dot((985, 322), 34, 51)
    out = ink([(x * SS, y * SS) for x, y in body], 18, 60, closed=True)
    band = np.maximum(ink(ellipse((800, 520), 62, 112, 14), 24, 70, nib=20, closed=True), ink(ellipse((800, 520), 62, 112, 14), 18, 71, nib=60, closed=True))
    return [(legs * 0.95, INK, 'over'), (b * 1.75, RAVEN, 'over'), (be * 0.9, RAVEN_D, 'over'), (st * 0.6, RAVEN_D, 'over'), (sheen * 0.75, SHEEN, 'over'), (wing * 0.95, RAVEN_D, 'over'), (out * 0.95, INK, 'over'), (l * 1.7, RAVEN_D, 'over'), (m * 1.2, TAN, 'over'), (me * 0.8, BROWN, 'mul'), (head, RED, 'over'), (dot((976, 312), 9, 52), SHINE, 'over'), (band * 0.95, [0.82, 0.52, 0.20], 'over'), (u * 1.7, RAVEN_D, 'over'), (np.clip(ue + le, 0, 1) * 0.6, INK, 'over'), (bo * 0.95, INK, 'over'), (dot((672, 338), 30, 80), [0.62, 0.50, 0.36], 'over'), (dot((674, 338), 23, 81), INK, 'over'), (dot((683, 328), 8, 82), SHINE, 'over')]
ALL = {'merlin': merlin, 'crow': crow}
if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    for n in (sys.argv[2:] or ALL):
        paint(ALL[n](), os.path.join(out, n + '.png'), os.path.join(out, n + '_256.png')); Image.open(os.path.join(out, n + '_256.png')).resize((96, 96), Image.LANCZOS).save(os.path.join(out, n + '_96.png')); print(n)
