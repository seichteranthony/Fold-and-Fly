# FOLD → BUILD → FLY: handoff after build 167

Written 2026-12-16 by Claude, for the next session. Read this first, then `docs/FBF_spec.md` (the whole spec: sections 6, 9.2, 9.4, 14.4 and 16 hold build 167, each prop's own pull, the engines in the trim and the Hide buttons; sections 5, 6, 9.1, 9.2, 9.4, 14.4 and 16 hold build 166, the plane of hulls, the band spar and the coarse correction's leak; 9.1, 9.2, 9.6, 14.4 and 16 hold build 165, the landing gear and the folded blades; 4.1, 9.2, 9.3, 9.4, 14.4 and 16 hold build 164, the engine, Tony's calls on the UI and the final look; 9.1, 9.3, 9.4, 10.2, 14.4, 16 and 17 hold build 163 and Tony's message of 18:58 on the new UI; 9.1, 9.4, 14.4 and 16 hold build 162; 9.4, 14.4 and 16 hold build 161; 9.1, 9.4, 14.4 and 16 hold build 160; 9.1, 14.4 and 16 hold build 159; 5.4, 9.1, 14.4 and 16 hold build 158; 9.1 and 14.4 hold build 157; 5.4, 6 and 9.1 hold build 156).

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
- The code still says `GROW.stages` (build 94's name). The game's plane is the design `matchstick plane` (build 166: three hulls). The others are separate designs for the lab and the accept test: the one hull, and build 94's five planes.

## Where things are

- `build.py`: `python3 -I build.py b167` makes `build/fold-build-fly_b167.html` from the 40 modules and runs the parse check. `shared/build.js` names the build.
- `shell.html`: the page around the scripts (its buttons, the spider's marker, the speed build's gear button, the throttle, the landing gear's two wheels).
- `shared/`: the build's name, the constants, the layouts, the physical numbers, the vectors.
- `particle/`: `frame.wgsl` (the step's kernels) and `engine.js`.
- `render/`: `draw.wgsl` and `render.js`.
- `proc/`: the page's logic. `grow.js` makes the designs: the matchstick plane (the game's plane: a plane of hulls, build 166), the one hull and build 94's five planes. `frame.js` makes the live structure, with each prop's band spar (`keels`, build 166). `grown.js` holds the start plane's image, the growth's order (`zones`: a hull at a time) and the props that pull (`pulls`: a prop pulls once its band spar is built). `spider.js` is the spider. `motor.js` is the engine (build 164: build 94's rubber motor, its governor and the wind). `trim.js` is the auto trim (build 161; build 163: its search for the attack, and a cruise's start), and `keeper.js` holds each surface's trim angle, the wing's lean against the bank (build 162) and the engine's lever, off switch and band (build 164). `main.js` holds `plant`, which makes a design the page's plane.
- `test/`: `cpu_step.js` and `cpu_air.js` (the CPU reference of the step and the air), `accept.js` (the page's own test), `unit.js` (node), `browser.js` (the page's tests in headless Chrome).
- `tools/`: `parse_check.js`, `page_play.js` (the game's own loop in headless Chrome, with pictures), `page_take.js` (parts that come off, and Home), `page_flight.js` (one of the accept test's flights alone), and the lab's studies: `lab_load.js`, `fly_spider.js`, `stab_study.js`, `asym_study.js`, `stage_scan.js`, `stage_study.js` and `fly_stage.js` (a design as a rigid plane at each span of its growth, and its flights on the CPU step with a disturbance or a pull on the controls), build 161's `fly_trim.js` (a whole or lopsided plane on the CPU step with the keeper's flaps and the auto trim; build 166: `RING=` starts from the plane after that ring) and build 166's `hulls_trim.js` (the rigid trim of the matchstick plane at each ring) and `strip_posed.js` (the live air on a plane posed with bent strips, against the rigid lattice), and build 163's `small_planes.js` (small one-hull planes as designs of their own, with the trim).
- `docs/`: the spec, this handoff, the perf spec, Tony's bird doc, and `docs/record/` (the older handoffs).

## How to check a build

1. `python3 -I build.py b167`: the page and the parse check (40 scripts, 56 source files, 0 comments that may hide code). Give the build's own name: `shared/build.js` names the build inside the page, and the argument names the file.
2. `node test/unit.js`: 78 tests of the logic of builds 156 to 167 on the CPU, 9 s.
3. `node test/browser.js build/fold-build-fly_b167.html short`: the GPU against the CPU step on the software GPU, 3 to 5 minutes. It plants the big daddy, runs its checks, plants the game's plane (the matchstick plane), and runs the growth's check and the auto trim's solve on it. It must end with PASS. When the growth's check fails, its line names the joints past the bound (`R.who`) and the worst slot's.
4. `node tools/page_play.js build/fold-build-fly_b167.html OUTDIR 30,220,420,620 -1`: a cruise of the game's plane in the page's own loop with the spider at her own pace, a picture and the numbers at each stop (from build 161 with the bank, the strips' angles and the trim's, from build 162 with the wing's lean, from build 163 with the pitch, the trim's attack and path, the gear's state and a picture of the top buttons, from build 164 with the engine's lever, band and pull, from build 166 with each prop's band spar and the trim's count of the props that pull), 3 minutes for 620 steps of the start plane; a speed build's stops take longer as the plane grows (9 minutes to step 1200). With `30,150,190,420,700 0 0.1`: a speed build after the first stop and a cut at 0.1 m after the second. With `30,150,190,300,420,560 0 -0.24 hold`: the left wing's outer bay is cut off, and the spider builds nothing after it, so the stops show the auto trim and the wing's lean alone.
5. `node tools/page_take.js build/fold-build-fly_b167.html OUTDIR 60`: the game's own loop with parts that come off (the last 60 parts of a whole plane, one a step), then Home and the way back to the last size. On the matchstick plane it takes 25 minutes (the one hull took 4), so run it in the background with a long time limit. It ends with RIGHT.
6. `node tools/page_flight.js build/fold-build-fly_b167.html part`: the accept test's part flight alone on the big daddy, 20 to 25 minutes. Run it when the spider's order, the join, the take or Home changes.
- Headless Chrome needs these flags for WebGPU on the software GPU (they are in `test/browser.js`): `--enable-unsafe-webgpu --enable-features=Vulkan --use-angle=swiftshader --use-webgpu-adapter=swiftshader --disable-vulkan-surface --no-sandbox`. Chrome and Playwright's places are two constants at its top.
- The software GPU takes about a second for a step of the big daddy, 0.4 s for a step of the one prop and 0.2 s for a step of the one hull. The CPU step takes 0.11 s for a slot of the big daddy with the air, and 0.02 s for a slot of the one hull.
- A design's study on the CPU, each in a minute or less:
  - `node tools/stage_study.js 'one hull'`: the frame, the start plane, the rings, and the rigid plane's numbers at each ring.
  - `node tools/stage_scan.js '{"half":6,"flat":1,"dih":[6,7,8],"fin":[1],"inc":[4],"T1":[3],"tc":2,"arm":[3],"K":[11],"path":[[4,1],[5,1],[6,1]],"extra":{"sweep":14}}'`: a scan (`extra` goes into the design as it is).
  - `STAGE='one hull' node tools/fly_spider.js 3000`: the growth at the spider's pace. With `1500 2`: a super build from slot 2.
  - `WHOLE=1 NOSPIDER=1 KICK=1.67 STAGE='one hull' node tools/fly_stage.js 1500`: the whole plane with a speed 67% over its trim.
  - `WHOLE=1 NOSPIDER=1 FLAP='20,-20,0,0,1,2' STAGE='one hull' node tools/fly_stage.js 1200`: a pull on the controls (the wing's left and right strips, the tail's, the fins', from second 1 to second 2). Leave `WHOLE` out for the start plane.
  - `LEFT=0.20 node tools/fly_trim.js 2400`: a plane whose left wing ends at 0.20 m, from home, with the auto trim. `TRIM=0`: with flat strips. `CUT='-0.24,240' LAG=36`: the whole plane, cut there after slot 240, with the trim 36 slots after each read. `PULL='0,20,1,2'`: a finger on the wing's left strips, 20 degrees from second 1 to second 2. `START=1`: the start plane. `LEVEL=0`: no lean against the bank. `STAGE` takes a design's numbers as JSON. `HOLD=1` and `COVER=1` are studies, not the game's. Build 163: `START=1 GROW=1 node tools/fly_trim.js 3120` flies the growth at the spider's pace with the trim and the lean (`LAG=40`: the trim 40 slots after each read, as the phone's solve may be); `FLAT=1` starts at the rigid flight with flat strips, as before build 163. Build 164: the lab flight has the engine (`ENGINE=0`: the steady pull of builds 156 to 163). `LEVER='8,0;40,1;48,0.58'` sets the throttle at those seconds, `OFF='20,1;30,0'` the off switch, `CHARGE=0.5` the band at the start, and `SOLVES=1` prints the solves that follow the pull.
  - `node tools/small_planes.js '[{"half":4,"tailHalf":2,"keel":9,"keelMin":9}]'`: small one-hull planes as designs of their own, with the trim: weight, margin, the least pull that holds the height, speed, glide.
  - `node tools/strip_posed.js`: the live air's moments on a plane posed with bent strips against the rigid lattice's.
- The 83 unit tests up to build 155 and the older lab tools were lost with build 155's source archive, unless Tony still has `fbf_sources_b155.zip` (he did not say).

## Build 167: each prop's own pull, and the engines help the trim

Tony, 2026-12-16, 07:08, with build 166's phone report: "B." (each prop's own pull first, so the engines help the trim), and "I've got two panels of metrics covering my page. Make them hideable." Claude sent its reading at the turn's start (the engines first, the fins flat), then a measurement that changed it, as a question: A (Claude's pick): the fins first, the engines past the fins' free travel; B: the engines first. No answer came before the build. The build has A.

- **Each prop's own pull** (spec 9.2; `share` in `proc/grown.js` and in `particle/frame.wgsl`'s `airJ`, `forces` in `test/cpu_air.js`). The lever's pull (word 19) is the top pull of every prop. The trim's differential d (-1 to 1) lowers the pull of the props on one side: d > 0 lowers the right props, the rightmost by d and the leftmost not, so the nose turns right; d < 0 the left. A prop between them takes its share by its place along the span (`St.propX`, `St.propOf` in `proc/frame.js`; the air's table holds each prop's place in its fourth number). The step's inputs grew to 44 words (`LAYOUT.step`; the Step struct has `pr`: x is d, from word 40). The keeper holds d in `K[37]` from an input of kind 9 with x 5 (`c[27]`, bit 32 of `c[17]`).
- **The trim's yaw** (spec 9.4; `job` in `proc/trim.js`). The balance's sixth number is the fins, as before. When two props or more pull at different places and the fins reach the end of their free travel, or find no balance, the fins stand at that end and the sixth number becomes d. The fins' side comes from the yaw at the design's attack when there was no balance. d's slope comes from its own side of 0 (`dsg`), because its share has a corner at 0. The trim sends d as its sixth input (`Tr.sent[5]`; `DEPS`, 0.002, is the change that sends it).
- **The measurement behind the order**: with the engines first and flat fins, the left zone (rings 10 to 15) needs d of 0.50 to 0.89 and sinks 0.37 to 0.54 m/s; with the fins first it sinks 0.07 to 0.20 m/s. Lowering a prop's pull costs more than the fins' drag.
- **Where the engines act**: in no ring of the growth, and in no loss tried at the whole design's pull (the fins or the wing's strips take them). At 2.5 times that pull a lost prop needs them: the fins at 10.5 degrees and the strong side's props 5% lower, where the fins alone find no balance. A flight on the CPU step (`STAGE='matchstick plane' RING=16 LEVER='0,1' CHARGE=3 TAKE='632,120' MARK=1 tools/fly_trim.js 1440`): the left prop stops at 1 s, the nose swings 25 degrees, and the plane settles on a heading 17 to 19 degrees off, level at 4.07 m/s with a bank of 6.6 degrees. Build 166's trim in the same flight set the fins past their free travel and still drifted a degree a second.
- **The panels hide**: a Hide panels button in the bottom row hides the metrics' panel at the top (`proc/perf.js`, which then draws nothing) and the status panel, and the page keeps that choice across visits (`localStorage` key `fbf.hidePanels`). The accept report has a Hide report button of its own, and a new report shows again.
- **Lab tools**: `fly_trim.js` takes `TAKE='part,slot'` (a part comes off; `MARK=1` sets its mark to gone instead, since a take leaves a stick under paper, and a keel's sticks are all under paper) and prints d in its solves; `page_play.js` shows each prop's band spar (`spars`) and the trim's `props` and `dif` at each stop.

**Checks here** (the software GPU and the CPU step), on the final page:

- `python3 -I build.py b167`: 40 of 40 scripts parse, 56 source files, 0 comments that may hide code.
- `node test/unit.js`: 78 of 78. New for build 167: the shares, the air's table's places and the CPU's air (100, 80 and 60 mN at d 0.4), the keeper's d and the 44 words (the GPU's Step has 11 vec4s), and the trim's yaw (a lost prop on each side at 2.5 times the level pull: the fins at their free travel's end and d of 0.051 and -0.051; d is 0 on the whole plane and at ring 14).
- The short test: PASS in 188 s. The growth's line runs with d at 0.35: the big daddy's 3 props that pull take 100%, 82.5% and 65%, each slot within 1.40 um; the game's line within 1.28 um.
- The Hide buttons in headless Chrome (`/home` check, not a tool): Hide panels hides both panels, the choice stays after a reload, Show panels brings them back; Hide report and Show report work on a report. No page error.
- `tools/page_play.js` with `30,240,600,900 1` (a speed build after the first stop), 6 minutes: the start plane cruises at its trim (the edge, 1 prop, d 0); the speed build grows the right side, whose keel is whole by step 903 (92.4 g); no page error.

## Build 166: the plane grows up

Tony, 2026-12-15, 21:06, as Claude began the ground: "I feel like we are forgetting the plane growing up." Claude showed him the drift (spec 16), and at 21:11 he chose "A": the plane grows up next, first to the second prop, and the ground waits. His words of 15:12 give the path: "from one prop to two props with an oddly big wing on one side, and then two props ... And it grows on to 5 props and more, in one smooth grow."

- **The plane of hulls** (spec 9.1; the stage `matchstick plane` in `proc/grow.js`: `hulls: [0, 6, -6], reach: 6`; `GAME` in `proc/main.js`). Each hull is the one hull's own: a keel with a prop at its front, a tail, a fin, a gear. The first hangs under the wing's middle, the second under rib 6 (right), the third under rib -6 (left), and each brings 6 bays of wing past its rib. A hull under the swept wing stands back with its rib and hangs on longer posts, so every keel and every wheel stand on one level. The fins have three rows (with one row no lopsided ring had a balance). Whole: 547 joints, 1074 sticks, 392 squares, 123.4 g, a span of 1.14 m, a margin of 0.25, level at 3.60 m/s on 91.2 mN a prop. The start plane is the one hull's: 181 joints, 41.7 g. 986 parts to build. Hulls 4 and 5 (under ribs 12 and -12) are not built.
- **The growth, a hull at a time** (`zones` in `proc/grown.js`): the first hull's own wing (2 rings, a part and its twin), the right zone with the second hull (7 rings), the left zone with the third (7 rings). A hull's joints come by their way along the keel from the middle of the wing's chord (`PACE`: the nose in the first 0.7 of the rings), the tail and the gear with the zone's last ring. A part in a lopsided zone has no twin.
- **A prop pulls once its band spar is built** (spec 9.1; `keels` in `proc/frame.js`, `pulls` and `props` in `proc/grown.js`, `spared` in `particle/frame.wgsl`'s `airJ`, `forces` in `test/cpu_air.js`; the trim counts the props that pull from the read's marks). The band runs along the keel from the prop's hook at the front to the rear hook at the keel's back. So the second prop pulls at ring 9 and the third at ring 16. The first form let a prop pull as soon as its joint came: on the CPU step's growth flight the second hull's prop pulled on a nose of a few sticks, and 40 glued ends of it cracked in 5 s (the earlier whole growth flight stalled at 71 g for 40 s on it). With the band spar the flight from ring 8 (`STAGE='matchstick plane' RING=8 GROW=1 LEVER='0,0.7' CHARGE=3 WHO=1 tools/fly_trim.js 3000`) kept the nose whole: the second prop pulled from about 15.8 s, the trim found level flight on two props at its next read, and the plane flew level from 17.5 s to 25 s at 4.0 m/s with a bank of 2.5 degrees and no new damage.
- **The cost: the right zone grows on one prop** (rings 3 to 9). From ring 7 the trim reaches its strips' free travel there (fins at 18.9 degrees): the plane sinks on a path of 4.4 degrees (0.27 m/s) and turns slowly (12 degrees in 15 s) until the second prop pulls.
- **The stall by zone** (spec 6; `stallByZone` in `proc/air.js`; an interim rule, Claude's): each flat panel takes the stall onset of the plane that its zone makes (18.9, 14.1 and 14.1 degrees).
- **The trim's bank** (spec 9.4): the balance's second unknown is the bank, and the plane flies with no slip (builds 161 to 165: level wings and a slip). The keeper's `K[36]` holds the trim's bank, and the lean holds `K[26] - K[36]`. An input of kind 9 with x 4 is the bank (`c[26]`, bit 16 of `c[17]`). The keeper has 40 numbers, and the snapshot is version 28.
- **The level start** (spec 9.2; `level` in `proc/trim.js`): a cruise starts on the pull that holds the start plane's height (119.2 mN, the lever at 0.71).
- **The wheels in the page**: a disc at every wheel of the frame (6 on the whole plane).
- **The coarse correction's leak** (spec 5, the coarse correction while parts are built; `restrict0` in `particle/frame.wgsl`, `coarse` in `test/cpu_step.js`): a joint that is not in the step gave the coarse correction its small gradient through its rigid row, while `prolong0` gave it none back. On the matchstick plane (366 gone joints at the start) the GPU and the CPU step parted by 27 um. The restriction now skips a gone joint.
- **The accept test**: the trim's clause checks the bank (under 6 degrees) in place of the fins' sign, and the growth's check names the joints past its bound when it fails.

**Checks here** (the software GPU and the CPU step), on the final page:

- `python3 -I build.py b166`: 40 of 40 scripts parse, 56 source files, 0 comments that may hide code.
- `node test/unit.js`: 75 of 75. New for build 166: the three hulls, the start plane, the growth's order, the stall onsets, the whole plane flat, the plane with two hulls level with a bank, a balance at every ring, the level start, the lean against the trim's bank, the trim input's bank, the coarse correction with no gradient from a gone joint, and the band spar (the props that pull at each ring: 1 to ring 8, 2 from ring 9, 3 at ring 16).
- The short test: PASS in 189 s. The big daddy's growth line within 0.8 um in every slot; the matchstick plane: 181 of 547 joints and 41.7 of 123.4 g, set at 3.88 m/s with 119.2 mN, each slot within 0.4 um.
- `tools/fly_trim.js` with `STAGE='matchstick plane' RING=8 GROW=1 LEVER='0,0.7' CHARGE=3 WHO=1` (the CPU step, 3000 slots): on one prop the trim reaches its strips' travel (fins at 18.9 degrees) and the plane sinks 0.27 m/s; the second prop pulls from about 15.8 s, the trim finds level flight on two props, and the plane flies level from 17.5 s to 25 s at 4.0 m/s with a bank of 2.5 degrees. No glued end of the nose cracks. 1 to 4 ends of the tail's end crack while the spider builds it, and she mends them. (`CHARGE=3` is a lab's band of three times the charge, so the band lasts past the prop's start: at the lever 0.7 a full band lasts about 13 s.)
- `tools/page_play.js` with `30,240,900,1050,1200 1` (a speed build after the first stop), 9 minutes: the start plane cruises level at 3.9 m/s. The right keel is whole by step 905 and its prop pulls; the left keel still lacks 18 sticks at step 1205 (112 of 123.4 g). No page error. The speed build's fast growth makes the plane lurch: in this run a bank of 28 degrees at step 905 and a dive at 2.5 m/s at step 1054, with 26 to 29 damaged sticks for the spider to mend; in a run before it, a bank within 21 degrees and no damage at step 1205. The headless page solves the trim only 8 to 11 times in 1200 steps, where the phone solves it far more often. Each stop now shows each prop's band spar (`spars`: its sticks not built, and its front joint) and the trim's count of the props that pull.
- `tools/page_take.js` with 60 parts: RIGHT, in 25 minutes on the matchstick plane. The speed build made the plane whole by step 1769 (1008 parts with the mends, 123.43 g, no damage). 60 parts came off with 18 joints (to 120.06 g, the left side's last ring: the plane then sank 1.46 m/s). After Home the spider built it whole again in 1015 steps, and it flew on at 3.25 m/s with no damage. No page error.

**Build 165 on the phone** (2026-12-16T02:58Z, 205 s): every check passed but the pace, at 99.2% (43 late of 439, 31 GPU waits). Spec 14.4 has it.

**What the phone decides at build 166**: two kernels changed. `restrict0` skips a gone joint (7 buffers, with the pieces' table). `airJ` pulls a prop's joint only while its band spar is built: `spared` reads the spar's sticks from the air's table, after the props' table (still 8 buffers). So every line of the accept test must pass again, the big daddy's too. The game's plane is another frame, so the game's line and the trim's line read new numbers. A saved flight of build 165 does not fit (snapshot version 28). In play: the growth past the first plane, the lopsided right side on one prop, the second prop at the right zone's end, the third at the left zone's end, and the speed build through the whole growth.

## Build 165, the gear

**The wire and wheel gear, and blades that fold.**

Tony, 2026-12-15, 20:20, to build 164's two questions: "1. B  props: blades: each prop has one pair of counter rotating blades (4 surfaces) these increase to 8(16) but for now we will just deal with 2 blade props. More blades is an efficiency gain, more thrust per rotation spent. 2. B". So: (1 B) a prop that is off folds its blades back and drags only a little; (2 B) a wire and wheel gear first, and then the ground.

- **The folded blades**: `PHYS.motor.prop.stopDrag` is 0.003 (build 94: 0.036). The one hull's prop drags 5 to 6 mN when it is off (build 164: 52 to 74 mN). The prop is not drawn yet, so the fold shows only in the drag.
- **The blade rule** (spec 9.2): a prop is one pair of blades that turn against each other, so a prop gives the plane no torque. The motor's `blades: 2` is this prop. More blades come later, and they must give more pull for each turn spent. Build 94's law does not do that yet.
- **The gear** (`gear` in the one hull's stage in `proc/grow.js`; `PHYS.build.gear`; spec 9.6): two wheels on wire one bay ahead of the wing's leading edge, 192 mm apart, 100 mm under the hull, each on three wires; a wire pin under the tail on three wires from the hull's last frame. Wire: steel of 0.6 mm, 2.22 g a meter, its own width in the air, a stick's stiffness and strength. A wheel: 24 mm across, 4 mm wide, 0.3 g at its joint. The gear weighs 2.8 g and stands in the start plane.
  - `stick(a, b, { wire: true })` makes a wire link. `proc/frame.js` gives it its mass, adds the generator's `lumps` (the wheels) to their joints' masses, and returns `wheels`, `pin` and `wheelR`. `proc/lattice.js` gives a wire its own width in the air.
  - **No wire holds on a flap.** The pin's first form held the tail flap's trailing joint and cracked the flap's stick when the trim turned the flap. `low` in the gear's code skips a flap's sticks.
- **The nose is one bay shorter** (`keel: 10`, from 11): it balances the gear's weight. The whole plane: 205 joints, 404 sticks, 46.0 g, margin 0.17, level at 3.48 m/s with the keel at 5.0 degrees on 103.9 mN. The start plane: 173 joints, 40.5 g; on the level pull it flies at the front side's edge (keel 8.2 degrees, 3.88 m/s) with a sink of 0.11 m/s.
- **The motor's match is new**: 13 strands, a prop of 353 mm at up to 16.4 rev/s. Level flight: the lever at 0.60, 6% of the band a second. A cruise starts with the lever at 0.69.
- **On the ground** (from the frame's shape; no ground acts yet): the wheels 140 mm ahead of the balance point, 28% of the weight on the pin, the keel at 6.1 degrees, the prop 23 mm over the ground.
- **The wheels in the page** (`wheelShow` in `proc/main.js`; `.wheel` in `shell.html`): an ink disc with a light hub at each wheel's joint, as the outline of a short cylinder. The renderer draws the wires as sticks.

## Build 164, the engine (no phone run yet)

- **`proc/motor.js`** is build 94's motor (`port/b94/flight.js`): `make` (the strands for twice the glide's drag, the matched prop, the governor's full speed), `torque`, `energy`, `charge`, `turnsAt`, `run` (a prop in a step: its pull, its band's spend), `wind` (the hamster's wind, by the band's energy), `leverFor`.
- **The keeper** (`engine` in `proc/keeper.js`): `K[28]` the lever that the player set, `K[29]` off, `K[30]` the band's turns, `K[31]` the lever as it acts (0.67 a second up, 4 a second down), `K[32]` the pull of the step (N), `K[33]` the prop's speed, `K[34]` the plane's speed along its nose from the summary of step s - lag, `K[35]` 1 while an engine acts. `step` writes the pull to word 19. No kernel changed.
- **Inputs of kind 10** (`proc/inputs.js`): x 0 the lever (y: 0 to 1), x 1 the off switch (y: 1 or 0). `I.c` has 28 numbers (`c[18]` the bits, `c[24]`, `c[25]` the values).
- **The snapshot**: the keeper's 36 numbers, 40 words of CPU state, version 27.
- **The plant** (`proc/main.js`): `fly.motor` (matched to the whole design's glide with flat strips, with the design's bands) and `fly.lever0` (the lever at which a full band pulls the level pull at the start plane's speed). A cruise starts there with a full band.
- **The trim** takes the engine's pull as the newest step took it, and solves again when it moved 2% of a prop's full pull (`PULL_STEP`). `ref` is the design's level flight now, one flight for the design.
- **The throttle** (`shell.html`; `leverShow`, `leverTouch` and `LEVER` in `proc/main.js`): a matchstick poked into the paper, seen from above, in HTML and CSS. A drag moves the lever (the whole screen for a slow finger, times 1 + (speed / 300 px/s) squared, 20 at the most). A tap at standby clicks the prop off, and a tap clicks it on.
- **The one hull's motor before the gear** (build 165's numbers stand above): 26 bands in 13 strands, a prop of 346 mm, a full band of 7.9 J. Full lever: 208 mN at 3.56 m/s. Level flight: the lever at 0.58, 6% of the band a second, 13 s on a full band. The wind: 2% a second at standby or off. So 26 bands do not hold the plane up, as Tony's early game wants.

## Tony's calls on the new UI (spec 9.3 holds his words whole)

- **1 A: the big matchstick commands the path** (climb, level or sink), and the trim sets the engines' pull to hold that path. It is straight, as build 94's lever, left of the throttles, with a full detent (it overrides the hamster's manager and the throttles that are off) and an off detent.
- **2 B: the endless flight has a ground, and the plane crashes on it.** He hopes to rebuild there, to charge his bands and to take off again.
- **The look**: black brush on white paper for the plane and for every UI element, with brown ink and some watercolor earths and greens.
- Throttles: a matchstick poked into the paper, seen from above, its origin in the middle (built for one engine at build 164). Speed scaling. A tap for off and on at idle.
- Dark mode with white and black inverted "for all graphical features". A sun and moon icon at the top center, with a compass around it.
- Left margin: the altitude as a calligraphic line that loops around the number; the coils run like a barber pole with the climb and the sink. Right margin: the parts on a log scale from 0 to 10000, with two such marks (installed, with the perf max of the boot as its most; and the total).
- On cuts and trims: "Don't overthink it, this is a crashing and building back up game ... It's not about stable half planes. It's about excitement."

## Open points for Tony

- Build 167 waits for its phone run (spec 14.4 says what it decides).
- **Asked of Tony mid-turn at build 167, no answer yet**: the yaw's order. A (Claude's pick, in the build): the fins first, the engines past the fins' free travel. B: the engines first, flat fins (the left zone then sinks two to five times faster). If he says B: in `job`, take d as the sixth number first and the fins only past d's end.
- **Next**: the ground under the cruise (his 2 B of build 163), unless Tony says otherwise. He chose step 1 (this build) before it.
- The pace failed on the phone at builds 165 and 166 alone (99.2% and 99.3%). Nothing in these builds was for it.

Notes from the read of the contacts' code, for the ground build: `tterm` in `particle/frame.wgsl` and `test/cpu_step.js` holds a contact's push and its friction (one friction for every contact); `touchJ` finds a joint's planes and leaves free numbers in a joint's count word and in each plane's second word; build 94 had a wheel that rolls along its heading (`PHYS.course.wheel`, 0.08) and grips across it (0.5), a pin at half the frame's friction, and the fast wind within `PHYS.hamster.groundH` (0.25 m) of the ground; the keeper's stop rule and its catch would end a cruise that stands on the strip, so a cruise of the game needs neither.

## Tony's calls that wait for their build

1. **The ground under the cruise** (2 B): the plane on its gear, a crash, the rebuild, the wind on the ground (10% a second), a take-off. Next. The gear is on the plane since build 165.
2. **The big matchstick** (1 A), the margins' two bars, the dark mode, the icon with its compass.
3. **The hull that grows with the wing** gave way to the plane of hulls at build 166 (spec 9.1).
4. **One smooth growth from one prop to five props and more**, lopsided on the way: "two props with an oddly big wing on one side, and then two props". Build 166 grows it to three props. Hulls 4 and 5, and past them, wait.
5. **The spider equalizes first after a loss**, and then builds the plane that the parts at hand allow.
6. **The windows are open to the top.** "Frame as needed for strength otherwise open." Built when the hull grows into the box (rule 14.4: it changes the big daddy's frame).
7. **Turrets on the windows**, "when we get there": the crew phase. Build nothing of it before Tony calls for it.

## Next

1. **The ground under the cruise** (unless Tony's answers change it):
   - Today a cruise starts 3000 m up, and the catch holds a plane before the ground (`P[3]`, the keeper's hold). The step has contacts with the ground and a tree's arms for the throws (spec 5.5). A slot with contacts costs more (the big daddy: 30 ms against 13 ms on the phone).
   - The gear's joints are `St.wheels` (two for each hull) and `St.pins`, with `St.wheelR`. To settle first: how a wheel rolls in the contacts (free along its plane, held across it) and how the pin drags; the wire's own bend and strength under a hard landing (today a wire is as stiff and as strong as a stick); where the cruise starts (spec 9.6: at rest on the strip); and what ends a flight.
   - The wind on the ground is `engine`'s fourth argument (`ground`), which is false today.
2. **The stall onset of the plane as it stands** (it waited from step 1), **a joint's mass that follows its built sticks**, then **the prop as a part of its own** (it is not drawn yet), then **hulls 4 and 5**, and the windows when a hull grows into the box.
3. **A band for each engine**: the band's spend that follows each prop's share, and the bands that a hull loses with its spar (spec 9.2).
4. **The big matchstick** (1 A), the margins' bars, the dark mode, the icon with its compass.
5. **The spider equalizes first after a loss.** A trim that knows the spider's next part.
6. **Tuning that waits**: the lopsided right zone on one prop (fins at their stops from ring 7); the rear spar under the trailing stick; a hold on the turn with the fins; the lean's numbers; `LIFT` and `FREE`; the throttle's feel (`LEVER`); the gear's numbers; a law in which more blades give more pull for each turn.
7. One generator with a size. The frame that grows in flight. The woods. The bands that a player owns, and the hamster's arrival and picture. Paper that still flies when its square is mended. The levels' matrices with the growth's newest parts.
## Known limits of build 167

- No ground: a flight with an empty band glides down from 3000 m. The gear only hangs there.
- **One lever and one band for every prop**: the lever's pull is each prop's top, the trim's differential lowers the props on one side, and the band's spend follows neither the props' count nor their shares.
- **The engines help the trim only past the fins' free travel.** In the normal growth they never act. A lost prop at a strong pull is where they act.
- **The right zone grows on one prop**: from ring 7 the trim's strips reach their free travel, and the plane sinks about 0.27 m/s and turns slowly until the second prop pulls at ring 9.
- **A spar that loses a stick to a part that leaves stops its prop** until the spider builds it back. A cracked, snapped or severed stick does not stop it.
- The stall rule by zone is interim: each flat panel takes the onset of its zone's plane.
- A joint's mass is the design's from the step in which it comes. The prop comes with its band spar, and it is not drawn.
- The growth ends at three hulls (986 parts). Hulls 4 and 5 are not built.
- Under the trim more throttle gives a faster level flight, not a climb. To climb, the player pulls the tail up.
- The hamster is not drawn, and his walk and his weight are not in the step.
- The nose bobs when paper lands: the trim learns of a part after it stands.
- The trim's solve takes 30 to 180 calls of the lattice's air, in slices of 1 ms a refresh (up to about 270 when the engines help): a trim can act half a second after its read.
- A plane whose tail cannot hold the design's attack gets no trim.
- The lean holds the wings at the trim's bank, not the heading. Against a large loss the plane turns and sinks. Tony: that is the game.
- At a cruise's start the strips stand flat and move to home's trim at their rate.
- The spider's state (place, load, charge, the last size) is not in the snapshot. The trim's solve that runs is not in it either.
- The renderer compiles its pipelines again at each plant.
- A wire has a stick's stiffness and strength. A wheel's own drag is not in the air.
