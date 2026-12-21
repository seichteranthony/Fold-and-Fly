# FOLD → BUILD → FLY: handoff at build 101 — a workgroup for each row of the cycle and each joint of the sweep

`fold-build-fly_b101.html` shows the big daddy's frame (call A) floating in the air, as builds 99 and 100 do. The keeper holds it near a home that wanders, a touch kicks its left wing tip, and each stick shows its glue bend in red (full red at 0.04 rad, about where the glue breaks). The step runs on the GPU. Build 94 stays the playable game. `fbf_sources_b101.zip` holds the new code, `docs/` (the spec, Tony's two documents, this handoff, the older ones in `docs/record/`) and `port/b94/` (build 94's code to port from).

## Tony's calls so far on the new code

- The engine (2026-12-08): "a physics webgpu and a renderer, intermediated by an input and processing layer that deals with the overworld, input, and navigation." And: "This isn't a shooter, a little delay is fine."
- **1A:** one GPU device for the particle engine and the renderer. The renderer reads the particle engine's buffers directly, and only small summaries go to the CPU.
- **2A:** the processing layer and the GPU device live on the page's thread, with no worker.
- The target stays Chrome on his Galaxy S20 Ultra (he opens the downloaded file in Chrome: a `content:` page), and desktop Chrome.
- **Call A at build 96:** the glue holds the angles through a turn at each joint, as in build 94's frame model. The turn carries no mass. Each stick end bends against its joint's turn, and each stick twists between the turns of its two joints.
- M0 passed on the phone at build 98. `docs/record/FBF_handoff_b99.md` describes the step (spec 5.7) and its GPU form, and `docs/record/FBF_handoff_b100.md` the one compute pass a frame.

## Build 100 on the phone (Tony's two runs, SM-G988U, Android 13, Chrome 158, Adreno)

- Every check passed but the pace, the same in both runs: the GPU step 1.083 µm from the CPU step after 3 steps and the GPU twice identical at all 3 moments, the ring 2.413 Hz with 95.9% kept, the spin 99.857%, the kick's glue bend 0.0064 rad, the replay identical, the device loss back in 128 to 140 ms with the state identical, the save. So the one compute pass a frame stays right on the Adreno.
- The pace: 16.7 ms of GPU time a step (build 99: about 36 ms), against 13.9 ms at the game's pace (72 steps a second). The GPU took 24.8 to 25.9 ms a frame for 1.41 to 1.44 steps, game time ran at 54.5 to 54.8% of the target, and 92 to 116 frames of about 755 came late.
- The profile (ms a run, the same in both runs): start 0.29, a sweep 1.58 (3 a step), the gradient 0.08 (2), the turns 0.36 (2), the restriction 0.14 (2), the cycle 5.22 (2), the prolongation 0.07 (2), the line search 0.13 (2), the end 0.04, the summary 0.02. A step in one pass 16.66 ms, with a pass for each dispatch 16.61 ms (run 2: 21.69 against 16.84, likely the GPU's clock, since every part matched run 1). So the passes cost almost nothing, and build 99's 36 ms came from the kernels: build 100's turns fell to 0.36 ms.
- Tony: "It was smooth at first till i poked it." The likely reading: the accept report tells him to close the page and open it again, and a reopened page resumes the saved flight paused until a touch. While it is paused, the GPU only draws, so the camera's slow orbit runs at 60 fps. The first touch starts the steps, and at 16.7 ms a step the phone fell to 30 fps with 12 to 15% of its frames late. The poke itself does little: a 0.6 m/s kick on the 7 joints of the left wing tip (1.04 g of the frame's 219.2 g) turns the whole frame at 0.018 rad/s and bends it by about 0.4 mm. The CPU step finds no extra work after a kick (one try a joint a sweep, against 1.0 to 1.4 at rest), so the step's cost does not jump at the poke either.
- Tony also asked when the plane crashes through a tree's fork and into a tree. That is spec 5.3's test 3, in M1. It needs the glue's loss, contacts with a tree, breaks and pieces.

## Build 101: the cycle and the sweep, a workgroup each

- **Why they were slow.** The profile pointed at the two parts that still looped in one thread. The rest levels below level 2 are dense: 72, 42, 29, 25 and 23 cells, each row as long as its level (level 2 has up to 100 blocks in a row). One thread a row ran up to 100 block products in a row, with few threads to hide its waits. A sweep's color has 2 to 242 joints, and one thread a joint ran up to 17 links' Newton blocks and up to 5 energy sums in a row.
- **The cycle:** the residual, the restriction and the prolongation (`lres`, `lrest`, `lprol`) give each row a workgroup of 64 threads. The threads share the row's blocks and add their sums in workgroup memory (`wsum2`). The Jacobi steps (`ljac0`, `ljac1`) keep a thread a row: each row is one block.
- **The sweep:** a workgroup of 32 threads a joint. The threads share the joint's links: each adds its links' gradient, 6 by 6 block and energy, and the workgroup adds them up (`wj`, 11 parts of 32 lanes). One thread solves the 6 by 6 step. Then each thread finds its links' energy at all four lengths (1, 1/2, 1/4, 1/8) at once, the workgroup adds them, and the longest length that lowers the joint's energy wins, as before. So a sweep's work no longer depends on how many lengths a joint tries. `FBF.SOLVE.halve` stays at most 4 (one vec4), and the engine refuses more.
- The step's math does not change. The sums now run as trees, so the rounding differs: the GPU step against the CPU step is 0.924 µm after 3 steps on SwiftShader (build 100: 0.933).
- The accept test's flight now has a time limit from the profile's step time (three times the flight's time at that pace, or at the game's pace when that is longer). A software GPU runs workgroup barriers on the CPU, so these kernels are far slower there, and the old limit cut the flight short.
- `FBF.accept.parts` gives a page the accept test's checks one by one (the GPU against the CPU, the physics, the profile), for a quick check of a build.

## Tests at build 101

- `node test/run_tests.js`: unit 20/20, the parse check, then the page in headless Chrome on a software GPU (SwiftShader). There every check passes but the pace: the GPU step against the CPU step 0.924 µm after 3 steps and the GPU twice identical at all 3 moments, the ring 2.413 Hz with 96.0% kept, the spin 99.876%, the kick's glue bend 0.0064 rad, the replay identical, the device loss identical, the save, the drawing and the copy. The accept test took 1,265 s there (build 100: 330 s).
- The profile on SwiftShader: a step 950.62 ms in one pass (build 100: 237.37 ms). A run of each family: start 16.61 ms, a sweep 112.86 (build 100: 9.39), the gradient 0.65, the turns 67.13, the restriction 0.64, the cycle 202.06 (build 100: 15.13), the prolongation 0.73, the line search 6.71, the end 2.85, the summary 2.17. SwiftShader runs each workgroup barrier on the CPU, so it slows the new kernels as it slowed build 100's turns (70.94 ms there, 0.36 ms on the phone). Only the phone's profile can rank the parts.

## Numbers chosen at build 101

- None new. The workgroups' sizes (64 lanes a row, 32 lanes a joint) are part of the code, not knobs.

## Next

- Tony runs build 101's accept test twice without closing the page, and pastes both reports. The profile should show the cycle and the sweep far below build 100's 5.22 and 1.58 ms. If the step's GPU time stays under 13.9 ms, the pace passes, and with it the S1 budget of M1.
- Then M1 goes on toward spec 5.3's tests that need no air, with the tree fork (test 3) among them. The parts: the glue's loss (PHYS.build.damping, 0.3 of critical in build 94: "a wobble dies in a swing or two"), contacts (the ground, and trees as capsules: 5.5), breaks (5.2), and pieces (5.4). Each piece then needs its own best fit at the step's end, since one rigid fit of the whole would drag the parts of a split plane together.
- Tony's call on the order is open (see the report of build 101).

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
