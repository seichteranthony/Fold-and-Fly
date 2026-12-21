# FOLD → BUILD → FLY: handoff at build 113 — the glue grips in pull, and a cracked end only pushes

`fold-build-fly_b113.html` is build 112 with Tony's two calls at build 112: the glue wraps each stick's end one stick width deep, so a stick's pull lets go of its weaker glued end at about 57 N (1B), and a cracked end holds push only (2A). The scene stays build 104's: the big daddy's frame (call A) at home in front of a tree with a low Y-fork, thrown in turn at barely (2 m/s), solid (5 m/s) and fast (10 m/s) speed, with build 107's breaks, build 108's fix, build 109's contact check, build 111's peel and build 112's paper (on the outside, never torn). Build 94 stays the playable game. `fbf_sources_b113.zip` holds the new code, `docs/` (the spec, Tony's two documents, this handoff, the older ones in `docs/record/`) and `port/b94/` (build 94's code to port from).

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
- `docs/record/FBF_handoff_b99.md` describes the step (spec 5.7) and its GPU form, `FBF_handoff_b100.md` the one compute pass a frame, `FBF_handoff_b101.md` the cycle's workgroups, `FBF_handoff_b102.md` the sweep's lanes, `FBF_handoff_b103.md` the glue's loss, `FBF_handoff_b104.md` the contacts, the world and the three throws, `FBF_handoff_b105.md` the step's speed with contacts (the kernel pairs and the cycle's batch), `FBF_handoff_b106.md` the resting plane's fix (the fit from the joints' moves), `FBF_handoff_b107.md` the breaks as build 107 shipped them, `FBF_handoff_b108.md` the breaks with build 108's fix and the proofs' numbers, `FBF_handoff_b109.md` the contact check bounded by the GPU's own corrections (call 2A) and why the phone's slot 3 parted, `FBF_handoff_b110.md` the paper's tear and the phone's runs at build 109, `FBF_handoff_b111.md` the paper's peel (its energy, the pull across an edge, the angle, the ties' shares, the squares' table) and the CPU step's throws with it, and `FBF_handoff_b112.md` the paper's outside (how each square finds it), the end of the tear and the pull in the sticks before the glue's grip.

## The phone at build 112

- Both runs failed only the pace: 30 fps, with game time at 81.9% and 83.7% (GPU 20.3 and 23.4 ms a frame). This time run 1 settled at 30 fps too. A free step takes 8.9 to 11.1 ms, so two steps do not fit in a 16.7 ms frame once the clock falls behind. The speed work comes after the pieces (Tony's call B at build 110).
- Every other check passed: the contact check at 58% of its bound at most, the paper check (the GPU peels off the face at 1.01 of the peel angle, holds at 0.99 and holds around the edge), the replay, the device loss and the storage. The throws repeated build 111's exactly, since no edge peeled and no tie tore.

## Build 113: the glue's grip and push-only cracked ends (Tony's calls 1B and 2A at build 112)

- **The grip.** The glue wraps each end one stick width deep, so in pull it holds the four sides and the end grain: the glue's strength times a^2 (4 + the end grain's share), 3 MPa x (2.1 mm)^2 x 4.3 = 56.9 N, times the end's own share of the glue's scatter (42.7 to 71.1 N). No new number: it comes from the glue's strength, its end grain share and the stick's width. The engine packs it in the world's uniform (`Wd.p.x`, 336 bytes again), and the CPU step's `brkOf` makes the same number.
- **The pull test.** At a slot's end `marks` tests each stick with both ends still glued after the bend tests: when its pull, k (l - L), passes its weaker end's grip, that end lets go (B_I or B_J, and B_PI = 8 or B_PJ = 16 in mrk for the counts). One end only: once it lets go, the stick holds no pull.
- **Push only.** A stick with a cracked end, from a bend or a pull, holds nothing when stretched and its whole stiffness when squeezed (`kAx` in linkE, addLink and noise, and the CPU step's link energy and tie band). The coarse levels keep the rest stiffness, and the line search guards the coarse steps.
- **A slack stick.** A freed end does not have its own point yet. So the stick stays between its joints, and when they part it goes slack and the page draws it longer than it is. In the fast throw, 67 cracked sticks hang slack at the stop, 25 by more than 1 mm and 5 by more than 10 mm (the largest 81.6 mm), where the paper (which never tears) holds the parts together.
- **The counts.** The summary's word 18 counts the glued ends that let go in pull, the keeper keeps it at the stop (K[9]: 10 numbers), and the status line says "N glued ends broken (P in pull), M sticks snapped, E paper edges peeled on Q squares". The snapshot's version is 7.
- **The accept test.** In the contact check an end that breaks on one side and not the other passes when its bend or its pull sits within its gaps (the pull's gap: the stick's stiffness times its ends' place gaps).

## The proofs in the CPU step (build 113, from home)

| Throw | Build 112 | Build 113 |
|---|---|---|
| Barely, 2 m/s | 310 slots, 22 glued ends, 2 snapped, thick arm 25%, thin arm 25%, 6 broken ends at the wing roots | 411 slots, 24 glued ends (0 in pull), 2 snapped, thick arm 0%, thin arm 25%, 6 at the roots |
| Solid, 5 m/s | 337 slots, 31 glued ends, 3 snapped, 25% and 25%, 6 at the roots | 404 slots, 37 glued ends (1 in pull), 3 snapped, 25% and 25%, 0 at the roots |
| Fast, 10 m/s | 377 slots, 171 glued ends, 5 snapped, 25% and 25%, 14 at the roots | 384 slots, 238 glued ends (36 in pull), 4 snapped, 25% and 25%, 28 at the roots |

- The first peels in the proofs: the fast throw peels 5 paper edges on 3 squares, near x = -0.31, -0.26 and 0.31 m. Barely and solid peel none (the largest peel 4.28 and 1.12 J/m^2, 21% and 6% of the peel energy).
- The fast throw lets go of 36 glued ends in pull, and its broken ends at the wing roots double (14 to 28). At its stop, 67 cracked sticks hang slack, the largest by 81.6 mm, where the paper holds parts together.
- The barely throw takes 101 more slots to stop: its cracked sticks no longer pull, so the frame rings longer before its speed stays under 0.4 m/s for 0.6 s.

## Tests at build 113

- The parse check: 29 of 29 scripts parse, 0 comments that may hide code.
- The unit tests (node): 24 of 24 pass. The new one: stick 0's weaker end (i) grips 42.888 N (the glue's 56.889 N times its share, 0.754). At 0.99 of that pull the test sits 0.429 N short, and at 1.01 it is 0.429 N past and lets go of end i. With end j cracked, the stick holds nothing stretched 10 µm (its glued end's bend gives only rounding, 3.5e-32 J) and k dl^2 / 2 squeezed 10 µm.
- The CPU step's three throws: the table above.
- The accept test, quick run (no throws), in headless Chrome on a software GPU (SwiftShader), 1373 s: every check but the pace passes. The contacts: the places within the gap of the GPU's own corrections in 8 of 8 slots (at most 22.95 µm, 64% of the bound), the same paths, 27 breaks and none that differ, so the GPU's pull test and push-only sticks follow the CPU step's. The paper check, the replay, the device loss and the storage pass.
- Not yet on the phone.

## Next

- Tony runs build 113's accept test (the full run) twice without closing the page, and pastes both reports.
- A freed end gets its own point: a stick end that leaves its joint moves as a point of its own with the stick's half mass, so a pulled stick swings from its glued end or falls free, and it no longer stretches between its joints.
- Then the pieces: a part cut loose flies as its own piece, and a single stick or a square loose on every edge becomes debris (spec 5.2). Squares flex and fly away (Tony at build 111).
- A stick that buckles comes as a question after the pieces.
- The paper's contact with the tree (spec 5.5) comes as its own build.
- The speed work after the pieces (Tony's call B at build 110), with his idea of sleeping uniform cells.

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
