# The flying copy of the game with both moves, builderlab/moves/game/index.html. It takes the game's own modules (build.py's ORDER) as they are, puts moves.js before them, makes the changes of PATCH
# in them, and writes one page. It changes nothing outside this folder. Each change must fit its file exactly once, so a newer game that moved the place stops this build.
# Usage, from the repository's folder: python3 -I builderlab/moves/game/build.py             (writes the page)
#                                      python3 -I builderlab/moves/game/build.py --tree DIR  (writes the changed game into the new folder DIR, for the unit tests and the tools)
import hashlib, os, shutil, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
with open(os.path.join(HERE, 'patch.py'), encoding='utf-8') as f:
    names = {}; exec(compile(f.read(), 'patch.py', 'exec'), names)
PATCH = names['PATCH']
with open(os.path.join(ROOT, 'build.py'), encoding='utf-8') as f:
    game = {}; exec(compile(f.read().split('\ndef main():')[0], 'build.py', 'exec'), game)  # the main build's own list and its way to make a page
plain = game['read']; NEW = 'proc/moves.js'; BEFORE = 'proc/grow.js'  # moves.js goes in ahead of the plane maker

def changed(root, name):
    if name == NEW:
        return plain(HERE, 'moves.js')
    text = plain(root, name)
    for file, old, new in PATCH:
        if file == name:
            if text.count(old) != 1:
                raise SystemExit(name + ' must hold this 1 time, and it holds it ' + str(text.count(old)) + ' times: ' + old[:120])
            text = text.replace(old, new)
    return text

if len(sys.argv) == 3 and sys.argv[1] == '--tree':
    to = sys.argv[2]
    if os.path.exists(to):
        raise SystemExit(to + ' is there already')
    os.makedirs(to)
    for d in ('shared', 'proc', 'particle', 'render', 'test', 'tools', 'music', 'forestlab'):
        shutil.copytree(os.path.join(ROOT, d), os.path.join(to, d))
    for name in sorted({p[0] for p in PATCH} | {NEW}):
        with open(os.path.join(to, name), 'w', encoding='utf-8', newline='') as f:
            f.write(changed(ROOT, name))
    p = os.path.join(to, 'tools', 'lab_load.js')
    with open(p, encoding='utf-8') as f:
        t = f.read()
    with open(p, 'w', encoding='utf-8', newline='') as f:
        f.write(t.replace("'proc/grow.js'", "'proc/moves.js', 'proc/grow.js'", 1))
    print('wrote the changed game into ' + to)
else:
    game['read'] = changed
    order = [e for e in game['ORDER']]; at = [e[0] for e in order].index(BEFORE); order.insert(at, (NEW, ''))
    unused = {p[0] for p in PATCH} - {e[0] for e in order} - {'shell.html', 'test/unit.js'}
    if unused:
        raise SystemExit('the page does not take ' + ', '.join(sorted(unused)))
    data = game['page'](ROOT, order).encode('utf-8')
    with open(os.path.join(HERE, 'index.html'), 'wb') as f:
        f.write(data)
    print('wrote builderlab/moves/game/index.html: ' + str(len(data)) + ' bytes, sha256 ' + hashlib.sha256(data).hexdigest()[:16])
