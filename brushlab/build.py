# The brush lab's build: it puts the game's own modules that the picture needs, the lab's scripts and its tape (data/tape.bin) into brushlab/shell.html and writes one HTML file, brushlab/index.html.
# It takes the game's modules as they are and changes nothing outside this folder. Usage, from the repository's folder: python3 -I brushlab/build.py
import base64, hashlib, json, os
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE); LAB = '17'
ORDER = [('shared/build.js', ''), ('shared/consts.js', ''), ('shared/layout.js', ''), ('shared/phys.js', ''), ('shared/vec.js', ''), ('proc/cards.js', ''), ('proc/weigh.js', ''), ('render/draw.wgsl', 'draw'), ('render/brush.wgsl', 'brush'), ('render/land.wgsl', 'land'), ('render/rocks.wgsl', 'rocks'), ('proc/grow.js', ''), ('proc/frame.js', ''), ('proc/lattice.js', ''), ('proc/air.js', ''), ('proc/mount.js', ''), ('proc/valley.js', ''), ('proc/road.js', ''), ('proc/ground.js', ''), ('proc/farm.js', ''), ('proc/world.js', ''), ('proc/crane.js', ''), ('particle/engine.js', ''), ('render/bird.js', ''), ('render/render.js', ''), ('proc/gpu.js', ''), ('proc/rig.js', ''), ('proc/nav.js', ''),
         ('brushlab/tape.js', ''), ('render/steps.js', ''), ('render/brush.js', ''), ('render/rocks.js', ''), ('render/land.js', ''), ('brushlab/view.js', ''), ('brushlab/lab.js', ''), ('brushlab/page.js', '')]
out = ["<script>globalThis.FBF = { wgsl: {}, BRUSHLAB: '" + LAB + "' };</script>\n"]
for name, key in ORDER:
    with open(os.path.join(ROOT, name), encoding='utf-8', newline='') as f:
        text = f.read()
    if key:
        text = 'FBF.wgsl.' + key + ' = ' + json.dumps(text) + ';'
    if '</script' in text:
        raise SystemExit(name + ' holds "</script"')
    out.append('<script>\n// ---- file: ' + name + '\n' + text + '\n</script>\n')
with open(os.path.join(HERE, 'data', 'tape.bin'), 'rb') as f:
    data = base64.b64encode(f.read()).decode('ascii')
with open(os.path.join(HERE, 'shell.html'), encoding='utf-8') as f:
    shell = f.read()
html = shell.replace('<!--SCRIPTS-->\n', '<script id="tape" type="text/plain">' + data + '</script>\n' + ''.join(out)).encode('utf-8')
with open(os.path.join(HERE, 'index.html'), 'wb') as f:
    f.write(html)
print('wrote brushlab/index.html: ' + str(len(html)) + ' bytes, sha256 ' + hashlib.sha256(html).hexdigest()[:16])
