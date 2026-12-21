# FOLD → BUILD → FLY: handoff at build 98 — each dispatch in its own compute pass; M0 passed; M1's solver measured in the lab

`fold-build-fly_b98.html` is still the M0 skeleton: a dummy structure, not yet the game. Build 94 stays the playable game. `fbf_sources_b98.zip` holds the new code, `docs/` (the spec, Tony's two documents, the handoffs, with the older ones in `docs/record/`) and `port/b94/` (build 94's code to port from).

## Tony's calls so far on the new code

- The engine (2026-12-08): "a physics webgpu and a renderer, intermediated by an input and processing layer that deals with the overworld, input, and navigation." And: "This isn't a shooter, a little delay is fine."
- **1A:** one GPU device for the particle engine and the renderer. The renderer reads the particle engine's buffers directly, and only small summaries go to the CPU.
- **2A:** the processing layer and the GPU device live on the page's thread, with no worker.
- The target stays Chrome on his Galaxy S20 Ultra (he opens the downloaded file in Chrome: a `content:` page), and desktop Chrome. The Claude app's viewer is not the target.
- **Call A at build 96:** the glue holds the angles through a turn at each joint, as in build 94's frame model. The turn carries no mass. Each stick end bends against its joint's turn, and each stick twists between the turns of its two joints.
- The spec (`docs/FBF_spec.md`) carries these calls: sections 5.1, 5.7, 8.1, 14, 15, 16 and Appendix A, each change tagged with its date or build. Build 95's handoff (in `docs/record/`) has the probe's numbers on the S20 Ultra.

## Build 97 on the phone (Tony, 2026-12-08, 17:06 UTC, two accept runs without closing the page)

- Run 1 (the page fresh): every way of recording the step matched its CPU twin (0.149 µm after 1 step, three runs alike), the flight's truss too (0.596 µm), and again after the device loss. Every summary finite. The order checks found no wrong word.
- Run 2 (one GPU reset before it): the step recorded in one compute pass came out wrong, and wrong the same way every time: 1,677.424 µm and 343.4120 mm/s after 1 step, three runs alike. The flight's truss: 1,699.686 µm. After the device loss: 1,675.367 µm, then not finite. The flight went not finite at step 136, after the push at step 120.
- In the same run 2, the step with a compute pass for each dispatch matched its twin: 0.149 µm after 1 step, 3.219 µm after 50, as in run 1. The order checks, in whole numbers, found no wrong word.
- The GPU took 2.0 ms a frame in run 2 and 5.7 ms in run 1. Build 96's runs showed the same: 2.6 ms in the bad run, 5.8 ms in the good one. So the fault comes with the GPU's fast state. The probe's 3,000-joint solve (1.28 ms a step, not finite) probably ran in that state too.
- `tools/stale_model.js` models the step's dispatches on the CPU, with a dispatch that reads the buffers from before the dispatch before it. A velocity pass that reads the places from before the gather gives 343.4120 mm/s, the phone's number to the fourth decimal. The places do not match that model alone (935 µm against 1,677 µm), so more reads go stale.
- localStorage works on the phone: 861 KB in 15 chunks over 248 ms, the longest chunk 7.7 ms. Build 96's runs were also without a close between them (Tony). In a bad run the grid turns red and leaves the view.
- The pace line read "game time 90.6%" with 72 steps a second: build 97's test stopped the loop for its checks, and the pacer counted the stop as flight time.

## Build 98: the fix and its check

- **Each dispatch in its own compute pass.** `particle/engine.js` begins a pass for each dispatch and sets the bind group again in it. The step's first pass writes the start timestamp and its last pass the end. This is the one way the phone's fast state got right in build 97. It is a way around the GPU's fault, not a fix of our step, and the step's math does not change.
- **The pacer restarts after a stop.** While the loop stands still, the pacer forgets its last frame.
- **The step checks, at three moments** (the start, after the flight with the GPU warm, after the device loss): the engine's way, three runs at 192 joints and one at 3,000. The engine's way decides the check. Three other ways, in one compute pass, show the fault: build 97's (one bind group a step), two identical bind groups set in turn, and a bind group for each kernel with only its own buffers. The order check adds vec4s in 3 and 47 workgroups, as the step reads.
- The cost: 35 passes a step, about 42 a frame. The headless CPU time per frame stays the same. The phone will show its own.

## Build 98 on the phone (Tony, 2026-12-08, 17:36 UTC, two accept runs without closing the page)

