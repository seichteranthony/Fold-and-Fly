# FOLD → BUILD → FLY: handoff at build 96 — M0's accept test copies on a phone, and M1's first measurements

`fold-build-fly_b96.html` is still the M0 skeleton: a dummy structure, not yet the game. Build 94 stays the playable game. `fbf_sources_b96.zip` holds the new code, `docs/` (the spec, Tony's two documents, the handoffs, with build 95's in `docs/record/`) and `port/b94/` (build 94's code to port from).

## Tony's calls so far on the new code

- The engine (2026-12-08): "a physics webgpu and a renderer, intermediated by an input and processing layer that deals with the overworld, input, and navigation." And: "This isn't a shooter, a little delay is fine."
- **1A:** one GPU device for the particle engine and the renderer. The renderer reads the particle engine's buffers directly, and only small summaries go to the CPU.
- **2A:** the processing layer and the GPU device live on the page's thread, with no worker.
- The target stays Chrome on his Galaxy S20 Ultra (he opens the downloaded file in Chrome: a `content:` page), and desktop Chrome. The Claude app's viewer is not the target.
- The spec (`docs/FBF_spec.md`) carries these calls, each change tagged 2026-12-08. Build 95's handoff has the probe's numbers on the S20 Ultra.

## Build 96: one change

- Tony pasted the probe's Chrome run (15:10 UTC) twice, so M0's accept report has not reached us yet. The accept test's Copy button had no fallback: when the clipboard refused, it showed a hint or did nothing, and the phone's clipboard kept the probe's text.
- Now Copy tries the clipboard, then the probe's way: it selects the report and copies the selection. The status line then shows the report's first line ("Copied: FBF b96 M0 accept test | ..."), so the paste is plainly this report. If both fail, the report stays selected for a long press. Download still saves the report and the frame log as a text file.
- The test: in headless Chrome, with the clipboard made to refuse, a click on Copy copies the selected report, and the status line shows its first line.

## M1 so far: the port, and what the measurements say

The ported modules are in the tree but not yet in the build: `shared/phys.js` (build 94's PHYS), `shared/vec.js`, `proc/grow.js` (build 94's GROW and growBuild, as they are, plus the big daddy's place that growPlane chose) and `proc/frame.js` (a build to a live structure, with the build 94 prototype's links).

- **The port is exact.** growBuild gives build 94's big daddy: 2,047 sticks and 751 paper squares, the same ids. The frame has build 94's 983 joints and 219.166 g. Build 94's frame model on the ported joints gives build 94's 12 bending modes to the hundredth of a hertz: 2.43, 6.64, 7.11, 9.11, 9.43, 10.57, 13.78, 14.89, 15.14, 15.47, 15.65, 17.31 Hz.
- **The point model cannot hold the glue's angles.** The build 94 prototype holds each angle with a bend link between the far ends of two sticks. A bend link lies in the plane of its two sticks, so it does not resist a stick that turns out of that plane, or a straight run that bends at a joint. The big daddy as points and links has 39 free motions (beyond the plane's own 6 slides and turns), and its first bend comes at 1.55 Hz: 41% of the frame model's stiffness. Spec 5.1 says the glue holds the angles, so this is Tony's open question (below).
- **M0's solver cannot carry the glue's stiffness.** Each joint moves by the mean of its links' corrections. For a soft link (glue, paper) that mean divides the pull by the joint's number of links, and more passes do not fix it: a chain of 10 joints keeps 61% of its stiffness at 8 substeps and at 32. The big daddy has up to 52 links on a joint, and its first bend did not swing back within 4 s at 8, 32, 128 or 512 substeps.
- **A Newton step at each joint fixes the soft links but not this frame.** A chain of 40 keeps 99% of its stiffness at 32 substeps. On the big daddy the step blows up: a stick resists a pull about 4,600 times more than its glue resists a bend at the stick's end, so neighbor joints overshoot each other.
- So the frame needs the solver that spec 5.7 names: several levels, with the cell tree's cells as the coarse levels. The coarse levels carry the stiffness across the frame.

The lab tools (node and Python, not game code):
- `tools/b94_ref.js out.json`: build 94's big daddy from `port/b94/`: its build, mass, balance point and its own modes.
- `tools/export_live.js live.json`: the ported big daddy's live structure.
- `python3 -I tools/live_modes.py live.json b94.json mode1.json`: the free modes two ways (numpy and scipy), the point model and build 94's frame model, and the point model's first bend for the ring-down.
- `tools/ring_live.js mode1.json 8,32 jacobi|newton [omega]`: a solver rung in that mode. `tools/ring_live.js chains`: the check of the ring-down itself, on chains with a closed-form answer.
- `tools/lab.js`: the ring-down. It runs M0's step (jacobi) or a Newton step at each joint (newton).

## Tony's open question

1. How does the live structure hold the glue's angles?
   - **A (recommended):** a turn at each joint, as in build 94's frame model. The turn carries no mass. Each stick pulls, bends against its joint's turn at each glued end, and twists between its two ends. This gives build 94's modes exactly, with no free motions. The GPU holds an orientation for each joint, and the solver gets three kinds of links.
   - **B:** points only, with the prototype's bend links. 39 free motions, and 41% of the stiffness in the first bend. To close the free motions, more kinds of links would come, each one a patch.

