# FOLD -> BUILD -> FLY, the new code from build 95: the build script. It puts every module into shell.html, in ORDER, and writes one HTML file.
# Usage, from the tree's folder: python3 -I build.py bNNN   (writes build/fold-build-fly_bNNN.html, then runs the parse check)
# Written again at build 156 from the build 155 page: `python3 -I build.py b155` on build 155's sources gives build 155's page, byte for byte.
import sys, os, json, hashlib, subprocess

ORDER = [  # the modules, in the order in which the page runs them; a .wgsl file goes in as a string, under its key in FBF.wgsl
    ('shared/build.js', ''), ('shared/consts.js', ''), ('shared/layout.js', ''), ('shared/phys.js', ''), ('shared/vec.js', ''), ('render/tone.js', ''),
    ('particle/frame.wgsl', 'frame'), ('particle/before.wgsl', 'before'), ('render/draw.wgsl', 'draw'), ('render/brush.wgsl', 'brush'), ('render/land.wgsl', 'land'), ('render/rocks.wgsl', 'rocks'), ('render/yard.wgsl', 'yard'), ('forestlab/paint.wgsl', 'paint'), ('render/small.wgsl', 'small'), ('render/slide.wgsl', 'slide'), ('render/flex.wgsl', 'flex'), ('render/glow.wgsl', 'glow'), ('render/burst.wgsl', 'burst'),
    ('proc/grow.js', ''), ('proc/frame.js', ''), ('proc/lattice.js', ''), ('proc/air.js', ''), ('proc/mount.js', ''), ('proc/valley.js', ''), ('proc/road.js', ''), ('proc/ground.js', ''), ('proc/farm.js', ''), ('proc/stops.js', ''), ('proc/quests.js', ''), ('render/waypoint.js', ''), ('proc/world.js', ''), ('proc/pickups.js', ''), ('proc/loot.js', ''), ('proc/energy.js', ''), ('proc/blocks.js', ''),
    ('particle/engine.js', ''), ('particle/before.js', ''), ('proc/proof.js', ''), ('render/bird.js', ''), ('render/render.js', ''), ('render/steps.js', ''), ('render/brush.js', ''), ('render/rocks.js', ''), ('render/yard.js', ''), ('render/stops.js', ''), ('render/works.js', ''), ('render/land.js', ''), ('proc/gpu.js', ''), ('proc/rng.js', ''), ('proc/clock.js', ''), ('proc/inputs.js', ''), ('proc/ring.js', ''), ('proc/slowmo.js', ''), ('proc/opts.js', ''),
    ('proc/motor.js', ''), ('proc/sling.js', ''), ('proc/keeper.js', ''), ('proc/grown.js', ''), ('proc/webs.js', ''), ('proc/spider.js', ''), ('proc/float.js', ''), ('proc/crane.js', ''), ('proc/snag.js', ''), ('proc/trim.js', ''), ('proc/leave.js', ''), ('proc/stands.js', ''), ('proc/ends.js', ''), ('proc/split.js', ''), ('proc/slide.js', ''), ('proc/streak.js', ''), ('proc/shots.js', ''), ('proc/gunlook.js', ''), ('proc/gunner.js', ''), ('proc/fire.js', ''), ('proc/rocket.js', ''), ('proc/camp.js', ''), ('proc/crewlook.js', ''), ('proc/ants.js', ''), ('proc/suds.js', ''), ('proc/lamp.js', ''), ('proc/stirling.js', ''), ('proc/owl.js', ''), ('proc/tape.js', ''), ('proc/hook.js', ''), ('proc/glue.js', ''), ('proc/towplay.js', ''), ('proc/tow.js', ''), ('proc/towlook.js', ''), ('proc/towhand.js', ''), ('proc/pins.js', ''), ('proc/popper.js', ''), ('proc/sparkler.js', ''), ('proc/bottlecap.js', ''), ('proc/soap.js', ''), ('proc/ownguns.js', ''), ('proc/thimble.js', ''), ('proc/crossbow.js', ''), ('proc/mortar.js', ''), ('proc/clickypen.js', ''), ('proc/kite.js', ''), ('proc/sister.js', ''), ('proc/jump.js', ''), ('proc/kitchen.js', ''), ('proc/board.js', ''), ('proc/crew.js', ''), ('proc/rig.js', ''), ('proc/nav.js', ''), ('proc/pip.js', ''), ('proc/touch.js', ''), ('proc/grip.js', ''), ('proc/shove.js', ''),
    ('proc/snapshot.js', ''), ('proc/place.js', ''), ('proc/pacer.js', ''), ('proc/device.js', ''), ('proc/perf.js', ''), ('proc/sound.js', ''), ('proc/wild.js', ''), ('proc/arms.js', ''), ('proc/speaker.js', ''), ('proc/hear.js', ''), ('proc/music.js', ''), ('proc/waves.js', ''), ('proc/swarm.js', ''), ('proc/birds.js', ''), ('proc/birdview.js', ''), ('proc/cards.js', ''), ('proc/fish.js', ''), ('proc/shop.js', ''), ('proc/weigh.js', ''), ('proc/cardview.js', ''), ('proc/cardhand.js', ''), ('proc/cardgame.js', ''),
    ('test/cpu_step.js', ''), ('test/cpu_air.js', ''), ('test/accept.js', ''), ('test/facts.js', ''), ('test/arena.js', ''), ('test/combat.js', ''), ('test/weapons.js', ''),
    ('forestlab/tree.js', ''), ('forestlab/woods.js', ''), ('forestlab/store.js', ''), ('forestlab/paint.js', ''), ('forestlab/limbs.js', ''), ('render/grove.js', ''), ('render/bubble.js', ''), ('render/faces.js', ''), ('render/hand.js', ''), ('render/gilt.js', ''), ('render/match.js', ''), ('render/globe.js', ''), ('render/coil.js', ''), ('render/beads.js', ''), ('render/dials.js', ''), ('render/lives.js', ''), ('render/tags.js', ''), ('render/chest.js', ''), ('render/page.js', ''), ('render/shop.js', ''), ('render/fishview.js', ''), ('render/small.js', ''), ('render/slide.js', ''), ('render/flex.js', ''), ('render/glow.js', ''), ('render/burst.js', ''), ('render/hook.js', ''),  # build 256: the trees and the brush. render/hook.js puts them between the game and its first drawing, so it comes after all that it wraps
    ('proc/talk.js', ''), ('proc/says.js', ''), ('proc/signs.js', ''), ('proc/log.js', ''),  # the crew's talk
    ('proc/dumpster.js', ''), ('proc/first.js', ''),  # the first flight's guidance, and the dumpster
    ('proc/warps.js', ''),  # the warps in the options
    ('dartlab/play.js', ''), ('dartlab/tale.js', ''), ('proc/slider.js', ''), ('proc/story.js', ''), ('proc/mailbox.js', ''),  # the story scenes with their narrator (both openings' own, from the dart's page), the slider puzzle, and the first scene
    ('proc/main.js', ''),
]
FIRST = [  # the splash over an opening's start, with what it needs. They stand at the top of the page, so the splash is there while the rest still loads
    ('proc/store.js', ''), ('proc/paper.js', ''), ('render/quill.js', ''), ('render/marks.js', ''), ('dartlab/title.js', ''), ('proc/splash.js', ''),
]
MARK, TOP = '<!--SCRIPTS-->\n', '<!--FIRST-->\n'  # the places of the modules in shell.html


