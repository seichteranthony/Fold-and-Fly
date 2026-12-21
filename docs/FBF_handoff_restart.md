# FOLD → BUILD → FLY: handoff for the restart (after build 94)

Written 2026-12-02. This is the brief for a fresh context. It starts the new code.

## Start here

- Tony is the sole developer and creative director. You write the code, and he makes every design call.
- The decision (Tony, 2026-12-02): a fresh skeleton from `FBF_spec.md`, with the proven parts of build 94 added one at a time, each with its tests.
- Build 94 (`fold-build-fly_b94.html`) stays the playable game until the new code reaches it. The new code continues the build numbers from build 95.
- The target devices: Tony's Galaxy S20 Ultra (Chrome on Android 13) and desktop Chrome. No other device needs support.
- Your first job is M0, the skeleton. Then M1, the live structure. The spec's section 16 lists all the milestones.
- To start, Tony uploads `fbf_sources_restart.zip` and asks you to read this file.

## Read in this order

1. `FBF_spec.md`: the game spec. It is the premise. Where an older document disagrees, the spec wins.
2. `sky_rats_bird_enemies_combat.md`: Tony's design for the birds and the crew phase's combat.
3. `Airship_Perf_Spec_v1_0.md`: Tony's perf spec, with the changes in the spec's section 14.
4. This file: the plan for M0 and M1, the port map and the lessons.
5. `FBF_handoff_b94.md`, then b93 and b92, for the last state of the old code.
6. The older handoffs and `FBF_history_b70_b79.md` are the record. Read them only to trace a call.

## The files

- `src/engine.js`: the fold engine. Port it as it is. The `BUILD` id sits at its top.
- `src/flight.js`: build 94's simulation, 4,148 lines. The port map below says what to take and what to leave.
- `src/ui.html`: build 94's screen, drawing and touch code, 3,598 lines.
- `src/build.py`: puts `engine.js` and `flight.js` into `ui.html`. The new code needs its own build script, because it has more files and the worker's code goes in as a string.
- `src/run_tests.js`: the test runner. At build 94: fold suite 17/17, flight suite 44/44.
- `src/tools/`: probes and parked tests from build 94. `probe_grown.js` runs the plane checks on the five growth stages.
- `src/tools/proto/`: three prototypes from the build 94 session, for reference only (M1 notes).

## M0: the skeleton

Spec sections 14 and 16. The parts:

- **A layout for modules.** Tony prefers a design that supports modules and feature injection. A suggestion:
  - `phys/`: the physics thread's modules, such as the live structure, the air, the world, the critters and the birds. The worker's host and the rules of the run live there too.
  - `view/`: the main thread's modules: input, overlay, drawing, sound, the fold round and the design page.
  - `shared/`: the layouts of the state buffers and the messages, and the constants.
  - A build script that inlines all of them into one HTML file.
- **The worker.** Start it from a Blob URL, so the game stays one file. Do not use `SharedArrayBuffer`, because a file opened from disk lacks the cross-origin headers that it needs.
- **The state frames.** Move them as transferred `ArrayBuffer`s from a ring of buffers made at load. The main thread returns each buffer after it reads it, so nothing allocates.
- **No fallbacks.** The worker always hosts the physics, and WebGPU draws everything (spec 14.1 and 14.7).
- **First, test the two devices.** Before any drawing code, build a small test page. Tony opens it on his phone, the way he opens the game, and on desktop. It reports:
  - whether WebGPU gives an adapter and a device, and the device's limits
  - whether a worker starts from a Blob URL
  - the screen's refresh rate in Chrome
- **The renderer.** WebGPU for every draw. When the device is lost, the game creates a new one and makes its buffers and pipelines again.
- **The frame pacer.** The main thread measures the screen's refresh period and draws on every N-th refresh. It blends the two newest physics frames. The degradation ladder sets N.
- **The game clock.** The worker steps a fixed step of game time. Its target: game time equals real time × 0.6 × the slow-motion factor. When it lags, it never skips a step: game time slows, and the overlay shows the lag.
- **Determinism.** The random source lives in the physics state. The worker applies each input at a step boundary and records the step's number, so a recorded flight replays exactly.
- **The save.** The whole physics state lives in typed buffers. A save copies them, with the random state and the step count. A load resumes the flight exactly, paused until a touch.
- **The perf overlay and the bench.** As the perf spec's P0 says: the frame-time graph, the phase times, the worker's step time and lag, and the pools in use. `?bench=S1` to `S6`, with CSV output.
- **The tests in node.** Node loads the physics modules directly, with no worker.
- **The accept test.** A dummy structure of 3,000 joints streams at the physics rate, and the screen holds its pace. Nothing allocates, and a save restores a flight exactly.

## M1: the live structure

### Why the old model failed

