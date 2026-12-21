# FOLD → BUILD → FLY: handoff at build 117 — the frame logic allocates nothing

`fold-build-fly_b117.html` is build 116 with Tony's call A at build 116: on the frame path every number crosses a call inside one array, so the frame logic boxes no number, and the status line is made again only when it changes. The physics and the drawing do not change. The scene stays build 104's: the big daddy's frame (call A) at home in front of a tree with a low Y-fork, thrown in turn at barely (2 m/s), solid (5 m/s) and fast (10 m/s) speed, with build 107's breaks, build 108's fix, build 109's contact check, build 111's peel, build 112's paper (on the outside, never torn), build 113's glue (its grip in pull, and push-only cracked ends), build 114's rigid stop with the friction, build 115's levels for each slot's own step and build 116's slack sticks. Build 94 stays the playable game. `fbf_sources_b117.zip` holds the new code, `docs/` (the spec, Tony's two documents, this handoff, the older ones in `docs/record/`) and `port/b94/` (build 94's code to port from).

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
- **The both-ends-cracked stick (at build 116):** "Both ends cracked, the stick should fall away, the connection may sever or stretch as the others." So with the pieces it falls away as debris. Until then the page draws it at its own length in the middle between its joints. **The frame loop's allocation (at build 116):** A, its fix next, as its own build.
- `docs/record/FBF_handoff_b99.md` describes the step (spec 5.7) and its GPU form, `FBF_handoff_b100.md` the one compute pass a frame, `FBF_handoff_b101.md` the cycle's workgroups, `FBF_handoff_b102.md` the sweep's lanes, `FBF_handoff_b103.md` the glue's loss, `FBF_handoff_b104.md` the contacts, the world and the three throws, `FBF_handoff_b105.md` the step's speed with contacts (the kernel pairs and the cycle's batch), `FBF_handoff_b106.md` the resting plane's fix (the fit from the joints' moves), `FBF_handoff_b107.md` the breaks as build 107 shipped them, `FBF_handoff_b108.md` the breaks with build 108's fix and the proofs' numbers, `FBF_handoff_b109.md` the contact check bounded by the GPU's own corrections (call 2A) and why the phone's slot 3 parted, `FBF_handoff_b110.md` the paper's tear and the phone's runs at build 109, `FBF_handoff_b111.md` the paper's peel (its energy, the pull across an edge, the angle, the ties' shares, the squares' table) and the CPU step's throws with it, `FBF_handoff_b112.md` the paper's outside (how each square finds it), the end of the tear and the pull in the sticks before the glue's grip, `FBF_handoff_b113.md` the glue's grip and the push-only cracked ends, and `FBF_handoff_b114.md` the friction in the rigid stop (why build 113's plane slid) and the levels after a crash, and `FBF_handoff_b115.md` the coarse levels of each slot's own step and the proofs with them, and `FBF_handoff_b116.md` the slack stick's drawing and its check on the GPU.

## The phone at build 116

- The first run passed every check, the pace too: 60 fps, game time 99.2%, 4 late frames of 905. The second run, after the device loss, failed only the pace: 30 fps, game time 78.0%.
- The slack sticks' check passed on the phone as on the software GPU: 11 slack, 15 that push, 6 with both ends cracked, at most 0.060 µm off the rule.
- The throws repeated build 115's exactly: barely 167 slots, 28 glued ends | solid 145 slots, 33 | fast 180 slots, 90.

## Build 117: the frame's numbers (Tony's call A at build 116)

- **The fault.** V8 boxes a number (a 12 to 16 byte heap object) when it crosses a call that V8 does not inline, as an argument or as a return. The frame path passed numbers that way: the refresh's time, the frame's time, the real time step, the blend, the canvas's aspect, the GPU's mean time. Which calls V8 inlines depends on everything else the page holds, so the count changed from run to run. Measured with no collection in the window, build 113 and build 116 made 32 bytes a frame.
- **The fix.** One Float64Array holds the frame's numbers: `FBF.FN` names its places (ts, now, dt, alpha, aspect, gpu, iv, cpu, ansMs, ansGpu, told), and main.js holds it as `G.fn`. The caller writes a number into `fn`, and the callee reads it there:
  - `pacer.tick(Q, fn)`, `pacer.skip(Q, fn)`, `pacer.relax(Q, fn)`, and the pacer's own `flag`.
  - `clock.advance(C, fn)`, `clock.learn(C, s, fn)`, and `clock.alpha(C, fn)`, which writes the blend into `fn[FN.alpha]`.
  - `inputs.forStep(I, s, P, fn)`, `nav.frame(fn, ring)` and `render.draw(R, enc, vp, fn, ts)`.
  - `perf.frame(P, fn, steps, late)`, `perf.answer(P, frames, fn)`, `perf.show(P, G, fn)`, and `perf.mean(a, n, out, o)`, which writes the mean into `out[o]`.
  - main.js's `submit(useClock, maxSteps, draw)` and `fill(s)` read the frame's time from `G.fn`. A caller outside the frame loop (the warm-up, a snapshot, the accept test's replay) sets `G.fn[FN.now]` first.
- **The status line.** `keeper.say` keeps the line it made last and the six numbers it shows (the phase, the throw, the four counts). It makes the line again only when one of them changes, so a frame makes no string.
- **The check.** `test/alloc.js` runs main.js's frame logic hot with no GPU: the pacer, the clock, submit's steps and their inputs, the draw's numbers, the perf record, the ladder, the status line, and the answers into the ring and the clock. `test/unit.js` runs it in a child node with a young space of 64 MB, so 100,000 frames cannot fill it, and the child counts the collections in its window (perf_hooks). The check asks for under 1 byte a frame and no collection in the window. Build 117: 0.104 bytes a frame, no collection, the status line made once.
- **What stays out.** The browser's own calls each frame allocate in the platform: requestAnimationFrame's time and performance.now() hand back numbers, and WebGPU makes its encoder, passes, command buffer and mapped ranges (about 400 bytes a frame at build 95). The overlay's text updates four times a second.

## Tests at build 117

- The parse check: 29 of 29 scripts parse, and 36 source files, 0 comments that may hide code.
- The unit tests (node): 24 of 24 pass. The allocation check: 0.104 bytes a frame over 100,000 frames, no collection in the window.
- The quick accept test on the software GPU (SwiftShader), 1416 s: every check passes but the pace, which a software GPU cannot meet. The contacts are within 79% of the bound, with 15 breaks and 0 that differ at their edges. The ring (0.299 of critical), the rest, the repeat, the device loss, the storage, the peel and the slack sticks' check (at most 0.060 µm off the rule) match build 116.
- The three throws on the game's own loop (the software GPU, 589 s) repeat build 115's exactly: barely 167 slots, 26 glued ends, 2 sticks snapped | solid 140, 24, 2 | fast 178, 86, 2. So the frame's new numbers leave the game's steps as they were.
- The status line's cache against a line made fresh each call, over 1236 calls across the phases, the throws, the counts and a new world: 0 that differ.
- Not yet on the phone.

## Next

- Tony runs build 117's accept test (the full run) twice without closing the page, and pastes both reports.
- Then the pieces: a part cut loose flies as its own piece, and a single stick or a square loose on every edge becomes debris (spec 5.2). Squares flex and fly away (Tony at build 111). A stick with both ends cracked falls away as debris, and its link between its joints may sever or stay slack (Tony at build 116). A piece gets its own levels.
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
