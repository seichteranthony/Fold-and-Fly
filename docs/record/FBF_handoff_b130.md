# FOLD → BUILD → FLY: handoff at build 130

Written 2026-12-11, with build 130. This file is the brief for a fresh context: where the work stands, the next build, and Tony's calls. `FBF_spec.md` holds the rules. Where the two disagree, the spec wins.

## Start here

- Tony is the sole developer and creative director of FOLD → BUILD → FLY. You write the code. He makes every design call.
- Build 94 (`port/b94/`) is the old game, and it stays the playable one. The new code started at build 95: a particle engine on WebGPU, a renderer on the same device, and a processing layer on the page's thread (spec 14.1). M1 (the live structure) is closed for now, and the work is in M2 (the air).
- To resume, Tony uploads `fbf_sources_b130.zip` and asks you to read this file, `docs/FBF_handoff_b130.md`.
- Unpack the zip into its own new, empty folder (this workspace used `/home/claude/fbf`). Keep scratch scripts and outputs in other folders (this workspace used `/tmp/fbfNNN` and `/home/claude/out`).
- This workspace's tools: node 22, Python 3.13 with numpy and scipy, Chrome for Testing 158 at `/usr/bin/google-chrome`, and Playwright and acorn in `/opt/npm-tools/node_modules/`. `test/browser.js` and `tools/parse_check.js` name these paths. If a new workspace puts them elsewhere, change only those paths.
- The first checks take about three minutes. Run them from the tree's folder:
  1. `python3 -I build.py b130` writes `build/fold-build-fly_b130.html` and parse-checks it. Its bytes match the build 130 that Tony has: 469,336 bytes, sha256 `6eb3d064c401083ff6c9e6d12c270b63f14b98652298692e17027598ece9e20a`.
  2. `node tools/parse_check.js build/fold-build-fly_b130.html .` gives 30 of 30 scripts, 44 source files and 0 comments that may hide code.
  3. `node test/unit.js` gives 34 of 34 (about 45 s).
  4. `node test/browser.js build/fold-build-fly_b130.html short` gives PASS in about 65 s.
- Read in this order:
  1. This file.
  2. `FBF_spec.md`: section 0, then 5 (the live structure, with 5.7's phone lines and findings), 6 (the air), 9.1 (the flight tests), 9.3 (the controls and the flaps), 14 (smooth frames and speed), 16 (the plan) and 17 (Tony's rules).
  3. `docs/record/FBF_handoff_bNNN.md`, only to trace a call or a mechanism. The record below says which file holds what.

## Where the work stands

