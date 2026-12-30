# The test page of shape A: the whole game with the plane's new shape, builderlab/fly/index.html. It takes the game's own modules (build.py's ORDER) as they are, makes the
# changes of PATCH in them, and writes one page. It changes nothing outside this folder. Each change must fit its file exactly once, so a newer game that moved the place stops this build.
# Usage, from the repository's folder: python3 -I builderlab/fly/build.py             (writes the page)
#                                      python3 -I builderlab/fly/build.py --tree DIR  (writes the changed game into the new folder DIR, for the unit tests and the tools)
import hashlib, os, shutil, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
with open(os.path.join(HERE, 'patch.py'), encoding='utf-8') as f:
    names = {'ROOT': ROOT}; exec(compile(f.read(), 'patch.py', 'exec'), names)
PATCH = names['PATCH']
with open(os.path.join(ROOT, 'build.py'), encoding='utf-8') as f:
    game = {}; exec(compile(f.read().split('\ndef main():')[0], 'build.py', 'exec'), game)  # the main build's own list and its way to make a page
plain = game['read']

PLANE = 'builderlab/maker/plane.js'  # the plane maker: it goes in at the end of the game's generator
LAYOUT = 'builderlab/maker/layout.js'  # the player's plane from the builder's page (builderlab/maker/): it goes in right after the generator, before the game makes its plane
at = [e[0] for e in game['ORDER']].index('proc/grow.js') + 1
game['ORDER'].insert(at, (LAYOUT, ''))
REFIT = 'builderlab/maker/refit.js'  # a change in flight that brings parts or takes them: its sets of parts come before the frame that asks for them
game['ORDER'].insert(at + 1, (REFIT, ''))
BEGIN = 'builderlab/maker/begin.js'  # the size with which a flight begins: right after the layout, whose storage it reads
game['ORDER'].insert(at + 1, (BEGIN, ''))
RESHAPE = 'builderlab/maker/reshape.js'  # the change of shape in flight: after the game's own modules that it reads, before the page's
game['ORDER'].insert([e[0] for e in game['ORDER']].index('proc/slide.js') + 1, (RESHAPE, ''))

def changed(root, name):
    text = plain(root, name)
    if name == LAYOUT:
        return text + 'FBF.layout.fly();\n'
    for file, old, new in PATCH:
        if file == name:
            if text.count(old) != 1:
                raise SystemExit(name + ' must hold this ' + str(1) + ' time, and it holds it ' + str(text.count(old)) + ' times: ' + old[:120])
            text = text.replace(old, new)
    return text + ('\n' + plain(root, PLANE) if name == 'proc/grow.js' else '')

if len(sys.argv) == 3 and sys.argv[1] == '--tree':
    to = sys.argv[2]
    if os.path.exists(to):
        raise SystemExit(to + ' is there already')
    os.makedirs(to)
    for d in ('shared', 'proc', 'particle', 'render', 'test', 'tools', 'music', 'forestlab', 'docs'):
        shutil.copytree(os.path.join(ROOT, d), os.path.join(to, d))
    for name in sorted({p[0] for p in PATCH}):
        with open(os.path.join(to, name), 'w', encoding='utf-8', newline='') as f:
            f.write(changed(ROOT, name))
    print('wrote the changed game into ' + to)
else:
    game['read'] = changed
    unused = {p[0] for p in PATCH} - {e[0] for e in game['ORDER']} - {'shell.html', 'test/unit.js', 'test/unit_place.js', 'test/unit_cover.js', 'test/unit_loot.js', 'test/unit_slide.js', 'test/unit_crew.js'}
    if unused:
        raise SystemExit('the page does not take ' + ', '.join(sorted(unused)))
    data = game['page'](ROOT, game['ORDER']).encode('utf-8')
    with open(os.path.join(HERE, 'index.html'), 'wb') as f:
        f.write(data)
    print('wrote builderlab/fly/index.html: ' + str(len(data)) + ' bytes, sha256 ' + hashlib.sha256(data).hexdigest()[:16])
