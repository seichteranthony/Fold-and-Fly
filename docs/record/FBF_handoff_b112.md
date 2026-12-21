# FOLD → BUILD → FLY: handoff at build 112 — the paper covers the outside and never tears

`fold-build-fly_b112.html` is build 111 with Tony's two answers at build 111: the paper covers the outside of each face, so an edge peels only when its paper leaves the stick's face outward, and the paper never tears, so the glue is the plane's weak link. The scene stays build 104's: the big daddy's frame (call A) at home in front of a tree with a low Y-fork, thrown in turn at barely (2 m/s), solid (5 m/s) and fast (10 m/s) speed, with build 107's breaks, build 108's fix, build 109's contact check and build 111's peel. Build 94 stays the playable game. `fbf_sources_b112.zip` holds the new code, `docs/` (the spec, Tony's two documents, this handoff, the older ones in `docs/record/`) and `port/b94/` (build 94's code to port from).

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
- `docs/record/FBF_handoff_b99.md` describes the step (spec 5.7) and its GPU form, `FBF_handoff_b100.md` the one compute pass a frame, `FBF_handoff_b101.md` the cycle's workgroups, `FBF_handoff_b102.md` the sweep's lanes, `FBF_handoff_b103.md` the glue's loss, `FBF_handoff_b104.md` the contacts, the world and the three throws, `FBF_handoff_b105.md` the step's speed with contacts (the kernel pairs and the cycle's batch), `FBF_handoff_b106.md` the resting plane's fix (the fit from the joints' moves), `FBF_handoff_b107.md` the breaks as build 107 shipped them, `FBF_handoff_b108.md` the breaks with build 108's fix and the proofs' numbers, `FBF_handoff_b109.md` the contact check bounded by the GPU's own corrections (call 2A) and why the phone's slot 3 parted, `FBF_handoff_b110.md` the paper's tear and the phone's runs at build 109, and `FBF_handoff_b111.md` the paper's peel (its energy, the pull across an edge, the angle, the ties' shares, the squares' table) and the CPU step's throws with it.

## The phone at build 111

- Run 1 passed every check, at 60 fps with game time at 99.9% and 12.24 ms of GPU time a frame. Run 2 failed only the pace (30 fps, game time at 80.1%), as the second runs of builds 105, 108, 109 and 110 did.
- The contact check stood at 58% of its bound at most (22.57 µm), with 30 breaks and none that differ. The paper check: the GPU peeled at 1.01 of the peel angle and held at 0.99, as the CPU step.
- The throws repeated exactly between the runs: barely 303 slots (63 substeps), 20 glued ends broken and 2 sticks snapped, solid 340 (78), 29 and 4, fast 342 (166), 182 and 6. No edge peeled and no tie tore. The CPU step's throws differ a little (barely 310, 22 and 2, solid 337, 31 and 3, fast 377, 171 and 5), as a hit spreads f32's rounding. At build 109 the barely and solid throws' breaks matched the CPU step's.

## Build 112: the paper's outside and no tear (Tony at build 111)

- **The paper never tears.** Build 110's tear goes: `PHYS.build.paperStrength` leaves the tables, `marks` no longer tests a tie, and a tie holds any pull. The tie's share of its square (build 111) stays.
- **The breaks' buffer** (mrk) holds each stick's breaks, then each paper square's peeled edges (bit e: edge e). A tie has no marks. `E.m` (the marks) is nS + nQ. The summary's word 16 counts the peeled edges and word 17 the squares with one (words 18 and 19 are free). The keeper keeps them at the stop (K[7], K[8]: 9 numbers), and the status line says "N glued ends broken, M sticks snapped, P paper edges peeled on Q squares". The snapshot's version is 6. The world's uniform is 320 bytes again: the peel energy takes the paper's strength's place (`Wd.b.w`).
- **The outside.** `proc/frame.js`'s `outsides` gives each square its outside at rest (`St.side`): the side where a line from the square's middle, square to it, meets no other paper. A square open on both sides (a wing) or closed on both (a face inside the airframe) takes the side of the squares beside it in its surface (an edge's stick shared within 30 degrees), in rings from the squares the lines decide. The rest face up when flat and away from the balance point when upright. On the big daddy: 459 squares by the line, 272 by their surface, 20 the rest (the 18 squares of the floor inside the box face up, and the two squares in the middle plane face -x). Every flat square of the wing faces up, and the squares off the middle plane face +x and -x in pairs (165 and 165). It takes about 47 ms in node, so the frame takes 73 ms to make.
- **The peel off the outside.** Each edge keeps its face's side as the sign of (e0 x u0) . outside (`St.su`: 4 numbers an edge, the paper's way at rest and this sign, and the w of each edge's vec4 in `sqr`). At a slot's end the face's outside is that sign times r x u (the stick's way and the glued face's way from the edge). The edge peels only when the paper's way leaves the face outward (v . outside > 0) and P (1 - cos a) reaches the peel energy. A paper that turns the other way wraps around the stick's edge, and its glue holds it.
- **The CPU step** does the same (`peelOf`: out[12 + e] is v . outside), and its throws are build 111's: the traces of the two builds match bit for bit for 40 slots of the barely throw, since no edge peeled and no tie tore.
- **The accept test's paper check** turns the stick both ways: the turn that lifts the paper off the face peels at 1.01 of the peel angle and holds at 0.99, and the turn that wraps it holds at 1.01. Each case compares every square's marks and every tie's share with the CPU step's.

## The pull in the sticks, for the pieces (the CPU step, build 112, from home)

The largest pull in each stick over each throw, while every glued end still holds any pull:

| Sticks that pull past | Barely | Solid | Fast |
|---|---|---|---|
| 3.97 N (build 94's butt joint on end grain: 0.3 x 3 MPa x a^2) | 215 | 477 | 898 |
| 8 N | 61 | 221 | 567 |
| 13.2 N (the glue's 3 MPa over the stick's end) | 20 | 98 | 394 |
| 20 N | 9 | 51 | 235 |
| 30 N | 1 | 16 | 137 |
| 40 N | 0 | 0 | 83 |
| 57 N (the glue's grip on the four sides, one stick width deep, plus the end) | 0 | 0 | 42 |
| The largest pull | 35.7 N, a boom | 38.3 N, the wing | 118.6 N, a spar |

- Most of these pulls peak 4 to 7 slots after the first contact. Once ends let go, the load moves, so these counts only show where each number would start.
- The Wood Handbook (FPL-GTR-282, chapter 10): butt joints on end grain reach only about 25% of the wood's strength along the grain, even with special techniques. Build 94's 0.3 of the glue's strength is that kind of joint.
- Build 94's glue breaks in bending at its whole 3 MPa (the break bend, 0.0429 rad) but in pull at 0.3 of it. Its two limits do not agree, which is a point for the pieces.

## Tests at build 112

- The parse check: 29 of 29 scripts parse, 0 comments that may hide code.
- The unit tests (node): 23 of 23 pass. Build 110's tear test is gone. The paper's test now turns the stick both ways: off the face it holds at 0.99 of the peel angle (0.395 J/m^2 short) and peels at 1.01 (0.399 past), and around the edge at 1.01 it holds with no peel at all. The outsides: 459 squares by the line, 272 by their surface, 20 the rest, all 208 flat squares of the wing up, and 165 squares facing +x and 165 facing -x off the middle plane.
- The CPU step's three throws are build 111's: barely 310 slots, 22 glued ends broken and 2 sticks snapped, solid 337, 31 and 3, fast 377, 171 and 5, and no edge peeled. The largest peel off a face's outside: barely 2.65 J/m^2, solid 0.20, fast 4.20 (the peel energy is 20).
- The accept test, quick run (no throws), in headless Chrome on a software GPU (SwiftShader), 1868 s: every check but the pace passes. The contacts: the places within the gap of the GPU's own corrections in 8 of 8 slots (at most 22.95 µm, 56% of the bound), 30 breaks and none that differ. The paper: off the face the GPU holds at 0.99 and peels at 1.01, and around the edge it holds at 1.01, with every square's marks and every tie's share as the CPU step's. The replay, the device loss and the storage pass.
- Not yet on the phone.

## Next

- Tony answers the questions in the report.
- Tony runs build 112's accept test (the full run) twice without closing the page, and pastes both reports.
- The pieces (Tony's call 2A at build 111): a glued end that is pulled apart leaves its joint, a part cut loose flies as its own piece, and a square loose on every edge flies away. Single sticks and squares become debris (spec 5.2). The glue is the plane's weak link.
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