## The new code

- `shared/`: the build id, the constants, and the layouts that the CPU and the GPU share.
- `particle/`: the particle engine. `step.wgsl` is the dummy's step: a pre-pass, 4 passes a substep, and 2 passes for the summary. `engine.js` holds the buffers and pipelines, records the steps, and copies the summaries and the snapshots. `dummy.js` makes M0's 3,000-joint truss.
- `render/`: `draw.wgsl` and `render.js` draw each link as a line from the engine's buffers, blended between the two newest steps, and tinted by its strain.
- `proc/`: the processing layer. `main.js` has the frame loop and the one path that records steps (`submit`). Then `clock.js`, `pacer.js`, `inputs.js` (the input log), `ring.js` (the summaries by step), `keeper.js` (M0's stand-in logic at the fixed lag), `nav.js` (the camera), `snapshot.js`, `store.js` (IndexedDB), `perf.js` (the overlay), `gpu.js` and `rng.js`.
- `test/`: `unit.js` (node), `browser.js` (headless Chrome), `run_tests.js` (both), `accept.js` (the accept test, in the page) and `oracle.js` (the dummy's step on the CPU, for the accept test only).
- `tools/`: `parse_check.js` (the parse check, and the check for a `//` comment that hides code), the probe, and the M1 lab tools (below).
- `python3 build.py b96` writes `build/fold-build-fly_b96.html`. Each module goes in as its own script, and each `.wgsl` file as a string.

## How a frame works

- The pacer decides whether this refresh draws. The clock moves the target game time by real time × 0.6 × slow motion.
- `submit` records the steps due: at most 4 a frame, and step s only once the summary of step s − 4 is on the CPU. It records their summaries' copy, a snapshot every 2 s and the draw, then submits one command buffer. The answer comes back by `mapAsync` into a ring of 4 stages.
- A step that cannot run slows game time. No step is skipped. With 4 frames on the GPU, the pacer skips a draw.
- Every input goes into the log with the step it acts on. A snapshot holds the GPU state, the CPU state and the summaries of the last 4 steps. A snapshot and the log replay a flight bit for bit.
- A lost device: a new adapter and device, the engine and the renderer made again, and the newest snapshot restored, paused until a touch.
- The save: the newest snapshot goes into IndexedDB every 10 s and when the page hides. At boot, a saved flight resumes, paused until a touch.

## Tests at build 96

- `node test/run_tests.js`: unit 12/12, the parse check, then the page in headless Chrome on a software GPU. There, the replay, the GPU against its CPU twin, the finite check, the device loss, the storage, the drawing and the copy all pass. The pace fails there, as expected: the software GPU takes 67 ms a frame.
- Allocation: the step and frame logic, run hot in node, make about 1.4 bytes a frame (a rare boxed number). In the page, the WebGPU calls make about 400 bytes a frame: the encoder, the passes, the command buffer, the canvas texture's view, the map promises and the mapped ranges. The overlay's text makes a few KB, 4 times a second.
- The accept test (the page's button) runs on the phone: the GPU against its CPU twin, 1,080 steps at the game's pace with a snapshot at step 360, the replay from that snapshot bit for bit, a device loss, and the save into storage and back.

## Numbers chosen at build 95 (unchanged)

- The logic lag is 4 steps. At most 4 steps go in a frame, and at most 4 frames go on the GPU.
- The ladder: a frame is late past 1.5 frame times. More than 6 late in 120 frames raise N. After 5 s of calm, with the GPU under 40% of the faster rate's frame time, N comes down.
- A snapshot every 2 s, and a save every 10 s.
- The dummy's numbers live in `shared/consts.js`.

## Next

- Tony runs build 96's accept test on his phone in Chrome, taps Copy, and pastes the report.
- After Tony's call on question 1: the solver of spec 5.7 in the lab, on the chosen model, against build 94's modes and the tests of 5.3. Then the solver on the GPU, the big daddy in the build, and its tests (the port of growBuild against `port/b94/flight.js`, the frame's joints, mass and balance point).
- Notes for M1: on this GPU, many small dispatches beat one big workgroup, and a dispatch costs 3.5 µs. Eight substeps at the big daddy's size use 3% of the GPU, so the solver has room for many more passes. The Adreno has no subgroups, so reductions use workgroup memory.

## Working agreements (Tony's rules)

- Tony makes every design call. Ask explicit A/B questions with one recommendation, few of them.
- Ask before adding any new setting or knob. Play-feel numbers may be chosen, but list them in the report.
- Fix the mechanism, with no crutches. Derive behavior from the physics. Keep one path per behavior.
- When a new instruction does not fit the current reading, show how the reading drifted before rebuilding anything. Report a measurement that conflicts with the plan as a point to discuss.
- Deliver builds as downloadable files. Put the report in the final reply text: short literal words, simple tenses, active voice, no semicolons, lists, American spelling.
- One change, one test, one report. Comments at the ends of lines only, and the parse check flags a `//` comment that ends in `;`, `{` or `}`. Parse-check every build.
