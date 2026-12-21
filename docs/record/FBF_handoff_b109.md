# FOLD → BUILD → FLY: handoff at build 109 — the contact check bounded by the GPU's own corrections

`fold-build-fly_b109.html` is build 108 with a new contact check in the accept test (Tony's call 2A at build 108), the throws' slots counted from the keeper's own steps, and one line on the GPU that keeps each round's coarse step for the check. The game itself does not change. The scene stays build 104's: the big daddy's frame (call A) at home in front of a tree with a low Y-fork, thrown in turn at barely (2 m/s), solid (5 m/s) and fast (10 m/s) speed, with build 107's breaks and build 108's fix. Build 94 stays the playable game. `fbf_sources_b109.zip` holds the new code, `docs/` (the spec, Tony's two documents, this handoff, the older ones in `docs/record/`) and `port/b94/` (build 94's code to port from).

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
- `docs/record/FBF_handoff_b99.md` describes the step (spec 5.7) and its GPU form, `FBF_handoff_b100.md` the one compute pass a frame, `FBF_handoff_b101.md` the cycle's workgroups, `FBF_handoff_b102.md` the sweep's lanes, `FBF_handoff_b103.md` the glue's loss, `FBF_handoff_b104.md` the contacts, the world and the three throws, `FBF_handoff_b105.md` the step's speed with contacts (the kernel pairs and the cycle's batch), `FBF_handoff_b106.md` the resting plane's fix (the fit from the joints' moves), `FBF_handoff_b107.md` the breaks as build 107 shipped them, and `FBF_handoff_b108.md` the breaks with build 108's fix and the proofs' numbers (the plane stops on the arms, the pull in the sticks against a glued end's 3.97 N, the paper's pull).

## The phone at build 108

- The first run passed every check but the contacts, at 60 fps with game time at 99.4% and 11.92 ms of GPU time a frame. A free step 10.81 ms in one pass (8.75 ms with a pass for each dispatch), a slot on the ground 26.5 ms (build 105: 8.15 and 24).
- The throws: barely 15 glued ends broken and 2 sticks snapped, solid 30 and 3, both as the CPU step, with the thick arm's leading edge only and 25% at the thin arm. Fast 183 and 4 (the CPU step 182 and 5), 25% at each arm, 13 broken ends at the wing roots. The two runs broke the same, but stopped 301 and 300 slots after the barely throw, 368 and 369 after the solid one: the test counted the slots until its loop saw the stop.
- The contact check failed: in slot 3 the places parted by 1788.55 µm, with 2 sticks' breaks different. The second run failed the pace too (30 fps, game time 78.2%), as build 105's second run did.

## Why the phone's slot 3 parted

- No tie explains it on the CPU step's own path: in slot 3 the start's next point sits 35 times the GPU's tie band above the least, the passed-over coarse step 100 times, and no sweep's joint step over 0.1 mm sits within 2e5 ulps of its choice.
- The CPU step forced to round 1's step 1/4 (it took 1/8) lands 1789.9 µm from its own slot. The phone's GPU landed 1788.55 µm away, so it likely took 1/4.
- The GPU's coarse correction is not the CPU step's: in the check's slots it differs by up to 1.5 mm (SwiftShader). Along the CPU step's correction the step 1/4 raises the objective by 3.5e-3 J, and along SwiftShader's by 1.4e-4 J. So a correction a little further off (the phone's) can make 1/4 a step that lowers the objective, with no fault in the step itself.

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
- **The paper's ties do not tear yet.** Tony's call 1A at build 108 gives the paper a tensile strength (build 110).
- **On the GPU.** The kernel `marks` makes the breaks at each slot's end into the breaks' buffer (mrk: bit 0 end i, bit 1 end j, bit 2 snapped). At the next slot's start, `glue0` copies each stick's breaks into the step's glue (the w of its third vec4), so the link terms of every kernel (`linkE`, `addLink`, `noise`) leave out a broken end's glue, the twist, and all of a snapped stick. The rest levels keep the whole frame's stiffness, and the line search keeps a coarse step from raising G.
- **The CPU step** (`test/cpu_step.js`, `proc/energy.js`) does the same: `O.brk`, the link terms with the breaks, and `breaks(O)` at each slot's end. `O.brk = null` turns the breaks off for the unit test against the lab, which has no breaks.
- **The summary** counts the broken ends, plus 4096 for each snapped stick (`F.keeper.breaks` reads it). The status line says the broken ends and the snapped sticks.
- **The drawing.** Each stick is two half lines, from each joint to the middle: a snapped stick's halves follow their joints' turns. A stick with any break is red.
- **The throw from the exact home** (Tony's call 2A at build 106). The kernel `pre` puts every joint at its rest place, still and unturned, with no breaks, then sets the throw's velocity. So a throw no longer starts from wherever the plane rests.

## Build 108: a snapped stick lets the tree through

- **The flaw.** Build 107's contacts did not read the breaks. So a snapped stick still met the tree as a whole straight stick between its two joints, and the arm kept its push on those joints. The arm could not pass the gap.
- **The fix.** The kernel `touchS` reads the breaks' buffer (mrk, one more binding), and a snapped stick makes no contact. The CPU step's `touch` does the same.
- **The halves.** Each half of a snapped stick has no contact either. A half folds away at its glue's break moment over L / 2, about 0.2 N, against about 7 N for the snap. A half's own contact needs a push on its joint's turn, which the contacts do not have.

## The proofs in the CPU step (build 108, from home)

| throw | broken glued ends | snapped sticks | broken ends along the chord: thick arm, thin arm | the arm's face into the chord: thick, thin | broken ends at the wing roots | stopped after |
|---|---|---|---|---|---|---|
| barely, 2 m/s | 15 | 2 | the leading edge only, 25% | 1%, 2% | 6 | 2.10 s |
| solid, 5 m/s | 30 | 3 | the leading edge only, 25% | 1%, 4% | 6 | 2.18 s |
| fast, 10 m/s | 182 | 5 | 25%, 25% | 18%, 29% | 7 | 2.42 s |

- At each throw each arm snaps the wing's leading-edge stick that it meets. At the solid throw a stick at the front of the fuselage box snaps too, and at the fast throw one of the box, one of the nose cone and one of a nacelle.
- **The plane stops on the arms.** At the solid throw the plane's middle goes from 5.0 m/s to 0.4 m/s in 0.02 s, comes back at 0.2 m/s, then drops and slides off the fork. At the barely throw it goes from 2.0 m/s to 0.2 m/s. The arm's face goes only 2 to 8 mm into the wing (the chord is 192 mm).
- **Why the wing holds.** Behind the leading edge the frame carries the stop as a whole. Its glued ends still hold any pull (the pull-out comes with the pieces). Its sticks hold any push: no stick has a way to fail in push. The largest push in a stick reaches 48 N at the barely throw and 56 N at the solid throw (to 0.4 s, with the landing).
- **The pull in the sticks.** A glued end on end grain pulls apart at 0.3 x 3 MPa x a^2 = 3.97 N (build 94's `endGrain` and the glue's strength, as build 94's cuts use them). In the barely throw's hit (to 0.25 s), 183 of 2047 sticks pull harder than that (largest 25.7 N): 87 in the wing, 45 in the booms, 33 in the spars, 30 in the arms' strips and 32 at the wing roots. In the solid throw (to 0.4 s, with the landing), 504 sticks (largest 42.4 N). So with build 94's numbers the pull-out may break much more than the first bit at the barely throw. A point to watch when the pieces come.
- **A stick that buckles** (a scratch test, not in the build): a stick fails in push at Euler's load, pi^2 E I / L^2 = 62.5 N for a 48 mm matchstick (the wood's 9 GPa, I = a^4 / 12, both ends free to turn). No stick reaches it at the barely and solid throws, so those two do not change. At the fast throw 22 sticks buckle (booms and spars near the wing roots), and the plane stops after 0.69 s.
- **The paper's pull** (per width, 2 F / d for a tie on its square's diagonal d): the largest 230 N/m at the barely throw, 329 N/m at the solid throw and 661 N/m at the fast throw (in the arms' strips 176 to 520 N/m). Light papers tear in this range, so the paper's strength decides which throws tear it.
- **Build 107's numbers** (with the flaw) were barely 25%, 25%, solid 100%, 25%, fast 100%, 75%. The measure takes the farthest broken end, so a lone break near the trailing edge read as a full crumple: at the solid throw the thick arm's strip had the snapped leading-edge stick and one break from 0.75 to 1.00 of the chord, with nothing broken at 0.25 or 0.50.

## Tests at build 109

- The parse check: 29 of 29 scripts parse, 0 comments that may hide code.
- The unit tests (node): 22 of 22 pass. The CPU step's barely throw breaks the same as at build 108 (15 glued ends, 2 snapped sticks, stopped at slot 309).
- The accept test, quick run (no throws), in headless Chrome on a software GPU (SwiftShader), 1841 s: every check but the pace passes. A software GPU cannot meet the pace.
  - The contacts: the places within the gap of the GPU's own corrections in 8 of 8 slots (at most 28.04 µm, 60% of the bound), the same paths, no break that differs, the same slots and contacts.
  - The rest as at build 108: the GPU against the CPU step 0.326 µm after 3 steps, the ring 2.356 Hz at 0.300 of critical, the spin 99.877% kept, the kick's bend 0.0010 rad, the rest 0.106 µm, the repeat, the device loss, the storage and the drawing all right.
- The CPU step forced along wrong paths in slot 3 (a scratch test): each one fails the judge (round 1's step 1/4 raises G by 3.51e-3 J along the CPU step's correction, the start 1/2 sits 6.88e-3 J over the least, steps 1/16 pass over 1/8, which lowers G), and the CPU step's own path stands.
- One barely throw on SwiftShader with the game's own loop (509 s): stopped after 349 slots by the keeper's steps (66 substeps), the first contact 18 slots after the throw, 18 glued ends broken and 3 sticks snapped, the thick arm's leading edge only and 25% at the thin arm, 6 broken ends at the wing roots. The CPU step breaks 15 and snaps 2, as the phone's GPU did at build 108. A throw spreads the GPU's small gaps into a different break near its edge on one GPU and not on another.
- Not yet on the phone.

## Next

- Tony runs build 109's accept test (the full run) twice without closing the page, and pastes both reports. The contact check's slot 3 shows the phone's path and its gaps.
- Build 110: the paper's tear (Tony's call 1A at build 108). The source: "Machine Made Oriental Papers in Western Paper Conservation" (AIC Book and Paper Group Annual, vol. 7), TAPPI T-494 tensile tests in kN/m. The thin kozo papers near 0.05 mm (the tables' 22.5 g/m2 at about 0.45 g/cm3) hold 0.87 to 1.35 kN/m along the grain and 0.25 to 0.89 kN/m across it, the thin gampi 0.82 and 0.41. The plan: a tie on its square's diagonal pulls at 45 degrees to the grain, so each paper's strength there is about the geometric mean of its grain and cross strengths: 0.47, 0.97, 0.88 and 0.46 kN/m for the four papers near 0.05 mm (K-30, RK-17, K-31, RK-5), about 0.7 kN/m in the middle. At build 108's pulls (the largest 230 N/m at the barely throw, 329 at the solid one, 661 at the fast one) no tie would tear, but the pieces' pull-out moves load from the sticks into the paper.
- Then the pieces: a glued end that is pulled apart leaves its joint, and a part cut loose flies as its own piece. Watch the barely throw: build 94's pull strength (3.97 N) is below the pull in 183 sticks at its hit.
- A stick that buckles comes as a question after the pieces.
- The speed work (Tony's call 1B at build 106: after the breaks): a free step 10.81 ms on the phone, against 8.15 at build 105.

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
