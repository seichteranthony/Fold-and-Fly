# FOLD → BUILD → FLY: handoff at build 110 — the paper tears past its strength

`fold-build-fly_b110.html` is build 109 with the paper's tear (Tony's call 1A at build 108): a paper tie tears when its pull per width passes the paper's tensile strength, and a torn tie holds nothing. The scene stays build 104's: the big daddy's frame (call A) at home in front of a tree with a low Y-fork, thrown in turn at barely (2 m/s), solid (5 m/s) and fast (10 m/s) speed, with build 107's breaks, build 108's fix and build 109's contact check. Build 94 stays the playable game. `fbf_sources_b110.zip` holds the new code, `docs/` (the spec, Tony's two documents, this handoff, the older ones in `docs/record/`) and `port/b94/` (build 94's code to port from).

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
- `docs/record/FBF_handoff_b99.md` describes the step (spec 5.7) and its GPU form, `FBF_handoff_b100.md` the one compute pass a frame, `FBF_handoff_b101.md` the cycle's workgroups, `FBF_handoff_b102.md` the sweep's lanes, `FBF_handoff_b103.md` the glue's loss, `FBF_handoff_b104.md` the contacts, the world and the three throws, `FBF_handoff_b105.md` the step's speed with contacts (the kernel pairs and the cycle's batch), `FBF_handoff_b106.md` the resting plane's fix (the fit from the joints' moves), `FBF_handoff_b107.md` the breaks as build 107 shipped them, and `FBF_handoff_b108.md` the breaks with build 108's fix and the proofs' numbers (the plane stops on the arms, the pull in the sticks against a glued end's 3.97 N, the paper's pull), and `FBF_handoff_b109.md` the contact check bounded by the GPU's own corrections (call 2A) and why the phone's slot 3 parted.

## The phone at build 109

- Both runs passed every check but the pace. The contact check passed: the places within the gap of the GPU's own corrections in 8 of 8 slots, at most 27.17 µm and 96% of a bound. In slot 3 the GPU took its own path (steps 1/4 and 1/16, the CPU step 1/8 and 1/16), its G along its corrections stood, and its places sat 15.30 µm from the CPU step on that path, against 85.35 µm. So the phone confirmed build 109's reading of build 108's 1.79 mm.
- The throws matched between the runs: barely stopped after 299 slots (47 substeps), solid after 365 (88), fast after 454 (208). Barely broke 15 glued ends and snapped 2 sticks, solid 30 and 3, as the CPU step. Fast 183 and 4 (the CPU step 182 and 5).
- The pace fell to 30 fps in both runs: 2 steps a frame at 22 to 23 ms of GPU time a frame, game time at 82 to 84%. A free step took 8.6 to 10.7 ms in one pass. Two steps do not fit in a 16.7 ms frame, and the clock settles at 2 steps a frame at 30 fps.

## Points from build 109's check

- **The sweeps' share of the bound comes from the GPU itself.** Tony's call 2A bounds the places by the coarse corrections' gaps. The slots with no coarse step still part by 1 to 2 µm, from the sweeps, so the bound also counts (rounds + 1) times the gap after the first sweep. That share is the GPU's own gap, so a fault in the sweep with contacts would raise its own bound. Two tries at a bound from elsewhere failed: rounding the contacts' planes to f32 moves the CPU step by at most 0.045 µm (the GPU's first sweep parts by 0.26 to 2.3 µm), and f32's bound on each joint's 6 by 6 solve runs to 0.4 m, because a joint with broken glue has a free turn. The free sweep has its own check (the kick, 0.193 µm after 3 steps).
- **The tightest slot** is slot 7: 1.07 µm against 1.12 µm (96%). The three sweeps each added about 0.35 µm there.

## Build 110: the paper's tear (Tony's call 1A at build 108)

- **The strength.** `PHYS.build.paperStrength`, 700 N/m, the tables' one new physical number. The source: "Machine Made Oriental Papers in Western Paper Conservation" (AIC Book and Paper Group Annual, vol. 7), TAPPI T-494 tensile tests on 15 mm strips, in kN/m. The four thin kozo papers about 0.05 mm thick (K-30, RK-17, K-31, RK-5, near the tables' 22.5 g/m2) hold 0.87 to 1.35 kN/m along the grain and 0.23 to 0.89 across it. A diagonal tie pulls at 45 degrees to the grain, about the geometric mean of the two: 0.47, 0.97, 0.88 and 0.46 kN/m, about 0.7 in the middle.
- **The test.** A tie stands for its square's tension field, so its pull per width is 2 F / d on the square's diagonal d. It tears when that passes the strength. On a 48 mm square (d = 68.4 mm) it tears at 23.9 N, a stretch of 1.20 mm (1.75%).
- **A torn tie holds nothing**, as a snapped stick: bit 2 of its breaks. The breaks' buffer (mrk) now holds every link (sticks, then ties). The kernel `marks` runs over every link: a tie's test, then a stick's. `glue0` runs over every link: a tie has no glue, so it copies only its tear into the step's glue, where `linkE`, `addLink` and `noise` leave a torn tie out. `pre` clears every link at home.
- **The CPU step** does the same: `O.brk` for every link, `brkOf` with a tie's test (its pull per width less the strength, in N/m), `breaks` over every link, `energy.link` with a torn tie's energy 0, and `tie` (the f64 band) without the snapped sticks and the torn ties, as the GPU's `noise`.
- **The summary** grows to 20 words (5 vec4s): word 16 counts the torn ties. `sum1` and `sum2` sum them in a fourth vec4. The keeper keeps them at the stop (K[7]), and the status line says "N glued ends broken, M sticks snapped, T paper ties torn". A frame's answer keeps the GPU timestamps after its kmax summaries (TIME.kmax x LAYOUT.sum x 4 = 320 bytes), not at 256. The snapshot's version is 4.
- **The accept test** reads the breaks of every link, and its contact check tests a tie that differs within its pull's gap (2 k times the gaps at its corners, over d).
- **The ground profile** now runs each of its timings from its start state (the plane at rest 0.5 mm above the ground). Its families' runs left the state where their parts put it, and with the paper's tear the last slot found 10 contacts on SwiftShader, not 16. From the start state it finds 16 again, so its time compares with earlier builds'.
- **A tie pulls and pushes** along its diagonal, as build 94's two crossing ties of G t (spec 5.2). `proc/energy.js` said "a paper tie only pulls", which the code never did. The comment now says what the code does.

