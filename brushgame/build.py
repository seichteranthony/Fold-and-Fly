# The test page of the whole game in brush: it puts the game's own modules (build.py's ORDER) with the brush (brushlab/), the trees (forestlab/, through brushgame/grove.js) and the hook (brushgame/hook.js) into the game's shell.html, and writes one HTML file, brushgame/index.html.
# It changes nothing outside this folder. Usage, from the repository's folder: python3 -I brushgame/build.py
import hashlib, os
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
with open(os.path.join(ROOT, 'build.py'), encoding='utf-8') as f:
    game = {}; exec(compile(f.read().split('\ndef main():')[0], 'build.py', 'exec'), game)  # the main build's own list and its way to make a page
read = game['read']
def renamed(root, name):  # the forest's store of trees and the game's store of saved flights have one name, FBF.store. On this page the trees' own is FBF.trees
    text = read(root, name)
    if name == 'render/render.js':  # the small viewport's own pictures of the birds: render.js makes them, and only its own drawing could ask for them
        if text.count(' birdPaint: birdPaint,') != 1:
            raise SystemExit('render.js no longer hands out birdPaint')
        text = text.replace(' birdPaint: birdPaint,', ' birdPaint: birdPaint, birdPics: birdPics,')
    return text.replace('FBF.store', 'FBF.trees').replace('F.store', 'F.trees') if name.startswith('forestlab/') else text
game['read'] = renamed
ORDER, AFTER = [], {'render/draw.wgsl': [('brushlab/brush.wgsl', 'brush'), ('brushlab/land.wgsl', 'land'), ('brushlab/rocks.wgsl', 'rocks'), ('forestlab/paint.wgsl', 'paint'), ('brushgame/small.wgsl', 'small')], 'render/render.js': [('brushlab/steps.js', ''), ('brushlab/brush.js', ''), ('brushlab/rocks.js', ''), ('brushlab/land.js', '')], 'test/accept.js': [('forestlab/sample.js', ''), ('forestlab/tree.js', ''), ('forestlab/woods.js', ''), ('forestlab/store.js', ''), ('forestlab/paint.js', ''), ('forestlab/limbs.js', ''), ('forestlab/bend.js', ''), ('forestlab/fly.js', ''), ('brushgame/grove.js', ''), ('brushgame/dials.js', ''), ('brushgame/small.js', ''), ('brushgame/hook.js', '')]}
for e in game['ORDER']:
    ORDER.append(e); ORDER += AFTER.pop(e[0], [])
if AFTER:
    raise SystemExit('build.py no longer has ' + ', '.join(AFTER))
html = game['page'](ROOT, ORDER)
OPT = '<div class="seg"><button id="skel">Skeleton</button></div>\n'  # the Graphics tab's first row (shell.html)
ADD = '        <h3>Brush strokes</h3>\n        <div class="seg"><button id="brushStill" aria-pressed="true">Still strokes</button><button id="brushLie" aria-pressed="false">On the ground</button></div>\n        <div class="seg"><button id="brushCopy">Copy numbers</button></div>\n'
for old, new in [(OPT, OPT + ADD), ('<title>', '<title>In brush: ')]:
    if html.count(old) != 1:
        raise SystemExit('shell.html must hold ' + old.strip() + ' one time')
    html = html.replace(old, new)
data = html.encode('utf-8')
with open(os.path.join(HERE, 'index.html'), 'wb') as f:
    f.write(data)
print('wrote brushgame/index.html: ' + str(len(data)) + ' bytes, sha256 ' + hashlib.sha256(data).hexdigest()[:16])
