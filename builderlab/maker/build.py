# The builder's page: shell.html with the game's own modules for the plane, its weights, its air and its trim (they run in the page's helpers) and this folder's files, as index.html.
# The game's files go in with the changes of builderlab/fly/patch.py, so the page measures the plane that the flying page flies. Usage, from the repository's folder: python3 -I builderlab/maker/build.py
import hashlib, os
HERE = os.path.dirname(os.path.abspath(__file__)); LAB = os.path.dirname(HERE); ROOT = os.path.dirname(LAB)
def read(*p):
    with open(os.path.join(*p), encoding='utf-8') as f:
        return f.read()
names = {'ROOT': ROOT}; exec(compile(read(LAB, 'fly', 'patch.py'), 'patch.py', 'exec'), names)
GAME = ['shared/consts.js', 'shared/layout.js', 'shared/phys.js', 'shared/vec.js', 'proc/grow.js', 'proc/frame.js', 'proc/lattice.js', 'proc/air.js', 'proc/energy.js', 'proc/grown.js', 'proc/motor.js', 'proc/trim.js', 'proc/loot.js']  # in the page's order
def game(name):
    text = read(ROOT, name)
    for file, old, new in names['PATCH']:
        if file == name:
            if text.count(old) != 1:
                raise SystemExit(name + ' must hold this one time, and it holds it ' + str(text.count(old)) + ' times: ' + old[:120])
            text = text.replace(old, new)
    return text
core = '\n'.join([game(n) for n in GAME] + [read(HERE, n) for n in ('plane.js', 'layout.js', 'strength.js', 'measure.js', 'worker.js')])
page = '\n'.join(read(HERE, n) for n in ('plane.js', 'layout.js', 'lessons.js', 'draw.js', 'page.js'))
for part in (core, page):
    if '</script' in part.lower():
        raise SystemExit('a script ends too early')
out = read(HERE, 'shell.html').replace('{{CORE}}', core, 1).replace('{{PAGE}}', page, 1).encode('utf-8')
with open(os.path.join(HERE, 'index.html'), 'wb') as f:
    f.write(out)
print('wrote builderlab/maker/index.html: ' + str(len(out)) + ' bytes, sha256 ' + hashlib.sha256(out).hexdigest()[:16])
