# FOLD → BUILD → FLY: handoff at build 103 — the glue's loss

`fold-build-fly_b103.html` shows the big daddy's frame (call A) floating in the air, as builds 99 to 102 do. The keeper holds it near a home that wanders, a touch kicks its left wing tip, and each stick shows its glue bend in red (full red at 0.04 rad, about where the glue breaks). The step runs on the GPU. Now the glue loses energy as it bends, so a wobble dies in a swing or two, as in build 94. Build 94 stays the playable game. `fbf_sources_b103.zip` holds the new code, `docs/` (the spec, Tony's two documents, this handoff, the older ones in `docs/record/`) and `port/b94/` (build 94's code to port from).

## Tony's calls so far on the new code

- The engine (2026-12-08): "a physics webgpu and a renderer, intermediated by an input and processing layer that deals with the overworld, input, and navigation." And: "This isn't a shooter, a little delay is fine."
- **1A:** one GPU device for the particle engine and the renderer. The renderer reads the particle engine's buffers directly, and only small summaries go to the CPU.
- **2A:** the processing layer and the GPU device live on the page's thread, with no worker.
- The target stays Chrome on his Galaxy S20 Ultra (he opens the downloaded file in Chrome: a `content:` page), and desktop Chrome.
- **Call A at build 96:** the glue holds the angles through a turn at each joint, as in build 94's frame model. The turn carries no mass. Each stick end bends against its joint's turn, and each stick twists between the turns of its two joints.
- **Call A at build 101 (M1's order):** after the solver's speed, the glue's loss, then contacts (the ground, and one tree with a fork, hit by a throw), then breaks, then pieces with the tree fork's test (spec 5.3, test 3).
- **Call A at build 102 (the glue's loss):** a dashpot in the glue, sized so the big daddy's first bend gets build 94's 0.3 of critical. One constant of the glue replaces `PHYS.build.damping`.
- `docs/record/FBF_handoff_b99.md` describes the step (spec 5.7) and its GPU form, `FBF_handoff_b100.md` the one compute pass a frame, `FBF_handoff_b101.md` the cycle's workgroups, and `FBF_handoff_b102.md` the sweep's lanes.

## Build 102 on the phone (Tony's two runs, SM-G988U, Android 13, Chrome 158, Adreno): PASS

- Every check passed, the same in both runs. The pace: 60 fps, no late frame in 904, game time at 99.9% of the target (71.8 to 71.9 steps a second), 10.89 to 11.42 ms of GPU time a frame for 1.19 steps, the CPU 0.60 ms a frame.
- The GPU step 1.273 µm from the CPU step after 3 steps and the GPU twice identical at all 3 moments, the ring 2.413 Hz with 96.0% kept, the spin 99.875%, the kick's glue bend 0.0064 rad, the replay identical, the device loss back in 127 to 136 ms with the state identical, the save.
- The profile (ms a run): a step 6.32 to 6.42, start 0.29, a sweep 0.61 to 0.62 (3 a step: from 3.42 at build 101 and 1.58 at build 100), the gradient 0.07 to 0.08 (2), the turns 0.37 to 0.38 (2), the restriction 0.14 (2), the cycle 1.31 to 1.32 (2), the prolongation 0.07 (2), the line search 0.12 to 0.13 (2), the end 0.04, the summary 0.02.
- So M1's step now runs at the game's pace on the phone: 6.4 ms of the 13.9 ms a step allows. At 72 steps a second the step takes 46% of the GPU's time. However, a whole frame keeps the GPU 65 to 69% busy (10.9 to 11.4 ms of 16.7), so the drawing and the summaries take about 3.3 to 3.8 ms a frame. Spec 14.3 asks for at most about 60% in steady flight, to leave room for the big moments. A point for later (the drawing at 1080 by 2191 pixels is the first suspect), not for now.

## Build 103: the glue's loss

- **The model.** A dashpot on each glued end's bend and on each twist: its force is the glue's loss (0.0494 s) times the glue's stiffness times the bend's rate. The bend is measured in its joint's turned frame, b = e0 - R(q)^T e, so a frame that turns as a whole (a spin) loses nothing, and the dashpot's forces keep the momentum and the angular momentum.
- **In the step.** BDF2's rate of a bend is (b - b~) / hh, with b~ = (4 b_n - b_n-1) / 3 (b_n alone on an implicit Euler step: a fresh start or a kick). So the dashpot adds loss k_g / (2 hh) |b - b~|^2 to the step's objective, and that joins the glue's own term as one: (1 + c) k_g / 2 |R(q) e~ - e|^2, with c = loss / hh (8.9 for BDF2, 5.9 for implicit Euler) and each end's rest direction for the step e~ = e0 - c / (1 + c) b~. The twist does the same: (1 + c) k_t / 2 (tau - c / (1 + c) tau~)^2. The difference is a constant of the step, so every comparison in the solve stays right. The solve's code keeps its shape: each stick end now reads its own rest direction for the step, and the glue's stiffness carries the factor.
- **On the GPU.** A new kernel, `glue0`, runs first in each step (151 dispatches a step): for each stick it finds the bends and the twist now and a step before (the places before from `old`, the turns before from each turn's last step), and writes each end's rest direction and the twist's rest into the links' buffer. That buffer now holds 3 vec4s a link (the rest direction and stiffness, then the step's glue at end i with the twist's rest, then at end j), so no kernel binds more than 8 storage buffers. `glue0` writes it through a second binding of the same buffer (`lnw`), and every other kernel reads it as `lne`. The renderer reads the rest direction at the new place. The dispatch uniforms carry the loss (D.e.y).
- **The rest levels** carry the glue's stiffness as the step sees it, (1 + loss / hh) times its own with BDF2's hh, so the coarse correction stays as strong as before. The whisker on the turns stays build 94's: 1e-6 of the glue's own largest turn stiffness. The levels' weights are the lab's again (to 1e-4): 1.9669, 2.1002, 3.1111, 2.4291, 2.1824, 1.9408, 2.1839, 2.1563.
- **The numbers.** In the frame model's modes, the loss 0.0494 s gives the first bend 0.30 of critical (79.5% of its strain sits in the glue). In the lab's game solve (ngs=2), the first bend rings at 2.365 Hz with 0.301 of critical (without the loss: 2.412 Hz, 0.001). A 3 m/s hit on the left wing tip bends the glue 0.001 rad at most (without the loss: 0.006). In the CPU step, the tail plane's flap from the accept test's start rings at 2.368 Hz with 0.297 of critical, and a 4 rad/s spin still keeps 99.876% of its angular momentum for 1 s.
- `PHYS.build.damping` is gone. `PHYS.build.glue.loss` holds the loss, and `tools/export_live.js` writes it to the labs' JSON (`glueLoss`).

## The lab (tools/frame_lab.py) at build 103

- The step's glue (`glue_rest`, from `bends`) goes into `system`, `link_energy`, `diag_system`, `G_of`, the start, the sweeps and the coarse correction. Without it (`gl=None`), the functions give the strain alone, which `strain` reports.
- `beta=S` sets the loss (live.json's `glueLoss` when not given). The ring check reports the frequency and the share of critical damping (`damping_of`: the peaks between zero crossings while they stay above 1% of the first, and their decay), the same measure as the accept test's `ringOf`.
- `refs=DIR` writes the CPU step's references (`test/ref/lab_hit1.json`, `lab_spin4.json`): the game's solve, 3 steps of each case from rest. The CPU step matches them to 2e-12 m (the kick) and 2.2e-10 m (the spin).

## The accept test at build 103

- The ring check now measures the tail plane's flap by its frequency and its share of critical damping: within 2% of the CPU step's 2.368 Hz, and within 0.02 of its 0.297. The swing kept after 200 steps meant nothing once the swing dies in two.
- The measure (`ringOf`, the lab's `damping_of`) uses the swing's peaks between zero crossings while they stay above 10% of the first: three peaks, about a swing and a half. The first run used peaks down to 1%, and the GPU measured 2.331 Hz and 0.325 against the CPU step's 2.367 Hz and 0.297. The cause was the measure, not the step. One GPU step from the CPU step's own state lands within 0.07 to 0.43 µm of it (steps 1 to 80 of the ring), and its step glue agrees to 2e-7 (f32's rounding). However, over a hundred steps the two signals drift up to 3 µm apart while the swing is 450 to 1,200 µm, and up to 7 µm by steps 61 to 120. The peaks near 1% are only 17 to 24 µm, so that drift moved them by a third. With the peaks above 10%, the GPU measures 2.359 Hz and 0.300 against 2.368 Hz and 0.297.
- The kick's label gives the lab's new bend (0.001 rad). The check itself stays: the glue bend under 0.04 rad.
- Everything else is as at build 102.

## Tests at build 103

- `node test/run_tests.js`: unit 20/20 (the levels' weights against the lab, the CPU step against the lab's new references, the accept test's expected ring and spin), the parse check, then the page in headless Chrome on a software GPU (SwiftShader). There every check passes but the pace: the GPU step against the CPU step 1.363 µm after 3 steps (a 1 m/s kick now moves 0.547 mm in the first step, against 0.658 mm without the loss) and the GPU twice identical at all 3 moments, the ring 2.359 Hz with 0.300 of critical, the spin 99.872%, the kick's glue bend 0.0010 rad, the replay identical, the device loss identical, the save, the drawing and the copy.
- The profile on SwiftShader: a step 674.57 ms in one pass (151 dispatches). Its parts rank nothing on the phone.
- The tools for this check (in no build): a page script that puts the CPU step's state on the GPU and compares one step of each, with the step glue that `glue0` writes; and one that dumps both ring signals for the measure. `FBF.accept.parts` now also gives `run`, `at` and `place`, so a page can run the GPU alone for such a check.

## Numbers chosen at build 103

- The glue's loss, 0.0494 s, from Tony's call A: build 94's 0.3 of critical on the big daddy's first bend, in the frame model's modes. It replaces `PHYS.build.damping` (0.3), so the count of knobs stays the same.

## Next

- Tony runs build 103's accept test twice without closing the page, and pastes both reports. On the phone, a wobble after a poke should now die in a swing or two. The step gains one dispatch (glue0) and the glue terms' work, so the profile should stay near 6.5 ms.
- Then contacts (call A): the ground, and one tree with a fork, as capsules, hit by a throw. Spec 5.5: each joint and wheel against the terrain, and trunks and branches as capsules, with a branch able to hit a stick between its joints. The step is 1/120 s, and a throw at 10 m/s moves 8 cm a step, more than a thin branch, so a contact must not pass through: the plan has to settle how the solve finds a contact the step would skip.
- Then breaks, then pieces with the tree fork's test.

## The lab tools (node and Python, not game code)

- `python3 -I tools/frame_lab.py live.json [checks]`: the step with large turns and the glue's loss, its start and its end. ngs=K picks the game's solve with K rounds; otherwise the reference, where int=bdf2|euler,NEWTON[,ls] picks the integrator, the Newton steps and the line search, and solve=exact|mg:K the linear solve. beta=S sets the glue's loss. Checks: spin, spin:RATE, ring:MM, hit:SPEED. refs=DIR writes the CPU step's references.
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
