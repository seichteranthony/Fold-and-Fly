# FOLD → BUILD → FLY: handoff after build 163

Written 2026-12-15 by Claude, for the next session. Read this first, then `docs/FBF_spec.md` (the whole spec: sections 9.1, 9.3, 9.4, 10.2, 14.4, 16 and 17 hold build 163 and Tony's message of 18:58 on the new UI; 9.1, 9.4, 14.4 and 16 hold build 162; 9.4, 14.4 and 16 hold build 161; 9.1, 9.4, 14.4 and 16 hold build 160; 9.1, 14.4 and 16 hold build 159; 5.4, 9.1, 14.4 and 16 hold build 158; 9.1 and 14.4 hold build 157; 5.4, 6 and 9.1 hold build 156).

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
- **It is a crashing and building-back game.** Tony, 2026-12-15: "Don't overthink it ... It's not about stable half planes. It's about excitement." Do not spend builds on a broken plane's steady flight.
- **Take his pictures as pictures, and answer calmly** ("Ok calm down man."). At a turn's start, send the reading in a few lines, so he can correct it. Then do one step, and report it. He answers in the middle of a turn.

## The word "stage"

**There is one matchstick plane. It has no stages of its own.** Tony, 2026-12-15: "There is one matchstick plane stage, that grows smoothly from one prop to two props with an oddly big wing on one side, and then two props ... And it grows on to 5 props and more, in one smooth grow."

- Claude's drift in builds 158 and 159: "the first stage" for the one hull, and "the second stage" for the plane with two props. Do not use these words with Tony.
- The code still says `GROW.stages` (build 94's name). Those are separate designs for the lab and the accept test: the one hull, and build 94's five planes. One design that grows takes their place on the road below.

## Where things are

- `build.py`: `python3 -I build.py b163` makes `build/fold-build-fly_b163.html` from the 38 modules and runs the parse check. `shared/build.js` names the build.
- `shell.html`: the page around the scripts (its buttons, the spider's marker, the speed build's gear).
- `shared/`: the build's name, the constants, the layouts, the physical numbers, the vectors.
- `particle/`: `frame.wgsl` (the step's kernels) and `engine.js`.
- `render/`: `draw.wgsl` and `render.js`.
- `proc/`: the page's logic. `grow.js` makes the designs: the one hull (the game's plane) and build 94's five planes. `grown.js` holds the start plane's image and the growth's order. `spider.js` is the spider. `trim.js` is the auto trim (build 161; build 163: its search for the attack, and a cruise's start), and `keeper.js` holds each surface's trim angle and the wing's lean against the bank (build 162). `main.js` holds `plant`, which makes a design the page's plane.
- `test/`: `cpu_step.js` and `cpu_air.js` (the CPU reference of the step and the air), `accept.js` (the page's own test), `unit.js` (node), `browser.js` (the page's tests in headless Chrome).
- `tools/`: `parse_check.js`, `page_play.js` (the game's own loop in headless Chrome, with pictures), `page_take.js` (parts that come off, and Home), `page_flight.js` (one of the accept test's flights alone), and the lab's studies: `lab_load.js`, `fly_spider.js`, `stab_study.js`, `asym_study.js`, `stage_scan.js`, `stage_study.js` and `fly_stage.js` (a design as a rigid plane at each span of its growth, and its flights on the CPU step with a disturbance or a pull on the controls), and build 161's `fly_trim.js` (a whole or lopsided plane on the CPU step with the keeper's flaps and the auto trim) and `strip_posed.js` (the live air on a plane posed with bent strips, against the rigid lattice), and build 163's `small_planes.js` (small one-hull planes as designs of their own, with the trim).
- `docs/`: the spec, this handoff, the perf spec, Tony's bird doc, and `docs/record/` (the older handoffs).

## How to check a build

1. `python3 -I build.py b163`: the page and the parse check (39 scripts, 0 comments that may hide code). Give the build's own name: `shared/build.js` names the build inside the page, and the argument names the file.
2. `node test/unit.js`: 57 tests of the logic of builds 156 to 163 on the CPU, 6 s.
3. `node test/browser.js build/fold-build-fly_b163.html short`: the GPU against the CPU step on the software GPU, 3 to 5 minutes. It plants the big daddy, runs its checks, plants the game's plane, and runs the growth's check and the auto trim's solve on it. It must end with PASS.
4. `node tools/page_play.js build/fold-build-fly_b163.html OUTDIR 30,220,420,620 -1`: a cruise of the game's plane in the page's own loop with the spider at her own pace, a picture and the numbers at each stop (from build 161 with the bank, the strips' angles and the trim's, from build 162 with the wing's lean, from build 163 with the pitch, the trim's attack and path, the gear's state and a picture of the top buttons), 3 minutes. With `30,150,190,420,700 0 0.1`: a speed build after the first stop and a cut at 0.1 m after the second. With `30,150,190,300,420,560 0 -0.24 hold`: the left wing's outer bay is cut off, and the spider builds nothing after it, so the stops show the auto trim and the wing's lean alone.
5. `node tools/page_take.js build/fold-build-fly_b163.html OUTDIR 60`: the game's own loop with parts that come off (the last 60 parts of a whole plane, one a step), then Home and the way back to the last size, 4 minutes. It ends with RIGHT.
6. `node tools/page_flight.js build/fold-build-fly_b163.html part`: the accept test's part flight alone on the big daddy, 20 to 25 minutes. Run it when the spider's order, the join, the take or Home changes.
- Headless Chrome needs these flags for WebGPU on the software GPU (they are in `test/browser.js`): `--enable-unsafe-webgpu --enable-features=Vulkan --use-angle=swiftshader --use-webgpu-adapter=swiftshader --disable-vulkan-surface --no-sandbox`. Chrome and Playwright's places are two constants at its top.
- The software GPU takes about a second for a step of the big daddy, 0.4 s for a step of the one prop and 0.2 s for a step of the one hull. The CPU step takes 0.11 s for a slot of the big daddy with the air, and 0.02 s for a slot of the one hull.
- A design's study on the CPU, each in a minute or less:
  - `node tools/stage_study.js 'one hull'`: the frame, the start plane, the rings, and the rigid plane's numbers at each ring.
  - `node tools/stage_scan.js '{"half":6,"flat":1,"dih":[6,7,8],"fin":[1],"inc":[4],"T1":[3],"tc":2,"arm":[3],"K":[11],"path":[[4,1],[5,1],[6,1]],"extra":{"sweep":14}}'`: a scan (`extra` goes into the design as it is).
  - `STAGE='one hull' node tools/fly_spider.js 3000`: the growth at the spider's pace. With `1500 2`: a super build from slot 2.
  - `WHOLE=1 NOSPIDER=1 KICK=1.67 STAGE='one hull' node tools/fly_stage.js 1500`: the whole plane with a speed 67% over its trim.
  - `WHOLE=1 NOSPIDER=1 FLAP='20,-20,0,0,1,2' STAGE='one hull' node tools/fly_stage.js 1200`: a pull on the controls (the wing's left and right strips, the tail's, the fins', from second 1 to second 2). Leave `WHOLE` out for the start plane.
  - `LEFT=0.20 node tools/fly_trim.js 2400`: a plane whose left wing ends at 0.20 m, from home, with the auto trim. `TRIM=0`: with flat strips. `CUT='-0.24,240' LAG=36`: the whole plane, cut there after slot 240, with the trim 36 slots after each read. `PULL='0,20,1,2'`: a finger on the wing's left strips, 20 degrees from second 1 to second 2. `START=1`: the start plane. `LEVEL=0`: no lean against the bank. `STAGE` takes a design's numbers as JSON. `HOLD=1` and `COVER=1` are studies, not the game's. Build 163: `START=1 GROW=1 node tools/fly_trim.js 3120` flies the growth at the spider's pace with the trim and the lean (`LAG=40`: the trim 40 slots after each read, as the phone's solve may be); `FLAT=1` starts at the rigid flight with flat strips, as before build 163.
  - `node tools/small_planes.js '[{"half":4,"tailHalf":2,"keel":9,"keelMin":9}]'`: small one-hull planes as designs of their own, with the trim: weight, margin, the least pull that holds the height, speed, glide.
  - `node tools/strip_posed.js`: the live air's moments on a plane posed with bent strips against the rigid lattice's.
- The 83 unit tests up to build 155 and the older lab tools were lost with build 155's source archive, unless Tony still has `fbf_sources_b155.zip` (he did not say).

## Build 163

**As level as the pull allows: the trim finds the wing angle for each size. And the speed build is a gear that starts full.**

Build 162's phone run came with no words, so the next step was the announced one: the hull that grows with the wing. Claude measured first.

- **The finding** (spec 9.4, "How the reading drifted"). Build 159's call named two mends for the fast start plane: the hull that grows (A) and the auto trim (B: "the tail's strips hold a slow flight at each size"). Tony said "Both". Build 161's trim held one wing angle at every size, the whole design's. That was Claude's choice, not B as asked. It kept the small plane at 4.5 m/s with a sink of 0.30 m/s, and it cancelled what a short hull does. Build 161's report said that the trim cannot slow the small plane. That was wrong. Claude told Tony in the middle of the turn, and then built the mend.
- **The trim's attack** (`job` in `proc/trim.js`): the plane flies as level as its pull allows, on its front side, with half of its strips' travel kept free.
  - g is the path's angle at an attack, s its slope with the attack. The front side is where s is `LIFT` = 0.3 at the least. The attack is the lowest at which the plane holds its height there, or else the front side's edge.
  - Over the design's attack the search goes only as far as each surface keeps `FREE` = 0.5 of its travel. So a lopsided plane stays near the design's attack, as in build 162.
  - The search: Newton's step on g, the slopes' line toward the edge, the travel's line toward the free travel's end, the middle when a step leaves the two nearest attacks. `solve` starts at the design's attack. In flight `work` starts at the last solve's attack (`Tr.a`; `reset` takes home's).
  - It reads only the forces on the plane as it stands. On the game's pull the whole plane's trim is still every strip flat.
- **A cruise starts at the trim's own flight** (`start` in `proc/trim.js`, `plant` in `proc/main.js`: `fly.glide`, `fly.trim`, `fly.attack`). The snapshot's version is 26: an older build's saved flight starts new.
- **The speed build** (Tony, 18:58: "Make speed build a gear that spins when it's ready. And start it full."): the button is a gear (`shell.html`, `spiderShow`), with the charge's percent beside it while it charges. It spins when the charge is full, and fast while the run lasts. A new spider's charge is 1 (`make` in `proc/spider.js`).
- **Numbers on the one hull** (rigid, raw angles): the start plane at the edge, keel at 8.16 degrees, tail -4.30 degrees, 3.81 m/s on a path of -0.84 degrees (with flat strips: 4.59 m/s on -4.07). A ring short of whole: level at 6.24 degrees, 3.59 m/s. The left wing's outer bay off: level at 5.46 degrees. Two bays short: the free travel's end at 5.02 degrees, wing 10.51 degrees.

**Flights on the CPU step** (`tools/fly_trim.js`; spec 9.4 has each number):

- The start plane alone: steady at 3.83 m/s with a sink of 0.06 m/s.
- The growth at the spider's pace: 3.4 to 3.9 m/s all the way and about level. With build 162's trim: from 4.59 m/s down to 3.5 m/s, with a sink of 0.1 to 0.3 m/s for 14 s.
- The nose bobs twice in the growth (7 to 1 to 9 degrees of pitch at second 9, 5 to 1.5 to 6 at second 14). Build 162's trim bobbed half as far at the same parts.
- The plane two bays short, from home: level from 4 s on, 3.78 m/s, a sink of 0.10 m/s. The outer bay cut off in flight: it holds its height. The hard cut and the full pull: as build 162.

**Checks here** (the software GPU and the CPU step), on the final page:

- `python3 -I build.py b163`: 39 of 39 scripts parse, 53 source files, 0 comments that may hide code.
- `node test/unit.js`: 57 of 57. New: the start plane's trim at its front side's edge; a plane a ring short of whole on a level path; the same trim from other starts; a cruise's start at the trim's flight. Changed: the lopsided plane keeps half of its strips' travel; the speed build starts full.
- The short test: PASS. The big daddy's start plane is set at 5.76 m/s (each slot within 1.35 um), the game's plane at 3.81 m/s (each slot within 0.61 um). The trim's line holds the start plane's trim now.
- `tools/page_play.js` with `30,220,420,620 -1`: the cruise at 3.82 to 3.88 m/s, a sink of 0.09 m/s at first and none from step 425, the bank within 1.4 degrees, 22 parts built, 24 solves, no page error. The gear is ready at the start; it shows 42% beside a still gear when the charge is 0.42; a click starts the run.
- `tools/page_take.js` with 60 parts: RIGHT (whole again 73 steps after Home).
- The search against a plain scan of the attack on 22 planes: the same attack within a tenth of a degree (the scan's step). On one more plane the scan's own curve was ragged (spec 9.4).
- The whole accept test and the big daddy's part flight did not run here: no kernel changed, and the accept test's flights fly without the trim.

**Build 162 on the phone** (one run in the Claude app, 2026-12-15): only the pace failed, at 98.3%. The game's plane with its ties was within 1.5 um in each slot. So the tied frame counts as right on the phone's GPU (spec 14.4).

**What the phone decides at build 163**: no kernel changed. The accept test's two growth lines have other numbers, since a cruise's set starts at the trim's flight, and they must pass. The trim's line must show the start plane's trim: keel at 8.16 degrees, tail -4.30 degrees, 3.81 m/s on a path of -0.84 degrees. In play: a cruise near 3.8 m/s and about level from the start, the growth, the gear.

## Tony's message of 18:58 (2026-12-15), in the middle of build 163

Spec 9.3 holds his words whole, with Claude's reading. In short:

- **Really soon: an endless flight and a new UI**, in pure HTML and CSS.
  - Throttles: a matchstick poked into the paper, seen from above, its origin in the middle. It tilts up the screen for more pull and down to idle. A free drag between idle and full, a tap to click off and on. Speed scaling: a slow drag needs the whole screen, a flick goes to full.
  - A big straight matchstick for all engines, left of the throttles: "engine target attitude throttle uses engines to trim the glide", with a full detent (it overrides the hamster's manager and the throttles that are off) and an off detent.
  - Dark mode with white and black inverted "for all graphical features". A sun and moon icon at the top center, with a compass around it.
  - Left margin: the altitude as a calligraphic line that loops around the number; the coils run like a barber pole with the climb and the sink. Right margin: the parts on a log scale from 0 to 10000, with two such marks (installed, with the perf max of the boot as its most; and the total).
- **In build 163 already**: the speed build's gear, and its full start.
- **On cuts and trims**: "Don't overthink it, this is a crashing and building back up game ... It's not about stable half planes. It's about excitement." The spider equalizes first after a loss; later the pieces are limited.
- "I'm pretty excited to float around and go from small to big for the first time. Then we will have delight feel, cause what we got ain't much yet."

## Open points for Tony

Asked in build 163's report. His answers shape the next build:

1. What the big matchstick commands. Claude's reading: the path (climb, level, sink), and the engines' pull follows from the trim. The other reading: the pull itself.
2. The right margin's second mark: what "total" counts, and whether both marks ride one scale.
3. What else the endless flight needs in its first form, beside the throttle and a flight that does not end by itself.

## Tony's calls that wait for their build

1. **The new UI and the endless flight** (above; spec 9.3). Next.
2. **"Both"** (his answer to build 159's call): the auto trim is built (161, 162, 163). **The hull that grows with the wing waits**: Claude proposed that in build 163's report, since the trim now does what the hull was for. Tony may say otherwise. Spec 9.1 has the list of small planes with their numbers.
3. **One smooth growth from one prop to five props and more**, lopsided on the way: "two props with an oddly big wing on one side, and then two props". Today the spider builds each part and then its twin, so her order changes when the second prop comes.
4. **The spider equalizes first after a loss**, and then builds the plane that the parts at hand allow.
5. **The windows are open to the top**: the 6 paper squares over a window go, and each stick under them that the box does not need for strength. "Frame as needed for strength otherwise open." Built in the step in which the hull grows into the box. It changes the big daddy's frame, so the accept test's numbers on the big daddy change with it (rule 14.4).
6. **Turrets on the windows**, "when we get there": the crew phase. Build nothing of it before Tony calls for it.

## Next

1. **The new UI and the endless flight** (spec 9.3), in pure HTML and CSS over the canvas.
   - The throttle needs the prop's pull as an input of the step. Today word 19 holds one pull for every prop, and the keeper writes the plant's steady pull there (`Wn.grow.pull`). One prop needs no kernel change. A throttle for each engine needs a pull for each prop: data that `airJ` reads (rule 14.4).
   - The trim's solve already takes any pull (`work`'s third argument). If the big matchstick sets the path, the solve needs the pull as its unknown at a path.
   - Dark mode on the canvas: the renderer's colors (`render/draw.wgsl`), not a step kernel.
   - The altitude: the summary's words 1 to 3 hold the balance point. The parts: the spider's counts. The perf max of the boot (Tony's words) is not measured in the new code yet: spec 9.1 names a predicted maximum from the particle engine's step times.
2. **Props as parts, with the second prop on one side and its stretch of wing, and then the other side.** The props' table in `ast` lists every place where a prop can stand, and a prop pulls only where its joint is built (`airJ` in `particle/frame.wgsl` and `forces` in `test/cpu_air.js` do not look at that today: rule 14.4). It also needs the spider's takes in her order (`apply` builds only; Home must drop the takes that she sent ahead: `dropAhead` with kind 8), an order that goes one side first, and a joint's mass that follows its built sticks.
3. **The spider equalizes first after a loss.**
4. **A trim that knows the spider's next part**, so the nose does not bob when paper lands (spec 9.4).
5. **Tuning that waits**: the rear spar under the trailing stick (`"spars":[1,4]`); a hold on the turn with the fins; the lean's numbers (0.5, 0.5 a second, 6 degrees); `LIFT` and `FREE`.
6. The grown plane has three tails or more (Tony). The hull grows into the crew box, with its open windows.
7. One generator with a size: each part knows the size at which it comes and the size at which it goes. The list `GROW.stages` goes then.
8. The frame grows in flight, when the plane outgrows its frame (`plant` in `proc/main.js` is the plant at home).
9. The woods: trees in reach of a flight and their contacts. The ground (a take-off and a landing), the bands and the hamster (the pulse and glide phase). Build 94 holds the old game's forms of them (`port/b94/`).
10. Paper that still flies goes on flying when the spider mends its square. The levels' matrices with the growth's newest parts in them.

## Known limits of build 163

- The nose bobs twice in the growth, by up to 6 degrees, when paper lands: the trim learns of a part after it stands.
- The trim's solve takes 30 to 160 calls of the lattice's air now (build 161: 29). On Tony's phone a call takes 0.3 ms, and the solve runs in slices of 1 ms a refresh, so a trim can act half a second after its read.
- A plane whose tail cannot hold the design's attack gets no trim: the search starts there.
- The lean holds the wings level, not the heading: a lopsided plane still turns about a degree a second.
- Against a large loss (most of one wing) the strips stand at their limit, and the plane turns and sinks. Tony: that is the game.
- After a fast rebuild the lean still holds what walked on the lopsided plane, and it walks back in some seconds.
- At a cruise's start the strips stand flat and move to home's trim at their rate (a tenth of a second).
- On the big daddy a call of the lattice's air takes 4 ms here, so a solve is long there. The game's plane is the one hull.
- The growth ends at the whole one hull (0.57 m of span, 84 parts).
- Nothing in play sends a take.
- A joint's mass is the design's from the step in which it comes: half of each of its sticks, built or not. So the start plane weighs 38.2 g, where the same plane as a design of its own weighs 37.4 g.
- The spider's own weight is not in the step. Her state (place, load, charge, the last size) is not in the snapshot. The trim's solve that runs is not in the snapshot either: a way back asks for a new one.
- A part that is cut off and still in the step does not grow again until it left the screen and the step.
- No band, no charge, no throttle, no ground in the cruise: the prop pulls with one steady force.
- The renderer compiles its pipelines again at each plant (the engine does not).
- Only a plane with one hull takes a sweep. The swept wing's spanwise sticks are 49.5 mm long, 1.5 mm more than a stick.
