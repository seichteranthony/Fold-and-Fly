# The story scenes' test page (story/README.md): the whole game with the first scene of the valley (the post box) and the new flight lines, with saves of its own, so a try here changes nothing in the player's game.
# It writes story/index.html. Usage, from the repository's folder: python3 -I story/build.py
# The game itself holds none of this: its modules (SCENES) are not in build.py's list until Tony says so.
import hashlib, os, subprocess, sys, shutil
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
SCENES = ['dartlab/play.js', 'dartlab/tale.js', 'proc/slider.js', 'proc/story.js', 'proc/mailbox.js', 'story/words.js']
with open(os.path.join(ROOT, 'shared/build.js'), encoding='utf-8') as f: N = f.read().split("'b")[1].split("'")[0]
def swap(t, pairs):
    for a, b in pairs:
        if a not in t: raise SystemExit('no longer there: ' + a)
        t = t.replace(a, b)
    return t
def read(name):
    with open(os.path.join(ROOT, name), encoding='utf-8', newline='') as f: return f.read()
had = os.path.exists(os.path.join(ROOT, 'build')); subprocess.run([sys.executable, '-I', 'build.py', 'b' + N, '--no-check'], cwd=ROOT, check=True, stdout=subprocess.DEVNULL)
game = read('build/fold-build-fly_b' + N + '.html')
if not had: shutil.rmtree(os.path.join(ROOT, 'build'))
# The page goes on with its saved flight, as the game does (the dart counts as flown: story.dart). ?again: all of this page's saves go, so a new plane starts at the farm and the scene waits down the road again. ?here: they go, and the post box stands beside the plane. Both leave the address then, so a page that the phone opens again by itself goes on too. The first flight counts as flown, and a start needs no dart
HEAD = '''<script>(() => { const q = new URLSearchParams(location.search), here = q.has('here'); globalThis.FIRSTPLANE = true; globalThis.STORYNEAR = here; try { if (here || q.has('again')) for (const s of [localStorage, sessionStorage]) for (const k of Object.keys(s)) if (k.startsWith('story.')) s.removeItem(k); localStorage.setItem('story.first', 'done'); localStorage.setItem('story.dart', '1'); } catch (e) { /* no saves here */ } if (here || q.has('again')) history.replaceState(null, '', location.pathname); })();</script>
'''
i = game.index('<script>'); game = game[:i] + HEAD + game[i:]
MARK = '<script>\n// ---- file: proc/main.js'
if game.count(MARK) != 1: raise SystemExit('no place for the scenes')
game = game.replace(MARK, ''.join('<script>\n// ---- file: ' + n + '\n' + read(n) + '\n</script>\n' for n in SCENES) + MARK)
game = swap(game, [("'fbf2.", "'story."), ("'dartlab/index.html'", "'../dartlab/index.html'"), ("'assets/splash/'", "'../assets/splash/'"), ('<title>Acorn Airway</title>', '<title>Acorn Airway: the post box</title>')])
b = game.encode('utf-8')
with open(os.path.join(HERE, 'index.html'), 'wb') as f: f.write(b)
print('wrote story/index.html: ' + str(len(b)) + ' bytes, sha256 ' + hashlib.sha256(b).hexdigest()[:16])
