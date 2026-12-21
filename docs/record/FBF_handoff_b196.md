# FOLD → BUILD → FLY: handoff after build 196

Written 2026-12-18 by Claude, for the next session. Read this first, then `docs/FBF_spec.md` (the whole spec: sections 5.7, 14.4 and 16 hold build 196: the sweep's tries on each joint's energy change from the step itself, the 6 by 6 blocks in 9 vec4s, and the profile's study pipelines first; sections 5.7, 6, 14.4 and 16 hold build 195: `airG` and `airK` a workgroup a panel, the profile's studies, and the solve's two rounds kept; sections 5.7, 6, 14.2, 14.4 and 16 hold build 194: the pace line flies a cruise, the sweep's own 2 KB array, and `airG` and `airK` read eight panels at a time; sections 5.7, 6, 14.4 and 16 hold build 193: the pace, the sweep's lengths one at a time and the air's table column by column; sections 5.2, 9.1, 14.4 and 16 hold build 192: the spider skips paper that would peel again; sections 5.2, 14.4 and 16 hold build 191: the zip, a square's pull shared by the seams that still hold it; sections 5.2, 5.4, 14.4 and 16 hold build 190: overspeed, and new dice for each build; sections 5.4, 9.1, 14.4 and 16 hold build 189: the spider rebuilds a part that bent as a whole, and 5.4 holds the finding on the mend's jolt and the study of the sets that came before it; 5.7, 9.6, 14.4 and 16 hold build 188: each piece takes its own length on the coarse correction's line, so a lone joint slides by its friction, and the end's per-piece kernels launch a workgroup for 64 joints; 5.7, 9.6, 14.4 and 16 hold build 187: each piece takes its own rigid correction, the accept test's debris check, and the findings on a toppling piece and a lone joint that skates; 5.2, 5.7, 9.6, 14.4 and 16 hold build 186: a stick or a wire snaps past 60 N of push, a sliding friction with no room stays in the coarse correction's gradient, and the finding that debris slides on the floor; 5.7, 14.4 and 16 hold build 185: the coarse correction holds each friction with its stiffness; 5.5, 5.7, 14.4 and 16 hold build 184: the tree's contact heights, the contact check's hit set 1 mm short by every stick, and the finding on the coarse correction's friction; 5.5, 5.7, 9.5, 14.4 and 16 hold build 183: where the crumpled plane's weight went and the end's rigid correction, the floor's height from the place's high and low parts, the follow view across a set, and the tree's contact heights; 5.2, 5.5, 8.2, 9.5 and 14.2 hold build 182; 3.5, 8.1, 8.2, 9.5 and 14.2 hold build 181). The handoffs before build 196 are in `docs/record/`.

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
- **The accept test is where he sees the physics** (2026-12-16, 23:00 to 23:14): every check shows on the screen (a slow check as a slideshow), its flights run at real time with no time dilation (the game keeps its own), live, never recorded, on the game's current plane. "We're not here to polish the tests to perfection btw. I just gotta see the crashes."

## The word "stage"

**There is one matchstick plane. It has no stages of its own.** Tony, 2026-12-15: "There is one matchstick plane stage, that grows smoothly from one prop to two props with an oddly big wing on one side, and then two props ... And it grows on to 5 props and more, in one smooth grow."

- Claude's drift in builds 158 and 159: "the first stage" for the one hull, and "the second stage" for the plane with two props. Do not use these words with Tony.
- The code still says `GROW.stages` (build 94's name). The game's plane is the design `matchstick plane` (build 166: three hulls; build 168: five hulls; build 171: one plane with four booms and one tailplane). The others are separate designs for the lab and the accept test: the one hull, and build 94's five planes.

## Where things are

- `build.py`: `python3 -I build.py b185` makes `build/fold-build-fly_b185.html` from the 43 modules and runs the parse check. `shared/build.js` names the build.
- `shell.html`: the page around the scripts (its buttons, the spider's marker, the speed build's gear button, the throttle, the landing gear's two wheels).
- `shared/`: the build's name, the constants, the layouts, the physical numbers, the vectors.
- `particle/`: `frame.wgsl` (the step's kernels) and `engine.js`. Build 175: `tdecide` gives a slot of h that touches implicit Euler's weights and the levels' kind 8, and the dispatch's uniform `Disp` is 192 bytes (`DSIZE`). Build 170: `masJ` and its table `jms` (each joint's mass from its built parts, in a step that goes home, leaves, builds or takes).
- `render/`: `draw.wgsl` and `render.js`.
- Build 196: `linkD`, `lenD` and `airDE` in `particle/frame.wgsl` (the sweep's tries on the energy change from the step: `linkAt` and `lenE` are gone, and the sweep's links no longer give the energy at the joint's place), `mul9` (a 6 by 6 block in 9 vec4s, for `mulv`, `mulr` and `mult`, and `wcol`'s reads of P0), `f32block`'s 9 numbers a part in `particle/engine.js` (with the levels' steps in 9 vec4s a block), and the profile's study pipelines built before its timings (`test/accept.js`'s `profile`).
- Build 195: `airG` and `airK` a workgroup a panel (their dispatches `Air.N` workgroups), the pipeline constant `STUDY` in `sweep` (1: the study ends after the lanes' links, 2: after the joints' steps; 0, the game's, runs it all), `F.engine.study(E, k, constants)` (a kernel's pipeline with other constants, for the profile alone), and the profile's two studies (`test/accept.js`'s `profile`: the sweep's first and last colors cut short, and the cycle's parts).
- Build 194: the sweep's own workgroup array `wsw` (2 parts, 2 KB; the shared `wk` keeps 7 parts for the rigid correction's kernels and the air's sums), `airG` and `airK` with eight reads at a time, the air's table in rows again (as build 192), and the accept test's pace flight as a cruise (`runTest`: `G.K[1] = 3` and the cruise's touch at step 1; the line prints the top pip that the flight ran, `topPip`).
- Build 193: the sweep's passes in `particle/frame.wgsl` (`lenOf`, `lenE`, `pickAt` and the workgroup counter `wopen`; `lensE` and `pickLen` are gone), and the profile's sweep colors (`test/accept.js`'s `profile`). Its air table by columns went back at build 194.
- Build 185: `wtan` in `particle/frame.wgsl` (the coarse correction's friction rows before each round's gradient), the rows of kind 2, `yt` and `yn` (17 vec4s more at yb's end), `crowsAll` (every row) beside `crows` (the normals, the summary's count), and `coarseG` (the round's gradient at D.a.x 1 leaves a marked friction out); `particle/engine.js`: `wtan` and the slot `gradC` in each round; `test/cpu_step.js`: `coarse`, `coarseCols` and `coarseAt` (the unit test's look); `tools/parse_check.js` flags a comment that holds a key with a list, a list's end or a dispatch.
- Build 184: `fromCap` and `capRel` in `particle/frame.wgsl` (a height over a capsule from the place's high and low parts; `axisPt` is gone, and `faceOut` takes the way from the axis), `setShort` in `test/accept.js` (the contact check's hit 1 mm short of the arms by every stick), and `test/cpu_step.js` gives `segSeg` out.
- Build 183: the end's rigid correction (`rowX`, `rsum`, `rsolve`, `rdz`, `pick`'s mode 2 and `lineW`'s rigid length in `particle/frame.wgsl`, the slots `rigidPick` and `rigidW` and 7 dispatches after the final sweep in `particle/engine.js`; `rigidEnd`, `rigidMove`, `rigidNewton`, `rigidRows` and `along` in `test/cpu_step.js`), `touchJ`'s floor height from the place's high and low parts, `proc/world.js`'s scene in f32, and `proc/nav.js`'s velocity window that stops at a set. The `ctl` buffer's words 11 to 15 are new (the rigid move: the shift, the turn, the middle, and its line's two sums), and `ctl[3].w` holds the rigid length.
- Build 182 rewrote `proc/rig.js` (the drone camera) and `proc/pacer.js`'s slot rule (the credit from the GPU's timestamps), and changed `proc/slowmo.js`'s guess (the cut). `tools/dive_test.js` takes `JS` (the slow motion's least kind) and prints the balance point's speed in its trace. `tools/cam_timeline.js` takes `CRASH` (the crash's depth for the camera).
- Build 181's new modules: `proc/clock.js` (rewritten: the scale between the pips, the slow motion's depth, the count of the slots in the GPU's queue), `proc/slowmo.js` (the one rank's guess and the hold), `proc/rig.js` (the crash camera's pole), `proc/opts.js` (the options panel), and in `proc/pacer.js` the GPU's work in flight (`room`, `sent`, `answered`) and the fixed rates. The summary holds 36 words (9 vec4s) from build 181: words 25 to 35 are new (spec 5.7's layout: `shared/layout.js`).
- `proc/`: the page's logic. `grow.js` makes the designs: the matchstick plane (the game's plane: a plane of hulls, build 166; five hulls from build 168; the crew hull from build 169: the seats, the box and its windows, and the web that leaves; build 171: the booms from short noses (`boomAhead`), one tailplane for a plane of hulls, the cabin's cones, the wing at 3 degrees; build 173: every hull's gear reaches one floor at the gear's pitch; build 174: one wheel under each hull, the first hull's side wheels that leave at level 2 (`swapIn`, `swapOut`), and the booms 4 bays ahead), the one hull and build 94's five planes. `frame.js` makes the live structure, with each prop's band spar (`keels`, build 166) and each part's level (`lvl`, `crewJ`, `crew`: build 169; `levJ` and level 2: build 174), and each part's share of its mass and each joint's own weights (`mshare`, `lump`: build 170). `masses` (build 170) is the rule: each joint's mass from the parts that a set of marks holds. `grown.js` holds the start plane's image (build 171: a later hull's joints in the start plane's half span come with their hull; build 173: a wheel and the pin come with the last joint that their wires hold on to), the growth's order (`zones`: a hull at a time, and from build 169 the crew level as the last ring) and the props that pull (`pulls`: a prop pulls once its band spar is built). `spider.js` is the spider (build 168: of the new sticks, a stick between two joints of the plane first, then one from a joint that two glued sticks hold, then one from a joint that one stick holds; build 169: the crew parts on credit in pops of 5, and the takes of the parts that leave at the crew level; build 171: the crew level waits while a ring under it has a part to build). `air.js`'s `design` (build 169) is the design's own flight at its last level, for the trim's reference and the plant's pull, and its `stallByZone` gives each flat panel its zone's stall onset (build 171: a tail panel takes the outer hull of its corners). `motor.js` is the engine (build 164: build 94's rubber motor, its governor and the wind). `trim.js` is the auto trim (build 161; build 163: its search for the attack, and a cruise's start; build 172: a balance's cold start at the speed at which the air with flat strips lifts the weight), and `keeper.js` holds each surface's trim angle, the wing's lean against the bank (build 162) and the engine's lever, off switch and band (build 164). `main.js` holds `plant`, which makes a design the page's plane.
- `test/`: `cpu_step.js` and `cpu_air.js` (the CPU reference of the step and the air), `accept.js` (the page's own test), `unit.js` (node), `browser.js` (the page's tests in headless Chrome).
- `tools/`: `parse_check.js`, `page_play.js` (the game's own loop in headless Chrome, with pictures), `page_take.js` (parts that come off, and Home), `page_flight.js` (one of the accept test's flights alone), and the lab's studies: `lab_load.js`, `fly_spider.js`, `stab_study.js`, `asym_study.js`, `stage_scan.js`, `stage_study.js` and `fly_stage.js` (a design as a rigid plane at each span of its growth, and its flights on the CPU step with a disturbance or a pull on the controls), build 161's `fly_trim.js` (a whole or lopsided plane on the CPU step with the keeper's flaps and the auto trim; build 166: `RING=` starts from the plane after that ring) and build 166's `hulls_trim.js` (the rigid trim of the matchstick plane at each ring) and `strip_posed.js` (the live air on a plane posed with bent strips, against the rigid lattice), and build 163's `small_planes.js` (small one-hull planes as designs of their own, with the trim), and build 173's `sit_test.js` (a plane set down on a flat floor on its gear, at each size: spec 9.6).
- `docs/`: the spec, this handoff, the perf spec, Tony's bird doc, and `docs/record/` (the older handoffs).

## How to check a build

1. `python3 -I build.py b188`: the page and the parse check (43 scripts, 63 source files, 0 comments that may hide code). Give the build's own name: `shared/build.js` names the build inside the page, and the argument names the file.
2. `node test/unit.js`: 101 tests of the logic of builds 156 to 188 on the CPU, 70 s.
3. `node test/browser.js build/fold-build-fly_b188.html short`: the GPU against the CPU step on the software GPU, on the matchstick plane, 3 to 5 minutes (164 s at build 179, 231 s at build 181, 266 s at build 182, 241 s at build 183, 254 s at build 184, 323 s at build 186, 412 s at build 187 with the debris check, 277 s at build 188, 229 s at build 185). From build 179 each check draws on the screen (a view of its engine) while it runs. A page that does not start leaves it waiting for 10 minutes: first open the page and read its errors (a WGSL word that the language keeps for itself, such as `smooth`, stops every kernel: build 176's first page). It is also the first check that every kernel's buffers bind (the unit tests run no kernel): build 168's first page stopped at its start, since `grwA` read `sqr` and its list in `particle/engine.js` did not have it. It plants the big daddy, runs its checks, plants the game's plane (the matchstick plane), and runs the growth's check, the wheels' check (build 176), the nosedive's check (build 178) and the auto trim's solve on it. It must end with PASS. When the growth's check fails, its line names the joints past the bound (`R.who`) and the worst slot's. From build 169 the flights after a take run until the joint goes (3 slots at the least, `SEARCH` = 8 at the most): the pieces' search takes 1 slot on the big daddy and 4 on the game's plane. From build 170 each growth line also checks each joint's mass on the GPU (1 / its place's w) against the CPU step's in every slot (within 1e-5). The short test skips the throws, so their stands check (build 171: it waits for the GPU's own generation, 5 s at the most) runs only on the phone.
4. `node tools/page_play.js build/fold-build-fly_b188.html OUTDIR 30,220,420,620 -1`: a cruise of the game's plane in the page's own loop with the spider at her own pace, a picture and the numbers at each stop (from build 161 with the bank, the strips' angles and the trim's, from build 162 with the wing's lean, from build 163 with the pitch, the trim's attack and path, the gear's state and a picture of the top buttons, from build 164 with the engine's lever, band and pull, from build 166 with each prop's band spar and the trim's count of the props that pull), 3 minutes for 620 steps of the start plane; a speed build's stops take longer as the plane grows (9 minutes to step 1200). With `30,150,190,420,700 0 0.1`: a speed build after the first stop and a cut at 0.1 m after the second. With `30,150,190,300,420,560 0 -0.24 hold`: the left wing's outer bay is cut off, and the spider builds nothing after it, so the stops show the auto trim and the wing's lean alone.
5. `node tools/page_take.js build/fold-build-fly_b188.html OUTDIR 60`: the game's own loop with parts that come off (the last 60 parts of a whole plane, one a step), then Home and the way back to the last size. On the matchstick plane of three hulls it took 25 minutes (the one hull took 4). With five hulls and the crew hull the speed build alone is about 2100 steps, so expect an hour: run it in the background with a long time limit, or skip it when the take and Home did not change. It ends with RIGHT.
6. `node tools/page_flight.js build/fold-build-fly_b188.html part`: the accept test's part flight alone (on the big daddy until build 178; build 179's accept test plants the matchstick plane, so plant it there first), 20 to 25 minutes. Run it when the spider's order, the join, the take or Home changes.
- Headless Chrome needs these flags for WebGPU on the software GPU (they are in `test/browser.js`): `--enable-unsafe-webgpu --enable-features=Vulkan --use-angle=swiftshader --use-webgpu-adapter=swiftshader --disable-vulkan-surface --no-sandbox`. Chrome and Playwright's places are two constants at its top.
- The software GPU takes about a second for a step of the big daddy, 0.4 s for a step of the one prop and 0.2 s for a step of the one hull. The CPU step takes 0.11 s for a slot of the big daddy with the air, and 0.02 s for a slot of the one hull.
- A design's study on the CPU, each in a minute or less:
  - `node tools/stage_study.js 'one hull'`: the frame, the start plane, the rings, and the rigid plane's numbers at each ring.
  - `node tools/stage_scan.js '{"half":6,"flat":1,"dih":[6,7,8],"fin":[1],"inc":[4],"T1":[3],"tc":2,"arm":[3],"K":[11],"path":[[4,1],[5,1],[6,1]],"extra":{"sweep":14}}'`: a scan (`extra` goes into the design as it is).
  - `STAGE='one hull' node tools/fly_spider.js 3000`: the growth at the spider's pace. With `1500 2`: a super build from slot 2.
  - `WHOLE=1 NOSPIDER=1 KICK=1.67 STAGE='one hull' node tools/fly_stage.js 1500`: the whole plane with a speed 67% over its trim.
  - `WHOLE=1 NOSPIDER=1 FLAP='20,-20,0,0,1,2' STAGE='one hull' node tools/fly_stage.js 1200`: a pull on the controls (the wing's left and right strips, the tail's, the fins', from second 1 to second 2). Leave `WHOLE` out for the start plane.
  - `LEFT=0.20 node tools/fly_trim.js 2400`: a plane whose left wing ends at 0.20 m, from home, with the auto trim. `TRIM=0`: with flat strips. `CUT='-0.24,240' LAG=36`: the whole plane, cut there after slot 240, with the trim 36 slots after each read. `PULL='0,20,1,2'`: a finger on the wing's left strips, 20 degrees from second 1 to second 2. `START=1`: the start plane. `LEVEL=0`: no lean against the bank. `STAGE` takes a design's numbers as JSON. `HOLD=1` and `COVER=1` are studies, not the game's. Build 163: `START=1 GROW=1 node tools/fly_trim.js 3120` flies the growth at the spider's pace with the trim and the lean (`LAG=40`: the trim 40 slots after each read, as the phone's solve may be); `FLAT=1` starts at the rigid flight with flat strips, as before build 163. Build 164: the lab flight has the engine (`ENGINE=0`: the steady pull of builds 156 to 163). `LEVER='8,0;40,1;48,0.58'` sets the throttle at those seconds, `OFF='20,1;30,0'` the off switch, `CHARGE=0.5` the band at the start, and `SOLVES=1` prints the solves that follow the pull. Build 168: `BENDS=1` prints each stick that starts with a bend over 0.5 degrees at its build and each new crack with its stick's age (with `WHO=1`, the damaged sticks at each line). The growth flights: `STAGE='matchstick plane' RING=15 GROW=1 LEVER='0,0.7' CHARGE=3 BENDS=1 node tools/fly_trim.js 2400` (the third hull's last ring, 6 minutes alone), and `RING=21 ... 3600` (the fourth prop's zone end, 9 minutes alone). Build 171: `RING=6 ... LEVER='0,0.7' CHARGE=3 ... 2400` (the right zone on one prop, 191 s) and `RING=30 GROW=1 BENDS=1 ... 600` (the crew level, 53 s).
  - `node tools/small_planes.js '[{"half":4,"tailHalf":2,"keel":9,"keelMin":9}]'`: small one-hull planes as designs of their own, with the trim: weight, margin, the least pull that holds the height, speed, glide.
  - `node tools/strip_posed.js`: the live air's moments on a plane posed with bent strips against the rigid lattice's.
  - `RINGS='0,31' V=10 DIVE=90 node tools/dive_test.js 3` (build 178): the nosedive at those sizes, at V m/s and DIVE degrees under the horizon, for 3 s of game time (`GAP`, `AIR=1`, `TRACE=0.1`). The start plane takes 5 to 30 s, the whole plane 50 to 90 s.
  - `RINGS='0,8,31' node tools/sit_test.js 360` (build 173): the sit test at those sizes of the matchstick plane (`RINGS=all`, or none: every size; `STAGE='one hull'`; `DROP=0.005` from 5 mm; `WHO=1` names the worst sticks; `TRACE=20` prints the contacts, the roll and the energy every 20 slots; `MU` and `KGD` set the floor's friction and scale its stiffness, for a study). Every size of the matchstick plane takes about 9 minutes in two runs side by side. Build 174: the pitch comes from the first hull's first wheel that is built (its side wheels leave at ring 7).
- The 83 unit tests up to build 155 and the older lab tools were lost with build 155's source archive, unless Tony still has `fbf_sources_b155.zip` (he did not say).

## Build 196: the sweep's tries on the energy change from the step; the blocks in 9 vec4s

Tony, 2026-12-18, 06:13: build 195's phone run, with no words (the go for the plan in build 195's report). The pace line read 79.1% of the top pip's 96 slots a second (from 73.4%), 1.27 slots a refresh, the GPU's usual time a step 11.21 ms. The study, the cycle's parts and the air's parts read about 1.8 times slow: the driver built the study's pipelines in the middle of the timings, the GPU sat idle and its clock fell. Their shares hold: the sweep's length passes some 57% of a sweep, the links 9%, and the cycle's levels 1 to 3 about three quarters of the cycle.

- **The energy change from the step** (spec 5.7): on the software GPU each sweep workgroup ran 2.72 passes in the pace line's cruise and 3.06 at home (`scratch/b196/passes.js` on a page with counters in `xc`'s tail, not in the sources). About one try in five failed its first length, on steps of 64 nm and 7 urad at the median: the f32 rounding of the two totals (each link's stretch to an ulp of its length, each turn to an ulp of a quaternion) hid their change. Now each try takes the change itself: `linkD` term by term (the stretch, the tack, each glued end's bend, the twist), the inertia's change and the air's (`airDE`), from the step with no cancellation. A stick's point and a joint's planes (with contacts) still give their change as two totals. On the software GPU every try took the first length (1.00 pass a workgroup), and the GPU came nearer the CPU step in every line.
- **The blocks in 9 vec4s** (spec 5.7): each 3 by 3 part's 9 numbers by columns, one part after the other (`f32block`), for the levels, P0 and its transpose, and one product `mul9` for `mulv`, `mulr` and `mult`. The same sums: a quarter fewer bytes, every number the same.
- **The profile** (spec 14.4): it builds the study's two pipelines before any timing.

**Checks here**:

- `python3 -I build.py b196`: 43 of 43 scripts, 0 comments that may hide code. `node test/unit.js`: 107 of 107.
- The short test: PASS in 297 s with the energy change alone, the GPU nearer the CPU step (at the start 0.097 um after 3 steps against 1.049, the glide 0.170 um against 0.691, the wheels 0.11 um against 1.88, the nosedive 1.05 um against 1.33, and the growth lines' slots up to 0.143 um against 0.837). With the blocks in 9 vec4s too: PASS in 293 s, every line's numbers the same as with the energy change alone.
- The pace line's cruise on the software GPU (`scratch/b193/pace_try.js`, not in the sources): to step 100 with the balance point between 2998.82 and 2999.49 m up, and the replay from a snapshot at step 40 matched bit for bit (0 state words and 0 summary words differ).
- The free profile alone on the software GPU (`scratch/b195/prof_try2.js`): the study and the cycle's parts print, with no page error.

**What the phone decides at build 196**: the sweep's colors and its run with one pass, the cycle with the 9 vec4 blocks, the pace in the cruise, and the profile's study and parts with the GPU's clock up.

## Build 195: the air a workgroup a panel; the profile studies the sweep and the cycle

Tony, 2026-12-18, 00:41: build 194's phone run, with no words (the go for the pace's next step). The pace line read the cruise: 73.4% of the top pip's 96 slots a second (from 62.4%), 1.18 slots a refresh, the GPU's usual time a step 11.60 ms. The step took 9.52 ms in one pass (10.45 at build 193), and the air's chain 0.87 ms (1.25). The sweep's 2 KB array did not change its rounds (0.229 ms for 23 workgroups, 0.082 for 7): past about 7 workgroups each adds some 10 us, so its cost is the work in each workgroup.

- **`airG` and `airK` a workgroup a panel** (spec 6): with eight reads at a time they took 0.24 and 0.30 ms on the phone. Now each panel has a workgroup of 64 lanes: each lane adds every 64th column of the row, and the lanes' sums add up in a tree (`wa`), as `airN` and `airV` do. The sums run in another order, so the air's numbers move in their last digits. On the software GPU these two kernels got slower (14 and 18 ms against 0.4 and 0.8): its workgroup barriers cost much there; on the phone `airN` and `airV`, a workgroup a panel with the same tree, took 0.02 to 0.03 ms (with one body their loops do nothing).
- **The sweep's study** (spec 5.7): `sweep` has the pipeline constant `STUDY` (0 in the game). The profile builds two more pipelines of `sweepF` (`F.engine.study`), cut after the lanes' links (1) and after the joints' steps (2), and times them with the whole one on the first color (23 workgroups) and the last (3). Each cut keeps its work alive through a test the data never passes (a value of 1e30), so the shader drops none of it.
- **The cycle's parts** (`profile`): the cycle's first run, grouped by its dispatch slots: each level's six dispatches (down and up), the top, `wgram`, `wsolve` and `wcomb`, each group alone.
- **One round of the solve** (a study on the CPU step, spec 5.7; `scratch/b195/rounds1.js` with `tools/expect_study.js`, not in the sources): it would save some 3.5 ms a slot, but the wing's first bend no longer rings. The solve keeps two rounds.

**Checks here**:

- `python3 -I build.py b195`: 43 of 43 scripts, 0 comments that may hide code (the check caught one, mended). `node test/unit.js`: 107 of 107.
- The short test: PASS in 277 s. The lines with the air read new last digits within their bands (the glide's farthest joint 0.691 um, from 1.195; each joint's force within 0.094 uN of the CPU's, from 0.093; the growth lines' slots up to 0.755 um, from 0.837), and every other line reads as build 194's.
- The free profile alone on the software GPU (`scratch/b195/prof_try2.js`, not in the sources): the study and the cycle's parts print (their times count for nothing there).

**What the phone decides at build 195**: `airG` and `airK` (and the pace in the cruise), and the two studies, which pick the next step.

## Build 194: the pace line flies a cruise; the sweep in 2 KB; the air reads eight at a time

Tony, 2026-12-18, 00:03: build 193's phone run, with no words. The GPU got faster (a step 10.45 ms in one pass, from 11.39; a sweep 1.12 ms a run, from 1.84; a frame of the flight 11.30 ms of GPU time, from 12.25), but the pace line stayed at 62.4%. Claude's reading at the turn's start: the pace flight waits at home, where the pacer's contact guess holds every refresh to one slot (spec 14.2), so the line could not move. Claude's reading at build 192 (the 62% is the GPU's cost) was wrong. Tony's answer to the question that followed: "Fly the cruise".

