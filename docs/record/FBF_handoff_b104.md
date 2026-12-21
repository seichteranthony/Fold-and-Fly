# FOLD → BUILD → FLY: handoff at build 104 — contacts, a tree fork and three throws

`fold-build-fly_b104.html` shows the big daddy's frame (call A) at home in the air, just in front of a tree with a low Y-fork: a thick arm on the left, a thin arm on the right, and a flat ground 0.3 m below the plane. Each touch throws the next of three throws in turn: barely (2 m/s), solid (5 m/s) and fast (10 m/s). The plane hits both arms at the same moment, bends, bounces, falls to the ground and stops. Each glued end past its break bend turns red. After the plane stops, a touch brings it home, unbent and unmarked. The step runs on the GPU. Build 94 stays the playable game. `fbf_sources_b104.zip` holds the new code, `docs/` (the spec, Tony's two documents, this handoff, the older ones in `docs/record/`) and `port/b94/` (build 94's code to port from).

## Tony's calls so far on the new code

- The engine (2026-12-08): "a physics webgpu and a renderer, intermediated by an input and processing layer that deals with the overworld, input, and navigation." And: "This isn't a shooter, a little delay is fine."
- **1A:** one GPU device for the particle engine and the renderer. The renderer reads the particle engine's buffers directly, and only small summaries go to the CPU.
- **2A:** the processing layer and the GPU device live on the page's thread, with no worker.
- The target stays Chrome on his Galaxy S20 Ultra (he opens the downloaded file in Chrome: a `content:` page), and desktop Chrome.
- **Call A at build 96:** the glue holds the angles through a turn at each joint, as in build 94's frame model. The turn carries no mass. Each stick end bends against its joint's turn, and each stick twists between the turns of its two joints.
- **Call A at build 101 (M1's order):** after the solver's speed, the glue's loss, then contacts (the ground, and one tree with a fork, hit by a throw), then breaks, then pieces with the tree fork's test (spec 5.3, test 3).
- **Call A at build 102 (the glue's loss):** a dashpot in the glue, sized so the big daddy's first bend gets build 94's 0.3 of critical. One constant of the glue replaces `PHYS.build.damping`.
- **The three proofs (at build 103):** "I actually want 3 proofs. A barely speed impact that crumples the first bit. A solid impact that crumples half to 3/4 of the wing, and a speed impact that blows the dang wings off. The tree is meant to have a thick and thin branch so that different modes of impact are tested. The plane impacts both at the same time though."
- **Build 104's scope (at build 103):** the contacts and the three throws. The plane hits both arms, bends and bounces, and a red mark shows each glued end past its break bend. Breaks make the crumples in build 105, and pieces take the wings off in build 106.
- **The hit point:** each arm meets its wing at mid-span. **The crumple:** measured along the chord. **The throws:** in turn. Each touch throws the next (barely, solid, fast, then barely again), and after the plane stops, a touch returns it home.
- `docs/record/FBF_handoff_b99.md` describes the step (spec 5.7) and its GPU form, `FBF_handoff_b100.md` the one compute pass a frame, `FBF_handoff_b101.md` the cycle's workgroups, `FBF_handoff_b102.md` the sweep's lanes, and `FBF_handoff_b103.md` the glue's loss.

## Build 104: the world (proc/world.js)

- A flat ground, and one tree. The trunk (radius 0.2 m) splits 5 cm above the ground: a low fork. Each arm runs from the crotch out and up to where it turns upright, then straight up to 1.5 m. The arms' front faces sit 0.25 m in front of the wing's leading edge at home. Each arm's inner face sits 3 cm outside the outer engines, so the arms meet only the wings, each at mid-span.
- The left arm is thick (radius 0.12 m: a limb, as build 94's limbs, 0.6 of a trunk's base radius). The right arm is thin (0.03 m: a branch).
- The ground lies 0.3 m below the plane's lowest point at home. The first fork stood on a tall trunk, with the ground 2 m below the plane, and the fall after a hit then marked more glued ends than the hit. In the lab, a flat drop of 2.07 m bends 13 glued ends past the break, 1 m bends 4, and 0.3 m bends none. So the low fork keeps the marks where the hit makes them.
- The throw: the throw's speed along +y, aimed up by g t / 2 (t the time across the gap), so that the plane reaches the arms at home's height. At home the plane floats with no gravity. Gravity acts once it is thrown.

## Build 104: the contacts (spec 5.5)

- **A contact** is a stiff spring on one side of a surface: k / 2 min(0, s)^2 in the step's objective, with s the point's height over the surface. Each joint keeps its 3 nearest surfaces (the ground and the capsules). Each stick keeps one point between its joints (t from 0.02 to 0.98), so a branch can meet a stick between its joints.
- **The stiffness comes from the materials.** Wood on bark is as stiff as a matchstick along its length: E a^2 / L = 827 kN/m. The ground is softer by the square of build 94's two contact times (2 ms on wood, 10 ms on soil): 33 kN/m.
- **No restitution.** The bounce comes from the springs and the frame. Build 94's `PHYS.course.restitution` (0.2) is no longer read. In the lab the plane's middle bounces back at 3% to 8% of the throw's speed (0.05 m/s from 2 m/s, 0.20 from 5, 0.77 from 10).
- **Friction:** Coulomb's, with build 94's `PHYS.course.friction` (0.5), on each contact's push at the start of the slot. Below 0.01 m/s of sideways speed it rounds off to zero.
- **Where contacts come from:** each slot finds them on its implicit Euler move (x to x + dt v + dt^2 g), with a margin of 2 mm. Each joint's whole move is tested against each capsule, so a fast joint cannot pass through a thin branch between two slots. A stick tests 5 places along its move. The normal faces where the point is now.
- **The glue's break bend:** 2 sigma t / (E a) = 0.0429 rad, from build 94's glue: the stress it holds (3 MPa), its blob (0.3 mm), its stiffness (20 MPa), and the stick's width (2.1 mm). Build 94's end-grain share (0.3) applies to a pull along the stick, not to a bend. `tools/export_live.js` writes it to the labs' JSON (`breakBend`).

## Build 104: the solve with contacts (spec 5.7)

- **The finding.** The first try added the contacts to the objective and kept the step as it was. Then the coarse correction failed at every slot with a contact. Its levels did not hold the contacts' springs, so its move pushed the hit joints deep into the wood, or, clipped at them, stretched the sticks there. Either way the line search cut the move to nothing. So the far frame could not keep its momentum while the wing crumpled at the hit, and the plane stopped like a rigid brick.
- **Four changes fix the mechanism:**
  - A slot with a contact runs by implicit Euler. BDF2's memory of the velocity before a hit throws a stopped plane back at half its speed.
  - The start stops the carried shape at the contacts as a rigid body: the least objective over rigid moves, by Newton on 6 unknowns (a shift, and a turn about the carried middle), 8 iterations at most. The move folds into the carried shape.
  - The coarse correction joins the contacts' springs to its cycle exactly, by Woodbury's formula at the cell tree's leaves: e = Z r - Z U (K^-1 + U^T Z U)^-1 U^T Z r. Here U holds each contact's column (its point's weights on its joints times its normal, turned into the leaves' frames and restricted to the leaves), and Z is one cycle, run on a batch: r and each column. Without contacts it is the old correction. It takes the first 16 contacts (the joints' order, then the sticks'), the most the GPU's workgroup memory holds. In the lab, 16 and 64 give the same marks at the hit.
  - An impact runs in substeps. When a contact on the slot's move comes in faster than the stop speed (build 94's 0.4 m/s), the slot is a substep of h / 5, with its contacts found again on its own move. Here 5 is the step over the wood's contact time (2 ms), rounded up. A contact's approach is the faster of its point's speed into the surface and the plane's middle's, so an impact lasts while the plane still comes in. The slot after a substep starts BDF2 afresh, and each turn's prediction scales with the slot's time.
- After a slot with a contact, the shape stays where the solve left it: the end's fit to the predicted places holds only while every force is internal.
- **Why substeps.** In the lab at 10 m/s, the exact Newton solve needs about 12 iterations a step. At the full step, implicit Euler crushes the wing into the wood with no bounce. In substeps the wing bounces, and the game's solve tracks the exact solve in substeps: at 5 m/s the glue bends 0.100 rad at the arms against the exact solve's 0.115.

## Build 104: on the GPU

- 167 dispatches a step (from 151):
  - `touchJ`, `touchS` and `tdecide` twice: the full step's move, then a substep's own. `touchJ` finds each joint's planes, `touchS` each stick's point. `tdecide` counts the contacts and their approach, decides the slot's time (h or h / 5) and its rule (BDF2 or implicit Euler), writes the slot's header and its table of contacts, and sizes the batched dispatches (indirect).
  - `rstop`: the rigid stop. `fitA` and `fitB` now also sum each joint's mass times x x^T, for the inertia about the middle.
  - `wcol`, `wgram`, `wsolve` and `wcomb`: the Woodbury coarse correction. The cycle's kernels run on a batch of vectors (the gradient and up to 16 contacts' columns), by indirect dispatch.
  - `marks`: each glued end past its break bend sets its stick's mark. `sum1` counts the marks, and `sum2` writes the slot's time, its contacts and its flags into the summary.
- Each slot decides on the GPU, so the CPU never waits for a contact. Its summary tells the clock its time (`F.clock.learn`).
- The contact terms use the move since the slot's start and the height at the start, not absolute places, so f32 keeps their precision away from the origin.
- New buffers: the world (a uniform: the capsules, the ground and its stiffness, the friction, the margin, the slide speed, the stop speed, the substep's time, the break bend), the marks, the indirect sizes (`ind`), and the rest places (`rst`, for the way home).
- The `pre` kernel: mode 1 a kick, mode 2 a throw (every joint at the throw's velocity), mode 3 home (the rest places, the marks cleared, the last slot a step of h).
- Snapshots: version 3 (with the marks and the last slot's time).
- The renderer draws the world (the ground, 12 m square, and the capsules as tubes with domed ends) and the sticks: red when marked, with a warm tint toward the break bend.
- The camera (`proc/nav.js`): 2.5 m from the point halfway between the plane and the fork, behind the plane and to its left, 1.2 m up, with a slow swing of 0.45 rad either way.
- The keeper (`proc/keeper.js`): home, thrown, stopped. A plane slower than build 94's stop speed (0.4 m/s) for its stop time (0.6 s of game time) has stopped. The status line says the next throw, the marks so far, and the marks at the stop.

## The CPU step and the lab at build 104

- `test/cpu_step.js` mirrors the lab's slot: the contacts, the rigid stop, the Woodbury coarse correction and the substeps. It matches the lab's new reference (`test/ref/lab_touch5.json`: 5 mm short of the arms at 5 m/s, 4 slots, all substeps) to 3.4e-10 m. The references of the kick and the spin stay as they were.
- The lab's throws (b104's solve, at h = 1/120 s):

| throw | glued ends past the break at the hit | along the chord: thick arm, thin arm | at the wing roots | substeps | least forward speed after the hit |
|---|---|---|---|---|---|
| barely, 2 m/s | 11 (9 on the wing) | 25%, 25% | 0 | 45 | -0.05 m/s |
| solid, 5 m/s | 22 (17 on the wing) | 75%, 25% | 0 | 74 | -0.20 m/s |
| fast, 10 m/s | 113 (62 on the wing, 12 on the spars, 10 on the booms) | 100%, 50% | 14 | 75 | -0.77 m/s |

- A slot holds 72 contacts at most, 16 to 24 on average. The landing adds 5 to 14 marks (the spars and the tail). Every throw comes to rest by about 2.5 s of game time.

## The accept test at build 104

- **New: the contacts.** From the CPU step's state, one GPU slot at a time through the first slots of a 5 m/s throw: the same slots, the same contacts, and the places within 2e-5 m. It compares each slot from the same state, because an impact amplifies any difference: in the CPU step alone, a nudge of 1 µm grows to 43 µm in 3 slots and to 18 mm in 6.
- **New, in the full run only: the three throws,** in the game's own loop with its logic and its clock. Each line gives: stopped or not, the slots and the substeps, the first contact, the glued ends past the break at the stop, game time against its target, and the frames: drawn, late, GPU waits, the longest, the most slots in a frame, and the GPU's longest frame. The lines report, and they do not pass or fail.
- **New: a profile on the ground.** The step's GPU time, part by part, in a slot with contacts: the plane at rest on the ground, its lowest joints 0.5 mm above it. Most slots of a throw are such slots, and so is every slot while the plane waits on the ground.
- Everything else as at build 103. The pace check flies at home, with no contact.

## Tests at build 104

- `node test/run_tests.js`: unit 21/21, the parse check, then the page in headless Chrome on a software GPU (SwiftShader).
  - The unit tests: the levels' weights against the lab, the CPU step against the lab's references (the kick 2.0e-12 m, the spin 2.2e-10 m, and the new throw into the arms 3.4e-10 m), the keeper's throws, and the accept test's expected ring and spin.
  - The page: every check passes but the pace. The GPU step lands 1.363 µm from the CPU step after 3 steps of a kick, and two GPU runs agree bit for bit at all 3 moments. The contacts: at most 7.09 µm apart in 4 slots of a hit, with the same slots and the same contacts. The ring 2.359 Hz with 0.300 of critical, the spin 99.872%, the kick's glue bend 0.0010 rad. The replay identical, the device loss identical, the save, the drawing and the copy.
- The profiles on SwiftShader. A free step: 691 ms in one pass (167 dispatches), of which the contact search takes 1.3 ms. A slot with 16 contacts on the ground: 6,069 ms, 8.8 times a free step. The cause is the coarse correction's cycle: it runs on 17 vectors (the gradient and 16 contacts' columns), so it takes 2,784 ms a run against 173 ms (16 times). SwiftShader runs the workgroups one after another on the CPU, so its time grows with the work. A phone GPU runs the 17 vectors' workgroups side by side, so its time should grow less, but only the phone can tell.
- One throw in the game's own loop on SwiftShader (`FBF.accept.parts.throws` with a count of 1): the barely throw stopped after 314 slots, 44 of them substeps, with 15 glued ends past the break at the stop. The lab: 45 substeps, and 16 ends by the stop. A full run's three throws take hours on SwiftShader, because most slots of a throw have contacts. So the full run does not fit in the test driver's hour here.

## Numbers chosen at build 104

- Play-feel numbers, the scene (`FBF.world.W`): the gap 0.25 m, the clearance 0.03 m, the thick arm 0.12 m, the thin arm 0.03 m, the trunk 0.2 m, the drop 0.3 m, the arms' tops 1.5 m, and the throws 2, 5 and 10 m/s.
- New solver numbers (`FBF.SOLVE.touch`), for Tony's OK: the margin 2 mm, 3 planes a joint, the slide 0.01 m/s, and 16 contacts in the coarse correction.
- Derived, with no new number: the wood's stiffness, the ground's, the substeps (5), the break bend, and the throw's aim. Build 94's friction, stop speed and stop time now act. Build 94's restitution no longer acts.

## Next

- Tony runs build 104's accept test (the full run) and pastes the report. Then he plays the three throws. The throw lines show how the phone handles an impact's substeps.
- Tony's call on an impact's game time (spec 8.1), and his OK on the 4 new solver numbers and on the end of build 94's restitution.
- If a slot with contacts costs too much on the phone (the profile on the ground): the cycle reads each level's blocks once for all of its vectors, instead of once a vector.
- Then breaks (build 105): a glued end past its break bend breaks, and the wing crumples.
- Then pieces (build 106): the fast throw takes the wings off.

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
