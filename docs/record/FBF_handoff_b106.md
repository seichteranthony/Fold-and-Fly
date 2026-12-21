# FOLD → BUILD → FLY: handoff at build 106 — the resting plane stays still

`fold-build-fly_b106.html` is build 105 with one fix: on the GPU, the plane at home no longer drifts and turns by itself. Build 105 restored the step's speed (its first phone run passed every check). The scene stays build 104's: the big daddy's frame (call A) at home in front of a tree with a low Y-fork, thrown in turn at barely (2 m/s), solid (5 m/s) and fast (10 m/s) speed, with each glued end past its break bend in red. Build 94 stays the playable game. `fbf_sources_b106.zip` holds the new code, `docs/` (the spec, Tony's two documents, this handoff, the older ones in `docs/record/`) and `port/b94/` (build 94's code to port from).

## Tony's calls so far on the new code

- The engine (2026-12-08): "a physics webgpu and a renderer, intermediated by an input and processing layer that deals with the overworld, input, and navigation." And: "This isn't a shooter, a little delay is fine."
- **1A:** one GPU device for the particle engine and the renderer. The renderer reads the particle engine's buffers directly, and only small summaries go to the CPU.
- **2A:** the processing layer and the GPU device live on the page's thread, with no worker.
- The target stays Chrome on his Galaxy S20 Ultra (he opens the downloaded file in Chrome: a `content:` page), and desktop Chrome.
- **Call A at build 96:** the glue holds the angles through a turn at each joint, as in build 94's frame model. The turn carries no mass. Each stick end bends against its joint's turn, and each stick twists between the turns of its two joints.
- **Call A at build 101 (M1's order):** after the solver's speed, the glue's loss, then contacts (the ground, and one tree with a fork, hit by a throw), then breaks, then pieces with the tree fork's test (spec 5.3, test 3).
- **Call A at build 102 (the glue's loss):** a dashpot in the glue, sized so the big daddy's first bend gets build 94's 0.3 of critical. One constant of the glue replaces `PHYS.build.damping`.
- **The three proofs (at build 103):** "I actually want 3 proofs. A barely speed impact that crumples the first bit. A solid impact that crumples half to 3/4 of the wing, and a speed impact that blows the dang wings off. The tree is meant to have a thick and thin branch so that different modes of impact are tested. The plane impacts both at the same time though."
- **Build 104's scope (at build 103):** the contacts and the three throws, with red marks on each glued end past its break bend. Then the breaks make the crumples, and the pieces take the wings off. Each arm meets its wing at mid-span, the crumple is measured along the chord, and the throws go in turn (each touch throws the next, and after the plane stops a touch returns it home).
- **Call 1A at build 104 (game time at an impact):** an impact plays in slow motion. The clock adds no slots for a substep, so game time drops to a fifth while the impact lasts, and the frames keep their pace.
- **Call 2A at build 104 (the new numbers):** the contacts' four solver numbers stay (the margin 2 mm, 3 surfaces a joint, the friction's slide 0.01 m/s, 16 contacts in the coarse correction), and build 94's restitution goes.
- On the thin arm (at build 104): "I'm expecting the smaller branch to penetrate the wing slightly further. We'll keep an eye on it."
- **The resting plane's drift (at build 105):** A, its fix alone in the next build, with a check that the plane stays still at home. "But don't dawdle. This bug could ship and never get noticed."
- `docs/record/FBF_handoff_b99.md` describes the step (spec 5.7) and its GPU form, `FBF_handoff_b100.md` the one compute pass a frame, `FBF_handoff_b101.md` the cycle's workgroups, `FBF_handoff_b102.md` the sweep's lanes, `FBF_handoff_b103.md` the glue's loss, `FBF_handoff_b104.md` the contacts, the world and the three throws, and `FBF_handoff_b105.md` the step's speed with contacts (the kernel pairs and the cycle's batch).

## Build 105 on the phone (Tony's two runs, SM-G988U, Android 13, Chrome 158, Adreno)

- **Run 1: PASS.** 60 fps with no late frame in 905, game time at 99.7% of its target (71.8 steps a second), 11.24 ms of GPU time a frame for 1.19 steps, the CPU 0.60 ms a frame. Every other check as at build 104: the GPU step 0.589 µm from the CPU step after 3 steps, the contacts at most 8.84 µm from the CPU step, the ring 2.361 Hz with 0.299 of critical, the spin 99.874%, the replay identical, the device loss back in 224 ms with the state identical, the save.
- **Run 2: FAIL on the pace.** 30 fps, 40 late frames in 566, game time at 77.1% (55.5 steps a second), 22.17 ms of GPU time a frame for 1.91 steps. Every other check passed.
- **The profile of a free step** (ms a run): the step 8.15 in one pass and 8.32 with a pass for each dispatch in run 1, but 13.50 and 8.26 in run 2. A sweep 0.93 to 0.98 (build 102: 0.61, build 104: 1.33), the cycle 1.44 to 1.45 (1.31, 1.69), the start 0.44 (build 102: 0.29), the line search 0.15 to 0.16 (0.12), the gradient 0.10, the contact search 0.16 to 0.17.
- So the kernel pairs and the cycle without indirect dispatches won back most of build 104's loss: a step's parts fell from about 9.7 ms to 8.2. However, a free step still costs about 1.8 ms more than build 102's 6.4, so the pace has less room. The gap of one pass over a pass for each dispatch (5.2 ms in run 2, none in run 1, and about 5 ms in both runs of build 104) has no known cause yet. It came in run 2, after run 1's device loss and right after run 1, so the GPU's clock or its heat may play a part.
- **The profile on the ground** (a slot with 16 contacts): 24 ms (build 104: 49), with the cycle at 7.25 ms a run on its 17 vectors (5 times the cycle on one, against 10.6 times at build 104) and a sweep at 1.92 to 1.99.
- **The throws** (with call 1A, an impact in slow motion, so game time's target leaves out the substeps' slow motion): game time at 48% to 56% of its target, 25 to 72 late frames in each, at most 4 slots in a frame, the longest frame 67 to 100 ms, and the GPU up to 50 to 80 ms a frame. The marks: 15 and 18 for the barely throw (the lab: 16 by the stop), 29 twice for the solid throw (the lab: 29 by the stop), 113 and 137 for the fast throw (the lab: 113 at the hit, 127 by the stop). The slots with contacts still cost about 3 times a free step, so the GPU falls behind while the plane touches something.

## Build 106: the resting plane stays still

- **The bug.** On the GPU, the plane at home (no gravity, no input) drifted: its middle moved 237 µm in 2 s, at a steady 0.17 mm/s after the first second, and it turned faster and faster (310 µrad/s after 2 s, a joint 195 µm from its place). The CPU step (f64) did not move at all: 0.000 nm after 120 steps.
- **The cause.** The end of each step carries the solved shape onto the prediction by the fit's shift and turn (spec 5.7). fitA summed the places and the predicted places about joint 0, up to a meter away, in f32, and fitB took the shift and the turn from those sums. Their rounding (tens of nanometers, and a skew part in the turn's moments) came out the same each step, so it leaked momentum and angular momentum, and BDF2 turned the leak into a velocity. The f32 rest shape's tiny forces start the leak.
- **The fix.** fitA now sums each joint's move to its prediction, u = y - x (from the places' high and low parts, so accurate to micrometers), beside the shape's moments: the mass, sum m x', sum m x' x'^T, sum m u, and sum m u x'^T. fitB takes the shift as the moves' center (cy = cx + cu) and the turn from X + U, where X = sum m x' x'^T about the middle is exactly symmetric and U = sum m u x'^T about the centers is small. `rotOf` takes the two parts apart, so X adds exactly nothing to the first step of Mueller's iteration from no turn, and the turn keeps the moves' precision. The cell tree's turns pass a zero second part and stay bit for bit as before. The CPU step and the lab keep their f64 fit.
- **The measure** (SwiftShader, 120 steps at home): the middle moves 0.106 µm, at 0.119 µm/s, and the largest joint 0.508 µm (build 105: 62 µm, 161 µm/s and 38 µm or more). The turn stays under 0.5 µrad/s through 240 steps (build 105: 310 µrad/s and rising). The GPU step now lands 0.326 µm from the CPU step after 3 steps of a kick (build 105: 1.363 µm on SwiftShader).
- **The new check (rest).** The accept test holds the plane at home for 120 steps with no input, then measures the middle (from the places, in f64), its speed, and the largest joint move. Each must stay under 2 µm, 2 µm/s and 5 µm.
- Two runs of a throw may still differ. The throw waits a few frames at home, so its start differs between runs, now by under a micrometer instead of tens of micrometers. An impact still turns even that into a different outcome (in the CPU step, 1 µm grows to 18 mm in 6 slots).

## Tests at build 106

- `node test/run_tests.js`: unit 22/22, the parse check, then the page in headless Chrome on a software GPU (SwiftShader). There every check passes but the pace: the GPU step 0.326 µm from the CPU step after 3 steps of a kick (build 105: 1.363 µm) and two GPU runs identical at all 3 moments, the contacts at most 7.26 µm from the CPU step with the same slots and contacts, the ring 2.356 Hz with 0.300 of critical, the spin 99.877% (build 105: 99.872%), the kick's glue bend 0.0010 rad, the new rest check (0.106 µm, 0.119 µm/s, the largest joint 0.508 µm), the replay identical, the device loss identical, the save, the drawing and the copy.

## Numbers chosen at build 106

- The rest check's limits: 2 µm, 2 µm/s and 5 µm in 120 steps (a test's numbers, about 10 to 20 times the fix's measure on SwiftShader, and 10 to 80 times under build 105's drift).