- **The contact guess at home** (spec 14.2): `touchSoon` in `proc/main.js` takes the plane's reach (summary word 27, 0.90 m on the matchstick plane) about its balance point. At home the balance point stands 0.49 m over the ground, in front of the tree's fork, so the guess says that a contact may come, and `credit` gives one slot a refresh. `scratch/b193/soon.js` (not in the sources) computes it on the CPU. Every run from build 182 to build 193 ran 1.00 slot a frame, 60 a second against the top pip's 96 (Tony's pip at 80%: 60 / 96 = 62.5%).
- **The pace line flies a cruise** (`runTest`): after home's snapshot, `G.K[1] = 3` and the cruise's touch at step 1 (the input kind 2), as `levelsFlight` starts its cruise; the kicks at steps 120, 400, 700 and 900 stay. The line prints the top pip that the flight ran (`topPip`, read before `G.C.real` goes back to 1; builds 179 to 193 printed 100%), and the usual time a step as a share of real time at that pip's rate.
- **The sweep's own array** (spec 5.7): build 193's profile showed the colors in rounds of about 8 workgroups (3 and 7 workgroups 0.08 to 0.09 ms, 13 0.16 ms, 21 to 23 0.22 to 0.25 ms). Each sweep workgroup held the shared `wk` (7 KB), 4 to a compute unit's 32 KB. Now `wsw` (2 KB): the lanes' shares go up two parts at a time, and each first lane adds each part in order as before; in the passes a lane after the first writes its energy into part 0, the first lane keeps its own (`pickAt`'s `e1`), and part 1's w below 0 marks a joint done. 15 workgroups fit a compute unit by their memory now.
- **`airG` and `airK`** (spec 6): build 193's columns made them slower (0.43 and 0.50 ms, from 0.37 and 0.43): a thread's loop waited for each read, and in rows three reads of four came from the cache. The rows are back (`proc/air.js`, `airX`, `airY`, `airH` and the accept test's lost paper check as at build 192), and each thread reads eight panels before their eight sums, which keep their order.

**Checks here**:

- `python3 -I build.py b194`: 43 of 43 scripts, 0 comments that may hide code. `node test/unit.js`: 107 of 107.
- The short test: PASS in 294 s, with build 193's numbers to the last digit (only the times differ), the lost paper's line too.
- The cruise pace flight, short (`scratch/b193/pace_try.js PAGE 40 100`, not in the sources: the same start as `runTest`'s, to step 100 with a snapshot at step 40): the plane flew at 2998.8 to 2999.5 m, and the replay from step 40 gave the same state and summaries bit for bit, with no page error.

**What the phone decides at build 194**: the pace line in a cruise (the GPU's pace, not the guess's), the sweep's colors in 2 KB, `airG` and `airK`, and every other check as at build 193.

## Build 193: the pace: the sweep's lengths one at a time, and the air's table column by column

Tony, 2026-12-17, 23:17, with build 192's phone run: "B." (the pace first; A was the ground under the cruise). His run passed every line but the pace: 62.3% of the target with no late frame. The phone made one slot a refresh, 60 a second, where his top pip asks 96 (80% of real time), and a slot cost 12.5 ms of the GPU (a step 11.39 ms in one pass, the air's chain 1.13 ms). For 96 slots a second at 60 fps, a slot must cost about 8.5 ms (the pacer fills 85% of a refresh: 14.2 ms, less the draw's 0.7 ms, over 1.6 slots).

- **Where the time went** (build 192's profile, ms a step): the three sweeps 5.5, the two cycles 2.5, the air 1.1, the start 0.7, the turns 0.7, the line 0.6, the touch 0.5, the restriction 0.4, the end 0.3, the gradient 0.2, the prolongation 0.2. The 9 dispatches of the pieces, which return at once, took 0.02 ms together, so a dispatch that does nothing costs some 2 us: the cost is in the kernels, not in their count alone.
- **The sweep's lengths one at a time** (spec 5.7): the sweep worked out each joint's energy at all four lengths of its step for every link, though the first length took in 648,718 of 648,720 tries on the CPU step in free flight (a 240-slot flight of the matchstick plane with a pull of the tail's strips, `scratch/b193/swstat.js` on a copy of the tree with a counter; not in the sources). Now a pass for each length, until no joint of the workgroup waits (`wopen`). The same sums in the same order.
- **The air's table column by column** (spec 6): `airG` and `airK` (0.37 and 0.43 ms) ran a thread a row over the row's 315 columns, so a workgroup's 64 threads read 64 places 5 KB apart at each turn of the loop. Now the pair (k, j) sits at j N + k, so they read neighbors. The same sums in the same order. `airX` swaps its two reads, `airY` and `airH` index by column, and the accept test's lost paper check reads the pair at its new place.
- **The profile** (`test/accept.js`'s `profile`): each color of the first sweep alone (its two pipelines), with its workgroups, and a sweep dispatch that returns at once. On the phone: if a color's time follows its workgroups (23, 22, 22, 21, 13, 7, 3), the sweep is bound by its work or by the workgroups that fit at once; if it stays near the same, each workgroup's own chain of steps sets it.

**Checks here**:

- `python3 -I build.py b193`: 43 of 43 scripts, 0 comments that may hide code. `node test/unit.js`: 107 of 107.
- The short test: PASS in 311 s with the sweep's change alone, and in 309 s with both changes, each with build 192's numbers to the last digit (only the times differ), the lost paper's line too (`airX`, `airY`, `airH`, the snapshot's way back: the solved form bit for bit).
- The ground's profile alone on the software GPU (`scratch/b193/prof_try.js`, not in the sources): the new part prints (the colors' times on the software GPU follow their workgroups, as a CPU runs them).

**What the phone decides at build 193**: the pace (the sweeps' and the air's times in the profile), and every check as at build 192.

## Build 192: the spider skips paper that would peel again

Tony, 2026-12-17, 22:50: build 191's phone run, with no words (the go that build 191's report asked for). His answer of 22:08 set the build: the spider skips paper that would peel again. His run of build 191: the zip held on his GPU; the leave line failed on the squares that left (a loose square that the zip took left the view: 320 where it wanted 319) and on square 400, patched three times and peeled again each time.

- **The paper's flag** (spec 5.2): a square that is not whole, with its four corners on the plane, would peel again when one of its seams, patched now with the dice of its next build and whole, would stand past its limit at its airspeed. `over` (GPU and CPU step) writes the flags from the marks before its seam lets go: `mrk[poffAt(s)]` = `mrk[2 (nS + nQ) + s]` (`E.mrkWords`), `O.poff`; their count in the summary's word 35 (`O.poffN`). None with the air off.
- **A patch of a flagged square does nothing** (`grwS`, `buildPart`).
- **The spider** (`can`: 0 for flagged paper) reads the flags with each read (`proc/main.js`: the read stage holds the marks, the pieces, then the flags; `F.stands.record(mrk, pcs, step, St, poff)`, `Sx.poff`, `S.poff` in `sync`). The watch reads again when the summary's word 35 differs from `Sx.pwant` (the stands' part of a snapshot holds it: the snapshot's version 32). The tools' reads do the same (`lastPoff`).
- **The accept test**: `upload` writes the flags; `saveO` and `loadO` keep them; the overspeed line compares them (GPU against CPU step); the leave line's clause of the squares that left counts the page's leaves of loose squares too.
- **A unit test** (new): a square with a peeled edge flagged at 8 m/s, none whole, a patch of it refused, the spider's `can` 0; at 3 m/s and with the air off no flag, and she patches it.
- `scratch/view/cut_spider.js` takes `SPIDERAT` (the spider waits until that slot, as the leave line's hold) and `PARTS=1` (each part she builds, with the flags' count and the gone joints).

**Checks here**:

- `python3 -I build.py b192`: 43 of 43 scripts, 0 comments that may hide code. `node test/unit.js`: 107 of 107.
- The short test: PASS in 326 s, build 191's numbers, and the overspeed line's flags right (134 of the 136 damaged squares flagged at 8 m/s with the spin; 0 differ on the GPU).
- The leave line's cut on the CPU step (`STAGE='matchstick plane' CUT='0.0048,60' GROW=1 LEAVES=1 SPIDERAT=499 PARTS=1 node cut_spider.js 1100`): the falling half at 7.6 to 8.5 m/s; from slot 524 she built 22 sticks, 10 with a joint (424 gone joints became 414), and no paper, with 7 to 12 squares flagged.
- A dive with the spider (`STAGE='matchstick plane' GROW=1 PULL='2,12,0.5,3' PARTS=1 node cut_spider.js 1500`): she left the flagged squares until the plane slowed, and at slot 595 (no flag) patched squares 424, 388 and 136.

**What the phone decides at build 192**: the leave line (her parts after the cut go to sticks and joins; the loose squares that left count), and the overspeed line's flags on the phone's GPU.

## Build 191: the zip

Tony, 2026-12-17, 21:55, with build 190's phone run: "A." (the zip). Claude showed a drift before the build: as offered, a whole flap strip (3 seams) held its critical seam only to 4.33 m/s, and on the CPU step the start plane lost strips in ordinary flight (4 in 10 s at full lever). Tony's answers of 22:08: a whole strip holds as a whole square, and for build 192 the spider skips paper that would peel again at once. His run of build 190: the overspeed line held on his GPU; the leave line failed because the spider spent all 20 parts in its window on paper (square 400 four times), as the falling half flies past 5 m/s.

- **The zip** (spec 5.2): each seam's limit is times sqrt(held seams / seams when whole) of its square (4, or 3 on a flap's strip). A held seam: its edge not peeled, and its stick neither snapped nor severed. `over` in `test/cpu_step.js` and `particle/frame.wgsl` (`gw`, `g`, `zip`; f32 on both sides).
- **The accept test**: the overspeed line has a fourth slot, every fifth square with one to three edges peeled. Its tie test and its print read the zip.
- **Tools**: `tools/fly_trim.js` prints each seam's limit with the zip, and its square's held seams.
- **A unit test** (new): a square held by its last seam holds to half its limit, so at 4.5 m/s that seam alone lets go; at 4.99 m/s no whole part lets go, strips too. Build 190's overspeed test now counts two seams in all (the second may be the same square's).

**Checks here**:

- `python3 -I build.py b191`: 43 of 43 scripts, 0 comments that may hide code. `node test/unit.js`: 106 of 106.
- The short test: PASS in 305 s, build 190's numbers, and the fourth slot right (square 385 edge 3, held by its last seam, at 3.198 of its limit, on both).
- The CPU step (`tools/fly_trim.js`): the whole plane's dive to about 8.6 m/s (`STAGE='matchstick plane' PULL='2,12,0.5,6'`, 720 slots): 14 seams; squares 2 and 16 flew away, square 17 kept one seam, 135 and 136 kept loose edges. The start plane at full lever (`START=1 LEVER='1,1'`, 1200 slots, up to 4.57 m/s): no seam. In a gentle turn (`START=1 PULL='0,6,1,3'`, up to 5.43 m/s): 4 critical seams on 4 squares, no square lost.

**What the phone decides at build 191**: the overspeed line's fourth slot on the phone's GPU. The leave line still fails until build 192.

## Build 190: overspeed, and new dice for each build

Tony, 2026-12-17, 20:52, with build 189's phone run: "A." (overspeed with new dice, his calls of 2026-12-16, 21:25 to 21:41). His run of build 189: the mend's jolt is gone (6 parts in the leave line's window, all whole, none cracked again), and the view test passes. The leave line failed on its net count of gone joints (-9: her takes freed the fin's top), though a join did bring a gone joint back. Spec 14.4 and 16 hold it.

- **Overspeed** (spec 5.2; `PHYS.build.overspeed`: speed 7 m/s, Tony's number; cap 3 a second, Claude's): while the air acts, a glued seam of the plane lets go when its square's airspeed (the mean velocity of its four corners, less the wind) passes 7 m/s times its seam's dice (a critical seam at 5 m/s, the others at 5.25 to 8.75 m/s). One seam at a time: a charge in whole microseconds of game time (the pieces' header word 8) fills to 1 / cap s, and then the seam most past its limit lets go (the lowest seam on a tie) and the charge empties. Its mark is a peel's bit. Debris keeps its paper.
- **The kernel** `over` in `particle/frame.wgsl`: one workgroup after `press`, then a reduction in the workgroup. `test/cpu_step.js`'s `over(O, dt, air, wind)` after `offs` in `step` (it returns the seam, 4 s + e, or -1; `tr.over`). The slot's time to microseconds is an f32 product rounded half to even on both.
- **New dice for each build** (spec 5.2): each part's count of builds sits after the marks in the marks' buffer (`cntAt(p)` = `nS + nQ + p`; the buffer is twice as long, and the state with it) and in `O.cnt` on the CPU step. `grwS` and `buildPart` add one at each build; a take adds none; home keeps them. `glueShare`, `seamShare`, `FBF.frame.share` and `FBF.frame.seam` take the count: the seed XOR the count times 0x85ebca6b, so a count of 0 rolls as before. `offs` and `offTest` roll the next build's dice (count + 1).
- **The snapshot's version is 31**: a flight saved by build 189 does not load.
- **The accept test**: `upload` writes the counts and the charge; `saveO` and `loadO` keep them. A new line, `overCheck`, in the short run and the whole: one slot of `over` on the GPU against the CPU step (the game's plane at 8 m/s with a spin of 3 rad/s, the charge full, empty, and full with counts on the squares), and `glue0` with `marks` on stick ends with counts of 0 to 4. The leave line counts the joints that came back (gone at its window's start, here at its end) apart from the joints that went.
- **Tools**: `tools/fly_trim.js` prints each seam that overspeed lets go (its airspeed, its limit and its square's peeled edges). `tools/sit_test.js` and `fly_trim.js` read the counts in their dice.
- **Two unit tests** (new): overspeed in a wind of 8 m/s (the charge, the lowest critical seam first, the next 41 slots later; none at 4.9 m/s; nothing with the air off), and the new dice (a count of 0 rolls as before, each mend re-rolls, a square's build re-rolls its seams). The flap spar's test reads the count in its bends.

**Checks here** (the software GPU and the CPU step), on the final page:

- `python3 -I build.py b190`: 43 of 43 scripts parse, 63 source files, 0 comments that may hide code.
- `node test/unit.js`: 105 of 105.
- The short test: PASS in 271 s, the old lines with the same numbers as build 189's, and the new line right: in the three slots of `over` the GPU let go the same seam as the CPU step (square 510 edge 3 at 1.854 of its limit; none with the charge empty, the charge 8333 us on both; square 507 edge 0 with counts), and of the stick ends with counts of 0 to 4 (923 sticks with a broken end) none differ.
- A dive on the CPU step (`STAGE='matchstick plane' PULL='2,12,0.5,6' EVERY=30 node tools/fly_trim.js 720`; the tail at 12 degrees pitches the nose down): to about 8.5 m/s in 6 s, 14 seams let go, one every 41 slots from 1.46 s (5.02 m/s), each a critical seam, on 13 squares; no square flew away. With the tail at -12 degrees the plane climbs instead.
- A study (a copy of the tree in `scratch/b190/tree`, `ZIP=1`): with each seam's limit times the square root of its square's held seams over 4, the same dive lost 3 squares (flap strips: three seams and a free edge) and left 4 more with loose edges.

**What the phone decides at build 190**: the new line of overspeed and the new dice on the phone's GPU, the leave line with its new count, and the pace with one dispatch more a step (195).

## Build 189: the spider rebuilds a part that bent as a whole

Tony, 2026-12-17, 15:27, with build 188's phone report: "The parts leave line? Is this what's causing my tails to stay crooked and the spider keeps repairing nothing or the same thing over and over at the tail?" Claude's answer: the mend's jolt (spec 5.4). A mend gave a stick its glue at the design's angle and length, so the mend of the fin's front post started 41 degrees off with a pull of 814 N, cracked again in the next slot, and cracked the 8 sticks at its lower joint. His A of 15:45 (straighten as the glue sets) was studied on the CPU step: no jolt, but a part that bent as a whole still cracks while each stick straightens on its own path (spec 5.4). No page was built. His A of 16:39: she rebuilds such a part. Spec 16 holds it.

- **The rule** (spec 5.4): the step's own test, with no new number. A stick that is not whole (damaged, or not built) with both joints in the step stands too far off its design when, glued at the design's angle and length, it would break at once: an end's bend past its break bend, the twist past the smaller one, the pull past its grip, or the push past 60 N.
- **The step**: the kernel `offs` (in `particle/frame.wgsl`, after `marks` at each slot's end; one dispatch more a step, 194) gives such a stick the mark 128 (`B_OFF`) and takes it from a stick within its limits. `grwS` does nothing for a marked stick, a mend or a new stick. The CPU step has `offs(O)` after `breaks` in `step`, `offTest(O, k, out)` (each clause's margin: out[0] and out[1] the ends' bends less their break bends, out[2] the twist, out[3] the pull less the grip, out[4] the push less 60 N; past at 0 or more), and `buildPart` refuses a marked stick (the generation still rises, so a read follows).
- **The spider** (`proc/spider.js`): `can` gives 4 for a marked damaged stick, 0 for a marked new stick (it waits: a stick that she took off is a new stick, so she cannot build it again between the same crooked joints), and 0 for paper on a marked stick. `plan` takes the paper squares glued on it first (a square with an edge on the stick that is not peeled), then the stick: the input kind 8, at her walk and the part's work time, with no load and no twin. A take sits in a mend's place in `pick` (kind 1). `offTake` keeps her copy, and `sync` takes it again until a read shows it.
- **The joints come back** by the usual order: a joint that lost all of its sticks goes (the pieces' search), and the join brings it back at its design place once its part has left.
- **The accept test**: `sameMark` leaves a stick's 128 out where the images and the pieces' checks compare marks (the image of a slot holds no `offs`). The touch checks hold each 128 to the CPU step's `offTest`, each clause within its own band (`brkTies` when a clause stands at its edge).
- **Two unit tests** (new): the fin's front post cracked at both ends gets 128 with its foot's joint turned 3 degrees, not at 0.5 degrees (where it mends), and again when its foot pulls out 0.3 mm; a marked stick comes off, the square on it first, with no mend.
- `scratch` scripts (not in the sources): `view/cut_spider.js` (`CRACK='list;slot'`, `LEAVES=1`: a part's leave 120 slots after a piece forms; `CEVERY`: the bends off the design; `DBG`: her trace with the takes) and `where_sticks.js`. The study of the sets is in `b189a` (its copies of `cpu_step.js`, `energy.js` and `phys.js`, with their diffs).

**Checks here** (the software GPU and the CPU step), on the final page:

- `python3 -I build.py b189`: 43 of 43 scripts parse, 63 source files, 0 comments that may hide code.
- `node test/unit.js`: 103 of 103, in 68 s.
- The short test: PASS in 268 s (the page started in 24 s). The tree hit within 0.98 um, the wheels within 1.88 um, the nosedive within 1.33 um, the debris within 0.01 um, the pieces as their own bodies within 0.064 um, the air's objective along the first coarse correction within 1.9e-9, and no break differs at its edge in the touch checks.
- A growth flight on the CPU step (`START=1 STAGE='matchstick plane' GROW=1 DBG=1 node cut_spider.js 2400`, 20 s, no crash): 82 parts built, no stick cracked, and 1 or 2 new sticks waited with the mark between 8.5 s and 9.5 s, each for less than 1.5 s.
- The tail case on the CPU step (`LEAVES=1 STAGE='matchstick plane' GROW=1 BENDS=1 CEVERY=60 CRACK="<the 23 sticks>;60" node cut_spider.js 1800`): she mended 16 small damages and sent 13 takes (6 squares, then 7 of the fin's sticks, one of which was no longer on the plane). The fin's top left as two pieces at slots 784 and 809, and she built it again: at slot 1260 none of the 23 sticks was cracked, the largest bend off the design 0.04 degrees, and no glued end of the plane cracked.

**What the phone decides at build 189**: the part's leave line after the cut (her takes, then the gone joints), and the pace with one dispatch more a step.

## Build 188: each piece takes its own length on the coarse correction's line

Tony, 2026-12-17, 14:30, with build 187's phone report: "A.", build 187's A (the lone joint that skates: find why a joint on its own rises from the floor every few slots, so it slows by its full friction). Spec 16 holds it. With the turn's reading Claude named the cost that build 187 added in free flight (the rigid correction at 0.35 ms a step: 901 workgroups three times a slot) and mended it in the same build, as a separate item.

- **The cause** (spec 5.7): the coarse correction lifted the joint, not its own sweep. The design's levels, and the structure's levels until the game sets new ones (3 s after a read), still hold a lone joint in one cell with the joints that it left. So the plane's coarse correction carried it, up to 0.48 um over the floor, where it has no push and no friction, and the line search took one length for the whole plane.
- **The rule** (spec 5.7): each piece, a lone joint too, takes its own length on the coarse correction's line, as on the end's rigid correction's line since build 187. A lone joint's sweep already set it at its own least objective, so its line keeps it there.
- **The CPU step**: `coarse` ends with `alongPieces(O, x, q, hh, force, st, piecesOf(O, 1))`. `piecesOf(O, least)` gives the labels of the pieces with that many joints that are not gone (`rigidPieces` is `piecesOf(O, 2)`). `alongPieces` takes the force as one number for every piece or as an array by label, and keeps the lengths in `O.lineL` (build 187: `O.rigL`). `along` is gone. The step's trace holds `tr.als` (each round's lengths by label), and `inp.path.als` forces them.
- **The GPU**: `lineP` (and `linePF`, its pipeline for a slot without contacts) writes each term's objective on both lines, `pickP` sums each piece's terms and picks its length on both, and `lineW` moves each joint by its piece's length on both. `lineG`, `lineGF` and `pick`'s coarse branch are gone: `pick` keeps the start. `rsum`, `rsolve` and `pickP` launch a workgroup for 64 joints: `uleaders` marks the labels among the workgroup's joints, and `nextLabel` takes them in turn. The plane's own length still goes to `ctl[3]` (y and z for the rounds, w for the end), and its sums to `ctl[6]` and `ctl[7]` (the rounds) and `ctl[14]` and `ctl[15]` (the end).
- **The accept test**: every check that runs the CPU step on the GPU's own path compares and forces each piece's lengths too: `pfGbuf` copies `pcf`'s pieces' part after a slot (`pickP` keeps each label's lengths in its third vec4: x the line's own, y round 2's, z round 1's, w the end's), `pathOf` reads them, and `samePath` compares them with the step's `tr.als`. The contact checks read `pcf` after each round's `lineW`. Each piece's round length must follow its own rule on its own objective, its objective along the GPU's correction must stand within the bands of the CPU step's exact one (`pieceLineAt`), and the plane's length in `ctl` must equal its own in `pcf`. `sameP` compares each piece's round lengths. The air check cuts its line at the first round's `pickP` (build 187: the second `pick`).
- **A unit test** (new): the start plane's pin with its links snapped slides at 2 m/s on its wheels. It slows at 2.433 m/s^2, within 1% of its friction (a pin drags at half: 2.453 m/s^2), and it never rises over the floor (build 187: 1.66 m/s^2, and 0.020 um over the floor).
- `scratch` scripts (not in the sources): `lone_joint.js` (`LVAT`: the structure's levels at that time, `NOCOARSE`, `LINE`, `SLOTS`), `lone_start.js` and `lone_pin.js` (the lone joint's cases on the start plane), and the lab copy `b188lab` (its switch `labLine`).

**Checks here** (the software GPU and the CPU step), on the final page:

- `python3 -I build.py b188`: 43 of 43 scripts parse, 63 source files, 0 comments that may hide code. The parse check caught one comment of this build that hid a line's code (the step's stop at 'coarse'), before any test ran on it.
- `node test/unit.js`: 101 of 101, in 70 s. New: a lone joint slides to rest at its friction.
- The short test: PASS in 277 s. The tree hit within 0.98 um, the wheels within 1.88 um, the nosedive within 1.33 um, the debris within 0.01 um, the pieces as their own bodies within 0.064 um (3 of 3 slots took the GPU's own lengths of each piece, which the check now compares), the air's objective along the first coarse correction within 1.9e-9.

**What the phone decides at build 188**: the rigid correction's cost (near build 186's 0.03 ms a step in free flight), the rounds' line (near build 187's 0.20 ms), and the splats' and the throws' numbers with lone joints that slow by their friction.

## Build 187: each piece takes its own rigid correction

Tony, 2026-12-17, 13:36, with build 186's phone report: "A.", build 186's A (the end's rigid correction for each piece, so debris slows by its friction from its first slot on the floor). Spec 16 holds it.

- **The rule** (spec 5.7): after the final sweep, in a slot that touches, each piece of two joints or more that are not gone takes build 183's rigid correction on its own (its mass, middle, inertia, gradient sums and contacts), with the sweep's whisker times its joints on its turn's diagonal (a lone stick has a turn to solve). A lone joint takes none. Each piece takes its own length on its own line: the pieces share no link and no contact, so the objective is a sum over them.
- **The CPU step**: `rigidPieces`, `rigidMove` (each piece's move; `O.rig`), `pieceSums` (each piece's objective, or its tie band), `alongPieces` (each piece's length; `O.rigL`, the step's `tr.rls`), `pieceLineAt` (the accept test's look). `rigidRows` and `rigidNewton` take the piece's label (the start's rigid stop passes the plane's, and no whisker). `inp.path.rls` forces each piece's length (an array by label).
- **The GPU**: `rsum`, `rsolve` and `pickP` run a workgroup for each joint; workgroup L acts when joint L is a piece's label (`uleader`, `ujoints`). The buffer `pcf` (binding 49, 12 n + 2 links vec4s, not a part of the state) holds by label: the sums (`pfS`), the move (`pfW`: the shift and the piece's joints, the turn, the middle from joint L), each term's objective along the line (`pfE`: links, then joints; `lineP`), the objective's sums and the length (`pfG`; `pickP`). `lineW` at D.a.x 2 moves each joint by its piece's length. The plane's own still go to `ctl[11]` to `ctl[15]` and `ctl[3].w`. `pick` lost its mode 2 and its `yb`.
- **The accept test**: the contact checks read `pcf` and hold each piece's length to its own rule, its objective along the GPU's correction to the CPU step's exact one (`pieceLineAt`), and its move to the CPU step's from the GPU's places. A new check, the debris (`touchCheck` with `how` 'debris', in the short test too): the nosedive's set with the nose's last 0.12 m cut off, the search to its end, and the structure's levels (`F.engine.setLevels`, so `cut` is found again: `cutAt`). `severCheck` is in `FBF.accept.parts`.
- **Findings** (spec 5.7 and 9.6): a toppling piece spreads the coarse correction's f32 (the plane cut ahead of its pins: a 0.17 um nudge moves the correction by up to 35 um on the CPU step, so the GPU parts by up to 29 um there; the check uses the nosedive's cut instead); a lone joint skates (it lifts off by under a micrometre every few slots and slows at a half to a third of mu g).
- `scratch` scripts (not in the sources): `dive_fast.js` (the fastest joint and its piece over time), `dive_line.js`, `debris_cpu.js` (the debris cases on the CPU step, with the coarse correction's nudge test; `DIVE`, `CUTY`, `NOCOARSE`, `LEV`), `dive_fast3.js` and `lone_joint.js` (the lone joint), `one_check.js` (one check of `FBF.accept.parts` on the software GPU, with a `how`).

**Checks here** (the software GPU and the CPU step), on the final page:

- `python3 -I build.py b187`: 43 of 43 scripts parse, 63 source files, 0 comments that may hide code.
- `node test/unit.js`: 100 of 100. New: a nosedive's pieces come to rest (each piece's middle under 50 mm/s at 1.2 s; the nose's 2.5 g piece at 0.0 mm/s).
- The short test: PASS in 412 s. The tree hit within 0.98 um, the wheels within 1.88 um, the nosedive within 1.33 um, the debris within 0.01 um (each piece's rigid move within 0.000 um, 8 of the nose's corrections each took a length), the snap's and the tack's marks as the CPU step's.

**What the phone decides at build 187**: the splats' and throws' debris at rest, the debris line, and the rigid correction's cost in the ground's profile.

## Build 186: a stick or a wire snaps past 60 N of push

Tony, 2026-12-17, 12:20, with build 185's phone report: "A.", build 185's A (the snap at 60 N, his A of 2026-12-16, 22:54: every stick and wire snaps when its push passes 60 N). Spec 16 holds it.

- **The snap** (spec 5.2): a stick or a wire snaps when its push along its length, k (L - l) at the slot's end, passes `PHYS.build.pushSnap` (60 N), a glued stick and a cracked one alike, with no dice. `brkOf` gives it as `out[7]` (its push less 60 N; every caller's array holds 8 now), `breaks` sets bit 2, and `marks` on the GPU reads it from the World uniform's `s.x` (the uniform is 368 bytes).
- **The wheels' mend** (spec 5.7, a step back that build 185's phone report showed): a friction with no room in the cap stays in the round's gradient when it slides past its band in every way it has (`slides`: a wheel's rolling part and side part each), and stays out while it sticks. `wtan`'s lanes mark only the sticking frictions, behind a storage barrier now.
- **The nosedive** (spec 9.6): the start plane at 10 m/s straight down snaps 19 keel sticks and breaks 136 glued ends; the whole plane snaps 22 sticks, with fewer glued ends, fewer pieces and a far smaller energy rise than build 185.
- **The finding: debris slides on the floor** (spec 9.6): the nose's piece (2.5 g, 3 joints) slides at 1.4 to 1.5 m/s for 3 s on the CPU step, where its friction would stop it in 0.3 s. The coarse correction's line takes one length for the whole plane, and the crushed plane's part refuses it; only the main piece has the end's rigid correction. Asked of Tony (A: the rigid correction for each piece).
- `scratch` scripts (not in the sources): `study4.js` (the wheels' states, modes 0, 2, 4 and 5 of build 185's lab copy), `treecheck5.js`, `dive_fast.js`, `dive_fast2.js`, `dive_line.js` (the line's G split between a piece and the rest, on a copy of the tree that exports `G` and keeps each round's turns), and `one_check.js` (one check of `FBF.accept.parts` on the software GPU: `severCheck` is in `parts` now).

**Checks here** (the software GPU and the CPU step), on the final page:

- `python3 -I build.py b186`: 43 of 43 scripts parse, 63 source files, 0 comments that may hide code.
- `node test/unit.js`: 99 of 99. New: a stick or a wire snaps at a push of 61 N and holds at 59 N, and a pull snaps none. Changed: the nosedive now snaps sticks by their push (112 glued ends and 20 snaps in its 0.4 s).
- The short test: PASS in 323 s. The tree hit within 0.98 um (4 breaks, none that differ); the wheels within 1.88 um with the full length in both rounds of 8 of 8 slots; the nosedive within 1.33 um (42 breaks, none that differ); the tack's check squeezes the frame and finds the GPU's snaps as the CPU step's (1554 and 44 sticks).

**What the phone decides at build 186**: the snaps in the throws and the splats, and the wheels' lengths.

## Build 185: the coarse correction holds each friction with its stiffness

Tony, 2026-12-17, 11:27, with build 184's phone report: "A.", build 184's A (fix the coarse correction's friction: try both mends over a set of hits on the CPU step, keep the one that settles best with no energy gain, then build it on the GPU). Spec 16 holds it.

- **The rule** (spec 5.7): each force with its stiffness, or neither. After the first cap contacts' normals, each friction joins the coarse correction as two columns along its plane's tangents at its secant stiffness (`tterm`'s Hs at the places after the round's sweep), the stiffest first, while the cap of 16 has room for both. A friction with no room stays out of the round's gradient.
- **The choice** (spec 5.7, the CPU step, from the same hit states of the three throws and the splat): with the friction's stiffness the coarse correction took its full length most often in all four (14, 21, 57, 10 rounds) and was refused least; the solid throw's slots ended closest to a settled solve (median 553 um, as it was 617, with no friction 594); no mode gained energy that the others did not.
- **On the GPU** (spec 5.7): `wtan` before each round's gradient writes the friction rows (kind 2) after the normals and marks the frictions that stay out; the round's gradient (`gradC`, D.a.x 1) leaves the marked ones out; `wcol`, `wgram`, `wsolve`, `wcomb` and the cycle take every row (`crowsAll`).
- **What it mends**: build 183's deep set (a stick 2.65 mm inside the thin arm, a push of 2190 N) passes the contact check on the software GPU: 2.34 um at the farthest joint in 8 of 8 slots, the first slot's correction 1.77 um from the CPU step's (build 184: 209 um). The unit test: a 0.17 um nudge moves that slot's correction by 0.84 um (build 184: 1.4 to 3.1 mm).
- **The parse check** now flags a comment that holds a key with a list, a list's end or a dispatch: a comment set in a line's middle swallowed a kernel's entry at builds 182, 183 and 185 (the page stops with "Cannot read properties of undefined (reading '0')").
- `scratch` scripts (not in the sources): `study.js` and `study3.js` (the hit states and each mode against a settled solve), on a copy of the tree whose `cpu_step.js` holds the modes (`O.coarseMode` 0 as it was, 1 no friction, 2 the stiffness, 3 with the pushes past the cap out) and `O.roundsN`.

**Checks here** (the software GPU and the CPU step), on the final page:

- `python3 -I build.py b185`: 43 of 43 scripts parse, 63 source files, 0 comments that may hide code.
- `node test/unit.js`: 98 of 98. New: the coarse correction holds each friction with its stiffness.
- The short test: PASS in 229 s. The tree hit within 0.98 um in 8 of 8 slots (slots 7 and 8 now take the full length in both rounds), its rigid moves within 0.000 um, 13 breaks with none that differ; the wheels within 1.01 um; the nosedive within 1.33 um.
- The tree hit from build 183's deep set (a scratch page): 2.34 um in 8 of 8 slots.

**What the phone decides at build 185**: the throws' and splats' new numbers, and the pace in a hit: a slot with frictions runs up to 10 more columns through the cycle (about 0.3 ms a column a round on the phone).

## Build 184: the tree's contact heights, and the tree hit set 1 mm short

Tony, 2026-12-17, 10:43, with build 183's phone report: "A.", build 183's A (the tree hit's precision: the tree's contact heights from the places' high and low parts, then the coarse correction's stages in the hit's first slot). Spec 16 holds it.

- **The tree's contact heights** (spec 5.5): `touchJ` and `touchS` take a height over a capsule from the place's way from the capsule's start, from its high and low parts (`fromCap`), less its nearest point on the axis (`capRel`). So it holds the f32 rounding of a few cm, not of a place (up to 1e-7 m before, 0.08 N a contact at the tree's 827 kN/m). The tree hit's slot 8 rigid move came right.
- **The stages** (spec 5.7): no kernel loses digits on the software GPU. The CPU step's coarse correction from the GPU's own places stands within 1.9 um of the GPU's in the first slot (of 1156 um). The gap came from the input: the coarse correction pulls on each contact's friction without the friction's stiffness, and within its slide band a friction is a stiff spring (mu lambda 2 / eps, eps 2.6 um in a substep of h / 32).
- **The contact check's set** (spec 5.7, `setShort`): build 109's set put the leading edge's joints 1 mm short of the arms' face, and on the matchstick plane stick 283 then started 2.65 mm inside the thin arm: a push of 2190 N, a friction of 1095 N, some 8e8 N/m. There a 0.17 um nudge of the contact's joints moved the coarse correction by 1.4 to 3.1 mm. Now the throw starts 3.76 mm farther back, with every stick 1 mm or more from every capsule.
- **The finding stays** (spec 5.7): with the set 1 mm short the pushes reach tens of N in the later slots, and a 0.17 um nudge moved the correction by up to 30 um (slot 8, 74 N). Two mends were tried on the CPU step: no friction in the coarse correction's gradient, and the friction's secant stiffness as two more columns a contact within the cap of 16 columns. Both take the nudge's swing under 1.1 um. One splat each was not enough to choose (spec 5.7 holds the numbers). Asked of Tony.
- `scratch` scripts (not in the sources): `sens2.js` (the nudges), `set1mm.js` (the set and each slot's swing), `throws.js` (the three throws on the CPU step) and `cyc32.js` (the cycle in f32), with a copy of the tree whose `cpu_step.js` holds `coarseAt`, `O.coarseNoFric`, `O.coarseFric` and `O.coarseCap`.

**Checks here** (the software GPU and the CPU step), on the final page:

- `python3 -I build.py b184`: 43 of 43 scripts parse, 63 source files, 0 comments that may hide code.
- `node test/unit.js`: 97 of 97.
- The short test: PASS in 254 s. The tree hit within 1.14 um in 8 of 8 slots, its rigid moves within 0.001 um, 15 breaks with none that differ; the wheels within 1.94 um; the nosedive within 2.26 um.

**What the phone decides at build 184**: whether the tree hit passes there too. The phone's f32 can still swing the coarse correction in a slot whose friction is stiff.

## Build 183: the crumpled plane comes to rest, and the view stays on a set plane

Tony, 2026-12-17, 07:55, with build 182's phone report: "A", build 182's A (the slide: find where the crushed plane's weight goes, and fix the push that friction uses, so that every crash comes to rest). At 08:08: "Oh there was a wierd thing where the new camera takes a moment to settle. It might be that." (the part's leave check, WRONG in his run). Spec 16 holds both.

- **Where the weight went** (spec 5.5): nowhere. The solve stopped short of it. After its 2 rounds the crumpled plane's vertical gradient summed to 1.95 N of its 2.01 N weight, so the floor's springs held only what the sweeps had pressed into them. The coarse correction, the step's one way to move the whole plane, was refused in every round (its levels hold the rest stiffness: at length 1 the sticks' energy rose 0.363 J). A cap of 64 contacts or levels made again for the structure as it stands left it refused.
- **The end's rigid correction** (spec 5.7): after the final sweep the plane moves as one rigid body to the least objective over rigid moves (8 Newton steps on a shift and a turn, with each contact's push and friction at its moved point, as the start's rigid stop), at the longest length of 1 to 1/16 that does not raise the objective. On the GPU: `rsum`, `rsolve`, `rdz`, then `lineG`, `pick` (mode 2) and `lineW` (7 dispatches with `grad`) in a slot that touches. The CPU step's whole splat (no air): 0.017 m/s at 1.25 s, 0.002 m/s at 1.5 s (build 182: 1.0 m/s at 3 s).
- **The floor's height on the GPU** (spec 5.5): the accept test's new check of the rigid move found the wheels' rigid moves up to 30% off the CPU step's on the same places. Cause: `touchJ` took a joint's height over the floor from its place as one f32 vector, with up to 3e-8 m of rounding, about 1 mN of push a wheel. Now the height is (high - floor) + low, and `proc/world.js` makes the scene's numbers f32 at their source, so the CPU step and the GPU push from the same floor and tree. The wheels' rigid moves now stand about 1 nm from the CPU step's (0.55 um before).
- **The view across a set** (spec 9.5, `proc/nav.js`): the velocity window stops at a jump of more than 2 m. In the part's leave check the window reached back across the set to home, the velocity came out at 360 km/s, and the eye flew off the plane.
- **The finding: the tree's contact heights** (spec 5.5): a height over a capsule still comes from f32 places (3e-8 to 1e-7 m, 0.02 to 0.08 N a contact at the tree's 827 kN/m). The tree hit's slot 8 shows it in the rigid move (7 nm off the CPU step's 267 nm). The tree hit's first slot keeps build 180's gap (the coarse correction's f32 in the hit: 32 um after round 1 on the software GPU, 357 um at the end), and the rigid correction now carries a share of it to 340 joints.
- The accept test's contact check holds the GPU's rigid length to its own rule and to the CPU step's exact objective along it, and its rigid move against the CPU step's from the GPU's own places within 1% and 1 nm (`RIGID_GAP`).

**Checks here** (the software GPU and the CPU step), on the final page:

- `python3 -I build.py b183`: 43 of 43 scripts parse, 63 source files, 0 comments that may hide code.
- `node test/unit.js`: 97 of 97. New: the end's rigid correction (the start plane on its gear, every coarse correction refused, rests with its whole weight by its tenth slot), the follow view across a set (0.17 m at most from the plane), the scene's numbers in f32.
- The short test: FAIL on the tree hit alone (slot 1: 357.53 um at the farthest joint, 340 joints past 5 um; slot 8: the rigid move 7 nm off the CPU step's 267 nm). The wheels within 1.94 um, their rigid moves about 1 nm from the CPU step's; the nosedive within 2.26 um, its rigid moves within 0.5 nm. Everything else right. 241 s.
- The whole plane's splat in the game's own loop on the software GPU: stopped after 186 slots (82 shorter than h), 1545 glued ends, 25 paper edges, the slow motion's guess a cut of 5 parts (depth 0.33). Build 182 on the phone: 642 slots (479).
- The page starts (21 s) and offers the cruise.

**What the phone decides at build 183**: the splats' stop (both should stop sooner, at rest on their whole weight), the throws' new numbers, the part's leave line (the view stays on the plane), the pace with 7 more dispatches in a slot that touches, and the tree hit's line (WRONG, now with most joints past 5 um).

## Build 182: the cut's slow motion, the drone camera, the seams' dice, and the slots by the GPU's time

Tony, 2026-12-17, 03:34, with build 181's phone report: "B.", the camera's second draft ("Cinematic like a game trailer ... Like a drone camera video"), "squares should come of more in crashes" (asked: "Both"), and "One test ran long slipping across the floor slowly" (spec 16 holds every word).

- **The cut's guess** (spec 8.2, `proc/slowmo.js`'s `guess`): the spring's peak force against the sticks across the cut (the rank's side toward the middle, or one stick length into a nose or a tail), each at a glued end's strength. A cut: the parts beyond over 15. A crumple: that share times the hit's energy over the cut's energy (hold^2 / (2 k)). On the matchstick plane: 2 m/s at the tree crumples (depth 0.26), 4 m/s and more cut (depth 1), the splat's nose cuts 5 parts (0.33). The first draft used `PHYS.build.contactTime` against the spring and never cut.
- **The floor off a resting slot** (spec 8.2; `tdecide`, `test/cpu_step.js`'s `step`, `proc/clock.js`'s `C.flat`): the slow motion's least kind holds in a slot with no contact or with an impact. A slot that rests on a contact stays implicit Euler at h.
- **The drone camera** (spec 9.5, `proc/rig.js`, rewritten): the rest springs run all the time, and a move adds offsets that start and end at zero on smootherstep and sin^2 curves. A crash of depth 0.5 or more orbits once over 7 s (a 0.4 rad wobble toward the hit's side, then round the way the plane turns), a lighter one swoops out toward the hit's side and back. The zoom and the dip go with the depth. The look leads to the hit's place. The eye stays 0.08 m over the ground and 0.12 m past the plane's reach. The debris framing waits until the plane has stopped. The crash comes from `proc/slowmo.js` (`FN.crashN`, `FN.crash`).
- **The seams' dice** (spec 5.2; `proc/frame.js`'s `seam`, `particle/frame.wgsl`'s `seamShare`, `PHYS.build.glue.crit` and `critShare`, World words `n.w` and `q.w`): each paper seam's peel energy goes with the square of its own dice, and one seam in 20 is a critical fail at 5/7. A snapped stick already let its paper go.
- **The slots a refresh** (spec 14.2, `proc/pacer.js`): a credit of `allow` slots a refresh, steered by the GPU's timestamps (85% of a refresh), or by late frames where the device has no timestamps.
- **The accept test**: the spin and the kick read the summary's u32 words as floats, and word 25's "none" (0xFFFFFFFF) is a NaN, so build 181 said "finite no" (`sumsFinite` skips the u32 words). A replay from a snapshot now puts the snapshot's newest summary back on the GPU (`engine.restoreSummary`), since `sum1` reads the slot before's balance point for the reaches: build 181's replays differed in 1 or 2 words. The replay line names the summary's word.
- **The finding: the crumpled plane slides** (spec 5.5): after the whole splat, the plane lies on the floor and slides at about 1 m/s for seconds. Its contacts push with a quarter of its weight (0.53 N of 2.01 N), and the friction takes its push from them. More rounds of the solve make the pushes smaller, not larger. The start plane on its gear pushes its whole weight. Not yet found: where the crumpled plane's weight goes. `scratch` scripts are not in the sources: `tools/dive_test.js` with `RINGS=31 V=10 DIVE=90 GAP=0.001 TRACE=0.25` shows the slide.

**Checks here** (the software GPU and the CPU step), on the final page:

- `python3 -I build.py b182`: 43 of 43 scripts parse, 63 source files, 0 comments that may hide code.
- `node test/unit.js`: 94 of 94. New: the pacer's slots a refresh. Changed: the cut's guess, the drone camera (one orbit to 1e-6 rad, at rest behind, the eye over the ground, no jolt).
- The short test: PASS (the paper's peel at square 0's own seam dice, 25.31 degrees, as the CPU step's).
- The solid throw in the page's own loop: the guess a cut (103 parts beyond), the slow motion to 15%, the eye's wobble and sweep with the zoom (pictures in the session's scratch).
- The CPU step's whole splat with the slow motion's least kind at h / 4: no substep after 1 s.
- Not run for build 182: the whole accept test (the phone runs it).

**What the phone decides at build 182**: how the drone camera reads, whether the slow motion's depth fits each throw (the solid throw now goes to 15%), the pace with the credit (in a glide expect about 50% of real time against the 60% pip: the phone's GPU at about 11 ms a slot), whether the splat now stops (its slow motion lets go, but the slide is still there), and the spin, kick and replay lines.

## Build 181: the time's two pips, the hit's slow motion, and the crash camera

Tony, 2026-12-17, 01:40 to 02:07, with build 180's phone report: "C. Fix the terrible judder", the crash camera's target behavior, the slow motion by the time step, and the options (spec 16 holds every message and his answers to Claude's four questions).

- **The judder** (spec 8.1, 9.5): the clock counted each slot that had not answered as h, so in a hit the view's goal ran up to 0.7 m past the stopped plane and back in steps. Now a slot in the queue counts at most twice the slot before (`proc/clock.js`'s `est`), the view's goal lies inside its spring (`proc/nav.js`), and the GPU's queue holds at most a frame of work (`proc/pacer.js`'s `room`). The harness that found it is `tools/cam_timeline.js` (the phone's timeline in node, with the rig: `SLOW=1 BUD=1 node tools/cam_timeline.js`).
- **The time's scale** (spec 3.5, 8.1): game time aims at real time x the scale, which moves between the options' two pips (top: normal play, 60%; bottom: the deepest slow motion, 15%). The accept test's flights take 100% as their top (`C.real`). Build 104's stretch at each substep is gone, in the game too.
- **The hit's slow motion** (spec 8.2, `proc/slowmo.js`): at a hit's first slot the one rank's guess (the energy at the contact against the glue of the rank's sticks, the part beyond if the rank is cut through), the depth the guess over 15, eased in real time, held while the hit lasts. The slots take the least kind h / 2^js (step word 41, `tdecide`).
- **The summary's new words** (spec 5.7): the slot's fastest contact (its joint, its approach, its place, its plane's normal) from `tdecide`, the plane's reach and the debris' reach from `sum1`/`sum2` (a fifth partial). `pieA` writes word 24 alone. The snapshot's version is 30.
- **The crash camera** (spec 9.5, `proc/rig.js`): a pole from the focus with inertia, the action's freshness (zoom, focus toward the hit, a low look at a ground hit), a sweep of about one orbit the way the plane yaws, clearance from the plane's reach, the debris in view, and the props' cut from full.
- **The options** (spec 3.5, `proc/opts.js`, `shell.html`): the Options button, the two pips, Auto / 30 / 60 fps.

**Checks here** (the software GPU and the CPU step), on the final page:

- `python3 -I build.py b181`: 43 of 43 scripts parse, 62 source files, 0 comments that may hide code.
- `node test/unit.js`: 93 of 93. New: the slow motion's ease, the count of a slot in the queue, the one rank's guess, the rig's glide and one orbit, the pips' defaults.
- The short test: PASS in 231 s (the tree hit's slots and contacts as the CPU step's, the nosedive, the wheels).
- The page starts with no error. The solid throw in the page's own loop: the slow motion to 15% at the first contact (the guess 86 sticks), the pole from 3.6 m to 1.7 m, the eye round the fork (pictures in the session's scratch).
- Not run for build 181: the whole accept test (the phone runs it).

**What the phone decides at build 181**: whether the judder is gone, how the crash camera reads, how the slow motion feels at 15%, and the pace with the GPU's work in flight. Every throw line reads new slot counts (the slow motion's slots count as short slots).

## Build 180: the floor's reach, and the camera on springs

Tony, 2026-12-17, 00:19, with build 179's phone report: "A." (mend the floor's reach next), and "there was a moment the camera vibrated on the tree crash test. The camera anchors should be eased so they can never do that." Build 179's pace came back (99.8%); two lines failed (spec 14.4).

- **The floor's reach** (spec 5.5; `touch` and `step` in `test/cpu_step.js`, `touchJ`, `touchS` and `tdecide` in `particle/frame.wgsl`, the list in `particle/engine.js`): after each of the solve's rounds the slot searches its contacts again, on the free move and the solve's own move so far (D.a.x 2; `touchJ` and `touchS` read `xc`). And after an impact's substeps a slot's time grows back at most twofold a slot (`tdecide`, from the last slot's kind; the CPU step's `jr`). The search alone left the joint 29 mm deep (a slot of h has one round left to push it out); both together keep every nosedive's deepest joint under 6 mm. The touch check reads each round's own contacts (`st.cts`).
- **The camera's springs** (spec 9.5; `ease` in `proc/nav.js`, `look` in `proc/main.js`): the point that the view looks at follows the newest summaries' places on a critically damped spring (8 rad/s of game time, exact for a goal on a line through the step), led by the spring's own velocity; the heading follows that velocity's course on its own spring (2 rad/s). A check's view eases its aim the same way (5 rad/s of real time). The lab's shake test (`shake.js` in the session's scratch): the worst hit's frame-to-frame shake 104 mm before, 1.3 mm now; a sudden stop at 5 m/s runs 0.23 m past and comes back.
- **The part flight's window** (`partFlight` in `test/accept.js`): it waits until a part that the spider sends brings a lost joint back (the matchstick plane's half needs its cracked sticks mended first).
- **The tree hit's precision on the phone** (spec 14.4): not changed. Asked of Tony.

**Checks here** (the software GPU and the CPU step), on the final page:

- `python3 -I build.py b180`: 40 of 40 scripts parse, 59 source files, 0 comments that may hide code.
- `node test/unit.js`: 88 of 88.
- The dive set on the CPU step (spec 5.5): no joint deeper than 5.8 mm in any nosedive; the start plane's energy rises 0.1 to 0.6 mJ at most (up to 57 mJ before).
- The short test: PASS in 294 s, the tree hit's slots and contacts the CPU step's (its slot 2 now h / 16), the nosedive within 1.43 um, the wheels within 2.90 um.
- The page starts with no error.
- Not run for build 180: the whole accept test (the phone runs it), and the throws on the software GPU.

**What the phone decides at build 180**: three contact kernels changed and run six dispatches more a slot, so the pace must hold; the throws' and splats' lines read new numbers. The tree hit's first slot will still part ways on the phone (asked).

## Build 179: the crashes on the screen, at real time, on the matchstick plane

Tony, 2026-12-16, 22:54, with build 178's phone report (only the pace failed, at 76.8%): he could not see the crashes, the checks froze his screen, and the test flew "stale planes". His words from 23:00 to 23:50 are in spec 16. Claude first read "stale planes" as old frames on the screen; at 23:33 Tony named it: the big daddy, the outdated plane.

- **The sweep's fourth length** (spec 5.7; `kinkLen` and `kinkOf` in `test/cpu_step.js` and `particle/frame.wgsl`): build 178's secant pass and its two barriers are gone (they cost every slot: the sweep's run 3.99 ms where it took 2.30 ms). The fourth length lies where the first of the joint's contacts' slides turns, when that comes before a quarter of the step, else an eighth. One pass, three barriers, as at build 177.
- **The accept test on the screen**: `made` and `freed` in `test/accept.js` give each check's own engine a view (a light renderer that shares the page's pipelines: `render.create(gpu, E, base)`), and `watch` and `unwatch` show the page's own engine while a check steps it with the loop stopped (the rest, the replay). `main.js`'s `look` draws the newest view with a still camera behind the plane and to its left, at most every 30 ms, one draw in flight. `upload` aims the view where the CPU step's state puts the plane. A check that waits on the CPU shows as a slideshow.
- **Real time in the test's flights** (`proc/clock.js`'s `real`): game time aims at real time, with no 0.6 and no slow motion at an impact (a substep's shortfall stays in the target, so the clock asks more slots of the frame). The pacer reads the clock's steps a second (`FN.pace`). The pace flight keeps the game's clock (it measures the game's pace). The game keeps its clock.
- **The camera on the plane** in the test's flights: the following cam (`FN.follow` while `G.testing`).
- **The matchstick plane** in the whole accept test and the short run (`M.plant(M.GAME)` and `regrow(false)`), where builds 157 to 178 planted the big daddy. The numbers that were the big daddy's: the ring is the wing's first bend (`ringSet`, 0.5 m/s at the tips, any plane; on the CPU step 27.78 Hz and 0.362 of critical, `tools/expect_study.js`), too damped to time well, so the report shows it beside the GPU's and the test holds it to nothing; the spin keeps 99.896% (the test's 99.90%); the flown glide's roll and heading stand against no CPU flight (its pull, its flaps, its stop and no breaks still count). The pieces check's law takes the ring on the plane as it stands (`ringSet(St, keep)`). The tree hit's pressed stop is held to 64 ulps of the largest speed it handles (it was 1e-5 m/s; the matchstick plane's hit stops a joint from 16 m/s within 1.2e-5).
- **The splats** (spec 9.6; the keeper's flight 4, `splatPose`, the flights' sixth): nose first at 10 m/s straight down from 1 mm, no catch, in the game's own loop until it stops: the whole plane after the glides, the start plane at the test's end.
- **The finding: the floor's reach** (spec 9.6): a joint that bounces up finds no floor on its free path, and the solve drives it 37 mm into the floor in one slot of h (the whole plane at 10 m/s straight down from 5 mm on the CPU step; build 178 from 9 mm). Not mended in build 179.
- The lab's scripts for the views (`throwgrab.js`, `look179.js`) and the study's (`dbg_run.js`, `dive_any.js`) are in the session's scratch, not in the sources. `window.__fbf.grab` now also reads a check's view.

