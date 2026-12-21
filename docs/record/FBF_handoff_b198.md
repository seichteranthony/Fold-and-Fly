# FOLD → BUILD → FLY: handoff after build 198

Written 2026-12-18 by Claude with build 198. Read this first, then `docs/FBF_spec.md`: sections 16 (the plan) and 17 (the rules) first, then the sections that the next step names (4.2 and 4.7 hold Tony's new world). The newest build is 198: `fold-build-fly_b198.html` and `fbf_sources_b198.zip`. The handoff of build 197 is in `docs/record/`, with the history of builds 174 to 197 (`docs/record/FBF_history_b174_b197.md`).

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
- Do not invent characters. Do not get ahead on the crew phase. Do not suggest a new session. When Tony asks to offload for a clean context, write the handoff and the sources zip (his practice at builds 26, 45, 69, 80, 129, 146 and 197).
- **Know the next step from the plan** (Tony, 2026-12-18, 08:32: "If you dont know next steps, it's time to consult the specs and notes against where we stand"): build 197's report asked him for the next step, and the plan held it. A phone run with no words means: go on with the last report's Next.
- Write in plain words and short sentences: no verbs in -ing (a modifier before a noun is fine), no contractions, no semicolons, active voice, no phrasal verbs, no perfect tenses.
- File names use letters, digits, spaces and `. _ -` only. Tony works from the Claude mobile app.
- **It is a crashing and building-back game.** Tony, 2026-12-15: "Don't overthink it ... It's not about stable half planes. It's about excitement." Do not spend builds on a broken plane's steady flight.
- **Take his pictures as pictures, and answer calmly** ("Ok calm down man."). At a turn's start, send the reading in a few lines, so he can correct it. Then do one step, and report it. He answers in the middle of a turn.
- **The accept test is where he sees the physics** (2026-12-16, 23:00 to 23:14): every check shows on the screen (a slow check as a slideshow), its flights run at real time with no time dilation (the game keeps its own), live, never recorded, on the game's current plane. "We're not here to polish the tests to perfection btw. I just gotta see the crashes."
- **He wants features in before the pace is measured** (2026-12-18, 11:56, on the bird camera's window: "We should do it now, so that it's in for performance metrics"). A feature that costs GPU time goes in early, so the phone's numbers hold it.

## The word "stage"

**There is one matchstick plane. It has no stages of its own.** Tony, 2026-12-15: "There is one matchstick plane stage, that grows smoothly from one prop to two props with an oddly big wing on one side, and then two props ... And it grows on to 5 props and more, in one smooth grow."

- Claude's drift in builds 158 and 159: "the first stage" for the one hull, and "the second stage" for the plane with two props. Do not use these words with Tony.
- The code still says `GROW.stages` (build 94's name). The game's plane is the design `matchstick plane` (build 166: three hulls; build 168: five hulls; build 171: one plane with four booms and one tailplane). The others are separate designs for the lab and the accept test: the one hull, and build 94's five planes.

## Where we stand against the spec (build 197)

- **Built**:
  - The live structure (spec 5): every joint a point mass, every stick and paper square a breakable link, the glue and its loss, breaks, snaps, the tack, pieces, contacts, the body frame, and the GPU's solver (BDF2, the sweep, the coarse cycle, the end's rigid correction).
  - The air (spec 6): the lattice on the GPU, the flaps, lost paper, each body on its own lattice, overspeed and the zip.
  - The one matchstick plane that grows (spec 9.1): from one prop to five props and the crew hull, at the spider's pace, with Home and the speed build, takes, mends, and new dice for each build.
  - The trims (spec 9.4): the auto trim as a balance of the standing forces, and the lean against the bank.
  - Time (spec 8): the game clock, the slow motion by the timestep and its guess of the cut.
  - The cameras (spec 9.5): the following cam, and the crash camera with its moves (build 197: the pivot, the look down at 22.5 degrees, the fly-by of 14 s, the camera's in and out), and build 198's bird camera's window (it orbits the plane: no birds yet).
  - The ground's physics (spec 9.6): the gear (wheels and pins), the floor's contacts, the sit test, the nosedive, wheels that roll. Build 198: the ground's mesh in the step, and each wheel touches at its rim.
  - The options (spec 3.5), the save (spec 15), smooth frames (spec 14), and the accept test on the phone (spec 14.4).
- **Partly**:
  - Power (spec 9.2): the props pull, on one lever for every prop. No band for each engine, and the hamster has no picture, no weight and no wind of his own.
  - Controls (spec 9.3): the strips by touch, and one throttle. The big matchstick, the margins' bars, dark mode and the compass icon wait.
  - The ground (spec 9.6): a cruise starts 3000 m up, and the catch holds the plane before it reaches the ground. No start on the strip, no landing and no take-off in play.
  - The world (spec 4): one tree fork (capsules) for the throws, and the ground as a mesh of 16 m around home in the step (build 198: flat in the game, bumpy in the accept test), with the cruise's floor picture. Tony's new world (spec 4.2 and 4.7: the great valley in a desert, the places, the road, the painting's build-up) is not built. Claude's prototype of the valley's equation is in the spec (4.2).
  - The critters (spec 10): the spider builds and mends (her marker shows). The crow is not built.
- **Not yet in the new code**: the woods and the valley (spec 4), the run's loop and its game over (spec 3), the paper phase (spec 7: build 94 had it), the birds (spec 11), sound (spec 13), and the final look (spec 4.1: black brush on white paper).
- **Waits for Tony's specs** (Appendix B): the crew phase and its turrets, the characters, the events at the garages, the dialog and story scenes, the castle, the birds of tiers 3 and 4.
- **The minimum playable** (Tony, 2026-12-13: "small to big growing plane flies through medium dense woods"): the growing plane is there, and the woods are not.

## Next, in order

1. **The valley's ground** (Tony's world, spec 4.2 and 4.7, and his calls of 2026-12-18): the valley's equation as a module in `proc/` (Claude's prototype: slices every 2 m, layered walls, the floor's width, the bends' asymmetry, the sine-generated stream, the farm's bench terraces, the four kinds of place). Its slices fill the step's ground mesh around the plane, and the mesh moves with the plane by the input log. The far line to the visible limit draws as the painting's first layer.
   - A flight starts at rest on the gravel road under a tree that hangs over the road, near a place such as a house (Tony's call A, 11:49). The road runs near the river, crosses it on bridges, and runs in a tunnel beside a crevasse. The step will need the inside of a tube for a tunnel.
   - The world's scale in the options (Tony's call 1A): one setting multiplies every size of the world, the plane keeps its size, and it starts at 1. Tony asked for this setting himself.
   - The rim wind: above the valley's edge, beyond 5 m over the ground, the wind blows a plane back to the valley.
   - Then the ground's play (the old item 1): a landing and a crash on the ground, the spider's rebuild there, the hamster's fast wind near the ground, and a take-off again. The ground's cost first: a slot that touches cost 21.37 ms on the phone at build 197 (16 contacts), against some 8.5 ms in flight.
   - The tail's strips decide a take-off: the trim's angles for full lever hold the tail down (spec 9.6).
   - Settle with Tony as they come: the wire's own bend and strength under a hard landing, and what ends a flight (spec 3.4).
2. **The woods** (the minimum playable's last piece), as Tony's painting (spec 4.7): far trees as standard sprites, near trees as their own skeletons of 1/3 m lines that the brush paints, and in the path only the limbs met in the next 1 to 2 s go to the GPU as lines and diameters. The world holds 8 capsules today (`Wd`): the woods need the scene near the plane in a window that moves with it.
3. **The UI workover** (Tony at build 163): the big matchstick (1 A), the margins' two bars, dark mode, and the sun and moon icon with its compass (the section below).
4. Then, by the spec's plan: a band for each engine and the hamster (his picture, his weight, his wind), the stall onset of the plane as it stands, the prop drawn as a part of its own, the spider equalizes first after a loss (and a trim that knows her next part), the birds (the bird camera's window then follows its bird: spec 9.5), and the tuning that waits.
5. Later: one generator with a size, the frame that grows in flight, the bands that a player owns, paper that still flies when its square is mended, the levels' matrices with the growth's newest parts, the final look (spec 4.1 and 4.7), and the phases that wait for Tony's specs.

## Questions for Tony

- **Answered on 2026-12-18**: 1 A with a world scale in the options, 2 A (the ground's mesh in the step: build 198), A on a flight's start (the road, under a tree, near a house), and the bird camera's window now (build 198).
- **Open since build 167, built as A**: the yaw's order. A (Claude's pick, in the build): the fins first, and the engines past the fins' free travel. B: the engines first, with flat fins.
- The valley's build will bring calls of its own: the sizes of the four kinds of place, how often each comes, and the road's grade. Ask each as A/B with a pick when the prototype has its numbers.

## Tony's calls that wait for their build

1. **The ground under the cruise** (2 B): with the valley's ground (above).
2. **The big matchstick** (1 A), the margins' two bars, the dark mode, the icon with its compass: the UI workover (the section below).
3. **The spider equalizes first after a loss**, and then builds the plane that the parts at hand allow.
4. **The big daddy's windows** open to the top ("Frame as needed for strength otherwise open"). The crew box has them since build 169. The big daddy's wait (rule 14.4: they change its frame).
5. **Turrets on the windows**, "when we get there": the crew phase. Build nothing of it before Tony calls for it.
6. **The peel-down** (Tony, 2026-12-16, 11:12): the crew level is peeled down when the plane needs parts for a repair or to extend a wing, the box's covering first. It comes with the parts' count: parts are free today.
7. **The pins** stay as they are (Tony's A at 16:10), and a landing with speed tests them again.

## Tony's calls on the new UI (spec 9.3 holds his words whole)

- **1 A: the big matchstick commands the path** (climb, level or sink), and the trim sets the engines' pull to hold that path. It is straight, as build 94's lever, left of the throttles, with a full detent (it overrides the hamster's manager and the throttles that are off) and an off detent.
- **2 B: the endless flight has a ground, and the plane crashes on it.** He hopes to rebuild there, to charge his bands and to take off again.
- **The look**: black brush on white paper for the plane and for every UI element, with brown ink and some watercolor earths and greens.
- Throttles: a matchstick poked into the paper, seen from above, its origin in the middle (built for one engine at build 164). Speed scaling. A tap for off and on at idle.
- Dark mode with white and black inverted "for all graphical features". A sun and moon icon at the top center, with a compass around it.
- Left margin: the altitude as a calligraphic line that loops around the number; the coils run like a barber pole with the climb and the sink. Right margin: the parts on a log scale from 0 to 10000, with two such marks (installed, with the perf max of the boot as its most; and the total).
- On cuts and trims: "Don't overthink it, this is a crashing and building back up game ... It's not about stable half planes. It's about excitement."

## The pace, for later

Tony, 2026-12-18, 07:45: "The game feels smooth. Switch our fail to a warn on the gpu time and let's move on." The pace line warns since build 197. What builds 192 to 197 learned, for the day it comes back:

- The cruise's slot cost 8.49 ms in the flight's pass at build 196 (11.21 at build 195, 12.5 at build 192). For the top pip's 96 slots a second at 60 fps it must cost under about 8.3 ms (the pacer fills 85% of a refresh, and the way back to a faster rate needs under 80% of real time).
- Build 196's profile, about 1.3 times slow (the study's build idled the GPU, mended at build 197 by a warm-up), in ms a run: the cycle 1.61 (2 a step), the start 0.93, the end 0.42, the turns 0.40 (2), the line 0.39 (2), a sweep 0.46 (3), the restriction 0.25 (2), the touch 0.20 (3), the gradient 0.15 (2), the air's chain 0.65.
- The phone's GPU runs about 8 workgroups of 64 at a time. A dispatch that returns at once costs about nothing. The sweep's colors cost about 35 to 70 us each, mostly the chain of one workgroup.
- The cycle's time follows the count of its blocks (about 19 ns a block), not their bytes: build 196's 9 vec4 blocks did not change it. Its levels 1 to 3 hold three quarters of it.
- Ideas left, each bit for bit: the cycle's `lrest` fused with the next level's `ljac0`, and its `lres` with `ljac1` on the way up (the new x in the res slot): 24 dispatches a step. Then the sweep's sums and solve (one lane a joint adds its lanes' 7 parts in turn), and the start's single workgroups (`fitB`, `rstop`, `pick`).
- Build 196's mend, for the record: the sweep's tries take each joint's energy change from the step itself (spec 5.7). Two f32 totals hid the change of a tiny step, and the test fell at random: 2.7 passes a workgroup in the cruise, now 1.00.

## Where things are

- `build.py`: `python3 -I build.py b185` makes `build/fold-build-fly_b185.html` from the 43 modules and runs the parse check. `shared/build.js` names the build.
- `shell.html`: the page around the scripts (its buttons, the spider's marker, the speed build's gear button, the throttle, the landing gear's two wheels).
- `shared/`: the build's name, the constants, the layouts, the physical numbers, the vectors.
- `particle/`: `frame.wgsl` (the step's kernels) and `engine.js`. Build 175: `tdecide` gives a slot of h that touches implicit Euler's weights and the levels' kind 8, and the dispatch's uniform `Disp` is 192 bytes (`DSIZE`). Build 170: `masJ` and its table `jms` (each joint's mass from its built parts, in a step that goes home, leaves, builds or takes).
- `render/`: `draw.wgsl` and `render.js`.
- Build 198: `proc/world.js`'s mesh (`MESH`, `mesh`, `bumps`, `tri`, `closest`, `meshPlane`, `heightAt`, `sit`), `particle/frame.wgsl`'s `World` with `m`, `mn` and `hm` (1057 vec4s of heights) and its `mh`, `mtri`, `triNear`, `meshPl` and `groundZ` (in `touchJ` and `ploose`), `particle/engine.js`'s `WSIZE` (17,312 bytes) and `worldData`, `test/cpu_step.js`'s `touch` (the mesh and the rims) and paper rest, `proc/grow.js`'s axles at the rims, `render/render.js`'s ground mesh (`R.gn`, the camera's `gnd`), `paint` (one view's pass), `window` and `floorAt`, `proc/pip.js` (the bird camera's window), `proc/main.js`'s `pipPlace` and `pipShow` with the window's timestamps (8 queries, the answer's 64 bytes of them, `FN.ansPip`), `shell.html`'s `#pip`, and in `test/accept.js` the bumps (`BUMP`, `bumpWorld`, `bumpHome`, `rims`, `touchCheck`'s 'bumps', `bumpRoll`). The canvas takes copies (COPY_DST).
- Build 197: `proc/rig.js` (`S` holds the camera's in and out and the fly-by, which `set` sets, with `PIV` the pivot over the balance point and `FLY` and `ZOUT` the starts), `proc/nav.js`'s `DOWN` at 22.5 degrees, `proc/slowmo.js`'s `S.hold` (real s) and `proc/clock.js`'s `scaleAt`, `proc/opts.js` (three double sliders in `PAIRS`, and `starts` reads the modules' own starts), `shell.html`'s two new tracks, and in `test/accept.js` the warnings (`warn`, the report's line under its errors), the view check's band and the profile's warm-up.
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
- `tools/valley/` (2026-12-18): Claude's prototype of the valley's equation (`valley.js`: the four kinds of place, slices every 2 m, the walls' layers, the farm's terraces, the desert's height), with the cross sections (`sections.js`, an SVG) and the plan view (`plan.js` and `plan_draw.py`, a hillshade PNG) that Tony saw. Not game code: the valley's build ports it into `proc/`.
- `docs/`: the spec, this handoff, the perf spec, Tony's bird doc, and `docs/record/` (the older handoffs).

## How to check a build

1. `python3 -I build.py b198`: the page and the parse check (44 scripts, 67 source files, 0 comments that may hide code). Give the build's own name: `shared/build.js` names the build inside the page, and the argument names the file.
2. `node test/unit.js`: 113 tests of the logic of builds 156 to 198 on the CPU, 120 s.
3. `node test/browser.js build/fold-build-fly_b198.html short`: the GPU against the CPU step on the software GPU, on the matchstick plane. Build 198 added the bumps and the live roll: 889 s in all, of which the live roll took 434 s (it runs as fast as the GPU allows, 1% of real time here). Before build 198: 3 to 5 minutes (164 s at build 179, 231 s at build 181, 266 s at build 182, 241 s at build 183, 254 s at build 184, 323 s at build 186, 412 s at build 187 with the debris check, 277 s at build 188, 229 s at build 185). From build 179 each check draws on the screen (a view of its engine) while it runs. A page that does not start leaves it waiting for 10 minutes: first open the page and read its errors (a WGSL word that the language keeps for itself, such as `smooth`, stops every kernel: build 176's first page). It is also the first check that every kernel's buffers bind (the unit tests run no kernel): build 168's first page stopped at its start, since `grwA` read `sqr` and its list in `particle/engine.js` did not have it. It plants the big daddy, runs its checks, plants the game's plane (the matchstick plane), and runs the growth's check, the wheels' check (build 176), the nosedive's check (build 178) and the auto trim's solve on it. It must end with PASS. When the growth's check fails, its line names the joints past the bound (`R.who`) and the worst slot's. From build 169 the flights after a take run until the joint goes (3 slots at the least, `SEARCH` = 8 at the most): the pieces' search takes 1 slot on the big daddy and 4 on the game's plane. From build 170 each growth line also checks each joint's mass on the GPU (1 / its place's w) against the CPU step's in every slot (within 1e-5). The short test skips the throws, so their stands check (build 171: it waits for the GPU's own generation, 5 s at the most) runs only on the phone.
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

## Known limits of build 198

- **The pace** (spec 14.4): a slot of the whole plane in a cruise cost some 8.5 ms in the flight's pass at build 196 (97.8% of the top pip's 96 a second), where 96 a second at 60 fps need about 8.3 ms. It warns now (Tony, 07:45).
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
- **The ground's mesh is 16 m around home and stays there** (build 198): it does not move with the plane yet, and the game's mesh is flat. The valley's build fills it and moves it.
- **One ground plane a joint**: a joint takes the plane of its nearest triangle. In a sharp crease a ball may press into the other face until the next slot. The bumps' gentle creases keep this under a tenth of a millimetre in the lab.
- **The bird camera's window has no bird**: it orbits the plane. Its copy onto the screen is outside the timed passes (a few hundred pixels). Its square frame is a stand-in until the UI workover.
- **A takeoff needs the tail's strips**: with flat strips the tail comes up in the roll, and the plane stays on the floor (spec 9.6). The trim's angles for full lever hold it down.
- **A hit's energy rises once in its first substeps**: up to 3% of the hit's motion in one call (BDF2 at a contact's onset, which a hit keeps by Tony's call at build 117).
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
