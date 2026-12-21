# FOLD → BUILD → FLY: handoff after build 161

Written 2026-12-15 by Claude, for the next session. Read this first, then `docs/FBF_spec.md` (the whole spec: sections 9.4, 14.4 and 16 hold build 161; 9.1, 9.4, 14.4 and 16 hold build 160; 9.1, 14.4 and 16 hold build 159; 5.4, 9.1, 14.4 and 16 hold build 158; 9.1 and 14.4 hold build 157; 5.4, 6 and 9.1 hold build 156).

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

- `build.py`: `python3 -I build.py b161` makes `build/fold-build-fly_b161.html` from the 38 modules and runs the parse check. `shared/build.js` names the build.
- `shell.html`: the page around the scripts (its buttons, the spider's marker, the Super build button).
- `shared/`: the build's name, the constants, the layouts, the physical numbers, the vectors.
- `particle/`: `frame.wgsl` (the step's kernels) and `engine.js`.
- `render/`: `draw.wgsl` and `render.js`.
- `proc/`: the page's logic. `grow.js` makes the designs: the one hull (the game's plane) and build 94's five planes. `grown.js` holds the start plane's image and the growth's order. `spider.js` is the spider. `trim.js` is the auto trim (build 161), and `keeper.js` holds each surface's trim angle. `main.js` holds `plant`, which makes a design the page's plane.
- `test/`: `cpu_step.js` and `cpu_air.js` (the CPU reference of the step and the air), `accept.js` (the page's own test), `unit.js` (node), `browser.js` (the page's tests in headless Chrome).
- `tools/`: `parse_check.js`, `page_play.js` (the game's own loop in headless Chrome, with pictures), `page_take.js` (parts that come off, and Home), `page_flight.js` (one of the accept test's flights alone), and the lab's studies: `lab_load.js`, `fly_spider.js`, `stab_study.js`, `asym_study.js`, `stage_scan.js`, `stage_study.js` and `fly_stage.js` (a design as a rigid plane at each span of its growth, and its flights on the CPU step with a disturbance or a pull on the controls), and build 161's `fly_trim.js` (a whole or lopsided plane on the CPU step with the keeper's flaps and the auto trim) and `strip_posed.js` (the live air on a plane posed with bent strips, against the rigid lattice).
- `docs/`: the spec, this handoff, the perf spec, Tony's bird doc, and `docs/record/` (the older handoffs).

## How to check a build

1. `python3 -I build.py b161`: the page and the parse check (39 scripts, 0 comments that may hide code). Give the build's own name: `shared/build.js` names the build inside the page, and the argument names the file.
2. `node test/unit.js`: 52 tests of the logic of builds 156 to 161 on the CPU, 6 s.
3. `node test/browser.js build/fold-build-fly_b161.html short`: the GPU against the CPU step on the software GPU, 3 to 5 minutes. It plants the big daddy, runs its checks, plants the game's plane, and runs the growth's check and the auto trim's solve on it. It must end with PASS.
4. `node tools/page_play.js build/fold-build-fly_b161.html OUTDIR 30,150,190,420,700 0 0.1`: a cruise of the game's plane in the page's own loop, with a super build after the first stop and a cut at 0.1 m after the second, a picture and the numbers at each stop (from build 161 with the bank, the strips' angles and the trim's), 4 minutes. With `30,150,190,300,420,560 0 -0.24 hold`: the left wing's outer bay is cut off, and the spider builds nothing after it, so the stops show the auto trim alone.
5. `node tools/page_take.js build/fold-build-fly_b161.html OUTDIR 60`: the game's own loop with parts that come off (the last 60 parts of a whole plane, one a step), then Home and the way back to the last size, 4 minutes. It ends with RIGHT.
6. `node tools/page_flight.js build/fold-build-fly_b161.html part`: the accept test's part flight alone on the big daddy, 20 to 25 minutes. Run it when the spider's order, the join, the take or Home changes.
- Headless Chrome needs these flags for WebGPU on the software GPU (they are in `test/browser.js`): `--enable-unsafe-webgpu --enable-features=Vulkan --use-angle=swiftshader --use-webgpu-adapter=swiftshader --disable-vulkan-surface --no-sandbox`. Chrome and Playwright's places are two constants at its top.
- The software GPU takes about a second for a step of the big daddy, 0.4 s for a step of the one prop and 0.2 s for a step of the one hull. The CPU step takes 0.11 s for a slot of the big daddy with the air, and 0.02 s for a slot of the one hull.
- A design's study on the CPU, each in a minute or less:
  - `node tools/stage_study.js 'one hull'`: the frame, the start plane, the rings, and the rigid plane's numbers at each ring.
  - `node tools/stage_scan.js '{"half":6,"flat":1,"dih":[6,7,8],"fin":[1],"inc":[4],"T1":[3],"tc":2,"arm":[3],"K":[11],"path":[[4,1],[5,1],[6,1]],"extra":{"sweep":14}}'`: a scan (`extra` goes into the design as it is).
  - `STAGE='one hull' node tools/fly_spider.js 3000`: the growth at the spider's pace. With `1500 2`: a super build from slot 2.
  - `WHOLE=1 NOSPIDER=1 KICK=1.67 STAGE='one hull' node tools/fly_stage.js 1500`: the whole plane with a speed 67% over its trim.
  - `WHOLE=1 NOSPIDER=1 FLAP='20,-20,0,0,1,2' STAGE='one hull' node tools/fly_stage.js 1200`: a pull on the controls (the wing's left and right strips, the tail's, the fins', from second 1 to second 2). Leave `WHOLE` out for the start plane.
  - `LEFT=0.20 node tools/fly_trim.js 2400`: a plane whose left wing ends at 0.20 m, from home, with the auto trim. `TRIM=0`: with flat strips. `CUT='-0.24,240' LAG=36`: the whole plane, cut there after slot 240, with the trim 36 slots after each read. `PULL='0,3,0,30'`: a finger on the wing's left strips. `HOLD=1` and `COVER=1` are studies, not the game's.
  - `node tools/strip_posed.js`: the live air's moments on a plane posed with bent strips against the rigid lattice's.
- The 83 unit tests up to build 155 and the older lab tools were lost with build 155's source archive, unless Tony still has `fbf_sources_b155.zip` (he did not say).

## Build 161

**The auto trim: the strips balance the plane as it stands. It is half of what the plane needs.**

Build 160's phone run came with no words, so the announced next step went on. Told to Tony at the turn's start: "It balances the plane as it stands, by your earlier calls: it covers 95%, and it moves as fast as the strips move. My test is a plane with one wing end cut off. It must mostly hold its line."

**The flights do not pass that test.** The trim halves the bank and takes most of the sink away, and the plane still turns. The report says so, and asks one call (below).

- **The solve** (`proc/trim.js`): for the plane as it stands (`proc/stands.js`'s `Sx`: its joints, mass, balance point and marks), on the rigid lattice, the strips' angles at which it flies straight, with level wings, at the design's attack, on its props' pull. Six numbers balance three forces and three moments about the balance point: the speed, the slip, the pitch, and three strip angles (the wing's two sides against each other, the tail's, the fins'). The design's attack is the whole design's own at the same pull with flat strips (`ref`), so the whole plane's trim is every strip flat. Newton with a line search, in a generator that yields after each call of the lattice's air (`job`, `solve`, `work`).
- **The strips on the rigid lattice** (`bend`): each spar's tip turns about its root, as the step turns the spar's rest direction, and a strip panel's normal turns as its square's own normal does. `tools/strip_posed.js` shows that the live air on a plane posed that way agrees to a part in a thousand.
- **The keeper** (`proc/keeper.js`): `K[20..23]` is each surface's trim angle, its angle with no finger on it. A cruise starts with home's plane's trim (`Wn.grow.trim`, from the plant: `F.trim.home`). A finger's pull adds to the trim, within the limit. `K` has 24 numbers, as the snapshot's CPU part had room for, so the snapshot's version stays 24.
- **The log** (`proc/inputs.js`): an input of kind 9 carries a surface and its trim angle. `trimWork` in `proc/main.js` asks for a solve after each read of the structure, runs it in slices (1 ms of a refresh at the most, one call at the least), and puts its four angles into the log at the next step. Not in a replay (the log holds them), not in the accept test (`G.testing`), not at home. Home drops the trim's inputs ahead of it and ends a solve that runs. A solve that finds no balance sends nothing.
- **The view** (`proc/air.js`'s `view`): with the marks, a square whose paper holds nothing is out of the lattice, and one whose paper holds a share pushes with that share.
- **Numbers on the one hull** (rigid, raw angles; the strips take 95%): the whole plane 0. The start plane: tail -0.21 degrees. The left wing's outer bay off: wing +4.84 and -4.84, tail +0.54, fins -2.09. The left wing two bays short (it ends at 0.20 m): wing +9.49 and -9.49, tail +1.46, fins -3.80. A solve: 4 rounds, 29 calls, 5 to 7 ms here.

**The finding** (spec 9.4 has every number; `tools/fly_trim.js` on the CPU step):

- The left wing two bays short, from home. Flat strips: 56 degrees of bank, a spiral at 7.8 m/s with a sink of 4.1 m/s. With the trim: a steady turn at 29 degrees, 5.2 m/s, a sink of 0.85 m/s.
- The whole plane, its left wing's outer bay cut off in flight. Flat strips: 39 degrees, a sink of 1.36 m/s. With the trim: 3 degrees a second after the cut, 10 degrees after 2 s, then a steady turn at 18 degrees with a sink of 0.23 m/s.
- Why: the live wing twists under its strips' load, so the strips have about 6 parts in 10 of their rigid power (the first roll rate at 6 degrees of strip: 33 degrees a second live, 50 rigid). And a lopsided plane with a balanced trim does not hold its bank: a bank grows with a time of about 2 s.
- A study, not in the game (`HOLD=1` in `tools/fly_trim.js`): with the wing's strips also leaning against the bank, 1 degree of strip a degree of bank, the plane two bays short flies at 6.5 degrees of bank with a sink of 0.12 m/s.

**Checks here** (the software GPU and the CPU step):

- `python3 -I build.py b161`: 39 of 39 scripts parse, 53 source files, 0 comments that may hide code. The page has 1,036,064 bytes, sha256 `7ad7b9d5...`.
- `node test/unit.js`: 52 of 52. Six tests are new: the whole plane's trim is flat; the start plane's is the tail alone; a plane with a short left wing bends its left strips down, and its mirror takes the mirror; the strips take 95% within the limit; the sliced solve gives the same angles and sends nothing a second time; the keeper takes a trim input, moves the strip at the flaps' rate, adds a finger's pull, and holds the limit.
- The short test on that page: PASS in 187 s. The big daddy's growth line and the game's plane's line are build 160's, number for number (the accept test's flights fly without the trim). The new line: the whole one hull's trim is every strip flat (1.5e-9 rad at the most); with the left wing's outer bay off: wing 4.84 and -4.84, tail 0.54, fins -2.09 degrees, 29 calls of the lattice's air in 5.0 ms.
- `tools/page_play.js` with `30,150,190,300,420,560 0 -0.24 hold` (the left wing's outer bay cut off, the spider held): the cruise starts with home's trim (tail -0.2 degrees); the whole plane's trim is 0; 40 steps after the cut the strips stand at 4.6, -4.6, 0.5 and -2.0 degrees; the bank is 0.9 degrees there, 2.9 degrees 150 steps after the cut, 8.1 after 270 and 11.3 after 410, with a sink of 0.25 m/s. 7 solves in flight, the longest 7.7 ms in its slices. No page error.
- `tools/page_play.js` with `30,150,190,420,700 0 0.1` (most of the right wing cut off, the super build on): the trim goes to -16.9, 16.9, 2.7 and 5.2 degrees; 270 steps after the cut the plane flies at 6.0 m/s with a sink of 0.67 m/s and 5 degrees of bank (build 160 dived there at 9.8 m/s); she builds the plane whole again by step 706 (218 joins in all), and the trim is 0 again. 16 solves, 48 trim inputs. No page error.
- `tools/page_take.js` with 60 parts: RIGHT. 46 sticks and 14 squares came off at steps 155 to 214, 22 joints went, no stick was damaged, and the plane went from 43.54 g to 39.98 g. After Home the plane was whole again in 75 steps.
- The CPU step (`tools/fly_trim.js`): the flights of the finding above. No glued end broke and no stick snapped in them but the cut's own 9 sticks.
- The whole accept test and the big daddy's part flight did not run here: no kernel and none of the spider's logic changed, and the accept test's flights fly without the trim.

**Build 160 on the phone** (one run in the Claude app, 2026-12-15): only the pace failed, at 98.8%. The line on the game's plane was right within 0.9 um, so the swept frame counts as right on the phone's GPU (spec 14.4).

**What the phone decides at build 161**: no kernel changed. The accept test's flights fly without the trim, so its lines must read as build 160's. One line is new: the trim's solve on the phone's CPU, with its time. In play: a cruise, and a double tap that cuts a wing's end.

## Open call for Tony (asked in build 161's report)

How the plane holds its wings level:

- A: the trim also reads the flight. While no finger holds the wing, the wing's strips lean against the bank, and the trim walks until the wings stay level. Claude recommends A.
- B: the trim stays a balance, and the player holds the bank.

Notes for A, if Tony calls it. The summary of step s - lag holds the plane's frame (words 20 to 23, a quaternion), its velocity and its angular momentum, and the keeper's logic may read it ("The logic of step s reads the summary of step s - lag, as every trim and helper will"), so a lean and a walk in the keeper replay exactly and need no input. Build 94's rule: a tab in the pilot's hands waits (`port/b94/flight.js`'s `trimWalk`). The lean alone leaves a bank (6.5 degrees in the study), so the walk must take up the rest. Fly it on `tools/fly_trim.js` first. The same reading can hold the attack with the tail and the turn with the fins. Ask before each of these: they change how the plane feels with free strips.

## Tony's calls that wait for their build

1. **"Both"** (his answer to build 159's call): the auto trim, and the hull that grows with the wing. Build 161 built the trim as a balance. Its other half waits for the call above, and then the hull comes.
2. **One smooth growth from one prop to five props and more**, lopsided on the way: "two props with an oddly big wing on one side, and then two props", with the trim holding the plane ("mostly stable"). Today the spider builds each part and then its twin, so her order changes when the second prop comes.
3. **The windows are open to the top**: the 6 paper squares over a window go, and each stick under them that the box does not need for strength. "Frame as needed for strength otherwise open." Told to Tony: built in the step in which the hull grows into the box, since the game's plane has no box yet. In `proc/grow.js` a window section is 3 bays long and one cell tall, in the second row from the bottom on both sides (`wr`); the roof has 2 squares a bay. It changes the big daddy's frame, so the accept test's numbers on the big daddy change with it (rule 14.4).
4. **Turrets on the windows**, "when we get there": the crew phase. Build nothing of it before Tony calls for it.

## Next

The design leads, and the engine learns each thing when the plane needs it (spec 16 holds the road).

1. **By Tony's answer to the call above.** A: the trim reads the flight and levels the wings. B: on to the hull.
2. **The hull that grows with the wing**: a prop that pulls at the front of the keel as it is built (the props' table in `ast`: `airJ` in `particle/frame.wgsl`, `forces` in `test/cpu_air.js`; data that a step kernel reads, so rule 14.4), the prop's weight with it, and a joint's mass that follows its built sticks (today it is the design's). An idea that needs no new kernel: the prop's mount as a part of its own at each place that the nose passes, and the props' table lists each of them. The trim does not slow the small plane (it holds the design's attack: 4.5 m/s against the whole plane's 3.6), so the hull is the mend for that.
3. **The second prop on one side, with its stretch of wing, and then the other side.** It needs the spider's takes in her order (her copy of the plane has no take yet: `apply` builds only; Home must drop the takes that she sent ahead too: `dropAhead` with kind 8 beside kind 7 in `fill`), a frame that holds the shapes, and an order that goes one side first. A lopsided plane needs the wings' hold (the call above): with the balance alone it turns.
4. The grown plane has three tails or more (Tony). The hull grows into the crew box, with its open windows.
5. One generator with a size: each part knows the size at which it comes and the size at which it goes. `growBuild` names sticks by their places. The list `GROW.stages` goes then.
6. The frame grows in flight, when the plane outgrows its frame (`plant` in `proc/main.js` is the plant at home).
7. After a break. Tony's rules: "When damaged it should equalize taking parts off before building back up", and in an emergency the paper comes down on the unhurt side. The tail and the fins must stay.
8. The woods: trees in reach of a flight and their contacts, with no ground.
9. Later, by Tony's calls of build 159: the ground (a take-off and a landing), the bands and the hamster (the pulse and glide phase). Build 94 holds the old game's forms of them (`port/b94/`).
10. The second half of Tony's "C" (no hurry): paper that still flies goes on flying when the spider mends its square.
11. The levels' matrices with the growth's newest parts in them.

## Known limits of build 161

- The auto trim is a balance on the rigid lattice. On the live plane it covers about 6 parts in 10 of a lopsided plane's roll, and it does not hold a bank (the call above).
- The trim follows the structure's reads: after a cut it acts about 0.3 s later, and the bank that came in that time stays.
- At a cruise's start the strips stand flat and move to home's trim at their rate.
- On the big daddy a call of the lattice's air takes 4 ms here, so a slice of the trim's solve is long there. The game's plane is the one hull (0.2 ms a call).
- The growth ends at the whole one hull (0.57 m of span, 84 parts).
- The start plane flies faster than the whole plane (4.5 m/s against 3.6), and it sinks at 0.3 m/s on the whole plane's pull.
- Nothing in play sends a take.
- A joint's mass is the design's from the step in which it comes: half of each of its sticks, built or not.
- The spider's own weight is not in the step. Her state (place, load, charge, the last size) is not in the snapshot. The trim's solve that runs is not in the snapshot either: a way back asks for a new one.
- A part that is cut off and still in the step does not grow again until it left the screen and the step.
- No band, no charge, no throttle, no ground in the cruise: the prop pulls with one steady force.
- The renderer compiles its pipelines again at each plant (the engine does not).
- Only a plane with one hull takes a sweep.
