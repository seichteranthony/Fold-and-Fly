# The forest lab's build: it puts the game's own modules that the picture and the live plane need, the brush lab's painter and its tape (brushlab/data/tape.bin) and the forest's scripts into forestlab/shell.html and writes one HTML file, forestlab/index.html.
# It takes the game's modules as they are and changes nothing outside this folder. Usage, from the repository's folder: python3 -I forestlab/build.py
import base64, hashlib, json, os
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE); LAB = '21'
ORDER = [('shared/build.js', ''), ('shared/consts.js', ''), ('shared/layout.js', ''), ('shared/phys.js', ''), ('shared/vec.js', ''), ('proc/cards.js', ''), ('proc/weigh.js', ''), ('render/draw.wgsl', 'draw'), ('render/brush.wgsl', 'brush'), ('render/land.wgsl', 'land'), ('render/rocks.wgsl', 'rocks'), ('forestlab/paint.wgsl', 'paint'), ('particle/frame.wgsl', 'frame'), ('proc/grow.js', ''), ('proc/frame.js', ''), ('proc/lattice.js', ''), ('proc/air.js', ''), ('proc/mount.js', ''), ('proc/valley.js', ''), ('proc/road.js', ''), ('proc/ground.js', ''), ('proc/farm.js', ''), ('proc/world.js', ''), ('proc/pickups.js', ''), ('proc/energy.js', ''), ('proc/blocks.js', ''), ('proc/clock.js', ''), ('proc/inputs.js', ''), ('proc/ring.js', ''), ('proc/pacer.js', ''), ('proc/slowmo.js', ''), ('proc/motor.js', ''), ('proc/sling.js', ''), ('proc/keeper.js', ''), ('proc/stands.js', ''), ('proc/grown.js', ''), ('proc/trim.js', ''), ('proc/touch.js', ''), ('proc/grip.js', ''), ('particle/engine.js', ''), ('render/bird.js', ''), ('render/render.js', ''), ('proc/gpu.js', ''), ('proc/rig.js', ''), ('proc/nav.js', ''),
         ('brushlab/tape.js', ''), ('render/steps.js', ''), ('render/brush.js', ''), ('render/rocks.js', ''), ('render/land.js', ''), ('brushlab/view.js', ''), ('forestlab/woods.js', ''), ('forestlab/tree.js', ''), ('forestlab/store.js', ''), ('forestlab/paint.js', ''), ('forestlab/limbs.js', ''), ('forestlab/sample.js', ''), ('forestlab/fly.js', ''), ('forestlab/lab.js', ''), ('forestlab/page.js', '')]
out = ["<script>globalThis.FBF = { wgsl: {}, FORESTLAB: '" + LAB + "' };</script>\n"]
for name, key in ORDER:
    with open(os.path.join(ROOT, name), encoding='utf-8', newline='') as f:
        text = f.read()
    if key:
        text = 'FBF.wgsl.' + key + ' = ' + json.dumps(text) + ';'
    if '</script' in text:
        raise SystemExit(name + ' holds "</script"')
    out.append('<script>\n// ---- file: ' + name + '\n' + text + '\n</script>\n')
with open(os.path.join(ROOT, 'brushlab', 'data', 'tape.bin'), 'rb') as f:
    data = base64.b64encode(f.read()).decode('ascii')
with open(os.path.join(HERE, 'shell.html'), encoding='utf-8') as f:
    shell = f.read()
with open(os.path.join(ROOT, 'shell.html'), encoding='utf-8') as f:  # the look of the sign of a finger on the plane (proc/grip.js) is the game's own
    shell = shell.replace('/*GRIP*/\n', ''.join(l for l in f if l.startswith(('#grip', '@keyframes gripfull'))))
html = shell.replace('<!--SCRIPTS-->\n', '<script id="tape" type="text/plain">' + data + '</script>\n' + ''.join(out)).encode('utf-8')
with open(os.path.join(HERE, 'index.html'), 'wb') as f:
    f.write(html)
print('wrote forestlab/index.html: ' + str(len(html)) + ' bytes, sha256 ' + hashlib.sha256(html).hexdigest()[:16])