**Checks here** (the software GPU and the CPU step), on the final page:

- `python3 -I build.py b179`: 40 of 40 scripts parse, 59 source files, 0 comments that may hide code.
- `node test/unit.js`: 88 of 88.
- The dive set on the CPU step (spec 5.7): the start plane as with build 178; the whole plane at 5 m/s straight down 1013 glued ends (775), at 45 degrees 481 (468).
- The short test: PASS in 164 s, on the matchstick plane: the tree hit within 353 um at the farthest joint (6 joints past 5 um, 9 may), the pressed stop 1.2e-5 m/s within 1.2e-4; the wheels within 2.90 um; the nosedive within 1.43 um; the pieces' law 0.1072 mm on the GPU, 0.1077 mm on the CPU step, -0.0008 mm on the whole plane's levels.
- Frames read back from the software GPU: a check's view (the tree hit), the whole plane's splat (1220 glued ends by its 29th slot, red), and the solid throw with the camera on the plane.
- Not run for build 179: the whole accept test (the phone runs it), `page_play.js`, `page_take.js` and `page_flight.js`.

**What the phone decides at build 179**: the sweep kernel changed, so the pace must come back near build 177's. Every line on the test's plane reads new numbers. The splat lines are new.

## Build 178: the nosedive on a flat floor

