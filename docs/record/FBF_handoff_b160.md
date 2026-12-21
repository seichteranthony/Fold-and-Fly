# FOLD → BUILD → FLY: handoff after build 160

Written 2026-12-15 by Claude, for the next session. Read this first, then `docs/FBF_spec.md` (the whole spec: sections 9.1, 9.4, 14.4 and 16 hold build 160; 9.1, 14.4 and 16 hold build 159; 5.4, 9.1, 14.4 and 16 hold build 158; 9.1 and 14.4 hold build 157; 5.4, 6 and 9.1 hold build 156).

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

- `build.py`: `python3 -I build.py b160` makes `build/fold-build-fly_b160.html` from the 37 modules and runs the parse check. `shared/build.js` names the build.
- `shell.html`: the page around the scripts (its buttons, the spider's marker, the Super build button).
- `shared/`: the build's name, the constants, the layouts, the physical numbers, the vectors.
- `particle/`: `frame.wgsl` (the step's kernels) and `engine.js`.
- `render/`: `draw.wgsl` and `render.js`.
- `proc/`: the page's logic. `grow.js` makes the designs: the one hull (the game's plane) and build 94's five planes. `grown.js` holds the start plane's image and the growth's order. `spider.js` is the spider. `main.js` holds `plant`, which makes a design the page's plane.
- `test/`: `cpu_step.js` and `cpu_air.js` (the CPU reference of the step and the air), `accept.js` (the page's own test), `unit.js` (node), `browser.js` (the page's tests in headless Chrome).
- `tools/`: `parse_check.js`, `page_play.js` (the game's own loop in headless Chrome, with pictures), `page_take.js` (parts that come off, and Home), `page_flight.js` (one of the accept test's flights alone), and the lab's studies: `lab_load.js`, `fly_spider.js`, `stab_study.js`, `asym_study.js`, `stage_scan.js`, `stage_study.js` and `fly_stage.js` (a design as a rigid plane at each span of its growth, and its flights on the CPU step with a disturbance or a pull on the controls).
- `docs/`: the spec, this handoff, the perf spec, Tony's bird doc, and `docs/record/` (the older handoffs).

## How to check a build

1. `python3 -I build.py b160`: the page and the parse check (38 scripts, 0 comments that may hide code). Give the build's own name: `shared/build.js` names the build inside the page, and the argument names the file.
2. `node test/unit.js`: 46 tests of the logic of builds 156 to 160 on the CPU, 5 s.
3. `node test/browser.js build/fold-build-fly_b160.html short`: the GPU against the CPU step on the software GPU, 3 to 5 minutes. It plants the big daddy, runs its checks, plants the game's plane and runs the growth's check on it. It must end with PASS.
4. `node tools/page_play.js build/fold-build-fly_b160.html OUTDIR 30,150,190,420,700 0 0.1`: a cruise of the game's plane in the page's own loop, with a super build after the first stop and a cut at 0.1 m after the second, a picture and the numbers at each stop, 4 minutes.
5. `node tools/page_take.js build/fold-build-fly_b160.html OUTDIR 60`: the game's own loop with parts that come off (the last 60 parts of a whole plane, one a step), then Home and the way back to the last size, 4 minutes. It ends with RIGHT.
6. `node tools/page_flight.js build/fold-build-fly_b160.html part`: the accept test's part flight alone on the big daddy, 20 to 25 minutes. Run it when the spider's order, the join, the take or Home changes.
- Headless Chrome needs these flags for WebGPU on the software GPU (they are in `test/browser.js`): `--enable-unsafe-webgpu --enable-features=Vulkan --use-angle=swiftshader --use-webgpu-adapter=swiftshader --disable-vulkan-surface --no-sandbox`. Chrome and Playwright's places are two constants at its top.
- The software GPU takes about a second for a step of the big daddy, 0.4 s for a step of the one prop and 0.2 s for a step of the one hull. The CPU step takes 0.11 s for a slot of the big daddy with the air, and 0.02 s for a slot of the one hull.
- A design's study on the CPU, each in a minute or less:
  - `node tools/stage_study.js 'one hull'`: the frame, the start plane, the rings, and the rigid plane's numbers at each ring.
  - `node tools/stage_scan.js '{"half":6,"flat":1,"dih":[6,7,8],"fin":[1],"inc":[4],"T1":[3],"tc":2,"arm":[3],"K":[11],"path":[[4,1],[5,1],[6,1]],"extra":{"sweep":14}}'`: a scan (`extra` goes into the design as it is).
  - `STAGE='one hull' node tools/fly_spider.js 3000`: the growth at the spider's pace. With `1500 2`: a super build from slot 2.
  - `WHOLE=1 NOSPIDER=1 KICK=1.67 STAGE='one hull' node tools/fly_stage.js 1500`: the whole plane with a speed 67% over its trim.
  - `WHOLE=1 NOSPIDER=1 FLAP='20,-20,0,0,1,2' STAGE='one hull' node tools/fly_stage.js 1200`: a pull on the controls (the wing's left and right strips, the tail's, the fins', from second 1 to second 2). Leave `WHOLE` out for the start plane.
- The 83 unit tests up to build 155 and the older lab tools were lost with build 155's source archive, unless Tony still has `fbf_sources_b155.zip` (he did not say).

## Build 160

**The wing of the one hull: a sweep of 14 degrees and a dihedral of 7 degrees.**

Tony, 2026-12-15, after build 159's report and its phone run (spec 9.1 holds his two messages word for word):

- 15:12: "Both. While we're working on the plane: The windows open to the top (remove 6 paper) squares and support per window) There is one matchstick plane stage, that grows smoothly from one prop to two props with an oddly big wing on one side, and then two props, and the trim accounts off-balance configuration so the plane remains mostly stable as it goes. And it grows on to 5 props and more, in one smooth grow. A little bit of wing sweep angle is desirable. Lower dihedral is desirable. Stable flight is desirable."
- 15:19, on the windows: "Frame as needed for strength otherwise open. There will be weapon turrets put on the windows when we get there."

What build 160 does of it: the sweep and the dihedral, with the flight still stable. One step.

- **The generator** (`proc/grow.js`): a design takes `sweep`, in degrees. Each rib of the wing stands back by its way from the middle line times the sweep's tangent (`W`), and the joints under the wing follow (`under`). With no `sweep` each design is as it was, number for number. Only a plane with one hull takes a sweep so far: the booms' posts and the box's stations still stand at the straight wing's ribs.
- **The design** `one hull`: half 6, flat 1, dih 7, sweep 14, inc 4, tailArm 3, tailHalf 3, tailChord 2, finRows 1, keel 11, start 4. Whole: 205 joints, 397 sticks, 145 squares, 43.5 g, 0.572 m of span, 0.98 m long, level at 3.56 m/s on 100.5 mN, its keel at 4.2 degrees. Start: 173 joints, 38.0 g, 0.38 m of span, 4.57 m/s and 0.32 m/s of sink on that pull. The growth: 2 rings, 84 parts.
- **The study** (spec 9.1 has the numbers): 2 degrees of sweep do the work of 1 degree of dihedral. The spiral's root is -0.06 to -0.04 a second at each span of the growth, so a bank halves in 12 to 17 s (build 159: -0.14 to -0.06; a straight wing with a dihedral of 7: +0.22, a bank that grows). The sweep also evens the growth out: the start plane is 1.29 times as fast as the whole plane (build 159: 1.38), and the keel's angle to the air stays near 4 degrees.

**Checks here** (the software GPU and the CPU step):

- `python3 -I build.py b160`: 38 of 38 scripts parse, 50 source files, 0 comments that may hide code. The page has 1,015,775 bytes, sha256 `9484f638...`.
- `node test/unit.js`: 46 of 46. The new test measures the wing: 14.00 degrees back and 7.00 degrees up, and the one prop's wing is straight with its 429 joints, 826 sticks and 314 squares as before.
- The short test on that page: PASS in 163 s. The big daddy's growth line is build 159's, number for number. The game's plane, the one hull: its start plane (173 of 205 joints, 38.0 of 43.5 g) set at 4.57 m/s with 100.5 mN on its prop, home's image word for word, each slot within 0.42 um of the CPU step, no joint past 5 um, and 0 marks, pieces, gone joints and kinds differ; stick 13 comes off, and joint 1 goes 3 slots later.
- `tools/page_take.js` with 60 parts: RIGHT. 46 sticks and 14 squares came off at steps 154 to 213, 22 joints went, no stick was damaged, and the plane went from 43.54 g to 39.98 g. After Home the plane was whole again in 74 steps.
- `tools/page_play.js` with `30,150,190,420,700 0 0.1`: the start at 4.6 m/s and 0.3 m/s of sink; a super build builds the 84 parts by step 153; a cut at 0.1 m snaps 16 sticks, and the plane dives at 9.8 m/s; the part leaves, she builds there again, and the plane is whole at step 704 after 183 joins in all, with its nose on the way up again. No page error.
- The CPU step (`tools/fly_spider.js`, `tools/fly_stage.js`): the growth at her own pace, 84 parts in 21 s, no cracked end and no snap, the bank within 10.6 degrees; a super build from the start plane settles in 8 to 10 s (the pitch up to 10.6 degrees); the whole plane with a speed 67% over its trim settles in 9 to 12 s; a pull of 6 degrees on the wing's strips for a second banks the start plane 27 degrees and the whole plane 11; each control at 20 degrees for a second breaks no glued end, and the wing's strips at that limit roll the start plane onto its back, from which it rights itself.
- The whole accept test and the big daddy's part flight did not run here: no kernel and none of the spider's logic changed.

**Build 159 on the phone** (one run in Chrome, 2026-12-15): only the pace failed, at 86.8%. The accept test's line on the one hull was right within 0.9 um (spec 14.4).

**What the phone decides at build 160**: no kernel changed. The accept test's line on the game's plane runs on the swept frame, and the play does.

## Tony's calls that wait for their build

1. **"Both"** (his answer to build 159's call): the auto trim, and the hull that grows with the wing. Told to Tony: the auto trim next, then the hull.
2. **One smooth growth from one prop to five props and more**, lopsided on the way: "two props with an oddly big wing on one side, and then two props", with the trim holding the plane ("mostly stable"). Today the spider builds each part and then its twin, so her order changes when the second prop comes.
3. **The windows are open to the top**: the 6 paper squares over a window go, and each stick under them that the box does not need for strength. "Frame as needed for strength otherwise open." Told to Tony: built in the step in which the hull grows into the box, since the game's plane has no box yet. In `proc/grow.js` a window section is 3 bays long and one cell tall, in the second row from the bottom on both sides (`wr`); the roof has 2 squares a bay. It changes the big daddy's frame, so the accept test's numbers on the big daddy change with it (rule 14.4).
4. **Turrets on the windows**, "when we get there": the crew phase. Build nothing of it before Tony calls for it.

## Next

The design leads, and the engine learns each thing when the plane needs it (spec 16 holds the road).

1. **The auto trim** (spec 9.4 holds Tony's calls: it covers 95% and leaves a taste; it moves as fast as the surfaces move; "the trim accounts off-balance configuration so the plane remains mostly stable as it goes"). It finds the trim of the plane as it stands, from the forces on it. A way in: the trim's strip angles (the wing's left and right, the tail's, the fins') from the built plane's lattice on the CPU (`proc/air.js`'s `trim` with the plane's view), the keeper eases the strips toward them at the flaps' rate (`proc/keeper.js`, words 28 to 37 of the step's inputs), and the player's pull adds on top. No kernel changes for that. Two jobs: the tail's strips hold a slow flight at each size (the start plane is 1.29 times as fast as the whole plane), and the wing's and the fins' strips hold a straight line on a lopsided plane. A lopsided plane to test on exists in play: the double tap's cut.
2. **The hull that grows with the wing**: a prop that pulls at the front of the keel as it is built (the props' table in `ast`: `airJ` in `particle/frame.wgsl`, `forces` in `test/cpu_air.js`; data that a step kernel reads, so rule 14.4), the prop's weight with it, and a joint's mass that follows its built sticks (today it is the design's). An idea that needs no new kernel: the prop's mount as a part of its own at each place that the nose passes, and the props' table lists each of them.
3. **The second prop on one side, with its stretch of wing, and then the other side.** It needs the spider's takes in her order (her copy of the plane has no take yet: `apply` builds only; Home must drop the takes that she sent ahead too: `dropAhead` with kind 8 beside kind 7 in `fill`), a frame that holds the shapes, and an order that goes one side first.
4. The grown plane has three tails or more (Tony). The hull grows into the crew box, with its open windows.
5. One generator with a size: each part knows the size at which it comes and the size at which it goes. `growBuild` names sticks by their places. The list `GROW.stages` goes then.
6. The frame grows in flight, when the plane outgrows its frame (`plant` in `proc/main.js` is the plant at home).
7. After a break. Tony's rules: "When damaged it should equalize taking parts off before building back up", and in an emergency the paper comes down on the unhurt side. The tail and the fins must stay.
8. The woods: trees in reach of a flight and their contacts, with no ground.
9. Later, by Tony's calls of build 159: the ground (a take-off and a landing), the bands and the hamster (the pulse and glide phase). Build 94 holds the old game's forms of them (`port/b94/`).
10. The second half of Tony's "C" (no hurry): paper that still flies goes on flying when the spider mends its square.
11. The levels' matrices with the growth's newest parts in them.

## Known limits of build 160

- The growth ends at the whole one hull (0.57 m of span, 84 parts).
- The start plane flies faster than the whole plane (4.6 m/s against 3.6), and it sinks at 0.32 m/s on the whole plane's pull.
- A bank dies out slowly (it halves in 12 to 17 s), and nothing holds the heading. The auto trim is the next build.
- Nothing in play sends a take.
- A joint's mass is the design's from the step in which it comes: half of each of its sticks, built or not.
- The spider's own weight is not in the step. Her state (place, load, charge, the last size) is not in the snapshot.
- A part that is cut off and still in the step does not grow again until it left the screen and the step.
- No band, no charge, no throttle, no ground in the cruise: the prop pulls with one steady force.
- The renderer compiles its pipelines again at each plant (the engine does not).
- Only a plane with one hull takes a sweep.