- Both runs PASS: 60 fps, 0 late frames, game time 100% and 99.8%, the twin, the replay, the finite check, the device loss (178 ms and 47 ms) and the save. CPU 0.70 ms a frame with 42 passes a frame (0.50 ms at build 97 with one pass). The longest save chunk took 13.1 ms in run 1 and 3.7 ms in run 2.
- The fault came once more, at the start of run 2, in build 97's way only: 1,677.096 µm and 343.4120 mm/s, three runs alike. In the same moment, two bind groups set in turn and a bind group for each kernel (both in one compute pass) stayed right, and so did the engine's way. After the flight, build 97's way was right again.
- So the fault needs one bind group kept across many dispatches with a dynamic offset, and a new bind group set before each dispatch avoids it. The order check (one bind group, no dynamic offset) never failed. M1 records each kernel with its own bind group in one compute pass, with ping-pong buffers so that two dispatches in a row never share a bind group, and keeps the checks.

## M1's solver in the lab (after build 98): `tools/solver_lab.py`

- The model: the big daddy's frame with a turn at each joint (call A), 983 joints, 6 unknowns each (the turns carry no mass). Implicit Euler at 1/120 s, which rings the first bend at 2.419 Hz (2.432 Hz true). Each way of solving the step's linear system rings from rest in a bending mode, and the frequency says how stiff it keeps the frame.
- Jacobi: no swing back at 10 or 100 sweeps a step. Conjugate gradients with block Jacobi: 8.7% of the stiffness at 100 iterations.
- The cell tree (build 94's cellTreeGen: 23 pieces of parts, 260 leaves of 12 sticks at most) as levels, each level's unknowns its cells' rigid motions: 983 > 260 > 133 > 72 > 42 > 29 > 25 > 23 > 1.
  - Two levels with an exact solve of the leaves' level: 99.9% with 3 conjugate-gradient iterations. But that solve is too big for the GPU.
  - All levels with plain rigid maps between levels: no swing back, with Jacobi or Chebyshev smoothing, V- or W-cycles. Smoothing the maps of only the first one or two levels: 7% to 71%.
  - All levels with smoothed maps (smoothed aggregation), one damped block-Jacobi sweep before and after each level (damping 0.6): 5 conjugate-gradient iterations a step, a cycle each, keep 99.8%, about 100%, 100.1%, 100.2% and 101.6% of the stiffness in bending modes 1, 2, 3, 6 and 10. Without conjugate gradients, 3 cycles keep 98.7% of mode 1 but 62% of mode 2.
- The coarse levels fill in (72 cells: every pair coupled), so making the levels again costs 1.33 million products of 6 by 6 blocks, 287 million multiply-adds: too much for every step.
- Levels made once at rest, then turned each step with each cell's best-fit turn (fitted top down over the joints its sticks touch, leaning on its parent's turn where those joints cannot tell), give this error after 5 iterations (fresh levels: 0.7%): the plane turned 34°, 0.8%. The wing bent 60 mm at its tip, 4%. Bent and turned, 3%. Bent in two shapes, 5%. The left wing cut off (30 links), with the levels from before the cut, 0.8%. The rest levels without the turns: 30% for the bent wing.
- The first plan for the GPU step (replaced by the joint-by-joint solve, below): the step's matrix from the current links each step (exact), the cells' turns each step, and 5 conjugate-gradient iterations with a cycle down the turned rest levels. About 50 dispatches an iteration and 270 a step, and about 20 million multiply-adds a step. Slow motion gets more iterations (spec 5.7). A break needs no new levels.

## M1's step with large turns in the lab: `tools/frame_lab.py`

