# FOLD → BUILD → FLY: handoff at build 125 — the logic's lag from the pacer's slowest rate

`fold-build-fly_b125.html` is build 124 with one change, Tony's call A at build 123: the logic's lag is two frames of steps at the pacer's slowest rate (6, it was 4), so the game keeps its pace at 30 and 24 fps. The physics is build 124's.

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
- **The hit's solve (at build 117):** "A" (the solve in a hit comes before the pieces), and two rules: "Sticks should only be removing their break energy (typically the glue breaks) from the forward momentum in the collision. Paper should not hold force under compression. (Diagonals till glue failure count."
- **The target (at build 117):** "The plane is meant to model a home made plane built of matchsticks, paper squares, and hot glue. The hot glue is what breaks. It breaks slightly sticky, sometimes pulling apart elastic before failing - often just losing surface adhesion and popping clean. [...] The plane should break cinematically, with real feeling collisions that break the plane apart and break parts off. [...] I think euller is right out, we want a nice springy crunch around the poles and the fast throw should split both wings off while the fuselage carries on. We do need damping, but what we have is closer to build 94 than the desired target." The full quote sits in the spec (5.7's findings).
- **The target's questions (at build 117):** 5, a paper edge lets go where the glue's grip is weaker, on the stick or on the paper, and the other is ignored. 1, "A, with reservations": the damping lives in the glue's flex where each end is held, the frame comes to rest when no air adds energy, and it stays together unless overloaded. 2, "B": a broken end keeps a pull that fades to nothing at 6 cm of stretch, then its link severs and the part falls away (the pieces pass handles the matchsticks that hang and the paper that flaps).
- **The step and the fade (at build 118):** "B. A." B: BDF2 in every slot (build 119). A: a broken end's fade starts from a tack of 0.05 N (the build of hot glue's two ways to break).
- **The catch (at build 119):** "We should catch the plane before it hits the ground, the tail hits and falling are adding noise in our impact break test." Then "A": catch and hold. In a throw, the first slot whose move reaches the ground holds the plane where it is, still, until the next touch takes it home (this build).
- **The glue's strength (at build 120):** "Hold up. You're finding like glue specs. They're listing best case. For our purposes assume the glue was a little cold and didn't bond well. Glue strength will end up a feel tuning. continue as you were, but this one will need adjusting for final feel once we have more of the game done." So the strength is a play-feel number below a datasheet's best case (2 MPa in this build).
- **The order and the glue (at build 121):** "1. A. 2. A. 3. A." 1A: the solve's convergence in a hit comes next (build 122), before hot glue's two ways to break. 2A: hot glue's loss spread over four relaxations, one a decade from 1 Hz to 1 kHz. 3A: the bend test, so a glued end breaks at the same bend at any rate (build 123).
- **The prototyping (at build 121):** "We can do the prototyping on the smaller planes and save the big sim for me on the actual gpu." So the studies run on the smaller stages of the grow generator ('one prop', 'little box'), and the big daddy's full throws run on his phone.
- **The margin (at build 122):** "1. A." One margin (2 mm) a slot stays, as built.
- **The phone's two failures (at build 122):** on the contact check's bound, "What are we even talking about here? Is this something that matters?" It changes nothing in the game, so the fix is a test detail (below). On the pacer: "A." The faster rate is judged by its own load, and the headroom goes from 0.4 to 0.8.
- **The logic's lag (at build 123):** "1. A." The lag comes from the pacer's slowest rate: two frames of steps at 24 fps, so 6.
- `docs/record/FBF_handoff_b99.md` describes the step (spec 5.7) and its GPU form, `FBF_handoff_b100.md` the one compute pass a frame, `FBF_handoff_b101.md` the cycle's workgroups, `FBF_handoff_b102.md` the sweep's lanes, `FBF_handoff_b103.md` the glue's loss, `FBF_handoff_b104.md` the contacts, the world and the three throws, `FBF_handoff_b105.md` the step's speed with contacts (the kernel pairs and the cycle's batch), `FBF_handoff_b106.md` the resting plane's fix (the fit from the joints' moves), `FBF_handoff_b107.md` the breaks as build 107 shipped them, `FBF_handoff_b108.md` the breaks with build 108's fix and the proofs' numbers, `FBF_handoff_b109.md` the contact check bounded by the GPU's own corrections (call 2A) and why the phone's slot 3 parted, `FBF_handoff_b110.md` the paper's tear and the phone's runs at build 109, `FBF_handoff_b111.md` the paper's peel (its energy, the pull across an edge, the angle, the ties' shares, the squares' table) and the CPU step's throws with it, `FBF_handoff_b112.md` the paper's outside (how each square finds it), the end of the tear and the pull in the sticks before the glue's grip, `FBF_handoff_b113.md` the glue's grip and the push-only cracked ends, `FBF_handoff_b114.md` the friction in the rigid stop (why build 113's plane slid) and the levels after a crash, `FBF_handoff_b115.md` the coarse levels of each slot's own step and the proofs with them, `FBF_handoff_b116.md` the slack stick's drawing and its check on the GPU, `FBF_handoff_b117.md` the frame's numbers (the frame logic allocates nothing), `FBF_handoff_b118.md` the paper's pull only and the study of the hit's solve at build 117, `FBF_handoff_b119.md` BDF2 in every slot (the levels' weights, the pressed points' stop, the restart after substeps, the glue's own history, the kick, the GPU's exact fit), `FBF_handoff_b120.md` the catch before the ground, `FBF_handoff_b121.md` hot glue as a standard solid (its sources, the findings on the throws, the loss at an impact's rates and the break test), `FBF_handoff_b122.md` the impact's slots that follow the hit (the rule, the restarts, the levels' 8 kinds), `FBF_handoff_b123.md` the pacer's way back and the contact check's places (with the measurements behind the count of far joints), and `FBF_handoff_b124.md` hot glue's four relaxations and the bend test (the formulas, the GPU's layout, the numbers on the CPU step and the software GPU).

## Why (the phone at build 123)

- Run 2 failed its pace: run 1's throws left the pacer at 30 fps (N = 2), the GPU's usual time a step was 12.16 ms (88% of real time, past the way back's 80%), and at 30 fps the game ran 2.00 steps a frame where its pace needs 2.4: 83.5% of the pace (83.6% at build 122).
- The cause: the logic at step s waits for the summary of step s - lag, and a frame's summaries come back after the next frame starts (44.5 ms after the submit, in a frame of 33.3 ms). So two frames in a row run at most lag steps: with 4, 2 a frame.
- A model of the frame loop with the game's clock and main.js's gate: with 4, 83% of the pace at 30 fps and 67% at 24 fps (the floor on a 120 Hz screen). With 6, 100% at 60, 30 and 24 fps.
- The clock's unit checks ran at 30 and 24 fps with no gate, so they never met the lag.

## Build 125

- **The lag** (`shared/consts.js`): `FBF.TIME.lag = ceil(2 x rate x scale / min(FBF.PACE.floor))` = 6, set after `FBF.PACE`. The logic reads the plane's state 6 steps back: 50 ms of game time, 83 ms of real time (56 ms with 4). The touches still go into the next step.
- **The unit test** (`test/unit.js`): a new check runs the clock with the gate at 60, 30 and 24 fps, with each frame's summaries back before the frame after next.
- **The save:** a save from before build 125 holds 4 summaries, so it does not resume (a different structure). The save's version stays 12.

## Tests at build 125

- The parse check: 29 of 29 scripts parse, and 38 source files, 0 comments that may hide code.
- The unit tests (node): 27 of 27 pass. The keeper's check: the throw ends at step 46 (the held slot 40 and the lag 6). The lag's check: 100% of the pace at 60, 30 and 24 fps (with 4: 100%, 83.3%, 66.7%).
SWIFT
- Not yet on the phone.

## The phone at build 124

- Both runs passed every check but the pace. The glue on the phone matched the CPU step: the ring 2.576 Hz with 0.069 of critical, the kick 0.0051 rad and 0.414% left with no break, the contact check 8 of 8 (1.17 um).
- The throws with the new glue, glued ends broken (build 123 in brackets): barely 116 (139), solid 777 (1350), fast 1035 (1322). At the wing roots: 8 (4), 41 (145), 60 (88). Paper edges peeled: 0 (4), 26 (79), 91 (91). The report has no pieces yet, so whether both wings come off in the fast throw is not known.
- The pace: 30 fps from the flight's start in both runs, the GPU's usual time a step 14.22 and 14.59 ms, 102% and 105% of real time at the game's pace, so no rate could keep the pace (game time 65.9% and 64.6%). The phone's GPU ran about 1.25 times slower that day in the parts the glue does not touch.
- The glue's own cost: about 1 ms a step at build 123's speed, most of it in the sweeps, where each link computes the glue's factor again (four divisions, one before). Build 126 computes it once a slot.
- Over builds 120 to 124 a step took 9.8 to 14.6 ms on the same phone: 70% to 105% of real time at the game's 72 steps a second. So the pace holds on a cool phone and fails on a warm one, until the speed work (Tony's call B at build 110: after the pieces). Tony's call on the order is asked at build 124.

## Next

- Tony runs the newest build's accept test twice without closing the page, and pastes both reports. With build 125, run 2 should keep the pace even when run 1's throws leave the pacer at 30 fps.
- Build 126: the glue's factor once a slot (no change in the physics).
- Then hot glue's two ways to break with the 6 cm fade (from a tack of 0.05 N) and the paper's weaker grip, the three throws (the proofs), and the pieces.
- The speed work after the pieces (Tony's call B at build 110), with his idea of sleeping uniform cells.

## The lab tools (node and Python, not game code)

- `python3 -I tools/frame_lab.py live.json [checks]`: the step with large turns, hot glue's standard solid and the contacts. ngs=K picks the game's solve with K rounds, and its slots (BDF2 in every slot, an impact's slots h / 2^j, the restart, the pressed points, the glue's flow). Without it the lab runs the reference, where int=bdf2|euler,NEWTON[,ls] picks the integrator, the Newton steps and the line search, and solve=exact|mg:K the linear solve. loss=T:F sets the glue's loss tangent at its peak and the peak's frequency (Hz), cap=K the coarse correction's contacts. Checks: spin, spin:RATE, ring:MM, hit:SPEED, and in the world throw:SPEED, drop:H and slide:SPEED. refs=DIR writes the CPU step's references (`ngs=2 refs=DIR` for test/ref).
- `python3 -I tools/solver_lab.py live.json [ways]`: the frame model with turns and the ways to solve its linear system.
- `node tools/export_live.js live.json`: the big daddy's frame and M1's world out to JSON for the Python labs.
- `node tools/b94_ref.js out.json`: build 94's big daddy from `port/b94/`.
- `node tools/b94_places.js`: each grown stage's place in build 94, for `proc/grow.js`'s PLACED.
- `node tools/cpu_throw.js ['little box'] [SPEED] [SLOTS] [STRENGTH]`: the CPU step's throw of one stage as the game's loop runs it, with the breaks by part and the pieces. The studies run on the smaller stages (Tony at build 121).
- `python3 -I tools/frame_lab.py live.json ngs=2 refs=test/ref`: also prints the levels' lambdas for `test/unit.js` (build 124).

## Working agreements (Tony's rules)

- Tony makes every design call. Ask explicit A/B questions with one recommendation, few of them.
- Ask before adding any new setting or knob. Play-feel numbers may be chosen, but list them in the report.
- Fix the mechanism, with no crutches. Derive behavior from the physics. Keep one path per behavior.
- When a new instruction does not fit the current reading, show how the reading drifted before rebuilding anything. Report a measurement that conflicts with the plan as a point to discuss.
- Deliver builds as downloadable files. Put the report in the final reply text: short literal words, simple tenses, active voice, no semicolons, lists, American spelling.
- One change, one test, one report. Comments at the ends of lines only, and the parse check flags a `//` comment that ends in `;`, `{` or `}`. Parse-check every build.


