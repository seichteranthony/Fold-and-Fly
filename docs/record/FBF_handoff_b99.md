# FOLD → BUILD → FLY: handoff at build 99 — M1's step on the GPU: the big daddy's frame, solved joint by joint

`fold-build-fly_b99.html` shows the big daddy's frame (call A) floating in the air. The keeper holds it near a home that wanders, a touch kicks its left wing tip, and each stick shows its glue bend in red (full red at 0.04 rad, about where the glue breaks). The step runs on the GPU. Build 94 stays the playable game. `fbf_sources_b99.zip` holds the new code, `docs/` (the spec, Tony's two documents, this handoff, the older ones in `docs/record/`) and `port/b94/` (build 94's code to port from).

## Tony's calls so far on the new code

- The engine (2026-12-08): "a physics webgpu and a renderer, intermediated by an input and processing layer that deals with the overworld, input, and navigation." And: "This isn't a shooter, a little delay is fine."
- **1A:** one GPU device for the particle engine and the renderer. The renderer reads the particle engine's buffers directly, and only small summaries go to the CPU.
- **2A:** the processing layer and the GPU device live on the page's thread, with no worker.
- The target stays Chrome on his Galaxy S20 Ultra (he opens the downloaded file in Chrome: a `content:` page), and desktop Chrome.
- **Call A at build 96:** the glue holds the angles through a turn at each joint, as in build 94's frame model. The turn carries no mass. Each stick end bends against its joint's turn, and each stick twists between the turns of its two joints.
- M0 passed on the phone at build 98 (`docs/record/FBF_handoff_b98.md` has the runs and the Adreno fault).

## The step (spec 5.7), as the lab found it after build 98

- BDF2 at 1/120 s (implicit Euler on a fresh start's first step and on a kick) finds the places of least G: the frame's energy plus the inertia's pull toward the predicted places y.
- **The start decides whether a step adds energy.** A solve that lowers G leaves no more strain than its start has. A hit's velocity stretches sticks, so G at y can be huge (17.8 J for a 1 m/s kick of 5.2e-4 J). The solve starts at the point of least G on the line from the shape carried rigidly toward y to y itself (5 points). At the end the shape goes where it best fits y, so the plane keeps its momentum.
- **The solve:** 2 rounds of a sweep (each joint's own Newton step on its place and turn, by 8 colors, halved until its own energy goes down) and a coarse correction (the gradient turned into each leaf's frame, one cycle down the cell tree's rest levels, a line search on G), then a last sweep.
- The lab's numbers: the first bend rings at 98.5% of the stiffness, a 4 rad/s spin keeps 99.88% of its momentum for 1 s, kicks of 0.3 to 3 m/s on a wing tip are sound. Big swings (60 mm) lose about 2% each swing, against 0.5% in a converged step.

## Build 99: the step on the GPU

- `proc/frame.js` makes the frame model from a build: joints (rest place, mass), sticks (rest length, rest direction, stiffness of wood and glue in series), paper ties, and the glue's bend and twist stiffness. The point model's bend links are gone.
- `proc/energy.js`: a link's energy, gradient and Gauss-Newton block in f64. It makes the rest levels and runs the CPU step.
- `proc/levels.js`: from the design, on the CPU: the colors, the cell tree (build 94's cellTreeGen), each cell's joints for its best-fit turn, and the rest levels (smoothed aggregation). The same numbers as the lab: sizes 983 > 260 > 133 > 72 > 42 > 29 > 25 > 23 > 1, 8 colors, the smoothing weights to 1e-4, A_1 x to 3e-14. About 0.6 s on a desktop.
- `test/cpu_step.js`: the step on the CPU in f64, the lab's algorithm line for line. It matches `tools/frame_lab.py` to 1e-11 m over 6 steps of a kick and of a spin.
- `particle/frame.wgsl` and `particle/engine.js`: the step on the GPU. 150 dispatches a step, each in its own compute pass with its bind group set again (build 98's rule). Each kernel has its own bind group with only its buffers (8 storage buffers at most, so the default limits do).
- **A place is two f32 numbers** (a high part and a low part). One f32 near 1 m rounds by 6e-8 m. The stiff sticks turn that rounding into noise in G: rounding the ring's places to f32 adds 2.5e-8 J to 1.5e-6 J of strain, and a predicted place (4/3 x − 1/3 x₋ + …) came out 1e-6 J too high. So the start picked points short of y, and the ring kept 16.5% of its swing instead of 96%. Now every stick vector and every move comes from accurate differences, and a place moves by an exact sum (Knuth's two-sum). The ring keeps 96.0%.
- **A tie rule.** Two values of G closer than two spreads of the rounding (each link's pull times an ulp of its length) are a tie. The start takes the point nearest y among the ties, and a coarse correction takes the longest step within a tie. The CPU step uses the same rule with f64's ulp, so it never changes the lab's answers.
- **SwiftShader's atan2(-0, 1) gives π**, which twisted five sticks at rest by a full turn (5.3 J). The shader builds the angle from atan instead.
- The summary adds the angular momentum about the balance point (words 9 to 11).
- The snapshot is version 2: places (high, low), velocities, the step before (place and velocity), turns and their last steps, 128 bytes a joint (125 KB with the header). A saved build 98 flight does not fit, so a new flight starts.
- The renderer draws the sticks, each tinted by its larger glue bend.
- Gone: M0's dummy truss, its step and CPU twin, and the order check. `tools/record/` keeps the build 96 to 98 studies (`stale_model.js`, `lab.js`, `ring_live.js`, `live_modes.py`); they run against build 98's sources.

## The accept test (M1)

- The GPU step against the CPU step: 3 steps of a 1 m/s kick, within 5 µm, and the GPU twice, bit for bit. At the start, after the flight (the GPU warm) and after a device loss.
- The physics on the GPU: the first bend (the tail plane's flap, started by rolling the tail at 0.05 m/s at its tips) rings within 2% of the CPU step's 2.415 Hz and keeps 95.8% ± 5% of its swing over 200 steps. A 4 rad/s spin keeps 99.88% ± 0.3% of its angular momentum for 1 s. A 3 m/s kick on the left wing tip stays finite, with the glue bend under 0.04 rad.
- A flight at the game's pace (1,080 steps, kicks at steps 120, 400, 700 and 900), a snapshot at step 360 and a replay bit for bit, the finite check, a device loss, and the save.
- `test/unit.js` makes the expected ring and spin again with the CPU step, so the test's numbers cannot drift from the step.

## Tests at build 99

- `node test/run_tests.js`: unit 20/20, the parse check, then the page in headless Chrome on a software GPU. There every check passes but the pace: the GPU step against the CPU step 0.53 µm after 3 steps, the ring 2.413 Hz with 96.0% kept, the spin 99.876%, the kick's glue bend 0.0064 rad, the replay identical, the device loss identical, the save, the drawing and the copy. The software GPU takes 165 ms a frame, so the pace fails there as expected.

## Numbers chosen at build 99 (`FBF.SOLVE` in `shared/consts.js`)

- 2 rounds a step. 5 start points. A joint tries 4 step lengths (1 to 1/8), a coarse correction 5 (1 to 1/16). The levels' damping 0.6, a cell's lean on its parent's turn 0.05, leaves of 12 sticks, build 94's whisker on the turns (1e-6 of the largest turn stiffness).
- `FBF.KEEP` (the keeper and the kick, M0's numbers): a kick of 0.6 m/s on the left wing tip.
- The tie: two spreads of the rounding.

## Next

- Tony runs build 99's accept test twice without closing the page, and pastes both reports. The pace on the phone is the open question: 150 compute passes a step, about 180 a frame.
- If the passes cost too much CPU, the cheaper way build 98 found is a bind group for each kernel in one compute pass, with two bind groups in turn wherever one kernel runs twice in a row (the sweeps' colors, the cell tree's depths).
- Then M1 goes on: the glue's loss (PHYS.build.damping is 0.3 of critical; this step has only BDF2's own loss, so the frame rings much longer than build 94's), breaks (the glue at about 0.04 rad), pieces and contacts. The two-part places should keep the stick vectors accurate far from the origin too, but no test has flown the frame far yet.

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
