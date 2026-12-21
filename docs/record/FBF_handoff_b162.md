# FOLD → BUILD → FLY: handoff after build 162

Written 2026-12-15 by Claude, for the next session. Read this first, then `docs/FBF_spec.md` (the whole spec: sections 9.1, 9.4, 14.4 and 16 hold build 162; 9.4, 14.4 and 16 hold build 161; 9.1, 9.4, 14.4 and 16 hold build 160; 9.1, 14.4 and 16 hold build 159; 5.4, 9.1, 14.4 and 16 hold build 158; 9.1 and 14.4 hold build 157; 5.4, 6 and 9.1 hold build 156).

## What this is

- Tony's browser game: a paper dart and a matchstick plane, and under it a crash simulator. Tony is the sole developer and creative director. He makes every design call. Claude writes the code.
- The new code (from build 95) is one HTML page: a particle engine on WebGPU, a renderer on the same device, and a processing layer on the page's thread.
- The targets: Tony's Galaxy S20 Ultra (Chrome, and the Claude app's own page) and desktop Chrome.
- Build 94 (`port/b94/`) is the old playable game. Its behaviors come over one at a time.

## Tony's rules (spec 17 holds them all)

- Tony makes every design call. Ask explicit A/B questions with one recommendation, and ask few.
- Ask before you add any setting. Play-feel numbers are Claude's to choose, and the report lists them.
- Mend the mechanism. No floor, no fallback and no workaround on top of a broken one.
- Derive behavior from physics. One path for each behavior.
- When an instruction does not fit the current reading, show how the reading drifted before you rebuild.
- One change, one test, one report, unless changes need each other. A build may hold more since 2026-12-13 ("Move it along").
- Prototype on the small planes or on the CPU step. The big plane's long runs are for the phone.
- Keep Claude's own checks short: the short run before a build ships.
- Deliver each build as two downloads: the HTML and a sources zip. Never a published page.
- The report goes in the final reply after the files, with the sections Checks here, On your phone, Next.
- Comments stand at the ends of lines. The parse check flags a `//` comment that ends in `;`, `{` or `}`.
- Do not invent characters. Do not get ahead on the crew phase. Do not suggest a new session.
- File names use letters, digits, spaces and `. _ -` only. Tony works from the Claude mobile app.
- **Take his pictures as pictures, and answer calmly** ("Ok calm down man."). At a turn's start, send the reading in a few lines, so he can correct it. Then do one step, and report it. He answers in the middle of a turn.

## The word "stage"

**There is one matchstick plane. It has no stages of its own.** Tony, 2026-12-15: "There is one matchstick plane stage, that grows smoothly from one prop to two props with an oddly big wing on one side, and then two props ... And it grows on to 5 props and more, in one smooth grow."

