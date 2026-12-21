# FOLD → BUILD → FLY: handoff after build 157

Written 2026-12-15 by Claude, for the next session. Read this first, then `docs/FBF_spec.md` (the whole spec: sections 9.1, 14.4 and 16 hold build 157, and 5.4, 6 and 9.1 hold build 156).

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

- `build.py`: `python3 -I build.py b157` makes `build/fold-build-fly_b157.html` from the 37 modules and runs the parse check. `shared/build.js` names the build.
- `shell.html`: the page around the scripts (its buttons, the spider's marker, the Super build button).
- `shared/`: the build's name, the constants, the layouts, the physical numbers, the vectors.
- `particle/`: `frame.wgsl` (the step's kernels) and `engine.js`.
- `render/`: `draw.wgsl` and `render.js`.
- `proc/`: the page's logic. `grow.js` makes the family's five planes. `grown.js` holds the start plane's image and the growth's order. `spider.js` is the spider. `main.js` holds `plant`, which makes a stage of the family the page's plane.
- `test/`: `cpu_step.js` and `cpu_air.js` (the CPU reference of the step and the air), `accept.js` (the page's own test), `unit.js` (node), `browser.js` (the page's tests in headless Chrome).
- `tools/`: `parse_check.js`, `page_play.js` (the game's own loop in headless Chrome, with pictures), `page_flight.js` (one of the accept test's flights alone), and the lab's studies: `lab_load.js`, `fly_spider.js`, `stab_study.js`, `asym_study.js`.
- `docs/`: the spec, this handoff, the perf spec, Tony's bird doc, and `docs/record/` (the older handoffs).

## How to check a build

1. `python3 -I build.py b157`: the page and the parse check (38 scripts, 0 comments that may hide code).
2. `node test/unit.js`: 30 tests of the logic of builds 156 and 157 on the CPU, 4 s.
3. `node test/browser.js build/fold-build-fly_b157.html short`: the GPU against the CPU step on the software GPU, 3 to 5 minutes. It plants the big daddy, runs its checks, plants the game's plane and runs the growth's check on it. It must end with PASS.
4. `node tools/page_play.js build/fold-build-fly_b157.html OUTDIR 30,380,420,640 0 0.2`: a cruise of the game's plane in the page's own loop, with a super build after the first stop and a cut at 0.2 m after the second, a picture and the numbers at each stop, 5 minutes.
5. `node tools/page_flight.js build/fold-build-fly_b157.html part`: the accept test's part flight alone on the big daddy, 15 to 25 minutes. Run it when the spider's order or the join changes.
- Headless Chrome needs these flags for WebGPU on the software GPU (they are in `test/browser.js`): `--enable-unsafe-webgpu --enable-features=Vulkan --use-angle=swiftshader --use-webgpu-adapter=swiftshader --disable-vulkan-surface --no-sandbox`. Chrome and Playwright's places are two constants at its top.
- The software GPU takes about a second for a step of the big daddy and 0.4 s for a step of the one prop. The CPU step takes 0.11 s for a slot of the big daddy with the air.
- The 83 unit tests up to build 155 and the older lab tools were lost with build 155's source archive, unless Tony still has `fbf_sources_b155.zip` (he did not say).

## Build 157

**A wee one prop plane: the page's plane is a stage of the family, the spider mends before she builds new, and her super build.**

Tony, 2026-12-15, with build 156's two phone runs: "We should start from a wee one prop plane. The game is about smoothly growing the plane bigger and bigger by collecting bits. For now the bits are free and we're tuning the feel of it. Calls: 1. yes. Papering damaged spars before straightening them is good gameplay. Building crooked is not. 2. A. But we dont care too much about that, it's literally just graphics effects after it stops being connected. 3. What?" And then: "Super heal should be super build. And as it is, it doesn't add much build speed as the largest wait is spider travel. For super build the spider "teleports" with an extreme travel speed."

- **The reading that drifted.** Build 156 started with the big daddy's middle: 696 joints, 148 g, 3 props. Tony means the family's smallest plane first. No wee plane lies inside the big daddy: its centre prop sits 0.82 m ahead of the wing and its tail 0.77 m behind it. The family's five planes are five frames that do not hold each other (spec 9.1 has the counts).
- **The page's plane is a stage of the family** (`proc/main.js`'s `plant`). The game plants the one prop (`GAME`): 429 joints, 87.3 g, a span of 1.00 m. The accept test plants the big daddy for its run and the game's plane again at its end. A plant makes a new engine and renderer and drops the plane before, with its buffers, its snapshots and its input log.
- **The engine's pipelines stay with the device** (`gpu.kit` in `particle/engine.js`): each further engine on the device takes them as they are.
- **The one prop's growth**: the start plane is its middle (311 joints, 66.3 g, 5.3 m/s and 9.2 degrees down on its prop's 166 mN). 302 parts wait in 5 rings (`proc/grown.js`'s `rings`: a ring each 4.3 cm of span). About 80 s at her pace. The whole one prop holds level at 3.1 m/s.
- **The order in a ring**: paper, then the damaged sticks, then the new sticks (build 156: paper, new sticks, damaged sticks).
- **The super build** (build 156's super heal): in its run she goes at 4500 m/s, a part takes its fix time alone, and she builds a part a step. Each part's twin follows at once (`KH` is gone). `PHYS.spider.superBuild`, `F.spider.superBuild`, the button `#super`.
- **The accept test's new line**, "the game's plane": the growth's check (`growCheck`) on the game's plane at the test's end.
- **A fault of build 156, mended**: the accept test's end did not clear the input log, so the game after a test started with the test's last log. `plant` clears the log.
- **The accept test's pace flight** starts at the pacer's slow rate, as the page stood before each run up to build 156, so its numbers stand against the older reports.

**Checks here** (the software GPU and the CPU step):
- The parse check: 38 of 38 scripts, 0 comments that may hide code.
- `node test/unit.js`: 30 of 30.
- The short test: PASS in 179 s. The big daddy's checks hold build 156's numbers on the shared pipelines. The game's plane: the image word for word, the set within 0.089 um, the flights 0.171 and 0.450 um, a stick with its joint 4.338 um, the slot after it 1.462 um.
- The page's own loop (`tools/page_play.js`): the cruise at 5.3 m/s with a sink of 0.9 m/s, a super build of all 302 parts from step 38 to step 340 with no damaged stick, a cut at 0.2 m (14 sticks snapped, the plane is the 62.7 g part), the cut part's leave, and her new parts there at a part a step. No page error.
- The accept test's part flight alone on the big daddy (`tools/page_flight.js part`, 21 minutes): every clause right with the new order. The spider's 7 parts came at steps 508 to 646, 13 steps apart or more, 6 of them whole at step 645, and the replay from the snapshot gave the same state and the same 505 summaries.
- The whole growth of the one prop on the CPU step (`node tools/fly_spider.js 10800`, 6 minutes): all 302 parts in 89 s of game time at her pace, with no hand on the controls. No cracked end, no snapped stick, the bank within 3.7 degrees, the heading up to 39 degrees off, and the whole plane level at 3.20 m/s at the end.
- The whole accept test did not run here (more than half an hour on the software GPU).

**What the phone decides** (rule 14.4): the whole accept test on the shared pipelines, its new line on the one prop, and in play the pace on the one prop and the super build's part a step.

## Build 156 on the phone

Tony's two runs (2026-12-15) failed on the pace alone: 88.2% and 88.5% of game time. Every other clause was right, the growth's and the three flights' too (the leaves' flight: 3 of 3 squares left). The step is no slower than before (13.5 ms in one pass). The runs came from Chrome 158 (a `content:` page), where build 143 ran at 91%. The runs of builds 144 to 155 came from the Claude app, at 96% to 99%. So the fall is most likely the browser (spec 14.4).

## Open calls for Tony (asked in build 157's report)

1. How the plane grows past the one prop. A: the family's planes keep their shapes, and the spider takes parts off and builds them again at their new places (his words at build 81: "the wing, booms and tail grow smoothly while the crew box moves", and "the spider takes the box to make each new engine"). The engine then learns two things: a part comes off, and the frame grows in flight. B: Claude changes the planes so that each holds the one before it, and the growth only adds parts. Claude recommends A.
2. Home: after Home the next cruise starts with the small start plane again (builds 156 and 157), or with the plane as big as the spider built it. Claude recommends the start plane while the bits are free.

## Next

1. The growth past the one prop, by Tony's answer. For A, in this order: (a) a part comes off (a new input and its kernel work: a stick's mark goes to 64 and a square's to 255, and a joint with no stick left is a gone joint), (b) the family's planes with as many shared places as they allow (one height for the props' line, one line for the booms), so that few parts move, (c) the engine's frame as the plane with the next size (a plant in flight that keeps the state of the joints that both frames hold), (d) the spider's order for parts that move (the tail steps back a row at a time, the box takes the keel's place).
2. The woods: trees in reach of a flight and their contacts, with no ground. The contacts' kernels read up to 8 capsules from the world's table. Build 94's trees are in `port/b94/flight.js` (`growTree`, `growConifer`, `tipTree`). A joint that is not built stands still where the set put it, so the contacts' kernels must leave gone joints out before a tree stands there.
3. The second half of Tony's "C" (no hurry, by his answer 2): paper that still flies goes on flying when the spider mends its square.
4. The auto trim, if Tony calls for it. The one prop leans slowly at half spans from 0.33 to 0.42 m, and nothing holds a heading.
5. The levels' matrices with the growth's newest parts in them (the rest of the coarse correction).

## Known limits of build 157

- The growth ends at the whole one prop.
- A joint's mass is the design's from the step in which it comes: half of each of its sticks, built or not.
- The spider's own weight is not in the step. Her state (place, load, charge) is not in the snapshot: after a restore she starts at her seat with a full load.
- A part that is cut off and still in the step does not grow again until it left the screen and the step.
- No band, no charge, no throttle: the prop pulls with one steady force.
- The renderer compiles its pipelines again at each plant (the engine does not).