- The model: each joint a place and a velocity (its mass) and a turn as a unit quaternion (no mass). A stick pulls (k_a/2 (l - L)^2), each glued end bends (k_g/2 |R(q_E) e0 - e|^2, build 94's model when small), each stick twists (k_g/4 tau^2, tau the turn of q_j against q_i about the stick), each paper tie pulls. The energy does not change when the whole plane turns.
- The step: BDF2 at 1/120 s (implicit Euler on the first step) finds the places of least G: the energy plus the inertia's pull toward the predicted places y.
- Before the start fix (below), with an exact solve and one Newton step: a free plane spinning at 2.18 rad/s keeps 100.0% of its spin momentum for 2 s (implicit Euler kept 93%: it brakes any spin), and 99.4% at 4 rad/s. The first bend rings at 98.8% to 99.1% of its stiffness at 5 mm and 20 mm. At 60 mm it rings 8% stiffer when the Newton steps converge: the frame's own stiffening.
- **The start decides whether a step adds energy.** A solve that lowers G leaves no more strain than its start has. Each solve started at y. A hit's velocity stretches sticks: for a 1 m/s kick on the left tip's 7 joints (1.04 g, 5.2e-4 J), y puts the tip 8.3 mm down while its neighbors stay, and G at y is 17.8 J. The answer is G = 4.8e-4 J, with the tip 0.75 mm down: the sticks stop the tip within the step. A solve that stops early keeps part of the 17.8 J as strain, and the strain turns into motion. That is why the joint-by-joint solve blew up at step 12, with every coarse correction refused.
  - This corrects an earlier note here: "three Newton steps with an exact solve hold 1 m/s" was a solve that did not finish. After its first step the frame held 2.8e-2 J, 54 times the kick's energy. Run long, Newton from y does reach the answer, after about 10 Newton steps.
  - It also corrects "the rest levels do not fit the shape near a hit": with the new start, the Newton step with the cell tree's linear solve holds a 1 m/s kick and the 4 rad/s spin with one Newton step of 5 iterations, and a 3 m/s kick with two and a line search.
  - The fix, in both solves: the solve starts at the point of least G on the line from the shape carried rigidly toward y (the mass-weighted best fit of the current shape to y, which leaves the energy as it is) to y itself, at 0, 1/4, 1/2, 3/4 or all of the way. y wins in a ring, the carried shape in a hit, and both fit a spin.
  - At the end, the shape and its turns go where the shape best fits y. The solve's forces are internal, so the plane keeps its momentum. The linear form of this, used before, turned the places but not the turns, and so bent every glue joint a little: in one hit step it raised the strain from 1.7e-6 J to 1.3e-5 J.
- The game's solve (`ngs=K`): K rounds of a sweep and a coarse correction, then a sweep.
  - A sweep: the joints by 8 colors (no two joints of one color share a link). Each joint takes a Newton step on its own six unknowns (its 6 by 6 block with the inertia), halved up to 4 times until its own links' energy and its inertia go down.
  - A coarse correction: the step's gradient, turned into each cell's frame and restricted to the leaves; one cycle down the rest levels from the leaves' level; the correction back. G must go down, with the step halved up to 5 times.
- Results with 2 rounds, each check from rest:
  - Ring: 5 mm rings at 2.412 Hz, 98.4% of the stiffness, with 98% of the swing left after 4 swings. 20 mm: 98.6%, 98%. 60 mm: 97.5%, 92%. There the reference step (3 exact Newton steps with a line search, the same start) rings at 108.1% with 98% left, the frame's own stiffening, and 4 rounds give 102.8% with 90% left: a big swing loses about 2% of its size each swing in this solve, against 0.5% in the reference.
  - Spin: 2.18 rad/s for 2 s keeps 99.964% of the spin momentum, glue bend 0.0067 rad. 4 rad/s for 1 s: 99.877%, 0.022 rad. 8 rad/s for 1 s: 99.45%, 0.066 rad (the glue would break first, at about 0.04 rad).
  - Hit: kicks of 0.3, 1 and 3 m/s are sound for 1 s, with glue bends of 0.001, 0.002 and 0.006 rad at the hit.
- With 1 round: rings at 96.8% (5 mm) and 96.9% (20 mm) with 96% of the swing left. The 4 rad/s spin and the 1 and 3 m/s kicks are sound.
- Against the reference step (3 exact Newton steps with a line search, the same start), 24 steps of a kick: the places agree within 0.5 mm at 1 m/s and 1.4 mm at 3 m/s. The joint-by-joint solve damps the hit's ringing more: 2 to 4 times less strain after a few steps. In the 4 rad/s spin the two agree within 1.4 mm over 60 steps.
- The kick's energy: after one step the frame keeps 3e-5 J of the 5.2e-4 J. The implicit step takes the rest, as it does with any motion faster than the step can follow, which fits "damped so the frame does not ring" (5.1). The step spreads a kick's load over 1/120 s, so a 3 m/s kick on the 7 tip joints bends the glue only 0.006 rad.
- The game's step: the joint-by-joint solve with 2 rounds. It is the shape spec 5.7 names (the coarse levels carry the stiffness, the fine level the crumple). It needs no matrix of the whole frame, since each joint makes its own block from its links. About 150 dispatches a step, against about 270 for the Newton step with 5 iterations.
- A note for the lab tools: `runpy.run_path` hands back a copy of a script's names, so a function from it does not see a name set afterward (this cost one wrong table, since corrected).

## M1 so far: the port, and what the measurements say

The ported modules are in the tree but not yet in the build: `shared/phys.js` (build 94's PHYS), `shared/vec.js`, `proc/grow.js` (build 94's GROW and growBuild, as they are, plus the big daddy's place that growPlane chose) and `proc/frame.js` (a build to a live structure, with the build 94 prototype's links).

- **The port is exact.** growBuild gives build 94's big daddy: 2,047 sticks and 751 paper squares, the same ids. The frame has build 94's 983 joints and 219.166 g. Build 94's frame model on the ported joints gives build 94's 12 bending modes to the hundredth of a hertz: 2.43, 6.64, 7.11, 9.11, 9.43, 10.57, 13.78, 14.89, 15.14, 15.47, 15.65, 17.31 Hz.
- **The point model cannot hold the glue's angles.** The build 94 prototype holds each angle with a bend link between the far ends of two sticks. A bend link lies in the plane of its two sticks, so it does not resist a stick that turns out of that plane, or a straight run that bends at a joint. The big daddy as points and links has 39 free motions (beyond the plane's own 6 slides and turns), and its first bend comes at 1.55 Hz: 41% of the frame model's stiffness. Spec 5.1 says the glue holds the angles, so Tony chose A: a turn at each joint (above).
- **M0's solver cannot carry the glue's stiffness.** Each joint moves by the mean of its links' corrections. For a soft link (glue, paper) that mean divides the pull by the joint's number of links, and more passes do not fix it: a chain of 10 joints keeps 61% of its stiffness at 8 substeps and at 32. The big daddy has up to 52 links on a joint, and its first bend did not swing back within 4 s at 8, 32, 128 or 512 substeps.
- **A Newton step at each joint fixes the soft links but not this frame.** A chain of 40 keeps 99% of its stiffness at 32 substeps. On the big daddy the step blows up: a stick resists a pull about 4,600 times more than its glue resists a bend at the stick's end, so neighbor joints overshoot each other.
- So the frame needs the solver that spec 5.7 names: several levels, with the cell tree's cells as the coarse levels. The coarse levels carry the stiffness across the frame.