- It moved the whole plane as one rigid body, and it bent the frame in 8 shapes of the whole frame. So it could not crumple at a hit.
- It broke the frame only along cut lines drawn before the flight.
- Every break needed a rebuild of the plane, a new trim and new shapes. On the big daddy, the shapes job alone took 643 ms of work.
- Its updates could not become local. A cell's own solved model cost as much as the whole frame on these planes. A local patch could not find the new loose shapes that a big break makes.

### What the build 94 session measured

- **A direct factor per cell:** not cheaper on these planes. Its fronts reached 762 to 1,710 unknowns, at 6 unknowns a joint. The code is `tools/proto/mf.js` and `tools/proto/nd.js`.
- **A rough live frame (XPBD with small steps):** the code is `tools/proto/live.js`.
  - The big daddy became 983 joints and about 10,500 links. The links were sticks, paper ties, and bend links between the far ends of each pair of sticks at a joint.
  - With 8 substeps of a 1/120 s step, a step took 8.3 ms in node on a desktop. With 16 substeps, it took 14.8 ms.
  - The wreck was wrong: too soft far from the hit, and no crumple at it.
  - The reason for the soft far field: each pass of the solver carries a correction about one link along. A 2 m frame of 48 mm sticks is about 40 links across.
- The three prototypes ran against a probe copy of build 94's `flight.js` that exported more internals. They do not run from this folder. Read them as notes.

### What M1 must decide by measurement

- **The solver's method.** The spec names one candidate: a solver on several levels, with the cell tree's cells as the coarse levels. Other candidates worth a test (these are notes, not calls):
  - Vertex Block Descent, or its augmented form for stiff joints (both published in 2024 to 2025)
  - a direct sparse solve of the linear part, with low-rank updates at each break
- **The step size and the passes per step**, within the budget: S1 at most 60% of one S20 Ultra core at 0.6 of real time. A desktop runs this kind of script several times faster than the phone, so measure on the phone early.
- **The tests:** the list in the spec's 5.3. Build the test planes with the growth generator (`growBuild`, ported).

## The port map

### Port as it is

- `engine.js`: the fold engine, its dart and its fold tests.
- The math helpers (`flight.js` lines 114 to 165).
- The tuned numbers: `PHYS` (`flight.js` 14 to 109) and `CTRL` (`ui.html` 1721).

### Port, then connect to the live structure