- Claude's drift in builds 158 and 159: "the first stage" for the one hull, and "the second stage" for the plane with two props. Do not use these words with Tony.
- The code still says `GROW.stages` (build 94's name). Those are separate designs for the lab and the accept test: the one hull, and build 94's five planes. One design that grows takes their place on the road below.

## Where things are

- `build.py`: `python3 -I build.py b162` makes `build/fold-build-fly_b162.html` from the 38 modules and runs the parse check. `shared/build.js` names the build.
- `shell.html`: the page around the scripts (its buttons, the spider's marker, the Super build button).
- `shared/`: the build's name, the constants, the layouts, the physical numbers, the vectors.
- `particle/`: `frame.wgsl` (the step's kernels) and `engine.js`.
- `render/`: `draw.wgsl` and `render.js`.
- `proc/`: the page's logic. `grow.js` makes the designs: the one hull (the game's plane) and build 94's five planes. `grown.js` holds the start plane's image and the growth's order. `spider.js` is the spider. `trim.js` is the auto trim (build 161), and `keeper.js` holds each surface's trim angle and the wing's lean against the bank (build 162). `main.js` holds `plant`, which makes a design the page's plane.
- `test/`: `cpu_step.js` and `cpu_air.js` (the CPU reference of the step and the air), `accept.js` (the page's own test), `unit.js` (node), `browser.js` (the page's tests in headless Chrome).
- `tools/`: `parse_check.js`, `page_play.js` (the game's own loop in headless Chrome, with pictures), `page_take.js` (parts that come off, and Home), `page_flight.js` (one of the accept test's flights alone), and the lab's studies: `lab_load.js`, `fly_spider.js`, `stab_study.js`, `asym_study.js`, `stage_scan.js`, `stage_study.js` and `fly_stage.js` (a design as a rigid plane at each span of its growth, and its flights on the CPU step with a disturbance or a pull on the controls), and build 161's `fly_trim.js` (a whole or lopsided plane on the CPU step with the keeper's flaps and the auto trim) and `strip_posed.js` (the live air on a plane posed with bent strips, against the rigid lattice).
- `docs/`: the spec, this handoff, the perf spec, Tony's bird doc, and `docs/record/` (the older handoffs).

## How to check a build

1. `python3 -I build.py b162`: the page and the parse check (39 scripts, 0 comments that may hide code). Give the build's own name: `shared/build.js` names the build inside the page, and the argument names the file.
2. `node test/unit.js`: 54 tests of the logic of builds 156 to 162 on the CPU, 6 s.
3. `node test/browser.js build/fold-build-fly_b162.html short`: the GPU against the CPU step on the software GPU, 3 to 5 minutes. It plants the big daddy, runs its checks, plants the game's plane, and runs the growth's check and the auto trim's solve on it. It must end with PASS.
4. `node tools/page_play.js build/fold-build-fly_b162.html OUTDIR 30,150,190,420,700 0 0.1`: a cruise of the game's plane in the page's own loop, with a super build after the first stop and a cut at 0.1 m after the second, a picture and the numbers at each stop (from build 161 with the bank, the strips' angles and the trim's, from build 162 with the wing's lean), 4 minutes. With `30,150,190,300,420,560 0 -0.24 hold`: the left wing's outer bay is cut off, and the spider builds nothing after it, so the stops show the auto trim and the wing's lean alone.
5. `node tools/page_take.js build/fold-build-fly_b162.html OUTDIR 60`: the game's own loop with parts that come off (the last 60 parts of a whole plane, one a step), then Home and the way back to the last size, 4 minutes. It ends with RIGHT.
6. `node tools/page_flight.js build/fold-build-fly_b162.html part`: the accept test's part flight alone on the big daddy, 20 to 25 minutes. Run it when the spider's order, the join, the take or Home changes.
- Headless Chrome needs these flags for WebGPU on the software GPU (they are in `test/browser.js`): `--enable-unsafe-webgpu --enable-features=Vulkan --use-angle=swiftshader --use-webgpu-adapter=swiftshader --disable-vulkan-surface --no-sandbox`. Chrome and Playwright's places are two constants at its top.
- The software GPU takes about a second for a step of the big daddy, 0.4 s for a step of the one prop and 0.2 s for a step of the one hull. The CPU step takes 0.11 s for a slot of the big daddy with the air, and 0.02 s for a slot of the one hull.
- A design's study on the CPU, each in a minute or less:
  - `node tools/stage_study.js 'one hull'`: the frame, the start plane, the rings, and the rigid plane's numbers at each ring.
  - `node tools/stage_scan.js '{"half":6,"flat":1,"dih":[6,7,8],"fin":[1],"inc":[4],"T1":[3],"tc":2,"arm":[3],"K":[11],"path":[[4,1],[5,1],[6,1]],"extra":{"sweep":14}}'`: a scan (`extra` goes into the design as it is).
  - `STAGE='one hull' node tools/fly_spider.js 3000`: the growth at the spider's pace. With `1500 2`: a super build from slot 2.
  - `WHOLE=1 NOSPIDER=1 KICK=1.67 STAGE='one hull' node tools/fly_stage.js 1500`: the whole plane with a speed 67% over its trim.
  - `WHOLE=1 NOSPIDER=1 FLAP='20,-20,0,0,1,2' STAGE='one hull' node tools/fly_stage.js 1200`: a pull on the controls (the wing's left and right strips, the tail's, the fins', from second 1 to second 2). Leave `WHOLE` out for the start plane.
  - `LEFT=0.20 node tools/fly_trim.js 2400`: a plane whose left wing ends at 0.20 m, from home, with the auto trim. `TRIM=0`: with flat strips. `CUT='-0.24,240' LAG=36`: the whole plane, cut there after slot 240, with the trim 36 slots after each read. `PULL='0,20,1,2'`: a finger on the wing's left strips, 20 degrees from second 1 to second 2. `START=1`: the start plane. `LEVEL=0`: no lean against the bank. `STAGE` takes a design's numbers as JSON. `HOLD=1` and `COVER=1` are studies, not the game's.
  - `node tools/strip_posed.js`: the live air's moments on a plane posed with bent strips against the rigid lattice's.
- The 83 unit tests up to build 155 and the older lab tools were lost with build 155's source archive, unless Tony still has `fbf_sources_b155.zip` (he did not say).

## Build 162

**The wings stay level: the trim reads the bank, and the one hull's spars are tied to its keel.**

Tony, 2026-12-15, with build 161's phone run: "A. We will surely have more plane tuning later on, but straighter is better. Consider adding a little bracing for rigidity where appropriate."

Both went into one build, because the lean's numbers hang on the wing's stiffness.

- **The ties** (`proc/grow.js`, `if (single)` in the spars' block): on a plane with one hull the wing sat on the keel's top line alone, and each spar rocked on its one joint there. Now each spar's lower chord is tied to the keel's lower chord beside the middle line: four short sticks, 0.21 g, in the start plane. With the trim alone, the plane two bays short turns at 16 degrees of bank, where build 161 had 29.
- **The wing's lean against the bank** (`proc/keeper.js`: `K[24]` the lean, `K[25]` the part that walked, `K[26]` the bank read, `K[27]` 1 while it acts; `FBF.LEVEL` in `shared/consts.js`): in a cruise of the game (`Wn.grow`), `step` reads the bank from the summary of step s - lag (the frame's words 20 to 23), times the cosine of the pitch. `flaps` leans the wing's strips against it (lean 0.5 degrees a degree), and the lean that stays walks (walk 0.5 a second, reading no more than the band of 6 degrees of bank). A finger on the wing makes the lean wait as it stands. No input and no kernel: a replay reads the same summaries.
- **The keeper's state** has 28 numbers. The snapshot's CPU part has 32 words, and its version is 25: a saved flight of an older build does not fit, and a new flight starts.
- **The accept test** flies without the trim (`G.testing`) and without the lean (its flights have no growth), so its lines on the big daddy stay.
- **Numbers of the one hull now**: 205 joints, 401 sticks, 145 squares, 43.75 g, level at 3.56 m/s on 101.4 mN. Start: 173 joints, 38.2 g, 4.59 m/s and 0.33 m/s of sink on that pull.

**Flights on the CPU step** (`tools/fly_trim.js`; spec 9.4 has each number):

- The plane two bays short, from home: the bank within 3.3 degrees, level from 4 s on, a sink of 0.13 m/s. Its nose still turns 1 degree a second.
- The left wing's outer bay cut off in flight: the bank within half a degree, the nose 0.6 degrees a second. Build 161's test, "it must mostly hold its line", passes now.
- The right wing cut at 0.10 m: the strips stand at their limit, and the plane turns at 31 degrees of bank with a sink of 1.9 m/s. A large loss needs the player and the spider.
- A full pull on the wing for a second, then free strips: the whole plane is within 3.1 degrees of level 1.5 s after the release, and the start plane (from its back) within 4 degrees a second after it.

**Checks here** (the software GPU and the CPU step):

- `python3 -I build.py b162`: 39 of 39 scripts parse, 53 source files, 0 comments that may hide code. The page has 1,039,700 bytes, sha256 `956907a5...`.
- `node test/unit.js`: 54 of 54. Two tests are new: the one hull's two spars are tied to the keel's lower chords by four short sticks in the start plane; and the wing's strips lean against the bank, the lean walks, the walk reads no more than its band, a finger on the wing makes the lean wait, and no lean acts outside a cruise of the game.
- The short test on that page: PASS in 182 s. The big daddy's growth line is build 161's, number for number. The game's plane, the one hull with its ties: its start plane (173 of 205 joints, 38.2 of 43.8 g) set at 4.59 m/s with 101.4 mN on its prop, home's image word for word, each slot within 0.82 um of the CPU step, no joint past 5 um; stick 13 comes off, and joint 1 goes 3 slots later. The trim's line: wing 4.85 and -4.85, tail 0.54, fins -2.11 degrees with the left wing's outer bay off, 29 calls in 3.9 ms.
- `tools/page_play.js` with `30,150,190,300,420,560 0 -0.24 hold` (the left wing's outer bay cut off, the spider held): the keeper reads the bank from the summaries (0.6 degrees read at a bank of 0.5); 40 steps after the cut the strips stand at 4.9 and -4.9 degrees with a bank of 0.8 degrees; the bank is 0.3 degrees 150 steps after the cut, 1.6 after 270 and 0.9 after 410, where the strips stand at 6.5 degrees (the trim's 4.6, and a lean of 1.9 of which 1.4 walked). Build 161 had 11 degrees there. No page error.
- `tools/page_play.js` with `30,150,190,420,700 0 0.1` (most of the right wing cut off, the super build on): the bank is 23 degrees 40 steps after the cut, with the strips on their way, and 1.4 degrees 260 steps after it, with the strips at 18.1 degrees, 5.7 m/s and a sink of 0.64 m/s. She builds the plane whole again by step 707 (226 joins in all). There the trim is 0 again, and the lean still holds 7.3 degrees that walked on the lopsided plane: it walks back by a bank of a few degrees (2.8 at that step). 20 solves, 48 trim inputs. No page error.
- `tools/page_take.js` with 60 parts: RIGHT. 46 sticks and 14 squares came off at steps 157 to 216, 22 joints went, no stick was damaged, and the plane went from 43.75 g to 40.19 g. After Home the plane was whole again in 75 steps.
- The CPU step: the flights above, and two flights with flat strips on the tied plane: the growth at her own pace (84 parts in 21 s, no cracked end, no snap, the bank within 10.9 degrees), and the whole plane with a speed 67% over its trim (settled in 8 to 10 s).
- The whole accept test and the big daddy's part flight did not run here: no kernel and none of the spider's logic changed, and the accept test's flights fly without the trim and the lean.

**Build 161 on the phone** (one run in the Claude app, 2026-12-15): only the pace failed, at 96.7%. Each line read as build 160's. A trim solve took 9.2 ms there, 0.32 ms a call of the lattice's air (spec 14.4).

**What the phone decides at build 162**: no kernel changed. The game's plane has 4 sticks more, so the accept test's line on the game's plane has new numbers and must pass. The big daddy's lines must read as before. In play: free strips, a pull on the wing and its release, and a double tap that cuts a wing's end.

## Open call for Tony

None. Build 162's report asks nothing.

## Tony's calls that wait for their build

1. **"Both"** (his answer to build 159's call): the auto trim, and the hull that grows with the wing. The trim is built (build 161: the balance; build 162: the lean against the bank). The hull that grows is next.
2. **One smooth growth from one prop to five props and more**, lopsided on the way: "two props with an oddly big wing on one side, and then two props", with the trim holding the plane ("mostly stable"). Today the spider builds each part and then its twin, so her order changes when the second prop comes.
3. **The windows are open to the top**: the 6 paper squares over a window go, and each stick under them that the box does not need for strength. "Frame as needed for strength otherwise open." Told to Tony: built in the step in which the hull grows into the box, since the game's plane has no box yet. In `proc/grow.js` a window section is 3 bays long and one cell tall, in the second row from the bottom on both sides (`wr`); the roof has 2 squares a bay. It changes the big daddy's frame, so the accept test's numbers on the big daddy change with it (rule 14.4).
4. **Turrets on the windows**, "when we get there": the crew phase. Build nothing of it before Tony calls for it.

## Next

The design leads, and the engine learns each thing when the plane needs it (spec 16 holds the road).

1. **The hull that grows with the wing**: a prop that pulls at the front of the keel as it is built (the props' table in `ast`: `airJ` in `particle/frame.wgsl`, `forces` in `test/cpu_air.js`; data that a step kernel reads, so rule 14.4), the prop's weight with it, and a joint's mass that follows its built sticks (today it is the design's). An idea that needs no new kernel: the prop's mount as a part of its own at each place that the nose passes, and the props' table lists each of them. The trim does not slow the small plane (it holds the design's attack: 4.5 m/s against the whole plane's 3.6), so the hull is the mend for that.
2. **The second prop on one side, with its stretch of wing, and then the other side.** It needs the spider's takes in her order (her copy of the plane has no take yet: `apply` builds only; Home must drop the takes that she sent ahead too: `dropAhead` with kind 8 beside kind 7 in `fill`), a frame that holds the shapes, and an order that goes one side first. The trim and the lean now hold a lopsided plane's wings level.
3. **Tuning that waits** (Tony: "We will surely have more plane tuning later on, but straighter is better"):
   - The rear spar under the trailing stick (`"spars":[1,4]` in the design): with the ties and the trim alone the turn of the plane two bays short goes from 16 to 11 degrees. It moves the balance point back (margin 0.167) and leaves three bays of paper between the spars, so the stage's flights must run again.
   - A hold on the turn with the fins: a lopsided plane with level wings still turns about a degree a second.
   - The lean's numbers (0.5, 0.5 a second, 6 degrees), once Tony flew them.
   - The strips' limit of 20 degrees against a large loss.
4. The grown plane has three tails or more (Tony). The hull grows into the crew box, with its open windows.
5. One generator with a size: each part knows the size at which it comes and the size at which it goes. `growBuild` names sticks by their places. The list `GROW.stages` goes then.
6. The frame grows in flight, when the plane outgrows its frame (`plant` in `proc/main.js` is the plant at home).
7. After a break. Tony's rules: "When damaged it should equalize taking parts off before building back up", and in an emergency the paper comes down on the unhurt side. The tail and the fins must stay.
8. The woods: trees in reach of a flight and their contacts, with no ground.
9. Later, by Tony's calls of build 159: the ground (a take-off and a landing), the bands and the hamster (the pulse and glide phase). Build 94 holds the old game's forms of them (`port/b94/`).
10. The second half of Tony's "C" (no hurry): paper that still flies goes on flying when the spider mends its square.
11. The levels' matrices with the growth's newest parts in them.

## Known limits of build 162

- The lean holds the wings level, not the heading: a lopsided plane still turns about a degree a second.
- Against a large loss (most of one wing) the strips stand at their limit, and the plane turns and sinks.
- The auto trim's balance is the rigid lattice's. On the live plane the lean's walk takes up what it leaves (4.3 degrees of strip on the plane two bays short).
- The trim follows the structure's reads: after a cut it acts about 0.3 s later.
- With free strips the plane comes level by itself. To hold a turn, the player keeps a finger on the wing.
- At a cruise's start the strips stand flat and move to home's trim at their rate.
- After a fast rebuild (a super build on a lopsided plane) the lean still holds what walked on the lopsided plane (7.3 degrees in the page's run), and it walks back by a bank of a few degrees for some seconds.
- On the big daddy a call of the lattice's air takes 4 ms here, so a slice of the trim's solve is long there. The game's plane is the one hull (0.2 ms a call here, 0.3 ms on Tony's phone).
- The growth ends at the whole one hull (0.57 m of span, 84 parts).
- The start plane flies faster than the whole plane (4.6 m/s against 3.6), and it sinks at 0.33 m/s on the whole plane's pull.
- Nothing in play sends a take.
- A joint's mass is the design's from the step in which it comes: half of each of its sticks, built or not.
- The spider's own weight is not in the step. Her state (place, load, charge, the last size) is not in the snapshot. The trim's solve that runs is not in the snapshot either: a way back asks for a new one.
- A part that is cut off and still in the step does not grow again until it left the screen and the step.
- No band, no charge, no throttle, no ground in the cruise: the prop pulls with one steady force.
- The renderer compiles its pipelines again at each plant (the engine does not).
- Only a plane with one hull takes a sweep. The swept wing's spanwise sticks are 49.5 mm long, 1.5 mm more than a stick.
