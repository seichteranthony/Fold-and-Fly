# FOLD → BUILD → FLY: handoff at build 111 — the paper peels off its sticks

`fold-build-fly_b111.html` is build 110 with the paper's peel (Tony at build 110): each edge of a paper square is glued along its stick and peels when the paper pulls it off the stick's face hard enough, a peeled edge leaves the square's other edges glued, and a snapped stick holds none of its paper. The scene stays build 104's: the big daddy's frame (call A) at home in front of a tree with a low Y-fork, thrown in turn at barely (2 m/s), solid (5 m/s) and fast (10 m/s) speed, with build 107's breaks, build 108's fix, build 109's contact check and build 110's tear. Build 94 stays the playable game. `fbf_sources_b111.zip` holds the new code, `docs/` (the spec, Tony's two documents, this handoff, the older ones in `docs/record/`) and `port/b94/` (build 94's code to port from).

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
- `docs/record/FBF_handoff_b99.md` describes the step (spec 5.7) and its GPU form, `FBF_handoff_b100.md` the one compute pass a frame, `FBF_handoff_b101.md` the cycle's workgroups, `FBF_handoff_b102.md` the sweep's lanes, `FBF_handoff_b103.md` the glue's loss, `FBF_handoff_b104.md` the contacts, the world and the three throws, `FBF_handoff_b105.md` the step's speed with contacts (the kernel pairs and the cycle's batch), `FBF_handoff_b106.md` the resting plane's fix (the fit from the joints' moves), `FBF_handoff_b107.md` the breaks as build 107 shipped them, `FBF_handoff_b108.md` the breaks with build 108's fix and the proofs' numbers, `FBF_handoff_b109.md` the contact check bounded by the GPU's own corrections (call 2A) and why the phone's slot 3 parted, and `FBF_handoff_b110.md` the paper's tear and the phone's runs at build 109.

## The phone at build 110

- Run 1 passed every check, at 60 fps. Run 2 failed only the pace: it settled at 30 fps, as builds 105, 108 and 109 did in a second run. A free step takes 8.6 to 10.7 ms, so two steps do not fit in a 16.7 ms frame once the clock falls behind. The speed work comes after the pieces (Tony's call B at build 110).

## Build 111: the paper's peel (Tony at build 110)

- **The peel energy.** `PHYS.build.paperPeel`, 20 J/m^2, the tables' one new physical number. Tony: the paper's outermost layer peels, so the paper splits, not the glue, and the energy is the paper's own z-directional fracture energy. A peel near 90 degrees measures it best (VTT, 2000 International Paper Physics Seminar: the Z-toughness test at 0 degrees and an ordinary peel near 180 degrees gave about twice the nip peel's energy). In the nip-peeling test, kraft handsheets with no starch or filler took 9.4 J/m^2 unbeaten, 18.6 lightly beaten and 27.0 beaten for 15 minutes (Tanaka, Hiltunen, Kettunen and Niskanen, "Fracture properties in filled papers", 12th Fundamental Research Symposium, Oxford, 2001). Kozo tissue is lightly beaten long fiber with no starch or filler, so 20.
- **The test (Kendall's peel).** A pull P per width that leaves the glue at the angle a peels the edge when P (1 - cos a) reaches the peel energy. With all four edges glued, a square stretched 1% pulls 400 N/m across each edge, and its edge then peels past 18.19 degrees. At the paper's strength (700 N/m) an edge peels past 13.7 degrees. A pull flat along the glue (a = 0) never peels it, so the paper tears first, as at build 110.
- **The pull across an edge.** Each tie stands for its square's tension field along its diagonal. Half of each field's strips run from this edge to a neighboring edge. Tie A (from corner 0 to corner 2) has halves on edges 0 and 1 and on edges 2 and 3. Tie B (from corner 1 to corner 3) has halves on edges 0 and 3 and on edges 1 and 2. Each half pulls with its strips' stress, 2 k (l - L) / d (a push counts too), and half of it acts across the edge, while both of its edges hold.
- **The angle.** The paper leaves the edge toward the far edge's middle, square to the stick. The stick's glued face leaves the edge the same way at rest, and it turns with the turns of the joints where the stick's glue holds. With both ends glued it takes the mean of the two. A stick with no glue left at either end turns with the paper, so its edge does not peel. The build format does not say which face of a stick holds the paper, so a turn either way counts (question 1 below).
- **After a peel.** The square's other edges stay glued (Tony: "it maintains the position of the remaining glue"). A strip with an edge that lets go holds nothing, so each tie holds the share of its strips with both edges still glued: 1, 1/2 or 0. A snapped stick holds none of its paper either: its halves fold away at about 0.2 N, against the paper's pull of up to 33 N on a 48 mm edge. A square with two opposite edges loose holds nothing. The paper's mass stays at its corners, and nothing flaps until the air comes in M2.
- **The squares.** `proc/frame.js` makes a table of the paper squares: each square's corners, its edges' sticks (edge e runs from corner e to corner e + 1) and each edge's paper direction at rest (`St.sq`, `St.su`, `St.nQ`: 751 squares on the big daddy). A square's ties are now always a pair, links nS + 2 s and nS + 2 s + 1. A square folded onto itself gets no ties (none on the big daddy: still 1502 ties).
- **On the GPU.** A new table `sqr` (binding 34, 6 vec4s a square). The breaks' buffer (mrk) holds each square's peeled edges after the links (bit e: edge e). `glue0` gives each tie its share for the slot (the x of its second vec4, which a tie did not use), and `kOf` scales a tie's stiffness by it in `linkE`, `addLink` and `noise`. `marks` peels each square at the slot's end from the breaks at the slot's start (glue0's copy), so no square reads a link that `marks` writes, and a tie tears only while it holds a share. `pre` glues every edge again at home. The world's uniform grows to 336 bytes for the peel energy. `marks` and `glue0` now bind 8 storage buffers each, the most a kernel may.
- **The summary.** Word 17 counts the peeled edges, word 18 the squares with one. The keeper keeps them at the stop (K[8], K[9]), and the status line says "N glued ends broken, M sticks snapped, T paper ties torn, P paper edges peeled on Q squares". The snapshot's version is 5 (the keeper's 10 numbers).
- **The CPU step** does the same: `O.brk` holds every link and then every square, `glueRest` gives each tie its share (`F.energy.share`), the tie band counts each tie at its share, `peelOf` makes a square's tests as numbers (each edge's peel less the peel energy, its pull, cos a), and `breaks` runs the squares first, from the breaks at the slot's start.
- **The accept test.** A new check: square 0 stretched 1% in its plane, and its edge 0's stick turned about its length by 0.99 and then 1.01 of its peel angle. The GPU's `glue0` and `marks` must peel at 1.01 and hold at 0.99, with every square's marks and every tie's share as the CPU step's. The contact check compares the squares' marks too, and a peel that differs must sit within its gaps (its pull's from its ties' corners, cos a's from its corners' places and its ends' turns).

## The proofs in the CPU step (build 111, from home)

- **No edge peels at the three throws.** The largest peel at any edge, any slot: barely 2.65 J/m^2 (13% of the peel energy: a pull of 272 N/m at 8.0 degrees), solid 0.93 (5%: 88 N/m at 8.4 degrees), fast 4.20 (21%: 558 N/m at 7.0 degrees). The paper never leaves its stick's face by more than about 8 degrees while it is taut. An edge's stick keeps its glued joints' turns within its break bend (2.5 degrees), and the square's corners are the same joints, so the angle grows only where a square's own glue gives way at a corner and the square swings about a stick that still holds. A square that swings as a whole is not stretched, so it pulls nothing across its edges.
- **A snapped stick lets go of its paper**, and that softens the wing near a snap:

| Throw | Build 110 | Build 111 |
|---|---|---|
| Barely, 2 m/s | 309 slots, 15 glued ends, 2 snapped, thick arm 0%, thin arm 25% | 310 slots, 22 glued ends, 2 snapped, thick arm 25%, thin arm 25% |
| Solid, 5 m/s | 336 slots, 30 glued ends, 3 snapped, 0% and 25% | 337 slots, 31 glued ends, 3 snapped, 25% and 25% |
| Fast, 10 m/s | 483 slots, 182 glued ends, 5 snapped, 25% and 25% | 377 slots, 171 glued ends, 5 snapped, 25% and 25% |

- No tie tears, as at build 110. The two builds part at slot 21 of the barely throw, the slot after its first two snaps: the squares on the snapped sticks hold half their tension field from then on.

## Tests at build 111

- The parse check: 29 of 29 scripts parse, 0 comments that may hide code.
- The unit tests (node): 24 of 24 pass. The new one: square 0 stretched 1% pulls 400.00 N/m across its edges, and its edge peels past 18.19 degrees: at 0.99 of that angle its peel sits 0.395 J/m^2 below the peel energy, at 1.01 0.399 past it. With edge 0 peeled both ties hold 1/2, and with edge 1's stick snapped too, tie A holds 1/2 and tie B 0. Tie A's energy at its share is half its whole energy.
- The accept test, quick run (no throws), in headless Chrome on a software GPU (SwiftShader), 1738 s: every check but the pace passes. The contacts: the places within the gap of the GPU's own corrections in 8 of 8 slots (at most 22.95 µm, 56% of the bound), the same paths, 30 breaks and none that differ, so the GPU gives the squares on the snapped sticks the same shares. The paper: the GPU peels at 1.01 of the peel angle and holds at 0.99, with every square's marks and every tie's share as the CPU step's. The replay, the device loss and the storage as at build 110.
- One barely throw on SwiftShader with the game's own loop (521 s): stopped after 368 slots (58 substeps), 35 glued ends broken, 3 sticks snapped, 0 ties torn, 0 edges peeled, 25% at both arms. On SwiftShader the throw parts from the CPU step's at a third snap, as at build 110 (18 ends and 3 snaps there, against the CPU step's 15 and 2). On the phone at build 109 the barely and solid throws matched the CPU step's.
- Not yet on the phone.

## Next

- Tony answers the questions in the report.
- Tony runs build 111's accept test (the full run) twice without closing the page, and pastes both reports.
- The pieces: a glued end that is pulled apart leaves its joint, and a part cut loose flies as its own piece. A stick pulled off its joints then hangs on its paper, so the peel decides whether the stick stays with the plane. Watch the barely throw: build 94's pull strength (3.97 N) is below the pull in 183 sticks at its hit.
- A stick that buckles comes as a question after the pieces.
- The paper's contact with the tree (spec 5.5: a branch can tear through paper) comes as its own build.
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