Tony, 2026-12-16, 21:23, with build 177's phone report (no words): go on with the nosedive (his order of 08:48). Claude sent the reading at the turn's start. Mid-turn Tony added overspeed (21:25, and his A with its shape at 21:37) and new dice on repair (21:41): both are the next build (spec 16 holds his words and Claude's readings).

- **The test** (spec 9.6; `tools/dive_test.js`): a plane nose first into a flat floor on the CPU step, no air, no catch, no tree, its keel along its path. A unit test runs the start plane straight down at 10 m/s for 0.4 s. The accept test's nosedive line (`touchCheck(G, det, null, 'dive')`, in the full test and the short test) runs the game's whole frame straight down at 10 m/s, 8 GPU slots of the hit against the CPU step's.
- **What it found**: a debris joint (35 mg, a piece on its own) sliding along the floor at 7 m/s, pressed with some 200 N, sank 119 mm under the floor in the whole plane's 10 m/s nosedive, and the run's energy grew to 235 J. Its Newton step ran some 33 m along its slide (the friction's own block has no stiffness along a slide), no halving went down, and it stood where the slot put it each slot.
- **The mend** (spec 5.7; `sweep` and `jointNewton` in `test/cpu_step.js`, `sweep`, `lensE`, `pickLen`, `touches` and `secantGap` in `particle/frame.wgsl`): when no length of Newton's step goes down and the joint touches, it takes the step with its friction's secant stiffness (tterm's `Hs`, the rigid stop's block), halved the same way. On the GPU the lead lane keeps its block (`Tk`), adds the secant's difference, and the lanes weigh four lengths again behind two more barriers. The secant in every step and a step stopped at the slide's closest pass were measured and dropped (the hits' energy rose more in a call).
- **What a nosedive does not do** (spec 9.6): no stick snaps (a flat floor bends none between its joints, and a stick holds any push: a keel stick took 125 to 195 N, past a matchstick's Euler load of 63 to 250 N), nothing big comes off, and little paper peels. The question on sticks under a push is below.
- The study scripts (`nd.js`, `nd2.js`, `dive_dbg.js`, the comparison set `cmp/set.js`) are in the session's scratch, not in the sources.

**Checks here** (the software GPU and the CPU step), on the final page:

- `python3 -I build.py b178`: 40 of 40 scripts parse, 58 source files, 0 comments that may hide code.
- `node test/unit.js`: 88 of 88. New: a nosedive on a flat floor (the start plane straight down at 10 m/s: the deepest joint 3.6 mm under the floor, 144 glued ends broken, no stick snapped, the energy's largest rise in a call 2.6% of the hit's motion).
- The dive set (spec 9.6): the start plane at 5 and 10 m/s, at 45 degrees and straight down, and the whole plane at 5 m/s (both angles) and 10 m/s straight down: finite, no joint deeper than 5.7 mm under the floor, every run's energy falls.
- The sit test (rings 0, 4, 6 and 31) and the drop of 5 mm (rings 0 and 31): as at build 177.
- The short test: PASS in 213 s. The nosedive within 1.43 µm in 8 of 8 slots (16 breaks), the throw's contacts within 0.91 µm (119 breaks, 106 before the mend), the wheels within 2.90 µm, the big daddy and the game's plane as before.
- Not run for build 178: `page_play.js`, `page_take.js` and `page_flight.js`.

**What the phone decides at build 178**: the sweep kernel changed, so every slot's sweeps run new code, and the throws' lines read new numbers. The new nosedive line must pass.

**Asked of Tony with build 178**: should a stick snap under a push? A (Claude's pick): yes, at its Euler load (63 N with both ends free to turn, 250 N with both glued ends holding), with no new number. B: no, a stick holds any push, as today.

## Build 177: the steeper stance

Tony, 2026-12-16, 20:26: "A." (no brakes: every wheel rolls at 0.08, whatever its engine does). Claude sent the reading at the turn's start: build 177 is the steeper stance (Tony's A of 19:25): the main legs longer, so that the keel stands at about 8.5 degrees on the gear; the pins stay; every hull's gear stays on one floor; the check is a takeoff run at full lever on the CPU step.

- **The stance** (spec 9.6; `gear` in `proc/grow.js`): the gear's design numbers hold `stance: 8.5` (the keel's pitch on its gear, degrees) in place of `drop: 100` (the axles under the lower chords, mm). The axles hang where the floor through the pin's tip at that pitch meets their bay (`zw`). The one floor of build 173 takes the same slope. The legs: the outer hulls' wheels 133.3 mm (100.0), the next pair's 144.0 mm (105.9), the middle hull's 154.6 mm (111.9), and the pins of the hulls ahead a little longer (the middle one 72.3 mm, from 62.9). The whole plane 208.0 g (206.0), the start plane 43.8 g (43.3). The one hull has the same stance.
- **The measurement against the plan** (spec 16): the stance alone does not lift the plane. With flat strips the tail comes up at about 1 s, and the plane rolls on its main wheels at 4.9 degrees, at 4.41 m/s, on the floor. With the trim's strips for full lever (the tail at -4.42 degrees, 95% on the strips) the tail stays near the floor, and the plane leaves it at 1.97 s at 4.35 m/s and climbs gently. A negative tail angle holds the tail down.
- **The study's strips broke**: the takeoff study after build 175 set the trim's strips at once, and the glue at a spar's root broke (its break bend is 2.5 degrees). So every tail angle read alike, and a strip that broke on one side turned the plane. The study's runs now move the strips at the flaps' rate. Build 176's stance with the trim's strips still stays on the floor (4.19 m/s), so the call stands.
- **A wheel touches the floor at its axle** (a finding): the contacts hold a joint, so a drawn wheel (12 mm) sinks into the floor by its radius. The stance counts the axles, as the contacts hold them. With the rims on the floor the keel would stand 1.4 degrees steeper.
- The unit tests: the one hull's gear checks the stance at the axles (8.50 degrees) and the prop's clearance (65 mm); the five hulls check the one floor at the design's stance; the wheels' test lets the sideways run pick up a little speed ahead (0.017 m/s), as the plane yaws on its wheels.
- The study scripts (`to.js` with the strips at the flaps' rate, `PITCH`, `UP` and `TAIL`; `drop.js` for the legs; `clear.js` for the props' clearance) are in the session's scratch, not in the sources.

**Checks here** (the software GPU and the CPU step), on the final page:

- `python3 -I build.py b177`: 40 of 40 scripts parse, 57 source files, 0 comments that may hide code.
- `node test/unit.js`: 87 of 87.
- The takeoff runs at full lever (spec 9.6): with the trim's strips the start plane leaves the floor at 1.97 s at 4.35 m/s; with flat strips it stays on the floor at 4.41 m/s, its tail up.
- The sit test at all 32 sizes: the floor holds the whole weight, nothing breaks, the keel stays at 8.5 degrees. Ring 6 tips onto the second hull's tail, as before, and rests after 6 s (0.31 of the break bend). Dropped 5 mm at rings 0, 6, 15 and 31: it lands and rests (0.31 of the break bend at the most).
- The short test: PASS in 181 s. The game's plane (43.8 of 208.0 g) within 0.837 µm, the wheels within 2.90 µm at 8.50 degrees, the big daddy within 1.398 µm.
- Not run for build 177: `page_play.js`, `page_take.js` and `page_flight.js`.

**What the phone decides at build 177**: no kernel changed, and no data's layout. The game's plane is another frame (longer legs, 893 mm more wire), so its growth line and the wheels line read new numbers and must pass.

## Build 176: wheels that roll

Tony, 2026-12-16, 18:44: "A. But consider takeoff." Claude ran a takeoff study on the CPU step with no build (spec 9.6, Takeoff): the start plane is a taildragger at 4.76 degrees on its gear; at full lever and 0.08 on every point it tops out at 4.26 m/s and stays on the floor, where its wing needs about 8.5 degrees. Claude asked how it should leave the ground: A (Claude's pick), the main legs about 33 mm longer for about 8.5 degrees on the gear; B, keep 4.8 degrees and more pull at speed. Tony, 19:25: "A." Claude sent the reading at the turn's start: the wheels roll first (build 176), then the steeper stance (build 177), then the nosedive.

- **The gear's friction** (spec 5.5; `frOf` and `tterm` in `test/cpu_step.js`, `touchJ`, `rollWay` and `tterm` in `particle/frame.wgsl`, `gearKind` in `proc/frame.js`, `roll` in `proc/world.js`): a wheel rolls along its hull with build 94's 0.08 (`PHYS.course.wheel`) and grips across it with the frame's 0.5. The two parts act apart, each rounded off below the slide speed. The rolling way is n x the axle, and the axle is the design's span way turned as the wheel's joint at the slot's start, so a wheel knocked askew rolls askew. A wheel whose axle stands square to the plane grips as the frame. The tail's pin drags at half the frame's friction (0.25). Every other joint and a stick's point on a capsule keep 0.5.
- **The rows** (CPU): each joint plane's row carries its friction (`jfr`: along, across, and the rolling way in the plane's `tangents`); a stick's point carries the frame's (`pfr`). The rigid stop takes each row's own.
- **The GPU**: `touchJ` has two more buffers (`trn` and `sqr`). It writes the joint's frictions in its count word (`yb[yp(j)]`: count, along, across) and each plane's rolling way in the plane's second word (`q`, the way, stiffness). `planeT` and `rstop` (`rowFr`) pass them to `tterm`; `pointT` passes the frame's (`frameFr`). The gear words sit in `sqr` after the flap words: 2 bits a joint, 64 joints a vec4 (`gearOf`). The spars' rows moved after them: `flapRow` in `frame.wgsl`, and the renderer's offset (`cam.a.w`, `c[19]` in `render/render.js`), both from `sqrAt` in `particle/engine.js`. The world's uniform holds the rolling friction at float 86.
- **A word the language keeps**: the first page of build 176 did not start, since its new function was named `smooth`, which WGSL keeps for itself. It is `rounded` now, on the CPU too.
- **The accept test's wheels check** (`touchCheck(G, det, null, 'wheels')`, in the full test and the short test after the game's plane is planted): the game's plane (901 joints, the whole frame) at 4.76 degrees on its 7 wheels and 5 pins, 0.5 mm over the floor, no arms, rolling ahead at 2 m/s and sliding sideways at 0.3 m/s; 8 GPU slots against the CPU step's by the throw's rules. Its own rule: ahead it slows at under 0.2 g, and its slide slows at over 0.2 g.
- The study scripts (`to.js` for takeoff, `dv.js` for the wheel term's derivatives, `roll.js`) are in the session's scratch, not in the sources.

**Checks here** (the software GPU and the CPU step), on the final page:

- `python3 -I build.py b176`: 40 of 40 scripts parse, 57 source files, 0 comments that may hide code.
- `node test/unit.js`: 87 of 87. New: a wheel rolls along its hull and grips across it, and the pin drags (the start plane at 0.5 m/s slows ahead at 1.196 m/s^2, against 1.200 from the frictions and the floor's push; sideways it stops within 0.25 s).
- The wheel term's derivatives (a scratch check over 400 points): the gradient and the block within 1.5e-9 of their sizes.
- A takeoff run at full lever (spec 9.6): the start plane rolls to 4.25 m/s in 3 s (4.26 with the trim's strips) and stays on the floor.
- The sit test (rings 0, 4, 5, 6, 15 and 31) and the drop of 5 mm (rings 0, 6, 15 and 31): as at build 175.
- The short test: PASS in 190 s. The wheels within 3.19 µm in 8 of 8 slots, the plane slowing ahead at 0.127 g and its slide at 0.31 g. The throw's contact check within 0.34 µm, the big daddy and the game's plane as at build 175.
- Not run for build 176: `page_play.js`, `page_take.js` and `page_flight.js`.

**What the phone decides at build 176**: the contacts' kernels changed (`touchJ`, `tterm` and its callers, `rstop`), and the spars' rows moved in `sqr`. The new wheels line must pass, and the throws' lines read as at build 175 (the big daddy has no gear). Build 175's phone run never came, so this run decides build 175's ground step too.

**Asked of Tony with build 176**: build 94's wheel braked. Should a wheel's friction follow its engine? A (Claude's pick, in the build): no, every wheel rolls at 0.08. B: build 94's rule, 0.03 under a running engine and a brake at 0.4 under a stopped one. Tony: A (20:26).

## Build 175: the ground's step

Tony, 2026-12-16, 17:16, with build 174's phone report: "Continue" (the contacts' energy next, as announced). Claude sent the reading at the turn's start: find where the energy comes from with the sit test at ring 4 on the CPU step, then mend it in the step on the CPU and the GPU; the phone's accept test decides.

- **The cause** (spec 5.7). BDF2 fits a smooth path through its last slots. A contact that comes or goes within a slot of h breaks that path. At a landing the velocity at the slot's end ran past the stop (the other side lifted at 1.5 times its average speed in the slot), and the history carried the landing into the next slots. At a lift the history carried the floor's push. The pressed points' stop only stops the points in contact. Ruled out in the lab: more rounds (8, 20), no pressed stop, no substeps (none came), BDF2 restarted every slot (half the gain), a restart of the plane's history from the slot's own move at each landing (ring 5 still rocked). A floor 10 times softer came to rest under BDF2 (its contacts last several slots).
- **The mend** (`step` in `test/cpu_step.js`, `tdecide` in `particle/frame.wgsl`, `kinds` in `proc/levels.js`): a slot of h whose move touches runs by implicit Euler (`EULER`: a0 1, a1 -1, a2 0, so hh = dt and no history). An impact's substeps and every slot that touches nothing stay BDF2, and a held slot stays BDF2's at h. BDF2 restarts wherever the slot's kind changes (`O.kindp`, and the GPU's last slot's kind in `old` after the joints), so a lift's release stays out of BDF2's history. The pressed points' stop stays in every slot that touches.
- **The levels** hold 9 kinds: BDF2's 2/3 h / 2^j for j from 0 to 7, then implicit Euler's h (kind 8, `FBF.SOLVE.touch.fine + 1`). `Disp.k` holds 9 smoothing weights (3 vec4s), the relaxations' times moved to the slot's floats 44 to 47, and the uniform's binding is 192 bytes (the first page of build 175 stopped at its start on the old 176).
- **The drift** (spec 16). The first mend ran every slot that touches by implicit Euler, a hit's substeps too. That is the step Tony ruled out at build 117 for hits ("I think euller is right out, we want a nice springy crunch around the poles"). Claude caught it before the build shipped: build 175 keeps BDF2 in a hit's substeps. The question asked of Tony is below.
- The study scripts (the energy slot by slot, by contact event, and the throws on the CPU step) are in the session's scratch, not in the sources. `tools/sit_test.js` with `TRACE=10` prints the energy lines.
- Two kernels changed (`tdecide`, and the uniform's size for every kernel), so the phone's accept test decides (rule 14.4). The snapshot's version stays 29: a saved flight of build 174 fits.

**Checks here** (the software GPU and the CPU step), on the final page:

- `python3 -I build.py b175`: 40 of 40 scripts parse, 57 source files, 0 comments that may hide code.
- `node test/unit.js`: 86 of 86 in 29 s. New: a plane on the floor loses energy and comes to rest (ring 4, 120 slots, all implicit Euler: its energy falls 0.39 mJ and never rises over its start).
- The sit test at all 32 sizes (spec 9.6): the floor holds the whole weight at every size, nothing breaks, the plane comes to rest. Rings 4 and 5 stand on the first hull's gear (build 174 rocked them at up to 0.33 m/s). Ring 6 tips onto the second hull's tail and rests (0.24 mm/s at 3 s). Dropped 5 mm at rings 0, 6, 15 and 31: it lands and rests (0.31 of the break bend at the most). The one hull sits still.
- The big daddy's throws at the arms on the CPU step against build 174's: solid and fast break the same 805 and 908 glued ends, barely 123 where build 174 broke 105.
- The short test: PASS in 157 s. The contact check within 0.34 µm in 8 of 8 slots (they are a hit's substeps: BDF2 as before), the big daddy within 1.40 µm, the game's plane within 1.04 µm. The auto trim as at build 174.
- Not run for build 175: `page_play.js`, `page_take.js` and `page_flight.js`.

**Build 174 on the phone** (2026-12-16T23:16Z, in the Claude app, 507 s, the page hidden 3 times): only the pace failed, at 96.4% (74 late of 424, 48 GPU waits). The game's plane within 0.738 µm, the big daddy within 1.258 µm, the trim's line as the lab's, the stands check yes on all three. Spec 14.4 has it.

**What the phone decides at build 175**: two kernels changed. The throws' slow slots after a hit, a plane on the ground and the catch's approach run by implicit Euler now, so the throws' lines read new numbers.

**Asked of Tony with build 175**: the ground's step. A (Claude's pick, in the build): implicit Euler only in a slot of h that touches, and BDF2 in a hit's substeps, so a hit keeps its crunch. B: implicit Euler in every slot that touches, a hit's substeps too. Tony: A (18:44).

## Build 174: one wheel under each engine

Tony, 2026-12-16, 16:10, with build 173's phone report: "Double wheels is only necessary with a single engine. After that they should be single wheels below each engine rather than to the side. A." (A: the pins stay as they are, and a landing with speed tests them again once the contacts stop gaining energy.) Claude sent the reading at the turn's start: when the second hull arrives, every hull gets one wheel straight under its own keel, in line with its prop, and the middle hull's two side wheels go; the spider takes them off, as she took off the web under the cabin; the pins stay. Order: this gear change (build 174), then the contacts' energy, then the nosedive.

- **The gear** (`proc/grow.js`, spec 9.6): while the plane has one engine, the first hull stands on its two side wheels and its pin, as before. With the second hull's wheel (ring 7) the first hull gets one wheel straight under its keel, and its side wheels leave. Every later hull has one wheel under its keel and its pin. A single wheel hangs on four wires: one from each lower chord at its station, and a brace from each two bays ahead. The whole plane stands on 5 wheels and 5 pins. The design's balance counts the whole plane, so the side wheels and their wires weigh nothing in it (`swapOut`).
- **The frame's level 2** (`proc/frame.js`: `lvl`, `levJ`; spec 9.1): build 169's crew level made general. A part's level is 1 (a crew part), 2 (the middle wheel's 4 wires), -2 (the side wheels' 6 wires), -1 (the web's 4 squares) or 0. A joint that only a level's coming sticks hold comes with that level (`levJ` > 0), and one that only its leaving sticks hold leaves at it (`levJ` < 0). `crewJ` is `levJ === 1`.
- **The growth** (`proc/grown.js`): a level is on once a joint that comes with it is built (`levelsOn`). The image leaves out a level's leaving joints and parts while that level is on. `ranks` puts level 2 at the ring of the second hull's wheel (`swap`: ring 7, from the design's wheels, whatever plane the ranks start from) and the side wires' `out` at that ring. `start` leaves level joints out of the start plane.
- **The spider** (`proc/spider.js`, spec 10.2): each level's on flag (`levOn`) and its parts that do not stand (`levMiss`). Level 2's parts need her load (only the crew level is on credit). When every part of a level that is on stands, she takes its leaving parts off, one a step. A part that left at a level that is on is not built again.
- **The booms a bay longer** (`boomAhead: 4`, from 3; spec 9.1 and 9.6): one wheel under each hull took weight off the front (a margin of 0.13, the whole plane level with flat strips at 6.8 degrees, the front side's edge), and the unit tests of the level start and of the start plane's trim failed. With 4 bays: a margin of 0.15, level at 5.75 degrees, 3.44 m/s, 83.3 mN a prop, a balance at every size. The wing at 2.5 or 2 degrees put the margin under the growth's 0.12.
- **The trim's reference without the parts that leave** (`design` in `proc/air.js`, spec 9.4): the design's lattice now takes the image's own joints. With the whole frame's joints the side wheels' wires flew their drag in the reference, and the whole plane trimmed its strips at 3.0e-3 rad in 68 calls (the first short test failed on it). Now flat in 9 calls. The accept test's trim line weighs the outer bay against the whole plane as its image holds it (1.6 g less; it said 4.4 g with the side wheels).
- **The sit test's pitch** (`tools/sit_test.js`): from the first hull's first wheel that is built. Before, it read the side wheel that had left and stood a metre up (a pitch of 67.9 degrees in the line, not on the plane).
- No kernel changed. The snapshot's version stays 29: a saved flight of build 173 holds another frame, so a new flight starts.

**Checks here** (the software GPU and the CPU step), on the final page:

- `python3 -I build.py b174`: 40 of 40 scripts parse, 57 source files, 0 comments that may hide code.
- `node test/unit.js`: 85 of 85 in 20 s. Changed for build 174: the five hulls (7 wheels in the frame: the first hull's side wheels and its middle wheel, and one under each other hull; 13 wires in the first hull's gear, 7 in each other's; the props 4, 4, 10, 4, 4 bays ahead), and the gear's rings (each later hull's wheel and pin with their anchors, the middle wheel at level 2's ring, the side wheels there until ring 6 and gone at ring 7, their wires taken at ring 7). The zone and crew tests skip the level parts by their level.
- The sit test at all 32 sizes (spec 9.6): from ring 8 every present wheel and pin carries the whole weight and the plane stands still; the whole plane (203.2 g) on its 10 points, 6% to 24% each, its worst glued end at 0.04 of its break bend. Ring 7 stands on three points (0.26 of the break bend at the second hull's tail, as build 173's 0.27). Rings 4 to 6 still lean and rock.
- The flight from ring 6 with the lever at 0.7 (2400 slots): the spider takes the side wires in slots 707 to 712, 96 reads all with a balance, no end cracks, the heading within 18 degrees.
- The short test: PASS in 170 s. The big daddy within 1.96 um, the game's plane within 0.86 um, set at 3.99 m/s with 130.6 mN. The auto trim: the whole plane flat in 9 calls, the outer bay off level at 5.97 degrees (75 calls), the start plane at the edge (keel 9.42 degrees, 132 calls).
- Pictures: `fbf_b174_single_wheels.png` (the plane from ahead at ring 0, at ring 7 and whole; a study script draws it, and it is not in the sources).
- Not run for build 174: `page_play.js`, `page_take.js` and `page_flight.js`.

**Build 173 on the phone** (2026-12-16T22:06Z, in the Claude app, 217 s): only the pace failed, at 99.0% (54 late of 429, 27 GPU waits). The game's plane within 0.814 um, the big daddy within 1.258 um, the trim's line as the lab's, the stands check yes on all three. Spec 14.4 has it.

**What the phone decides at build 174**: no kernel changed, and no data's layout. The game's plane is another frame (901 joints, 1856 sticks, 678 squares), so its growth line and the trim's line read new numbers.

## Tony's calls on the new UI (spec 9.3 holds his words whole)

- **1 A: the big matchstick commands the path** (climb, level or sink), and the trim sets the engines' pull to hold that path. It is straight, as build 94's lever, left of the throttles, with a full detent (it overrides the hamster's manager and the throttles that are off) and an off detent.
- **2 B: the endless flight has a ground, and the plane crashes on it.** He hopes to rebuild there, to charge his bands and to take off again.
- **The look**: black brush on white paper for the plane and for every UI element, with brown ink and some watercolor earths and greens.
- Throttles: a matchstick poked into the paper, seen from above, its origin in the middle (built for one engine at build 164). Speed scaling. A tap for off and on at idle.
- Dark mode with white and black inverted "for all graphical features". A sun and moon icon at the top center, with a compass around it.
- Left margin: the altitude as a calligraphic line that loops around the number; the coils run like a barber pole with the climb and the sink. Right margin: the parts on a log scale from 0 to 10000, with two such marks (installed, with the perf max of the boot as its most; and the total).
- On cuts and trims: "Don't overthink it, this is a crashing and building back up game ... It's not about stable half planes. It's about excitement."

## Open points for Tony

- Build 195 waits for its phone run. Build 194's run (06:39Z): every line passed but the pace (73.4% in the cruise, 1.18 slots a refresh); a step 9.52 ms in one pass, the air's chain 0.87 ms.
- **Asked at build 194's start, answered "Fly the cruise"**: the pace line flies a cruise (the other answer: mend the contact guess now, and keep the line at home). The guess's mend waits for the ground under the cruise.
- **Asked with build 192, answered "B." at 23:17**: the pace first (A: the ground under the cruise). Builds 193 and 194 are its first steps.
- Build 190's run (03:54Z): the overspeed line held; the leave line failed (the spider spent all 20 parts in its window on paper); the phone hid the page for 17.3 s.
- **Asked with build 191**: nothing new; build 192 was Tony's answer of 22:08.
- **Asked at build 191's start, answered at 22:08**: a whole strip holds as a whole square (built at build 191); the spider skips paper that would peel (build 192).
- **Asked with build 190, answered "A." at 21:55**: the zip. Built at build 191.
- **Build 190's question**: on the CPU step a dive to about 8.5 m/s let 14 seams go, all critical, and no square flew away; A, the zip (taken), or B, keep overspeed as built.
- **Asked with build 189, answered "A." at 20:52**: overspeed with new dice. Built at build 190.
- Build 189's run (23:20Z): the jolt gone (6 parts whole, none cracked again); the view test passed; the leave line failed on its net count (build 190 counts the joints that came back apart); the pace at 62.4%.
- Build 188's run (21:26Z): the rigid correction back at 0.03 ms a step; the pace at 62.3%; the part's leave line failed in two clauses (the view test's 1 joint of 901, and the spider's 24 parts at the tail, which brought back none of the 424 gone joints: the mend's jolt, spec 5.4).
- **Asked after the study of the sets, answered "A." at 16:39**: the spider rebuilds a part that bent as a whole. Built at build 189.
- **Asked with build 188, answered at 15:27 with a question** (the tails that stay crooked): the mend's jolt. His A of 15:45 (straighten as the glue sets) went to a study on the CPU step, not to a build.
- **Asked with build 187, answered "A." at 14:30**: the lone joint that skates. Built at build 188.
- **Asked with build 186, answered "A." at 13:36**: the end's rigid correction for each piece. Built at build 187.
- **Asked with build 185, answered "A." at 12:20**: the snap at 60 N. Built at build 186.
- **Asked with build 184, answered "A." at 11:27**: the coarse correction's friction. Built at build 185.
- **Asked with build 183, answered "A." at 10:43**: the tree hit's precision. Built at build 184.
- **Asked with build 180**: the tree hit's coarse correction on the phone. A (Claude's pick): a build that reports each stage of the coarse correction (the cycle, the contacts' columns, their small system, the correction) to find the kernel that loses the digits. B: hold the check to the correction's own size.
- **Tony's A at 22:54, "A. 60N"**: every stick and wire snaps when its push passes 60 N. Built at build 186.
- **The floor's reach**: Tony's A at 00:19, built at build 180.
- **Asked of Tony with build 178, answered "A. 60N" at 22:54**: should a stick snap under a push? A (Claude's pick): yes, at its Euler load, pi^2 E I / L^2 times its ends' hold (1 with both ends free to turn, about 2 with one held, 4 with both: 63 to 250 N for a matchstick), with no new number: a stick past it snaps as a contact's bend snaps it (`marks` in `frame.wgsl`, `breaks` in `test/cpu_step.js`). B: no, a stick holds any push.
- **Asked of Tony mid-turn at build 167, no answer yet**: the yaw's order. A (Claude's pick, in the build): the fins first, the engines past the fins' free travel. B: the engines first, flat fins. Build 168 keeps A as one number (u: the fins to their free travel, the differential past it). If he says B: swap the two parts of u.
- **Next**: overspeed with new dice on repair (Tony, 21:25, 21:37 and 21:41), then the ground under the cruise. The CPU thread makes the valley's slices later.
- The pace failed on the phone at builds 165 and 166 alone (99.2% and 99.3%), at build 167 (89.8%, in Chrome) with `airJ`'s spar loop, which build 168 moved to `airR`, at build 168 alone (98.1%, in the Claude app), at build 169 alone (89.2%, in Chrome: Chrome's page gives 87% to 91% on this phone), at build 170 (98.7%, in the Claude app, with throw 1's race in the test), at build 171 alone (99.3%, in the Claude app), at build 172 alone (99.1%, in the Claude app), at build 173 alone (99.0%, in the Claude app), and at build 174 alone (96.4%, in the Claude app, with the page hidden 3 times).

Notes from the read of the contacts' code, for the ground build: `tterm` in `particle/frame.wgsl` and `test/cpu_step.js` holds a contact's push and its friction (build 176: the friction from its caller, a wheel's two parts); `touchJ` finds a joint's planes, and from build 176 it fills the joint's count word and each plane's second word with the frictions and the rolling way (the count word's last number is still free); build 94 had a wheel that rolls along its heading (`PHYS.course.wheel`, 0.08) and grips across it (0.5), a pin at half the frame's friction (both in build 176), and the fast wind within `PHYS.hamster.groundH` (0.25 m) of the ground; the keeper's stop rule and its catch would end a cruise that stands on the strip, so a cruise of the game needs neither.

## Tony's calls that wait for their build

1. **The ground under the cruise** (2 B): the plane on its gear, a crash, the rebuild, the wind on the ground (10% a second), a take-off. After the masses (build 170, Tony's A at 12:09) and the look (build 171, his A at 13:16), and after the trim's start (build 172, his A at 14:31). Build 173 began it with the sit test (Tony, 15:02), build 174 put one wheel under each engine (Tony, 16:10), build 175 mended the contacts' energy (the ground's step), build 176 made the wheels roll, build 177 gave the gear its steeper stance, and build 178 ran the nosedive and mended the sweep it found; overspeed comes next. Tony, 08:48: "For now do ground contact physics including a nosedive test on a flat floor ... Do that first before the ground" (the five props and the big fuselage). The gear is on the plane since build 165.
2. **The big matchstick** (1 A), the margins' two bars, the dark mode, the icon with its compass.
3. **The hull that grows with the wing** gave way to the plane of hulls at build 166 (spec 9.1).
4. **One smooth growth from one prop to five props and more**, lopsided on the way: "two props with an oddly big wing on one side, and then two props". Build 166 grew it to three props, build 168 to five, and build 169 added the crew hull as the frame's last level.
5. **The spider equalizes first after a loss**, and then builds the plane that the parts at hand allow.
6. **The windows are open to the top.** "Frame as needed for strength otherwise open." Build 169 has them on the crew box (one on each side). The big daddy's windows wait (rule 14.4: they change its frame).
7. **Turrets on the windows**, "when we get there": the crew phase. Build nothing of it before Tony calls for it.
8. **The peel-down** (Tony, 2026-12-16, 11:12): the crew level is peeled down when the plane needs parts for a repair or to extend a wing. The box's covering goes first, to repair a wing, before the other wing is shortened. It comes with the parts' count: parts are free today.
9. **The look** (Tony, 2026-12-16, 12:09): "The whole should be more contiguous ... The tails should at least look connected." His A at 13:16: built at build 171 (one fuselage with the cabin, four booms, one tailplane).
10. **The pins** (Tony's A at 16:10): they stay as they are, and a landing with speed tests them again once the contacts stop gaining energy.
11. **The steeper stance** (Tony's A at 19:25, after the takeoff study): built at build 177 (8.5 degrees on the gear). With the trim's strips the start plane leaves the floor at full lever; with flat strips its tail comes up and it stays on the floor.
12. **No brakes** (Tony's A at 20:26): every wheel rolls at 0.08, whatever its engine does.
13. **Overspeed** (Tony, 21:25 and his A of 21:37): built at build 190 (spec 5.2): a seam's limit is 7 m/s times its dice, one seam at a time at 3 a second, the most past its limit first.
14. **New dice on repair** (Tony, 21:41): built at build 190 (spec 5.2): each part counts its builds, and the dice's hash reads the count.

## Next

0. Build 196 (the sweep's tries on the energy change from the step, the blocks in 9 vec4s, the profile's pipelines first) is built, on builds 193 to 195.
1. **The pace** (Tony's B of 23:17): a slot must cost about 8.6 ms for the top pip's 96 a second at 60 fps (the pacer fills 85% of a refresh). At build 195 it cost about 11.2 ms in the cruise. Build 196's run gives the sweep with one pass a workgroup and the cycle with a quarter fewer bytes. The next parts by the profile: the sweep's sums and solve (about a third of a sweep at build 195: the first lane adds its lanes' 7 parts one lane at a time, and solves alone), the cycle's levels 1 to 3, the start (0.73 ms: `fitB` and `pick` run one workgroup each), the turns (0.34 ms a run) and the touch. Each change states what it does to the numbers.
   - **The contact guess** (spec 14.2): its mend (each joint's own gap to the scene, from the GPU) comes with the ground under the cruise, where the plane flies near the ground and the reach would hold every refresh to one slot.
2. **The ground under the cruise** (Tony, 08:48; the nosedive ran at build 178):
   - Today a cruise starts 3000 m up, and the catch holds a plane before the ground (`P[3]`, the keeper's hold). The step has contacts with the ground and a tree's arms for the throws (spec 5.5). A slot with contacts costs more (the big daddy: 30 ms against 13 ms on the phone).
   - A wheel touches the floor at its axle (spec 9.6): the contacts take no wheel radius, and a drawn wheel sinks by 12 mm. To mend before landings with speed: a wheel's planes offset by its radius in `touch` and `touchJ`, and the stance counted at the rims.
   - On the ground the tail's strips decide a takeoff (spec 9.6): the trim's angles for full lever hold the tail down. What the trim does in a roll, at the roll's own pull, waits for the ground under the cruise.
   - The gear's joints are `St.wheels` (build 174: the first hull's two side wheels and its middle wheel, then one for each other hull; the side wheels leave at level 2) and `St.pins`, with `St.wheelR` and `St.gearKind` (build 176). To settle first: the wire's own bend and strength under a hard landing (today a wire is as stiff and as strong as a stick); where the cruise starts (spec 9.6: at rest on the strip); and what ends a flight.
   - The wind on the ground is `engine`'s fourth argument (`ground`), which is false today.
3. **The stall onset of the plane as it stands** (it waited from step 1), then **the prop as a part of its own** (it is not drawn yet). The peel-down comes with the parts' count.
4. **A band for each engine**: the band's spend that follows each prop's share, and the bands that a hull loses with its spar (spec 9.2).
5. **The big matchstick** (1 A), the margins' bars, the dark mode, the icon with its compass.
6. **The spider equalizes first after a loss.** A trim that knows the spider's next part.
7. **Tuning that waits**: the lopsided right zone on one prop (fins at their stops from ring 7); the rear spar under the trailing stick; a hold on the turn with the fins; the lean's numbers; `LIFT` and `FREE`; the throttle's feel (`LEVER`); the gear's numbers; a law in which more blades give more pull for each turn.
8. One generator with a size. The frame that grows in flight. The woods. The bands that a player owns, and the hamster's arrival and picture. Paper that still flies when its square is mended. The levels' matrices with the growth's newest parts.
## Known limits of build 196

- **The pace** (spec 14.4): a slot of the whole plane in a cruise cost some 11.2 ms in the flight's pass at build 195 (79.1% of the top pip's 96 a second), where 96 a second at 60 fps need about 8.6 ms. Build 196's mends are measured on the phone next.
- **A contact's change in the sweep's tries is two totals** (spec 5.7): a stick's point and a joint's planes give their change as the difference of two f32 totals, so a joint that rests on the ground may still fail a tiny step at random.
- **The contact guess** (spec 14.2): near the ground or the trees (home, a landing) the plane's reach holds every refresh to one slot, though no joint is near.

- **Paper waits in a fast fall** (spec 5.2): while the plane flies past a damaged square's limits, she leaves it, so a long fast fall keeps its loose edges and its holes until the plane slows.

- **Overspeed's loss is set by the cap** (spec 5.2): at most 3 seams a second, so a dive of a few seconds loses one or two squares, by the zip.

- **A part that bent as a whole waits for its leave** (spec 5.4): its joints come back only after the piece that holds them leaves the screen. A piece that stays in view (on the ground) keeps them, so the spider cannot rebuild what it held.
- **A take costs no load, and the stick it frees is not counted back**: parts are free today.

- **A lone joint flies off fast** (spec 9.6): in the whole plane's 10 m/s nosedive one leaves at 11.6 m/s, faster than the hit. Not studied yet.
- **`pickP` reads every term for each label**: its cost grows with the pieces of a crash. The phone's profile on the ground measures one piece.
- **A toppling piece spreads the coarse correction's f32** (spec 5.7): on the CPU step a 0.17 um nudge moves its correction by up to 35 um, so the GPU and the CPU step part there by tens of um (no check runs it).
- **The snap has no dice**: every stick and wire snaps at 60 N of push, short or long (Tony's number).

- **A contact past the cap of 16 keeps its push in the coarse correction's gradient without a column** (its friction stays out from build 185). A study on the splat's states found no change when the push stayed out too.

- **A joint that a round's last move drives into a plane** meets it only at the next slot's start (the search runs after each round, and the final sweep follows the last). With a slot's time that grows back gradually after a hit, the lab's nosedives keep every joint within 6 mm.
- **The camera runs past a sudden stop**: 0.23 m at 5 m/s, back in some half a second, with no swing.
- **The tree hit's first slot parts ways on the phone** (1.4 mm, the coarse correction's f32): asked.
- **The test's real time is the GPU's**: on the phone a slot of the whole plane takes some 13 ms, so its flights run at some 60% of real time or less, and an impact's substeps slower.
- **The ring and the flown glide** hold no CPU numbers on the matchstick plane (14.4).

- No ground: a flight with an empty band glides down from 3000 m. The gear only hangs there in play. In the lab's sit test every size stands on its gear and comes to rest (build 175: the ground's step, spec 5.7).
- **A takeoff needs the tail's strips**: with flat strips the tail comes up in the roll, and the plane stays on the floor (spec 9.6). The trim's angles for full lever hold it down.
- **A hit's energy rises once in its first substeps**: up to 3% of the hit's motion in one call (BDF2 at a contact's onset, which a hit keeps by Tony's call at build 117).
- **A wheel touches the floor at its axle**: the contacts take no wheel radius, so a drawn wheel sinks 12 mm into the floor.
- **No wheel brakes** (Tony's A at 20:26): every wheel rolls at 0.08, whatever its engine does.
- **At rings 4 to 6 the new hull's keel stands before its wheel**: on the floor ring 6 tips onto the second hull's tail and rests there. Its wheel comes at ring 7, when the boom's nose holds the brace wire. At ring 7 the plane stands on three points (the middle wheel, the middle pin and the second hull's wheel) until the second hull's pin comes at ring 8.
- **One lever and one band for every prop**: the lever's pull is each prop's top, the trim's differential lowers the props on one side, and the band's spend follows neither the props' count nor their shares.
- **The engines help the trim only past the fins' free travel.** At the design's level pull no ring of the growth needs them. They act on a strong pull at the fourth hull's zone end (up to 0.24 in the lab's flight) and for a lost prop at a strong pull.
- **The right zone grows on one prop**: on a strong pull (the lever at 0.7) the fins stand at the end of their free travel in most reads from ring 6, the plane turns up to 14 degrees off its heading, and it sinks up to 0.26 m/s until the second prop pulls at ring 8.
- **A spar that loses a stick to a part that leaves stops its prop** until the spider builds it back. A cracked, snapped or severed stick does not stop it.
- The stall rule by zone is interim: each flat panel takes the onset of its zone's plane.
- A snapped or severed stick keeps its mass on its joints, and so does the paper of a square that peels loose or flies off, until the spider takes or mends it. A joint that a take leaves keeps its mass until the search takes it out (2 slots on the game's plane). The prop comes with its band spar, and it is not drawn.
- **The box comes in one ring, the last** (ring 31), in pops on credit. The plane has no level between the open seats and the whole box. The peel-down is not built, since parts are free.
- The image leaves out the web from the first crew joint on, while the step keeps it until the spider takes it (about 2 s later at the spider's pace). The same holds for the side wheels at level 2: the image leaves them out from the middle wheel's first joint, and the spider takes their wires about 0.6 s later in the lab's flight.
- The growth ends at five hulls and the crew hull (2026 parts to build after the start plane, and 10 to take: the side wheels' 6 wires at ring 7 and the web's 4 squares at ring 31).
- The spider's order holds new sticks to joints that two sticks hold where it can. A stick from a joint that one stick holds still comes when nothing else can (14 of 316 new sticks in the unit test's 400 parts).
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
- **The ground's step damps**: a slot of h that touches runs by implicit Euler, so the frame's own ringing dies faster while it touches. A hit's substeps stay BDF2.
