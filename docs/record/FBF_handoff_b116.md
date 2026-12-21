# FOLD → BUILD → FLY: handoff at build 116 — a slack stick lies at its own length from its glued end

`fold-build-fly_b116.html` is build 115 with Tony's call 1A at build 114: the page draws a stick with a cracked end at its own length, at most, from its glued end, aimed at the joint it left, with nothing across the gap. The physics does not change. The scene stays build 104's: the big daddy's frame (call A) at home in front of a tree with a low Y-fork, thrown in turn at barely (2 m/s), solid (5 m/s) and fast (10 m/s) speed, with build 107's breaks, build 108's fix, build 109's contact check, build 111's peel, build 112's paper (on the outside, never torn), build 113's glue (its grip in pull, and push-only cracked ends), build 114's rigid stop with the friction and build 115's levels for each slot's own step. Build 94 stays the playable game. `fbf_sources_b116.zip` holds the new code, `docs/` (the spec, Tony's two documents, this handoff, the older ones in `docs/record/`) and `port/b94/` (build 94's code to port from).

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
- **The order (at build 106):** 1B, the breaks now and the speed work later. **The throws:** 2A, each throw first puts the plane at its exact home places, so two runs of a proof come out the same.
- **The paper (at build 108):** 1A, one new physical number in the tables, the covering paper's tensile strength in N/m, from a published test value for light covering paper. **The contact check (at build 108):** 2A, in each slot the bound comes from how far the GPU's coarse correction is from the CPU step's, and a wrong contact, break or step still fails.
- **The paper's glue (at build 110):** "The paper is still just glued on though. It's meant to break loose and flap around when appropriate conditions exist." **The order:** B, the speed work comes after the pieces. His idea for it: "We can sleep stable segments of the wings/body if their neighbors are uniform. Basically we can interlace processing on half the cells most of the time and save a bunch over uniform areas."
- **The peel (at build 110):** 1A, "In real life it's the outermost layer of the paper that peels generally." And 2: a square that peels "maintains the position of the remaining glue ready for air to flap it smoothly later."
- **The paper (at build 111):** 1, "The squares cover the outside of any face they're pasted on." 2A, the pieces next: "The desired effect is that squares flex and fly away, rather than modeling surface crinkles or tears. We will assume the paper never tears. This leaves the glue the weak link of the plane."
- **The glue (at build 112):** 1B, the glue wraps each stick's end one stick width deep and grips its four sides, so a glued end fails in pull at about 57 N (bending stays as it was). 2A, a cracked glued end holds push only: cracked glue cannot pull, so a pulled end leaves its joint.
- **The slack stick (at build 113):** "Slack sticks are split at a glue root and remain attached at the free end. The structure is meant to split and fall away. These segments may remain but be invisible, and the spider can pull these to recover a falling plane segment before it breaks away. As we add stuff up I think our final mass will bring more energy to the collision and we will start to hit harder."
- **The throws (at build 113):** "The throw tests aren't settling. Instead they slide away and I think the last tests timed out cause the first test slid across the ground forever."
- **The slack stick (at build 114):** 1A, the page draws a slack stick at its own length from its glued end, aimed at the joint it left, with nothing across the gap. So a freed end gets no point of its own, and the stick stays a push-only link between its joints for the spider to pull later. **The next build (at build 114):** 2A, the levels' inertia first: each level keeps its stiffness and its inertia apart, and each slot joins them with its own step.
- `docs/record/FBF_handoff_b99.md` describes the step (spec 5.7) and its GPU form, `FBF_handoff_b100.md` the one compute pass a frame, `FBF_handoff_b101.md` the cycle's workgroups, `FBF_handoff_b102.md` the sweep's lanes, `FBF_handoff_b103.md` the glue's loss, `FBF_handoff_b104.md` the contacts, the world and the three throws, `FBF_handoff_b105.md` the step's speed with contacts (the kernel pairs and the cycle's batch), `FBF_handoff_b106.md` the resting plane's fix (the fit from the joints' moves), `FBF_handoff_b107.md` the breaks as build 107 shipped them, `FBF_handoff_b108.md` the breaks with build 108's fix and the proofs' numbers, `FBF_handoff_b109.md` the contact check bounded by the GPU's own corrections (call 2A) and why the phone's slot 3 parted, `FBF_handoff_b110.md` the paper's tear and the phone's runs at build 109, `FBF_handoff_b111.md` the paper's peel (its energy, the pull across an edge, the angle, the ties' shares, the squares' table) and the CPU step's throws with it, `FBF_handoff_b112.md` the paper's outside (how each square finds it), the end of the tear and the pull in the sticks before the glue's grip, `FBF_handoff_b113.md` the glue's grip and the push-only cracked ends, and `FBF_handoff_b114.md` the friction in the rigid stop (why build 113's plane slid) and the levels after a crash, and `FBF_handoff_b115.md` the coarse levels of each slot's own step and the proofs with them.

## The phone at build 115

- The first run passed every check, the pace too: 60 fps, game time 99.7%, GPU 12.5 ms a frame, no late frame. The second run, after the device loss, failed only the pace: 30 fps, game time 77.6%, GPU 22.1 ms a frame. The same pattern as build 111.
- The levels took 1455 ms to make (796 ms at build 114). The contact check stood at 70% of its bound. A free step took 11.7 and 9.2 ms, a slot with 16 contacts on the ground 27.6 and 27.7 ms.
- The throws, the same in both runs: barely 167 slots (70 substeps), 28 glued ends, 2 snapped, 25% at each arm, 6 at the wing roots | solid 145 slots (51 substeps), 33 glued ends, 4 snapped, thick arm 25%, thin arm 0%, 6 at the roots | fast 180 slots (89 substeps), 90 glued ends (6 in pull), 2 snapped, 2 paper edges peeled on 2 squares, thick arm 100%, thin arm 25%, 9 at the roots. They follow the software GPU's closely.

## Build 116: the slack stick's drawing (Tony's call 1A at build 114)

- **The rule.** A stick with one cracked end lies at its own length, at most, from its glued end, aimed at the joint it left, and nothing crosses the gap. A stick with both ends cracked lies at its own length, at most, in the middle between its joints. A stick that pushes spans its joints, so the drawing needs no number of its own and does not flicker as its joints touch and part. A snapped stick's halves stay on their joints and turn with them, as before. The stick stays a push-only link between its joints in the physics: a freed end gets no point of its own.
- **The GPU.** `render/draw.wgsl`'s `stickEnds(k)` gives each stick's four drawn points (end i, the middle of i's half, the middle of j's half, end j). The vertex shader places its lines from them, and a compute twin, `endsC`, writes them for the accept test (binding 7, which the vertex shader does not use).
- **The accept test** has a new check, the slack sticks: each joint moved up to 3 mm (the same moves each run), marks on every 47th stick in turn (end i cracked, end j, both, snapped, snapped with end i, end i let go in pull, end j let go in pull), and each stick's drawn points from the GPU against the rule. On the software GPU: 11 sticks with one cracked end went slack, 15 push, 6 have both ends cracked, 12 snapped, and none is 10 µm off the rule (at most 0.060 µm). The page test now counts the paper check and this one.

## Tests at build 116

- The parse check: 29 of 29 scripts parse, 0 comments that may hide code.
- The unit tests (node): 23 of 24 pass. The allocation check fails, at 11.4 bytes a frame (below).
- The accept test, quick run (no throws), in headless Chrome on a software GPU (SwiftShader), 1395 s: every check but the pace passes, the slack sticks included. The contacts: 8 of 8 slots within the gap (at most 10.72 µm, 79% of the bound), 15 breaks and none that differ.
- Not yet on the phone.

## The frame loop's allocation (a finding, not yet fixed)

- The unit test runs the step and frame logic hot in node for 100,000 frames and reads the heap before and after. A young collection falls inside that window, so the check counts only the garbage left after it. It has passed by luck. Build 116's new test code shifts when the collection falls, so the check now reads 11.4 bytes a frame.
- With a young space large enough that no collection falls in the window (`--min-semi-space-size=64`), the frame logic makes 32 bytes a frame: two boxed numbers. Build 113 makes the same 32 bytes. The perf spec asks for zero allocation in the frame loop.
- One boxed number comes from the camera's frame call: it takes the real time step as a number, in a call that V8 does not inline. The other comes from the summary ring's path (without the ring's put, the loop makes 0.03 bytes a frame).

## Next

- Tony runs build 116's accept test (the full run) twice without closing the page, and pastes both reports.
- Tony's call on the frame loop's allocation (the question in the report).
- Then the pieces: a part cut loose flies as its own piece, and a single stick or a square loose on every edge becomes debris (spec 5.2). Squares flex and fly away (Tony at build 111). A piece gets its own levels.
- A stick that buckles comes as a question after the pieces. The resting spars that buckle at their glued middle joints belong with it.
- The paper's contact with the tree (spec 5.5) comes as its own build.
- The speed work after the pieces (Tony's call B at build 110), with his idea of sleeping uniform cells. The level build's time can come down there too.

## The lab tools (node and Python, not game code)

- `python3 -I tools/frame_lab.py live.json [checks]`: the step with large turns, the glue's loss and the contacts. ngs=K picks the game's solve with K rounds, and its slots. Without it the lab runs the reference, where int=bdf2|euler,NEWTON[,ls] picks the integrator, the Newton steps and the line search, and solve=exact|mg:K the linear solve. beta=S sets the glue's loss, cap=K the coarse correction's contacts. Checks: spin, spin:RATE, ring:MM, hit:SPEED, and in the world throw:SPEED, drop:H and slide:SPEED. refs=DIR writes the CPU step's references (`ngs=2 refs=DIR` for test/ref).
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
