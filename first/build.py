# The first flight's test page (spec 4.7): the whole game with the first flight's guidance on, as a player has it who never played. It is the game's own page and the dart's own page from the sources of today, with FIRSTFLIGHT set and with saves of their own, so a try here changes nothing in the player's game.
# It writes first/index.html and first/dart.html. Usage, from the repository's folder: python3 -I first/build.py
import hashlib, os, subprocess, sys, tempfile, shutil
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
with open(os.path.join(ROOT, 'shared/build.js'), encoding='utf-8') as f: N = f.read().split("'b")[1].split("'")[0]
def run(*a): subprocess.run([sys.executable, '-I'] + list(a), cwd=ROOT, check=True, stdout=subprocess.DEVNULL)
def swap(t, pairs):
    for a, b in pairs:
        if a not in t: raise SystemExit('no longer there: ' + a)
        t = t.replace(a, b)
    return t
def put(name, t):
    b = t.encode('utf-8')
    with open(os.path.join(HERE, name), 'wb') as f: f.write(b)
    print('wrote first/' + name + ': ' + str(len(b)) + ' bytes, sha256 ' + hashlib.sha256(b).hexdigest()[:16])
had = os.path.exists(os.path.join(ROOT, 'build')); run('build.py', 'b' + N, '--no-check')
with open(os.path.join(ROOT, 'build/fold-build-fly_b' + N + '.html'), encoding='utf-8', newline='') as f: game = f.read()
if not had: shutil.rmtree(os.path.join(ROOT, 'build'))
with open(os.path.join(ROOT, 'dartlab/index.html'), 'rb') as f: old = f.read()
try:  # the dart's page as it would be now. The one that the live game opens stays as it is
    run('dartlab/build.py')
    with open(os.path.join(ROOT, 'dartlab/index.html'), encoding='utf-8', newline='') as f: dart = f.read()
finally:
    with open(os.path.join(ROOT, 'dartlab/index.html'), 'wb') as f: f.write(old)
# ?again: all of this page's saves go, so it begins with Charlotte's house. ?plane: they go, and a plane of its own stands on the road, as if a dart had brought its parts
HEAD = '''<script>globalThis.FIRSTFLIGHT = 1; (() => { const q = new URLSearchParams(location.search), again = q.has('again'), plane = q.has('plane'); if (!again && !plane) return; try { for (const s of [localStorage, sessionStorage]) for (const k of Object.keys(s)) if (k.startsWith('first.')) s.removeItem(k); } catch (e) { /* no saves here */ } history.replaceState(null, '', location.pathname); globalThis.FIRSTPLANE = plane; })();</script>
'''
i = game.index('<script>')
game = game[:i] + HEAD + game[i:]
put('index.html', swap(game, [("'fbf2.", "'first."), ("'acorn.house'", "'first.house'"), ("'dartlab/index.html'", "'dart.html'")]))
put('dart.html', swap(dart, [("'acorn.house'", "'first.house'")]))