The lab tools (node and Python, not game code):
- `tools/b94_ref.js out.json`: build 94's big daddy from `port/b94/`: its build, mass, balance point and its own modes.
- `tools/export_live.js live.json`: the ported big daddy's live structure.
- `python3 -I tools/live_modes.py live.json b94.json mode1.json`: the free modes two ways (numpy and scipy), the point model and build 94's frame model, and the point model's first bend for the ring-down.
- `tools/ring_live.js mode1.json 8,32 jacobi|newton [omega]`: a solver rung in that mode. `tools/ring_live.js chains`: the check of the ring-down itself, on chains with a closed-form answer.
- `tools/lab.js`: the ring-down. It runs M0's step (jacobi) or a Newton step at each joint (newton).
- `python3 -I tools/frame_lab.py live.json [checks]`: the step with large turns, its start and its end. ngs=K picks the game's solve with K rounds; otherwise the reference, where int=bdf2|euler,NEWTON[,ls] picks the integrator, the Newton steps and the line search, and solve=exact|mg:K the linear solve. Checks: spin, spin:RATE, ring:MM, hit:SPEED.
- `python3 -I tools/solver_lab.py live.json [ways]`: the frame model with turns, implicit Euler, and the ways to solve its system (exact, jacobi:K, pcg:K, two:K, vc:K, mg:K, mgcg:K; cfg=smooth,jacobi,1,V picks the levels' settings; mode=J picks the bending mode; stats counts the levels' work; stale checks old and turned levels on a bent, turned or cut frame).

## The new code

