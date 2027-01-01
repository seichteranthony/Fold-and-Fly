# The dart page's build: it puts the game's own modules that the painted valley needs, build 94's fold engine and lattice (port/b94), and the dart's scripts into dartlab/shell.html and writes one HTML file, dartlab/index.html.
# It takes the game's modules as they are and changes nothing outside this folder. Usage, from the repository's folder: python3 -I dartlab/build.py
import hashlib, json, os
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE); LAB = '12'
FALL = 1 / 3.481  # the floor falls by the dart's glide ratio: build 94's dart goes 3.481 m for each meter that it sinks
ORDER = [('shared/build.js', ''), ('shared/consts.js', ''), ('shared/layout.js', ''), ('shared/phys.js', ''), ('shared/vec.js', ''),
         ('particle/frame.wgsl', 'frame'), ('render/draw.wgsl', 'draw'), ('render/brush.wgsl', 'brush'), ('render/land.wgsl', 'land'), ('render/rocks.wgsl', 'rocks'), ('render/yard.wgsl', 'yard'), ('forestlab/paint.wgsl', 'paint'), ('render/small.wgsl', 'small'), ('render/glow.wgsl', 'glow'), ('render/burst.wgsl', 'burst'),
         ('proc/cards.js', ''), ('proc/weigh.js', ''), ('proc/grow.js', ''), ('proc/frame.js', ''), ('proc/lattice.js', ''), ('proc/air.js', ''), ('proc/mount.js', ''), ('proc/valley.js', 'fall'), ('proc/road.js', 'down'), ('proc/ground.js', ''), ('proc/farm.js', ''), ('proc/stops.js', ''), ('proc/quests.js', ''), ('render/waypoint.js', ''), ('proc/world.js', ''), ('proc/pickups.js', ''), ('proc/loot.js', ''), ('proc/energy.js', ''), ('proc/blocks.js', ''),
         ('particle/engine.js', ''), ('proc/clock.js', ''), ('proc/slowmo.js', ''), ('proc/stands.js', ''), ('proc/grown.js', ''), ('render/bird.js', ''), ('render/render.js', ''), ('render/steps.js', ''), ('render/brush.js', ''), ('render/rocks.js', ''), ('render/yard.js', ''), ('render/stops.js', ''), ('render/works.js', ''), ('render/land.js', ''), ('proc/gpu.js', ''), ('proc/ring.js', ''), ('proc/crewlook.js', ''), ('proc/gunlook.js', ''), ('proc/motor.js', ''), ('proc/split.js', ''), ('proc/inputs.js', ''), ('proc/sling.js', ''), ('proc/keeper.js', ''), ('proc/webs.js', ''), ('proc/spider.js', ''), ('proc/float.js', ''), ('proc/rig.js', ''), ('proc/nav.js', ''),
         ('forestlab/tree.js', ''), ('forestlab/woods.js', ''), ('forestlab/store.js', ''), ('forestlab/paint.js', ''), ('forestlab/limbs.js', ''), ('render/glow.js', ''), ('render/burst.js', ''), ('brushlab/tape.js', ''),
         ('port/b94/engine.js', 'old'), ('dartlab/sheet.js', ''), ('dartlab/air.js', ''), ('dartlab/crew.js', ''), ('dartlab/pilot.js', ''), ('dartlab/dart.js', ''), ('dartlab/draw.js', ''), ('dartlab/ink.js', ''), ('dartlab/stock.js', ''), ('dartlab/noise.js', ''), ('dartlab/hoot.js', ''), ('dartlab/perch.js', ''), ('dartlab/grass.js', ''), ('dartlab/mend.js', ''), ('dartlab/walk.js', ''), ('render/quill.js', ''), ('render/bubble.js', ''), ('dartlab/speech.js', ''), ('dartlab/play.js', ''), ('dartlab/tale.js', ''), ('dartlab/title.js', ''), ('dartlab/things.js', ''), ('dartlab/house.js', ''), ('dartlab/pack.js', ''), ('dartlab/lesson.js', ''), ('dartlab/scene.js', ''), ('dartlab/page.js', '')]


def read(name):
    with open(os.path.join(ROOT, name), encoding='utf-8', newline='') as f:
        return f.read()


def swap(text, old, new):
    if text.count(old) != 1:
        raise SystemExit('the valley no longer holds one time: ' + old)
    return text.replace(old, new)


out = ["<script>globalThis.FBF = { wgsl: {}, DARTLAB: '" + LAB + "' };</script>\n"]
for name, key in ORDER:
    text = read(name)
    if key == 'fall':  # this page's floor falls faster than the game's
        text = swap(text, 'C.z0[j] = -0.0015 * s;', 'C.z0[j] = -%.6f * s;' % FALL)
    elif key == 'down':  # and the road goes down with it
        text = swap(text, 'Z[k] = -0.0015 * Math.max(0, s)', 'Z[k] = -%.6f * Math.max(0, s)' % FALL)
    elif key == 'old':  # build 94's fold engine and flight model, in their own scope
        text = 'FBF.old = (function () {\n' + text + '\n' + read('port/b94/flight.js') + '\nreturn { fold: FBF, fly: FLY };\n})();'
    elif key:
        text = 'FBF.wgsl.' + key + ' = ' + json.dumps(text) + ';'
    if '</script' in text:
        raise SystemExit(name + ' holds "</script"')
    out.append('<script>\n// ---- file: ' + name + '\n' + text + '\n</script>\n')
picks = '\n'.join(l.replace('rgb(var(--ink))', 'var(--ink)').replace('var(--halo)', '0 0 3px var(--paper), 0 0 5px var(--paper)').replace(':root.dark', ':root[data-dark]') for l in read('shell.html').split('\n') if l.startswith(('.pick', ':root.dark .pick.pa')))  # the game's own marks for its pickups
html = read('dartlab/shell.html').replace('/*PICKS*/', picks).replace('<!--SCRIPTS-->\n', ''.join(out)).encode('utf-8')
with open(os.path.join(HERE, 'index.html'), 'wb') as f:
    f.write(html)
print('wrote dartlab/index.html: ' + str(len(html)) + ' bytes, sha256 ' + hashlib.sha256(html).hexdigest()[:16])
