# The fire's test page: the game as it is in this tree, with its own saved flights, the whole crew aboard, and three buttons. A tap on the plane lights a match there, or lets a small firecracker go off. Night brings the moon up, or the sun back. Usage: python3 -I build.py ID, and then python3 -I firelab/build.py ID
import os, sys
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
page = open(os.path.join(root, 'build', 'fold-build-fly_' + sys.argv[1] + '.html'), encoding='utf-8', newline='').read()
BOOT = '<script>\nFBF.main.boot()'
TRY = """<script>
{ const make = FBF.fire.make; FBF.fire.make = function (St) { const Fi = make(St); Fi.lab = window.fireLab || 'match'; window.fireNow = Fi; return Fi; };
  const bar = document.createElement('div'); bar.id = 'fireBar'; bar.style.cssText = 'position:fixed;right:8px;bottom:calc(76px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:8px;z-index:9';
  for (const [k, name] of [['match', 'Match'], ['cracker', 'Firecracker']]) { const b = document.createElement('button'); b.textContent = name; b.dataset.k = k; b.onclick = function () { window.fireLab = k; if (window.fireNow) window.fireNow.lab = k; for (const q of bar.children) if (q.dataset.k) q.setAttribute('aria-pressed', q.dataset.k === k ? 'true' : 'false'); }; b.setAttribute('aria-pressed', k === 'match' ? 'true' : 'false'); bar.appendChild(b); }
  { const b = document.createElement('button'), S = FBF.render.SKY, T = S.day + S.night, say = function () { b.textContent = ((sky.t % T) + T) % T >= S.day ? 'Day' : 'Night'; }, sky = FBF.main.internals.sky; b.id = 'fireNight'; b.onclick = function () { const q = ((sky.t % T) + T) % T; sky.t += (q >= S.day ? T + S.day * S.start : S.day + 0.3 * S.night) - q; say(); }; say(); setInterval(say, 1000); bar.appendChild(b); }
  { const home = FBF.board.home, make9 = FBF.board.make, all = function (B) { FBF.board.put(B, 15, false); }; FBF.board.make = function (St) { const B = make9(St); all(B); return B; }; FBF.board.home = function (B) { home(B); all(B); }; } // everyone is aboard from the start here
  const st = document.createElement('style'); st.textContent = '#fireBar button{font:600 15px/1 system-ui,sans-serif;padding:12px 16px;border:2px solid #1a1716;border-radius:22px;background:#f7f3ea;color:#1a1716}#fireBar button[aria-pressed=true]{background:#1a1716;color:#f7f3ea}'; document.head.appendChild(st); document.body.appendChild(bar); }
</script>
"""
if page.count(BOOT) != 1 or page.count("'fbf2.") < 2:
    raise SystemExit('the page changed: look at BOOT and at the name of its saves')
page = page.replace("'fbf2.", "'fbf2.fire2.").replace(BOOT, TRY + BOOT)
with open(os.path.join(root, 'firelab', 'index.html'), 'w', encoding='utf-8', newline='') as f:
    f.write(page)
print('wrote firelab/index.html: ' + str(len(page.encode('utf-8'))) + ' bytes')
