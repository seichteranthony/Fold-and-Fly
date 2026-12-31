# The test page of the campfire's cards (spec 13.12): the whole game as it is in this tree, with saves of its own. It starts at night beside the road, with the crew aboard and the largest plane that this device carries, whose wings are gone, so the crew sits down at the fire and the cards can be tried at once.
# Usage, from the repository's folder: python3 -I build.py ID, and then python3 -I fishlab/build.py ID
import os, sys
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
page = open(os.path.join(root, 'build', 'fold-build-fly_' + sys.argv[1] + '.html'), encoding='utf-8', newline='').read()
BOOT = '<script>\nFBF.main.boot()'
TRY = """<script>
{ const F = FBF, SECS = 300, KEEP = 0.06, SITE = 1523, start = F.grown.start, whole = F.grown.whole, count = F.paper.count; let next = false; // this page alone. SECS: how long the repair takes (s): the spider's pace on the ground is set for it. KEEP: the wings are gone from so far out of the outer wheels on (m), so it stands. SITE: the place on the road (m)
  const wreck = async () => { const M = F.main.internals, G = M.G, P = F.place.onRoad(G.Wn, SITE), Y = F.render.SKY;
    F.grown.start = (St) => { next = true; return start(St); }; F.grown.whole = (St, f) => { const on = whole(St, f); if (!next) return on; next = false; if (!f) return on; const w = St.wheels.filter((j) => on[j]).map((j) => St.pos[4 * j]), lo = Math.min(...w) - KEEP, hi = Math.max(...w) + KEEP; for (let i = 0; i < St.n; i++) if (St.pos[4 * i] < lo || St.pos[4 * i] > hi) on[i] = 0; return on; };
    F.paper.count = () => ({ sticks: 4000, paper: 2000, bands: 60, blades: 40 }); try { await M.warp(P, () => F.paper.clearing(G, P.s)); } finally { F.grown.start = start; F.grown.whole = whole; F.paper.count = count; }
    const S = G.Sp, St = G.St, f = G.Wn.pk.form; for (let p = 0; p < S.reach.length; p++) if ((St.fmP[p] >> f) & 1) S.reach[p] = 1; // the plane stood whole before it broke
    M.sky.t = Math.floor(M.sky.t / (Y.day + Y.night)) * (Y.day + Y.night) + 1.1 * Y.day; F.board.come(G.Crew, G.Crew.board, G.Sx, 4);
    const pace = setInterval(() => { const l = S.now ? F.spider.left(S, G.Sx) : 0; if (!(l > 0)) return; clearInterval(pace); F.PHYS.spider.ground *= l / SECS; }, 500); };
  const wait = setInterval(() => { if (!F.main.G.up) return; clearInterval(wait); wreck(); }, 200); }
</script>
"""
if page.count(BOOT) != 1 or page.count("'fbf2.") < 2 or page.count("'assets/splash/'") != 1:
    raise SystemExit('the page changed: look at BOOT, at the name of its saves and at the splash')
page = page.replace("'fbf2.", "'fbf2.fishlab.").replace("'assets/splash/'", "'../assets/splash/'").replace(BOOT, TRY + BOOT)
with open(os.path.join(root, 'fishlab', 'index.html'), 'w', encoding='utf-8', newline='') as f:
    f.write(page)
print('wrote fishlab/index.html: ' + str(len(page.encode('utf-8'))) + ' bytes')
