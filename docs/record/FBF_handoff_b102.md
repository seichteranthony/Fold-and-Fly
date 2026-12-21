# FOLD → BUILD → FLY: handoff at build 102 — the sweep with a lane a link

`fold-build-fly_b102.html` shows the big daddy's frame (call A) floating in the air, as builds 99 to 101 do. The keeper holds it near a home that wanders, a touch kicks its left wing tip, and each stick shows its glue bend in red (full red at 0.04 rad, about where the glue breaks). The step runs on the GPU. Build 94 stays the playable game. `fbf_sources_b102.zip` holds the new code, `docs/` (the spec, Tony's two documents, this handoff, the older ones in `docs/record/`) and `port/b94/` (build 94's code to port from).

## Tony's calls so far on the new code

- The engine (2026-12-08): "a physics webgpu and a renderer, intermediated by an input and processing layer that deals with the overworld, input, and navigation." And: "This isn't a shooter, a little delay is fine."
- **1A:** one GPU device for the particle engine and the renderer. The renderer reads the particle engine's buffers directly, and only small summaries go to the CPU.
- **2A:** the processing layer and the GPU device live on the page's thread, with no worker.
- The target stays Chrome on his Galaxy S20 Ultra (he opens the downloaded file in Chrome: a `content:` page), and desktop Chrome.
- **Call A at build 96:** the glue holds the angles through a turn at each joint, as in build 94's frame model. The turn carries no mass. Each stick end bends against its joint's turn, and each stick twists between the turns of its two joints.
- **Call A at build 101 (M1's order):** after the solver's speed, the glue's loss, then contacts (the ground, and one tree with a fork, hit by a throw), then breaks, then pieces with the tree fork's test (spec 5.3, test 3). Tony asked when the plane crashes through a fork and into a tree, and chose a tree to hit before breaks.
- M0 passed on the phone at build 98. `docs/record/FBF_handoff_b99.md` describes the step (spec 5.7) and its GPU form, `docs/record/FBF_handoff_b100.md` the one compute pass a frame, and `docs/record/FBF_handoff_b101.md` the workgroups of the cycle.

## Build 101 on the phone (Tony's two runs, SM-G988U, Android 13, Chrome 158, Adreno)

- Every check passed but the pace, the same in both runs: the GPU step 0.644 µm from the CPU step after 3 steps and the GPU twice identical at all 3 moments, the ring 2.413 Hz with 96.0% kept, the spin 99.881%, the kick's glue bend 0.0064 rad, the replay identical, the device loss back in 146 to 702 ms with the state identical, the save.
- The pace: 14.75 to 14.90 ms of GPU time a step, against 13.9 ms at the game's pace. Game time ran at 65.3 to 65.4% of the target (build 100: 54.8%), and 89 to 115 frames of about 645 came late.
- The profile (ms a run): start 0.29, a sweep 3.42 to 3.47 (3 a step), the gradient 0.08 (2), the turns 0.35 to 0.37 (2), the restriction 0.14 (2), the cycle 1.30 (2), the prolongation 0.07 (2), the line search 0.12 to 0.13 (2), the end 0.03, the summary 0.02.
- So the cycle's workgroups worked: 1.30 ms a run, from 5.22. However, the sweep's workgroups made it slower: 3.42 ms a run, from 1.58. A workgroup of 32 lanes for each joint held 5.6 KB of workgroup memory, so only a few joints ran at once on each of the GPU's cores. Each joint then waited through two sums of 5 rounds each and a solve in one lane, and a lane a link left most of the 32 lanes idle (a joint has 8 links at the median).

## Build 102: the sweep, a lane a link

- **The lanes.** On the CPU, the engine packs each color's joints, whole, into workgroups of 64 lanes, one lane a link (`sweepLanes`, the table `swl` in place of the joints by color). About 8 joints share a workgroup: 122 workgroups a sweep for the big daddy's 983 joints (26, 26, 26, 26, 10, 6, 1 and 1 by color), with 90.9% of their lanes busy. A joint with more than 64 links would loop over them, 64 lanes at a time.
- **The kernel.** Each lane finds its link's share of its joint's gradient, 6 by 6 block and energy, and puts it in workgroup memory, packed in 7 parts (the block's place and turn parts are symmetric). Each joint's first lane adds its lanes' shares in the links' order, takes the Newton step on the joint's six unknowns, and puts the step back for its lanes. Each lane finds its link's energy at the four lengths (1, 1/2, 1/4, 1/8), and the first lane adds them and keeps the longest length that lowers the joint's energy. Three barriers, 7 KB of workgroup memory for about 8 joints.
- The sums run in the links' order, as in build 100, so the sweep's arithmetic is build 100's again. The cycle keeps build 101's tree sums.
- The step's math does not change. On SwiftShader the GPU step is 0.806 µm from the CPU step after 3 steps.

## Tests at build 102

- `node test/run_tests.js`: unit 20/20, the parse check, then the page in headless Chrome on a software GPU (SwiftShader). There every check passes but the pace: the GPU step against the CPU step 0.806 µm after 3 steps and the GPU twice identical at all 3 moments, the ring 2.413 Hz with 96.1% kept, the spin 99.892%, the kick's glue bend 0.0064 rad, the replay identical, the device loss identical, the save, the drawing and the copy. The accept test took 852 s there (build 101: 1,265 s).
- The profile on SwiftShader: a step 632.53 ms in one pass. A run of each family: start 17.27 ms, a sweep 33.15 (build 101: 112.86, build 100: 9.39), the gradient 0.56, the turns 65.59, the restriction 0.35, the cycle 177.42, the prolongation 0.34, the line search 5.28, the end 2.39, the summary 1.94. SwiftShader's times rank nothing on the phone (its barriers run on the CPU), but they show the sweep's 122 workgroups and 3 barriers cost far less than build 101's 983 workgroups and 12 barriers.

## Numbers chosen at build 102

- None new. 64 lanes a workgroup is part of the code, not a knob.

## Next

- Tony runs build 102's accept test twice without closing the page, and pastes both reports. The sweep should fall well below build 100's 1.58 ms a run. If a step takes less than 13.9 ms, the pace passes, and with it M1's S1 budget.
- Then the glue's loss (Tony's call on its shape is open: see the report of build 102). Build 94 damps each of its 8 bending shapes at 0.3 of critical (`PHYS.build.damping`, "the glue is lossy, so a wobble dies in a swing or two"). The live structure has no shapes, so the loss must sit in the links. It goes into the step's objective as each damped spring's pull toward its strain of the step before, in the lab, the CPU step and the GPU. The ring test then checks the measured share of critical damping instead of the 96% kept.
- The lab's numbers for that call (an analysis in the frame model's modes, the turns condensed out): the big daddy's first 12 bends run from 2.43 to 17.3 Hz, with 9% to 99% of their strain in the glue (the first bend: 79.5%). A dashpot on each glue bend and twist, its force beta times the glue's stiffness times its rate, with beta = 0.0494 s, gives the first bend 0.30 of critical. It then gives bends 2 to 5 (6.6 to 9.4 Hz) 0.70 to 1.44, bends 10 to 12 (15.5 to 17.3 Hz) 2.3 to 2.5, and the bends that mostly stretch sticks and paper (bend 6 at 10.6 Hz with 19% glue, bend 9 at 15.1 Hz with 9%) only 0.32 and 0.21. Build 94's look, about 0.3 on every bend, needs a second, made-up drag on the frame's bending as a whole (mass-proportional, measured against the rigid motion) mixed with a dashpot on every spring: matched at 2.43 and 17 Hz, it holds 0.20 to 0.30 between them.
- Then contacts (call A), breaks, pieces and the tree fork's test.

## The lab tools (node and Python, not game code)

- `python3 -I tools/frame_lab.py live.json [checks]`: the step with large turns, its start and its end. ngs=K picks the game's solve with K rounds; otherwise the reference, where int=bdf2|euler,NEWTON[,ls] picks the integrator, the Newton steps and the line search, and solve=exact|mg:K the linear solve. Checks: spin, spin:RATE, ring:MM, hit:SPEED.
- `python3 -I tools/solver_lab.py live.json [ways]`: the frame model with turns and the ways to solve its linear system.
- `node tools/export_live.js live.json`: the big daddy's frame out to JSON for the Python labs.
- `node tools/b94_ref.js out.json`: build 94's big daddy from `port/b94/`.

## Working agreements (Tony's rules)

- Tony makes every design call. Ask explicit A/B questions with one recommendation, few of them.
- Ask before adding any new setting or knob. Play-feel numbers may be chosen, but list them in the report.
- Fix the mechanism, with no crutches. Derive behavior from the physics. Keep one path per behavior.
- When a new instruction does not fit the current reading, show how the reading drifted before rebuilding anything. Report a measurement that conflicts with the plan as a point to discuss.
- Deliver builds as downloadable files. Put the report in the final reply text: short literal words, simple tenses, active voice, no semicolons, lists, American spelling.
- One change, one test, one report. Comments at the ends of lines only, and the parse check flags a `//` comment that ends in `;`, `{` or `}`. Parse-check every build.