def read(root, name):
    with open(os.path.join(root, name), encoding='utf-8', newline='') as f:
        return f.read()


def scripts(root, order):
    out = []
    for name, key in order:
        text = read(root, name)
        if key:
            text = 'FBF.wgsl.' + key + ' = ' + json.dumps(text) + ';'  # a shader's source as one string
        if '</script' in text:
            raise SystemExit(name + ' holds "</script": the page would end the module there')
        out.append('<script>\n// ---- file: ' + name + '\n' + text + '\n</script>\n')
    return ''.join(out)


def page(root):
    shell = read(root, 'shell.html')
    for mark, order in ((TOP, FIRST), (MARK, ORDER)):
        if shell.count(mark) != 1:
            raise SystemExit('shell.html must hold ' + mark.strip() + ' one time')
        shell = shell.replace(mark, scripts(root, order))
    return shell


def main():
    if len(sys.argv) < 2:
        raise SystemExit('usage: python3 -I build.py bNNN')
    bid = sys.argv[1]
    root = os.path.dirname(os.path.abspath(__file__))
    made = read(root, 'shared/build.js')
    if ("id: '" + bid + "'") not in made:
        raise SystemExit('shared/build.js does not name ' + bid + ': set FBF.BUILD first')
    html = page(root)
    os.makedirs(os.path.join(root, 'build'), exist_ok=True)
    path = os.path.join(root, 'build', 'fold-build-fly_' + bid + '.html')
    data = html.encode('utf-8')
    with open(path, 'wb') as f:
        f.write(data)
    print('wrote ' + os.path.relpath(path, root) + ': ' + format(len(html), ',') + ' characters, ' + str(len(data)) + ' bytes, sha256 ' + hashlib.sha256(data).hexdigest())
    if '--no-check' not in sys.argv:
        check = os.path.join(root, 'tools', 'parse_check.js')
        if os.path.exists(check):
            r = subprocess.run(['node', check, path, root])
            if r.returncode != 0:
                raise SystemExit('the parse check failed')


main()
