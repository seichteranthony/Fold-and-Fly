# FOLD → BUILD → FLY: handoff after build 158

Written 2026-12-15 by Claude, for the next session. Read this first, then `docs/FBF_spec.md` (the whole spec: sections 5.4, 9.1, 14.4 and 16 hold build 158; 9.1 and 14.4 hold build 157; 5.4, 6 and 9.1 hold build 156).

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
- Prototype on the small stages or on the CPU step. The big plane's long runs are for the phone.
- Keep Claude's own checks short: the short run before a build ships.
- Deliver each build as two downloads: the HTML and a sources zip. Never a published page.
- The report goes in the final reply after the files, with the sections Checks here, On your phone, Next.
- Comments stand at the ends of lines. The parse check flags a `//` comment that ends in `;`, `{` or `}`.
- Do not invent characters. Do not get ahead on the crew phase. Do not suggest a new session.
- File names use letters, digits, spaces and `. _ -` only. Tony works from the Claude mobile app.

## Where things are

- `build.py`: `python3 -I build.py b158` makes `build/fold-build-fly_b158.html` from the 37 modules and runs the parse check. `shared/build.js` names the build.
- `shell.html`: the page around the scripts (its buttons, the spider's marker, the Super build button).
- `shared/`: the build's name, the constants, the layouts, the physical numbers, the vectors.
- `particle/`: `frame.wgsl` (the step's kernels) and `engine.js`.
- `render/`: `draw.wgsl` and `render.js`.
- `proc/`: the page's logic. `grow.js` makes the family's five planes. `grown.js` holds the start plane's image and the growth's order. `spider.js` is the spider. `main.js` holds `plant`, which makes a stage of the family the page's plane.
- `test/`: `cpu_step.js` and `cpu_air.js` (the CPU reference of the step and the air), `accept.js` (the page's own test), `unit.js` (node), `browser.js` (the page's tests in headless Chrome).
- `tools/`: `parse_check.js`, `page_play.js` (the game's own loop in headless Chrome, with pictures), `page_take.js` (parts that come off, and Home), `page_flight.js` (one of the accept test's flights alone), and the lab's studies: `lab_load.js`, `fly_spider.js`, `stab_study.js`, `asym_study.js`.
- `docs/`: the spec, this handoff, the perf spec, Tony's bird doc, and `docs/record/` (the older handoffs).

## How to check a build

1. `python3 -I build.py b158`: the page and the parse check (38 scripts, 0 comments that may hide code).
2. `node test/unit.js`: 39 tests of the logic of builds 156 to 158 on the CPU, 5 s.
3. `node test/browser.js build/fold-build-fly_b158.html short`: the GPU against the CPU step on the software GPU, 3 to 5 minutes. It plants the big daddy, runs its checks, plants the game's plane and runs the growth's check on it. It must end with PASS.
4. `node tools/page_play.js build/fold-build-fly_b158.html OUTDIR 30,380,420,640 0 0.2`: a cruise of the game's plane in the page's own loop, with a super build after the first stop and a cut at 0.2 m after the second, a picture and the numbers at each stop, 5 minutes.
5. `node tools/page_take.js build/fold-build-fly_b158.html OUTDIR 120`: the game's own loop with parts that come off (the last 120 parts of a whole plane, one a step), then Home and the way back to the last size, 7 minutes. It ends with RIGHT.
6. `node tools/page_flight.js build/fold-build-fly_b158.html part`: the accept test's part flight alone on the big daddy, 20 to 25 minutes. Run it when the spider's order, the join, the take or Home changes.
- Headless Chrome needs these flags for WebGPU on the software GPU (they are in `test/browser.js`): `--enable-unsafe-webgpu --enable-features=Vulkan --use-angle=swiftshader --use-webgpu-adapter=swiftshader --disable-vulkan-surface --no-sandbox`. Chrome and Playwright's places are two constants at its top.
- The software GPU takes about a second for a step of the big daddy and 0.4 s for a step of the one prop. The CPU step takes 0.11 s for a slot of the big daddy with the air.
- The 83 unit tests up to build 155 and the older lab tools were lost with build 155's source archive, unless Tony still has `fbf_sources_b155.zip` (he did not say).

## Build 158

**A part comes off the plane, and after Home the spider builds back to the last size.**

Tony, 2026-12-15, after build 157's report: "Small to big. The minimal 1 prop plane, to beyond the big daddy, smoothly grown as it's flown, reconfigured one piece at a time after its been broken, then built again. There is only the one matchstick plane, that smoothly grows larger. This is a detailed game system, the procedurally growing and shifting plane. 1. A. And the notes above. I'm expecting at least one plane design phase during the proceduralize the plane phase. 2.oh, so like quit to menu and restart? A but fast build speed back to last size."

- **The reading that drifted.** Build 157's report spoke of five planes and of a spider that carries the plane from one to the next. Tony's plane is one plane: a generator with a size, from the least plane with one prop to sizes past the big daddy. The five named planes are samples of it.
- **A part comes off** (spec 5.4). Input kind 8, a take. A step's word 27 names the part. `grwS` gives a stick the mark 96 when both of its ends are on the plane and no paper lies on it, and a paper square the mark 255. A step with a take builds none. `grwB` raises the generation and starts the pieces' search again. The new kernel `pieG` runs at a search's end: a joint that is a piece of its own with no built stick is gone. The CPU step mirrors it (`takePart`, and the rule in `searchStep`).
- **Why the joint goes at the search's end and not at the take**: the plane's label is its least joint, and the growth's newest joints are the least. A gone joint with the plane's label on it broke the plane's fit (60 cracked sticks in 4 slots on the CPU step).
- **Home and the last size** (spec 9.1). `reach` in `proc/spider.js` holds each part that was whole on the plane at some time. After Home (`reset` with the step's mode 3) she builds those parts back at a part a step and looks at those parts alone (`back`). Then she builds on at her own pace.
- **Three mends**: the CPU's view of the plane is home's from the home step (`fill`), `watch` makes it no second time, and Home drops the parts that she sent ahead from the log (`dropAhead`).
- **The accept test**: its growth line takes six slots more on each plane (a stick under paper, a square that comes off, a stick that comes off, three slots of flight). Its CPU mirror takes a part's change before the air, as the GPU does: the join's slot reads 0.7 um here, where build 156 read 6.4 um.
- Nothing in play sends a take yet.

**Checks here** (the software GPU and the CPU step):

- `python3 -I build.py b158`: 38 of 38 scripts parse, 47 source files, 0 comments that may hide code. The page has 1,011,510 bytes, sha256 `2f1310b2...`.
- `node test/unit.js`: 39 of 39.
- The short test on that page: PASS (179 s alone). The growth's line on both planes: each slot within 1.6 um of the CPU step, no joint past 5 um, and 0 marks, pieces, gone joints and kinds differ. The big daddy: stick 146 comes off, and joint 78 goes 1 slot later (the plane is joint 84's piece then). The one prop: stick 40 and joint 20, 3 slots later (joint 25's piece). The join's slot: 0.699 um and 0.202 um.
- `tools/page_take.js` with 120 parts: RIGHT. The parts came off at steps 371 to 490 (92 sticks and 28 squares), 44 joints went, no stick was damaged, and the plane went from 87.33 g to 80.16 g and flew on at 3.6 m/s. After Home: 302 joins at a part a step, and the plane whole again.
- `tools/page_play.js` (a super build, then a cut at 0.2 m): no page error, and the picture of build 157's run (302 parts by step 341; the cut snaps 14 sticks and leaves the plane 62.69 g; the part leaves, and she builds there again).
- `tools/page_flight.js part` on the big daddy: RIGHT after 1391 s. The same parts as in build 157's run (stick 1978, stick 2024, square 814, sticks 1977, 1979, 1980), 6 of 7 whole, the replay identical, and Home whole. Its steps lie 7 later than in that run: the leave follows the picture, and the picture follows the frames' real times.
- The last three ran on the page before two comment lines of `test/cpu_step.js` changed (sha256 `450efd63...`). The two pages differ in those two lines alone.
- The whole accept test did not run here: its levels' flight and its leaves' flight are for the phone.

**Build 157 on the phone** (Tony's two runs in the Claude app, 2026-12-15): only the pace failed, at 96.0% and 98.4%. The shared pipelines and the one prop were right there (the game's plane: the set within 0.228 um, a stick with its joint 4.311 um). So build 156's 88% was Chrome's page (spec 14.4).

**What the phone decides at build 158** (rule 14.4): `grwS`, `grwA` and `grwB` changed, and `pieG` is new in every step's pieces list (9 dispatches where 8 were). The accept test's growth line holds their slots.

## Open call for Tony (asked in build 158's report)

1. The least plane with one prop. A: build 157's start plane (a keel, two booms and the tail between them: 66 g, 0.6 m of span). B: smaller still: one keel with the prop, a small wing and one small tail on the keel's end, and the two booms come with the second prop (Claude's estimate from today's parts: about 35 g and 0.4 m of span; not designed and not flown). Claude recommends B.

## Next

The design leads, and the engine learns each thing when the plane needs it (spec 16 holds the road).

1. The plane design phase, from Tony's call on the least plane (above). Make the least plane a stage of `proc/grow.js` (a parameter set of `GROW.stages`; by B, `growBuild` needs a tail on the keel's end, and no booms at one prop). Study it rigid first: `tools/stab_study.js` (the trim and the lateral modes of a set of built joints), `F.air.trim`, `F.air.level`. Fly it on the CPU step: `STAGE='...' node tools/fly_spider.js`. Then it is the game's plane (`GAME` in `proc/main.js`) with today's growth, for Tony to fly and judge. Spec 9.1 holds the rules that each size keeps (tail volume, fin volume, static margin, the spiral parameter) and Tony's calls on the growth: every prop count is a stage, the wing, booms and tail grow smoothly, a prop comes when the wing's area can carry it, and a new engine is an event.
2. One generator with a size: each part knows the size at which it comes and the size at which it goes. `growBuild` names sticks by their places, so two sizes share the sticks that lie at the same places, and a part that moves is a part that goes at one place and comes at another. What moves between today's five planes: the props' line (its height follows the balance point), the booms' line, the tail's station (9 bays behind the leading edge on the one prop, 16 on the others), the outer wing's angles and where they start (`dih`, `strutAt`), the wing's depth (a row more for each pair of engines outside a column), the keel and the box.
3. The second prop, which is the first shift of the shape. The spider's takes: her copy of the plane has no take yet (`apply` builds only), her order must build the new parts before she takes the old ones, and Home must drop the takes that she sent ahead too (`dropAhead` with kind 8 beside kind 7 in `fill`). A frame that holds both shapes. A joint's mass that follows its built sticks (today it is the design's).
4. The frame grows in flight, when the plane outgrows its frame: the plane as it stands together with the next sizes' parts. Make the new frame, its levels and its air in the background (`proc/lvjob.js` has the slices for the levels and the lattice; `F.frame.make` and `F.air.make` have none yet). Take it at a step: a plant in flight that keeps the state of the joints that both frames hold. `plant` in `proc/main.js` is the plant at home. A test pair that needs no new design: the one prop with `half` 12 and the placement of `half` 11 (the names of the inner parts stay).
5. After a break. Tony's rules: "When damaged it should equalize taking parts off before building back up", and in an emergency the paper comes down on the unhurt side. The tail and the fins must stay.
6. The woods: trees in reach of a flight and their contacts, with no ground.
7. The second half of Tony's "C" (no hurry): paper that still flies goes on flying when the spider mends its square.
8. The auto trim, if Tony calls for it.
9. The levels' matrices with the growth's newest parts in them.

## Known limits of build 158

- The growth ends at the whole one prop.
- Nothing in play sends a take.
- A joint's mass is the design's from the step in which it comes: half of each of its sticks, built or not. A stick that comes off leaves its mass on its joints while they stand.
- The spider's own weight is not in the step. Her state (place, load, charge, the last size) is not in the snapshot: after a restore she starts at her seat with a full load, and the last size is the plane as it stands.
- A part that is cut off and still in the step does not grow again until it left the screen and the step.
- No band, no charge, no throttle: the prop pulls with one steady force.
- The renderer compiles its pipelines again at each plant (the engine does not).
