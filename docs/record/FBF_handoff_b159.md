# FOLD → BUILD → FLY: handoff after build 159

Written 2026-12-15 by Claude, for the next session. Read this first, then `docs/FBF_spec.md` (the whole spec: sections 9.1, 14.4 and 16 hold build 159; 5.4, 9.1, 14.4 and 16 hold build 158; 9.1 and 14.4 hold build 157; 5.4, 6 and 9.1 hold build 156).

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

- `build.py`: `python3 -I build.py b159` makes `build/fold-build-fly_b159.html` from the 37 modules and runs the parse check. `shared/build.js` names the build.
- `shell.html`: the page around the scripts (its buttons, the spider's marker, the Super build button).
- `shared/`: the build's name, the constants, the layouts, the physical numbers, the vectors.
- `particle/`: `frame.wgsl` (the step's kernels) and `engine.js`.
- `render/`: `draw.wgsl` and `render.js`.
- `proc/`: the page's logic. `grow.js` makes the stages: the one hull (the first stage and the game's plane) and the family's five planes. `grown.js` holds the start plane's image and the growth's order. `spider.js` is the spider. `main.js` holds `plant`, which makes a stage of the family the page's plane.
- `test/`: `cpu_step.js` and `cpu_air.js` (the CPU reference of the step and the air), `accept.js` (the page's own test), `unit.js` (node), `browser.js` (the page's tests in headless Chrome).
- `tools/`: `parse_check.js`, `page_play.js` (the game's own loop in headless Chrome, with pictures), `page_take.js` (parts that come off, and Home), `page_flight.js` (one of the accept test's flights alone), and the lab's studies: `lab_load.js`, `fly_spider.js`, `stab_study.js`, `asym_study.js`, and build 159's `stage_scan.js`, `stage_study.js` and `fly_stage.js` (a stage as a rigid plane at each span of its growth, and its flights on the CPU step with a disturbance or a pull on the controls).
- `docs/`: the spec, this handoff, the perf spec, Tony's bird doc, and `docs/record/` (the older handoffs).

## How to check a build

1. `python3 -I build.py b159`: the page and the parse check (38 scripts, 0 comments that may hide code). Give the build's own name: `shared/build.js` names the build inside the page, and the argument names the file.
2. `node test/unit.js`: 45 tests of the logic of builds 156 to 159 on the CPU, 6 s.
3. `node test/browser.js build/fold-build-fly_b159.html short`: the GPU against the CPU step on the software GPU, 3 to 5 minutes. It plants the big daddy, runs its checks, plants the game's plane and runs the growth's check on it. It must end with PASS.
4. `node tools/page_play.js build/fold-build-fly_b159.html OUTDIR 30,150,190,420,700 0 0.1`: a cruise of the game's plane in the page's own loop, with a super build after the first stop and a cut at 0.1 m after the second, a picture and the numbers at each stop, 3 minutes.
5. `node tools/page_take.js build/fold-build-fly_b159.html OUTDIR 60`: the game's own loop with parts that come off (the last 60 parts of a whole plane, one a step), then Home and the way back to the last size, 3 minutes. It ends with RIGHT.
6. `node tools/page_flight.js build/fold-build-fly_b159.html part`: the accept test's part flight alone on the big daddy, 20 to 25 minutes. Run it when the spider's order, the join, the take or Home changes.
- Headless Chrome needs these flags for WebGPU on the software GPU (they are in `test/browser.js`): `--enable-unsafe-webgpu --enable-features=Vulkan --use-angle=swiftshader --use-webgpu-adapter=swiftshader --disable-vulkan-surface --no-sandbox`. Chrome and Playwright's places are two constants at its top.
- The software GPU takes about a second for a step of the big daddy, 0.4 s for a step of the one prop and 0.2 s for a step of the one hull. The CPU step takes 0.11 s for a slot of the big daddy with the air.
- The 83 unit tests up to build 155 and the older lab tools were lost with build 155's source archive, unless Tony still has `fbf_sources_b155.zip` (he did not say).

## Build 159

**The first stage: the one hull, a small plane with one prop and one tail. It is the game's plane.**

Tony, 2026-12-15, after build 158's report (spec 9.1 holds his three messages word for word):

- "You can start with 1 tail but dual and more tail/fuselage is desirable, else one hit takes the whole tail authority out."
- "The plane should have growth stages like a frog. The plane should start small, and grow bigger until it's silly looking. There will be a performance based max size eventually."
- He stopped Claude's first answer: "Ok calm down man." Then: "The stages should start easy to take off/land and the big plane can be hardest to take off. ... The small plane should be nimble where the later plane will need planning ahead. We're growing up from write brothers to AC 130. We are not frog or bird planes, that was what is referred to as a metaphor."
- "We grow up to planes with at least three tails. Cause the birds attack the tail so you need resilience via some redundancy."

**Take his metaphors as metaphors, and answer calmly.** The planes are planes. Do one step, and report it.

- **The generator** (`proc/grow.js`): a stage with `single` has one hull. Its keel runs back to the tail's last edge, it has no booms and no seats, its tailplane sits on the keel with a spar under each edge as deep as the keel's truss, and it has one fin on the keel. `inc` is the wing's angle to the keel, `keelMin` the keel's least reach, `start` the start plane's half span in bays (`proc/grown.js`'s `x0`; the other stages keep 0.30 m).
- **The stage** `one hull`: half 6, flat 1, dih 12, inc 4, tailArm 3, tailHalf 3, tailChord 2, finRows 1, keel 12, start 4. Whole: 208 joints, 403 sticks, 148 squares, 43.9 g, 0.566 m of span, 1.03 m long, level at 3.40 m/s on 99.0 mN. Start: 176 joints, 38.5 g, 0.38 m of span, 4.66 m/s and 0.43 m/s of sink on that pull. The growth: 2 rings, 84 parts.
- **The study** (spec 9.1 has the numbers): a hull that does not grow makes the start plane the fastest of its stage; a tailplane below 28% of the wing lets a zoom fall into a stall and dive cycle that does not end; the wing 5 degrees or more below its stall at the trim; a dihedral of 12 degrees (14 kills the strips' roll on the whole plane, 6 to 8 keeps a bank).
- `GAME` in `proc/main.js` is `one hull`. The one prop stays a stage of the family: the unit tests and the tools use it.

**Checks here** (the software GPU and the CPU step):

- `python3 -I build.py b159`: 38 of 38 scripts parse, 50 source files, 0 comments that may hide code. The page has 1,014,777 bytes, sha256 `6cf9839b...`. The check caught one comment on the way: a note in the middle of a line of `proc/grow.js` hid two statements behind it.
- `node test/unit.js`: 45 of 45.
- The short test on that page: PASS in 163 s. The big daddy's growth line is build 158's, number for number. The game's plane, the one hull: its start plane (176 of 208 joints, 38.5 of 43.9 g) set at 4.66 m/s with 99.0 mN on its prop, home's image word for word, each slot within 1.2 um of the CPU step, no joint past 5 um, and 0 marks, pieces, gone joints and kinds differ; stick 13 comes off, and joint 1 goes 3 slots later.
- `tools/page_take.js` with 60 parts: RIGHT. 46 sticks and 14 squares came off at steps 157 to 216, 22 joints went, no stick was damaged, and the plane went from 43.95 g to 40.43 g. After Home: 84 joins in 72 steps, and the plane whole again.
- `tools/page_play.js` with `30,150,190,420,700 0 0.1`: the start at 4.7 m/s and 0.4 m/s of sink; a super build builds the 84 parts by step 155; a cut at 0.1 m snaps 16 sticks and leaves the plane 37.2 g, in a dive of 9.5 m/s; the part leaves, she builds there again, and the plane is whole at step 704 after 183 joins in all, with its nose on the way up again. No page error.
- The CPU step (`tools/fly_spider.js`, `tools/fly_stage.js`): the growth at her own pace, 84 parts in 21 s, no cracked end and no snap, the bank within 10.4 degrees; a super build from the start plane settles in 8 s (the pitch up to 11.8 degrees); the whole plane with a speed 67% over its trim settles in 9 s; each control at 20 degrees for a second breaks no glued end.
- The whole accept test and the big daddy's part flight did not run here: no kernel and none of the spider's logic changed.

**Build 158 on the phone** (one run in Chrome, 2026-12-15): only the pace failed, at 89.0%. The take's kernels and `pieG` count as right on the phone's GPU (spec 14.4).

**What the phone decides at build 159**: no kernel changed. The accept test's line on the game's plane runs on the one hull, and the play does.

## Open call for Tony (asked in build 159's report)

1. The start plane is the fastest plane of its stage, because the hull does not grow. A: the hull grows with the wing (the keel's nose gets longer as she builds, and the prop rides its front). B: the auto trim comes first (the tail's strips hold a slow flight at each size). Claude recommends A.

## Next

The design leads, and the engine learns each thing when the plane needs it (spec 16 holds the road).

1. By Tony's answer above. For A: a prop that pulls at the front of the keel as it is built (the props' table in `ast`: `airJ` in `particle/frame.wgsl`, `forces` in `test/cpu_air.js`; data that a step kernel reads, so rule 14.4), the prop's weight with it, and a joint's mass that follows its built sticks (today it is the design's). Then the one hull's keel starts short and grows in the rings.
2. The second stage: the second prop, with two hulls and two tails. It is the first shift of the shape: the spider's takes (her copy of the plane has no take yet: `apply` builds only; her order must build the new parts before she takes the old ones; Home must drop the takes that she sent ahead too: `dropAhead` with kind 8 beside kind 7 in `fill`), and a frame that holds both shapes. The one hull's wing rises from its first bay, and the family's wings are flat out to the booms: one of the two must change, or the wing is built again at the shift.
3. The grown plane has three tails or more (Tony). Today's family has two fins up to four props, and a third on a pylon at five.
4. One generator with a size: each part knows the size at which it comes and the size at which it goes. `growBuild` names sticks by their places.
5. The frame grows in flight, when the plane outgrows its frame (`plant` in `proc/main.js` is the plant at home). A test pair that needs no new design: a stage with a larger `half` and the same placement.
6. After a break. Tony's rules: "When damaged it should equalize taking parts off before building back up", and in an emergency the paper comes down on the unhurt side. The tail and the fins must stay.
7. The woods: trees in reach of a flight and their contacts, with no ground.
8. Later, by Tony's calls of this build: the ground (a take-off and a landing), the bands and the hamster (the pulse and glide phase). Build 94 holds the old game's forms of them (`port/b94/`).
9. The second half of Tony's "C" (no hurry): paper that still flies goes on flying when the spider mends its square.
10. The levels' matrices with the growth's newest parts in them.

## Known limits of build 159

- The growth ends at the whole one hull (0.57 m of span, 84 parts).
- The start plane flies faster than the whole plane (4.7 m/s against 3.4), and it sinks at 0.43 m/s on the whole plane's pull.
- Nothing in play sends a take.
- A joint's mass is the design's from the step in which it comes: half of each of its sticks, built or not.
- The spider's own weight is not in the step. Her state (place, load, charge, the last size) is not in the snapshot.
- A part that is cut off and still in the step does not grow again until it left the screen and the step.
- No band, no charge, no throttle, no ground in the cruise: the prop pulls with one steady force.
- The renderer compiles its pipelines again at each plant (the engine does not).
