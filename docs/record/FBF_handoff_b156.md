# FOLD → BUILD → FLY: handoff after build 156

Written 2026-12-15 by Claude, for the next session. Read this first, then `docs/FBF_spec.md` (the whole spec: sections 5.4, 6, 9.1, 14.4 and 16 hold build 156).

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

- `build.py`: `python3 -I build.py b156` makes `build/fold-build-fly_b156.html` from the 37 modules and runs the parse check. `shared/build.js` names the build.
- `shell.html`: the page around the scripts (its buttons, the spider's marker, the Super heal button).
- `shared/`: the build's name, the constants, the layouts, the physical numbers, the vectors.
- `particle/`: `frame.wgsl` (the step's kernels) and `engine.js`.
- `render/`: `draw.wgsl` and `render.js`.
- `proc/`: the page's logic. New at build 156: `grown.js` (the start plane's image and the growth's order) and `spider.js` (the spider). `mend.js` is gone: the spider holds the order.
- `test/`: `cpu_step.js` and `cpu_air.js` (the CPU reference of the step and the air), `accept.js` (the page's own test), `unit.js` (node), `browser.js` (the page's tests in headless Chrome).
- `tools/`: `parse_check.js`, `page_play.js` (the game's own loop in headless Chrome, with pictures), and the lab's studies: `lab_load.js`, `fly_spider.js`, `stab_study.js`, `asym_study.js`.
- `docs/`: the spec, this handoff, the perf spec, Tony's bird doc, and `docs/record/` (78 older handoffs).

## How to check a build

1. `python3 -I build.py b156`: the page and the parse check (38 scripts, 0 comments that may hide code).
2. `node test/unit.js`: 24 tests of build 156's logic on the CPU, 4 s.
3. `node test/browser.js build/fold-build-fly_b156.html short`: the GPU against the CPU step on the software GPU, 3 to 5 minutes. It must end with PASS.
4. `node tools/page_play.js build/fold-build-fly_b156.html OUTDIR 40,130,220 0`: a cruise in the page's own loop with a super heal, three pictures and the numbers at each stop, 6 minutes.
- Headless Chrome needs these flags for WebGPU on the software GPU (they are in `test/browser.js`): `--enable-unsafe-webgpu --enable-features=Vulkan --use-angle=swiftshader --use-webgpu-adapter=swiftshader --disable-vulkan-surface --no-sandbox`. Chrome and Playwright's places are two constants at its top.
- The software GPU takes about a second for a step of the big daddy. The CPU step takes 0.11 s for a slot with the air.

## What the earlier handoff got wrong

The file that came into this session as `FBF_handoff_b156.md` (now `docs/record/FBF_handoff_b156_cut.md`) was the spec with its long lines cut, plus a tail that a degraded session wrote. Three things in it were wrong:

1. It said Tony chose "A" for the paper's mend. He answered "C" (spec 9.1 holds his words).
2. It did not hold build 155's two runs on the phone (spec 16 holds them now).
3. Its archive, named complete, held 3 of the 36 modules, and no build script, no shell, no unit tests and no tools. Build 156 recovered the 36 modules from build 155's page (the rebuilt page was the same, byte for byte) and wrote the build script, the parse check, the page driver and the unit tests again. The 83 unit tests up to build 155 and the older lab tools are lost, unless Tony still has `fbf_sources_b155.zip`.

## Build 156

**The plane starts small and grows: the props pull, the spider builds, and her super heal.**

- **The start plane** (`proc/grown.js`): the big daddy's middle, every joint within 0.30 m of the middle line: 696 of 1098 joints, 148 of 231 g, 3 of 5 props. A joint that is not built is a gone joint. Home makes the start plane from one read-only table, home's image (`hom`: `pre`, `pieH`, `airH`). With no image the table is zeros and home makes the whole plane, as the accept test's own flights do.
- **The props' pull** (`airJ`): 97.4 mN on each prop, the pull that holds the whole design level. The start plane dives on its three props (7.5 m/s, sink 4.2 m/s) and flattens out as the wing grows.
- **The spider** (`proc/spider.js`): a worker on the page with a place on the frame, build 94's pace (a walk at 4.5 m/s, 0.2 s a stick, 0.1 s a square), a load of 20 sticks and 20 paper, and a new load at the nearest engine. Each part joins the input log at the step where her work on it ends. Her order: ring by ring along the span, paper first, then new sticks, then damaged sticks, the nearest first, and beyond the start plane each part and then its twin on the other side.
- **The super heal**: a button with a charge (60 s of cruise). In its run (8 s) the fix time is 0.01 s and her load has no end: 25 to 40 parts a second.
- **The mend of a damaged stick**: the join mends a stick of the plane with a cracked end, a snap or a severed tack.
- **The levels follow the work** (`proc/lvjob.js`, `proc/levels.js`, `prolong0`): a queue in place of "the newest ask wins", a rigid row for each joint that is not built yet, and no correction for a joint that is still gone.
- **The first flight is the cruise.** The three throws at the tree stay in the accept test.
- The snapshot's version is 24, so a saved flight from build 155 does not load.

**Checks here** (the software GPU and the CPU step):
- The parse check: 38 of 38 scripts, 0 comments that may hide code.
- `node test/unit.js`: 24 of 24.
- The short test: PASS. Every check of the whole plane holds build 155's numbers (0.387 um at the start, the contacts' farthest joint 0.34 um, the catch 0.079 um, the pieces 3 pieces in 2 steps). The new clause "the growth": the image after a set word for word, 5 slots within 6.4 um of the CPU step, one joint past 5 um.
- The page's own loop (`tools/page_play.js`): a cruise at 7.49 m/s, a super heal's run of 57 parts in 178 steps, the lattice's acts at steps 94, 142 and 190, no damaged stick, no summary that is not finite, no page error.
- The accept test's part flight alone (`tools/page_flight.js`), on the page before the twin rule: every clause right. The spider's 7 parts came 13 steps apart or more, and the replay from the snapshot gave the same state and the same 436 summaries.
- The whole accept test did not run here (more than half an hour on the software GPU). The levels' flight and the leaves' flight changed and did not run: see "What the phone decides".

**The findings** (spec 9.1 and 5.4):
1. The big daddy's outer wing holds its dihedral, most at the tips. A part of the big plane holds a straight line only while it is nose-heavy and fast. So the start plane keeps its whole nose. With the nose cut at 0.75 m it glides twice as flat and spirals within 10 s.
2. The start plane has little damping in roll. One ring's sticks on one side roll it at 15 degrees a second, and an engine's prop on one side turns it. Two rules that balanced counts failed in the ring of the outer engines (a bank of 14 to 18 degrees, cracked ends). So the spider builds each part and then its twin. Under that rule the same ring flew 25 s with the bank within 1.2 degrees and the heading within 2.
3. Nothing holds the heading. The whole growth did not fly on the CPU step under the last rule: the phone's play decides.
4. The coarse correction lives through the growth in most slots: its mean length is 0.58 to 0.65 of the whole (build 155: 0.03). The levels' matrices do not hold the parts that came since their read, so in stretches the line search takes a short step or none. One glued end cracked in 25 s of the engines' ring, and the spider mended it.

**What the phone decides** (rule 14.4):
- The whole accept test. Its own flights fly the whole plane (`regrow(false)` at its start, the start plane again at its end).
- The flights that changed: the levels' flight (an act may come a delay after the act before), the leaves' flight (the spider holds still, so the three squares must leave: build 155's wrong clause), the part's flight (a leave now asks for new levels; the spider's six parts come at her pace, 12 steps apart at the least; a mended stick may crack again).
- The kernels that changed: `pre`, `pieH`, `airH`, `papS`, `grwS`, `prolong0`, `airJ`. `airJ` binds 8 buffers, the most that a kernel may.
- In play: the pace with the spider at work, and the start plane's flight.

## Open calls for Tony (asked in build 156's report)

1. "But new build should be clean frame shape" (2026-12-14). Claude's three readings: a new flight starts from a clean frame; what the spider builds stands in the design's shape; a damaged spar is mended so that the frame is clean again. Build 156 does what the three share.
2. The heading: an auto trim that holds the wings level and the heading (spec 9.4: Tony's "passive trims", his 95%), or the player's hand alone for now. Claude recommends the auto trim next after the paper's second half.
3. Home: the start plane again each time (build 156), or the plane as the spider built it.

## Next

1. The second half of Tony's "C": paper that still flies goes on flying when the spider mends its square. Claude's plan: the paper's table gets a second slot for each square (a flier's slot); `grwS` copies a flying square's rows there before it clears them; `papS` steps the flier slots and takes their leaves; the draw and the two kernels that say what shows cover both slots. The accept test's leaves flight then lets the spider work and checks that a mend keeps the flier.
2. The woods: trees in reach of a flight and their contacts, with no ground. The contacts' kernels read up to 8 capsules from the world's table. The logic writes the nearest trees there at fixed steps. Build 94's trees are in `port/b94/flight.js` (`growTree`, `growConifer`, `tipTree`). A joint that is not built stands still in the world where the set put it, so the contacts' kernels must leave gone joints out before a tree stands there.
3. The auto trim, if Tony calls for it.
4. The levels' matrices with the growth's newest parts in them (the rest of the coarse correction).

## Known limits of build 156

- A joint's mass is the design's from the step in which it comes: half of each of its sticks, built or not.
- The spider's own weight is not in the step. Her state (place, load, charge) is not in the snapshot: after a restore she starts at her seat with a full load.
- A part that is cut off and still in the step does not grow again until it left the screen and the step.
- No band, no charge, no throttle: each prop pulls with one steady force.
- The page's title still says build 95.
