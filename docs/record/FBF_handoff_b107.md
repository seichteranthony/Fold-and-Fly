# FOLD → BUILD → FLY: handoff at build 107 — the breaks

`fold-build-fly_b107.html` is build 106 with the breaks (spec 5.2). The scene stays build 104's: the big daddy's frame (call A) at home in front of a tree with a low Y-fork, thrown in turn at barely (2 m/s), solid (5 m/s) and fast (10 m/s) speed. Now a glued end that bends past its break bend breaks and bends freely after it, and a stick that a contact bends past the wood's strength snaps. So the frame crumples where it hits, and a crack spreads as the load moves on. Each broken stick is red. Each throw starts from the plane's exact home places, so two runs of a throw come out the same. Build 94 stays the playable game. `fbf_sources_b107.zip` holds the new code, `docs/` (the spec, Tony's two documents, this handoff, the older ones in `docs/record/`) and `port/b94/` (build 94's code to port from).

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
- `docs/record/FBF_handoff_b99.md` describes the step (spec 5.7) and its GPU form, `FBF_handoff_b100.md` the one compute pass a frame, `FBF_handoff_b101.md` the cycle's workgroups, `FBF_handoff_b102.md` the sweep's lanes, `FBF_handoff_b103.md` the glue's loss, `FBF_handoff_b104.md` the contacts, the world and the three throws, `FBF_handoff_b105.md` the step's speed with contacts (the kernel pairs and the cycle's batch), and `FBF_handoff_b106.md` the resting plane's fix (the fit from the joints' moves).

## Build 107: the breaks (spec 5.2)

- **A glued end breaks** when it bends past its break bend, 2 sigma t / (E a) = 0.0429 rad, times its own share. Each end's share scatters its strength by up to 25% either way (a play-feel number, `PHYS.build.glue.scatter`), from a hash of the stick and its end (`FBF.frame.share`, and `glueShare` in the WGSL: the same hash). So the most loaded end usually breaks first, but not always.
- **A broken end bends freely.** The stick still holds its two joints apart, in pull and in push, but the glue no longer holds the angle at that end, and the stick's twist goes too. So a frame with broken ends folds at them like hinges: the crumple. A broken end does not leave its joint yet: a pull that frees the end, and the pieces it cuts loose, come with the pieces.
- **A stick snaps** when a contact between its joints bends it past the wood's strength: the contact's push at the slot's end times t (1 - t) L (a stick held at its two joints), against rupture a^3 / 6 = 0.085 N m (build 94's 55 MPa). A snapped stick holds nothing, and each half stays on its joint and turns with it. Only a contact between the joints bends a stick that much: the glue at its ends breaks long before (0.0046 N m).
- **When.** The breaks come at the end of each slot. The next slot runs without them, so the load moves to the links nearby, and a crack spreads with no script.
- **The paper's ties do not tear yet.** The tables give the paper no strength (a question for Tony).
- **On the GPU.** The kernel `marks` makes the breaks at each slot's end into the breaks' buffer (mrk: bit 0 end i, bit 1 end j, bit 2 snapped). At the next slot's start, `glue0` copies each stick's breaks into the step's glue (the w of its third vec4), so the link terms of every kernel (`linkE`, `addLink`, `noise`) leave out a broken end's glue, the twist, and all of a snapped stick. The rest levels keep the whole frame's stiffness, and the line search keeps a coarse step from raising G.
- **The CPU step** (`test/cpu_step.js`, `proc/energy.js`) does the same: `O.brk`, the link terms with the breaks, and `breaks(O)` at each slot's end. `O.brk = null` turns the breaks off for the unit test against the lab, which has no breaks.
- **The summary** counts the broken ends, plus 4096 for each snapped stick (`F.keeper.breaks` reads it). The status line says the broken ends and the snapped sticks.
- **The drawing.** Each stick is two half lines, from each joint to the middle: a snapped stick's halves follow their joints' turns. A stick with any break is red.
- **The throw from the exact home** (Tony's call 2A at build 106). The kernel `pre` puts every joint at its rest place, still and unturned, with no breaks, then sets the throw's velocity. So a throw no longer starts from wherever the plane rests.

## The proofs in the CPU step (with the breaks, from home)

| throw | broken glued ends | snapped sticks | the crumple along the chord: thick arm, thin arm | broken ends at the wing roots | stopped after |
|---|---|---|---|---|---|
| barely, 2 m/s | 18 | 2 | 25%, 25% | 6 | 2.55 s |
| solid, 5 m/s | 45 | 3 | 100%, 25% | 6 | 2.31 s |
| fast, 10 m/s | 103 | 3 | 100%, 75% | 13 | 1.13 s |

- Build 104's marks without breaks: barely 25% and 25%, solid 75% and 25%, fast 100% and 50% (14 ends at the roots). So the breaks spread the crumple: the solid throw now crushes the whole chord at the thick arm, and the fast throw three quarters of it at the thin arm.
- At the solid throw each arm snaps the wing's leading-edge stick that it meets, and the plane's nose snaps a stick of the fuselage box on the trunk. The thin arm still reaches only a quarter of the chord: without tearing paper, the wing's bay behind the leading edge stays whole and pushes back as one.
- In the barely throw most breaks come at the hit (6 ends and 2 snapped sticks), and the rest while the plane hangs on the fork and slides off it (1.05 to 1.58 s): the booms, a pylon and 6 ends at the wing roots.
- One barely throw on the GPU (SwiftShader, the game's own loop) gives the same: 18 broken ends, 2 snapped sticks, 25% and 25%, and 6 ends at the wing roots.

## The accept test at build 107

- **The contacts and the breaks.** The check now runs 8 slots of the hit from 5 mm short of the arms (from 4). In them the CPU step snaps 2 sticks of the wing's leading edge and breaks 18 glued ends on 14 more wing sticks, and the GPU makes exactly the same breaks in each slot. (The report's count, 17, adds up each slot's sticks whose breaks change, so a stick that breaks one end and later the other counts twice.) The places must agree within 20 µm in the first 4 slots, as before. In the next 4 they only report: deeper into the hit, a near tie between two step lengths can go one way in f32 and the other in f64, and then the GPU and the CPU step part by tens of micrometers even with no breaks at all (up to 130 µm, measured with the breaks off on both sides).
- **The throws** now report the broken ends, the snapped sticks, the crumple along the chord at each arm (tools/frame_lab.py's measure) and the broken ends at the wing roots.

## Tests at build 107

- The parse check: 29 of 29 scripts parse, 0 comments that may hide code.
- The unit tests (node): 22 of 22 pass.
- The accept test, quick run (no throws), in headless Chrome on a software GPU (SwiftShader): every check but the pace passes. A software GPU cannot meet the pace.
  - The GPU against the CPU step: 0.326 µm after 3 steps, at the start, after the flight and after the reset. The GPU twice identical.
  - The contacts and the breaks: at most 17.77 µm in the first 4 slots of the hit (44.67 µm in the next 4). The same slots, contacts and breaks in all 8 slots.
  - The physics: the ring 2.356 Hz at 0.300 of critical, the spin 99.877% kept, the kick's bend 0.0010 rad.
  - The rest: in 120 steps at home the middle moved 0.106 µm, its speed 0.119 µm/s, the largest joint move 0.508 µm.
  - The repeat from a snapshot, the device loss, the storage and the drawing: all right.
- One barely throw on the GPU (above) matches the CPU step's breaks and crumple.
- Not yet on the phone.

## Numbers chosen at build 107

- The glue's scatter: 25% either way (a play-feel number, spec 5.2's seeded share).
- Derived, with no new number: the break bend, the wood's moment at break (build 94's rupture), and the stick held at its joints.

## Next

- Tony runs build 107's accept test (the full run) twice without closing the page, and pastes both reports. Two runs of each throw should now match.
- Tony's call on the paper's tear strength (the ties).
- Then the pieces: a broken end that is pulled leaves its joint, and a part cut loose flies as its own piece. The fast throw's wings come off there.
- The speed work (Tony's call 1B at build 106: after the breaks).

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
