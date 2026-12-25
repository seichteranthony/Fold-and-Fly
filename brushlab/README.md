# The brush lab

One page that draws a recording of the game in the final look, so the brush and its GPU cost are settled before they go into the main build. The game's own files are not changed by it.

Live: `brushlab/` on the game's site. Tony, 2026-12-25: "Let's actually just bake a frame/recording from the game and start drawing it for now. [...] We will donit Inna subfolder and then apply to the main build later."

## What is in it

| File | What it does |
|---|---|
| `record.js` | Runs the game's own CPU step with the air over the game's own valley, and keeps what the renderer reads: each joint's place and turn, each stick's and square's marks, the loose paper |
| `pack.js` | Packs the raw takes into `data/tape.bin` |
| `tape.js` | Stands in for the particle engine: it fills the engine's buffers (`pos`, `old`, `trn`, `mrk`, `pap` and the fixed tables) for any moment of a take |
| `brush.wgsl`, `brush.js` | **The brush.** These two go to `render/` later |
| `land.wgsl`, `land.js` | **The painted land and its sky**, for a view from high up. These two go to `render/` later too |
| `view.js`, `lab.js`, `page.js`, `shell.html` | The camera, the run with its GPU timing, the buttons, the page |
| `build.py` | Writes `index.html` |

## How the brush works

`brush.js` groups the plane once per shape: which squares make one surface, where its outline runs, which sticks lie in one line. Then three kernels run before each picture: `loadC` reads each stick's bends (its load as a share of what breaks it, by the step's own limits, and its shake), `paperB` each square's corners, and `strokeC` writes the strokes. One draw call paints them. The points come from `render/draw.wgsl`'s own `stickEnds` and `paperOf`, so the brush and the plain drawing stand on the same places.

- An outline runs where a surface ends, where a square is gone, and where the surface turns away from the eye.
- A rib under paper shows only by its load: nothing in calm flight, then black, then red.
- A stick in the open is brown with a colored head, then orange, then red.
- The shake parts a line into shorter strokes at fixed places, so no cut slides along it.
- Each stroke has its own place in the buffer, so their order never changes and nothing flickers.

## The high flight

Tony, 2026-12-25: "give us a high up flight render over the valley like this", with an ink wash picture (a river between dark cliffs, mist, a red sun). Then, on the first version, with a blue sketch over it: "As you go higher more color fades in. The screenshot should be a habdfull of fades and colors blotched between the lines I've shown in blue. They are very rough sketch lines highlighting the major lines of the world. The fill of those is more traditional watercolor wash look." and "Make it look like a brush drawn landscape in few strokes."

The plane is the recorded flight, played over and over (its end blends into its start) and carried down the game's own valley from station 5120 m to 6900 m. It starts about 27 m over the river and climbs for 300 m of the way to a little over the rim.

- `land.js` lays the valley as rows across its axis, straight from `proc/valley.js`'s slices: the floor, each wall at 49 heights, and the desert behind the rim. A row stands each 4 m, 2.1 km ahead, in a ring on the GPU. Near rows draw each 4 m, far ones each 8 and 16 m. At 8 m/s two new rows a second join, so the endless valley costs the CPU next to nothing.
- **The major lines** (`vsLn`) are twelve ribbons: on each side the inner gorge's rim, two cliffs' tops and the valley's rim, then the stream's banks and the road's sides. A line is as strong as its edge is sharp, so it goes where a cliff ends. Each is a row of long strokes that press down, run dry and lift off.
- **The outlines** (`vsHu`) stand where the land turns away from the eye: the land's far side draws once more in ink, pushed out by a stroke's width.
- **The washes** (`fsVl`) are thin layers of paint over white paper (`mixPaint`: each paint takes its part of the light). A dark one starts under each line and fades out below it. Between the lines lie one soft wash and one with a wet edge. Along a line the paper stays bare. Each wash's place comes from the station and the way along the ground, so the paint holds to the land, and its size follows the distance in steps that blend.
- **Color comes with the height** (`RISE` in `land.js`): grey ink up to 22 m over the floor, then the blue, the green and the ochre, and last the warm reds, all there at 92 m. The two heights are Claude's numbers.
- The mist is bare paper. It lies on the floor and thins upward, in banks.
- The far hills are painted on the sky. Nothing in the world stands there.
- The sun is the game's own disc, 3 degrees up. In this view it follows the look down the valley by 5 s, not the game's 15 s, so that it stays in the narrow picture.
- The view is the lab's: 21 degrees over the plane, 2.5 times the following cam's distance, looking 300 m down the valley.
- The first version's scrub, rock strokes and stipple on the land are gone from this view (commit 11c3f51 has them). The clouds keep a little of the stipple.

## Not in it yet

The painted land in the low flights (there the land is still bare paper with the outline of the shadow), the stipple near the ground, the shadow in it, the trees, the wheels, the crane and the webs, the one crease that travels over the plane.

## Into the main build

`FBF.brush.draw` calls `FBF.render.draw` with a stand-in for the command encoder to get the camera's numbers. In the game that becomes a hook in `render/render.js`: its `draw` writes the camera, then paints plain or in brush. The small viewport needs its own bind groups. `brush.shape` runs again when the plane's form changes. The stick's count of builds goes into `glueShare2`. `loadC` takes a stick's length from the high and the low parts of its joints' places (`pgap`): at 5 km the high part alone is off by up to 0.25 mm, which reads as a broken joint. The land's rows are for far off: near the plane the game keeps its own ground mesh, whose triangles the wheels touch, and `land.wgsl`'s paint has to go on it.

## To make it again

From the repository's folder, about two minutes on four cores:

```
OUT=/tmp/raw node brushlab/record.js fly 8 fly8 8 &
OUT=/tmp/raw V=9 DIVE=42 HIGH=1.2 node brushlab/record.js crash 8 crash8 3 &
OUT=/tmp/raw node brushlab/record.js fly 0 fly0 8 & wait
node brushlab/pack.js /tmp/raw fly8 crash8 fly0
python3 -I brushlab/build.py
```