## Next

- Tony runs build 106's accept test (the full run) twice without closing the page, and pastes both reports. The new rest line should pass.
- Tony's calls: the order (one more speed build before the breaks, for the free step's last 1.8 ms and the slots with contacts, or the breaks now), and whether each throw starts from the plane's exact home places, so that two runs of a throw come out the same.
- Then the breaks, then the pieces.

## The lab tools (node and Python, not game code)

- `python3 -I tools/frame_lab.py live.json [checks]`: the step with large turns, the glue's loss and the contacts. ngs=K picks the game's solve with K rounds, and its slots. Without it the lab runs the reference, where int=bdf2|euler,NEWTON[,ls] picks the integrator, the Newton steps and the line search, and solve=exact|mg:K the linear solve. beta=S sets the glue's loss, cap=K the coarse correction's contacts. Checks: spin, spin:RATE, ring:MM, hit:SPEED, and in the world throw:SPEED, drop:H and slide:SPEED. refs=DIR writes the CPU step's references.
- `python3 -I tools/solver_lab.py live.json [ways]`: the frame model with turns and the ways to solve its linear system.
- `node tools/export_live.js live.json`: the big daddy's frame and M1's world out to JSON for the Python labs.
- `node tools/b94_ref.js out.json`: build 94's big daddy from `port/b94/`.

## Working agreements (Tony's rules)

- Tony makes every design call. Ask explicit A/B questions with one recommendation, few of them.
- Ask before adding any new setting or knob. Play-feel numbers may be chosen, but list them in the report.
- Fix the mechanism, with no crutches. Derive behavior from the physics. Keep one path per behavior.
- When a new instruction does not fit the current reading, show how the reading drifted before rebuilding anything. Report a measurement that conflicts with the plan as a point to discuss.
- Deliver builds as downloadable files. Put the report in the final reply text: short literal words, simple tenses, active voice, no semicolons, lists, American spelling.
- One change, one test, one report. Comments at the ends of lines only, and the parse check flags a `//` comment that ends in `;`, `{` or `}`. Parse-check every build.