- **Built in M1:** the big daddy's frame, the solver (BDF2 in every slot, the levels), hot glue (its four relaxations, the bend test, the grip in pull, the tack and the sever), the paper (pull only, the peel at the glue's grip), the contacts (the ground and the tree fork, the impact's slots), the snaps, the catch, and the pacing (the steps on every refresh, the lag).
- **Tony's calls after build 129:** the air comes first (1A, 3B), a loose stick or square stays in the GPU engine (2A), the flaps are strips of paper past the trailing edges, the lattice takes one panel a square, the two small stages change shape, and build 131 shows a glide. The list at the end of this file holds each call in his words.
- **Build 129 on the phone** (2026-12-11): both runs passed every check. The pace held 30 fps with game time at 100.0%. The GPU's usual time a step was 11.67 and 11.73 ms, 84% of real time at the game's 72 steps a second.
- **Build 130** (this build, not yet on the phone): the page runs the big daddy with the flaps' strips, 1098 joints against 983. The section below holds it.
- **Left in M1 by the plan**, for after the flight (Tony's call 1A):
  1. The whip, with Tony's target at build 129 (below). It is 5.3 test 1, the local carnage.
  2. The fork's proof: 5.3 test 3, the fork cuts both wings off and the middle continues.
  3. The pieces (5.4), with Tony's notes at build 129 (below) and his call 2A.
  4. The speed: S3 and S4 within budget on the phone. It may have to come early: see "The step's time" below.
- **The plan from here** (spec 16):
  1. Build 131: the air on the GPU, with the first glide (Tony's call A).
  2. The flaps' bend (a strip's spars take a rest angle at their roots) with the trims and the touch controls.
  3. The props and the levers.
  4. The camera that the player turns.

## Build 130: the page takes the frames for the air

`fold-build-fly_b130.html` is build 129 with one change: the page's frame comes from `proc/grow.js`'s `plane('big daddy')`. So the big daddy carries the flaps' strips, and its box sits where the generator's rule puts it on the squares' lattice. The three throws stay as they were. No air acts yet.

- **The frame:** 1098 joints, 2189 sticks, 853 squares (75 of them strips, on 88 spars), 1706 ties and 231.348 g. Build 94's frame had 983 joints, 2047 sticks, 751 squares, 1502 ties and 219.166 g. Its place: 2 windows ahead, 2 gap bays, 3 nose bays, 1 tail bay, for a static margin of 0.123.
- **A strip in the engine:** a paper square on three sticks (spar, root, spar: `skin.free`). Its fourth edge has no stick: `St.sq` holds `FBF.frame.NONE` (0xFFFFFFFF) for edge 3. A free edge holds no paper, as a peeled edge, so each of the strip's two ties holds a half from the start.
  - `proc/energy.js`'s `share` and `test/cpu_step.js`'s `peelOf` treat it so on the CPU.
  - `particle/frame.wgsl` treats it so on the GPU, in `glue0` (the ties' shares) and in the peel test. Both read `sqr`'s fourth edge only where it is a stick (`NONE`, and the index held under the sticks' count).
  - A strip stays in its surface's part (wing, tail or fin), and its spars carry the mark `flap`. As a part of their own, the strips split the cell tree into 104 pieces and 341 leaves. In their surfaces' parts the tree has 23 pieces and 260 leaves, as before.
- **A tie's share with no break** now goes into every place that holds the frame at rest: the coarse levels (`proc/levels.js`: `rest0`), the CPU step's reset, and the lab's export (`tools/export_live.js` writes each tie's compliance at its share). Before, each took every tie whole.
- **One path for the frame:** `proc/grow.js` keeps `plane` (and `growBuild`, `neutral`). Build 94's own frames (`PLACED`, `B94`, `grownBuild`) moved to `test/b94_frames.js` (`FBF.b94`), which only node loads: the port's checks and the study tools use it.
- **`proc/lattice.js` is in the page** (30 scripts now). The page uses it only inside `plane`, for the neutral point. `plane('big daddy')` takes about 0.25 s on a desktop.
- **The references again**, for the new frame:
  - `test/ref/lab_hit1.json`, `lab_spin4.json` and `lab_touch5.json`, from `python3 -I tools/frame_lab.py live.json ngs=2 refs=test/ref` (25 s). The CPU step agrees with the lab: the kick 2.9e-11 m apart, the spin 1.7e-10 m, the throw into the arms 4.4e-12 m over 4 slots.
  - `test/unit.js`: the frame's counts and mass, the levels' sizes (1098 > 260 > 133 > 72 > 42 > 29 > 25 > 23 > 1) and the lab's lambdas (1.9784, 2.0833, 2.9190, 2.2629, 2.0710, 2.0612, 2.1039, 2.2165).
  - `test/accept.js`'s `EXPECT`: the ring 2.487 Hz with 0.070 of critical (2.580 and 0.069 before), the spin 99.90% kept. The kick's line names the CPU step's bend, 0.0070 rad (0.0051 before). On the CPU step the kick leaves 0.49% of its motion after 1 s and breaks nothing.
- **The accept test's words:** the first bend is "the tail plane's swing" now, because a flap is a control surface. The swing's start moves the joints within 132 mm of the rearmost joint, the tail plane's whole chord with its strips. The old band of 120 mm put the leading edge's row at its edge.
- **The paper's check on the GPU** also counts the strips: all 150 ties of the 75 strips must hold a half.
- **Its tests:** the parse check (30 of 30 scripts, 44 source files), the unit tests (34 of 34), and the short test on the software GPU (PASS in 40 s): free flight 0.387 µm from the CPU step, the contact check 8 of 8 (the farthest joint 0.34 µm, 106 breaks, none that differs), the catch 0.079 µm.
- **The physics and the rest on the software GPU**, once, for the new frame (7 minutes, by `FBF.accept.parts` from a scratch driver): the swing 2.482 Hz with 0.071 of critical, the spin 99.901% kept, the kick 0.0070 rad with 0.48% left and no break, the rest's largest joint move 0.460 µm with no break. All four right.
- **A sanity run on a small stage:** `node tools/cpu_throw.js 'little box' 10 400` (16 s): the new little box at 10 m/s breaks 659 glued ends, snaps 16 sticks and peels 54 edges, and the catch holds it at slot 179.
- **On the phone, expect:**
  - Once, the line "A saved flight did not fit (a different structure), so a new flight starts." Build 129's save has 983 joints.
  - The strips as short spars behind each trailing edge. The page draws sticks only.
  - New break counts in the throws, since the frame changed.
- **The step's time** is the number to read in Tony's reports. Build 129 took 11.7 ms a step, 84% of real time. At 30 fps the game falls behind past about 13.9 ms a step. If the time grows with the joints (12% more), build 130 takes about 13.1 ms, 94%. Then the air's kernels have little room, and the speed work comes before or with build 131. That is a call for Tony, with the phone's numbers.

## The air so far (M2)

Spec 6 holds the full record. In short:

- **The finding:** build 94's mesh laid strips along lines of constant span. The wing's incidence (1.5 degrees) skews the squares of each dihedral surface in that surface's own axes, so those strips came out as wedges and slivers, and the dihedral panels gave about half their lift. On the mesh with one panel a square, each stage lifts 24% to 26% more a degree, and its static margin at build 94's place is near zero.
- **`proc/lattice.js`:** build 94's lattice code (horseshoes, the solve, `aero` with its `fio` path), bit for bit on build 94's own panels, with the new mesh: one panel for each lifting paper square. `make(B, St)` gives the model, each panel's four joints (`host`), its square (`sq`), and the weights of its three points on those joints (`w`: the middle C, the bound vortex's middle M, the control point Pc).
- **`proc/grow.js`'s `plane(stage)`:** the strips (`GROW.flap` 0.5 stick lengths, `GROW.flapGap` 2 mm), the small stages' shapes (Tony's call 2A), and build 94's growPlane rule on the squares' lattice. Places and margins: one prop keel 14, 0.117; little box 1 ahead, 2 gap bays, 4 nose bays, 0.124; middle box 2 ahead, 2 nose bays, 0.126; four props 2 ahead, 2 gap bays, 3 nose bays, 1 tail bay, 0.121; big daddy the same place, 0.123.
- **The air on the CPU step** (`test/cpu_air.js`, the reference for the GPU's kernels, as `test/cpu_step.js` is for the step). Each slot, from the joints at its start:
  1. The body frame: the turn that carries the design closest to the joints (`cpuStep.fit`), and the rigid motion (the balance point's velocity, and the spin that carries the angular momentum).
  2. Each panel's normal from its square's diagonals, and its own speed: its control point's speed (the weights on its joints) less the rigid motion. Both go to the body frame.
  3. Build 94's `aero` in the body frame, with those normals and speeds (`fio.N`, `fio.V`). It gives each panel's force (`fio.pf`).
  4. Each panel's force goes to its four joints at the point between its control point and its bound vortex's middle (the attached share `ws` decides). Each stick's cross-flow drag goes to its two joints, and each covering square's friction to its four.
  5. Each joint's damping block, a symmetric 3 by 3: c n nᵀ summed over its panels, with c = fill × (ws ρ u_t |l| self + (1 − ws) ½ cn90 ρ A |u| (1 + sin² α)) times the control point's weight. `self` is the solved form's own diagonal for the panel.
- **In the step** (`test/cpu_step.js`, `inp.air = { f, c }`): the force joins the pull in BDF2's prediction, y += hh² f / m. The damping joins the objective as (x − xh)ᵀ C (x − xh) / (2 hh), with xh the place where the joint keeps its speed, (dt v − a1 x − a2 x⁻) / a0. The sweep, the gradient and the objective carry it. A held plane takes no air.
- **The first flights** (CPU step, no input, no flap bent): the one prop, the little box and the middle box glide straight from their trims, settle within 3% of the rigid trim's speed, and break nothing. The one prop settles at 3.15 m/s and 1 in 5.0, the little box at 3.58 m/s and 1 in 4.15, the middle box at 3.61 m/s and 1 in 4.3. The little box damps a roll kick in half a second and a yaw kick in about 3 s.
- **The cost on the CPU:** the air takes 0.4 to 1.0 ms a slot in node, and the step 30 to 80 ms.

## Next: build 131, the air on the GPU with the first glide

Tony's call A (2026-12-11): a fourth touch, after the three throws, starts a glide. The big daddy starts 10 m up at its trim and glides with no input until the catch holds it. The camera follows the plane. The three throws stay.

The work, as planned and not yet started:

1. **The lattice's data on the GPU**, from `FBF.lattice.make` at the page's start: each panel's hosts and weights, its design vectors, the solved form as a matrix (the inverse of A: 319 by 319 for the big daddy, about 0.4 MB in f32), and the wash matrices that `aero` uses for the bound vortices' own speeds. Read `aero` in `proc/lattice.js` for the exact products.
2. **Kernels**, each against `test/cpu_air.js` in the accept test, as the step's kernels stand against `test/cpu_step.js`:
   - the body frame and the rigid motion (the step already fits the frame on the GPU: see `fitA` and `fitB` in `particle/frame.wgsl`, and spec 5.6),
   - each panel's normal and own speed,
   - the right side, the circulations (the solved form times the right side) and the wash,
   - each panel's force (Kutta-Joukowski, the leading edge's suction, the stall blend, the friction),
   - each joint's force and damping block (a gather over the joint's panels, sticks and covering squares),
   - the force in the prediction, and the damping in the sweep, the gradient and the objective.
3. **The trim at the start:** the rigid trim from the lattice (`tools/cpu_glide.js` has it: `trim`), on the page's thread at the page's start.
4. **The keeper:** a fourth touch in the cycle of throws starts the glide 10 m up, with gravity and the air, and the catch ends it.
5. **The camera** follows the plane's balance point in the glide.
6. Study and prototype on the one prop and the little box first. The big daddy's glide is for Tony's phone.

Watch the step's time: each new dispatch costs time on the phone, and the step has 198 now.

## M1's leftovers: Tony's notes at build 129

These wait until after the flight (Tony's call 1A). `docs/record/FBF_handoff_b129.md` has the same text.

### The whip

Tony: "That whip should spin the first stick after contact breaking both ends."

- **The reading at build 129 (Claude's):** the arm stops the wing at one point, and the wing beyond swings around the arm. Within a few milliseconds, the joints near the arm bend past the break bend (0.029 rad, 1.64 degrees), so many glued ends break there. Claude placed the cure in the break tuning, after flight.
- **What Tony's note changes:** it sets the target. The stick at the contact spins, both of its glued ends break, and that cut frees the wing beyond in one piece. So the whip decides where the wing breaks, and only the stick at the contact breaks there. This is 5.3 test 1, and it also starts test 3.
- **The reading to confirm:** "the first stick after contact" is the stick that the arm meets, on the leading edge.
- **The little box today** (build 129, the CPU step, `node tools/wing_breaks.js 'little box' 10`, 13 s):
  - 638 glued ends break, 487 of them in the wings.
  - Of the wings' breaks, 225 come within 2 ms of the first contact, 188 more within 5 ms, and 46 more within 10 ms.
  - 453 come while their joint still holds to the body by whole sticks.
  - The median break lies 7.2 cm along the span from the arm, and 90% lie within 22.8 cm. The half span is 56.6 cm, and the arms meet the wings at 41.4 and 32.4 cm from the middle.
- **A rough scale:** at 10 m/s, a point of the wing 20 cm past the arm moves 2 cm in 2 ms. If that point kept its speed, the wing beyond would turn about 0.1 rad about the arm in that time, more than three times the break bend. So unless one joint breaks first and frees the rest, the turn spreads over several joints.
- **The cause of the spread is not yet measured.** Four candidates, none tested:
  1. The breaks come at the end of each slot (5.2). Within a slot, a joint past its break bend still holds, so its neighbors take load in the same slot, and several ends break together.
  2. A cracked stick still pushes (5.2, Tony's call 2A at build 112). So the stop still reaches the wing beyond through cracked sticks.
  3. The glue stiffens at the hit's rates (the four relaxations of build 124). At the same break bend, the glue holds up to 2.48 times its slow moment in the shortest slots. So a joint passes a harder stop to its neighbors before it breaks.
  4. The break bend is small: 0.029 rad, from the glue's strength of 2 MPa, a play-feel number (Tony at build 120). With a larger break bend, fewer joints take the turn.
- **The study comes first, on the little box:**
  1. Measure the order of the first breaks at each arm, and whether the load on the wing beyond drops when the first ends break.
  2. Test each candidate in a scratch copy of the CPU step, one at a time, against the counts above. `node tools/cpu_throw.js 'little box' 10 900 STRENGTH` already varies the glue's strength (candidate 4).
  3. Bring the findings to Tony as a call before any build changes the breaks.


### The pieces

Tony: "The pieces need tracking, especially squares we can put a flutter on. But to clarify: pieces could mean both loose sticks or a wing and engine cut off. The slice of the boss sword destroys an engine and the ranks beside it, and we have a progression based amount of recovery chance built on this physics engine later. So large segments that aren't recovered can fall out of the sim as they fall out of view, and we can replace them with a static item to fall to the terrain or omit that, the game isn't about picking up the pieces, that's a stretch goal."

The spec now records these notes (5.4, 10.2, 12 and Appendix A):

- A piece is any part that a break frees: a loose stick, a loose square, or a large segment, such as a wing or an engine cut off. Each piece is tracked, and a loose square is tracked so the air can make it flutter.
- A large piece that is not recovered leaves the simulation when it leaves the view. A static item may replace it and fall to the terrain, or nothing replaces it. Before this note, it fell as one rigid chunk and stopped, and when the player landed by it, the spider dismantled it into bundles for the stock.
- Collecting the pieces is a stretch goal, so the spider's bundles wait (10.2).
- The final boss's sword (12) destroys an engine and the ranks beside it in one slice.
- Later, a chance to recover a piece sits on this engine, and the chance grows with progression. Today the ways back are the spider's catch and reel (10.2) and the grapple (11.6).

Tony's call 2A (2026-12-11) settles the loose bits: a loose stick or square stays in the GPU engine as a small live piece (spec 5.4).

## The calls

No design question is open. Four readings wait for Tony's word (spec Appendix B). Do not build on them before he confirms them:

1. The flaps' link: "Ling and mirror them across current center of gravity" is read as "link". Linked flaps mirror each other across the current balance point, so a wing edge's roll flips its sense there (9.3).
2. The trim on the plane: "a visible trim effect" is read as the plane's own flaps, which bend as the auto trim balances uneven wings, beside the trim boxes (9.3).
3. The parts' pace: each change of the structure is one part, lost or added one at a time (5.4).
4. The spider's transfer: she moves a part from the good wing's tip only when the stock cannot mend the break (9.1).

Ask each new call as an explicit A/B question with one recommendation.

## How a build ships

1. Set the new build in `FBF.BUILD` in `shared/build.js` (its id, title and date), and the build number in the headers of `build.py` and `test/browser.js`.
2. `python3 -I build.py bNNN` writes `build/fold-build-fly_bNNN.html` and parse-checks it.
3. `node tools/parse_check.js build/fold-build-fly_bNNN.html .` checks the tree's own comments too.
4. `node test/unit.js`, then `node test/browser.js build/fold-build-fly_bNNN.html short` (about 65 s). The half-hour `quick` run is not for each build (Tony at build 125).
5. When the frame changes: `node tools/export_live.js live.json`, then `python3 -I tools/frame_lab.py live.json ngs=2 refs=test/ref`, then the frame's numbers in `test/unit.js` and `EXPECT` in `test/accept.js` (the unit tests measure the ring and the spin again).
6. Update the spec: the build's lines in their section, and the plan's line in 16. Write `docs/FBF_handoff_bNNN.md`, and move the old handoff to `docs/record/`.
7. Copy the HTML out of the tree. Zip the sources as `fbf_sources_bNNN.zip`: `build.py`, `docs`, `particle`, `port`, `proc`, `render`, `shared`, `shell.html`, `test` and `tools`, with no `build/` folder.
8. Send both files as downloads, never as a published page. Put the report in the final reply, after the files.
9. Tony runs each build's accept test twice without closing the page, and he pastes both reports. When they come, add the build's phone line to 5.7, after build 130's lines.

## Tony's calls so far on the new code

- The engine (2026-12-08): "a physics webgpu and a renderer, intermediated by an input and processing layer that deals with the overworld, input, and navigation." And: "This isn't a shooter, a little delay is fine."
- **1A:** one GPU device for the particle engine and the renderer. The renderer reads the particle engine's buffers directly, and only small summaries go to the CPU.
- **2A:** the processing layer and the GPU device live on the page's thread, with no worker.
- The target stays Chrome on his Galaxy S20 Ultra (he opens the downloaded file in Chrome: a `content:` page, and lately in the Claude app's own page: `about:`), and desktop Chrome.
- **Call A at build 96:** the glue holds the angles through a turn at each joint, as in build 94's frame model. The turn carries no mass. Each stick end bends against its joint's turn, and each stick twists between the turns of its two joints.
- **Call A at build 101 (M1's order):** after the solver's speed, the glue's loss, then contacts (the ground, and one tree with a fork, hit by a throw), then breaks, then pieces with the tree fork's test (spec 5.3, test 3).
- **Call A at build 102 (the glue's loss):** a dashpot in the glue, sized so the big daddy's first bend gets build 94's 0.3 of critical. One constant of the glue replaces `PHYS.build.damping`.
- **The three proofs (at build 103):** "I actually want 3 proofs. A barely speed impact that crumples the first bit. A solid impact that crumples half to 3/4 of the wing, and a speed impact that blows the dang wings off. The tree is meant to have a thick and thin branch so that different modes of impact are tested. The plane impacts both at the same time though."
- **Build 104's scope (at build 103):** the contacts and the three throws, with red marks on each glued end past its break bend. Then the breaks make the crumples, and the pieces take the wings off. Each arm meets its wing at mid-span, the crumple is measured along the chord, and the throws go in turn (each touch throws the next, and after the plane stops a touch returns it home).
- **Call 1A at build 104 (game time at an impact):** an impact plays in slow motion. The clock adds no slots for a substep, so game time drops to a fifth while the impact lasts, and the frames keep their pace.
- **Call 2A at build 104 (the new numbers):** the contacts' four solver numbers stay (the margin 2 mm, 3 surfaces a joint, the friction's slide 0.01 m/s, 16 contacts in the coarse correction), and build 94's restitution goes.
- On the thin arm (at build 104): "I'm expecting the smaller branch to penetrate the wing slightly further. We'll keep an eye on it."
- **The resting plane's drift (at build 105):** A, its fix alone in the next build, with a check that the plane stays still at home. "But don't dawdle. This bug could ship and never get noticed."
- **The order (at build 106):** 1B, the breaks now and the speed work later. **The throws:** 2A, each throw first puts the plane at its exact home places, so two runs of a proof come out the same.
- **The paper (at build 108):** 1A, one new physical number in the tables, the covering paper's tensile strength in N/m, from a published test value for light covering paper. **The contact check (at build 108):** 2A, in each slot the bound comes from how far the GPU's coarse correction is from the CPU step's, and a wrong contact, break or step still fails.
- **The paper's glue (at build 110):** "The paper is still just glued on though. It's meant to break loose and flap around when appropriate conditions exist." **The order:** B, the speed work comes after the pieces. His idea for it: "We can sleep stable segments of the wings/body if their neighbors are uniform. Basically we can interlace processing on half the cells most of the time and save a bunch over uniform areas."
- **The peel (at build 110):** 1A, "In real life it's the outermost layer of the paper that peels generally." And 2: a square that peels "maintains the position of the remaining glue ready for air to flap it smoothly later."
- **The paper (at build 111):** 1, "The squares cover the outside of any face they're pasted on." 2A, the pieces next: "The desired effect is that squares flex and fly away, rather than modeling surface crinkles or tears. We will assume the paper never tears. This leaves the glue the weak link of the plane."
- **The glue (at build 112):** 1B, the glue wraps each stick's end one stick width deep and grips its four sides, so a glued end fails in pull at about 57 N (bending stays as it was). 2A, a cracked glued end holds push only: cracked glue cannot pull, so a pulled end leaves its joint.
- **The slack stick (at build 113):** "Slack sticks are split at a glue root and remain attached at the free end. The structure is meant to split and fall away. These segments may remain but be invisible, and the spider can pull these to recover a falling plane segment before it breaks away. As we add stuff up I think our final mass will bring more energy to the collision and we will start to hit harder."
- **The throws (at build 113):** "The throw tests aren't settling. Instead they slide away and I think the last tests timed out cause the first test slid across the ground forever."
- **The slack stick (at build 114):** 1A, the page draws a slack stick at its own length from its glued end, aimed at the joint it left, with nothing across the gap. So a freed end gets no point of its own, and the stick stays a push-only link between its joints for the spider to pull later. **The next build (at build 114):** 2A, the levels' inertia first: each level keeps its stiffness and its inertia apart, and each slot joins them with its own step.
- **The both-ends-cracked stick (at build 116):** "Both ends cracked, the stick should fall away, the connection may sever or stretch as the others." So with the pieces it falls away as debris. Until then the page draws it at its own length in the middle between its joints. **The frame loop's allocation (at build 116):** A, its fix next, as its own build.
- **The hit's solve (at build 117):** "A" (the solve in a hit comes before the pieces), and two rules: "Sticks should only be removing their break energy (typically the glue breaks) from the forward momentum in the collision. Paper should not hold force under compression. (Diagonals till glue failure count."
- **The target (at build 117):** "The plane is meant to model a home made plane built of matchsticks, paper squares, and hot glue. The hot glue is what breaks. It breaks slightly sticky, sometimes pulling apart elastic before failing - often just losing surface adhesion and popping clean. [...] The plane should break cinematically, with real feeling collisions that break the plane apart and break parts off. [...] I think euller is right out, we want a nice springy crunch around the poles and the fast throw should split both wings off while the fuselage carries on. We do need damping, but what we have is closer to build 94 than the desired target." The full quote sits in the spec (5.7's findings).
- **The target's questions (at build 117):** 5, a paper edge lets go where the glue's grip is weaker, on the stick or on the paper, and the other is ignored. 1, "A, with reservations": the damping lives in the glue's flex where each end is held, the frame comes to rest when no air adds energy, and it stays together unless overloaded. 2, "B": a broken end keeps a pull that fades to nothing at 6 cm of stretch, then its link severs and the part falls away (the pieces pass handles the matchsticks that hang and the paper that flaps).
- **The step and the fade (at build 118):** "B. A." B: BDF2 in every slot (build 119). A: a broken end's fade starts from a tack of 0.05 N (the build of hot glue's two ways to break).
- **The catch (at build 119):** "We should catch the plane before it hits the ground, the tail hits and falling are adding noise in our impact break test." Then "A": catch and hold. In a throw, the first slot whose move reaches the ground holds the plane where it is, still, until the next touch takes it home (build 120).
- **The glue's strength (at build 120):** "Hold up. You're finding like glue specs. They're listing best case. For our purposes assume the glue was a little cold and didn't bond well. Glue strength will end up a feel tuning. continue as you were, but this one will need adjusting for final feel once we have more of the game done." So the strength is a play-feel number below a datasheet's best case (2 MPa).
- **The order and the glue (at build 121):** "1. A. 2. A. 3. A." 1A: the solve's convergence in a hit comes next (build 122), before hot glue's two ways to break. 2A: hot glue's loss spread over four relaxations, one a decade from 1 Hz to 1 kHz. 3A: the bend test, so a glued end breaks at the same bend at any rate (build 124).
- **The prototyping (at build 121):** "We can do the prototyping on the smaller planes and save the big sim for me on the actual gpu." So the studies run on the smaller stages of the grow generator ('one prop', 'little box'), and the big daddy's full throws run on his phone.
- **The margin (at build 122):** "1. A." One margin (2 mm) a slot stays, as built.
- **The phone's two failures (at build 122):** on the contact check's bound, "What are we even talking about here? Is this something that matters?" It changes nothing in the game, so the fix is a test detail (a count of far joints). On the pacer: "A." The faster rate is judged by its own load, and the headroom goes from 0.4 to 0.8.
- **The logic's lag (at build 123):** "1. A." The lag comes from the pacer's slowest rate: two frames of steps at 24 fps, so 6.
- **The tests (at build 125):** "You need shorter tests dude." Claude's check on the software GPU is the short run (about 90 s): the GPU against the CPU step only. The phone runs the whole test.
- **The speed work (at build 125):** "A." It stays after the pieces. Until then the pace check may fail on a warm phone, and Claude reads it against the GPU's time a step.
- **The ladder's slower rate (at build 126):** "A." It slows only the draw: the steps go on every refresh.
- **The paper's grip (at build 128):** "A. A" (read as A). A paper edge lets go at the glue's grip, 30 J/m^2 from its strength, thickness and stiffness (strength^2 t / 2E), the same on the stick and on the paper, so it follows the glue's feel strength. The paper's own splitting (20 J/m^2) goes. Build 129.
- **The wing's carnage (at build 127):** "it looks like the whole disconnected wing blows to pieces. It's meant to just crack off with only local carnage." Then: "don't get too excited yet. I can't rotate it to see what's up really. We can tune the flavors later after we are flying around." The study is in the spec (5.7, where the wing breaks).
- **The wing's shattering (at build 128):** "I think the sticks/joints break when they move relative to their last position rather than with their neighbors." The bend test already compares each end with its own joint (its neighbors). The study points at the wing's whip around the arm (the spec's finding). Tony also asked where the plan stands, to fly sooner. Claude asked at build 129: close M1 there and go to the air, or finish M1 first.
- **The phone, the whip and the pieces (at build 129):** build 129 passed both runs. On the whip: "That whip should spin the first stick after contact breaking both ends." On the pieces: "The pieces need tracking, especially squares we can put a flutter on." The full quote sits above and in 5.4. Then: "Offload us for fresh context." `docs/record/FBF_handoff_b129.md` is that offload.
- **After build 129 (2026-12-11), the order and the loose bits:** "1. A. 2. A." 1A: M1 closes for now, and the air (M2) comes next with M3's controls and camera, so Tony can fly. The whip, the pieces and the speed return later. 2A: a loose stick or square stays in the GPU engine as a small live piece, so the plane's own air makes a loose square flutter.
- **The parts and the flaps (the same message):** "The parts stay simulating cleanly and are lost the same rate they are added. One at a time. We are meant to grow from the small plane to the big plane and heal damage o e stick and square at a time to expand from small to big, to refill the large structure. The parts will be transfered from good wingtip to broken wing to stabilize the craft while the player reaches in and tugs the edge of the paper, such that any edge is a flap pulled by the plater swipe, which is meant to lay one square past the primary frame with spars as needed. This needs to be smooth and asymmetry accounted by a visible trim effect. Ask clarifying questions about the control design, it should be in the spec."
- **The control design (2026-12-11):** "1.Stretch trailing squares a half length of control surface, Ling and mirror them across current center of gravity. 2. Trailing edges. 3.B. In the final graphics the crease and deflection will be visually amplified. The wing will look like a unit until it breaks into squares. Stress will be apparent on wings as the pull against the frame darkens the ink strike of the frame through the paper." So a flap is a strip of paper half a stick long past each trailing stick, on trailing edges only. 3B: the air comes first, on the little box, before the camera. The spec holds the readings (4.1, 8.3, 9.3).
- **The lattice's mesh and the small stages (2026-12-11):** "1. A 2. A". 1A: the mesh with one panel a square. 2A: the two small stages take a tailplane 2 squares wider a side, the little box a nose 1 bay longer in its rule's reach, and the one prop a keel 2 squares longer.
- **The first glide (2026-12-11):** "A". In build 131 a fourth touch starts a glide: the big daddy starts 10 m up at its trim and glides with no input until the catch, and the camera follows it. The three throws stay.

## The record

`docs/record/` holds each build's handoff since build 80, and `FBF_history_b70_b79.md`. The ones for the new code:

- `FBF_handoff_b99.md`: the step (spec 5.7) and its GPU form.
- `FBF_handoff_b100.md`: the one compute pass a frame. `FBF_handoff_b101.md`: the cycle's workgroups. `FBF_handoff_b102.md`: the sweep's lanes.
- `FBF_handoff_b103.md`: the glue's loss. `FBF_handoff_b104.md`: the contacts, the world and the three throws. `FBF_handoff_b105.md`: the step's speed with contacts (the kernel pairs and the cycle's batch). `FBF_handoff_b106.md`: the resting plane's fix (the fit from the joints' moves).
- `FBF_handoff_b107.md`: the breaks as build 107 shipped them. `FBF_handoff_b108.md`: the breaks with build 108's fix and the proofs' numbers. `FBF_handoff_b109.md`: the contact check bounded by the GPU's own corrections (call 2A) and why the phone's slot 3 parted.
- `FBF_handoff_b110.md`: the paper's tear and the phone's runs at build 109. `FBF_handoff_b111.md`: the paper's peel (its energy, the pull across an edge, the angle, the ties' shares, the squares' table) and the CPU step's throws with it. `FBF_handoff_b112.md`: the paper's outside (how each square finds it), the end of the tear, and the pull in the sticks before the glue's grip.
- `FBF_handoff_b113.md`: the glue's grip and the push-only cracked ends. `FBF_handoff_b114.md`: the friction in the rigid stop (why build 113's plane slid) and the levels after a crash. `FBF_handoff_b115.md`: the coarse levels of each slot's own step and the proofs with them. `FBF_handoff_b116.md`: the slack stick's drawing and its check on the GPU. `FBF_handoff_b117.md`: the frame's numbers (the frame logic allocates nothing).
- `FBF_handoff_b118.md`: the paper's pull only, and the study of the hit's solve at build 117. `FBF_handoff_b119.md`: BDF2 in every slot (the levels' weights, the pressed points' stop, the restart after substeps, the glue's own history, the kick, the GPU's exact fit). `FBF_handoff_b120.md`: the catch before the ground.
- `FBF_handoff_b121.md`: hot glue as a standard solid (its sources, the findings on the throws, the loss at an impact's rates and the break test). `FBF_handoff_b122.md`: the impact's slots that follow the hit (the rule, the restarts, the levels' 8 kinds). `FBF_handoff_b123.md`: the pacer's way back and the contact check's places (with the measurements behind the count of far joints).
- `FBF_handoff_b124.md`: hot glue's four relaxations and the bend test (the formulas, the GPU's layout, the numbers on the CPU step and the software GPU). `FBF_handoff_b125.md`: the logic's lag from the pacer's slowest rate (the gate's model and its unit check). `FBF_handoff_b126.md`: the glue's springs once a slot and the short test (with the phone's build 124 report). `FBF_handoff_b127.md`: the steps on every refresh. `FBF_handoff_b128.md`: a broken end's tack and the sever.
- `FBF_handoff_b129.md`: the paper's grip from the glue's, Tony's notes on the whip and the pieces, the offload, and the state after it (the calls, the lattice's finding, the new files).
- `docs/FBF_handoff_restart.md`: the brief for the restart after build 94 (the port map and the lessons of the old code).

## The lab tools (node and Python, not game code)

- `python3 -I tools/frame_lab.py live.json [checks]`: the step with large turns, hot glue's standard solid and the contacts. ngs=K picks the game's solve with K rounds, and its slots (BDF2 in every slot, an impact's slots h / 2^j, the restart, the pressed points, the glue's flow). Without it the lab runs the reference, where int=bdf2|euler,NEWTON[,ls] picks the integrator, the Newton steps and the line search, and solve=exact|mg:K the linear solve. loss=T:F sets the glue's loss tangent at its peak and the peak's frequency (Hz), and cap=K the coarse correction's contacts. Checks: spin, spin:RATE, ring:MM, hit:SPEED, and in the world throw:SPEED, drop:H and slide:SPEED. refs=DIR writes the CPU step's references (`ngs=2 refs=DIR` for test/ref).
- `python3 -I tools/frame_lab.py live.json ngs=2 refs=test/ref`: also prints the levels' lambdas for `test/unit.js` (build 124).
- `python3 -I tools/solver_lab.py live.json [ways]`: the frame model with turns and the ways to solve its linear system.
- `node tools/export_live.js live.json`: the big daddy's frame (`plane('big daddy')` from build 130, each tie at its share with no break) and M1's world out to JSON for the Python labs.
- `node tools/b94_ref.js out.json`: build 94's big daddy from `port/b94/`.
- `node tools/b94_places.js`: each grown stage's place in build 94, for `test/b94_frames.js`'s PLACED.
- `node tools/cpu_throw.js ['little box'] [SPEED] [SLOTS] [STRENGTH]`: the CPU step's throw of one stage as the game's loop runs it, with the breaks by part and the pieces. The studies run on the smaller stages (Tony at build 121).
- `node tools/wing_breaks.js ['little box'] [SPEED]`: where and when a throw's glued ends break, on the CPU step: each break's game time after the first contact, its distance along the span from the arm it met, and whether its joint still held to the body. Build 128's carnage study, kept for the whip's study (13 s on the little box).
- `node test/browser.js build/fold-build-fly_bNNN.html short`: the short run on the software GPU (build 126), about 90 s: Claude's check before a build ships. `quick` runs the whole test but the throws (about half an hour).
- `node tools/air_balance.js ['little box' ...] [nose=N] [keel=N] [tail=+N]`: each stage's lift and static margin on build 94's mesh and on the squares' mesh, bare and with the strips, and the place that the generator's rule picks. The study behind `plane()`.
- `node tools/cpu_glide.js ['little box'] [SECONDS] [kick=roll|pitch|yaw] [dv=M/S] [slot=N] [old]`: a stage's glide on the CPU step with the air, from its rigid trim. `old` flies build 94's frame (`test/b94_frames.js`).

## Working agreements (Tony's rules)

- Tony makes every design call. Ask explicit A/B questions with one recommendation, and keep them few.
- Ask before adding any setting or knob. Physical constants come from sources. Play-feel numbers are Claude's to choose, and the report lists them. The glue's strength (2 MPa) is a feel number.
- Fix the mechanism, with no crutches. Derive behavior from the physics. Keep one path per behavior.
- When a new instruction does not fit the current reading, show how the reading drifted before rebuilding anything. Report a measurement that conflicts with the plan as a point to discuss, not as a reason to rewrite the plan.
- One change, one test, one report, unless changes depend on each other and support each other.
- Prototype and study on the small stages ('one prop', 'little box'). The big daddy's full runs (the throws, long flights) are for Tony's phone (Tony at build 121).
- Keep Claude's own checks short: the short run, about 90 s, before a build ships (Tony at build 125).
- Deliver each build as two downloads: the HTML and the zip of the sources. Never a published page.
- Put the report in the final reply, after the files. The writing: short literal words, simple tenses, active voice, no semicolons, no contractions, American spelling, no "-ing" verb forms except as nouns or before a noun, no phrasal verbs, layered explanations, and lists.
- Comments sit at the ends of lines only. The parse check flags a `//` comment that ends in `;`, `{` or `}`. Parse-check every build.
- Do not invent characters, and do not get ahead of Tony on the crew phase.
- Do not suggest a new session. Tony asks for one when he wants it, as at build 129.
- File names use only letters, digits, spaces and `. _ -`.
- Tony works from the Claude mobile app. He tests on his Galaxy S20 Ultra, in Chrome or in the Claude app's own page.
