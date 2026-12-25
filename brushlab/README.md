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
| `view.js`, `lab.js`, `page.js`, `shell.html` | The camera, the run with its GPU timing, the buttons, the page |
| `build.py` | Writes `index.html` |

## How the brush works

`brush.js` groups the plane once per shape: which squares make one surface, where its outline runs, which sticks lie in one line. Then three kernels run before each picture: `loadC` reads each stick's bends (its load as a share of what breaks it, by the step's own limits, and its shake), `paperB` each square's corners, and `strokeC` writes the strokes. One draw call paints them. The points come from `render/draw.wgsl`'s own `stickEnds` and `paperOf`, so the brush and the plain drawing stand on the same places.

- An outline runs where a surface ends, where a square is gone, and where the surface turns away from the eye.
- A rib under paper shows only by its load: nothing in calm flight, then black, then red.
- A stick in the open is brown with a colored head, then orange, then red.
- The shake parts a line into shorter strokes at fixed places, so no cut slides along it.
- Each stroke has its own place in the buffer, so their order never changes and nothing flickers.

## Not in it yet

The stipple, the land's lines, the sky, the trees, the wheels, the crane and the webs, the one crease that travels over the plane. The land is bare paper with the outline of the shadow.

## Into the main build

`FBF.brush.draw` calls `FBF.render.draw` with a stand-in for the command encoder to get the camera's numbers. In the game that becomes a hook in `render/render.js`: its `draw` writes the camera, then paints plain or in brush. The small viewport needs its own bind groups. `brush.shape` runs again when the plane's form changes. The stick's count of builds goes into `glueShare2`.

## To make it again

From the repository's folder, about two minutes on four cores:

```
OUT=/tmp/raw node brushlab/record.js fly 8 fly8 8 &
OUT=/tmp/raw V=9 DIVE=42 HIGH=1.2 node brushlab/record.js crash 8 crash8 3 &
OUT=/tmp/raw node brushlab/record.js fly 0 fly0 8 & wait
node brushlab/pack.js /tmp/raw fly8 crash8 fly0
python3 -I brushlab/build.py
```