## The proofs in the CPU step (build 110, from home)

- No tie tears at any throw: the paper's largest pull per width is 230 N/m at the barely throw, 329 at the solid one and 661 at the fast one (build 108's measure), all below 700. So the three throws break as at build 108: barely 15 glued ends and 2 snapped sticks, solid 30 and 3, fast 182 and 5, the crumple along the chord the thick arm's leading edge only and 25% at the thin arm (25% and 25% at fast).
- The pieces will move load from the sticks into the paper: a glued end on end grain fails at 3.97 N of pull (build 94's numbers), and the paper then holds the parts together until it tears.

## Build 109: the contact check (Tony's call 2A at build 108)

- **Each slot from the CPU step's state** (8 slots of a 5 m/s hit from 5 mm short of the arms), the GPU runs 5 times: to the start (`startW`), to round 1's correction (`prolong0`), to round 1's step (`lineW`), to round 2's correction, and the whole slot. The CPU step runs once with `keep` (its places after the start and each sweep and step, each round's correction, and the objective at every length along it).
- **The bound.** The places must agree within (rounds + 1) times the gap after the start and the first sweep (one for each sweep), plus each round's step times the gap in its correction. On SwiftShader the places sit at 60% of it at most.
- **The path.** The GPU keeps both rounds' steps: `pick` now writes the round before's step into `ctl[3].z`, so after a slot `ctl[3]` holds (the start's point, the second step, the first step). Each of the GPU's choices must follow its own rule from its own objective (`ctl[4..7]`), and stand by the CPU step's exact objective along the GPU's own correction (`F.cpuStep.lineAt`): the step it took may raise the objective by no more than its tie band plus f32's (the CPU step's tie with f32's ulp, 2^29 times f64's), and each longer step it passed over must not lower it by more. A start other than the CPU step's stands by the CPU step's objective on its own start line, with the same bands.
- **Another path.** When the GPU's path is not the CPU step's but stands, the CPU step runs the slot again on the GPU's path (`inp.path`), and the places and the breaks compare with that run.
- **The breaks.** A break that differs must sit within the gaps of its test's edge (`F.cpuStep.brkOf`, the CPU step's tests as numbers): a glued end's bend within the gaps of its joints' places over L plus its joint's turn gap, a snap's moment within the contact's stiffness times the point's place gap, times t (1 - t) L.
- **The slots and the contacts** must be the same, as before.
- **The report** says, for each slot, the GPU's path, how far its objective along its corrections sits from the exact (in f32 bands: up to 190 at large values on SwiftShader, which decide nothing), the CPU step's path or "the same path", the gaps at each stage, the places against the bound, and the breaks that differ.
- **The GPU's tie band.** The GPU counts a contact's rounding with an ulp of its point's move, the CPU step with an ulp of its place. So the GPU's band is about 12 times smaller in slot 3 (2.5e-6 J against 3.1e-5 J). The check uses both. A point to discuss at the speed work.
- **The throws** now count the slots from the keeper's own steps, from the throw's (K[3]) to the stop's (K[4]). The summaries' gate fixes both, so two runs should match. Before, the test counted until its loop saw the stop.
- **The CPU step** keeps one break test, `brkOf` (a stick's tests as numbers), and `breaks` uses it.

## Build 107: the breaks (spec 5.2)

- **A glued end breaks** when it bends past its break bend, 2 sigma t / (E a) = 0.0429 rad, times its own share. Each end's share scatters its strength by up to 25% either way (a play-feel number, `PHYS.build.glue.scatter`), from a hash of the stick and its end (`FBF.frame.share`, and `glueShare` in the WGSL: the same hash). So the most loaded end usually breaks first, but not always.
- **A broken end bends freely.** The stick still holds its two joints apart, in pull and in push, but the glue no longer holds the angle at that end, and the stick's twist goes too. So a frame with broken ends folds at them like hinges. A broken end does not leave its joint yet: a pull that frees the end, and the pieces it cuts loose, come with the pieces.
- **A stick snaps** when a contact between its joints bends it past the wood's strength: the contact's push at the slot's end times t (1 - t) L (a stick held at its two joints), against rupture a^3 / 6 = 0.085 N m (build 94's 55 MPa). A snapped stick holds nothing, and each half stays on its joint and turns with it. Only a contact between the joints bends a stick that much: the glue at its ends breaks long before (0.0046 N m).
- **When.** The breaks come at the end of each slot. The next slot runs without them, so the load moves to the links nearby, and a crack spreads with no script.
- **On the GPU.** The kernel `marks` makes the breaks at each slot's end into the breaks' buffer (mrk: bit 0 end i, bit 1 end j, bit 2 snapped). At the next slot's start, `glue0` copies each stick's breaks into the step's glue (the w of its third vec4), so the link terms of every kernel (`linkE`, `addLink`, `noise`) leave out a broken end's glue, the twist, and all of a snapped stick. The rest levels keep the whole frame's stiffness, and the line search keeps a coarse step from raising G.
- **The CPU step** (`test/cpu_step.js`, `proc/energy.js`) does the same: `O.brk`, the link terms with the breaks, and `breaks(O)` at each slot's end. `O.brk = null` turns the breaks off for the unit test against the lab, which has no breaks.
- **The summary** counts the broken ends, plus 4096 for each snapped stick (`F.keeper.breaks` reads it). The status line says the broken ends and the snapped sticks.
- **The drawing.** Each stick is two half lines, from each joint to the middle: a snapped stick's halves follow their joints' turns. A stick with any break is red.
- **The throw from the exact home** (Tony's call 2A at build 106). The kernel `pre` puts every joint at its rest place, still and unturned, with no breaks, then sets the throw's velocity. So a throw no longer starts from wherever the plane rests.

## Build 108: a snapped stick lets the tree through

- **The flaw.** Build 107's contacts did not read the breaks. So a snapped stick still met the tree as a whole straight stick between its two joints, and the arm kept its push on those joints. The arm could not pass the gap.
- **The fix.** The kernel `touchS` reads the breaks' buffer (mrk, one more binding), and a snapped stick makes no contact. The CPU step's `touch` does the same.
- **The halves.** Each half of a snapped stick has no contact either. A half folds away at its glue's break moment over L / 2, about 0.2 N, against about 7 N for the snap. A half's own contact needs a push on its joint's turn, which the contacts do not have.

## Tests at build 110

- The parse check: 29 of 29 scripts parse, 0 comments that may hide code.
- The unit tests (node): 23 of 23 pass. The new one: a tie at 0.99 of its tear stretch (1.197 mm on its 68.4 mm diagonal, 1.75%) sits 7.00 N/m below the strength, at 1.01 7.00 N/m past it, and a torn tie's energy is 0.
- The CPU step's three throws break as at build 108, and no tie tears: barely 15 glued ends and 2 snapped sticks, solid 30 and 3, fast 182 and 5.
- The accept test, quick run (no throws), in headless Chrome on a software GPU (SwiftShader), 1808 s: every check but the pace passes. The contacts: the places within the gap of the GPU's own corrections in 8 of 8 slots (at most 28.04 µm, 60% of the bound), the same paths, no break that differs. The rest as at build 109.
- The ground profile alone, after its fix: a slot with 16 contacts.
- One barely throw on SwiftShader with the game's own loop (530 s): stopped after 349 slots (66 substeps), 18 glued ends broken, 3 sticks snapped, 0 paper ties torn, the thick arm's leading edge only and 25% at the thin arm. The same as build 109's on SwiftShader, so no tie tore and the throw repeats.
- Not yet on the phone.

## Next

- Tony runs build 110's accept test (the full run) twice without closing the page, and pastes both reports.
- Tony's call: the speed work before the pieces, or after them.
- The pieces: a glued end that is pulled apart leaves its joint, and a part cut loose flies as its own piece. Watch the barely throw: build 94's pull strength (3.97 N) is below the pull in 183 sticks at its hit.
- A stick that buckles comes as a question after the pieces.
- The paper's contact with the tree (spec 5.5: a branch can tear through paper) comes as its own build.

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
