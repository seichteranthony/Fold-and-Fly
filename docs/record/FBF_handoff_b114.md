# FOLD → BUILD → FLY: handoff at build 114 — the rigid stop holds the friction, so a thrown plane stops

`fold-build-fly_b114.html` is build 113 with one fix: the start's rigid stop now holds each contact's friction, so a thrown plane stops on the ground. The scene stays build 104's: the big daddy's frame (call A) at home in front of a tree with a low Y-fork, thrown in turn at barely (2 m/s), solid (5 m/s) and fast (10 m/s) speed, with build 107's breaks, build 108's fix, build 109's contact check, build 111's peel, build 112's paper (on the outside, never torn) and build 113's glue (its grip in pull, and push-only cracked ends). Build 94 stays the playable game. `fbf_sources_b114.zip` holds the new code, `docs/` (the spec, Tony's two documents, this handoff, the older ones in `docs/record/`) and `port/b94/` (build 94's code to port from).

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
- `docs/record/FBF_handoff_b99.md` describes the step (spec 5.7) and its GPU form, `FBF_handoff_b100.md` the one compute pass a frame, `FBF_handoff_b101.md` the cycle's workgroups, `FBF_handoff_b102.md` the sweep's lanes, `FBF_handoff_b103.md` the glue's loss, `FBF_handoff_b104.md` the contacts, the world and the three throws, `FBF_handoff_b105.md` the step's speed with contacts (the kernel pairs and the cycle's batch), `FBF_handoff_b106.md` the resting plane's fix (the fit from the joints' moves), `FBF_handoff_b107.md` the breaks as build 107 shipped them, `FBF_handoff_b108.md` the breaks with build 108's fix and the proofs' numbers, `FBF_handoff_b109.md` the contact check bounded by the GPU's own corrections (call 2A) and why the phone's slot 3 parted, `FBF_handoff_b110.md` the paper's tear and the phone's runs at build 109, `FBF_handoff_b111.md` the paper's peel (its energy, the pull across an edge, the angle, the ties' shares, the squares' table) and the CPU step's throws with it, `FBF_handoff_b112.md` the paper's outside (how each square finds it), the end of the tear and the pull in the sticks before the glue's grip, and `FBF_handoff_b113.md` the glue's grip and the push-only cracked ends.

## The phone at build 113

- In both runs the barely throw did not stop in 60 s (2492 slots): the plane slid on the ground. The harness then ran out of step. Its throw 2 reported the barely throw's late stop (at slot 3921: 24 glued ends, 2 snapped), and its throw 3 was in fact the solid throw (393 slots, 24 glued ends, 2 snapped, 0 broken ends at the wing roots). Every other check passed.

## Build 114: the friction in the rigid stop

- **Why the plane slid.** In the CPU step the barely-thrown plane lands at about slot 250 and slides at 0.59 m/s. I traced the slide in a run with every slot by implicit Euler, which slides the same way, so BDF2 is not the cause. At slot 301, 21 ground contacts push, and their friction comes to 1.45 N. Yet the plane's momentum changed by only 0.001 N worth in that slot. The friction is in the step's objective, but the solve never reached its least value.
- **Which part failed.** Only two parts of the solve move the whole plane: the rigid stop at the start and the coarse correction. The rigid stop held the pushes but not the friction. The coarse correction's levels hold the frame's stiffness at rest. Build 113's push-only cracked ends let the frame fold at its cracked joints, so some cells sat up to 41 mm (rms) away from their rest shape (build 111 at its landing: 8 mm at most). There the levels' stiff directions point the wrong way. At slot 304 the coarse move would raise the intact sticks' energy by 1.3 mJ for a gain of 0.19 mJ, and 12 sticks hold 79% of that rise. So the line search cut each move to 1/16 or to nothing. The sweeps cannot move the whole plane, because each joint is held by its stiff sticks. In build 111 the coarse correction still worked at the landing (full steps), so that plane stopped.
- **The fix.** The rigid stop now takes the least objective over rigid moves with each contact's friction in it, by the same contact term as the objective (tterm). Along a slide the friction is a steady force with no stiffness of its own, so Newton's own matrix steps past the stop and back. So the rigid stop's matrix takes the friction's secant stiffness, mu lambda f0'(|u|) / |u| in every sideways direction (each contact's `Hs`), and each step goes downhill. It runs 8 Newton steps (the CPU step no longer stops early when the pushes stay the same, so it matches the GPU's 8). No new number.
- **The GPU.** `tterm` returns `Hs` too. `rowPt` gives each contact row's lever, its height at the slot's start, its normal and stiffness, and its carried move. `rstop` sums each row's tterm at the carried move plus the shift and the turn.
- **The lab.** `tools/frame_lab.py`'s `rigid_stop` takes the same friction (`touch_terms(..., secant=True)`), and `test/ref/lab_touch5.json` is new. Its slot 3 now takes coarse steps of 1/8 and 0 (build 113's reference: 1/16 and 1/8). The hit and spin references are the same as before, byte for byte.
- **The harness.** After a throw that does not stop, the accept test sets the keeper's phase to stopped, so its touch brings the plane home and the next throw starts there.

## The proofs in the CPU step (build 114, from home)

| Throw | Build 113 | Build 114 |
|---|---|---|
| Barely, 2 m/s | 411 slots, 24 glued ends (0 in pull), 2 snapped, thick arm 0%, thin arm 25%, 6 broken ends at the wing roots | 134 slots, 0 glued ends, 2 snapped (the leading edge at each arm), 0% and 0%, 0 at the roots |
| Solid, 5 m/s | 404 slots, 37 glued ends (1 in pull), 3 snapped, 25% and 25%, 0 at the roots | 153 slots, 20 glued ends (0 in pull), 2 snapped, 25% and 25%, 0 at the roots |
| Fast, 10 m/s | 384 slots, 238 glued ends (36 in pull), 4 snapped, 25% and 25%, 28 at the roots | 152 slots, 210 glued ends (36 in pull), 4 snapped, 25% and 25%, 24 at the roots, 6 paper edges peeled on 4 squares |

- All three stop in about 0.9 s of game time.
- The barely throw's 24 glued ends came from the slide, not the hit. Both builds run the same slots to slot 24 (2 sticks snap at the leading edges). At slot 26 build 113 broke 10 glued ends: the plane slid down the arms' faces with almost no friction and turned. Its other 14 broke in the tumble and the slide on the ground. With the friction the plane stops on the arms' faces, drops off them at slot 30, lands at slot 50 and stops.
- **After the stop.** The barely-thrown plane rests on the ground and leans on the tree, its middle 256 mm above the ground. Its weight holds two lower spars in a push of 5.1 N and 1.4 N. Each spar is two sticks glued at a middle joint (864 and 865), and only the glue's bend holds that joint in line. So each spar buckles slowly at its middle joint, the glue there breaks (slots 183 to 232), and the joint falls to the ground. A solve with 40 rounds holds the same push (5.2 to 5.4 N), so it is a real load, not an unsettled solve. The keeper takes the counts at the stop, so the counts above hold none of these breaks.

## The levels after a crash (a finding, not yet fixed)

- The coarse correction still fails on a folded frame, so a crumpled frame's slow bends settle only through the sweeps.
- A slot with a contact runs by implicit Euler, but the levels hold BDF2's inertia (2/3 h). So in a slot of h the levels' inertia is 2.25 times too stiff (the coarse move falls short), and in a substep of h / 5 it is 11 times too soft (the move overshoots and the line search cuts it). The lab's own touch reference shows it: at the first contact slots the coarse correction takes 1/4 or 1/8 of its move. One length serves every shape the move holds, so the stiff bends get the same cut as the overshooting whole-plane moves, and the far frame's response at each hit stays unsettled. The proofs' numbers carry that error.
- Fresh levels for a folded frame belong with the pieces: a piece cut loose needs its own levels anyway.

## Tests at build 114

- The parse check: 29 of 29 scripts parse, 0 comments that may hide code.
- The unit tests (node): 24 of 24 pass, the CPU step against the lab's new touch reference among them (the same slots, contacts, starts and coarse steps, 7 joints within 1e-9 m).
- The CPU step's three throws: the table above.
- The accept test, quick run (no throws), in headless Chrome on a software GPU (SwiftShader), 1503 s: every check but the pace passes. The contacts: the places within the gap of the GPU's own corrections in 8 of 8 slots (at most 30.97 µm, 56% of the bound), the same paths, 20 breaks and none that differ, so the GPU's rigid stop follows the CPU step's. The paper check, the ring and the spin, the rest, the replay, the device loss and the storage pass.
- The three throws on the software GPU, in the game's own loop: barely 137 slots (32 substeps), 1 glued end, 2 snapped, 0% and 0%, 0 at the roots | solid 163 slots (67 substeps), 21 glued ends, 2 snapped, 25% and 25%, 0 at the roots | fast 227 slots (120 substeps), 208 glued ends (25 in pull), 4 snapped, 2 paper edges peeled on 2 squares, thick arm 75%, thin arm 25%, 19 at the roots. All three stop. The fast throw parts from the CPU step's (a hit that hard magnifies f32 rounding).
- Not yet on the phone.

## Next

- Tony runs build 114's accept test (the full run) twice without closing the page, and pastes both reports.
- Tony's calls on the slack stick and on the levels (the questions in the report).
- Then the pieces: a part cut loose flies as its own piece, and a single stick or a square loose on every edge becomes debris (spec 5.2). Squares flex and fly away (Tony at build 111).
- A stick that buckles comes as a question after the pieces.
- The paper's contact with the tree (spec 5.5) comes as its own build.
- The speed work after the pieces (Tony's call B at build 110), with his idea of sleeping uniform cells.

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
