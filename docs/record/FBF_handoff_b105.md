# FOLD → BUILD → FLY: handoff at build 105 — the step's speed with contacts

`fold-build-fly_b105.html` shows build 104's scene: the big daddy's frame (call A) at home in front of a tree with a low Y-fork, thrown in turn at barely (2 m/s), solid (5 m/s) and fast (10 m/s) speed. Each glued end past its break bend turns red. Build 104 broke the pace on the phone, and build 105 restores the step's speed. It also has Tony's two calls on build 104: an impact plays in slow motion (1A), and build 94's restitution is gone (2A). Build 94 stays the playable game. `fbf_sources_b105.zip` holds the new code, `docs/` (the spec, Tony's two documents, this handoff, the older ones in `docs/record/`) and `port/b94/` (build 94's code to port from).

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
- `docs/record/FBF_handoff_b99.md` describes the step (spec 5.7) and its GPU form, `FBF_handoff_b100.md` the one compute pass a frame, `FBF_handoff_b101.md` the cycle's workgroups, `FBF_handoff_b102.md` the sweep's lanes, `FBF_handoff_b103.md` the glue's loss, and `FBF_handoff_b104.md` the contacts, the world and the three throws.

## Build 104 on the phone (Tony's two runs, SM-G988U, Android 13, Chrome 158, Adreno): FAIL on the pace

- Every check passed but the pace, the same in both runs: the GPU step 0.589 µm from the CPU step after 3 steps, two GPU runs identical, the contacts at most 8.84 µm from the CPU step in 4 slots of a hit, the ring 2.361 Hz with 0.299 of critical, the spin 99.874%, the kick's glue bend 0.0010 rad, the replay identical, the device loss back in 172 to 190 ms with the state identical, the save.
- The pace: 30 fps, 158 and 187 late frames in about 806, game time at 48.4% and 47.0% of its target (34.9 and 33.9 steps a second), 17.3 to 17.5 ms of GPU time a frame for 1.33 steps.
- The profile of a free step (ms a run): the step 15.1 to 15.5 in one pass and 10.0 to 10.4 with a pass for each dispatch. A sweep 1.28 to 1.33 (build 102: 0.61), the cycle 1.69 (1.31), the line search 0.18 (0.12), the gradient 0.11 (0.07), the turns 0.37, the restriction 0.14, the contact search 0.13. Build 104's profile timed only the first dispatch of the start (a fault of the profile, fixed in build 105).
- The profile on the ground (a slot with 16 contacts): 48.9 ms in one pass, 43.8 to 44.4 with a pass for each dispatch. The cycle 17.8 ms a run on its 17 vectors (10.6 times the cycle on one), a sweep 1.70 to 1.83, the contact search 0.43.
- The throws:

| throw | slots (substeps) | glued ends past the break at the stop | game time against its target | frames late | longest frame | GPU's longest frame |
|---|---|---|---|---|---|---|
| barely, 2 m/s | 253 (28) and 292 (54) | 15 and 17 | 28% and 24% | 58 of 188, 71 of 221 | 166 and 216 ms | 111 and 144 ms |
| solid, 5 m/s | 164 (63) twice | 24 twice | 22% and 23% | 42 of 123, 40 of 120 | 166 ms | 111 ms |
| fast, 10 m/s | 384 (86) twice | 112 twice | 22% | 100 of 293, 96 of 290 | 233 and 216 ms | 144 and 143 ms |

- The marks match the lab: the barely throw 15 to 17 (the lab: 16 by the stop), the fast throw 112 (the lab: 113 at the hit). The solid throw stops early, after about 0.95 s of game time: the plane hangs on the fork slower than the stop speed for the stop time, so its 24 marks are those of the hit (the lab: 22).
- The two barely throws differ (28 against 54 substeps). The throw waits a few frames at home, so it starts at a different step in each run, and the resting plane drifts on the GPU (see the finding below). An impact turns any tiny difference into a different outcome (in the CPU step, 1 µm grows to 18 mm in 6 slots).

## Build 105: the step's speed

- **The finding.** In a slot without contacts, each kernel with contact code ran 1.5 to 2.2 times slower than in build 103, though it found no contact. The likely cause: the contact code (the friction's terms, inlined in several places) makes these kernels hold more registers, so fewer of their workgroups run at once on the phone's GPU. SwiftShader shows no such cost.
- **The fix: a kernel for each kind of slot.** `frame.wgsl` declares a pipeline constant, `override TOUCH: bool = true`. With TOUCH false, `hasPoint` and `nplanes` are false and 0, so the compiler drops every contact term. The engine builds four pipelines with TOUCH false from the same entry points: `sweepF`, `gradF`, `startGF` and `lineGF`. The step dispatches each kernel of a pair, and each returns at once in a slot of the other kind (it reads the slot's flags first). The source stays one path.
- **The cycle without indirect dispatches.** The cycle's kernels run the slot's batch (the gradient's vector and the contacts' columns) inside each workgroup. A row's workgroup gives each vector its own group of lanes (a power of two, 64 for one vector, 2 for 17), and each group sums its vector's blocks. With one vector it sums as before. The batch's count comes from the slot's header. `wgram` takes a fixed grid of every pair of the cap. So no dispatch is indirect, and the `ind` buffer is gone.
- **Why no indirect dispatch.** On the phone, build 104's step in one pass took 5.4 ms more than its parts (15.5 ms against 10.0 with a pass for each dispatch), and its cycle 0.38 ms a run more than build 102's. Build 102 showed no such gap. Build 104's indirect dispatches read sizes that the step wrote in the same pass, and they are the likely cause.
- **The cost.** 196 dispatches a step (from 167): the pairs add 29, and half of each pair returns at once. On SwiftShader an empty dispatch costs milliseconds, so the free step there grew to 1,020 ms against build 104's 821 ms on the same machine. On the phone, build 104's contact search ran six dispatches in 0.13 ms, three of them empty, so an empty dispatch costs at most tens of microseconds there.
- **On SwiftShader**, the cycle on 17 vectors now costs 1.7 to 1.9 times the cycle on one, against 16 times at build 104. A slot with 16 contacts costs 1.4 times a free step, against 8.8 times.
- **The profile** now times all the runs of a family (build 104's start family timed only its first dispatch). The dispatch `pre` is its own family.

## Build 105: Tony's calls 1A and 2A

- **1A, an impact in slow motion** (`proc/clock.js`). When a step's summary tells a substep, the clock takes the substep's shortfall (h - dt) off the time to show and off its ideal. So the clock runs no extra slots for a substep, game time slows to a fifth while the impact lasts, and the pace's measure does not count the slow motion as a slip. A new unit test: 75 substeps in 10 s at 60 fps still run 720 slots, at most 2 a frame, with game time 0.5 s shorter and no slip.
- **2A, no restitution.** `PHYS.course.restitution` is gone from `shared/phys.js`, and from the labs' JSON (`tools/export_live.js`). The contacts' four solver numbers stay in `FBF.SOLVE.touch`.

## Tests at build 105

- `node test/run_tests.js`: unit 22/22 (the new clock test with it), the parse check, then the page in headless Chrome on a software GPU (SwiftShader). There every check passes but the pace, with the same numbers as build 104: the GPU step 1.363 µm from the CPU step after 3 steps of a kick and two GPU runs identical at all 3 moments, the contacts at most 7.09 µm from the CPU step in 4 slots of a hit with the same slots and contacts, the ring 2.359 Hz with 0.300 of critical, the spin 99.872%, the kick's glue bend 0.0010 rad, the replay identical, the device loss identical, the save, the drawing and the copy.
- The profiles on SwiftShader (this machine ran slower after a restart: build 104's free step took 821 ms on it). A free step: 1,231 ms in one pass (196 dispatches). A slot with 16 contacts on the ground: 1,737 ms, 1.4 times a free step. Its cycle takes 512 ms a run against a free step's 296 (1.7 times, for 17 vectors).
- One throw in the game's own loop on SwiftShader (`FBF.accept.parts.throws` with a count of 1): the barely throw stopped after 312 slots, 34 of them substeps, with 16 glued ends past the break (the lab: 16 by the stop). It took 426 s of wall time, against 1,155 s at build 104.

## A finding at build 105: the resting plane drifts on the GPU

- At home, with no gravity and no input, the plane should stay still. On the GPU (SwiftShader) its middle drifts: 237 µm sideways after 240 steps (2 s of game time), at a steady 0.17 mm/s after the first second. The CPU step (f64) does not drift at all (0.000 nm after 120 steps).
- The cause: the end's fit carries the shape onto the prediction by the shift cy - cx, each a mass-weighted sum of places about joint 0 (up to a meter) in f32. Their rounding (tens of nanometers) is the same each step, so it leaks momentum, and BDF2 turns it into a velocity. The tiny forces of the f32 rest shape move the joints at first, and the leak builds the drift then.
- The fix, tried here but not in build 105: fitA sums each joint's move from the solve's place to the prediction, and fitB takes the shift from that sum, so its rounding is that of the moves (micrometers), not of the places. In the trial the drift after 240 steps fell to 0.38 µm, at 0.27 µm/s: about 600 times less.
- It also explains why two runs' barely throws differ: the throw starts at a different step in each run, from a plane that has drifted by a different amount.

## Numbers chosen at build 105

- None. The pipeline constant is a switch of the code, not a number.

## Next

- Tony runs build 105's accept test (the full run) twice without closing the page, and pastes both reports. The pace should come back near 60 fps with game time near 100%, a sweep near 0.6 ms a run and the cycle near 1.3 ms. The profile on the ground and the throw lines show what a slot with contacts costs now.
- If a slot with contacts still costs too much: the processing layer can skip the contact kernels while the plane is far from every surface (a broad phase on the CPU, as spec 14.1 has it send the nearby trees), the cycle on the contacts' columns can run once a slot instead of once a round, or the coarse correction can take fewer contacts. Each needs its own measure.
- Tony's call on the resting plane's drift: its fix alone in the next build (tried here), or with the breaks.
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
