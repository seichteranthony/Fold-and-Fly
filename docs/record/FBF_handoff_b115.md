# FOLD → BUILD → FLY: handoff at build 115 — the coarse levels of each slot's own step

`fold-build-fly_b115.html` is build 114 with Tony's call 2A at build 114: the coarse correction's levels now come in three kinds, one for each slot's own step, so the coarse move fits the slots with a contact. The scene stays build 104's: the big daddy's frame (call A) at home in front of a tree with a low Y-fork, thrown in turn at barely (2 m/s), solid (5 m/s) and fast (10 m/s) speed, with build 107's breaks, build 108's fix, build 109's contact check, build 111's peel, build 112's paper (on the outside, never torn), build 113's glue (its grip in pull, and push-only cracked ends) and build 114's rigid stop with the friction. Build 94 stays the playable game. `fbf_sources_b115.zip` holds the new code, `docs/` (the spec, Tony's two documents, this handoff, the older ones in `docs/record/`) and `port/b94/` (build 94's code to port from).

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
- `docs/record/FBF_handoff_b99.md` describes the step (spec 5.7) and its GPU form, `FBF_handoff_b100.md` the one compute pass a frame, `FBF_handoff_b101.md` the cycle's workgroups, `FBF_handoff_b102.md` the sweep's lanes, `FBF_handoff_b103.md` the glue's loss, `FBF_handoff_b104.md` the contacts, the world and the three throws, `FBF_handoff_b105.md` the step's speed with contacts (the kernel pairs and the cycle's batch), `FBF_handoff_b106.md` the resting plane's fix (the fit from the joints' moves), `FBF_handoff_b107.md` the breaks as build 107 shipped them, `FBF_handoff_b108.md` the breaks with build 108's fix and the proofs' numbers, `FBF_handoff_b109.md` the contact check bounded by the GPU's own corrections (call 2A) and why the phone's slot 3 parted, `FBF_handoff_b110.md` the paper's tear and the phone's runs at build 109, `FBF_handoff_b111.md` the paper's peel (its energy, the pull across an edge, the angle, the ties' shares, the squares' table) and the CPU step's throws with it, `FBF_handoff_b112.md` the paper's outside (how each square finds it), the end of the tear and the pull in the sticks before the glue's grip, `FBF_handoff_b113.md` the glue's grip and the push-only cracked ends, and `FBF_handoff_b114.md` the friction in the rigid stop (why build 113's plane slid) and the levels after a crash.

## The phone at build 114

- Both runs failed only the pace: 30 fps, game time 80.0% and 81.8%, GPU 22.2 and 20.5 ms a frame. Every other check passed. The contact check stood at 61% of its bound.
- All three throws stopped, the same in both runs: barely 137 slots (32 substeps), 1 glued end, 2 snapped, 0% and 0% | solid 163 slots (67 substeps), 21 glued ends, 2 snapped, 25% and 25% | fast 190 slots (85 substeps), 210 glued ends (25 in pull), 3 snapped, 5 paper edges peeled on 5 squares, thick arm 75%, thin arm 25%, 19 at the wing roots.
- A slot with 16 contacts on the ground took 27.5 and 26.4 ms in one pass, its start 1.69 and 2.83 ms (the rigid stop now holds each contact's tterm). A free step took 11.0 ms.

## Build 115: the coarse levels of each slot's own step (Tony's call 2A at build 114)

- **The fault.** Up to build 114 the levels held BDF2's step (2/3 h) in every slot. A slot with a contact runs by implicit Euler. So there the levels' inertia was 2.25 times too stiff at h and 11 times too soft in a substep of h / 5, and their glue with its loss (kg times 1 + loss / hh) was 1.43 times too stiff at h and 3.1 times too soft in a substep. One line search length serves every shape in the coarse move, so the stiff bends took the same cut as the overshoot.
- **The fix.** The rest matrix keeps two more matrices on its own pattern: the glue alone (G, the loss left out) and the mass alone (M). The same smoothed maps carry them down the levels (`mulK` makes the three products in one pass, in mul's order). Each kind of slot gets its own coarse levels, A + (f' - f) G + (1 / hh'^2 - 1 / hh^2) M, and its own block inverses. The kinds: 0 BDF2's 2/3 h, 1 implicit Euler's h (after a kick, a throw or a substep, or with a contact), 2 an impact's substep h / k. `FBF.world.subs()` gives k to the world and to the levels alike. BDF2's levels stay as they were, bit for bit.
- **The CPU step** sets `O.kind` each slot, and its cycle reads `Ak`, `Dk` and `invk` of that kind.
- **The GPU** keeps the three kinds' blocks one after another in `lvv` (A's step and D's step in each level's w, the top's step in its b). `lvKind()` reads the slot's kind from its flags (F_SUB: 2, F_IE: 1, else 0), and `ljac0`, `lres`, `ltop` and `ljac1` add the kind's step to their block offsets. No new number.
- **The lab.** `tools/frame_lab.py` makes the same kinds (`mg_build`), and its cycles take the kind of the slot's step. `test/ref/` is new: in the touch reference the first two substeps now take full coarse steps (1 and 1), against 1/4 and 1/4 before. The hit and spin references keep their starts and coarse steps.
- **The costs.** The levels take about twice as long to make: 1.27 s in node (0.55 s before), 1.50 s in headless Chrome (0.64 s before). On the phone build 114 took 0.80 s, so expect about 1.8 s once at load. The level blocks on the GPU grow from 8.8 MB to 16.9 MB. A step's time does not change: each level kernel adds one offset.
- **The accept test's ring:** the CPU step's damping is now 0.2982 of critical (0.2970 before), so `EXPECT.ringZeta` is 0.298.

## The proofs (build 115, from home)

| Throw | Build 114, the phone | Build 115, the CPU step | Build 115, the software GPU |
|---|---|---|---|
| Barely, 2 m/s | 137 slots, 1 glued end, 2 snapped, 0% and 0%, 0 at the roots | 168 slots, 26 glued ends, 2 snapped, 25% and 0%, 6 at the roots | 167 slots (70 substeps), 26 glued ends, 2 snapped, 25% and 0%, 6 at the roots |
| Solid, 5 m/s | 163 slots, 21, 2 snapped, 25% and 25%, 0 at the roots | 144 slots, 33, 2 snapped, 25% and 0%, 6 at the roots | 140 slots (46 substeps), 24, 2 snapped, 25% and 0%, 6 at the roots |
| Fast, 10 m/s | 190 slots, 210 (25 in pull), 3 snapped, 75% and 25%, 19 at the roots | 159 slots, 88 (6 in pull), 2 snapped, 100% and 25%, 7 at the roots, 2 paper edges peeled | 178 slots (87 substeps), 86 (6 in pull), 2 snapped, 100% and 25%, 9 at the roots, 2 paper edges peeled |

- The crumple is the thick arm's figure, then the thin arm's.
- The CPU step and the software GPU now agree on all three throws, the fast one too.
- **Where the barely throw breaks (the CPU step).** 2 glued ends at the hit (slot 24). 5 in the box when the plane lands on the arms at 0.9 m/s (slots 41 to 46). 7 in the tail and a pylon when it lands on the ground at 0.55 m/s (slots 79 to 83). 12 while it rests: the two lower spars buckle at their middle joints (864 and 865) under the plane's weight, as in build 114 after the stop, and the left boom's ends follow. In build 114 the plane fell straight to the ground, and these resting breaks came after the keeper's stop, so its counts held none of them. Now the frame settles sooner, so they come before the stop.
- **The thin arm.** In the barely and solid throws the thin arm now breaks only its leading-edge stick (0%), and the thick arm reaches 25%. Tony at build 104 expected the thin arm to go further into the wing. A point to discuss.
- **The fast throw** breaks fewer glued ends (86 to 88, against 210), but the thick arm's strip breaks across the whole chord.

## The levels after a crash (still a finding)

- The coarse correction still fails on a folded frame, so a crumpled frame's slow bends settle only through the sweeps. Fresh levels for a folded frame belong with the pieces: a piece cut loose needs its own levels anyway.

## Tests at build 115

- The parse check: 29 of 29 scripts parse, 0 comments that may hide code.
- The unit tests (node): 24 of 24 pass. The CPU step matches the lab's new references (the touch slots within 2.8e-11 m, the same starts and coarse steps). BDF2's levels are the same as build 114's, bit for bit.
- The CPU step's three throws: the table above.
- The accept test, quick run (no throws), in headless Chrome on a software GPU (SwiftShader), 1462 s: every check but the pace passes. The contacts: the places within the gap of the GPU's own corrections in 8 of 8 slots (at most 10.72 µm, 79% of the bound), the same paths, 15 breaks and none that differ. Its 8 slots now take full coarse steps in 10 of 16 corrections (build 114 on the phone: 0 of 16). The paper check, the ring (2.363 Hz, 0.299 of critical) and the spin (99.877%), the rest, the replay, the device loss and the storage pass.
- The three throws on the software GPU, in the game's own loop: the table above. All three stop.
- Not yet on the phone.

## Next

- Tony runs build 115's accept test (the full run) twice without closing the page, and pastes both reports.
- The slack stick's drawing (Tony's call 1A at build 114): the stick at its own length from its glued end, aimed at the joint it left, and nothing across the gap.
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
