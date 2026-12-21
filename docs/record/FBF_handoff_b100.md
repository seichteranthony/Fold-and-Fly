# FOLD → BUILD → FLY: handoff at build 100 — M1's step in one compute pass a frame

`fold-build-fly_b100.html` shows the big daddy's frame (call A) floating in the air, as build 99 does. The keeper holds it near a home that wanders, a touch kicks its left wing tip, and each stick shows its glue bend in red (full red at 0.04 rad, about where the glue breaks). The step runs on the GPU. Build 94 stays the playable game. `fbf_sources_b100.zip` holds the new code, `docs/` (the spec, Tony's two documents, this handoff, the older ones in `docs/record/`) and `port/b94/` (build 94's code to port from).

## Tony's calls so far on the new code

- The engine (2026-12-08): "a physics webgpu and a renderer, intermediated by an input and processing layer that deals with the overworld, input, and navigation." And: "This isn't a shooter, a little delay is fine."
- **1A:** one GPU device for the particle engine and the renderer. The renderer reads the particle engine's buffers directly, and only small summaries go to the CPU.
- **2A:** the processing layer and the GPU device live on the page's thread, with no worker.
- The target stays Chrome on his Galaxy S20 Ultra (he opens the downloaded file in Chrome: a `content:` page), and desktop Chrome.
- **Call A at build 96:** the glue holds the angles through a turn at each joint, as in build 94's frame model. The turn carries no mass. Each stick end bends against its joint's turn, and each stick twists between the turns of its two joints.
- M0 passed on the phone at build 98. `docs/record/FBF_handoff_b99.md` describes the step (spec 5.7) and its GPU form at build 99.

## Build 99 on the phone (Tony's two runs, SM-G988U, Android 13, Chrome 158, Adreno)

- Every check passed but the pace, the same in both runs. The GPU step against the CPU step: 1.923 µm after 3 steps of a 1 m/s kick, and the GPU twice identical, at all 3 moments (the start, after the flight, after the device loss). The ring: 2.413 Hz with 96.0% kept. The spin: 99.885% kept. The kick: a glue bend of 0.0064 rad. The replay identical, all joints finite, the device loss back in 160 to 162 ms with the state identical, the save 123 KB in 3 chunks.
- The pace: the GPU took 56.4 to 56.8 ms a frame for 1.56 steps, so about 36 ms a step. Game time ran at 30.5% of the target, with 273 late frames in 694. The CPU took 0.80 ms a frame. The game's pace (120 steps a second of game time, at 60% of real time) is 72 steps a second, so a step may take 13.9 ms of GPU time at most.
- So the Adreno computes the step right, and the step is 2.6 times too slow.

## Build 100: the same step, faster on a mobile GPU

- **One compute pass a frame.** Build 99 gave each of a step's 150 dispatches its own compute pass (build 98's rule against the Adreno's stale reads), about 230 passes a frame. Now all the steps of a frame go in one pass. Each kernel has two bind groups with only its buffers, and a dispatch takes its kernel's second group when the dispatch before it used the first. So no two dispatches in a row share a bind group, in the game and in the tests. Build 98 found this way right on the phone's GPU in its fast state, where one bind group kept across dispatches read stale data (build 97).
- **No array indexed at run time.** A mobile GPU keeps an array indexed at run time in slow memory. A joint's 6 by 6 Newton block is now four 3 by 3 parts, solved through the 3 by 3 inverse of its place part and then of its Schur complement. A block of the rest levels is 12 vec4s (four 3 by 3 parts by columns), with three product helpers (`mulv`, `mulr`, `mult`).
- **The best-fit turn by Müller's iteration** (Müller, Bender, Chentanez and Macklin 2016), instead of Jacobi sweeps on Horn's 4 by 4 matrix: at most 12 steps. The whole plane's fit starts from no turn, because a step turns the shape only a little. A cell's turn starts from the turn of its first joint, near its own. The CPU step keeps Horn's method in f64, and the two agree within the test's 5 µm.
- **A workgroup for each node of the cell tree.** Build 99 gave each node one thread, so one thread summed the whole plane's 983 joints twice for the root. Now 64 threads share a node's joints and add their sums in workgroup memory.
- **A profile in the accept test.** The line `profile:` gives a step's GPU time in one pass and with a pass for each dispatch, and each family of dispatches (the start, a sweep, the gradient, the turns, the restriction, the cycle, the prolongation, the line search, the end, the summary), each run 8 times in one pass, by the GPU's timestamps.
- The step's arithmetic and the CPU step do not change. The snapshot stays version 2.

## Tests at build 100

- `node test/run_tests.js`: unit 20/20, the parse check, then the page in headless Chrome on a software GPU (SwiftShader). There every check passes but the pace: the GPU step against the CPU step 0.933 µm after 3 steps and the GPU twice identical at all 3 moments, the ring 2.413 Hz with 96.0% kept, the spin 99.873%, the kick's glue bend 0.0064 rad, the replay identical, the device loss identical, the save, the drawing and the copy.
- The profile on SwiftShader: a step 237.37 ms in one pass, 244.77 ms with a pass for each dispatch. A run of each family: start 16.58 ms, a sweep 9.39 (3 a step), the gradient 0.70 (2), the turns 78.90 (2), the restriction 0.68 (2), the cycle 15.13 (2), the prolongation 0.76 (2), the line search 6.88 (2), the end 2.80, the summary 2.05. SwiftShader runs a workgroup's threads on the CPU, where each workgroup barrier costs much, so the turns look far worse there than they should on a phone. Only the phone's profile can rank the parts.

## Numbers chosen at build 100

- None new. `FBF.SOLVE` keeps build 99's numbers: 2 rounds a step, 5 start points, a joint's 4 step lengths (1 to 1/8), a coarse correction's 5 (1 to 1/16), the levels' damping 0.6, a cell's lean 0.05, leaves of 12 sticks, the whisker 1e-6. The turn's iteration: 12 steps, a fixed count of the code and not a knob.

## Next

- Tony runs build 100's accept test twice without closing the page, and pastes both reports. The checks at the 3 moments show whether the one pass stays right on the Adreno. The `profile:` line shows where a step's GPU time goes on the phone, and what the one pass saves.
- If a step still takes more than about 13 ms there, the profile picks the next part to speed up.
- Then M1 goes on: the glue's loss (PHYS.build.damping is 0.3 of critical; this step has only BDF2's own loss, so the frame rings much longer than build 94's), breaks (the glue at about 0.04 rad), pieces and contacts.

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