- `shared/`: the build id, the constants, and the layouts that the CPU and the GPU share.
- `particle/`: the particle engine. `step.wgsl` is the dummy's step: a pre-pass, 4 passes a substep, and 2 passes for the summary. `engine.js` holds the buffers and pipelines, records the steps (each dispatch in its own compute pass, since build 98), and copies the summaries and the snapshots. `dummy.js` makes M0's 3,000-joint truss.
- `render/`: `draw.wgsl` and `render.js` draw each link as a line from the engine's buffers, blended between the two newest steps, and tinted by its strain.
- `proc/`: the processing layer. `main.js` has the frame loop and the one path that records steps (`submit`). Then `clock.js`, `pacer.js`, `inputs.js` (the input log), `ring.js` (the summaries by step), `keeper.js` (M0's stand-in logic at the fixed lag), `nav.js` (the camera), `snapshot.js`, `store.js` (the save in localStorage), `perf.js` (the overlay), `gpu.js` and `rng.js`.
- `test/`: `unit.js` (node), `browser.js` (headless Chrome), `run_tests.js` (both), `accept.js` (the accept test, in the page), `oracle.js` (the dummy's step on the CPU) and `order.wgsl` (the order check's two passes), the last two for the accept test only.
- `tools/`: `parse_check.js` (the parse check of the built page, and with the source root, the check for a `//` comment that hides code in every source file), the probe, and the M1 lab tools (above).
- `python3 build.py b98` writes `build/fold-build-fly_b98.html`. Each module goes in as its own script, and each `.wgsl` file as a string.

## How a frame works

- The pacer decides whether this refresh draws. The clock moves the target game time by real time × 0.6 × slow motion. While the loop stands still (a test, a GPU reset), the pacer forgets its last frame, so the stop adds no game time.
- `submit` records the steps due: at most 4 a frame, and step s only once the summary of step s − 4 is on the CPU. Each dispatch goes in its own compute pass, and the first and last of them write the GPU timestamps. It records the summaries' copy, a snapshot every 2 s and the draw, then submits one command buffer. The answer comes back by `mapAsync` into a ring of 4 stages.
- A step that cannot run slows game time. No step is skipped. With 4 frames on the GPU, the pacer skips a draw.
- Every input goes into the log with the step it acts on. A snapshot holds the GPU state, the CPU state and the summaries of the last 4 steps. A snapshot and the log replay a flight bit for bit.
- A lost device: a new adapter and device, the engine and the renderer made again, and the newest snapshot restored, paused until a touch.
- The save: the newest snapshot goes into localStorage every 10 s, a 64 KB chunk a frame, and all at once when the page hides. At boot, a saved flight resumes, paused until a touch.

## Tests at build 98

- `node test/run_tests.js`: unit 15/15, the parse check (the page, and every source file for hidden code), then the page in headless Chrome on a software GPU. There, the step checks at the three moments, the replay, the finite check, the device loss, the storage, the drawing, the copy and the resume after a reload all pass. A software GPU never shows the phone's fault. The pace fails there, as expected: the software GPU takes 67 ms a frame.
- Allocation: the step and frame logic, run hot in node, make about 1.4 bytes a frame (a rare boxed number). In the page, the WebGPU calls make about 400 bytes a frame: the encoder, the passes, the command buffer, the canvas texture's view, the map promises and the mapped ranges. The overlay's text makes a few KB, 4 times a second.
- The accept test (the page's button) runs on the phone: the step checks at the start, 1,080 steps at the game's pace with a snapshot at step 360, the replay from that snapshot bit for bit, the step checks with the GPU warm, a device loss, the step checks on the new device, and the save into storage and back.

## Numbers chosen at build 95 (unchanged)

- The logic lag is 4 steps. At most 4 steps go in a frame, and at most 4 frames go on the GPU.
- The ladder: a frame is late past 1.5 frame times. More than 6 late in 120 frames raise N. After 5 s of calm, with the GPU under 40% of the faster rate's frame time, N comes down.
- A snapshot every 2 s, and a save every 10 s.
- The dummy's numbers live in `shared/consts.js`.

## Next

- Tony runs build 98's accept test twice without closing the page, and pastes both reports. The second run is the one that found the fault before.
- M0 passed on the phone (build 98, above).
- M1, next: the joint-by-joint step in WGSL (the start, 2 rounds of a sweep and a coarse correction, a sweep, the end fit), with a bind group for each kernel in one pass. The rest levels made on the CPU from the design. The big daddy in the build, and M1's accept test. Breaks come with M1 too: they cap how far a glue joint bends.
- Notes for M1: on this GPU, many small dispatches beat one big workgroup, and a dispatch costs 3.5 µs. Eight substeps at the big daddy's size use 3% of the GPU, so the solver has room for many more passes. The Adreno has no subgroups, so reductions use workgroup memory.

## Working agreements (Tony's rules)

- Tony makes every design call. Ask explicit A/B questions with one recommendation, few of them.
- Ask before adding any new setting or knob. Play-feel numbers may be chosen, but list them in the report.
- Fix the mechanism, with no crutches. Derive behavior from the physics. Keep one path per behavior.
- When a new instruction does not fit the current reading, show how the reading drifted before rebuilding anything. Report a measurement that conflicts with the plan as a point to discuss.
- Deliver builds as downloadable files. Put the report in the final reply text: short literal words, simple tenses, active voice, no semicolons, lists, American spelling.
- One change, one test, one report. Comments at the ends of lines only, and the parse check flags a `//` comment that ends in `;`, `{` or `}`. Parse-check every build.