From `flight.js` (line numbers are build 94's):

| Part | Functions | Lines | The change |
|---|---|---|---|
| The lattice | `makeSurface` to `aero`: the mesh, the horseshoes, the LU factor and solve, `deadSolve`, `deadPanels`, `buildModel` | 179 to 578 | Panel places and normals come from the joints at each step. |
| The trim math | `trimResidual`, `newtonTrim`, `staticMargin`, `findTrim` | 642 to 762 | Run it live on the live derivatives (`liveDerivs`, 3465). |
| The slingshot | `slingSpeed`, `notchDraw`, `swayAmp` | 778 to 787 | None. |
| The world | `makeCourse`, `growTree`, `growConifer`, the noise | 788 to 1058 | One valley replaces build 94's two courses (spec 4.2). The physics thread decides the floor as the plane flies (spec 4.4, 14.1). Contacts hit links and paper, not only joints. |
| The cell tree | `cellTree`, `cellTreeGen` | 1411 to 1482 | A candidate for the solver's levels. |
| The growth generator | `GROW`, `growBuild`, `growPlane` | 1777 to 1937 | It grows toward a target, one part at a time. |
| The tabs | `makeTabs` to `trimWalk` | 1955 to 1985 | The dart's rules of the correct trim. The 20°/s walk caps the auto trim's tab speed. |
| The pickups | `takePickup`, `collectPickup`, `PICKUP` | 1994 to 2017, 3462 | Parts go into the stock and the waiting plane. |
| The hamster | `newHamster`, `hamsterStep` | 2018 to 2063 | His arrival is new (spec 10.1). |
| The dart's folds | `foldsFromDrags`, `keelChoice`, `planeFromDrags` | 2307 to 2355 | The folded sheet becomes a live sheet (spec 7.2). |
| The build format | `stickMaps`, `skinCorners`, `hullsOf` | 2356 to 2406 | None. |
| The motors | `propDesignTorque`, `matchedPropD`, `motorStrands` to `propEstimates` | 2563 to 2575, 3476 to 3516 | `bandsNeeded` also caps growth (spec 9.1). |
| The spider's level | `spiderAbility` | 2811 to 2814 | None. |
| Enough plane to fly | `setFlyable` | 2946 to 2949 | Loose parts are pieces of the live structure. |
| The repair order | `repairRanks`, `nextRepair` | 2950 to 3011 | A repair adds links. |
| The birds | `birdRand` to `birdsStep` | 3012 to 3213 | Strikes become forces on joints (spec 11.5). |
| The spider's pilot | `riders`, `tailSpot`, `spiderPilot`, `newSpider`, `spiderStep` | 3214 to 3296 | Her webs become links (spec 10.2). |
| Slow motion | `slowmo` | 3335 to 3344 | It also sets the solver's effort. |
| The trims and power | `trimCaps`, `setAutopilot`, `manage`, `propDrag`, `propSpeed` | 3517 to 3575 | The autopilot becomes the hold of the angle of attack (spec 9.4). |

From `ui.html`:

| Part | Functions | Lines |
|---|---|---|
| The fold round's view | `draw3d`, `drawSheet` and the editor | 425 to 840 |
| The shaders' math, to rewrite in WGSL | `glInit`, then `flyPrograms` and `flyInitGl` | 364 to 389, 853 to 935 |
| The terrain | `buildTerrain`, `flyUploadTerrain`, `flyUploadGround` | 942 to 1118 |
| The critters and birds | `critFrame` to `critWebs` | 1232 to 1508 |
| The sky, ink and sun | `flyDrawSky`, `flyDrawInk`, `flySunVis` | 1582 to 1628 |
| The camera | `flyView`, `flyCamera`, `flyFlip` | 1640 to 1720 |
| The touch controls | `CTRL`, `ctrlExpo`, `ctrlGain`, then `grabEdge`, `takeEdge`, `tapPickup` | 1721 to 1727, 1756 to 1813 |
| The save | `loadSave`, `migrateSave`, `writeSave` | 1730 to 1745 |
| The bird camera and the globe | `flyPip`, `hangar`, `miniMap` | 1995 to 2082 |
| The overlay | `flyHud`, the levers, the toggles, the trim boxes | 2084 to 2348 |
| The fold round | `foldStart` to `foldHud` | 3011 to 3205 |
| The perf overlay and the bench | `perfWrapGL` to `benchEnd` | 3212 to 3284 |

All 3D drawing moves to WebGPU, the fold round's view included (spec 14.7). The geometry code ports as it is. The GL calls and the GLSL shaders need a rewrite in WGSL.

### Leave in build 94

The live structure replaces all of these:
- `flight.js`:
  - the 8 shapes and their jobs (`frameOfGen` to `adoptShapes`, 1059 to 1410)
  - the cells' modes and micro breaks (1483 to 1666)
  - the rigid step and its contacts (2087 to 2306)
  - the plane's rigid build (`planeGen`, 2585 to 2672)
  - the damage and the cut lines (2673 to 2810)
  - the folds as hinged loose parts (2815 to 2945)
  - the jobs, rebuilds and swaps (3310 to 3334, 3345 to 3461)
- `ui.html`:
  - the open stick builder (2349 to 2743)
  - the wind-up view (2744 to 2805)
  - the plane's mesh and skin (1514 to 1581, 2828 to 3010)
  - the frame loop with its jobs (3285 to 3357)

## Lessons from builds 1 to 94

- **Comments at the ends of lines only.** Twice a `//` in the middle of a line hid the code after it. Once, the props were not drawn at all.
- **Parse-check every build.** Check each script in the built HTML, not only the sources.
- **Object shapes.** An object that gained a field in flight made the steps up to 10 times slower for a while (build 86). Typed arrays avoid this. Give any object that remains all its fields at creation.
- **First compiles cost frames.** The first big break of a session cost up to 50 ms in build 86, because its code compiled then. The warm-up rehearses every path.
- **Headless numbers are not phone numbers.** In a headless browser (SwiftShader), the script times mean something, and the frame times do not.
- **A test hook.** `#test` in the URL exposed internals for the headless tests (`window.__fbf` in build 94). Keep a hook like it.
- **Keep the analysis lean.** At build 9 Tony said: "You're thinking way too hard about this. It was 99% perfect already."

## Tony's rules

- Tony makes every design call. Ask explicit A/B questions with one recommendation, and keep them few.
- Ask before you add any new setting or knob. Play-feel numbers are yours to choose, and the report lists them.
- Fix the mechanism, with no crutches. Derive behavior from the physics, not from tables. Keep one path per behavior, with no fallbacks.
- When a new instruction does not fit your reading, show how your reading drifted before you rebuild anything. Report a measurement that conflicts with the plan as a point to discuss.
- Do not invent characters, and do not get ahead of Tony on the crew phase.
- Deliver each build as a downloadable HTML file, with a zip of the sources and no `build/` folder. Never as a published page.
- Put the report in the final reply text, after every tool step: what changed, why, the measured numbers and the tests.
- Write short literal words, simple tenses and active voice. No semicolons, lists for several items, one term for one thing, American spelling.
- One change, one test, one report. Comments at the ends of lines only. Parse-check every build.
- Do not suggest a new session. Tony asks for one when he wants it.

## Open questions

None are open. The spec's Appendix B lists Tony's specs still to come. Build nothing that depends on them until he sends them. When a new question comes up, ask it as an A/B question with one recommendation.
