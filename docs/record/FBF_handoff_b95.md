# FOLD → BUILD → FLY: handoff at build 95 — M0, the skeleton with the physics on the GPU

`fold-build-fly_b95.html` is the M0 skeleton: a dummy structure, not yet the game. Build 94 stays the playable game. `fbf_sources_b95.zip` holds the new code, `docs/` (the spec, Tony's two documents, the handoffs) and `port/b94/` (build 94's code to port from).

## Tony's calls at build 95 (2026-12-08)

- The engine: "a physics webgpu and a renderer, intermediated by an input and processing layer that deals with the overworld, input, and navigation." And: "This isn't a shooter, a little delay is fine."
- **1A:** one GPU device for the particle engine and the renderer. The renderer reads the particle engine's buffers directly, and only small summaries go to the CPU.
- **2A:** the processing layer and the GPU device live on the page's thread, with no worker.
- The target stays Chrome on his Galaxy S20 Ultra (he opens the downloaded file in Chrome: a `content:` page), and desktop Chrome. The Claude app's viewer is not the target.
- The spec (`docs/FBF_spec.md`) carries these calls: sections 5.7, 8.1, 14, 15, 16 and Appendix A, each change tagged 2026-12-08.

## The probe (`tools/fbf_probe_b95.html`) on the S20 Ultra in Chrome 158

- WebGPU on the page and in a worker. Adreno 6xx, with timestamp-query and shader-f16, and no subgroups.
- The screen ran at 60 Hz. With 3,000 joints of GPU physics in every frame: 0 missed frames, and the GPU's answers came back in 8 ms (median), never more than one frame late.
- GPU physics, 8 substeps, 32 dispatches a step: 1,008 joints (about the big daddy's size) 0.39 ms a step, 2.8% of the GPU at 0.6 time. 3,000 joints 1.28 ms, 9.2%. One dispatch costs 3.5 µs of GPU. The same solve in one workgroup is 5 times slower.
- The same physics on the CPU, in a worker: 1,008 joints 2.0 ms a step, 3,000 joints 6.1 ms.
- A worker kept every frame while the page's thread stalled 40 ms in every 400. Tony chose the page's thread anyway (2A): its work each frame is small.
- The probe's crude solver let its 3,000-joint cantilever go non-finite on this GPU, in both runs. The same math stays finite on the CPU, in 32 and 64 bits. M0's dummy flies free, with strains near 1%.
- In the Claude app's viewer (an Android WebView), a worker from a Blob URL is blocked.

## The new code

- `shared/`: the build id, the constants, and the layouts that the CPU and the GPU share.
- `particle/`: the particle engine. `step.wgsl` is the dummy's step: a pre-pass, 4 passes a substep, and 2 passes for the summary. `engine.js` holds the buffers and pipelines, records the steps, and copies the summaries and the snapshots. `dummy.js` makes M0's 3,000-joint truss.
- `render/`: `draw.wgsl` and `render.js` draw each link as a line from the engine's buffers, blended between the two newest steps, and tinted by its strain.
- `proc/`: the processing layer. `main.js` has the frame loop and the one path that records steps (`submit`). Then `clock.js`, `pacer.js`, `inputs.js` (the input log), `ring.js` (the summaries by step), `keeper.js` (M0's stand-in logic at the fixed lag), `nav.js` (the camera), `snapshot.js`, `store.js` (IndexedDB), `perf.js` (the overlay), `gpu.js` and `rng.js`.
- `test/`: `unit.js` (node), `browser.js` (headless Chrome), `run_tests.js` (both), `accept.js` (the accept test, in the page) and `oracle.js` (the dummy's step on the CPU, for the accept test only).
- `tools/`: `parse_check.js` (the parse check, and the check for a `//` comment that hides code) and the probe.
- `python3 build.py b95` writes `build/fold-build-fly_b95.html`. Each module goes in as its own script, and each `.wgsl` file as a string.

## How a frame works

- The pacer decides whether this refresh draws. The clock moves the target game time by real time × 0.6 × slow motion.
- `submit` records the steps due: at most 4 a frame, and step s only once the summary of step s − 4 is on the CPU. It records their summaries' copy, a snapshot every 2 s and the draw, then submits one command buffer. The answer comes back by `mapAsync` into a ring of 4 stages.
- A step that cannot run slows game time. No step is skipped. With 4 frames on the GPU, the pacer skips a draw.
- Every input goes into the log with the step it acts on. A snapshot holds the GPU state, the CPU state and the summaries of the last 4 steps. A snapshot and the log replay a flight bit for bit.
- A lost device: a new adapter and device, the engine and the renderer made again, and the newest snapshot restored, paused until a touch.
- The save: the newest snapshot goes into IndexedDB every 10 s and when the page hides. At boot, a saved flight resumes, paused until a touch.

## Tests at build 95

- `node test/run_tests.js`: unit 12/12, the parse check, then the page in headless Chrome on a software GPU. There, the replay, the GPU against its CPU twin, the finite check, the device loss, the storage and the drawing all pass. The pace fails there, as expected: the software GPU takes 67 ms a frame.
- Allocation: the step and frame logic, run hot in node, make about 1.4 bytes a frame (a rare boxed number). In the page, the WebGPU calls make about 400 bytes a frame: the encoder, the passes, the command buffer, the canvas texture's view, the map promises and the mapped ranges. The overlay's text makes a few KB, 4 times a second.
- The accept test (the page's button) runs on the phone: the GPU against its CPU twin, 1,080 steps at the game's pace with a snapshot at step 360, the replay from that snapshot bit for bit, a device loss, and the save into storage and back.

## Numbers chosen at build 95

- The logic lag is 4 steps. At most 4 steps go in a frame, and at most 4 frames go on the GPU.
- The ladder: a frame is late past 1.5 frame times. More than 6 late in 120 frames raise N. After 5 s of calm, with the GPU under 40% of the faster rate's frame time, N comes down.
- A snapshot every 2 s, and a save every 10 s.
- The dummy's numbers live in `shared/consts.js`.

## Next

- Tony runs the accept test on his phone in Chrome. Then M1: the live structure.
- Notes for M1: on this GPU, many small dispatches beat one big workgroup, and a dispatch costs 3.5 µs. Eight substeps at the big daddy's size use 3% of the GPU, so the solver has room for many more passes. The Adreno has no subgroups, so reductions use workgroup memory.

## Working agreements (Tony's rules)

- Tony makes every design call. Ask explicit A/B questions with one recommendation, few of them.
- Ask before adding any new setting or knob. Play-feel numbers may be chosen, but list them in the report.
- Fix the mechanism, with no crutches. Derive behavior from the physics. Keep one path per behavior.
- When a new instruction does not fit the current reading, show how the reading drifted before rebuilding anything.
- Deliver builds as downloadable files. Put the report in the final reply text: short literal words, simple tenses, active voice, no semicolons, lists, American spelling.
- One change, one test, one report. Comments at the ends of lines only, and the parse check now flags a `//` comment that ends in `;`, `{` or `}`. Parse-check every build.
