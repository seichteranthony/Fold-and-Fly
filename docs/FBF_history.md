# Fold & Fly: the history of spec version 1

On 2026-12-20 Claude moved this record here from `docs/FBF_spec.md` (spec version 1, as it stood at build 202) and cut the spec to the current state and the future work (Tony, 2026-12-19: "The spec keeps the current and future dev."). Fold & Fly is the game's name. Spec version 1 called it FOLD → BUILD → FLY.

- This file drops nothing and rewrites nothing. It holds all of spec version 1, in its own order and under its own headings: first its amendment notes, then each section, then its two appendices.
- Where a file in `docs/record/` already holds a passage word for word, this file names that file and the passage's first words in place of the text. Every such passage stands in `docs/record/FBF_handoff_b156_cut.md`, which is spec version 1 as it stood at build 155. The line numbers are spec version 1's own (`fbf_sources_b202.zip`, `docs/FBF_spec.md`).
- The new spec (`FBF_spec.md`) restates what still holds, in short. So a passage here may also stand, shorter, in the new spec. Where the two differ, the new spec holds.
- Section numbers in Parts 1 and 2 are spec version 1's. The new spec numbers its sections anew.
- Part 3 (from build 203 on) is new. Each build adds its record there, and its section numbers are the new spec's.

## Part 1. The amendment notes of spec version 1

### FOLD → BUILD → FLY: the game spec, version 1

Written 2026-12-02, after build 94. This spec says what the game is and what it does. The new code starts from it.
Amended 2026-12-08 at build 95 for Tony's calls on the engine: the physics runs on the GPU (5.7, 8.1, 14, 15, 16, Appendix A).
Amended 2026-12-11 after build 129 for Tony's calls 1A, 2A and 3B, his answers on the flaps and his notes on the parts and the final graphics (4.1, 5.4, 8.3, 9.1, 9.3, 16, Appendices A and B).
Amended 2026-12-11 at build 130 for Tony's calls 1A and 2A on the lattice's mesh and the small stages' shapes, his call A on the first glide, and the frames with the flaps' strips in the page (5.7, 6, 9.3, 16).
Amended 2026-12-11 at build 131 for the air on the GPU and the first glide, and for Tony's note on slower time (5.6, 5.7, 6, 9.5, 16).
Amended 2026-12-11 at build 132 for the flaps' bend, the touch that flies the glide, the ground's lines, and Tony's two answers at build 131 (5.7, 6, 9.3, 9.4, 9.5, 16).
Amended 2026-12-11 at build 133 for the phone's runs of build 132, the sweep's air helpers as build 131 had them, and Tony's call A on the touch cycle (5.7, 6, 16). Tony's note on the double tap, the cruise and the passive trims came with it (9.3, 9.4, 16).
Amended 2026-12-11 at build 134 for the phone's runs of build 133, the spars' flap words in their own table, and Tony's call A on the double tap's cut (5.7, 9.3, 16).
Amended 2026-12-11 at build 135 for the phone's runs of build 134, the cruise with no ground in reach, its floor's picture, the view behind the plane's course and the draw's own cut of a line (5.7, 6, 9.3, 9.4, 9.5, 14.4, 16).
Amended 2026-12-11 at build 136 for the phone's runs of build 135, Tony's calls on the order of the next steps (A, and B with the hamster's weight: both), and lost paper's leave from the lattice (5.4, 5.7, 6, 9.3, 9.4, 16, Appendix B).
Amended 2026-12-11 at build 137 for the phone's runs of build 136, Tony's call A on the order from there, the pieces on the GPU, and a finding: the step does not yet let a part move as its own body (5.4, 5.6, 5.7, 6, 9.3, 9.4, 14.4, 16, Appendix B). Amended the same day for Tony's idea on the report: the split plane flies itself together (5.4, 9.4, 16).
Amended 2026-12-11 at build 138 for the phone's runs of build 137, Tony's line on the spider's join, and each piece's own rigid move in the step (5.4, 5.7, 10.2, 14.4, 16, Appendix B). Tony's two notes as it shipped are in too: the next goal (growth from small to big, then a cut in half, with the trim at work: 9.1, 9.4, 16) and the following cam's rule (9.5).
Amended 2026-12-11 at build 139 for Tony's answers to build 138's three questions, the spider's load and her way to more parts, the following cam, and the touch's handles on their strips (3.2, 9.1, 9.3, 9.5, 10.2, 14.4, 16, Appendices A and B).
Amended 2026-12-11 at build 140 for each body's own solver levels: levels made from the structure as it stands, a set for each piece, and the engine's way to take them (5.4, 5.7, 14.4, 16, Appendix B).
Amended 2026-12-12 at build 141 for Tony's call A at build 140 (the CPU reads the marks and the pieces) and the double tap's cut (5.4, 5.7, 9.3, 16, Appendix B).
Amended 2026-12-12 at build 142 for the phone's runs of build 141 (the first of builds 138 to 141), Tony's call A on what a double tap cuts, and the plane as it stands: the CPU reads the marks and the pieces at fixed steps, and the touch and the following cam use them (5.4, 5.7, 9.3, 9.5, 14.4, 16, Appendix B).
Amended 2026-12-12 at build 143 for the phone's runs of build 142 and Tony's call A on the plane after a cut: the heaviest of the pieces that the cut made from the plane (5.4, 5.7, 16, Appendix B).
Amended 2026-12-12 at build 144 for the phone's runs of build 143 and the game's use of the solver levels: new levels for the structure as it stands, made in slices and taken at a fixed step (5.7, 14.4, 15, 16).
Amended 2026-12-12 after build 144 for its phone runs, a study of a near part's air, and Claude's question on the air of split bodies (5.7, 6, 16, Appendix B).
Amended 2026-12-12 at build 145 for Tony's call C after build 144 (each body flies on its own lattice), and his two notes on the look during build 145 (4.1, 6, 14.4, 15, 16, Appendix B).
Amended 2026-12-12 after build 145 for its phone runs, and Tony's answers and notes on the look, the paper plane, the spider, the camera and the order of the work (4.1, 6, 7, 8.2, 9.1, 9.5, 16, Appendix B).
Amended 2026-12-12 at build 146 for the flow between the bodies (Tony's call C, its second build, and his "Finish."), his note on the renderer's lines, and the rules a growing plane keeps (4.1, 6, 9.1, 14.4, 15, 16, Appendix B).
Amended 2026-12-12 at build 147 for build 146's phone runs, Tony's two answers at the fresh context's start (the pieces before the look, and a loose square in the engine until it leaves the view), and the paper's picture (4.1, 5.4, 6, 14.4, 16, Appendices A and B).
Amended 2026-12-12 after build 147 for its phone runs and Tony's answers to its three questions: paper flaps on one glued edge or more, and the sim must take a change each half second, all the time (4.1, 5.4, 5.7, 6, 14.4, 16, Appendices A and B).
Amended 2026-12-12 at build 148 for paper that flaps: the band's peel, the flaps' step and their picture (4.1, 5.2, 5.4, 14.4, 16, Appendix B).
Amended 2026-12-12 at build 149 for build 148's phone runs, Tony's "A" on the next build (a loose square flies and leaves the step when it leaves the screen, and a cut part leaves the same way), the first half of it: a loose square's flight, and a finding on the ground's depth (4.1, 5.4, 6, 14.4, 16, Appendix B).
Amended 2026-12-12 at build 150 for build 149's phone runs, Tony's "1. A." on a loose square's sway, and the leave off the screen: its path from the picture to the step, with a loose square as its first user (4.1, 5.4, 5.7, 6, 14.4, 16, Appendix B).
Amended 2026-12-12 at build 151 for build 150's phone runs and their one finding: the leaves' gap is kept where the leaves act, in the input log (4.1, 5.4, 6, 14.4, 16, Appendix B).
Amended 2026-12-12 at build 152 for build 151's phone runs, Tony's "Continue", and the step's half of a cut part's leave: a leave that names a piece holds its joints and hides them (4.1, 5.4, 6, 16, Appendix B).
Amended 2026-12-13 at build 153 for build 152's phone runs, Tony's three messages on the minimum playable game and on how lost parts come back, and the picture's half of a cut part's leave: a cut part leaves the step once it left the screen, and the air lets it go (5.4, 6, 9.1, 14.4, 16, Appendix B).
Amended 2026-12-13 at build 154 for Tony's answers to build 153's report (his corrected reading of how lost parts come back, "B" for props, and no ground in the minimum game) and the join: a lost part grows again in its place (5.4, 9.1, 16, Appendix B). Build 153 had no phone run of its own: build 154 holds it.
Amended 2026-12-13 at build 155 for build 154's two phone runs, Tony's word on them ("You're building to fast. It's stick stick stick stick stick paper stick stick... Current is row row row"), the join that builds one part at a time, and two findings: the pieces' search must start again at each join, and the coarse correction is off while parts are built (5.4, 9.1, 14.4, 16).
Amended 2026-12-15 at build 156 for build 155's two phone runs, Tony's calls after them ("C" for the paper's mend, his notes on emergency recoveries and the auto trims, the spider's load of 20 and 20, and his super heal), the plane that starts small and grows, the props' pull, the spider as a worker with a place and a pace, the levels that follow the work, and the study of which parts of the big plane hold a straight line (5.4, 6, 9.1, 9.4, 10.2, 14.4, 16, Appendix A).
Amended 2026-12-15 at build 157 for build 156's two phone runs, Tony's answers to its three questions (the mends come before the new sticks, the flying paper has no hurry, and the question on Home asked again), his two messages on the game ("We should start from a wee one prop plane", and "Super heal should be super build"), the page's plane as a stage of the family with the one prop as the game's, the spider's order, her super build at a part a step, and the count of what lies inside the big daddy (9.1, 10.2, 14.4, 16).
Amended 2026-12-15 at build 158 for build 157's two phone runs, Tony's answers to its two questions (one plane that grows and shifts, "A" for the growth with a plane design phase to come, and Home that starts small and builds back fast), a part that comes off the plane, the spider's way back to the last size after Home, and the mends found on the way (5.4, 9.1, 10.2, 14.4, 16).
Amended 2026-12-15 at build 159 for build 158's phone run, Tony's calls on how the plane grows up (one tail at the start, three tails or more when grown, stages that go from easy to hard and from nimble to slow, the bands), and the first stage, the one hull, with the study that made it (9.1, 14.4, 16).
Amended 2026-12-15 at build 160 for build 159's phone run, Tony's answer "Both", his words on the one plane (one matchstick stage that grows in one smooth run from one prop to five props and more, lopsided on the way, with the trim holding it), on the sweep, the dihedral and the windows, and the one hull's swept wing with the study that chose it (9.1, 9.4, 14.4, 16).
Amended 2026-12-15 at build 161 for build 160's phone run, and for the auto trim: the strips' balance of the plane as it stands on the rigid lattice, the finding of its flights (the live wing twists under its strips, so the trim covers about 6 parts in 10 of what a lopsided plane needs, and such a plane does not hold its bank), and the call that follows (9.4, 14.4, 16).
Amended 2026-12-15 at build 162 for build 161's phone run, Tony's call A with his words on straighter flight and on bracing, the wing's lean against the bank in the keeper, and the ties from the one hull's spars to its keel (9.1, 9.4, 14.4, 16).
Amended 2026-12-15 at build 163 for build 162's phone run, the trim's search for the attack (the plane flies as level as its pull allows, on its front side, with half of its strips' travel kept free), a cruise's start at the trim's own flight, what that leaves of the hull that grows, the speed build's gear and its full start, and Tony's message of 18:58 on the endless flight, the new UI, and cuts (9.1, 9.3, 9.4, 10.2, 14.4, 16, 17).
Amended 2026-12-15 at build 164 for build 163's phone run, Tony's calls on the new UI (the big matchstick commands the path; the endless flight has a ground on which the plane crashes), his words on the game's final look, his question on engines, and the engine: build 94's rubber motor with its governor and its winding, the keeper's lever and band, and the first matchstick throttle in HTML and CSS (4.1, 9.2, 9.3, 9.4, 14.4, 16).
Amended 2026-12-15 at build 165 for Tony's answers to build 164's two questions (B: a prop that is off folds its blades back; B: a wire and wheel gear first, and then the ground), his rule on a prop's blades, the folded blades' drag, and the one hull's landing gear with its nose one bay shorter (9.1, 9.2, 9.6, 14.4, 16).
Amended 2026-12-15 at build 166 for build 165's phone run, Tony's message "I feel like we are forgetting the plane growing up" with the drift that Claude showed him, his call A (the plane grows up next, and the ground waits), and the first plane of hulls: the generator's hulls, the growth a hull at a time, the trim's bank in place of the slip, the level start, and what the study on the rigid lattice and on the CPU step found (6, 9.1, 9.2, 9.4, 14.4, 16). Then in the same build: the leak that the plane of hulls found in the coarse correction (a joint that is not in the step gave it a gradient), the accept test's trim clause with the bank, and the band spar: a prop pulls once its hull's keel is built, after a growth flight in which the second hull's prop cracked its half-built nose (the coarse correction while parts are built in 5, 9.1, 9.2, 14.4, 16). Amended 2026-12-16 for build 167: Tony's "B" (each prop's own pull, so the engines help the trim), the measurement that put the fins first (asked of Tony as A), and the Hide buttons for the panels (6, 9.2, 9.4, 14.4, 16).
Amended 2026-12-16 at build 168 for build 167's phone run (the pace fell to 89.8% of game time, and the props' pull moved to a kernel of its own), Tony's message of 08:48 (the plane grows to five props and the big fuselage before the ground, and the CPU thread will make the valley's slices later), the matchstick plane with five hulls, the trim's yaw as one number, and two mends that the growth flights of five hulls found: a flap spar's join, and the spider's order of new sticks (5.4, 6, 9.1, 9.4, 14.4, 16).
Amended 2026-12-16 at build 169 for build 168's phone run, Tony's call A on the big fuselage (10:42) and his words of 11:12, and the crew hull: the frame's last level with the seats on the start plane, the box and its two windows, the web that leaves at that level, the spider's pops and her takes, the trim's reference at the design's last level, and the accept test's flights after a take, which now wait for the pieces' search (9.1, 9.4, 10.2, 14.4, 16).
Amended 2026-12-16 at build 170 for build 169's phone run, Tony's call A (a joint's mass follows its built parts, before the ground), his words on the plane's look with the drift that Claude showed him and the question asked of him, and the masses of the parts that are there (5.1, 9.1, 14.4, 16).
Amended 2026-12-16 at build 171 for build 170's phone run, Tony's call A on the look (13:16), and the one plane: four booms from short noses, one swept tailplane, the cabin's cones, the wing at 3 degrees, the start plane's joints, the stall onset of a tail panel, the spider's credit in ring order, the accept test's wait for the GPU's generation after a throw, and the trim's start that a growth flight found weak (6, 9.1, 10.2, 14.4, 16).
Amended 2026-12-16 at build 172 for build 171's phone run, Tony's call A (the trim's start next), the cause that the trace found, and its mend: a balance's cold start at the speed at which the air lifts the weight (9.4, 14.4, 16).
Amended 2026-12-16 at build 173 for build 172's phone run, Tony's words of 15:02 (a sit test: every plane bears its own weight when landed gently, and he expects the tail pins to need more sticks), the sit test and what it found: the pins hold, two faults of the gear with their mends (one floor for every hull's gear, and the gear with its anchors in the growth), and the ground's contacts that gain energy (9.1, 9.6, 14.4, 16).
Amended 2026-12-16 at build 174 for build 173's phone run, Tony's words of 16:10 (double wheels only with a single engine, and after that one wheel under each engine) with his A on the pins, and one wheel under each engine: the frame's level 2 at which the first hull's side wheels leave, the spider's takes there, the booms a bay longer, and the trim's reference without the parts that leave (9.1, 9.4, 9.6, 10.2, 14.4, 16).
Amended 2026-12-16 at build 175 for build 174's phone run, Tony's "Continue" of 17:16 (the contacts' energy next), and the ground's step: a slot of h that touches runs by implicit Euler, with the finding that BDF2 gained energy at each landing and each lift, and the drift of the first mend from Tony's call at build 117 (5.7, 9.6, 14.4, 16).
Amended 2026-12-16 at build 176 for Tony's words of 18:44 ("A. But consider takeoff.") and of 19:25 ("A.": a steeper stance on the gear), the takeoff study, and wheels that roll: a wheel rolls along its hull and grips across it, and the tail's pin drags (5.5, 9.6, 14.4, 16).
Amended 2026-12-16 at build 177 for Tony's A of 20:26 (no brakes: every wheel rolls at 0.08) and the steeper stance (Tony's A of 19:25): the gear's stance as the design's number, the takeoff at full lever with the trim's strips, the study's strips that broke at once, and a wheel that the contacts hold at its axle (9.6, 14.4, 16).
Amended 2026-12-16 at build 178 for build 177's phone run, the nosedive on a flat floor (Tony's order of 08:48): the dive test on the CPU step and on the GPU, what a nosedive breaks and what it does not, the debris joint that sank under the floor and the sweep's secant step that mends it, and Tony's words of 21:25, 21:37 and 21:41 on overspeed and on new dice for repairs (5.7, 9.6, 14.4, 16).
Amended 2026-12-16 at build 179 for build 178's phone run and Tony's words of 22:54 to 23:50: the accept test shows every check on the screen, its flights run at real time, it flies the matchstick plane where it flew the big daddy, it splats the start plane and the whole plane on the floor, the sweep's fourth length at the slide's turn in place of build 178's secant step, and a finding: the contacts miss a joint that the solve drives into the floor (5.7, 9.6, 14.4, 16, 17).
Amended 2026-12-17 at build 180 for build 179's phone run and Tony's words of 00:19 ("A.", and the camera that shook at a tree hit): the floor's reach (the contacts searched again after each round, and a slot's time that grows back at most twofold a slot after an impact), the camera's anchors on critically damped springs, the part flight's window, and a finding on the tree hit's coarse correction on the phone (5.5, 5.7, 9.5, 14.4, 16).
Amended 2026-12-17 at build 181 for build 180's phone run and Tony's words of 01:40 to 02:07 ("C. Fix the terrible judder", the crash camera's target behavior, the slow motion by the time step, and the options): the judder's cause and its mend (a slot that has not answered counts at most twice the slot before, and the view's goal inside its spring), the GPU's work in flight, the hit's slow motion from the one rank's guess, the crash camera's rig, and the options' two pips and frame rates (3.5, 8.1, 8.2, 9.5, 14.2, 16, Appendix A).
Amended 2026-12-17 at build 182 for build 181's phone run and Tony's words of 03:34 ("B.", the camera's second draft, more squares off in crashes, and the splat that slid on the floor) with his "Both" on the squares: the cut's guess and the slow motion's floor off a resting slot (8.2), the drone camera (9.5), the seams' dice (5.2), the slots a refresh from the GPU's own time (14.2), and a finding on the splat's slide: the floor's pushes carry a quarter of the crumpled plane's weight (5.5, 16, Appendix A).
Amended 2026-12-17 at build 183 for build 182's phone run, Tony's "A" of 07:55 (the slide: find where the crushed plane's weight goes, and fix the push that friction uses, so that every crash comes to rest) and his note of 08:08 (the new camera takes a moment to settle): the end's rigid correction (5.5, 5.7), the floor's height from the place's high and low parts and the scene's numbers in f32 (5.5), the follow view across a set (9.5), and a finding on the tree's contact heights (5.5, 16).
Amended 2026-12-17 at build 184 for build 183's phone run and Tony's "A" of 10:43 (the tree hit's precision): the tree's contact heights from the places' high and low parts (5.5), the contact check's hit set 1 mm short of the arms by every stick (5.7), and a finding: the coarse correction pulls on the friction without its stiffness (5.7, 16).
Amended 2026-12-17 at build 185 for build 184's phone run and Tony's "A." of 11:27 (fix the coarse correction's friction: both mends tried over a set of hits on the CPU step, the one that settles best with no energy gain kept, then built on the GPU): the coarse correction holds each friction with its stiffness (5.7, 14.4, 16).
Amended 2026-12-17 at build 186 for build 185's phone run and Tony's "A." of 12:20 (the snap at 60 N, his A of 2026-12-16, 22:54: every stick and wire snaps when its push passes 60 N): a stick or a wire snaps when its push along its length passes 60 N (5.2, 9.6), and a friction that slides stays in the coarse correction's gradient when the cap has no room for it, which mends build 185's wheels (5.7, 14.4, 16).
Amended 2026-12-17 at build 187 for build 186's phone run and Tony's "A." of 13:36 (the end's rigid correction for each piece, so debris slows by its friction from its first slot on the floor): each piece of two joints or more takes its own rigid correction and its own length on its own line (5.7, 9.6), and the accept test's new debris check (14.4, 16).
Amended 2026-12-17 at build 188 for build 187's phone run and Tony's "A." of 14:30 (find why a joint on its own rises from the floor every few slots, so it slows by its full friction): each piece, a lone joint too, takes its own length on the coarse correction's line, so a piece's line no longer drags the other pieces (5.7, 9.6), and the per-piece kernels of the end's rigid correction launch a workgroup for 64 joints and take each piece of them in turn, which mends build 187's cost in free flight (5.7, 14.4, 16).
Amended 2026-12-17 after build 188 for its phone run, Tony's question of 15:27 (the tails that stay crooked, and the spider that mends the same sticks over and over) and his A of 15:45 (the spider straightens a part as the glue sets): a finding on the mend's jolt, a study of A on the CPU step, and the question that it raises (5.4, 14.4, 16).
Amended 2026-12-17 at build 189 for Tony's A of 16:39 (the spider rebuilds a part that bent as a whole): a stick that stands too far off its design to glue gets the mark 128 at each slot's end, a build of it does nothing, and the spider takes a damaged one off, the paper on it first, so its joints come back at their design places (5.4, 9.1, 14.4, 16).
Amended 2026-12-17 at build 190 for build 189's phone run and Tony's A of 20:52 (overspeed, with new dice for each build): a seam of the plane lets go past 7 m/s times its dice, one at a time at 3 a second, the most past its limit first; each part counts its builds, and the dice's hash reads the count; the leave line counts the joints that came back apart from the joints that went (5.2, 5.4, 14.4, 16).
Amended 2026-12-17 at build 191 for build 190's phone run and Tony's answers of 21:55 and 22:08: the zip (a square's pull is shared by the seams that still hold it, and a whole flap strip holds as a whole square), and for the next build, the spider skips paper that would peel again at once (5.2, 14.4, 16).
Amended 2026-12-17 at build 192 for build 191's phone run and Tony's answer of 22:08 (the spider skips paper that would peel again): the paper's flag of each square that overspeed would peel again if it were patched now, a patch of a flagged square that does nothing, the spider's copy of the flags and a read when their count changes; and the leave line's count of the loose squares that left (5.2, 9.1, 14.4, 16).
Amended 2026-12-17 at build 193 for build 192's phone run and Tony's B of 23:17 (the pace first): the sweep works out its step's lengths one at a time, the air's table of panel pairs goes column by column, and the profile times each sweep color alone (5.7, 6, 14.4, 16).
Amended 2026-12-18 at build 194 for build 193's phone run and Tony's answer after it (the pace line flies the cruise): the pace line's flight is a cruise with the air, the sweep holds its lanes' shares in 2 KB, `airG` and `airK` read eight panels at a time, and the air's table is in rows again (5.7, 6, 14.2, 14.4, 16).
Amended 2026-12-18 at build 195 for build 194's phone run: `airG` and `airK` run a workgroup a panel, the profile studies the sweep and the cycle, and a study on the CPU step keeps the solve's two rounds (5.7, 6, 14.4, 16).
Amended 2026-12-18 at build 196 for build 195's phone run: the sweep's tries take each joint's energy change from the step itself, the 6 by 6 blocks take 9 vec4s, and the profile builds its study pipelines before its timings (5.7, 14.4, 16).
Amended 2026-12-18 at build 197 for build 196's phone run and Tony's message of 07:45 with his two answers: the pace's game time warns, the view check's band comes from the f32 rounding, the camera turns about a point over the balance point and looks down 22.5 degrees, the fly-by takes twice as long, the farthest zoom out is twice the rest distance, two new double sliders (the impact time, and the camera's in and out), and the slow motion's hold counts real time (3.5, 8.2, 9.5, 14.4, 16, Appendix A).
Amended 2026-12-18 after build 197 for Tony's message of 08:32 and his answer after it: the next step is the ground under the cruise, and the woods follow it (16). The handoff was written again for a clean context.
Amended 2026-12-18 at build 198 for build 197's phone run, Tony's world (his messages after build 197: a valley like the Grand Canyon in a desert, the rim wind, places that change the wall, terraced farms, a gravel road with tunnels, an infinite valley, a world that builds up as a painting, trees as lines and diameters, and the look's corrections), his calls (1A with a world scale; 2A: the ground as a mesh in the step next; A: a flight starts on the road under a tree; the bird camera's window now, so the pace counts it), and build 198: the ground's mesh in the step, the wheels' rims, and the window (4.2, 4.4, 4.7, 5.5, 9.5, 14.4, 16, Appendix A).
Amended 2026-12-18 at build 199 for build 198's phone run and Tony's calls after it (A: the rest line's drift warns; his note on glue strings for paper), and build 199: the valley under the game's cruise, the ground mesh that follows the plane, the crash on the valley's ground, and the world's scale (4.2, 4.7, 5.2, 9.5, 14.4, 16, Appendix A).
Amended 2026-12-18 at build 200 for build 199's phone run, the stands check's wait (14.4), and Tony's calls after the run: the look (4.1), the props' propulsion, and his D: the super wind (9.2).
Amended 2026-12-18 at build 201 for Tony's A with the restart and his order after it (A, C, B), the hamster's fast wind under 1 m, his grey wheel at every prop that shakes while the fast wind charges all props, and the take-off from the rest (9.6).

## Part 2. Spec version 1, section by section

### 0. How to read this spec

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 85 to 95, 5 passages, from "Tony makes every design call. Each line here is his ..." to "Appendix A lists the calls that later calls replaced. Appendix ..."]

### 1. The game

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 99 to 105, 6 passages, from "FOLD → BUILD → FLY (a working title) is a ..." to "The game hides a twist. A plane big enough, after ..."]

### 2. The goals

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 109 to 119, 10 passages, from "Every system serves these goals." to "Live. Nothing in flight waits on a long calculation. A ..."]

### 3. The shape of play

#### 3.1 Words

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 125 to 132, 8 passages, from "Run: from the first dart to a game over. A ..." to "Waiting plane: the matchstick plane that waits on the runway ..."]

#### 3.2 A run

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 136 to 149, 13 passages, from "The game boots into the fly view. A Fold button ..." to "The waiting plane never grows larger than its bands can ..."]

#### 3.3 What carries across runs (Tony, 2026-12-02)

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 153 to 157, 5 passages, from "Every pickup goes into the stock. The waiting plane, the ..." to "A closed app keeps the run. The save holds the ..."]

#### 3.4 The game over [b94]

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 161 to 168, 4 passages, from "The rule: not enough plane to fly, every prop on ..." to "The game helps the player avoid a game over:"]

#### 3.5 The options [new: Tony, 2026-12-17, built at b181]

- Tony, 02:07: "The game runs at 60% real time. Make that able to smoothly scale to an arbitrary number. Make an options menu and put a double pip slider in there. Max is 120%, min is 3% the two pips define the bounds. Also add fixed 30 and 60fps options."

- **The Options button** stands first in the top right column. It opens a small panel (`proc/opts.js`, `shell.html`).

- **Game speed:** one track from 3% to 120% of real time with two pips. The top pip ("Normal") is the speed of normal play. The bottom pip ("Slowest") is the deepest slow motion that a hit eases to (8.2). The track runs evenly in the speed's logarithm [Claude's choice: the same move is the same ratio, so 3% to 6% takes as much of the track as 60% to 120%]. The pips never cross. They start at 60% (build 94's speed) and 15% (Tony's number for 15 lost parts).

- **Impact time** [b197; Tony, 2026-12-18, 07:45: "Add a slider for impact time", and his answer: "Both. It's separate ends of a double slider."]: one track from 0.1 s to 40 s of real time with two pips (Tony at build 145: "The full sequence can never be greater than 40 seconds"). The low pip ("Slow motion") is how long the slow motion holds its depth after a hit's last impact or break (8.2). The high pip ("Fly-by") is how long the crash camera's orbit takes (9.5), and a swoop takes its old shares of it. They start at 0.8 s (build 196's hold at the 15% bottom pip) and 14 s (Tony: "the slow mo fly by should be twice as long", from 7 s).

- **Camera in and out** [b197; Tony: "Add a min max silder for the camera in out travel extents", and "The max zoom out is just twice as far from center"]: one track from 0.2 to 4 times the following cam's distance, with two pips. The low pip ("Nearest") is how near a crash's zoom brings the camera at full depth. The high pip ("Farthest") is the farthest that the view of the debris takes it once the plane has stopped. The camera never leaves the band between them (and never comes inside the plane's reach). They start at 0.45 (build 182's zoom) and 2 (from 3).

- Both new tracks run evenly in their logarithm, as the game speed does, and their pips never cross. Their starts live in `proc/slowmo.js` and `proc/rig.js`, so the game holds them with no options too.

- **Frame rate:** Auto (the ladder, 14.2), a fixed 30 fps or a fixed 60 fps.

- The options live in the browser's storage (`fbf2.opts`) and come back with the page.

### 4. The world

#### 4.1 Everywhere

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 185 to 191, 7 passages, from "Real scale. A matchstick is 48 mm, and the game ..." to "The look, from Tony's two notes during build 145 [later; ..."]

- **The final look** [Tony, 2026-12-15, with build 163's phone run and five pictures]: "To be clear: the final visual of this game is stylized caligraphy black brush on white paper forms the plane and all UI elements. There is brown ink and some watercolor earths and greens in the pallette." His five pictures are ink wash landscapes: mountains that fade into mist, pines and rock in black brush, a temple on a cliff, a bridge, boats on still water, blossom, and a red sun. So every UI element is brush work on the paper too (9.3), and the palette beside the black is brown ink with some watercolor earths and greens. Build 164's throttle is a first piece in that hand: a black brush stick with a head in brown ink.
  - Claude's reading: every flat papered surface (a wing, a tail, the paper over the body) draws as clean white paper, its border painted with one wavering brush line. A stick under the paper draws only as its pull rises past its pull in a calm glide. A stick in the open draws as one brown brush stroke. Each stick turns orange and flashes past 90% of the load that breaks it, and red at 99%. Nothing draws through the paper. A square that breaks away leaves a hole that shows the sticks behind it, cut at the hole's edge, and its paper flaps away. "Unlined" reads as "outlined".
  - [Tony, after build 145] "Exposed matchsticks get a color head with a separate tail from the dark brown line and bled light side edge." And: "Adding abscuring layers and paper texture grain and a little 3d shadowing as ink bleeds will make it pip." A torn square: "the paper is on the plane but calculated with its pals so yeah this is part of physics growth but really it could be a fancy point with a nice sprite holographic thing that covers the twirl away and fade effect."
  - Claude's reading: an exposed matchstick draws its colored head apart from its tail, and the tail is the dark brown line with a light edge on its lit side, bled as ink bleeds. The paper lies in layers that hide what is behind them, with a paper grain, and a light shadow where its ink bleeds. A square that breaks away leaves the frame as one point with its own drag, drawn as a sprite that twirls away and fades.
  - [Tony, during build 146] "We are gonna export the final edge and matchsticks lines each frame to the renderer as vectors with an energy value so the renderer flaps the edge faster under turbulence and darkens the ribs touching the wing to indicate loads and stuff. Basically simplify the current view. But also leave a switch so we can see full skeleton xray. The renderer basically embellished and calligraphy styles the lines, and then we are gonna add in some vector characters animated on top coming out the windows. Also the tops of those windows should be open to the top we are gonna put critters in there and the skeleton of the plane visible through will look cooler with the 6 paper removed."
  - Claude's reading: each frame the GPU gives the renderer the lines to draw (each surface's edges and each matchstick) as vectors, each with an energy value (its load, its turbulence), and the renderer styles them: an edge flaps faster under turbulence, and a rib under the paper darkens with its load. The view draws only these lines, and a switch shows the whole frame (the x-ray). The windows' tops lose their 6 paper squares, so the frame shows through them and the critters sit in them.
  - **The paper's picture** [b147; `render/draw.wgsl`'s `paperOf`, `vsP` and `fsP`, and `render/render.js`]. The look's first build. It came before the pieces' other builds (16), because the page drew sticks only: no paper could show a hole, and no loose square could show at all.
    - Each paper square draws as two triangles on its four joints, clean white: (0.98, 0.97, 0.94), times a shade of 0.9 to 1 on its outside by the world's light, and 0.8 to 0.9 on its inside (Claude's numbers). It hides what is behind it. So a stick under the paper shows only from the paper's inside, and the frame shows through the windows and in the open trusses.
    - The rule at build 147: a square shows while its tension field still holds a share (two glued edges that meet: section 6's `paperOn`) and its four corners lie on one piece. So the picture had a hole where the lattice lost its panel, and the squares of a cut's rank went at the cut.
    - **The rule from build 148** [Tony, 2026-12-12: "they can flap with one stuck edge or more"; 5.4's "Paper that flaps"]: a square shows while one of its edges is glued. A corner whose two edges are both loose has its own place, on the sheet that the step turns on its hinge (`pap`). The page puts it from the hinge's first joint: along the hinge by its rest place there, and along the sheet's way by its rest distance from the hinge's line. So the sheet keeps its rest shape. The sheet's way blends between the two newest steps, as the joints do. Every other corner is its joint. Each triangle takes its own shade, and a fold's two triangles meet at its crease. The page reads the pieces no more: the rest places took that binding (7 of the 8 buffers that a stage may bind).
    - **From build 149** [5.4's "A loose square flies"]: a square with no glued edge shows too. Its four corners come from its own state in `pap`: its middle (from its first corner's joint), its frame and its spin. The page puts each corner by its rest place in that frame, so the square keeps its rest shape. The middle blends between the two newest steps, and the frame turns back by the spin over the rest of the step. A square at rest on the ground has its upper face as its front face, whichever side lies up. The front faces' bias then holds it in front of the ground (the eye never stands under the ground), and its shade still goes by its own outside. In the page's own picture (`tools/page_loose.js rest`), two squares set at rest by hand on open ground show from 8 places of the eye, with the outside up (245, 243, 235 of 255) and with the inside up (220, 218, 211). That needed the ground's own fix (14.4: the ground near home is its own two triangles).
    - **From build 150** [5.4's "The leave off the screen"]: a loose square that left the step shows nothing. Its hole stays until home.
    - **From build 152** [5.4's "A part can leave the step"]: a part that left the step shows nothing. The page draws no stick with the mark 64, and no square of kind 11: a square has that kind when the part holds each of its glued edges.
    - The Skeleton button (top right, under Full screen) draws the sticks alone, as every build before did. It is Tony's switch for the x-ray.
    - **A stick in the paper's own plane** [a finding]. A line a pixel wide takes its depth on the stick, up to half a pixel from the pixel's middle, and the paper takes its depth at the pixel's middle. On paper seen at a low angle that is millimeters of depth. Two first forms failed. Paper drawn half a stick's width off its joints, along each square's own normal, left a dark pixel at every joint: squares that share a joint no longer met there. Paper moved 1 mm toward the eye left every stick as a dotted line. So the corners are the joints themselves. The paper's outside draws with a depth bias toward the eye that follows its slope (2 pixels of it, and 1e-4 of the depth's range at most), and its inside with the same bias away from the eye (14.4).
    - Checks. The page test counts the paper's pixels at home: 45,412 of 354,320, and the sticks' count falls from 17,799 to 1,626. The accept test's pieces check runs the shader's own rule by its compute twin (`paperC`): on the whole plane 853 of 853 squares show their paper, and after the cut through the middle 84 show none, as the rule says from the GPU's own marks and pieces. A unit test holds `render.js`'s outsides against `frame.js`'s on three stages. `tools/page_view.js` finds the plane in the picture by its paper and its sticks: 5.10% and 5.34% of the width free, as at build 139. [b148] After the cut through the middle no square shows none now: the 84 squares that the cut crossed are bands, and they show until their halves move apart. The check holds each corner against the CPU's corners (`paperCorners`), and 5.4 has the flaps' own line.
    - Not in it yet: the brush lines, the load colors, the paper's grain and shadow, the curl and the ripple of a sheet and of a loose square (the step turns and flies flat sheets: Tony, "The visual representation will curl and ripple smoothly"), and the windows' open tops (a change of the frame).
    - **A loose corner's place at height** [a finding at build 148]. The page reads each place's high part, and it adds a loose corner's way to that place in f32. In the cruise 3000 m up, one f32 step is 0.24 mm, so a loose corner lies up to 0.2 mm from the CPU's corner (the accept test: 199 um, and each joint has the same rounding on the page already). It is less than a pixel.
    - On the S20 Ultra (build 147, 2026-12-12, two runs in the Claude app): the picture's line stood in both runs, as on the software GPU (853 of 853 squares on the whole plane, 84 with no paper after the cut through the middle, 0 squares that differ, each outside within 1.3e-7). The draw's own pass took 0.72 and 0.79 ms a frame, against 1.44 and 1.51 ms at build 146: the paper hides most of the sticks' pixels. So the GPU's usual time a step fell to 14.09 and 14.02 ms (14.75 ms at build 146). Only the pace failed. Section 6 holds the rest of the line.
    - On the S20 Ultra (build 148, 2026-12-12, two runs in the Claude app): the picture's line stood in both runs with the flaps in it. 853 squares showed, 95 flaps and 4 folds had loose corners, and 0 squares differed from the rule on the CPU. Each corner lay within 199.2 um of the CPU's (537.4 um may at 3000 m), and each outside within 2.6e-3. The draw's own pass took 0.72 ms a frame in both runs.
    - On the S20 Ultra (build 149, 2026-12-12, two runs in the Claude app): the picture's line stood in both runs with the loose squares in it. 853 squares showed, 94 flaps and 4 folds had loose corners, 3 squares were loose, and 0 squares differed from the rule on the CPU. Each corner lay within 199.1 um of the CPU's, and each outside within 3.2e-3. The draw's own pass took 0.72 ms a frame in both runs.
    - On the S20 Ultra (build 150, 2026-12-12, two runs in the Claude app): the picture's line stood in both runs with build 149's numbers. The draw's own pass took 0.72 ms a frame, and the new pass after it that says what shows 0.00 ms (5.4).

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 214 to 217, 4 passages, from "The critters draw at 2.5 times life size, and the ..." to "The flight view fills the screen with no outer frame, ..."]

#### 4.2 One valley [Tony, 2026-12-02; his world of 2026-12-18 first, and build 94's valley after it]

- **The world** [Tony, 2026-12-18: "The valley was prototypical, it's meant to be like the grand canyon, a great valley carved down with travel able desert flats around the forest valley. Occasionally stuff is up on the edges in the desert."]: one great valley, carved down through a desert, with flats on both sides that a plane can travel. The forest lies in the valley. No trees stand on the desert. [new]

- **The rim wind** [Tony]: "Wind above the valley edge blows you back to the valley beyond 5m above the ground." [new]

- **An infinite valley** [Tony]: "It's an infinite valley, we just keep going." [new]

- **Places that change the wall** [Tony]: "there will be locations that change how the generator generates the wall. Things like a narrow crevasse might shrink to just the straight narrow river, while some areas have wide river deltas carving a whole canyon over the aeons and a winding stream." And: "Sometimes the valley should ve terraced on one side, like believable hill terrace farm. We will put farmhouse locations there." [new]

- **The gravel road** [Tony]: "a gravel road next to near but not locked to the river bottom. It will tunnel through where the canyon goes too narrow. Like the crevasse portion with have the crevasse and a road tunnel." Claude's reading: the road runs near the river but straighter. It climbs onto a terrace where the floor allows, crosses the stream on a bridge, and runs in a tunnel beside a crevasse. A plane can fly through a tunnel and under a bridge, so the step needs the inside of a tube as a shape. [b202: the road and its bridges (4.7). Where a narrows leaves no room, the road cuts a shelf into the wall's foot until the step has tubes: the tunnels come later]

- **A flight's start** [Tony's call A, 2026-12-18, 11:49]: "We will put a location near like a house or something and the plane is under a tree overhanging the road." So a flight starts at rest on the gravel road, under a tree that hangs over the road, near a place such as a house. [b202: 4.7's road and start. The cruise's start 20 m over the floor is gone (Appendix A)]

- **The look of the world** [Tony, 2026-12-18, 14:55, after build 199's run: "So right now the world is a big square grid. When we are done it will be nice flowing brush lines for a perspective river and road and trees on white, yes?"]: yes. The tiles of build 199 are stand-ins, and the brush on white paper (4.1, 4.7) replaces them.

- **The floor's height** [Tony's "A, ish", 2026-12-18; it replaces 4.4's floor that follows the matchstick plane]: the ground stays fixed. In the matchstick phase the floor is mostly flat, or it falls as real terrain falls. In the paper phase (not built yet) the floor falls at the glide rate.

- **The world's scale** [Tony's call 1, 2026-12-18: "A. Yeah but put a scaler in the setting, we might 2x everything later when I test fly if it feels cramped."]: one setting in the options multiplies every size of the world (the valley, its places, the road, the trees). The plane keeps its own size. It starts at 1. [b199: a slider in the options, 0.5 to 4 (4.7). The trees and the road take it as they come]

- **The equation** [Tony: "We don't need to sim geology I just want an equation with bits that express geologically believable river valley."]. Claude's prototype (2026-12-18; Tony saw its cross sections and its plan view): the valley is a row of slices across its axis, one every 2 m. Each slice has a floor, a stream on it, and a wall on each side. Each bit comes from the geology that Claude read:
  - The wall is a stack of layers, each a height and a run. A hard layer stands as a cliff, and a soft layer lies as a slope or a bench, as in the Grand Canyon's walls (the National Park Service).
  - The floor's width grows slowly down the valley, as the drainage area to the power 0.3 (a 2022 study in Earth Surface Dynamics). Wide valleys form where the sides erode as fast as the bed cuts down (Limaye and Lamb, 2014), and in soft rock such as shale (Langston and Tucker).
  - The axis winds. The wall on a bend's outside stands steeper, and the wall on its inside lies gentler, with terraces on the gentle side (the slip-off slopes of the Kentucky River's strath terraces).
  - The stream winds on a sine-generated curve (Langbein and Leopold, 1966), its bends about 11 stream widths long (a bend's radius is 2 to 3 widths: Leopold and Wolman, 1960). An underfit stream winds on a wide floor. [b202] A bend's reach is the sine-generated curve's own (its path's wavelength / 4 times Struve's H0 of its largest turn: 13.6 m in a farm), and where the floor leaves the stream a belt narrower than that, its bends turn less (a confined stream), so they fit the belt. The bend's phase is its own sum, so a change of the stream's width changes its pace, not its place (build 199 took the phase from the path's length over the wavelength, and the stream jumped where the width changed). Where the floor narrows, the stream keeps 0.6 of its width from each wall, with a soft corner.
  - A farm's side has bench terraces: each riser 1.5 m high, and each bench as wide as the slope allows (the FAO's bench terraces: risers up to 2 m, benches of 2.5 to 5 m by hand).
  - The bed falls about 1.5 m a kilometre (the Colorado falls about 2,200 feet in 280 miles through the Grand Canyon, most of it in rapids). The rims stand 150 m to 29 km apart there.
  - Four kinds of place set the numbers: a crevasse (a deep cut a few metres wide), a farm valley (a floor of about 110 m and terraces on one side), a canyon (a stepped wall about 96 m deep over a narrow floor), and a wide valley (a floor of about 230 m with two terraces).

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 238 to 244, 7 passages, from "It is all one big valley, and it slowly grows ..." to "Later, random places to land trigger dialog and story scenes. ..."]

#### 4.3 The floor and the forest [b94 unless tagged]

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 248 to 251, 4 passages, from "A canopy with branch holes, meadows, boulders and a creek." to "A big plane has less room in the clear channel, ..."]

#### 4.4 The air [b94 unless tagged]

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 255 to 259, 5 passages, from "The wind: a gentle headwind in the canopy, which sets ..." to "Slope lift rises along the valley's sides."]

- The floor's slope (Tony, 2026-12-02):
  - While the dart flies, the floor stays as build 94 makes it. It falls 5% steeper than the reference dart's glide over the ground in the canopy headwind. The thermals carry the run, because the moves to collect parts cost speed and height. Steeper runs and flat meadows with thermals take turns. [b94]
  - While the matchstick plane flies, the floor follows the plane. It flattens while the plane holds altitude. When the bands cannot hold altitude, the floor falls away, a little less steeply than the plane sinks (build 94's 5% margin). So a plane short of bands closes on the ground slowly and must land in time. [replaced 2026-12-18: the ground stays fixed (4.2's floor's height, Appendix A)]
  - The floor never rises.

#### 4.5 Pickups [b94 unless tagged]

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 267 to 269, 3 passages, from "Pickups sit around the trees, most of them in the ..." to "Band pickups sit farther from wood as the plane grows. ..."]

#### 4.6 Later

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 273 to 275, 3 passages, from "A city level with subway vents and rooftop asphalt as ..." to "A castle that never gets closer. [Tony]"]

#### 4.7 The world builds up as a painting [Tony, 2026-12-18]

- Tony: "The ground and the world and trees build up like a Bob Ross painting, details layer on. Trees go from a fading in blob and a strike and enlarge as we approach, further brustrokes adding detail as they become more prominent features in the rendered painting frames. A smudge becomes defined moss on a crack that becomes a cleft as we fly and smash into it. The final model in the physics is some bark panels followed by some roots and the ground when we splat and fall. Only stuff we might hit enters the gpu physics sim, and only the part we will hit."

- The flow [Tony]: "the world flow is simple gen (far) then details passes as resources are available on trees close to the current flight path." The world's bound is a far line at the straight line's visible limit. As the plane advances, the canyon's slice lines make the valley, and the world links them into a ground mesh. Detail grows gradually as a tree comes near, so no hitch comes at contact.

- Trees [Tony]: "simple segmented lines in 1/3rd meter segments with a curve function on the renderer that's matched by the 3d shapes. The world handler feeds trees to the physics as lines and diameters, and the ground similarly is a simple mesh." Trees can be destroyed: weapons can clear a path, and a player shoots limbs off to reach a pickup. Build 94's tree shapes (complex branches) are good.

- Far and near [Tony]: "The world, things we fly right past, might just be sprites growing and moving past the frame with a little transform to fake like branches rotating as we pass. But ones we are close enough to hit are 3d realized at that point. We do the opposite of a perspective trick, the branches and stuff pick a depth eventually, so things close enough have enough detail to transform their branches with."

- Claude's reading (his question of 2026-12-18, answered in the chat): far away, each kind of tree is one standard sprite from a standard seed, scaled and tinted by the tree's own seed. Nearer, the tree's own seed grows its unique skeleton of 1/3 m lines, and the brush paints over it in flat strokes with a small false turn. Close, each branch picks its depth. In the flight's path, only the limbs that the plane may meet in the next 1 to 2 s go to the GPU, as lines and diameters, then bark panels, roots and the ground. Brush strokes take the place of voxels.

- The look's corrections [Tony, 2026-12-18]: "The brush doesn't draw tiles or paper squares (strokes on broken seams till the square flies free.) The wing seen from above hides the sticks and looks clean and flat unless the paper is stressed or damaged, then those lines fade or snap in as appropriate and proportionately to their physics values. The tail booms similarly are clean cut look unless you're looking at a side being pulled (the stretched side shows the rib strokes color and flourish width - like wide at the middle of the stroke) from white to black at 90% break strain and to red at 99%. Smoothly, representative of the links that will fail. The renderer is 2d3d brushed flat strokes and painted on shapes and states gathered from the physics 3d." And: "the wings overall, the outlines, are one stroke around the rectangle (parallelogram). The spars are one stroke around the rectangle. Holes are windows to what's behind them. Visible sticks are dark ish brown vector brustrokes with grain texture (if large enough in the viewport to warrant)". A stroke's split of the world into tiles serves only the CPU's work.

- **The ground's mesh in the step** [b198; Tony's call 2A, 2026-12-18: the ground as a mesh, and "The contact and draw rules have to match the physics (test a plane rolling slowly on an uneven bumpy surface.)"]:
  - The ground near home is a mesh of heights on a square grid: 64 cells of 0.25 m a side (16 m), its middle at home (Claude's numbers). Each height is its rise over the world's ground height, so a world that moves its ground moves its mesh. Outside the mesh the ground is flat at its height. The mesh is flat at home in this build. The valley's build fills it from the valley's slices and moves it with the plane.
  - Each cell splits along its diagonal from corner (i, j) to corner (i + 1, j + 1). The step's contacts (`particle/frame.wgsl`'s `meshPl`, `test/cpu_step.js`'s `touch`, both from `proc/world.js`'s `meshPlane`) and the renderer's ground (`render/render.js`) take the same triangles. So the picture is the physics.
  - A joint's ground plane: under the ground, the face of the triangle under it. Over the ground, the plane square to the way from the nearest point of the triangles in the 3 by 3 cells around it (a ridge or a corner turns the plane as a wheel rolls over it), or the face's own plane when that point lies inside a face. The heights sit in the world's uniform (1057 vec4s, 17,312 bytes in all), because a stage may bind 8 storage buffers and some stages bind 8 already.
  - **A wheel touches at its rim** [b198; the handoff of build 197]: each wheel's contacts (the ground and every capsule) stand a wheel's radius (12 mm) out from its joint. The gear counts its stance at the rims: each axle hangs a wheel's radius over the stance's floor, square to it (`proc/grow.js`). `proc/world.js`'s `sit` gives the pitch on a level floor (the design's stance, 8.5 degrees) and the lowest point with the rims.
  - A loose square rests at the mesh's height under its middle.
  - Checks: unit tests hold the plane of 3000 points against a search of every triangle near them (the largest miss 1.4e-17 m), and the start plane rolls 0.5 s down a bumpy fall on the CPU step with no rim sunk 1 mm (0.39 mm at the most). The accept test runs 8 GPU slots of the game's plane down a bumpy fall (bumps of 1.5 cm on a fall of 8 degrees, so the slope's pull meets the wheels' drag) against the CPU step, then the live roll: 3 s on the GPU at real time on the screen, with a read of its rims against the mesh every 6 slots.

- **The valley under the cruise** [b199; Tony's world (4.2), his call 2B at build 163 ("the endless flight has a ground, and the plane crashes on it") and his "A, ish" (the ground stays fixed)]:
  - `proc/valley.js` holds the valley's equation, endless: slices every 2 m, made 128 at a time (256 m) as a flight needs them, the axis and the stream running on from the chunk before. The places come from the seed: a farm first (room for the road and the house that come next), then crevasses, farms, canyons and wide valleys in shares of 15%, 30%, 30% and 25%, each 150 m to 1200 m long, blended over 160 m (Claude's numbers). A read of a height costs about 1.3 us.
  - The world is the valley, with home's lab (the tree's fork, its flat ground, the throws) on the valley's floor at its start. A cruise of the game starts 20 m over the valley's floor, 120 m down the valley, along its axis (`proc/world.js`'s VAL: Claude's numbers, times the world's scale). [b202: a flight of the game starts on the road under the tree (below). The accept test's valley line still starts 3 m over the floor] Its catch is off, so the plane crashes on the valley's ground, and the slow motion and the crash camera play as on any hit. The accept test's other cruises still start 3000 m up over home ("the sky"), so their cut parts fall clear.
  - **The ground mesh follows the plane** (proc/main.js's patchFollow and patchApply): in a cruise in the valley its middle stays within 4 m of the plane's middle, its corner moving in steps of 4 m. At a cruise's start it waits for the first answer after the start, so it moves once to the valley. Each move is an input in the log (kind 11: the corner and the mode) at the next step to record, and the page moves the mesh between two submits, before that step: on the CPU, in the GPU's world uniform (17 KB) and in the picture. So a replay moves it at the same steps, and a snapshot holds the mesh at its step (version 33: the header's words 11 to 14, with the world's scale). The valley's heights come every metre, 17 by 17 reads (about 0.4 ms), and the mesh's corners take them by straight lines between.
  - In the valley no ground lies outside the mesh in the step (`mn.z`): a part flung more than about 5 m from the plane falls through and leaves the screen. The page's own reads (the camera, the bird camera's window, the contact guess) take the valley's height there.
  - **The picture** (render/render.js's tiles): round the eye, tiles of 64 m at 4 m a cell, 4 tiles each way (576 m), at most 2 new tiles a frame, the nearest first, each with a skirt down its sides, colored by the valley's kind (water, floor, wall, cliff, bench, farm, the desert's rim) and lit by its faces: Claude's stand-ins until the painting's brush. A fog to the sky's color from 180 m to 290 m. Over the mesh's square the tiles draw nothing (`fsT`), and the mesh, with its own skirt, draws the step's own ground there. The floor's picture that followed the plane and its meter lines stay for the sky's cruises.
  - **The world's scale** [Tony's call 1A: "put a scaler in the setting, we might 2x everything later"]: one slider in the options, 0.5 to 4, evenly in its logarithm, 1 at the start. The valley reads its own sizes at the world's point divided by the scale, and multiplies its heights by it. The plane keeps its size. A new scale acts at home, since it moves the valley under a flight.
  - Checks: unit tests (the same seed makes the same valley, the scale doubles every size, a chunk's end makes no step; the patch holds the valley's heights at its metre corners and follows the plane by the rule; a cruise starts 20 m over the floor along the axis; the log finds the move). The accept test's pace flies its cruise down the valley (so the terrain and the bird camera's window are in its GPU time), and its replay from the snapshot holds the mesh's moves. A new line, the valley: the game's start plane 3 m over the floor with its engine off, live in the game's own loop, until it stops on the valley's ground.

- **The road and the start** [b202; Tony, 2026-12-18: "a gravel road next to near but not locked to the river bottom", and his call A: "the plane is under a tree overhanging the road"]:
  - `proc/valley.js` lays the road a chunk behind the stream, so its plan sees the stream's bends 256 m ahead (`lay`). Each side of the stream has a line: the channel's bank plus the gap (1.5 m) and the road's half-width (1.75 m), the farthest such point within 40 m either way (about half a bend), softened over 12 m (a Gaussian), plus up to 4 m of its own wander. It keeps 2 m inside the floor's edge where the floor has room, but never comes nearer the channel than the gap. Each limit is a soft corner over about 2 m. So the road runs past each bend's outside and does not follow each bend. In a narrows it keeps to the channel's side, and where the floor has no room it cuts a shelf into the wall's foot (about 2 m deep, at most 4 m, over about a quarter of the valley's length: the canyons and the crevasses) until the tunnels come.
  - Its side of the stream follows a slow wave (2.5 km). It keeps a side for 600 m or more, so the start's run is clear, and it changes side only where the floor's width changes by less than 0.2 m a m (not in a narrows). A change of side is a crossing (`crossing`, `sCurve`): an S of two 15 m turns and a straight at up to 56 degrees off the valley's way, from one line to the other, over a bridge where it meets the channel. In 8 seeds: 3 to 6 crossings in 20 km.
  - Its height: the floor's (the apron's near a wall, the wall's foot where it cuts into one), plus 0.15 m of gravel, followed over 20 m. The gravel is 3.5 m wide (one lane) and flat across, and its shoulders blend into the ground over 1.2 m. A bridge is a deck at the road's height over the channel. In the game's first 6 km the grade stays under 6% (a gravel road's limit: 12%), and the sharpest turn is 9.7 m. Where the valley narrows or opens fast, a turn can be as sharp as 5 m.
  - The house [Claude's stand-in]: a gable 8 m along the road and 6 m deep, 5 m from the road's edge on the side away from the stream, at station 120 (`SITE`). Its walls stand 3 m and its ridge 5.2 m over its floor. It is a block in the heights (the mesh and the tiles), with no inside.
  - The start's tree, in the step (`proc/world.js`'s `TREE` and `treeCaps`): three capsules. The trunk stands 1.2 m outside the road's edge on the house's side, 0.18 m in radius and 4.2 m tall. The limb runs from 3 m up the trunk to 3.4 m over the road's middle, 0.08 m in radius. Its tip falls to 3.1 m, 0.6 m past the far edge, 0.05 m in radius. Its 3 capsules follow the fork's 5 in the world (8 in all, the uniform's most), and they follow the world's scale.
  - A flight of the game starts at rest on the road under the limb, its nose down the road, on its gear at the sit's pitch, with its band full and its throttle at standby (`roadStart`). The player pushes the throttle up to roll down the road and take off (build 201's take-off). On the software GPU the start plane rolled 19.1 m and left the ground 3.9 s after the throttle, at 4.1 m/s.
  - The picture colors the road, a bridge and the house by kind (Claude's stand-ins until the brush).
  - All the numbers above are Claude's (`ROAD`, `SITE`, `TREE`).
  - Checks: unit tests. In 6 km the road turns no sharper than 5 m, stays flat across its gravel and under 12%, and crosses the stream on a bridge. The house stands beside it on the side away from the stream. The tree's 3 capsules follow the fork's, the plane starts at rest on the road on its gear with its nose down the road, and the tree takes the world's scale. The accept test's new start line: the game's start plane on the road, 1 s at standby, then 6 s at full lever: the roll, the take-off, and no break.

### 5. The live structure

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's line 313, "Tony's call A at build 94. This is the premise ..."]

#### 5.1 One model for every plane

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's line 317, "The dart and the matchstick plane are both live structures ..."]

- **Joint:** a point mass with a turn. The turn carries no mass. Its mass comes from the sticks and paper on it, and from the props, wheels and critters it carries. [Tony, 2026-12-08: call A at build 96]
  - **The parts that are there** [b170; Tony, 2026-12-16: "A."; `masses` in `proc/frame.js`, `masJ` in `particle/frame.wgsl`]. A joint's mass is its own weights (a prop and the hamster's wheel, a gear's wheel), half of each built stick on it, and a quarter of the paper of each square on it that is there (5.4's marks: a stick with the mark 64 is not built, a square with 255 is not there). So a part's mass comes with its build and goes with its take or its leave, and Home gives each joint the mass of home's image. A joint with nothing there keeps its mass: it is gone, or a take left it, and the pieces' search takes it out of the step. With every part built this is the design's mass. Before build 170 a joint carried the design's mass from the step in which it came, so half of each part that was not built yet sat on the built joints: the matchstick plane's start plane weighed 47.2 g in the step and 43.0 g in its parts, and the big daddy's 148.4 g against 146.4 g. A snapped or severed stick keeps its mass on its joints, and so does the paper of a square that peels loose or flies off, until the spider takes or mends it (as before build 170).

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 321 to 332, 11 passages, from "Stick: a stiff link between two joints. It stretches and ..." to "A well-designed plane feels robust, and it survives the loss ..."]

#### 5.2 Strength and breaks [new]

- Each stick and each glue joint has a strength. Each glue joint's strength scatters by a seeded random share. So the most loaded joint usually breaks first, but not always. This is Tony's break dice (build 75) on the live structure. From build 190 each build of a part rolls new dice (below: new dice for each build).

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 337 to 339, 3 passages, from "A break removes links. A repair or a grown part ..." to "A peeled edge costs its square some lift. A square ..."]

- **The breaks in build 107** [b107]:
  - A glued end breaks when it bends past its break bend: 2 sigma t / (E a), 0.0429 rad, times the end's own share. The share scatters each end's strength by a seeded random share, up to 25% either way (a play-feel number), from a hash of the stick and its end.
  - A broken end bends freely: the stick still holds its two joints apart, but the glue no longer holds the angle at that end, and the stick's twist goes with it. So a frame with broken ends folds at them like hinges, and that is the crumple. The stick's end leaving its joint (a pull or a cut) comes with the pieces.
  - **The glue's grip in pull** [b113]. [Tony's call 1B at build 112] The glue wraps each stick's end one stick width deep, so it grips the four sides and the end grain. A stick's pull lets go of its weaker glued end at the glue's strength times a^2 (4 + the end grain's share): 56.9 N, times the end's own share (42.7 to 71.1 N). Build 94's butt joint on end grain held 3.97 N. The Wood Handbook (FPL-GTR-282, chapter 10) puts end-grain butt joints at about 25% of the wood's strength along the grain, even with special techniques.
  - **A cracked end pushes only** [b113]. [Tony's call 2A at build 112] Cracked glue cannot pull, so a stick with a cracked end, from a bend or a pull, holds push only: nothing when stretched, its whole stiffness when squeezed. So a pulled end leaves its joint. The stick stays a push-only link between its joints and goes slack when they part: a freed end gets no point of its own [Tony, at build 113]. The page draws a stick with a cracked end at its own length, at most, from its glued end, aimed at the joint it left, with nothing across the gap [Tony's call 1A at build 114; b116]. A stick with both ends cracked lies at its own length, at most, in the middle between its joints, until the pieces. [Tony, at build 116] "Both ends cracked, the stick should fall away, the connection may sever or stretch as the others." So with the pieces such a stick falls away as debris, and the link between its joints may sever or stay as a slack link like the others. A stick that pushes spans its joints, so the drawing needs no number of its own. [Tony, at build 113] "Slack sticks are split at a glue root and remain attached at the free end. The structure is meant to split and fall away. These segments may remain but be invisible, and the spider can pull these to recover a falling plane segment before it breaks away."
  - A stick snaps when a contact between its joints bends it past the wood's strength: the push at the point times t (1 - t) L, against rupture a^3 / 6 (0.085 N m, from build 94's 55 MPa). A snapped stick holds nothing, and its halves stay on their joints.
  - **A stick or a wire snaps when its push along its length passes 60 N** [b186; Tony, 2026-12-16, 22:54: "A. 60N", and his "A." of 2026-12-17, 12:20; `PHYS.build.pushSnap`; `brkOf` and `breaks` in `test/cpu_step.js`, `marks` in `particle/frame.wgsl`, the World uniform's `s.x`]. The push is k (L - l) at the slot's end, the same for a glued stick and a cracked one (a cracked end holds push), with no dice. It is 60 N for a short stick, a long one and a gear wire alike (a matchstick's Euler load with both ends free to turn is 63 N). A stick that snaps this way holds nothing, as a bend's snap. A pull snaps no wood: it tests the glue's grip, as before. A unit test pushes a stick and a wire to 59 N (each holds) and 61 N (each snaps), and pulls each to 61 N (no snap).
  - A snapped stick has no body between its joints, so the tree goes through the gap [b108]. Each half has no contact: a half folds away at its glue's break moment over L / 2 (about 0.2 N), against about 7 N for the snap. A half's own contact needs a push on its joint's turn, which the contacts do not have.
  - The breaks come at the end of each slot, so a break moves its load to the links nearby in the next slot, and a crack spreads with no script.
  - Build 110 tore a paper tie when its pull per width (2 F / d on its square's diagonal d) passed the paper's strength, 700 N/m (Tony's call 1A at build 108). [Tony, at build 111] "The desired effect is that squares flex and fly away, rather than modeling surface crinkles or tears. We will assume the paper never tears. This leaves the glue the weak link of the plane." So build 112 takes the tear out, and the paper's strength leaves the tables.
  - A tie pulls along its diagonal, as build 94's two crossing ties of G t, and it never tears. It never pushes either [b118]: [Tony, at build 117] "Paper should not hold force under compression. (Diagonals till glue failure count." So a tie holds its pull until the glue on its square's edges fails (its share, as before), and a squeezed tie holds nothing (builds 96 to 117 let a tie push).
  - In the solve's matrix a one-sided link's stiffness fades to nothing over 1024 f32 ulps of its length past taut [b118]: a tie's as it slackens, a cracked stick's as it stretches. The energy and the forces stay exact: a tie pulls only past its rest length. A frame that moves as a whole keeps every tie at its rest length to within the rounding, so a sharp switch let each implementation's rounding choose its own ties to drop from the matrix (the CPU step and the lab parted by 4 µm in a hit's four slots, and with the switch two ulps past taut the software GPU still landed 129 µm from the CPU step in one slot of the contact check). The fade makes no jump, so the rounding moves the matrix by about 0.1%.
  - [Tony, at build 110] "The paper is still just glued on though. It's meant to break loose and flap around when appropriate conditions exist." So the paper's glue to the sticks lets go, and the square breaks loose and flaps. Build 110's tear through the paper's own strength is not that. The conditions are Tony's calls.
  - **The paper's peel** [b111]. [Tony, at build 110] "In real life it's the outermost layer of the paper that peels generally." And a square that peels "maintains the position of the remaining glue ready for air to flap it smoothly later." So each edge of a paper square is glued along its stick, and it peels by Kendall's peel: a pull P per width that leaves the glue at the angle a peels the edge when P (1 - cos a) reaches the peel energy.
  - The peel energy is `PHYS.build.paperPeel`, 20 J/m^2: the paper's own z-directional fracture energy, since its outer layer splits from the glued fibers. In the nip-peeling test (near 90 degrees, which measures it best: VTT, 2000 International Paper Physics Seminar), kraft handsheets with no starch or filler took 9.4 J/m^2 unbeaten, 18.6 lightly beaten and 27.0 beaten for 15 minutes (Tanaka, Hiltunen, Kettunen and Niskanen, 12th Fundamental Research Symposium, Oxford, 2001). Kozo tissue is lightly beaten long fiber with no starch or filler.
  - **The paper's grip from the glue's** [b129, Tony's call A at build 128]. The peel energy is now the glue's grip as a peel energy, the elastic energy its layer holds when its stress reaches its strength: strength^2 t / (2 E) = 30 J/m^2 (`FBF.frame.peel`), the same on the stick and on the paper (Tony at build 117: whichever is weaker, and the same glue holds both). So it follows the glue's feel strength. The paper's own splitting (`paperPeel`, 20 J/m^2, the line above) is gone. At 400 N/m across its edges a square's edge peels at 22.33 degrees (18.19 before).
  - The pull across an edge comes from the square's two ties. Each tie stands for a tension field along its diagonal, and half of each field's strips runs from this edge to a neighboring edge. Each such half pulls with its strips' stress, 2 k (l - L) / d in pull and none in push [b118], and half of that stress acts across the edge, while both of the half's edges hold.
  - **The band's peel** [b148; `particle/frame.wgsl`'s `peel`, `test/cpu_step.js`'s `peelOf`]. A band is a square that holds by two edges that face each other, and by no other: each square that a cut crosses, and a square that lost two sticks that face each other. No strip of its ties runs between edges that face each other, so its field holds nothing (the rule above stays). However, the paper still joins its two sticks. When they move apart, the paper pulls along itself, at no angle to the glue. Kendall's peel then keeps only its elastic part: the edge lets go when P^2 / (2 E t) reaches the peel energy.
    - P is the pull of the paper's most stretched line between the two edges: a diagonal (a tie's own strip, 2 k (l - L) / L) or a side from corner to corner. E t is 2 k, as in the ties' strips. So the band lets go at a stretch of sqrt(peel energy / k): 3.87% with k = 20,000 N/m and 30 J/m^2, which is 1.9 mm on a square.
    - The weaker of the two glue lines lets go. Each line has the glue's seeded scatter (5.2: 1 +- 0.25, from the same hash as a stick's glued ends: edge e is end e & 1 of the square's tie e >> 1), and its peel energy goes with the square of its share. So a line lets go at 2.9% to 4.8% of stretch, and about half of a cut's squares stay on each side. [Claude's choice, told to Tony with build 148: "Tell me if the plane must keep all of them."]
    - **The seams' dice** [b182; Tony, 2026-12-16, 21:37: "if we're scaling by glue dice, put critical fails down near 5", and at build 181's question (a snapped stick frees its paper, and each seam gets its own dice): "Both"]. Each paper seam (a square's edge on its stick) rolls its own dice (`proc/frame.js`'s `seam`, `particle/frame.wgsl`'s `seamShare`, the hash of the stick ends' scatter): the glue's scatter (1 +- 0.25), or in one seam of 20 (a d20's 1, Claude's number: `PHYS.build.glue.crit`) a critical fail at 5/7 of the glue's strength (`critShare`). A seam's peel energy goes with the square of its share, in a single edge's peel and in the band's. So a critical seam peels at (5/7)^2 = 0.51 of the usual pull, as the air's pull at 5 m/s is of its pull at 7 m/s. A snapped or severed stick already held no paper (`glued`, since build 148), so that half of "Both" stood. From build 190 the hash also reads the square's count of builds, so a square that the spider patches rolls new dice for its seams (below).
    - The band pulls on no joint before it lets go: it has no link. So the step's forces are the same with and without this rule.
    - **Its mark**: the edge's bit, and the bit 4 higher with it. The summary's count of peeled edges leaves such an edge out, so no search for the pieces starts and the CPU reads nothing: a band holds no share of its field before or after, so no link, no panel and no level changes. The step of the frame is then the same as build 147's, bit for bit, where no flap's stick breaks later.
  - The angle a lies between the paper's way from the edge (toward the far edge's middle) and the stick's glued face, which turns with the turns at the stick's glued ends. A stick with no glue left at either end turns with the paper, so its edge does not peel.
  - [Tony, at build 111] "The squares cover the outside of any face they're pasted on." So an edge peels only when its paper leaves the stick's face outward. A paper that turns the other way wraps around the stick's edge, and the glue holds it [b112].
  - A square's outside is the side where a line from its middle, square to it, meets no other paper. A square open on both sides (a wing) or closed on both (a face inside the airframe) takes the side of the squares beside it in its surface: the squares that share an edge's stick within 30 degrees. The rest face up when flat and away from the balance point when upright. On the big daddy the line decides 459 squares, their surface 272 and the rest 20 (the floor inside the box, and two squares in the middle plane), and every flat square of the wing faces up.
  - A peeled edge leaves the square's other edges glued, and a snapped stick holds none of its paper. A strip with an edge that lets go holds nothing, so each tie holds the share of its strips with both edges still glued: 1, 1/2 or 0. A square with two opposite edges loose holds nothing. The paper's mass stays at its corners until the pieces, and nothing flaps until the air comes in M2.
  - **Overspeed** [b190; Tony, 2026-12-16, 21:25: "Oh, when speed is over 7ish, we should start losing squares to overspeed", and 21:37: "A. but it should be very gradual if we're scaling by glue dice, put critical fails down near 5. And calc each seam so all have to fail for it to fly away. Very spread out, maybe a global proc cap, like a few per second"; his "A." of 2026-12-17, 20:52; `PHYS.build.overspeed`, `over` in `particle/frame.wgsl` and in `test/cpu_step.js`]:
    - **A seam's limit**: 7 m/s (`speed`, Tony's number) times the seam's dice (its share, 5.2's seams' dice). A critical seam (1 in 20) holds to 5 m/s, and the others to 5.25 to 8.75 m/s. The matchstick plane has 2,631 seams, and 143 of them are critical.
    - **The speed** is the square's own airspeed: the mean velocity of its four corners at the slot's end, less the wind. Only the plane's paper takes part (all four corners on the plane and in the step): debris keeps its paper until it leaves. Overspeed acts only while the air acts.
    - **One seam at a time**: a charge fills with each slot's game time, in whole microseconds (the slot's time in f32 times a million, rounded half to even, on the GPU and on the CPU step alike), up to 1 / cap s (`cap`: 3 a second, Claude's number from Tony's "a few per second"). When it is full, the seam most past its limit lets go (the largest airspeed over limit; the lowest seam, 4 s + e, on a tie), and the charge empties. With slots of 1/120 s that is one seam every 41 slots. The charge is the pieces' header word 8 (`pcs`), so a snapshot holds it, and home empties it.
    - **Its mark** is an ordinary peel's bit, so the summary counts it, the pieces' search starts, and `papS` flaps the square. A square flies away only when its last seam lets go (a flap strip has three seams).
    - **The kernel** `over`: one workgroup after `press` (the slot's last velocities), each thread a share of the squares, then a reduction to the one seam. One dispatch more a step (195).
    - **On the CPU step at build 190** (`tools/fly_trim.js`, the whole matchstick plane, its tail at 12 degrees from 0.5 s): a dive to about 8.5 m/s in 6 s let 14 seams go, one every 41 slots from 1.46 s (at 5.02 m/s). Each was a critical seam (5 m/s), on 13 squares, and no square flew away. The critical seams are the most past their limits at any one airspeed, so they go first. So the plane lost whole squares only after about 50 s past 5 m/s. Asked of Tony (16): the zip.
    - **The zip** [b191; Tony, 2026-12-17, 21:55: "A.", and 22:08: a whole strip holds as a whole square]. The air's pull on a square is shared by the seams that still hold it. So each seam's limit is times the square root of its square's held seams over its seams when whole (4, or 3 on a flap's strip): a square with 3 of 4 seams holds to 87%, with 2 to 71%, with 1 to 50%; a strip with 2 of 3 to 82%, with 1 to 58%. A whole part holds to 7 m/s times its dice, strips too. No new number. A seam that holds: its edge not peeled, and its stick neither snapped nor severed.
    - **The offer that Tony turned down**: the square root of the held seams over 4 for every part. A whole strip then held its critical seam only to 4.33 m/s and its weakest normal seam to 4.55 m/s. On the CPU step the start plane lost 4 strips in 10 s at full lever (4.2 to 4.6 m/s), and 2 in a gentle turn (up to 5.45 m/s).
    - **On the CPU step at build 191**: the same dive let 14 seams go. Squares 2 and 16 flew away (each lost its four seams in turn, the zip), square 17 kept one seam, and squares 135 and 136 kept loose edges. The start plane at full lever (up to 4.57 m/s) lost no seam in 10 s. In a gentle turn (up to 5.43 m/s) it lost 4 critical seams on 4 squares, one of them a strip, and no square.
  - **The paper's flag** [b192; Tony, 2026-12-17, 22:08: "Skip paper that would peel"; `over` and `poffAt` in `particle/frame.wgsl`, `over` and `O.poff` in `test/cpu_step.js`, `can` in `proc/spider.js`]:
    - **The rule**, build 189's for paper: a square that is not whole (a peeled edge, or not built), with its four corners on the plane, would peel again when one of its seams, patched now with the dice of its next build (its count + 1) and whole (no zip), would stand past its limit at the square's airspeed. No new number. With the air off no square has it.
    - **Its place**: the kernel `over` writes each square's flag at the slot's end (from the marks before that slot's seam lets go) into the marks' buffer after the counts (`mrk[2 (nS + nQ) + s]`), and the flags' count into the summary's word 35.
    - **A patch of a flagged square does nothing** (`grwS`, `buildPart`), so a patch from an old copy cannot peel again at once.
    - **The spider reads the flags** with each read of the structure (`proc/main.js`'s read stage holds them after the pieces; `F.stands.record` and `read`; her copy in `sync`), and `can` gives 0 for flagged paper: she leaves it and builds sticks and joins first. The page reads the structure again when the flags' count in the summary changes (`watch`), so she sees the paper that the plane's speed lets her patch again. The stands' part of a snapshot holds that count (the snapshot's version 32).
    - **A dive on the CPU step** with the spider on the whole plane (its tail at 12 degrees from 0.5 s to 3 s): she patched square 2 at slot 212, while it stood under its limits, and left the flagged squares until the plane slowed. At slot 595 no square stood flagged, and she patched squares 424, 388 and 136.
    - **On the CPU step** (the leave line's cut: the whole plane cut through the middle at slot 60, the lost half's leave 120 slots after its piece formed, the spider held until slot 499): the falling half flew at 7.6 to 8.5 m/s from 3 s on. From slot 524 she built 22 sticks, 10 of them with a joint (424 gone joints became 414), and no paper, while 7 to 12 squares stood flagged. On the phone at build 191 she had sent 10 squares and 1 stick in the same window, square 400 three times.
  - **New dice for each build** [b190; Tony, 2026-12-16, 21:41: "When the spider repairs stuff it should get new dice"; `cntAt` in `particle/frame.wgsl`, `O.cnt` in `test/cpu_step.js`]:
    - Each part keeps a count of its builds: a join, a mend or a paper patch adds one (`grwS`, `buildPart`). A take adds none. Home keeps the counts. The marks' buffer holds them after the marks (`mrk[nS + nQ + p]`), so a snapshot holds them (the snapshot's version 31).
    - The dice's hash reads the count: the hash's seed is the end's number, XOR the count times 0x85ebca6b. A count of 0 rolls the dice of before, so a plane with no build since its start rolls as before. A stick's count re-rolls its two glued ends, and a square's count re-rolls its four seams. A replay rolls the same.
    - The off test (5.4) rolls the dice of the stick's next build (its count + 1), since a mend rolls them.

#### 5.3 What the structure must do

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 391 to 403, 12 passages, from "Each line is a test on every stage of the ..." to "A full control stroke at 80% levers breaks nothing. At ..."]

#### 5.4 Pieces

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 407 to 570, 12 passages, from "When a break cuts the plane, a search over the ..." to "A cut part leaves by the picture [b153; `render/draw.wgsl`'s `visJ` ..."]

- **The join: a lost part grows again in its place, one part at a time** [b154, b155; `particle/frame.wgsl`'s `grwA`, `grwS` and `grwB`; `test/cpu_step.js`'s `buildPart` is their reference; `proc/mend.js` holds the order; `proc/leave.js` sends each part]. Tony on 2026-12-13: what is missing is repaired in place (9.1). Build 154 joined a whole layer of joints in one step. Tony at build 154: "You're building to fast. It's stick stick stick stick stick paper stick stick... Current is row row row". Sections 2 and 9.1 said it before ("one part at a time", 2026-12-02): the layer was Claude's drift.
  - **The part.** An input of kind 7, a join, with the number of one part: a stick k as k, a paper square s as sticks + s. The page sends it when its newest read of the structure lets a part be built (the order below). A join is a change as a leave is: the gap of 60 steps holds for both, and a leave goes first. So one part comes each half second of game time. A replay takes the log's.
  - **A stick.** A stick that is not built has the mark 64: it left with its part, or its joint came without it. With both ends on the plane, it is glued where its ends stand: no mark, and no flow in its glue's history. With one end on the plane and its other end gone, it brings that joint. The joint takes the place, the turn and the whole history of a point that is fixed to the frame of the stick's end on the plane: its place now and a slot before (through that end's turn now and a slot before), its velocities there (the end's own, and its turn's rate across the stick), the turn and its last step. So BDF2 predicts the new joint as it predicts the stick's other end, and no jolt comes with it. The joint's other sticks are not built yet: they are severed, and they do not show. So what shows is what holds.
  - **A flap spar's join** [b168; `flapJoin` in `particle/frame.wgsl` and in `test/cpu_step.js`]. A flap's angle turns a spar's rest way at its root end (9.3). So a spar that brings its tip places the tip along that turned way, and the tip takes the root's turn turned by the same angle. Neither glued end starts bent. Before build 168 the tip stood straight out from its root. On a lopsided plane the fins stand at 10 degrees, so a new fin spar started with a bend of 10 degrees at its root and cracked at once (a glued end cracks at about 1.6 degrees). The tail's and the wing's spars started 1 to 3 degrees bent. The join reads the slot's angle, so `grwA` binds the squares' table (`sqr`), where the flap words sit, and `flapEnds` reads a spar's flap through the same three functions (`flapWord`, `flapRow`, `flapCS`). A spar whose tip stands on the plane and whose root is new would stand along the tip's own way, with its root turned back. No design has one, since a spar's tip holds only its spar.
  - **A paper square.** A square whose four corners stand on the plane and whose sticks all hold is whole in its place. Paper of that square that still flies goes: the repair takes the square's place back (Tony). A square on joints that never left is mended the same way when its paper is off.
  - **The order** (`proc/mend.js`, on the page, from the newest read):
    1. A ready paper square. So a cell takes its paper as soon as its sticks stand.
    2. A stick that is not built between two joints of the plane. So a new joint takes its other sticks before the next joint comes.
    3. A stick that brings a joint. The joint with the most neighbors on the plane goes first.
    - Of several, the part nearest to the part built last goes first (by the parts' middles at rest). So the work stays in one place and moves on from there: stick, stick, stick, paper. The order is no part of the flight's state.
  - **The time that one part takes** [Claude's number, for Tony to judge: 9.1]: the gap, half a second of game time. The big daddy's half is 1049 sticks and 386 squares, so it takes about 12 minutes of game time.
  - **Three kernels, and only in a step that names a part** (`E.grw`, as the leave's kernel). `grwA`, a thread a joint: the one joint that the stick brings takes its place and its history, and the value 2 in its word of the gone table (it joins in this step). It reads only the stick's end on the plane, so no thread reads what another writes. `grwS`, a thread for each stick and each square: the stick's mark and its glue's history, the joint's other sticks, and the joint's squares that left with its part (every edge loose). Or the paper square. `grwB`: the joint is in the step and on the plane. One thread raises the generation, so the CPU reads the structure, and it starts the pieces' search again (below). No kernel of a step without a join changes, so a flight with no join is build 153's, bit for bit.
  - **The search starts again at each join** [b155, a finding on the CPU step]. The pieces' search starts when the marks' counts change. A break only adds marks, so the counts see every break. A join takes marks away too: a joint that comes severs its sticks to the joints that are still gone and mends one, and the counts can stay as they were. A search that ran on then held labels from before the join. A gone part's label is its least joint. When that joint came back it took the plane's label, and in the search's next round every joint that was still gone took it too. The plane's rigid fit then held joints that stood where they left, hundreds of meters away, and the glue cracked all over the plane within three slots. The mend: `grwB` writes a count that no summary gives (`pcs`'s header word 3), so `pieA` starts the search again after the step. Build 154's layer had the same gap, and its tests did not show it.
    - What Claude read wrongly first: that a joint on one stick swings on its glue, so that the sticks which come later do not fit. Two builds of the rule went that way before the measurement. With the search mended, the plain rule above holds every stick within 1.1 um of its length.
  - **The coarse correction is off while parts are built** [b155, a finding on the CPU step; not mended yet: 16]. The levels that act were made before the join. A joint that comes back sits there in a cell with joints that are still gone, and those stand far away. The coarse correction then moves gone joints, the energy rises, and the line search takes no step: for the whole plane, in every slot (32 of 1716 slots took a coarse step while the little box's half grew again). New levels act 360 steps after a read, and the newest ask takes the place of one that waits. With a part each 60 steps no levels act until the work ends. Build 155 holds a levels' job back for 90 steps after its read, so the page's thread does not spend its share on jobs that never end.
    - What it costs. The sweep alone solves the plane. In free fall with a spin of 2 rad/s that is enough: the little box's half grew again with no break. With a spin of 6 rad/s (2.75 g at the tail) the last stick of the tail's loop met a gap of 0.58 mm between its ends, which the load had opened between the two sides. The sweep alone moved the gap to the next stick, and the glue cracked.
    - With every joint in the step and the design's levels, the same closing is nothing: a stick glued across a gap of 0.195 mm at that load stands within 4.3 um of its length after one slot, both coarse steps at full length, no crack.
    - So the next build keeps the coarse correction alive while the plane is built: joints that the acting levels do not know stay out of it, and the levels follow the work (an ask that waits stays, and the newer reads wait behind it as one).
  - **What follows by itself:** the CPU's read, and the lattice's job, which gives the panels of the joined squares their group again.
  - **What stays as it was** [limits of this build]:
    - A part that is cut off and still in the step does not grow again: its joints are not gone. It leaves first (build 153), so a part that stays in view is never mended.
    - A cracked or snapped stick between two joints that never left is not mended yet (a hole's mend).
    - A joint's mass is the design's, as before.
    - The whole plane cut in half does not fly well while its half grows again: the auto trim is not built.
  - **Numbers** [`test/unit.js`, the little box with a spin of 2 rad/s in free fall, its right wing cut at 334 mm; 83 of 83]: Two parts with 62 joints leave. Then 159 parts, 2 slots apart: 123 sticks (62 of them bring a joint) and 36 paper squares. The first 40: 26 sticks, then a paper square after each two sticks. The work moves 44 mm from part to part in the mean. No stick from the plane to a joint that is still gone holds anything, and no stick of the plane holds without a show. A new joint's velocity after its first slot is its stick's other end's within 0.0099 m/s, less the spin across the stick. In 13 joins the marks' counts stayed as they were, and the search started again after each of 153 parts that came while it was at rest. The largest stretch of a stick that holds, on the way, is 1.1e-5 of its length (the whole box under its spin: 1.3e-5). No stick breaks. At the end no joint is gone, no mark stays, every square is whole, and the box is one piece. Without the search's new start the same test fails (136 of 154).
    - The whole half [a lab's script, not kept: the little box cut in half, 293 joints]: 858 parts, no break, every stick within 1.1 um of its length, the plane whole at the end.
  - **On the software GPU** [the accept test's pieces check, after the part's leave]: slots more, each from the CPU step's state and each with one part from the order: sticks until one brought a joint and one closed between two joints of the plane, then a paper square (a whole square of the plane with its paper peeled for that slot, when the order gave none). On the big daddy: stick 1650 brings a joint, stick 1651 closes, and square 40 is mended. The GPU's places end within 0.031 um of the CPU step's, and the gone joints, the marks, the pieces, the paper's kinds and the generation are the CPU step's.
  - **In the page's own loop** [`tools/page_loose.js part short`, the lab's own numbers]: With the lab's own grace of 24 steps and gap of 20, the cut at step 30, and from step 50 a view in which no joint shows. Build 153's clauses are right as before: the kernels at step 46 show 834 of the 1098 joints and 0 differ, the leaves go at steps 76 and 96, 500 joints are gone, and the lattice with 1 group acts at step 154. The levels: no new job since step 46, and the structure as the levels read it is the same. From step 184 on the page sent 6 parts, one at a time, at steps 189, 209, 229, 249, 273 and 298: the sticks 1110, 1128, 1129, 1112, 1114 and 1130. At step 322 all 6 are whole on the plane, 3 of the 500 gone joints came with them, no stick with a gone joint shows, no stick of the plane holds without a show, and no stick holds a gone joint to the plane. A replay from the snapshot at step 48, with the log's inputs alone, gives the same state and the same 274 summaries. After the Home button no joint is gone. No page error. The run took 870 s. The run before it, on the build before the key's mend, said "the levels: 1 new jobs" (5.4, "No new levels").
  - **Its cost**: no dispatch more in a step with no leave (211). The leave's step has one more. The pieces' table grows by a word a joint (4,392 bytes on the big daddy), so the snapshot's version is 22.

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 600 to 630, 2 passages, from "The pieces on the GPU [b137; `particle/frame.wgsl`'s `pieA` to `pieH`; ..." to "The split plane flies itself together [Tony, at build 137, ..."]

- **Build 156: the plane that is not whole at home, the mend of a damaged stick, and the levels that follow the work** [b156; `proc/grown.js`, `proc/spider.js`, `proc/lvjob.js`, `proc/levels.js`; `particle/frame.wgsl`'s `pre`, `pieH`, `airH`, `papS`, `grwS`, `prolong0`].
  - **Home's image.** A joint that is not built is a gone joint, as a joint of a part that left the step (build 152). So the plane that starts small (9.1) is the plane as it would stand after its outer parts left. `proc/grown.js`'s `image` makes that state, and the engine keeps it in one read-only table, `hom`. In a step that takes the plane home (home, a throw, a set) `pre` writes the image's marks, `pieH` its pieces, its gone joints and its header, and `airH` its lattice (the table holds the lattice's order and groups, and `amp` its solved form). With no image the table is all zeros, and that is the whole plane: one path, and the accept test's flights of the whole plane are build 155's, number for number.
    - The image's marks: a stick between two joints that are not built 64; a stick with one such joint 96 (it holds nothing and shows nothing, as the join leaves a new joint's other sticks); a paper square with a corner that is not built 255 (`Q_NONE`: no paper is there, `papS` gives it the kind 11 as a square that left, and no edge of it counts as peeled). The join now writes 255, not 15, for a square at a joint that comes, so the status line counts only real peels.
    - The image's pieces are the search's own (each joint's least joint through live links), and its header holds the marks' counts, so no search starts at home. A joint of the image that is not built stands still where the pose puts it.
    - The page keeps the same image for `proc/stands.js` (generation 0 is the plane as home makes it), and home's values in `proc/lvjob.js` are the image's levels and lattice, made once at load (`base`).
    - Home makes the start plane again: what the spider built in a flight is not kept across home. [Claude's reading for this build; Tony's call: 16.]
  - **The mend of a damaged stick** [Tony, 2026-12-14, of build 155's order: "the structure gets covered over emergency like then tweaked and fixed later on the damaged but holding spars"]. Build 155 mended no stick that stood on the plane with a cracked end, a snap or a severed tack. From build 156 the join mends it where its ends stand: no mark, and no flow in its glue's history (`grwS`, `test/cpu_step.js`'s `buildPart`). The spider takes such sticks last in their ring (9.1), and a stick that cracks again under its load counts a ring later each time.
  - **The mend's jolt** [a finding after build 188; Tony, 2026-12-17, 15:27: "Is this what's causing my tails to stay crooked and the spider keeps repairing nothing or the same thing over and over at the tail?" The lab's scripts are in the session's scratch: `view/cut_spider.js`, and the study of A in `b189a`]:
    - **The phone's run of build 188**: after the cut the spider sent 24 parts, all at the first hull's tail (the fin, the keel, the tailplane's inner sticks, a gear wire and the crew box's rear sticks next to the fin), and 6 of them were cracked again at the end. So she never reached the lost half, and the part's leave line failed (14.4).
    - **On the CPU step** (a cruise of the whole plane with the same 23 sticks cracked at both ends after slot 60): while she mends the keel and the tail, the fin's cracked sticks let the fin tilt under its load. Its posts turn 3 degrees off their joints in 0.25 s, 20 degrees in 1.25 s and 46 degrees in 6 s. A cracked end also lets its stick pull out of the glue, against the tack alone: the fin's front post (stick 1470) stood 3.75 mm long.
    - **The jolt**: a mend gives the stick its glue at the design's angle and length. So the mend of post 1470 started 41 degrees off and with a pull of 814 N. In the next slot it cracked again, with the 8 other sticks at its lower joint (joint 277), and 4 of those were her own earlier mends. Of her 9 mends on tilted fin sticks, 5 cracked again in the next slot and 6 cracked other sticks at that joint. From 4 s to 6.5 s she built 12 parts, and the plane's cracked glued ends rose from 14 to 22.
    - **A study of Tony's A of 15:45** (the glue starts where the stick stands, and its rest returns to the design's at the spider's pace: a set at each end, the twist and the length, each shrinking at a pace in degrees a second): no mend jolts, no stick around a mend cracks, and the hull's mends hold. But the fin still cracks again while it straightens, at every pace tried (60, 20 and 10 degrees a second, with or without a stop while the glue is loaded). Each stick's own way back to the design does not fit its neighbors' ways when a part twisted as a whole: the fin's front post stood 41 degrees off, its other posts 14 and 16. Even with every stick of the tail glued at once where it stands and straightened together over 1 s or over 3 s, the bend at the front post's foot grew 0.07 degrees a slot and the posts cracked within 20 to 100 slots.
    - Asked of Tony (16). His A of 16:39: she rebuilds such a part (the next item, build 189). The study's sets are not in the sources.
  - **A stick too far off its design to glue** [build 189; Tony, 2026-12-17, 16:39: "A.", she rebuilds a part that bent as a whole; `offs` in `particle/frame.wgsl` and in `test/cpu_step.js`, `offTest` in the CPU step, `can` and `plan` in `proc/spider.js`]:
    - **The rule is the step's own test, with no new number** (from build 190 with the dice of the stick's next build: 5.2). A stick that is not whole (damaged, or not built) and has both joints in the step stands too far off its design when, glued at the design's angle and length, it would break at once: the bend at one end past that end's break bend, its twist past the smaller of the two, its pull past its grip, or its push past 60 N (5.2).
    - **The mark 128** (`B_OFF`). The kernel `offs` runs at each slot's end, after `marks`. It gives such a stick the mark 128, and it takes the mark from a stick that stands within its limits again. A whole stick and a stick with a gone joint have no 128. The bit is free in a stick's mark (the levels' key masks it already). A square keeps its own bits.
    - **A build of a marked stick does nothing** (`grwS`, `buildPart`), a mend or a new stick, so no build can jolt, even when the spider's copy of the marks is old. A build of a stick within its limits works as before: its glue at the design's angle and length.
    - **The spider takes a damaged one off** (`can` gives 4, the take in `plan`). First she takes each paper square glued on it (a square with an edge on the stick that is not peeled), and then the stick. Each take is the input kind 8, at the step where her walk and the part's work end (0.2 s for a stick, 0.1 s for a square), and it costs her no load. A take sits in a mend's place in the order (9.1). She lays no paper on a marked stick.
    - **A new stick with the mark waits** (`can` gives 0) until its joints stand within its limits again, or until one of them goes. A stick that she took off is a new stick from then on, so she cannot build it again between the same crooked joints. In a 20 s growth flight on the CPU step with no crash, 1 or 2 new sticks waited between 8.5 s and 9.5 s, each for less than 1.5 s, and none at any other time. Before build 189 she built such a stick at once, and its glue started past its limits.
    - **The joint comes back at its design place**: once a joint has lost all of its sticks, it goes (the pieces' search), and her usual order brings it back later at its design place, as in the growth (the join). So a part that bent as a whole comes back straight, at the cost of more parts and more time after a crash. A small damage still gets a plain mend.
    - **On the CPU step** (the jolt's cruise: the same 23 sticks cracked at both ends at slot 60, and a part's leave 120 slots after a piece forms, as the screen would give it): she mended 16 small damages and sent 13 takes: 6 squares, then 7 of the fin's sticks (one of these was no longer on the plane, so its take did nothing). The fin's top came off as two pieces (3 and 9 joints), which left at slots 784 and 809. Then she built the fin again: at slot 1260 (10.5 s) none of the 23 sticks was cracked, the largest bend off the design was 0.04 degrees, and no glued end of the plane was cracked. Nothing cracked again after the 23 cracks by hand.
    - **A limit**: the fin waits for its part's leave. A piece that stays in view (on the ground) does not leave, so its joints do not come back, and the part stays off.
  - **The coarse correction while parts are built** (build 155's finding above, mended in most of the slots):
    1. The levels' job gives a joint that is not in the step no cell. No kernel changed for that: a joint with no live stick had no leaf already. With the start plane's own levels the coarse correction takes its whole length in every slot (the CPU step, 3 s of flight).
    2. The levels hold one rigid row for each joint that is not built yet, from the leaf that the growth reaches it from (`proc/levels.js`'s `att`: breadth first through the sticks from the joints with a leaf). The rows join the maps to and from the joints after the levels' matrices are made. So a joint that came since the levels' read moves rigidly with its leaf, and `prolong0` gives a joint that is still gone no correction (the one kernel change of this part). Without the rows a joint with no leaf stood still while its neighbors moved, the new stick stretched, and the line search took no step in 178 of 200 coarse steps.
    - **Build 166: no gradient from a gone joint either** [`restrict0` in `particle/frame.wgsl`, `coarse` in `test/cpu_step.js`]. On the matchstick plane the accept test's growth line parted the GPU from the CPU step by up to 27 um at the right wing's strip tips, where the one hull's stayed within 1.1 um. The air, the levels' f32 rounding, the line search and the colors were each ruled out. The GPU agreed within 0.51 um when the CPU step's home state was uploaded to it, so the set's f32 rounding (3e-8 m at most) set it off, and the plane of hulls was about 60 times as sensitive to that rounding as the one hull. A jitter of 3e-8 m on the gone joints alone moved the plane 3.5 um, and on the built joints alone 0.115 um. The leak came in at the coarse correction (4.6 um after its first round, 13.8 um after its second): `restrict0` took a gone joint's own small gradient (1.2e-7 at most, such as at the second hull's prop joint) into the levels through its rigid row, while `prolong0` gave it no correction back. From build 166 the restriction skips a gone joint too, on the GPU and in the CPU step. Then the same jitter on the gone joints moves no built joint (a unit test: 0.0000 um, where build 165's correction gave 13.7 um), and the growth line on the matchstick plane stands within 1.3 um in every slot.
    3. The levels follow the work (`proc/lvjob.js`): an ask that waits stays, and the newest read waits behind it. When the ask acts, the read behind it becomes the ask and acts one delay later (360 steps for the levels, 48 for the lattice). The key holds the mark 64 and the gone joints, so a part that leaves or comes asks for new levels. Build 155's wait of 90 steps and its carry of a job are gone. The snapshot's part holds the read behind (version 24).
    - What is left: the levels' matrices do not hold the parts that came since their read, so the correction is not exact for them. On the CPU step with the spider at her own pace, the coarse correction's mean length was 0.65 of the whole in the first minute of the growth, and 0.58 in the ring of the outer engines. It comes in stretches: half a second with every step at full length, then half a second with none, after several joints came on one leaf's edge. Build 155's rule gave 0.03. One glued end cracked in those flights under the last order (9.1).
  - **Numbers** [`test/unit.js`, 24 of 24; the accept test's clause "the growth"; `tools/page_play.js`]: the start plane's image is 696 of 1098 joints, 1377 sticks and 593 squares, 148.4 g, with 776 sticks not built, 36 at the edge and 260 squares. On the software GPU the set leaves the image word for word, and 5 slots (the set, two of flight, a stick with its joint, flight with the new joint) stand within 6.4 um of the CPU step, one joint past 5 um (the new joint on its one stick).

- **Build 158: a part comes off** [b158; `particle/frame.wgsl`'s `grwS`, `pieG` and `grwB`; `test/cpu_step.js`'s `takePart` and `searchStep`; Tony, 2026-12-15: "reconfigured one piece at a time after its been broken, then built again", and his "A" for the growth past the one prop (9.1)].
  - **The input.** Kind 8 in the log is a take, with the part's number as a join has it (a stick k as k, a paper square s as sticks + s). A step's word 27 holds that number plus 1, while the air acts. A step with a take builds none.
  - **A stick.** A stick of the plane with both of its ends on the plane and no paper on it is not built from that step on. Its mark is 96, as the sticks that a new joint's arrival leaves. Paper lies on a stick where a square's edge on it is not peeled. So the paper comes off first, and a take of a stick under paper does nothing.
  - **A paper square** that is there has no paper from that step on: the mark 255, and `papS` gives it the kind 11 at the slot's end. It holds no flow in its own slot.
  - **A joint.** An end with no built stick left stays in the step until the pieces' search ends, which starts again at the take. It is a piece of its own then, and `pieG` takes it out of the step: gone, where it stands, with no motion and no history, as a joint of a part that left. `pieG` runs with the search's end kernels in every step and returns at once when no search ends. Its rule is wider than the take: a joint that is a piece of its own with no built stick is no part of the structure. A joint whose sticks all snapped keeps them, so it stays.
  - **Why the joint does not go in the take's own step** [Claude's first form, which the CPU step showed wrong]. The plane's label is its least joint, and the growth's newest joints on the left wing are the least. With that joint gone and the plane's label still on it, the plane's fit ran about a joint that stood still, and 60 sticks cracked in 4 slots. At the search's end the joint has its own label, and the plane has its new one.
  - **What follows a take**: the generation goes up, the CPU reads the structure, and new levels and a new lattice act their delays later, as after a join. The joint's mass leaves the plane with the joint. A stick's own mass stays on its two joints while they stand (9.1's known limit: a joint's mass is the design's).
  - **Numbers** [`test/unit.js`, the accept test's growth line, `tools/page_take.js`]. On the CPU step a take of the stick that brought joint 78 gives the plane the label 84 one step later, with no cracked end and the coarse correction at its whole length. On the software GPU each slot stands within 1.6 um of the CPU step (a stick under paper, a square that comes off, a stick that comes off, three slots of flight), on the big daddy and on the one prop, with 0 marks, pieces, gone joints and kinds that differ. The joint goes 1 slot after its stick on the big daddy and 3 slots after it on the one prop. In the page's own loop 120 parts come off the whole one prop, one a step (92 sticks and 28 squares): 44 joints go with them, no stick is damaged, and the plane goes from 87.33 to 80.16 g and flies on at 3.6 m/s.
  - **A finding on the accept test's own mirror.** The growth line's CPU step took the air's forces before a join, and the GPU's step takes them after it. That order was the cause of build 156's one joint past 5 um at a join (6.4 um here, 6.5 um on the phone). With the part's change first, the same slot stands within 0.7 um here.
  - Nothing in play sends a take yet. The spider's use of it is the next work (16).

#### 5.5 Contacts

- The ground: each joint and wheel against the terrain. A touch bounces, and a hard touch can break the frame. [b94] [b198: the terrain is a mesh of triangles in the step, and a wheel touches at its rim (4.7)]

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 674 to 680, 7 passages, from "Trees: trunks and branches as capsules. A branch can hit ..." to "Friction [b104]: Coulomb's, with build 94's friction (0.5), on each ..."]

- **The gear's friction** [b176; Tony, 2026-12-16, 19:25: "A." (a steeper stance), with Claude's order: the wheels roll first. `frOf` and `tterm` in `test/cpu_step.js`, `touchJ`, `rollWay` and `tterm` in `particle/frame.wgsl`, `gearKind` in `proc/frame.js`. The numbers are build 94's]:
  - A wheel rolls along its hull with build 94's rolling friction (`PHYS.course.wheel`, 0.08: a small wheel on short grass) and grips across it with the frame's (0.5). The two parts act apart, as on build 94's wheel, and each rounds off below the slide speed as the frame's friction does.
  - A wheel's rolling way is n x its axle. The axle is the design's span way, turned as the wheel's joint at the slot's start and laid on the contact's plane. So a wheel that a crash knocks askew rolls askew. A wheel whose axle stands square to the plane lies on its face, and it grips as the frame.
  - The tail's pin drags at half the frame's friction (build 94: "the pin skids, at half the frame's friction (Tony: roll better)").
  - Every other joint, and a stick's point on a capsule, grips with the frame's friction, as before.
  - Build 94's wheel also took its engine's state: 0.03 while its engine ran, and 0.4 (a brake) while its engine stood. Build 176 does not (asked of Tony, 16).
  - On the GPU, `touchJ` writes each joint's two frictions beside its planes, and each plane's rolling way in the plane's own pair of directions (`tangents`). A joint's kind comes from the gear words in `sqr`: 2 bits a joint, between the flap words and the spars' rows (`sqrAt` in `particle/engine.js`; the renderer takes the rows' place from it).

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's line 688, "Where contacts come from [b104]: each slot finds them on ..."]

- **The floor's reach** [b180; Tony, 2026-12-17, 00:19: "A." `touch`, `step` in `test/cpu_step.js`; `touchJ`, `touchS` and `tdecide` at D.a.x 2, and `tdecide`'s slot in `particle/frame.wgsl`; the round's search in `particle/engine.js`'s list]:
  - **The finding** (build 179, 9.6): a slot found its contacts on each joint's free move alone. In the whole plane's 10 m/s nosedive a heavy joint (2.4 g) bounced up, 2.06 mm over the floor, just past the 2 mm margin, so the slot of h right after the impact's substeps found no contact at all, and the solve drove the joint 37 mm into the floor at -8 m/s. The next slots threw it back with some 60 J.
  - **The search again after each round**: after each of the solve's two rounds the slot searches its contacts again, on the free move and on the solve's own move so far (from the slot's start to the solve's places), both. A joint that the solve drives into a plane that its free move missed meets that plane in the rounds after, and its point's stop at the slot's end. The slot keeps its time and its kind. A new contact starts with no push (it was over its plane at the slot's start), so it adds no friction.
  - **A slot's time grows back gradually**: after an impact's substeps, a slot's time is at most twice the slot's before (h / 2^(j - 1) after h / 2^j), until it is h again. A crash leaves the frame ringing on the impact's own time, and the slot of h right after a slot of h / 32 let the solve move a joint 55 mm past its free move. This rides on the impact's rule (build 122): a slot is the shorter of the two.
  - **What the lab measured** (the CPU step): the whole plane at 10 m/s straight down from 5 mm: the deepest joint 5.30 mm under the floor (37 mm before), 1894 glued ends, 18 pieces, the energy's largest rise in a call 110 mJ (62 J before); from 9 mm, 5.14 mm and 217 mJ (36 mm and 59 J at build 178). The start plane's hits lost most of their energy's rise: 10 m/s straight down 0.63 mJ (57 mJ), 5 m/s at 45 degrees 0.11 mJ (12 mJ). They break somewhat more at 45 degrees (10 m/s: 79 glued ends, 37 before), and the whole plane at 5 m/s straight down 1031 (1013).

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's line 694, "The glue's break bend [b104]: 2 sigma t / (E ..."]

- **The crumpled plane slides** [a finding at b182; Tony at build 181: "One test ran long slipping across the floor slowly so didn't detect as stopped"]. On the CPU step (the GPU's contacts match it, 5.7), the whole matchstick plane splatted nose first at 10 m/s comes to lie on the floor and slides on. With no slow motion its balance point still moves at 1.0 m/s 3 s after the hit, and it loses 0.04 m/s a second, where the floor's friction (0.5) would stop it in a fifth of a second. Its 39 contacts push with 0.53 N at the slots' start and at their end, a quarter of its 2.01 N weight, and the friction takes its push from those. The pressed points' stop adds no push there. With 8 rounds of the solve in place of 2, the pushes fall to 0.05 N, and the plane slides as fast. The start plane at rest on its gear pushes with its whole weight (0.429 N of 0.429 N). So the crumpled plane's weight reaches the floor some way that the contacts' springs do not carry, and the friction misses that share. Not yet found. [Found at build 183: the next entry.]

- **Where the weight went, and the end's rigid correction** [b183; Tony, 2026-12-17, 07:55: "A" (the slide: find where the crushed plane's weight goes, and fix the push that friction uses, so that every crash comes to rest). 5.7 holds the solver's side]:
  - **The finding**: the weight went nowhere. The solve stopped short of it. After the solve's 2 rounds the objective's vertical gradient, summed over the crumpled plane, was 1.95 N of its 2.01 N weight: the solve had not converged, and the floor's springs held only what the sweeps had pressed into them. The coarse correction is the step's one way to move the whole plane at once, and in the crumpled plane its line search refused it in every round (lengths 0 and 0). Its levels hold the frame's rest stiffness, so at length 1 the sticks' energy rose 0.363 J (86 to 88 sticks rose more than 1 mJ each, intact sticks among them), where the gradient promised a fall of only 5.6e-4 J. A cap of 64 contacts in place of 16, and levels made again for the structure as it stands, both left it refused. The sweeps move a joint at a time, so the plane sank onto its springs at the sweeps' pace, and the friction took its push from those springs.
  - **The mend**: after the final sweep the solve moves the plane as one rigid body to the least objective over rigid moves (a shift and a turn about its middle): the inertia's pull, every other term's force on the rigid move as the slot's gradient gives it, and each contact's push and friction at its moved point (`tterm`), by 8 Newton steps with the friction's secant stiffness, as the start's rigid stop does (5.7). The move takes the longest length of 1 to 1/16 that does not raise the objective. So the crumpled plane rests on its springs with its whole weight within a few slots, and the friction holds on its whole push.
  - **What the lab measured** (the CPU step, the whole plane splatted nose first at 10 m/s, no air): the balance point at 0.017 m/s 1.25 s after the hit and 0.002 m/s at 1.5 s, with its contacts pushing its whole weight (build 182: 1.0 m/s 3 s after the hit). The start plane set on its gear 0.5 mm over the floor, with every coarse correction refused, rests on the floor's springs with its whole weight by its tenth slot (a unit test). The rigid move after each round as well as at the end rested as fast, so build 183 moves it at the end only.

- **The floor's height on the GPU** [b183; Claude's mend, found by the accept test's check of the rigid correction]: `touchJ` took a joint's height over the floor at the slot's start from its place as one f32 vector. So the height held the f32 rounding of a place 0.49 m under the middle (up to 3e-8 m), while the CPU step held the floor's height in f64. Times the floor's stiffness, each wheel's push stood about 1 mN off the CPU step's, and on the wheels the end's rigid correction turned that into a rigid move up to 30% off the CPU step's on the same places (0.55 um of 1.86 um). Now the height comes from the place's high and low parts, (high - floor) + low, where the subtraction is exact. The scene's numbers (the floor, each capsule's ends and radius) are f32 at their source (`proc/world.js`'s `make`), so the CPU step and the GPU push from the same surfaces. The wheels' rigid moves now stand about 1 nm from the CPU step's (0.55 um before).

- **The tree's contact heights** [a finding at build 183]: a joint's or a stick's point's height over a capsule still comes from f32 places (`touchJ`, `touchS`), with some 3e-8 to 1e-7 m of rounding. The tree's stiffness (827 kN/m) makes that 0.02 to 0.08 N a contact. On the CPU step a 1e-7 m shift of the tree's surface moves the tree hit's slot 8 by up to 6 um, and slot 1 by 0.2 um. The tree hit's slot 8 shows it in the rigid move (7 nm off the CPU step's 267 nm, past the check's 1%). The tree hit's first slot keeps build 180's gap from the coarse correction's f32 in a hit (32 um after round 1 on the software GPU, 357 um at the farthest joint at the end; build 182: 353 um at 6 joints), and the rigid correction now carries a share of it to the whole plane (340 joints past 5 um). Asked of Tony with build 183 (16). [b184, Tony's A of 10:43] `touchJ` and `touchS` now take a height over a capsule from the place's way from the capsule's start, from its high and low parts (`fromCap`), less its nearest point on the axis (`capRel`). So it holds the f32 rounding of a few cm (some 2e-9 m on the arms, 2 mN at the tree's stiffness). The tree hit's rigid moves now stand within 0.001 um of the CPU step's. The first slot's gap was not the heights: 5.7's finding at build 184.

#### 5.6 The body frame [new]

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 706 to 712, 6 passages, from "The game still needs the plane's place, attitude and rates. ..." to "When the balance point moves, the camera's anchor keeps its ..."]

#### 5.7 The solver [new]

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 716 to 739, 20 passages, from "One fixed step in game time. On one device, the ..." to "On the S20 Ultra (build 105): the first run passed ..."]

- **The breaks in the step** [b107]: at a slot's end, the kernel `marks` breaks each glued end past its break bend and snaps each stick that its contact bends past the wood's strength, into the breaks' buffer (mrk). At the next slot's start, `glue0` copies each stick's breaks into the step's glue, so every kernel's link terms leave out a broken end's glue, the twist, and all of a snapped stick. The kernel `touchS` reads the breaks too, so a snapped stick makes no contact [b108]. From build 110 the breaks' buffer holds every link: `marks` tears each paper tie past the paper's strength, `glue0` copies a tie's tear into the step's glue, and the summary's word 16 counts the torn ties (20 words a summary). The CPU step does the same, and in a hit's first 8 slots the GPU and the CPU step break the same ends and snap the same sticks. From build 111 each paper square's peeled edges follow in the breaks' buffer (bit e: edge e, from corner e to corner e + 1). `glue0` gives each tie its share of its square for the slot, and `marks` peels each square's edges at the slot's end from the breaks at the slot's start. From build 112 the paper never tears, so the breaks' buffer holds each stick's breaks and then each square's peeled edges (a tie has none), and the summary's words 16 and 17 count the peeled edges and the squares with one. From build 113 `marks` lets go of a stick's weaker glued end when its pull passes the glue's grip (bit 3 or 4 marks it for the counts), and the summary's word 18 counts the ends that let go in pull.

- **The resting plane** [b106]: on the GPU the plane at home drifted (237 µm in 2 s, at 0.17 mm/s) and turned (310 µrad/s after 2 s), and the CPU step (f64) did not move at all. The end's fit took its shift and its turn from sums of places about joint 0 (up to a meter) in f32, and their rounding leaked momentum each step. Now the fit sums each joint's move to its prediction: the shift is the moves' center, and the turn comes from the moves' moments, beside the shape's own symmetric moments, which add exactly nothing to the turn's first step. In 120 steps at home on SwiftShader the middle moves 0.11 µm and the largest joint 0.5 µm, against 62 µm and 38 µm or more before. A new accept check holds the plane at home for 120 steps. From build 199 [Tony's call A, 2026-12-18] the middle's drift past 2 µm or 2 µm/s warns, since the f32 solve keeps no exact momentum (14.4), and a joint's move past 5 µm or a break still fails.

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 742 to 777, 25 passages, from "On the S20 Ultra (build 108): the first run passed ..." to "The draw [b132]. The ground's meter lines are lines (174 ..."]

- On the S20 Ultra (build 132, opened from the downloaded file): two runs, and both failed three checks: the contacts, the pace and the flown glide. Tony, before the runs: "These are turning all red. That doesn't appear to be the desired effect." The page draws a stick with a break in red.
  - **The sweep with contacts went wrong on the phone's GPU** [a finding at build 132; build 133 tests its cause]. In the 8 slots of a hit, the start stood within 0.01 µm of the CPU step's and the objective along the corrections within 1.7 tie bands of the exact. The first sweep ended 190 µm off, and the slots' places up to 1.59 mm off, with 79 of 106 breaks different. So each throw broke most of the plane: 3662, 1630 and 2219 glued ends (68, 803 and 911 at builds 130 and 131). The glide flew build 131's path to the last digit (13.68 s, 45.60 m, 3.411 m/s) and then broke 76 glued ends, 43 of them in pull: the catch's held slots run the sweep with contacts on a plane that its lift bends. The free flight (0.359 µm), the air's check with the flaps bent (2.403 µm, the objective within 1.3e-6, and within 9.2e-7 at 20 degrees), the catch's check (a plane at its rest shape), the paper, the tack, the ring, the spin, the kick, the rest, the repeat and the device loss all passed. The software GPU passed every check with the same build. Build 132 changed one thing in the sweep: `airOf`, which read a joint's damping block once into a struct (a matrix and a vector) that went from one function's result into another function's parameter. The reading: the phone's shader compiler gives wrong numbers for that form in the sweep's larger kernel, the one with the contact code. Build 133 puts build 131's helpers back (`airC`, `airD`, `airE`), and its sweep differs from build 131's only by the mask on the link's kind word. The phone's contact check at build 133 confirms the reading or refutes it. It refuted it (build 133's phone line below).
  - **The pace** [build 132]: late 127 and 121 of 400 and 405 frames, game time 87.5% and 88.6%, the GPU's usual time a step 14.65 and 14.55 ms (105%). The draw's own pass took 1.44 and 1.38 ms a frame, about 0.5 ms a step, so the draw was not the cost. The sweep took 2.27 and 2.56 ms a run (2.03 and 2.33 at build 131, 1.96 and 1.67 at build 130): it got slower with `airOf`, though a step with no air then read no block. So both of Claude's readings at build 131 were wrong. The usual time a step by build: 12.7 ms at build 130, 14.0 at build 131, 14.6 at build 132. What the numbers show: the sweep slows as its code grows, with code that a step with no air does not need. The profile: a step 13.21 and 12.95 ms in one pass, the air's chain 1.25 and 1.00 ms (airG 0.48 and airK 0.53 hold most of it), a slot with 16 contacts 28.0 and 28.2 ms.
  - **The flown glide** [build 132]: in the second run it stood on the CPU step's path (banked 5.91 degrees and its nose 12.38 degrees to the right at 3 s, 0.86 and 27.65 at 6 s, 5.367 m to the side) and failed only by the catch's 75 breaks. In the first run it left that path between 3 s and 6 s (banked 6.66 degrees to the left at 6 s, caught after 1136 slots). The step repeats exactly, so only an input changes a flight: a finger on the screen can take a flap while the test flies. From build 133 the page takes no touch while the accept test runs.

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 782 to 793, 5 passages, from "On the S20 Ultra (build 133): two runs, and both ..." to "On the S20 Ultra (build 137): two runs, and only ..."]

- On the S20 Ultra (build 141, 2026-12-12, the first runs of builds 138 to 141): two runs, and only the pace failed. Each piece as its own body stood as on the software GPU: 3 slots from the CPU step's state within 0.091 µm, and with no force each piece kept its middle's velocity within 1.8e-5 m/s and its angular momentum within 0.027%. Each body's own levels took 1404 and 1423 ms to make on the phone. The coarse correction took its whole length in all 6 slots (none on the design's levels), and the GPU stood within 0.065 µm of the CPU step. The tail's roll 12 steps on stood at -3.0602 mm against the CPU step's -3.0669 mm (0.2% apart), and at -0.0001 mm on the design's levels. The double tap's cut through the middle: 101 sticks bit for bit, the places within 0.041 µm, the search's end in step 2 on both sides with 3 pieces, and nothing more for a cut across the part that left. The whole plane stood as before: the contacts within 0.55 µm, the air within 2.422 µm, the two glides and the flown glide on the CPU step's path. The throws broke 68, 807 and 908 glued ends (803 and 911 up to build 137). Build 138's report said that these two counts might move: each piece's own carry changes the motion after a split. Game time ran at 96.9% and 96.2% at home. The GPU's usual time a step was 14.75 and 14.48 ms (104% to 106% of real time), a step in one pass 13.12 and 13.02 ms, a sweep 2.20 and 2.08 ms, the air's chain 1.04 and 1.06 ms, the pieces' dispatches 0.02 ms, and the draw's own pass 1.51 ms a frame. The levels at load took 1895 ms. Tony sent the reports with his call A on what a double tap cuts (9.3).
  - Build 142 changes the summary (a seventh vec4: the pieces' generation, 5.4), `pieA`, which writes it, and `pieE`, which counts it. The phone decides (14.4).

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 796 to 859, 8 passages, from "On the S20 Ultra (build 142, 2026-12-12): two runs, and ..." to "The hit's solve [b117, a finding, with Tony's call C ..."]

- **BDF2 in every slot** [b119, Tony's call B at build 118]. Every slot runs by variable-step BDF2, and implicit Euler is gone: no contact, kick, throw, fresh start or substep runs by it. [Narrowed at build 175: a slot of h that touches runs by implicit Euler. See the ground's step, below.]
  - The step: w = dt / dt- (the slot's time over the slot's before), a0 = (1 + 2w) / (1 + w), a1 = -(1 + w), a2 = w^2 / (1 + w), and the solve's step hh = dt / a0. The prediction is y = -(a1 x + a2 x-) / a0 - dt / a0^2 (a1 v + a2 v-) + hh^2 a, and the end's velocity v+ = (a0 x+ + a1 x + a2 x-) / dt. The glue's loss takes BDF2's rate the same way: b~ = -(a1 b + a2 b-) / a0.
  - A slot is h, or an impact's substep h / 5. The slot after a substep is h again, and BDF2 restarts there: its history is each joint moving at its own velocity over a slot of h, with each turn's last step scaled to h. Two other ways were measured and dropped: a ramp back to h (twice or 1.25 times the step a slot) gained energy as the plane left the arm (56 mJ and 18 mJ in the barely throw), and holding h / 5 while in contact never returned to h at rest.
  - Three kinds of levels: a slot of h (2/3 h), a substep after a slot of h (6/35 h) and a substep after a substep (2/15 h).
  - **The coarse correction's smoothing** [a finding]. With BDF2 in the substeps, the fast throw flew back at 25 m/s with 79 J (11 J thrown). The cycle's block Jacobi with the weight 0.6 keeps the cycle positive definite only while each level's largest eigenvalue of D^-1 A stays under 1 / 0.3 = 3.33, and the substeps' deep levels (5 to 7) reach 7.55. There the correction pointed uphill. Now each level and kind takes its own weight, 4 / (3 lambda_max), the rule the levels' maps already use, and the solve's one weight (`omega`) is gone.
  - **The pressed points** [a finding]. BDF2 keeps the last slots' velocity changes in its history. A point stopped at a plane flies back at half its speed at once, and more after (1.25 times in one dimension), and a loose joint bounces higher at each touch: the plane at rest on the ground climbed to 2 m, with 45 substeps. So after a slot with contacts, each point pressed into its plane (past it at the slot's end) keeps no motion along the plane's normal, now, in the history's velocity, and in the slot's move. It is an impulse at the point, shared by its weights (1, or 1 - t and t on a stick) and its joints' masses, in one pass in order: the joints' planes in the joints' order, then the sticks' points in the sticks' order, 256 at most (the GPU's kernel `press`). At rest the frame's kinetic energy stays at 1 to 5 uJ with no substep. Contacts as impulses at the slot's start were tried first and dropped: the plane hopped at rest, it lifted off late, and a drop slid at 0.45 m/s.
  - **The glue's own history** [a finding]. The glue's loss took its bends a slot before from the places' history. A kick and a pressed point's stop rewrite that history, so the loss saw a bend's change that never happened: a 3 m/s kick on a wing tip broke 24 glued ends (implicit Euler at build 118: none). Now the glue keeps its own history: each stick's bends at the last slot's start, as they were, in the step before's buffer after the joints. After a fresh start, home or a throw the history is the bends now, and where BDF2 restarts it comes from the rebuilt places. A snapshot keeps it (version 8).
  - **A kick and a set.** A kick changes the velocities now and in the history, so the momentum changes by exactly the kick's, and leaves the places' history as it was: a kick changes speeds, not places. Moved as if the joints had always moved so, the history held a motion that the glue then stopped within the slot, and BDF2 threw the kicked joints back at half the kick's speed. A set (home, a throw) starts a new state: every joint as if it had always moved at its velocity.
  - The friction's slide speed scales with the slot's time (eps = slide x dt).
  - **The GPU's fit** [a finding]. The GPU found the fit's best turn by Mueller's iteration, 12 steps from no turn. On a tumbling frame it left 0.06% of the turn (18 urad of 30 mrad in a slot of h), so its start sat up to 17 um from the CPU step's. BDF2's slot after the hit turns a nudge of 15 nm at its start into 1.4 um at its end (the solve's 2 rounds), so in the contact check's slot 8 the places parted by 472 um, 217% of the check's bound. Now the GPU's fit takes Horn's quaternion by 8 Jacobi sweeps, as the CPU step does: the turns 0.01 urad apart, and the start within 0.02 um (1.8 um in the restart's slot, whose rigid stop turns 15 nm into 3 um). The matrix's first row takes the moves' precision, so a frame at rest still gets no turn (build 106). The cell tree's turns keep Mueller's iteration from each node's first joint's turn.
  - The contact check's exact objective along the GPU's corrections takes the slot's own step hh (it took the slot's time, which equalled hh only under implicit Euler), and the check holds the GPU's pressed points' stop against the CPU step's on the GPU's own end of each slot.
  - The checks on the CPU step: the flap rings at 2.2402 Hz with 0.2816 of critical (2.2405 and 0.2817 at build 118), and a 4 rad/s spin keeps 99.8988% of its angular momentum for 1 s. A 3 m/s kick on the left wing tip with no air bends the glue 0.0016 rad at most and breaks nothing, and the motion within the frame falls from 0.146 mJ after the first slot to under 0.001% of it after 1 s. [Tony at build 117: the structure comes to rest unless the air adds energy, and stays together unless overloaded. The accept test now checks both on the GPU: the kick's motion falls under 1% in 1 s with no break, and the plane at home breaks nothing.]
  - The CPU step's throws (the game's solve, 2 rounds): barely 200 slots (54 substeps), 35 glued ends, 3 snapped, thick arm 0%, thin arm 25% | solid 178 (82), 115 (5 in pull), 4, 100% and 25% | fast 249 (143), 286 (39 in pull), 3, 100% and 100%, 33 at the wing roots, 5 paper edges peeled (build 118: barely 160, 26 | solid 164, 29 | fast 177, 84). With less damping in the step, a hit now breaks two to three times the glue, and the fast throw's thin arm goes 100% of the chord. The plane still stops: no wing comes off yet, since the breaks hold no fade and the pieces do not exist.
  - On the software GPU (build 119): every check of the quick accept test passes but the pace. The contacts stand within 85% of the bound in 8 of 8 slots, the ring at 2.234 Hz with 0.281 of critical, the spin at 99.899%, and the kick and the rest break nothing. The throws on the game's own loop: barely 233 slots, 32 glued ends, 4 snapped, 25% and 25% | solid 227, 101 (4 in pull), 5, 100% and 25% | fast 253, 312 (36 in pull), 4, 100% and 100%, 4 paper edges peeled. [b119]

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's line 874, "The catch in the step [b120, Tony's call A at ..."]

- **Hot glue as a standard solid** [b121, Tony's target at build 117]. The dashpot's force grew with the bend's rate without end: in an impact's substep it held the glue at 45.5 times its stiffness. Hot glue is a viscoelastic solid, so its stiffness and its loss come from published values.
  - The model: each glued end's bend b and each twist have a flow s, which relaxes toward the bend: ds/dt = (b - s) / tau. The glue's stress is its relaxed part (k_g b) and its flowing part (up k_g (b - s)). So a slow bend meets k_g, a fast bend meets (1 + up) k_g, and the glue loses energy most at rates near 1 / tau.
  - The numbers: the relaxed stiffness stays 20 MPa (an EVA hot melt's tensile modulus, 20.4 MPa, PMC12878813). The loss tangent peaks at 0.2 at 1 Hz (EVA's 0.19 in a 30 °C frequency sweep, and a relaxation of its vinyl acetate near 27 °C at 1 Hz: Discover Materials 2026, 10.1007/s43939-026-00803-3; hot melts' 0.1 to 0.3 at 25 °C: EP3131995B1). A peak T at the frequency f gives up = 2T (T + sqrt(T^2 + 1)) = 0.488 and tau = 1 / (2 pi f sqrt(1 + up)) = 0.130 s (`proc/frame.js`'s loss, from `PHYS.build.glue.lossPeak` and `lossAt`).
  - The strength: 2 MPa, a play-feel number. [Tony at build 120: "For our purposes assume the glue was a little cold and didn't bond well. Glue strength will end up a feel tuning."] A glue stick's datasheet gives 1.7 to 3.6 MPa (Bostik's Thermogrip sticks, 250 to 520 psi), a best case.
  - In the step: BDF2 takes the flow too, s+ = (tau s~ + hh b+) / (tau + hh) with the flow's guess s~ = -(a1 s + a2 s-) / a0. So in the step the flowing part is a spring m = up / (1 + hh / tau) toward s~, and it joins the glue's term as the dashpot did: the stiffness (1 + m) k_g, and the rest e0 - m / (1 + m) s~. The glue's factor is 1.468 in a slot of h, 1.483 in a substep after a slot of h and 1.484 in a substep after a substep (the dashpot's: 9.9, 35.6 and 45.5). The levels take the same factors.
  - The flow's history is its own, as the dashpot's bends were at build 119: a kick and a pressed point's stop leave it as it was. After a fresh start, home or a throw the flow is the bends now. A held slot (the catch) holds the flow where it is. Where BDF2 restarts after a substep, the flow a slot of h before is the flow at its own rate.
  - The breaks test the glue's stress: a glued end breaks when |(1 + up) b - up s| reaches its break bend (the strength's bend at the relaxed stiffness), with the flow at the slot's end. So a fast bend breaks the glue at a smaller bend, and a slow bend lets the flow relax first.
  - On the GPU each stick keeps its flow and its flow a slot before after the joints and the last slot in the step before's buffer (`FBF.LAYOUT.old`: 4 vec4s a stick). `glue0` sets the flow's history for the slot and the step's rest. `marks` moves the flow to the slot's end, then tests the breaks. A snapshot keeps the flow (version 10).
  - The checks on the CPU step: the flap rings at 2.6039 Hz with 0.0536 of critical (build 120: 2.2402 and 0.2816): the swing keeps 50% of itself at 1 s, 18% at 2 s and 8% at 3 s. At 2.6 Hz the glue holds 1.40 times its relaxed stiffness, and its loss tangent is 0.13. A 4 rad/s spin keeps 99.8988%. A 3 m/s kick on the left wing tip breaks nothing, and the motion within the frame falls to 0.6% of its first slot's after 1 s and 0.02% after 2 s.
  - **The throws** [a finding]. The CPU step with the catch: barely caught at slot 42, 235 glued ends, 2 snapped, thick arm 100%, thin arm 75%, 17 at the wing roots | solid at 37, 792, 2, 100% and 100%, 61 | fast at 34, 1470 (28 in pull), 1, 100% and 100%, 176. Build 120: 11 | 89 | 269. At 3 MPa: 147 | 446 | 1064. In the fast throw the wings lose 648 of 924 glued ends, the spars 498 of 620, the tail 108 of 326, and the fuselage's box 102 of 876 (at 3 MPa: 18). In the barely throw the breaks sit around each arm along the whole chord (at the thick arm 23 of the 83 ends in the chord's last quarter), with some at the wing tips and the roots. The dashpot held the wing as a block through an impact's substeps. Hot glue holds at most 1.49 times its stiffness, so the wing bends at the hit, and the bend travels. So every throw now breaks past the proofs of build 103 (barely: the first bit of the wing, solid: half to three quarters).
  - **The loss at an impact's rates** [a finding]. One relaxation peaks at 1 Hz and falls away: its loss tangent is 0.040 at 10 Hz, 0.004 at 100 Hz and 0.0004 at 1 kHz, so it takes almost no energy from an impact (a contact of 2 ms, about 250 Hz). A polymer's loss spreads over many decades. EVA's glass transition sits between -25 and 0 °C (TA Instruments' application brief TA-107, by dielectric analysis, for 14% to 33% vinyl acetate), and a faster rate acts as a colder temperature, so at room temperature an impact meets the glass transition's loss, not less loss. Four Maxwell arms, one a decade from 1 Hz to 1 kHz, each with up 0.394 (the same loss tangent of 0.2 at 1 Hz), hold the loss tangent between 0.10 and 0.20 from 1 Hz to 1 kHz, and the glue stiffens to 2.37 times its relaxed stiffness at 1 kHz. On the CPU step: the flap rings at 2.580 Hz with 0.069 of critical (41% left at 1 s, 11% at 2 s), and the kick breaks nothing (0.4% of its motion left after 1 s).
  - **The break test** [a finding]. A joint's strength rises with the loading rate (an epoxy lap joint holds up to 3 times its static strength at high rates: the Split Hopkinson bar tests of Experimental Evaluation of the Dynamic Shear Strength of Adhesive-Bonded Lap Joints, 2000). The stress test holds the strength at its slow value, so a fast bend breaks the glue at a smaller bend. The bend test holds the break bend at every rate, so the strength rises with the glue's stiffness. The CPU step's throws at 2 MPa (barely | solid | fast, the fuselage's box in the fast throw): one relaxation and the stress test (this build) 235 | 792 | 1470 (box 102), one relaxation and the bend test 151 | 467 | 1146 (30), four arms and the stress test 298 | 910 | 1819 (212), four arms and the bend test 119 | 460 | 824 (3). Every one breaks the whole chord at the thick arm in the barely throw.
  - **The contact check** [a finding]. On the software GPU the accept test's contact check fails in 4 of its 8 slots: the places part from the CPU step's by up to 663 µm, at most 309% of the bound that the GPU's own corrections explain. Every other check passes, the GPU against the CPU step in free flight (0.86 µm after 3 slots of a kick) and in the catch (0.070 µm) too. With no glue loss at all and a strong glue (30 MPa, 2 breaks), the check still fails slot 2 at 102% of its bound, so the flow's code is not the cause. The dashpot held the glue 35.6 to 45.5 times its stiffness in a substep, so a hit moved the frame as a block, and the GPU's coarse corrections in a substep stayed within 0.2 to 30 µm of the CPU step's (build 120). Hot glue holds 1.48 times its stiffness there: the hit bends the frame, the corrections move joints by 0.6 to 31 mm, and the GPU's f32 corrections part from the CPU step's by 17 to 1500 µm. The solve stops after 2 rounds far from its end, so its sweeps carry those gaps on past the bound's sum. The check now keeps the glue's flow in the CPU step's saved state, so a slot that it runs again on the GPU's path starts from the same flow (without it, slot 8's pressed points parted by 1.5e-2 m/s). [b121] The CPU step against itself in these slots: a nudge of 0.3 µm on every place parts the slot's end by 2 to 41 µm in the first 3 slots, and by 0.1 to 3.4 mm once hundreds of glued ends have cracked.
  - Tony's calls at build 121: "1. A. 2. A. 3. A." 1A: the solve's convergence in a hit comes next (build 122), before hot glue's two ways to break. 2A: four relaxations, one a decade from 1 Hz to 1 kHz. 3A: the bend test. Calls 2A and 3A come in build 123.

- **The solve's convergence in a hit** [b122, Tony's call 1A at build 121]. In a hit the solve's 2 rounds stopped far from the solve's end, so the breaks and the contact check came from an unconverged solve.
  - The finding: in the contact check's throw (5 m/s at the arms) each slot of h / 5 ended 3 to 10 mm from the converged solve (Newton's steps with a preconditioned CG solve, 10 of them), and it broke 69 and 122 glued ends where the converged solve broke 46 and 54. More rounds hardly help: 128 rounds still moved 0.6 mm from 64. The gap sits near the contacts: the contact's own joints 4 to 8 mm off, 1 to 3 mm within 3 sticks of them, 0.1 mm past 12. The converged leading edge slides 11 mm up the arm in one slot, and 2 rounds leave it stuck. Newton's steps converge, but each slot then costs about 100 rounds.
  - The cause: each slot moved the hit too far for 2 rounds to follow. With the same 2 rounds the gap shrinks with the slot: h / 10 left 1.0 to 3.5 mm, h / 20 0.4 to 1.3 mm, h / 40 (1 mm of approach a slot at 5 m/s) 0.03 to 0.27 mm, with the breaks as the converged solve's within one or two.
  - The rule: an impact's slot is h / 2^j, the longest in which each approaching contact moves at most its height over its plane at the slot's start, or one margin once it is within the margin: dt <= max(s0, margin) / v, v its approach (the faster of its point's and the plane's middle's). So a slot runs at h until a contact comes within reach, and a contact moves at most one margin (2 mm) a slot after it comes within the margin. j runs to `FBF.SOLVE.touch.fine` (7, h / 128: one margin a slot at 30 m/s). It replaces h / 5 (h over the wood's contact time, which now only sets the ground's softness).
  - BDF2 restarts wherever the slot's time changes (build 119 restarted only at the slot back at h), so every slot runs with w = 1 and hh = 2/3 of the slot, and the levels hold one kind for each slot's time: 8 kinds (build 121: 3), 4.1 MB each on the GPU (build 175: 9, with implicit Euler's h). The glue's flow restarts with the slot's own time.
  - The contact check's throw now starts 1 mm short of the arms, within the margin, so its first slot meets the arms (from 5 mm short the first slot now only closes the gap, and its choices are ties).
  - The checks on the CPU step (2 MPa, the glue of build 121): the throws hit in barely 49 slots (82 ms of game time), solid 132 (49 ms) and fast 198 (37 ms), and 163, 1163 and 1331 glued ends break (the fuselage's box 3, 16 and 63 of 876). Against the converged solve, slots past the arms end within 0.7 mm early in the hit and within 2.8 mm late in the solid throw, at h / 8 and h / 16. With half a margin a slot every slot ends within 0.3 mm, but the solid throw takes 316 slots and the fast 505. The CPU step against itself: a nudge of 0.3 µm on every place stays 0.3 to 0.4 µm at the slot's end in the hit's first 8 slots, and grows to 10 to 150 µm in a few later slots where a contact or a break sits at its edge (at h / 5 it grew to 3.4 mm).
  - On the software GPU (build 122): the contact check passes in 8 of 8 slots, at most 1.01 µm and 97% of its bound, with the same slots, contacts and choices and no break that differs. The GPU against the CPU step in free flight, the catch, the peel and the slack sticks pass.
  - The price: an impact's slots are game time's slow motion (Tony's call 1A at build 104), and the phone runs about 60 slots a second. So the barely throw's hit plays for about 0.8 s, the solid's 2.2 s and the fast's 3.3 s (build 121: 0.2, 0.55 and 0.9 s). [b122]
  - Tony's call at build 122: "1. A." One margin (2 mm) a slot stays, as built.

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 899 to 904, 2 passages, from "The smaller planes [b123]. For the studies on smaller planes ..." to "Four relaxations and the bend test on the little box ..."]

- **Glue strings on paper** [Tony, 2026-12-18, after build 198's run, for later: "The sticky glue breaks that string out are meant to be on the paper that falls off. So it can dangle speed lost squares a bit before breaking away."]. Today the tack's strings act on cracked sticks alone. At overspeed a square's seams let go one at a time (3 a second at the most), and the square flaps on its last glued edge, but when that edge lets go it lets go at once. With strings, a square lost to speed dangles on its last edge's string until the string stretches past its fade, then it flies.

- **A broken end's tack, and the sever** [b128, Tony's 2B at build 117 and his A at build 118]. A stick with a cracked glued end (from a bend or a pull) still holds push only, and now also a tack: each cracked end's glue string pulls with 0.05 N (`PHYS.build.glue.tack`), fading in a straight line to nothing at 6 cm of stretch (`fade`), the stretch shared between a stick's cracked ends (so 12 cm with both cracked). The pull rises from nothing over the glue's thickness (0.3 mm: 166 N/m), so it has no jump at the stick's own length. In the step's matrix the tack's stiffness is the rise's and never its fade's, which is negative. At the slot's end (`marks`) a cracked stick whose stretch reaches the fade on each cracked end severs (mrk bit 5, `B_SEV`): in the step it then holds nothing, as a snapped stick, its paper edges let go, it has no body between its joints for the contacts, and the page draws it as a cracked stick, from its glued end. So a small piece (a joint weighs about 0.2 g, 0.002 N) hangs on its tack and swings until the stretch severs it, and a hit's forces (newtons) pop an end clean. The summary's word 19 counts the severed sticks, and the throws' line shows them. On the CPU step, the little box at 2 MPa: barely 41 glued ends broken, none severed | solid 404, none severed | fast 624, 41 severed. The accept test's new check: every stick cracked and the frame stretched about its middle, the GPU's marks as the CPU step's (2 and 1159 severed at 2 and 2.4 times its size).

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 907 to 918, 3 passages, from "Where the wing breaks [a finding at build 128, for ..." to "The GPU's coarse correction [b109]: in a hit's slots it ..."]

- **The contact check** [b109, Tony's call 2A at build 108]: in each of 8 slots of a hit, the GPU's places must agree with the CPU step's within (rounds + 1) times the gap after the start and the first sweep, plus each round's step times the gap in its correction (on SwiftShader at most 60% of that bound). Each of the GPU's choices (the start's point, each round's step) must follow its own rule from its own objective, and stand by the CPU step's exact objective along the GPU's own correction within the GPU's tie band plus f32's (the CPU step's tie with f32's ulp). A path other than the CPU step's then comes from the corrections, and the CPU step takes the GPU's path for the compare. A break that differs must sit within the places' and the turns' gaps of its test's edge. The GPU's tie band counts a contact's rounding with an ulp of its point's move, the CPU step's with an ulp of its place, so the GPU's band is about 12 times smaller in slot 3 (2.5e-6 J against 3.1e-5 J). At slot 3's decision (the length 1/4, passed over) the GPU's objective sits 2.0e-5 J from the exact, within the f32 band. [b184] **The hit's set**: the throw starts with every stick 1 mm or more from every capsule (`setShort`, by bisection on the shift). Build 109's set put the leading edge's joints 1 mm short of the arms' face, and on the matchstick plane stick 283 (a joint ahead of the leading edge beside the thin arm) then started 2.65 mm inside the thin arm, with a push of 2190 N: 3.76 mm farther back, the first slot starts with no push.

- **The contact check's places** [b123]. Builds 109 to 122 held the farthest joint within the bound above. On the phone at build 122 a slot with 41 new breaks ended 2.48 µm apart, 293% of that bound, with every choice and every break the same. The cause: a hit's solve magnifies a rounding gap by more than (rounds + 1). The CPU step against itself, on the same path, with every start place nudged by up to 0.2 µm (the size of the phone's gap after its first sweep), 24 tries a slot: the ends part by 0.3 µm in the check's first two slots, and by 0.7 to 1.0 µm (the median try) and 1.2 to 2.6 µm (the largest) in slots 3 to 7. In slot 8 two joints jump by 36 µm in about 1 try of 6, where a part sits at the edge between slack and tight. So the CPU step's own spread, added to the bound (the fix first offered to Tony at build 122), gives no stable bound from a few tries. Real faults move many joints: with the contact 10% soft, 16 to 96 joints end more than 5 µm away in 4 of the 8 slots; with the friction 10% low, 12 to 101 joints in 4 of them; with no contacts in the coarse correction, 12 to 944 joints in 7 of them. The rule now: in each slot, all but 1% of the joints (9 of 983) must end within 5 µm of the CPU step's (5 µm is the free flight check's own tolerance). The choices, the breaks at their edges, the slots and the contacts stay as they were. On the software GPU at build 123: 8 of 8 slots, the farthest joint 1.01 µm. [Tony at build 122, asked which bound: "What are we even talking about here? Is this something that matters?" It changes nothing in the game. It keeps a false FAIL out of the phone's report.]

- **The ground's step** [b175; Tony, 2026-12-16, 17:16, with build 174's phone report: "Continue" (the contacts' energy next). The step in `test/cpu_step.js`, `tdecide` in `particle/frame.wgsl`, `kinds` in `proc/levels.js`; Claude's mend]. A slot of h whose move touches runs by implicit Euler: x+ - x = dt v+, so hh = dt, and the slot reads no history. An impact's substeps (h / 2^j) and every slot that touches nothing run by BDF2, as before. A held slot stays BDF2's at h.
  - **The finding** (the sit test at ring 4, 9.6). A plane that rocked on its wheels gained energy: 3 mJ in 2 s, and 8 mJ with no friction. The energy came in the slots where a contact came or went. At a landing, BDF2 fits a smooth path through its last slots, so its velocity at the slot's end ran past the stop: the other side lifted at 1.5 times its average speed in the slot, and BDF2's history carried the landing into the next slots. At a lift, the history carried the floor's push. The pressed points' stop (build 119) stops only the points in contact, and the plane around them kept BDF2's overshoot.
  - **What the lab ruled out**: more rounds of the solve (8 and 20 gave the same gain), no stop of the pressed points (the same gain), no impact's substeps (none came), and a restart of BDF2's history in every slot (half the gain). A restart of the plane's history from the slot's own move at each landing cut the gain, but ring 5 still rocked, and with no friction it gained. With implicit Euler in the slots that touch, rings 4 to 6 come to rest with friction, ring 4 within 0.5 s. With no friction, ring 5 loses its rocking within 3 s. A floor 10 times softer also comes to rest under BDF2: its contacts last several slots, and BDF2's smooth path holds.
  - **Why only the slots of h**. Tony at build 117: "I think euller is right out, we want a nice springy crunch around the poles". A hit's substeps follow the approach a margin a slot, so BDF2 meets the contact over several substeps, and the hit keeps its crunch. A slot of h that touches holds a plane that sits, rolls, rocks or lands slowly (an approach under the stop speed, 0.4 m/s). The big daddy's throws at the arms on the CPU step: the solid and the fast throws break the same glued ends as at build 174 (805 and 908), and the barely throw breaks 123 where build 174 broke 105 (its slow slots after the hit now run by implicit Euler).
  - **The kinds of levels**: 9 (build 174: 8): BDF2's 2/3 h / 2^j for j from 0 to 7, then implicit Euler's h (kind 8). The dispatch's uniform holds 9 smoothing weights: 3 vec4s, so 192 bytes.
  - BDF2 restarts wherever the slot's kind changes, its time or its way. So a BDF2 slot after an implicit Euler slot starts from each joint's velocity, and a lift's release stays out of BDF2's history.
  - The pressed points' stop stays in every slot that touches. In an implicit Euler slot it only takes the pressed points' motion along their planes' normals.

- **The sweep's fourth length** [b179, in place of build 178's secant step. `sweep`, `kinkLen` and `kinkOf` in `test/cpu_step.js`; `sweep`, `lensE`, `pickLen`, `kinkLen` and `kinkOf` in `particle/frame.wgsl`; Claude's mend]:
  - **The finding** [b178]: in the whole plane's nosedive at 10 m/s a 35 mg joint broke loose as debris, a piece on its own with no stick, sliding along the floor at 7 m/s. Pressed with some 200 N, its friction (100 N) was huge against its inertia (0.5 N/m at h). Along a slide the friction's own block holds no stiffness, so the joint's Newton step ran some 33 m along the slide, past its way back to its slot's start, and none of the four lengths (1, 1/2, 1/4, 1/8) went down. So the joint stood where the slot put it and sank under the floor slot by slot.
  - **Build 178's mend and its cost**: a second Newton step with the friction's secant block, for a joint that touches when no length went down. On the phone it made every slot's sweeps slower, used or not: the sweep's run took 3.99 ms where it took 2.30 ms, the step 18.14 ms where it took 13.23 ms, and game time fell to 76.8% (14.4). The lead kept the joint's whole block across two more barriers.
  - **The mend** [b179]: the four lengths stay one pass. The fourth length lies where the first of the joint's contacts' slides turns along the step: for each contact that slides (its move from the slot's start, sideways on its normal, at least the slide band eps), the length at which its slide comes nearest to none (`kinkOf`: a wheel's two ways each on their own), when that comes before a quarter of the step; else an eighth, as before. The friction's energy falls along the step up to that turn, so that length goes down. The lead finds it after its solve and hands it to the lanes in part 1's w, so no barrier and no solve came in. A joint that touches nothing keeps 1, 1/2, 1/4 and 1/8.
  - **What the lab measured** (the CPU step, the nosedive's set): the start plane reads as with build 178 (5 m/s at 45 degrees: 0 glued ends; 5 m/s straight down: 85, build 178 89; 10 m/s at 45 degrees: 37; 10 m/s straight down: 178 and the same 57 mJ rise in the hit's first substeps). The whole plane at 5 m/s straight down: 1013 glued ends (775), the largest rise in a call 138 mJ (build 177 113 mJ, build 178 0.002 mJ); at 45 degrees 481 glued ends (468). The whole plane at 10 m/s straight down from 5 mm: a joint 37 mm under the floor and a rise of 62 J. That comes from the floor's reach (9.6, the finding of build 179), and build 178 shows the same from 9 mm (36 mm, 59 J).

- **The sweep's lengths one at a time** [b193; Tony, 2026-12-17, 23:17: "B." (the pace first). `sweep`, `lenOf`, `lenE` and `pickAt` in `particle/frame.wgsl`, in place of `lensE` and `pickLen`. The CPU step's `sweep` tries the lengths in turn already]:
  - **The finding**: from build 101 each sweep worked out each joint's energy at all four lengths of its step in one pass (1, 1/2, 1/4 and the fourth), and took the longest whose energy is no more than before. On the CPU step in a free flight of the matchstick plane (240 slots, 720 sweeps, with a pull of the tail's strips), the first length took in 648,718 of 648,720 tries, and 79,918 of 79,920 workgroups (the GPU's packing) would end after it.
  - **The mend**: a pass for each length, in turn. In each pass each lane of a joint with no length yet adds its links' energy at the pass's length into part 2's x. The joint's first lane adds its lanes' shares in order, its inertia and its air, takes the length when the energy is no more than before, and marks part 3. A workgroup counter (`wopen`) holds the joints that wait for the next length, and the workgroup ends when none waits. Each energy is the same sum in the same order as build 192's, so the numbers stay build 192's: on the software GPU the short test reads as build 192's to its last digit.
  - **Its cost**: three barriers in a pass, where build 192 had one after its single pass, and a further pass for a workgroup with a joint that waits. Build 192 worked out the three shorter lengths for every link in every sweep.
  - **On the phone** [build 193's run]: a sweep's run took 1.12 ms (1.84 at build 192), and a step 10.45 ms in one pass (11.39).

- **The sweep's own workgroup array** [b194; `sweep`, `pickAt` and `wsw` in `particle/frame.wgsl`]:
  - **The finding** [build 193's profile, each color of the first sweep alone]: a color of 3 or 7 workgroups took 0.08 to 0.09 ms, of 13 workgroups 0.16 ms, and of 21 to 23 workgroups 0.22 to 0.25 ms. So about 8 sweep workgroups ran at once, and the rest waited for a round of their own (some 80 us a round). Each held 7 KB of workgroup memory (the shared array `wk`, packJ's 7 parts), and the phone's GPU has 32 KB for each compute unit: 4 workgroups on each of its 2 units.
  - **The mend**: the sweep holds its lanes' shares in an array of its own, `wsw`, 2 parts of 64 lanes (2 KB). The lanes put their shares up two parts at a time (packJ's 7 parts in four rounds), and each joint's first lane adds each part over its lanes in order, as before. In the passes of the lengths, a lane after the first puts its energy in part 0, the first lane keeps its own, and the first lane marks its joint done with part 1's w below 0. The sums keep their order, so the numbers stay build 193's. Up to 15 workgroups fit a compute unit by their memory now.
  - **On the phone** [build 194's run]: the colors' times barely moved (0.229 ms for 23 workgroups and 22, 0.221 for 22, 0.205 for 21, 0.139 for 13, 0.082 for 7, 0.074 for 3). So the memory did not hold the count. Past about 7 workgroups each one adds some 10 us: the cost is the work in each workgroup. Build 195's profile times the sweep cut after its lanes' links and after its joints' steps (the pipeline constant `STUDY`, in the profile alone), on its first color and its last.

- **One round of the solve** [a study at build 195, on the CPU step; `tools/expect_study.js` with `FBF.SOLVE.rounds` at 1]: one round (a sweep, a coarse correction, a last sweep) in place of two would save some 3.5 ms a slot on the phone. But the wing's first bend no longer rings: its swing fell from -0.373 mm at step 1 to nothing by step 50, where two rounds ring at 27.78 Hz with 0.362 of critical. The solve damps the bend that the glue's loss should damp, so the solve keeps its two rounds.

- **The energy change from the step** [b196; `linkD`, `lenD`, `airDE` and `pickAt` in `particle/frame.wgsl`, in place of `linkAt` and `lenE`. The CPU step keeps its two totals: in f64 they hold the change]:
  - **The finding** [build 195's study on the phone, and a count on the software GPU]: the length passes took about 57% of a sweep's time. On the software GPU each sweep workgroup ran 2.72 passes in the pace line's cruise and 3.06 at home, where the CPU step's tries take the first length in all but 2 of 648,720 (build 193). About one try in five failed the first length, and 7% failed every length. The steps that failed were tiny: 64 nm and 7 urad at the median, 3.4 um and 57 urad at the most. Each of the two totals holds the rounding of each link's stretch (an f32 ulp of the stick's length: about 4 nm on a 5 cm stick) and of its turns (an ulp of a quaternion), and that rounding alone raised a joint's energy by 0.1% at the median. Near a joint's rest a step changes the energy at second order, so the test fell at random.
  - **The mend**: each try takes the change of its joint's energy from the step itself. `linkD` gives a link's change term by term: the stretch's from the length's change (dot(u, d + d') / (l + l'), with no cancellation), the tack's from the stretch before and after, each glued end's bend from its rest direction's turn (`qmoved`) and the stick's own turn, and the twist's from the turn's change (dq - 1, with no cancellation) as the angle from the old turn to the new (in f64 on random links it matches two totals within their own rounding, up to 2 rad between the ends' turns. Near a half turn the twist's angle has no good meaning, and the totals jump there, but a glued link breaks long before). The inertia's change and the air's come from the step too (`airDE`). The joint takes the length when the sum does not rise. A stick's point and a joint's planes (in a slot with contacts) still give their change as two totals: a contact's own rounding, for now. The sweep no longer works out the joint's energy at its place, so part 0's w is free.
  - **On the software GPU**: every try took the first length in the cruise and at home (1.00 pass a workgroup). The short test passed with the GPU nearer the CPU step: at the start 0.097 um after 3 steps (1.049 at build 195), the glide 0.170 um (0.691), the wheels 0.11 um (1.88), the nosedive 1.05 um (1.33), the growth lines' slots up to 0.143 um (0.837).

- **The blocks in 9 vec4s** [b196; `f32blocks` and `f32block` in `particle/engine.js`, `mul9` in `particle/frame.wgsl`]: build 195's study of the cycle gave levels 1 to 3 about three quarters of its time, and each level's time follows the bytes of its blocks (level 2, with 112 rows, reads 3.6 MB a visit and took the longest, and a cycle reads some 10.6 MB of blocks on the matchstick plane). A 6 by 6 block took 12 vec4s, a vec4 for each column of each 3 by 3 part, with each w unused. Now it takes 9: each part's 9 numbers by columns, one part after the other, in the levels (`lvv`), P0 (`p0rv`) and its transpose (`p0tv`). The same numbers go into the same sums, so every number stays as it was, with a quarter fewer bytes.

- **The end's rigid correction** [b183; Tony's "A" of 07:55, 5.5 holds the finding. `rigidEnd`, `rigidMove`, `rigidNewton`, `rigidRows` and `along` in `test/cpu_step.js`; `rowX`, `rsum`, `rsolve`, `rdz`, `pick`'s mode 2 and `lineW` in `particle/frame.wgsl`; the list in `particle/engine.js`]:
  - After the final sweep, in a slot that touches and does not hold: the plane's mass, middle and inertia over its own joints (not gone), the slot's gradient (`grad`), and its sum as a force and a turn about the middle. Less the contacts' own share at no move, that is every other term's pull on a rigid move. Then 8 Newton steps on the move's 6 unknowns, with each contact's push and friction at its moved point (`tterm`) and the friction's secant stiffness in the matrix, as the start's rigid stop (`rigidStop`, `rstop`) takes them. The two share `rigidNewton` on the CPU step.
  - The move becomes a correction of each joint of the plane (the shift and the turn about the middle, to first order, and the turn), and the line search takes its longest length of 1, 1/2, 1/4, 1/8 and 1/16 whose objective does not rise past the tie band (`along`, the coarse correction's rule). Until build 187 a part on its own took no rigid correction (only the plane's main piece): see below.
  - On the GPU: 7 more dispatches after the final sweep (`grad`, `rsum`, `rsolve`, `rdz`, `lineG`, `pick`, `lineW`), in a slot that touches. `rsum` sums each workgroup's share about the plane's least joint (`ctl[0].w`), so the inertia keeps f32's digits. `rsolve` writes the shift, the turn and the middle into `ctl[11]` to `ctl[13]`, `pick`'s mode 2 writes the length into `ctl[3].w` and its objective's sums into `ctl[14]` and `ctl[15]`. A slot with no contact or a held one returns at once.
  - The accept test's contact check holds the GPU's length to its own rule and to the CPU step's exact objective along the GPU's own correction, and the GPU's rigid move against the CPU step's from the GPU's own places: within 1% of the move and 1 nm (`RIGID_GAP`, Claude's number: 1 nm is about the f32 rounding of the plane's gradient sums over its inertia's stiffness).

- **The end's rigid correction for each piece** [b187; Tony, 2026-12-17, 13:36: "A." `rigidPieces`, `rigidMove`, `rigidNewton`, `rigidRows`, `pieceSums`, `alongPieces` and `pieceLineAt` in `test/cpu_step.js`; `pfS`, `uleader`, `rowX`, `rsum`, `rsolve`, `rdz`, `lineP`, `pickP` and `lineW` in `particle/frame.wgsl`, and the buffer `pcf`; the list in `particle/engine.js`]:
  - **The rule**: each piece of two joints or more that are not gone takes the correction of build 183 on its own: its mass, middle and inertia over its own joints, the gradient's sum on its own joints, and its own contacts in the 8 Newton steps. A lone joint takes none: its own sweep is its whole solve. The pieces are the last finished search's (5.4), as each slot reads them.
  - **Its own length**: the pieces share no link and no contact, so the objective is a sum over them. Each piece's own objective (its links, each by its first joint's piece, its joints' planes, inertia and air) at the lengths 1, 1/2, 1/4, 1/8 and 1/16, all pieces moved at once, and each piece takes its longest length whose own objective does not rise past its own tie band. A piece that the crash crushed no longer refuses the correction of a piece that slides.
  - **The whisker**: the turn's diagonal of each piece's matrix holds the sweep's whisker on each joint's turn (`Lv.whisk`, 1.15e-6 N m) times its joints, so a piece on a line (a lone stick) has a turn to solve too, and the objective holds no term of it, as in the sweep. On the plane it is some 4e-5 of the turn's inertial stiffness.
  - **On the GPU**: `rsum`, `rsolve` and `pickP` run a workgroup for each joint, and workgroup L acts when joint L is a piece's label (its least joint, `uleader`), so no piece needs a list. `rsum` writes each piece's sums and its joints to `pcf`, `rsolve` its shift, turn and middle, `rdz` each joint's move from its piece's, `lineP` each link's and each joint's objective along the line (no reduction), `pickP` each piece's objective and length, and `lineW` moves each joint by its piece's length. The plane's own still go to `ctl[11]` to `ctl[15]` and `ctl[3].w`. `pick` keeps the start and the coarse correction. No new dispatch: `lineG` and `pick` gave their places in the list to `lineP` and `pickP`.
  - **On the CPU step** (the nosedive of the start plane at 10 m/s, `tools/dive_test.js`): after 1 s no joint of a piece of two joints or more moves at over 0.1 m/s, where build 186's nose piece slid on at 1.4 m/s for 3 s. A unit test holds each piece's middle under 50 mm/s at 1.2 s (7 pieces; the nose's 2.5 g piece at 0.0 mm/s).
  - **The accept test's debris check** (new, in the short test too): the nosedive's set with the nose's last 0.12 m cut off (14 sticks snapped, the nose a piece of 17 joints), the search to its end and the structure's levels (as the game's act 3 s after their read), 8 GPU slots against the CPU step. Each piece's length by its own rule on its own objective, its objective along the GPU's own correction against the CPU step's exact one, and its rigid move from the GPU's own places against the CPU step's. On the software GPU: the farthest joint 0.01 um in 8 of 8 slots, 8 of the nose's corrections each took a length, the rigid moves within 0.000 um.
  - **A case that the check leaves out** [a finding]: the plane on its wheels cut across its booms just ahead of its pins, so each of its two tails (82 joints) stands on its pins and topples. The coarse correction moves a fin's top by 3 mm a slot there, and on the CPU step a 0.17 um nudge of the places moves it by 6 to 35 um. The GPU's f32 then parts from the CPU step by up to 29 um at the farthest joint, with each piece's rigid move still within 0.005 um. The toppling is right (each tail's middle slows by its friction and falls), so the gap is the coarse correction's own spread in that state, not a kernel's.
  - **Its cost**: each slot that touches runs `rsum`, `rsolve` and `pickP` as a workgroup for each joint (all but the pieces' labels return at once), and `rsolve` reads every contact row once a Newton step for each piece.

- **Each piece's own length on the coarse correction's line** [b188; Tony, 2026-12-17, 14:30: "A." `piecesOf` and `alongPieces` in `test/cpu_step.js`; `uleaders`, `nextLabel`, `lineP`, `pickP` and `lineW` in `particle/frame.wgsl`; the lists in `particle/engine.js`]:
  - **The cause** [a finding]: the coarse correction lifted the lone joint of 9.6, not the joint's own sweep. The coarse correction moves each joint by its cells on the levels. The design's levels, and the structure's levels until the game sets new ones (3 s after a read), still hold a lone joint in one cell with the joints that it left. So the plane's correction carried the joint with it, up to 0.48 um over the floor, where it has no push and no friction. The line search took one length for the whole plane, by the whole plane's objective, so the lone joint's own rise did not count.
  - **The rule**: the pieces share no link and no contact, so each piece takes its own length on the coarse correction's line too, as on the end's rigid correction's line (b187). Each piece takes its longest length of 1, 1/2, 1/4, 1/8 and 1/16 whose own objective does not rise past its own tie band, else none. A lone joint is a piece too. Its sweep already set it at its own least objective, so its line keeps it there. The plane's own length still goes to `ctl[3]`, and its sums to `ctl[6]` and `ctl[7]`.
  - **On the CPU step**: in the whole plane's nosedive the lone joint of 9.6 now slows from 8.80 m/s to 1.10 m/s in 1.6 s, at 4.82 m/s^2 (mu g: 4.91 m/s^2), and it stays on the floor (its highest point 0.065 um under the floor's plane). A unit test holds the start plane's pin with its links snapped at 2 m/s on its wheels: it slows at 2.433 m/s^2, within 1% of its friction (a pin drags at half: 2.453 m/s^2), and it never rises over the floor (build 187: 1.66 m/s^2, and 0.020 um over the floor).
  - **On the GPU**: `lineP` writes each term's objective on both lines (`D.a.x` 1 in the rounds, as `lineP` with contacts and `linePF` without, and `D.a.x` 2 at the end). `pickP` sums each piece's terms and picks its length on both lines, and `lineW` moves each joint by its piece's length on both. `lineG`, `lineGF` and the coarse branch of `pick` are gone: `pick` keeps the start only. `pickP` keeps each piece's lengths in the third vec4 at `pfG`: x the line's own (`lineW` reads it), y a round's, z the round before's, w the end's. So after a slot z and y hold rounds 1 and 2 of each piece, as `ctl[3]` holds the plane's.
  - **The accept test**: every check that runs the CPU step on the GPU's own path compares each piece's lengths too (`pathOf`, `samePath`), and the CPU step takes them (`inp.path.als`). The contact checks hold each piece's length in each round to its own rule on its own objective, and its objective along the GPU's correction to the CPU step's exact one (`pieceLineAt`). The air check cuts its line at the first round's `pickP`.
  - **The cost mend**: build 187's `rsum`, `rsolve` and `pickP` launched a workgroup for each joint (901), even in free flight, and the phone's profile read the rigid correction at 0.35 ms a step (build 186: 0.03 ms). Now each kernel launches a workgroup for 64 joints (15 for the game's plane). Each workgroup marks which of its 64 joints are labels (`uleaders`) and takes each label in turn (`nextLabel`). In a slot that does not touch, `rsum`, `rsolve` and the end's `pickP` return at once. The rounds' `pickP` runs in every slot. The whole plane is one label, so one workgroup sums its terms, as `pick` did. Each label reads every term once, so the cost grows with the pieces of a crash: the phone's profile on the ground measures one piece.

- **The coarse correction pulls on the friction without its stiffness** [a finding at build 184; Tony's "A" of 10:43: the tree hit's precision. `tools`: none, the lab's scripts are in the session's scratch]:
  - **No kernel loses digits** (on the software GPU). In the tree hit's first slot the CPU step's coarse correction from the GPU's own places stands within 1.9 um of the GPU's (of 1156 um), and within 7.4 um in every slot (of 1685 um). So the software GPU's 32 to 209 um came from the input, and the phone's 673 um most likely too.
  - **The cause**: the coarse correction's gradient holds each contact's friction, and its model (the levels, with each contact's normal joined by Woodbury) holds none of the friction's stiffness. Within its slide band a friction is a stiff spring: mu lambda 2 / eps, with eps the slide speed times the slot's time (2.6 um in a substep of h / 32). In build 183's set, stick 283 started 2.65 mm inside the thin arm: a push of 2190 N, a friction of 1095 N, about 8e8 N/m. A nudge of 0.17 um at the contact's joints then moved the correction by 1.4 to 3.1 mm, and a nudge of the other joints by 0.7 um. With the set 1 mm short the pushes stay at tens of N, and a 0.17 um nudge moved the correction by up to 30 um (slot 8, a push of 74 N).
  - **Two mends, tried on the CPU step** (build 183's set, the same nudges): the coarse correction with no friction in its gradient: 0.7 um; with each contact's friction's secant stiffness as two more columns along its tangents (normals first, then the stiffest frictions, within the cap of 16 columns, so no slot costs more than a slot with 16 contacts today): 1.1 um. The three throws on the CPU step (glued ends at 2, 5 and 10 m/s): as it is 59, 449, 1096; with no friction 79, 431, 1144; with the stiffness 101, 584, 1164 (the coarse correction refused in 15, 43, 20 rounds as it is, and in 11, 36, 7 with the stiffness). The whole plane's splat (one run each, so one sample of a chaotic hit): as it is 4 pieces, the balance point at 0.001 m/s at 2 s, the energy's largest rise in a call 0.2 mJ; with no friction 12 pieces, 0.004 m/s, 12 mJ; with the stiffness 17 pieces, 0.060 m/s, 75 mJ. Asked of Tony (16): his A of 11:27. [Mended at build 185: the next entry.]

- **The coarse correction holds each friction with its stiffness** [b185; Tony, 2026-12-17, 11:27: "A." `coarse`, `coarseCols` and `coarseAt` in `test/cpu_step.js`; `wtan`, `crowsAll`, `yt`, `yn`, `coarseG` and the rows of kind 2 in `particle/frame.wgsl`; `wtan` and the slot `gradC` in `particle/engine.js`'s list]:
  - **The rule: each force with its stiffness, or neither.** The coarse correction's columns are first each of the first cap contacts along its normal (as before), then each friction along its two tangents at its secant stiffness at the places after the round's sweep (`tterm`'s Hs, in the plane's tangents: its two ways and stiffnesses), the stiffest first (the larger of the two), while the cap of 16 has room for both. A friction with no room, and every friction of a contact past the cap's normals, stays out of the round's gradient. A contact with no push at the slot's start has no friction. So no slot holds more columns than a slot with 16 contacts held before.
  - **The choice, on the CPU step** (from the same hit states: 15 of the solid throw, 12 of the barely throw, 32 of the fast throw and 66 of the whole plane's splat; each slot with the game's 2 rounds against a settled solve of 48 rounds): with the friction's stiffness the coarse correction took its full length in 14, 21, 57 and 10 rounds of those (as it was 9, 17, 52 and 4; with no friction 6, 19, 55 and 7) and was refused in 6, 0, 2 and 20 (6, 0, 6 and 25; 8, 1, 2 and 21). The solid throw's farthest joint from the settled solve: median 553 um (as it was 617, with no friction 594); the others the same within 1 um. No mode gained energy that the others did not (the largest rise in a slot the same in each case: 0.54 mJ in the barely throw, 9.8 mJ in the fast throw). A study that also left out the pushes past the cap changed nothing on the splat's states.
  - **On the GPU**: `wtan` runs before each round's gradient (one workgroup). Its lanes mark every friction out (a joint's count word's w: a bit a plane; a stick's point's third row's z), then its lead computes each normal row's friction in its plane's tangents and writes the friction rows (kind 2: its contact's row, then its way and stiffness in `yt`) after the normals, unmarks those frictions, and counts the rows (`yn`: the normals, all the rows). The round's gradient runs at D.a.x 1 (`gradC`), where `planeT` and `pointT` leave a marked friction out. `wcol`, `wgram`, `wsolve`, `wcomb` and the cycle take every row (`crowsAll`); the summary keeps the normals' count (`crows`). The yb buffer holds 17 vec4s more at its end.
  - **What it mends**: build 183's deep set (stick 283 2.65 mm inside the thin arm, a push of 2190 N) now passes the contact check on the software GPU (the farthest joint 2.34 um in 8 of 8 slots; the first slot's correction 1.77 um from the CPU step's, where build 184's was 209 um), and on the CPU step a 0.17 um nudge moves its correction by 0.84 um (build 184: 1.4 to 3.1 mm; a unit test).
  - **Its cost**: a slot whose contacts hold frictions runs two more columns through the cycle for each friction, up to the cap; a slot with 16 contacts costs as before, with one more dispatch a round.

- **A friction that slides stays in when the cap has no room** [b186; `slides` and `coarseCols` in `test/cpu_step.js`, `slides` and `wtan` in `particle/frame.wgsl`]:
  - **The finding** [build 185's phone run]: the wheels' check took shorter coarse corrections from its third slot (the two rounds' lengths 0.5 and 0.125, then 1 and 1, 0.25 and 0, 0.125 and 0, 0.0625 and 0, 0.0625 and 0, where build 184 took 1 and 1 in every slot), and the CPU step took 0 and 0 in slot 8. The plane on its wheels touches the floor at 12 points. Their 12 normals leave room in the cap of 16 for 2 frictions, so build 185 left the other 10 out of the round's gradient, while the line search's G holds them. The correction then aimed at a slot with no friction there, and G refused it.
  - **The rule**: a friction with no room stays out of the round's gradient only while it sticks. A friction that slides past its band (eps: the slide speed times the slot's time) in every way it has (a wheel's rolling part and its side part each, else its whole slide) stays in. Past its band its size is set by its push, mu lam (f0's slope is 1), and its stiffness only turns its way: mu lam / |u| across its slide, none along it. A friction with room still joins with its stiffness, the stiffest first, so a sticking friction gets the room first.
  - **The choice, on the CPU step** (the hit states of build 185's study, each slot with the game's 2 rounds against a settled solve of 48 rounds): on 30 states of the plane on its wheels (every fourth slot of 120), the correction took its full length in 9 rounds of 60 and a part in 51, and none refused (build 185: 2, 14 and 44; build 184: 7, 53 and 0). The farthest joint from the settled solve: median 22.3 um (build 185: 27.2 um, build 184: 20.5 um). The solid throw's 15 states and 33 of the splat's read the same as build 185 to the last digit. Every friction with no room in, sliding or not (build 184's way past the cap), read the same as the rule on all of these, and the tree hit's deep set has 2 contacts, so each of its frictions has room. The rule keeps build 185's way for a sticking friction, as a sticking friction's force without its stiffness swung build 184's correction by millimeters.
  - **On the software GPU**: the wheels took the full length in both rounds in 8 of 8 slots, the farthest joint 1.88 um from the CPU step's.
  - **Lane 0 reads every lane's marks**: `wtan` now waits on a storage barrier after its lanes mark the frictions (build 185 waited on a workgroup barrier, which orders the workgroup's memory alone, so a GPU that keeps a lane's storage writes in its own cache could show lane 0 an old mark).
  - **Its cost**: each lane tests the slide of its joints' planes and sticks' points in `wtan`, a few reads a contact; no new dispatch.

### 6. The air

- **The stall onset on a plane of hulls** [b166; an interim rule, Claude's; `stallByZone` in `proc/air.js`]. The lattice takes a flat surface's stall onset from the aspect ratio of the design's whole wing (build 94's rule: "horizontal surfaces count as one wing"). A design that grows from one hull to three has a far wider wing than its first plane: 14.1 degrees of onset, where the one hull's own wing gives 18.9. So the first plane stalled at the wide wing's angle and lost a tenth of its lift at its trim (the same start plane: 4.39 m/s on a path of -4.1 degrees inside the design of three hulls, where the one hull's own flies 3.88 m/s on -1.6). Until the step takes the stall onset of the plane as it stands (that changes the data that its kernels read: rule 14.4), each flat panel keeps the stall onset of the plane that it comes to: 18.9 degrees in the first hull's zone, 15.9 in the second hull's, 14.1 in the third's. So the first plane flies as the one hull does. The inner panels of a grown plane then stall later than the whole wing's rule says. **Build 171**: a tail panel took the hull of the last of its four corners in its square's order. The one tailplane's line between two hulls' parts comes with the inner hull (9.1), so a panel beside that line has corners of two hulls, and a panel and its mirror took different hulls, with different onsets. The whole plane's air then had a roll and a yaw, and its trim left the wing's strips at 1.2e-4 rad, where the accept test's trim line asks for flat strips. Now a tail panel takes the outer hull of its corners: the panel comes with its last corner, and that corner comes with the outer hull. The whole plane's air is the same on both sides to the last digits, and its trim leaves every strip flat (1.5e-15 rad). The onsets by zone: 18.9, 14.1, 14.1, 12.6 and 12.6 degrees.

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 995 to 1017, 7 passages, from "A vortex lattice on the paper squares [b94]:" to "The air on the CPU step [`test/cpu_step.js` and `test/cpu_air.js`, both ..."]

- **The air on the GPU** [b131: `proc/air.js`, and `particle/frame.wgsl`'s airA to airJ; `test/cpu_air.js` is their reference in the accept test]. In each step whose input says the air acts, seven dispatches run after the step's input and before the contacts' search, from the joints at the slot's start:
  1. The body frame's sums, then the frame and the rigid motion (5.6).
  2. Each panel's normal from its square's joints, its own speed past the rigid motion, its right side and its attached share.
  3. Each panel's circulation: the solved form as a matrix (the inverse of the lattice's matrix, made once on the CPU) times the right sides.
  4. Each panel's Kutta-Joukowski force, with every panel's wash at its bound vortex.
  5. Each panel's force: a strip's leading-edge thrust as vortex lift at its leading panel, the round leading edge's suction, the stall blend to a flat plate, and the friction. And its damping.
  6. Each joint's force and damping block: its panels' forces by its weights in them, half of each of its sticks' drag, and a quarter of each of its covering squares' friction.
  - The tables for the big daddy: 319 panels, 13 thousand vec4s of lists (`ast`), and a vec4 for each pair of panels (`amx`, 1.6 MB: the wash and the solved form).
  - **The table column by column** [b193, for the pace; back in rows at build 194]. Build 193 stored `amx` and `amp` column by column, so that `airG` and `airK` (a thread a row, each over its row's N columns in order) would read neighbors at each turn of the loop. On the phone it did not help: `airG` took 0.43 ms and `airK` 0.50 ms (0.37 and 0.43 in rows). Each turn waited for its read, some 1.2 us, a read at a time: in rows three turns of four found their read in the cache already. So the rows came back.
  - **Eight reads at a time** [b194; `airG` and `airK`]: each thread reads eight panels before their eight sums, which keep their order, so it waits once for eight. The numbers stay build 192's.
  - **A workgroup a panel** [b195; `airG` and `airK`, as `airN` and `airV`]: on the phone at build 194 eight reads at a time took `airG` to 0.24 ms and `airK` to 0.30 ms. Now each panel has a workgroup of 64 lanes: each lane adds every 64th column of the panel's row, side by side with the others, and the lanes' sums add up in a tree. The sums run in another order, so the air's numbers move in their last digits (the accept test's checks against the CPU's air hold them within their bands).
  - The stall blend's angle comes from the shader's own arctangent (sums, products, quotients and square roots: within 1e-7 on any GPU), because the shader language lets a GPU's own atan miss by 4096 units in the last place. The flat plate's sine is the normal speed over the speed.
  - Not in it yet: the props and the wind's field. The flaps bend from build 132, lost paper leaves the lattice from build 136, and a part that left the plane leaves it from build 137 (all below).

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 1031 to 1109, 13 passages, from "The first glide [b131: Tony's call A, 2026-12-11]. The fourth ..." to "The flow between the bodies [b146; Tony's call C, its ..."]

- **The props' pull** [b156; Tony's "B" at build 154: the props pull with a steady force; `airJ`, `test/cpu_air.js`]. While the air acts, each prop pulls its joint (the hull's front joint: `St.props`) with a steady force along the joint's own nose direction, the design's +y turned by the joint's turn. So a prop on a part that broke off pulls that part. The force is one number for every prop, the step's input word 19: the pull that holds the whole design level at its rigid trim, 97.4 mN on each of the big daddy's 5 props (`proc/air.js`'s `level`). The plane as built flies on the props that it has: the start plane has 3. No band, no charge and no throttle yet (9.2). **Build 167: each prop's own share** of that pull (9.2): `share` in `airJ` takes the trim's differential from the step's word 40 and each prop's place from the air's table.

### 7. The paper phase

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 1115 to 1117, 2 passages, from "The dart is "a strategic burn of height to collect ..." to "[Tony, after build 145] "Paper plane folded 8.5\"x11\" paper, matchsticks ..."]

#### 7.1 The fold round [b94]

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 1121 to 1127, 7 passages, from "The fold list is the classic dart: two nose folds ..." to "A correct trim keeps at least a 5% static margin."]

#### 7.2 The live dart [new: Tony, 2026-12-02]

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 1131 to 1135, 5 passages, from "The folded sheet is a live structure: a mesh of ..." to "The test: an unhurt dart flies like the build 94 ..."]

#### 7.3 The slingshot [b94]

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 1139 to 1140, 2 passages, from "A pull down launches the dart." to "The slingshot gets its progression layers later. [later]"]

#### 7.4 The controls: flick to fold [b94]

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 1144 to 1147, 4 passages, from "A swipe bends one of the two trim tabs on ..." to "On the live dart, a tab is a crease on ..."]

#### 7.5 The camera: "we are the plane" [b94]

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 1151 to 1155, 5 passages, from "The camera rides at the tail and fills the screen. ..." to "On the live dart, the camera rides the body frame ..."]

#### 7.6 The flight's rules

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 1159 to 1161, 3 passages, from "A ground touch bounces, and the dart continues with less ..." to "A tap collects a pickup in range. A pickup that ..."]

#### 7.7 The falcon [b94]

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 1165 to 1167, 3 passages, from "After a minute above the treetops, one peregrine falcon comes. ..." to "A hit: the falcon catches the dart in its beak ..."]

### 8. Time and the big moments

#### 8.1 The clocks

- Game time runs at 60% of real time in flight. [b94] [b181: at the scale between the options' two pips (3.5): the top pip in normal play, 60% until Tony moves it. The accept test's flights take 100% as their top.]

- Slow motion slows it further (8.2). [b94] [b181: the scale eases from the top pip toward the bottom pip, and the sim takes shorter slots as it falls (8.2).]

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 1175 to 1176, 2 passages, from "A hit-stop holds game time still for 40 to 70 ..." to "When the GPU's answers come late, game time slows further, ..."]

- An impact plays in slow motion. A substep steps a fifth of a step of game time (5.7), and it takes a frame's slot as a step does. So game time slows to a fifth while the impact lasts, and the frames keep their slots. [Tony, call 1A at build 104. Built in b105. Replaced at b181 (Appendix A): Tony, 2026-12-17, 02:00: "Before it always dropped to 30fps at the same time and then it all felt weirdly choppy." A substep counts its own time now, and the eased slow motion of 8.2 slows a hit.]

- **A slot that has not answered** [b181, `proc/clock.js`]. The clock counts each slot that has gone to the GPU at its own kind's time (h / 2^js), and at most twice the slot before it, the GPU's own rule since build 180 (5.5). When an answer comes in, the slots after it count again. Up to build 180 each such slot counted as h. In a hit on the phone up to 16 substeps waited in the GPU's queue, so the frame's game time and the view's guess ran up to 133 ms ahead of the plane (0.7 m at 5 m/s): the judder (9.5).

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's line 1179, "The camera, the controls, the hit-stop and the overlay run ..."]

#### 8.2 Slow motion [b94: build 88]

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 1183 to 1188, 6 passages, from "Each stick lost in the last 10 s counts, less ..." to "Several enemy attacks also slow time. [new: b87]"]

- **The hit's slow motion** [b181; Tony, 2026-12-17, 01:40: "Bring back cinematic eased slomo for the impact. On first contact, calculate if 10 sticks will break. If yes, reduce the timestep of the sim to slow time during impact. Ease the timestep smoothly in and out, as the plane crashes through the gap." At 02:00: "this time we are doing the slowmo by changing the timestep". Asked how to decide, at 01:57: "Do a fast approx solve of the one rank and decide the slowmo factor down to 15% time if we may lose 15 parts." `proc/slowmo.js`, `proc/clock.js`]. It replaces build 88's count (above) in the new code.
  - **The trigger:** a hit's first slot: the summary's fastest contact (words 25 to 34, 5.7) comes in faster than the stop speed (0.4 m/s), after slots with no hit.
  - **The one rank's guess** [Claude's reading of "the one rank": the cell rank that the contact meets, the rank that the double tap's cut takes (9.3)]. The plane's mass at the contact: its rigid share, 1 / (1/M + |r x n|^2 / I), with I as a ball of the plane's spread (the plane's turn is not known on the CPU in a throw). The contact as a spring: the wood's or the ground's stiffness in series with a stick's along its length. If its peak force stays under one glued end's strength (37.9 N in pull), no glue breaks, and no slow motion comes. Past it, the energy that crushes (the hit's, less what the spring gives back at that force) buys the rank's sticks from the contact inward, each at the energy that its two glued ends hold at their strength (0.53 mJ an end: the glue's peel energy over the four sides that grip it). Energy left past the rank's last stick cuts the rank through, and the sticks beyond it on the hit's side count too.
  - **The depth:** the guess over 15 parts (Tony's number), at most 1. Depth 1 is the bottom pip. The scale is top x (bottom / top)^depth, so it moves evenly in its logarithm.
  - **The ease:** the depth rides a critically damped spring in real time, 12 rad/s into a hit (most of it in about 0.3 s) and 3 rad/s out of it (about 1.3 s) [Claude's play-feel numbers]. It never swings past either pip.
  - **The hold:** the depth holds while the hit's slots keep hitting or breaking glue, and 0.12 s of game time after the last of them it lets go [Claude's number]. [b197: the impact time's low pip (3.5), in real seconds, 0.8 s at the start. Its game time is that at the scale of the crash's depth (`proc/clock.js`'s `scaleAt`), so a lighter crash holds as long on the screen as a deep one.]
  - **The time step:** the slots take the least kind js = round(log2(top / scale)), h / 2^js (word 41 of the step's inputs, which `tdecide` reads, 5.7). So a frame keeps about the slots of normal play, and the slow motion costs the GPU no more than normal play. An impact's own substeps still come where its contacts need them (5.5), and the floor's reach still grows a slot back at most twofold.
  - **On the phone** [a measure at build 180]: a slot with contacts costs about 28 ms of the GPU, ten free slots. In the contact itself the GPU sets the pace, below the bottom pip. The work in flight (14.2) keeps each frame to the GPU's budget, so the hit crawls on even frames.
  - **The guess is an upper bound** [Claude's note at b181]: on the whole matchstick plane every tree throw guesses past 15 (the 2 m/s throw too: 444 sticks, its rank cut through), because the guess spends all of the hit's energy on glue. A hard landing at 1.5 m/s on the wheels also passes 15, and a 0.5 m/s touch guesses none. The phone will show whether that reads right.

- **The cut's guess** [b182; Tony at build 181's question: "B." (the guess counts only the parts that the hit would cut off the plane, so a crumple gets a lighter slow motion)]. It replaces the one rank's guess. The same spring as before gives the hit's peak force.
  - **The cut**: on a wing, the rank's side toward the middle (the sticks there carry the rest of the plane past the hit); on the middle line (a nose or a tail), a plane one stick length in, across the way into the plane. The sticks across the cut hold its force, each at a glued end's strength in pull (37.9 N).
  - **A cut**: the peak force passes that hold. The depth is the parts beyond the cut (sticks, and squares with every corner beyond) over 15.
  - **A crumple**: short of it. The depth is that share times the hit's energy over the energy that the spring holds at the cut's force (hold^2 / (2 k)), so a crumple is always lighter than a cut.
  - **On the matchstick plane** [Claude's CPU trial at the joint of build 181's tree throws, joint 160: 57 g at the contact, 16 sticks across the cut, 607 N]: 2 m/s crumples at depth 0.26 (the scale from 60% to 42%), 3 m/s at 0.58, and from 4 m/s it cuts, 103 parts beyond (depth 1, 15%). The splat's nose at 10 m/s cuts 5 parts (depth 0.33, 38%). A landing on a wheel at 1.5 m/s: 0.01.
  - **Against build 181's phone run**: the 2 m/s throw lost no part (a crumple: right). The 10 m/s throw lost 43 joints and 6 squares (a cut: right). The 5 m/s throw lost 1 joint and 1 square, with 37 broken ends at the wing roots: the guess calls it a cut, one step deeper than the sim.
  - **The first draft** weighed the hit's push (its mass times its approach) against the sticks' hold over `PHYS.build.contactTime` (2 ms), a time from outside the spring. The spring's own contact lasts about 1 ms, with a peak of 1538 N at 10 m/s. With 2 ms no tree throw was a cut, so the draft went no further.

- **The floor stays off a resting slot** [b182, `tdecide` and `test/cpu_step.js`'s `step`]: the slow motion's least kind holds in a slot with no contact or with an impact. A slot of h that rests on a contact with no impact stays implicit Euler at h (5.7). Build 181 made those slots BDF2 substeps: the whole splat's resting plane jittered, each jitter read as a hit, and the slow motion never let go. The clock expects h after a resting slot (`C.flat`). The CPU step's whole splat with the least kind at h / 4: no substep after 1 s.

#### 8.3 The big moments

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 1210 to 1220, 7 passages, from "A hit gets its first response on its own frame: ..." to "The paper ripple [b94 in part]:"]

### 9. The matchstick phase

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's line 1224, "The matchstick plane is deliberate and a little fat: big ..."]

#### 9.1 Design and growth

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 1228 to 1244, 10 passages, from "The player designs through a growth generator, not a free ..." to "The one-prop plane carries only seats, where the windows will ..."]

- A crew box, a little pointed at the front and the back, with papered sides. Its windows are one cell tall and three bays long, with a platform at each pair. The box is two rows tall on smaller planes and three after four props. Turret posts fit in the windows.
  - [Tony, 2026-12-15] "The windows open to the top (remove 6 paper) squares and support per window)", and "Frame as needed for strength otherwise open. There will be weapon turrets put on the windows when we get there." So a window has no paper over it, and no stick over it but those that the box needs for strength. Not built yet (see "One plane, one smooth growth" below).

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 1247 to 1270, 17 passages, from "A high wing on the box's roof, braced by struts ..." to "Her pace [Tony, 2026-12-11, asked how fast the growth is ..."]

- **Build 156: the plane starts small and grows in flight** [b156; `proc/grown.js`, `proc/spider.js`; Tony, 2026-12-13: "small to big growing plane flies through medium dense woods", and "Minimum game doesn't even need ground"].
  - **The start plane** is the big daddy's middle: every joint within 0.30 m of the middle line that holds together. The whole body with its nose and its prop, both booms with their props, fins and tail, and the wing out to the booms' stations: 696 of 1098 joints, 148 of 231 g, 3 of 5 props. It trims at 3.0 degrees and 7.5 m/s and sinks at 4.2 m/s (1 in 1.5), from 3000 m. As the wing grows the flight flattens: on the CPU step 2.6 m/s of sink at 6.4 m/s after 45 s (174 parts).
  - **Why this middle: a study of the big plane's parts as rigid planes** [`proc/grown.js`'s header; the numbers are the spiral mode's time, from the lattice's forces]. The big daddy's wing is flat out to 0.29 m and rises from there, most at its tips. A plane without its outer wing has little to bring a dropped wing up again, and its two fins turn it into the slip. Whether it holds a straight line then hangs on its speed. With the whole nose it is nose-heavy and fast, and at every span from 0.30 m to the whole wing a bank dies out (it halves in 1.3 to 5 s). With the nose cut at 0.75 m the plane glides twice as flat (5.4 m/s, 1 in 2.9), and at no span below 0.8 m does it hold its line (a bank doubles in 0.3 to 3 s). On the CPU step that plane spiralled within 10 s while the spider built. So the start plane keeps its whole nose, and the growth goes along the span alone.
    - The whole plane by the same count: a bank halves in 1.3 s.
    - The start plane has little damping in roll (its span is 0.6 m). One ring's sticks on one side alone (3 g) roll it at 15 degrees a second, one paper square's lift at 5, and an engine's prop on one side alone turns it with 46 mN m (`tools/asym_study.js`). So the spider builds each part and then its twin on the other side (below).
    - The flights on the CPU step with the spider at her own pace and no hand on the controls (`tools/fly_spider.js`), and what each one changed:
      1. With a balance of counts between the sides: 85 s of the growth with no crack (300 parts), the bank within 14 degrees, the heading 90 degrees off. Then, in the ring of the outer engines, her load ran out of sticks and she laid six squares on one side: a bank of 18 degrees and 52 cracked ends.
      2. With a new load fetched first, and a square laid only when the other side's could follow: the same ring banked 14 degrees within 25 s, because an engine's nose joint (2 g, and its prop's pull) stood on one side alone for many parts.
      3. With each part followed by its twin (the rule now): the same ring for 25 s (84 parts), the bank within 1.2 degrees and the heading within 2. One glued end cracked, and she mended it 6 s later.
    - The whole growth did not fly on the CPU step under the last rule (a minute of game time takes 15 minutes there): the phone's play decides. Nothing holds a heading yet: the auto trim (9.4) is not built.
  - **The order** (`proc/grown.js`'s `ranks`, `proc/spider.js`'s `pick`). 16 rings from the start plane to the whole wing, each about one station of the wing. She takes the lowest ring with a part that she can build. In a ring: paper first, then the sticks that are not built, then the damaged sticks. Then the part nearest to her place. Beyond the start plane she builds each part and then its twin on the other side (`ranks`' `mirror`: every part of the design has one): left, right, right, left, one walk across the plane for two parts. In a super heal's run she builds 6 parts and then their 6 twins, where a lead lasts a tenth of a second. A twin that she has no load for waits for the load, so no side runs ahead.
  - **Her pace** [build 94's numbers, `PHYS.spider`]: she walks from her place to the part's middle at 4.5 m/s and works 0.2 s on a stick and 0.1 s on a square. The part joins the input log at the step where that ends. 38 parts in the first 10 s, so the 1072 parts of the growth take about 5 minutes of game time. She plans from her own copy of the plane (the newest read, with the parts that she sent since), so she does not wait for a read between two parts.
  - **Her load** [Tony, 2026-12-13: "The spider can carry 20 sticks and 20 paper and prioritizes patching small holes as she passes them so the extra paper keeps useful building happening before the spider needs to get more sticks."]: 20 sticks and 20 paper (it was 10 paper on 2026-12-11). She builds what her load allows, and with nothing left that she can do she walks to the nearest engine on the plane and takes a new load. A cracked end takes her glue alone.
  - **The super heal** [Tony, 2026-12-14: "I need a slow charging super heal power that cuts the fix times to 0.01s and gives the spider infinite parts for a bit."]. A button with its charge. The fix time in its run is 0.01 s (Tony's number), and her load has no end. Claude's numbers: 60 s of cruise for a full charge, and a run of 8 s of game time. Her walk stays as it is, so a run builds 25 to 40 parts a second, 200 to 300 parts (39 a second in the page's own loop at the start plane).
  - **Her marker** is a dot on the screen at her place on the frame. Her look, her web and her catch are later builds (10.2).
  - **What Tony said after build 155, kept here in his words:**
    - On the paper's mend (the question was A, only paper that left the step, or B, all at once): "C. The spider heals paper as she gets there, the flying paper representation exports from the physics and persists till its off screen. Look at build 94s spider and hamster behaviors. They were pretty working. Once we get free flying, and flight data, we will do fine." Build 156 builds the first half: she mends a square when she gets there. The second half is not built: paper of that square that still flies goes at the mend, as in build 155 (16).
    - On recoveries and fuel: "In emergency recoveries, the spider takes down the paper on the unhurt side to help equalize the lift and drag, till the auto trims can hold trim level. The player may need to increase the throttle(s) slightly to keep altitude. This is where the fuel econ game lives later. Can the hamster charge enough in one engine, while we trim out the inequalities of running one down, to keep cycling and keep the plane in the air. Can I run one 2 prop 10 band engone down hard while the 8 prop 40 band engine charges. Asymmetric assignments by the player. We wil keep this in mind when we add props and rubbr bands. Props add torque efficiency, less spin charge spent for the same thrust, up to 8 props per engine."
    - On build 155 in play (2026-12-14): "It's looking cool the way the structure gets covered over emergency like then tweaked and fixed later on the damaged but holding spars. But new build should be clean frame shape. I need a slow charging super heal power that cuts the fix times to 0.01s and gives the spider infinite parts for a bit. Yeah a lot works but the smallest correction might be a little more throttle somewhere or a little overshoot on the rudder." Claude reads "clean frame shape" in three ways and asked which (16): a new flight starts from a clean frame; what the spider builds stands in the design's shape; a damaged spar is mended so that the frame is clean again. Build 156 does what the three share: the join places each new joint by the design's shape from its stick's end, a damaged stick is mended, and a saved flight from build 155 does not load.

- **Build 157: the game's plane is the wee one prop** [b157; `proc/main.js`'s `plant`, `proc/grown.js`'s `rings`; Tony, 2026-12-15, after he flew build 156: "We should start from a wee one prop plane. The game is about smoothly growing the plane bigger and bigger by collecting bits. For now the bits are free and we're tuning the feel of it."].
  - **How Claude's reading drifted.** Build 156 read "small to big growing plane" as the big daddy's middle that grows along its span: 696 joints, 148 g and 3 props at the start. Tony means the game's whole arc: the family's smallest plane first, and then bigger and bigger. His earlier calls say the same. Builds 88 to 90: "the planes grow smoothly from the one-prop plane to five props and more, one square at a time". Build 81: every prop count is a stage in a smooth growth, "the wing, booms and tail grow smoothly while the crew box moves", and "the spider takes the box to make each new engine".
  - **No wee plane lies inside the big daddy** [the frames' own places]. The big daddy's centre prop sits at the tip of its nose cone, 17 bays (0.82 m) ahead of the wing's leading edge. Its tail sits 16 bays (0.77 m) behind that edge, on the booms and the pylon. Its other props sit on the booms and the nacelles, off the middle line. So each part of it with one prop on the middle line holds the whole body, which is build 156's start plane without the booms' props. The family's five planes are five frames:
    - the one prop: 429 joints, 826 sticks, 314 squares, 87.3 g, a span of 1.00 m, its prop 14 bays ahead on the keel, its tail 9 bays behind
    - the little box: 649, 1274, 498, 133.4 g, 1.13 m, its two props 3 bays ahead on the booms, its tail 16 bays behind
    - the middle box: 685, 1349, 518, 143.0 g, 1.40 m
    - the four props: 895, 1781, 690, 190.3 g, 1.70 m
    - the big daddy: 1098, 2189, 853, 231.3 g, 1.97 m
  - **What changes from one prop to two.** The tail goes 7 bays (0.34 m) back. The keel gives way to the crew box. The centre prop goes, and the booms take two props. The outer wing stands at other angles (15 and 35 degrees on the one prop, 25 and 45 on the little box). The props' line lies at another height, and the booms with it. A small plane cannot carry the far tail: the booms' and the tail's weight 16 bays back needs about 2.7 times the moment that a keel of 14 bays with its prop gives [Claude's count from the sticks' weights]. So the small plane's tail sits close, and the growth must move it.
  - **So the page's plane is a stage of the family** (`plant`). The engine's frame is the stage's own, with its levels, its air, its start plane and its jobs. The game plants the one prop. The accept test plants the big daddy for its run, because its flights and its numbers are the big daddy's, and it plants the game's plane again at its end. A plant makes a new engine and a new renderer on the device. The plane before goes, with its buffers, its snapshots and its input log. The engine's pipelines stay with the device (`gpu.kit` in `particle/engine.js`), so a second engine compiles nothing.
  - **The one prop as a rigid plane** [`STAGE='one prop' node tools/stab_study.js 0.27,9 0.30,9 0.35,9 0.40,9 0.45,9`]. Whole: 87.3 g, level at 3.10 m/s and 6.5 degrees on 166 mN from its prop, and a bank halves in 1.1 s. Its parts by half span, each with the whole keel and the same pull:
    - 0.27 m: 62 g, 6.2 m/s, 15.6 degrees down, a bank halves in 2.6 s
    - 0.30 m, the start plane: 311 joints, 66.3 g, 5.3 m/s, 9.2 degrees down, a bank neither grows nor dies (it halves in 204 s)
    - 0.35 m: 72 g, 4.7 m/s, 6.0 degrees down, a bank doubles in 12 s
    - 0.40 m: 77 g, 4.1 m/s, 3.6 degrees down, a bank doubles in 7.4 s
    - 0.45 m: 82 g, 3.9 m/s, 3.2 degrees down, a bank halves in 5.4 s
    - So from about 0.33 to 0.42 m of half span the plane leans slowly by itself, where the big daddy's start plane held its line at every span. At her pace the spider passes those spans in about 25 s. Nothing holds the heading yet (9.4).
  - **The one prop's growth.** The start plane is its middle, the joints within 0.30 m of the middle line: the keel with the prop and the seats, both booms, the tail between them and a cell beyond, and the wing's flat part. 302 parts wait, in 5 rings (`rings`: a ring each 4.3 cm of span, which gives the big daddy its 16). At her pace the growth takes about 80 s of game time.
  - **In the page's own loop** [`tools/page_play.js`, the software GPU, 0.4 s a step]. The start plane cruises at 5.3 m/s with a sink of 0.9 m/s (the rigid trim: 0.85). She builds 13 parts in the first 3.5 s. A super build from step 38 builds all 302 parts by step 340, a part a step, with no damaged stick: 87.33 g at step 387, 4.5 m/s and a sink of 0.2 m/s on its way to level flight. A cut at 0.2 m after it snaps 14 sticks, and the plane is the 62.7 g part. The cut part leaves the step 2 s later, and she builds there again at a part a step. No page error.
  - **The whole growth on the CPU step** [`node tools/fly_spider.js 10800`: the spider at her own pace, no hand on the controls, 90 s of game time in 6 minutes]. She builds all 302 parts in 89 s, with 11 loads. No glued end cracks and no stick snaps. The bank stays within 3.7 degrees. The heading wanders 39 degrees to one side and ends 23 degrees off. The plane ends whole at 87.3 g, level at 3.20 m/s with a sink of 0.02 m/s. The coarse correction takes no step in 24% of its solves (5.4: the levels' matrices do not hold the newest parts). Build 156's growth of the big daddy did not fly whole here: a minute of it takes 15 minutes.
  - **Where build 157's growth ends.** It ends when the one prop is whole. The next size is another frame. Claude asked Tony which way the growth goes on (16).

- **The order: the mends before the new sticks** [b157; Tony's answer to the question on "clean frame shape" (above), 2026-12-15: "yes. Papering damaged spars before straightening them is good gameplay. Building crooked is not."]. In a ring: the paper, then the damaged sticks, then the sticks that are not built. A mend gives a stick its glue again, and the glue pulls the frame to the design's shape. So no new part stands on a crooked one. Build 156 built the new sticks before the mends. From build 189 a damaged stick that stands too far off its design to glue gets no mend: she takes it off in the mend's place, the paper on it first, and its joints come back at their design places. A new stick that stands so far off waits (5.4). From build 192 she leaves paper that overspeed would peel again (the paper's flag, 5.2), and builds sticks and joins first.

- **The order of the new sticks** [b168; `pick` and `held` in `proc/spider.js`; Claude's mend, from the growth flights below]. Of the new sticks in a ring she builds first a stick between two joints that stand on the plane. Next comes a stick that brings a joint from a joint that two glued sticks or more hold. A stick that brings a joint from a joint that one stick holds comes last. Within each, the nearest comes first. Build 155's order had the first rule (5.4, the join's order), and the spider of build 156 lost it.
  - **Why** [`tools/fly_trim.js` with a log of each stick's bends when it was built: `STAGE='matchstick plane' RING=15 GROW=1 LEVER='0,0.7' CHARGE=3`, the third hull's last ring]. With the nearest first, she built the tail's last row as a chain from its inner edge: one stick from the row before, then four bays out along the row to the keel and the truss under them, each new joint from the last. The chain hung on one glued end. Its weight and its air turned that end 1.6 degrees, and the chain's end at the keel sank 5.9 mm under its place. Each stick that then joined the chain to the row before or to the keel started with a bend of 5 to 9 degrees, and it cracked in its first slot. The cracks spread to the keel and the fin: 30 to 39 cracked ends from 12 s on, mended and cracked again. The plane turned 84 degrees in 24 s with its fins at the end of their free travel.
  - **With the order above** the same flight built ring 16 (102 parts in 20 s) with no cracked end. At 8 s the trim's fins came back from the end of their travel to 1.6 degrees, the third prop's balance, and the plane flew straight (its heading within 7 degrees). From ring 21 the fourth hull's fin had cracked in its bottom bay (up to 29 cracked ends from 22 s on). With the order and the flap spar's join (5.4) the same flight built 143 parts in 28 s with no cracked end. The trim counted four props at 22.6 s, and the plane's heading came back from 48 degrees off to 3.
  - A joint that two sticks hold carries a new stick with little sag, so the next stick that closes a loop fits. A stick from a joint that one stick holds still comes when nothing else can, so a chain in the design (a strut, a spar's tip) still grows.

- **The super build** [b157; Tony, 2026-12-15: "Super heal should be super build. And as it is, it doesn't add much build speed as the largest wait is spider travel. For super build the spider "teleports" with an extreme travel speed."]. In its run she goes from part to part at 4500 m/s (Claude's number: 1000 times her walk, so no way on a plane takes a step), and a part takes its fix time alone: a part a step, 120 parts a second of game time. Each part's twin follows it at once. Build 156's six parts before their twins are gone, since no walk is left to save. The charge (60 s) and the run (8 s) stay as they are.

- **One plane** [Tony, 2026-12-15, after build 157's report]: "Small to big. The minimal 1 prop plane, to beyond the big daddy, smoothly grown as it's flown, reconfigured one piece at a time after its been broken, then built again. There is only the one matchstick plane, that smoothly grows larger. This is a detailed game system, the procedurally growing and shifting plane." And on the growth past the one prop: "1. A. And the notes above. I'm expecting at least one plane design phase during the proceduralize the plane phase."
  - **Claude's reading, and how it drifted.** Build 157's report spoke of five planes of a family, and of a spider that carries the plane from one to the next. Tony's plane is one plane: a generator with a size, from the least plane with one prop to sizes past the big daddy, where the next size differs by a few parts. The five named planes are samples of it, and they may change shape in the plane design phase.
  - **What the engine needs for it.** A part that comes off (build 158: 5.4). A frame that grows in flight: the plane as it stands together with the next sizes' parts, made in the background and taken at a step, with the state of the joints that both frames hold. The spider's order through a size step: what comes off, what comes on, and the balance on the way. A joint's mass that follows its built sticks: today it is the design's, built or not, which is wrong for a frame that holds two shapes at one place.
  - **After a break** the plane is reconfigured one piece at a time and then built again. His earlier rules stand for it: "When damaged it should equalize taking parts off before building back up" (after build 145), and the paper that comes down on the unhurt side in an emergency (2026-12-13, above).

- **How the plane grows up** [Tony, 2026-12-15, after build 158's report and its sketch of two least planes; three messages].
  - 13:02: "You can start with 1 tail but dual and more tail/fuselage is desirable, else one hit takes the whole tail authority out. Thin[k] of the plane growing more like an animal maturing. The plane is the players baby. They want to grow it big and collect more parts and fly higher and farther and bigger. They start with too few bands to continuously fly a small plane and hoard them till a huge plane always has plenty of extra thrust stored. They start with a handful of sticks and paper and collect and grow. The plane should have growth stages like a frog. The plane should start small, and grow bigger until it's silly looking. There will be a performance based max size eventually."
  - 13:08, after he stopped Claude's first answer ("Ok calm down man."): "The stages should start easy to take off/land and the big plane can be hardest to take off. Early game will have a pulse and glide phase where the player has to land and wait for the hamster, and struggles along till they have enough rubber bands collected to stay going. Rubber bands are generally not lost, though half the band count in that one engine is cut with a fully lost engine. The small plane should be nimble where the later plane will need planning ahead. We're growing up from write brothers to AC 130. We are not frog or bird planes, that was what is referred to as a metaphor."
  - 13:17: "I've just remembered the ac130 has just one tail. We grow up to planes with at least three tails. Cause the birds attack the tail so you need resilience via some redundancy."
  - **Claude's reading.** The animal and the frog are metaphors for growth in stages: the planes are planes. One plane grows up from a small first plane of the Wright brothers' kind to a big plane of the AC-130 kind, until it looks silly, and the phone's speed sets its largest size. The first stage may have one tail (call B of build 158's report). The grown plane has three tails or more, because the birds attack the tail and one hit must not take all tail authority. The first stage is light, nimble and easy to take off and to land. The big plane is heavy and slow to answer, needs a plan ahead, and is the hardest to take off. The bands stay with the player: a fully lost engine loses half of its own bands. The player starts with a handful of sticks and paper and with too few bands to fly without a stop (the pulse and glide phase, with a landing to wait for the hamster), and hoards bands until a huge plane has thrust to spare.
  - A stage is a prop count, as before (build 81: 1, 2, 3, 4, 5, maybe 6 to 9). What is new: each stage's character, and the tails' count as a rule of the grown plane.
  - [Corrected at build 160 by Tony's words of 15:12, below.] The matchstick plane is one stage of the game, and it has no stages of its own. Where this reading says "the first stage", read the plane while it is small. Where it says "the stages", read the plane's sizes along one growth. A prop count is a size that the growth passes, not a design of its own.

- **One plane, one smooth growth** [Tony, 2026-12-15, after build 159's report and its phone run; two messages].
  - 15:12: "Both. While we're working on the plane: The windows open to the top (remove 6 paper) squares and support per window) There is one matchstick plane stage, that grows smoothly from one prop to two props with an oddly big wing on one side, and then two props, and the trim accounts off-balance configuration so the plane remains mostly stable as it goes. And it grows on to 5 props and more, in one smooth grow. A little bit of wing sweep angle is desirable. Lower dihedral is desirable. Stable flight is desirable."
  - 15:19, his answer to Claude's question on the windows (A: the sticks that hold the 6 squares go too. B: they stay as an open frame): "Frame as needed for strength otherwise open. There will be weapon turrets put on the windows when we get there."
  - **Claude's reading.**
    - "Both" answers build 159's call: the hull grows with the wing, and the auto trim comes too.
    - The matchstick plane is one stage of the game. It grows in one smooth run from one prop to five props and more. On the way its shape is lopsided: the second prop comes on one side, with a wing that is bigger on that side, and then the other side follows. The trim takes up the lopsided shape, so the plane stays mostly stable as it grows (9.4).
    - The wing has a little sweep and a lower dihedral, and the flight stays stable. Build 160 does this on the one hull (below).
    - A window is open to the top. Its 6 paper squares go, and with them each stick under them that the box does not need for strength. The sticks that the box needs stay, as an open frame. Turrets stand on the windows later, in the crew phase (12). Nothing of the turrets is built before Tony calls for it.
  - **How Claude's reading drifted** (named to Tony at build 160). Builds 158 and 159 called the one hull "the first stage" and the plane with two props "the second stage", as if the plane changed from one design to the next. Tony's frog (13:02) was a picture of growing up, and his "stages" (13:08) are the plane's sizes along one growth. The generator's list (`GROW.stages` in `proc/grow.js`) holds the one hull and build 94's five planes as separate designs. They serve the lab and the accept test until one design that grows takes their place (16).
  - **What follows for the growth's order.** Today the spider builds each part and then its twin on the other side (10.2), so the plane is never lopsided by more than one part. Tony's growth goes one side first, by a prop and a stretch of wing, with the trim holding the plane. So the order changes when the second prop comes, and the auto trim comes before it.
  - **The windows are not built yet.** The game's plane has no crew box, so nothing of it would show in play. They come in the step in which the hull grows into the box. They change the big daddy's frame, which is the accept test's plane, so the phone decides them (14.4).

- **The one hull: the plane while it is small** [b159, which called it the first stage; b160: its swept wing; `proc/grow.js`'s stage `one hull` with `single`, `sweep`, `inc`, `keelMin` and `start`; `proc/grown.js`'s `x0`; the game's plane, `GAME` in `proc/main.js`].
  - **The plane.** One hull, the keel: a triangle truss with the prop at its front, 11 bays ahead of the wing, and the tail at its back. A wing 4 bays deep, at 4 degrees to the keel, with a sweep of 14 degrees and a dihedral of 7 degrees from its first bay on each side (build 159: no sweep, a dihedral of 12 degrees, and the keel 12 bays ahead of the wing). A tailplane 6 bays wide and 2 deep on the keel's last bays, with a spar under each of its edges as deep as the keel's truss (its two middle joints are the keel's lower chords' own). One fin of one row on the keel. No booms, and no seats yet (they come with the crew). Whole: 205 joints, 401 sticks, 145 paper squares, 43.75 g, 0.572 m of span, 0.98 m long. It holds level at 3.56 m/s on 101.4 mN, its keel at 4.2 degrees (build 160, before the spars' ties: 397 sticks, 43.5 g, 100.5 mN; build 159: 208 joints, 403 sticks, 148 squares, 43.9 g, 0.566 m, 1.03 m long, 3.40 m/s on 99.0 mN, the keel at 4.9 degrees).
  - **The start plane**: the keel, the whole tail with its fin, and the wing's inner 0.38 m (173 joints, 38.2 g; build 160: 38.0 g; build 159: 176 joints, 38.5 g). The stage names its own half span for the start (`start: 4` bays), where the other stages keep the 0.30 m of build 156. The growth has 2 rings and 84 parts. On the whole plane's pull the start plane flies at 4.59 m/s and sinks at 0.33 m/s (4.1 degrees down; build 160: 4.57 m/s and 0.32 m/s; build 159: 4.66 m/s and 0.43 m/s, 5.3 degrees down). That is its rigid flight with flat strips. From build 163 the auto trim holds it on its front side's edge instead: 3.81 m/s with a sink of 0.06 m/s (9.4).
  - **What build 159's study found**, on the straight wing with a dihedral of 12 degrees [`tools/stage_scan.js`, `tools/stage_study.js`: the rigid plane at each span of its growth; `tools/fly_stage.js`: flights on the CPU step. The numbers are Claude's].
    - **A hull that does not grow makes a fast start plane.** A growing wing brings its weight behind the balance point, and its lift moves ahead as its aspect ratio grows. So the margin falls as the plane grows (here from 0.33 to 0.19), and with one wing angle the small plane trims at a smaller lift: the start plane is the fastest plane of the stage. Every design of the scan kept a ratio of 1.4 to 1.7 between the start's speed and the whole plane's, by the span that the stage adds (1.4 for a wing that grows from 0.38 m to 0.57 m). The same holds for the booms' stages (the one prop's start plane: 5.3 m/s against 3.1). The mend is a hull that grows with its wing (the prop at the front of the keel as it is built), or the auto trim. Neither is in build 159.
    - **Build 163's correction of that line** [the numbers are Claude's]. The line holds for flat strips. Build 161's trim then held one wing angle at every size, the whole design's, and that alone kept the small plane fast: a start plane with a keel 2 bays shorter still flies at 4.15 m/s at that angle, where its own balance with flat strips gives 3.46 m/s. So the two mends worked against each other as built. From build 163 the trim finds the attack for each size (9.4), and the start plane flies at 3.81 m/s with a sink of 0.06 m/s, with the hull as it is.
    - **What a shorter hull and a smaller tail give with that trim** [`tools/small_planes.js`: each small plane as a design of its own, with the trim of build 163. "Holds its height from" is the least pull at which the trim finds a level path, as a share of the game's pull of 101.4 mN]:
      - The whole one hull (wing 0.57 m, tail 6 bays, keel 11 bays): 43.8 g, margin 0.18. It holds its height from 91%, at 3.18 m/s there. Its glide is 1 in 4.6.
      - The start plane as a design of its own (wing 0.38 m, tail 6, keel 11): 37.4 g, margin 0.28, from 98%, 3.52 m/s, 1 in 3.6. (The game's start plane weighs 38.2 g, since its joints carry the design's masses, and it needs a little more than the game's pull.)
      - Wing 0.38 m, tail 4, keel 11: 35.0 g, margin 0.26, from 92%, 3.57 m/s, 1 in 3.6.
      - Wing 0.38 m, tail 6, keel 9: 36.0 g, margin 0.16, from 89%, 3.39 m/s, 1 in 3.8.
      - Wing 0.38 m, tail 4, keel 9: 33.6 g, margin 0.13, from 82%, 3.42 m/s, 1 in 3.8.
      - Wing 0.29 m, tail 4, keel 8: 29.7 g, margin 0.16, from 85%, 3.68 m/s, 1 in 3.3.
      - Wing 0.29 m, tail 2, keel 7: 26.6 g, margin 0.04, from 73%, 3.66 m/s, 1 in 3.4.
      - Wing 0.19 m, tail 2, keel 6: 22.7 g, margin 0.06, from 78%, 4.13 m/s, 1 in 2.7.
      - So a smaller plane of this family is lighter and needs less pull, but it is not slower: a small wing must fly faster, and it glides worse. The whole one hull is the slowest plane and the best glider. A shorter hull with a smaller tail saves a tenth of the start plane's weight and about a sixth of its pull. A nose that grows needs a prop that moves with it: a prop as a part of its own, which the second prop needs too (16).
    - **The tail's size decides whether a zoom dies out.** With a tailplane of 12% of the whole wing (6 bays by 1 behind a wing of 0.76 m) the whole plane was steady at its trim, and a speed 20% over the trim died out. A speed 36% over it did not: the plane fell into a cycle of stall and dive that did not end (pitch from 50 degrees down to 30 up, 1.7 to 6.2 m/s). A super build from the start plane, or Home's build back, gives that speed. With 21% (6 bays by 2 behind that wing) a super build from the start plane still ended in the cycle. With 28% (8 bays by 2 behind that wing, or 6 by 2 behind the one hull's wing of 0.57 m) a speed 67% over the trim dies out in 9 s, and a super build from the start settles in 8 s. A larger margin with a larger wing angle made the cycle worse at the same trim and the same tail.
    - **The wing's angle and the stall.** The wing meets the air at the keel's angle plus its own. The model's stall sets in over a band of 3.5 degrees about an angle that falls as the aspect ratio grows (`PHYS.plate`): about 16.6 degrees for the whole one hull's wing, and about 14.5 for a wing of 0.76 m. On that wider wing at 11.6 degrees (a first design: 4 degrees of wing angle and a margin of 0.11) the plane's pitch swung wider and wider as it grew, into the same cycle. The whole one hull's wing flies at 8.9 degrees.
    - **The dihedral.** At 14 degrees the wing's strips could not hold a bank on the whole plane: the bank came back in the same second, with the strips still bent. At 6 to 8 degrees the plane kept its bank and its turn after the strips' release. At 12 degrees a bank dies out in a few seconds, and the strips still roll the whole plane (11 degrees of bank after half a second at 6 degrees of strip).
    - **Nimble.** A pull of 6 degrees on the wing's strips for a second banks the start plane 27 degrees, and the plane turns 47 degrees in the second after it. The big daddy banks 6 degrees in two seconds on the same pull. At the game's rate of 60 degrees a second no glued end broke in these flights, with each control at its limit of 20 degrees for a second.
    - **Rules for the stages to come**, beside the rules of the growing plane above: a tailplane of 28% of the wing or more; the wing 5 degrees or more below its stall's angle at the trim; the whole plane of a stage tested with a speed two thirds over its trim, and with a super build from its start plane.
  - **The sweep and the dihedral** [b160; Tony: "A little bit of wing sweep angle is desirable. Lower dihedral is desirable. Stable flight is desirable."; `sweep` in a stage of `proc/grow.js`, in degrees: each rib stands back by its way from the middle line times the sweep's tangent, so the wing's squares lean back and its edges stay straight on each side. The numbers are Claude's].
    - **A swept wing rolls back from a slip as a wing with a dihedral does**, and more so the more it lifts. So a sweep lets the dihedral come down with the flight still stable. The spiral's root at the three spans of the growth, per second (below zero: a bank dies out by itself):
      - Build 159's wing, with no sweep and a dihedral of 12 degrees: -0.06, -0.08 and -0.14.
      - A straight wing with a dihedral of 7 degrees: +0.22, +0.25 and +0.22, so a bank grows to twice its size in 3 s.
      - A sweep of 10 degrees with a dihedral of 8, a sweep of 12 with 7, and a sweep of 14 with 6: each within 0.03 of zero, so a bank stays as it is.
      - A sweep of 14 with a dihedral of 7: -0.06, -0.04 and -0.06, so a bank halves in 12 to 17 s (a sweep of 12 with a dihedral of 8 gives the same within 0.01).
      - A sweep of 14 with a dihedral of 8: -0.10, -0.08 and -0.11.
    - So on this plane 2 degrees of sweep do the work of 1 degree of dihedral. Build 160 takes a sweep of 14 degrees and a dihedral of 7. The Dutch roll keeps its damping (a root of -0.8 to -1.0 a second at 3.9 to 4.4 rad/s).
    - **The sweep also evens the growth out.** A swept wing's new bays stand farther back, so their lift comes in behind the balance point. With the keel one bay shorter (11 bays) the margin runs from 0.30 at the start to 0.19 on the whole plane (build 159: from 0.33 to 0.19), the keel's angle to the air stays at 3.9 to 4.4 degrees at each span (build 159: 3.6 to 4.9), and the start plane is 1.29 times as fast as the whole plane (build 159: 1.38). The whole wing meets the air at 8.2 degrees (build 159: 8.9).
    - **Flights on the CPU step** [`tools/fly_stage.js`, `tools/fly_spider.js`]:
      - A pull of 6 degrees on the wing's strips for a second banks the start plane 27 degrees, as in build 159, and the bank is back at 10 degrees 3 s after the release. The whole plane banks 11 degrees on the same pull.
      - The whole plane with a speed 67% over its trim settles in 9 to 12 s, and a super build from the start plane settles in 8 to 10 s (the pitch up to 10.6 degrees).
      - Each control at its limit of 20 degrees for a second, on the start plane and on the whole plane: no glued end breaks and no stick snaps, and the speed and the pitch are back at the trim in 8 to 14 s. A bank of 4 to 8 degrees is left then, and it dies out at the spiral's slow rate. The wing's strips at their limit roll the start plane onto its back (146 degrees), and it rights itself in 2 s more. The whole plane banks 44 degrees. The tail's strips bring a stall and a dive, which die out.
    - **Only a plane with one hull takes a sweep so far.** The booms' posts and the box's stations still stand at the straight wing's ribs.
  - **The spars' ties to the keel** [b162; Tony, 2026-12-15: "Consider adding a little bracing for rigidity where appropriate."; `if (single)` in `proc/grow.js`'s spars].
    - **Where the wing twisted.** The wing's two spars are Warren trusses under its rows 1 and 3, 96 mm apart, and they run across the middle from tip to tip. On the one hull the wing sat on the keel's top line alone: each spar met the keel at one joint, and its lower chord passed 24 to 31 mm over the keel's lower chords with no stick between them. So each spar could rock on its one joint, and under the strips' load the wing's two halves twisted against each other.
    - **The ties**: beside the middle line, each spar's lower chord is tied to the keel's lower chord. Four short sticks in all (the longest 31 mm), 0.21 g. They stand in the start plane. The other designs need none: a box ties its spars through itself, and booms hold the wing on three lines.
    - **What they give** [`tools/fly_trim.js` with the trim alone, no lean]: the plane two bays short flies its steady turn at 16 degrees of bank and a sink of 0.35 m/s, where build 161 had 29 degrees and 0.85 m/s. The whole plane's first roll rate at 6 degrees of strip is 35 degrees a second (33 before, 50 on the rigid lattice). The whole plane flies level at 3.54 m/s with its keel at 4.6 degrees, nearer the rigid 3.56 m/s and 4.2 degrees than before (3.45 m/s and 5.5 degrees).
    - **Not taken, for the tuning to come** (Tony: "We will surely have more plane tuning later on"): the rear spar under the trailing stick (rows 1 and 4). With the ties it brings the same turn down to 11 degrees. It moves the balance point back (the margin 0.167, from 0.183) and leaves three bays of paper between the spars, so it asks for the stage's flights again.
  - **The gear's weight and the nose** [b165; the gear itself stands in 9.6; `keel: 10` and `gear` in the one hull's stage; the numbers are Claude's].
  - **The plane of hulls** [b166; Tony, 2026-12-15, 21:06: "I feel like we are forgetting the plane growing up", and at 21:11 his call "A": the plane grows up next, first to the second prop, and the ground waits. `hulls` and `reach` in a stage of `proc/grow.js`; the stage `matchstick plane`; `zones` in `proc/grown.js`; `tools/hulls_trim.js`. The numbers are Claude's].
    - **Claude's reading, which Tony did not correct**: the plane grows by hulls. A second hull comes on one side with its own prop and its own tail, the wing on that side is oddly big on the way, and the trim holds the plane. Then the other side grows, and so on, to five props and more and three tails or more. His words of 15:12 give the path: "from one prop to two props with an oddly big wing on one side, and then two props".
    - **The design.** Each hull is the one hull's own: a keel with a prop at its front, a tail, a fin and a gear. The first hull hangs under the wing's middle. The second hangs under the first plane's right tip (rib 6), and the third under its left tip. With each hull come 6 bays of wing past its rib. So the plane with two hulls has its two props at even ways from its wing's two tips, as Tony's "and then two props" says, and the plane with three hulls is the same on both sides again. Hulls 4 and 5 hang under ribs 12 and -12 (build 168, below).
    - **A hull under a swept wing** stands back with its rib (71 mm for the second and the third) and hangs on longer posts, since the wing rises to its tips and every keel stays on one level (build 94's props' line). So every wheel stands on one level too.
    - **The whole plane with three hulls**: 547 joints, 1074 sticks, 392 squares, 123.4 g, a span of 1.14 m, the hulls 286 mm apart, a margin of 0.25. Level flight: 3.60 m/s with the keel at 4.5 degrees on 91.2 mN a prop. Its glide: 3.53 m/s, 1 in 4.45. Its start plane is the first hull with the wing's inner 0.38 m: 181 joints, 41.7 g. 986 parts are to build.
    - **Five hulls** [b168; Tony, 2026-12-16, 08:48: "And the plane is meant to grow up to 5 props and the big fuselage. Do that first before the ground." `hulls: [0, 6, -6, 12, -12]` in `proc/grow.js`]. The fourth hull hangs under rib 12 on the right, and the fifth under rib -12 on the left, each with 6 more bays of wing past its rib, as the second and the third came. The whole plane: 895 joints, 1754 sticks, 644 squares, 201.7 g, a span of 1.72 m, a margin of 0.31. Level flight: 3.73 m/s with the keel at 3.9 degrees on 90.6 mN a prop. Its keels: the middle hull's 122 sticks, the second's and the third's 131, the fourth's and the fifth's 140 (a hull further out hangs on longer posts). The start plane is as before (181 joints, 41.7 g), and 1918 parts are to build. Only the matchstick plane's frame changed: the one hull and the big daddy are the same.
      - **Its growth** [`zones`]: 2 rings for the first hull's own wing, then 7 rings for each hull's zone, right, left, right, left: 30 rings. The props that pull: one in rings 0 to 8, two in 9 to 15, three in 16 to 22, four in 23 to 29, five at ring 30. The flat panels' stall onsets by zone (6): 18.9, 14.1, 14.1, 12.6 and 12.6 degrees.
      - **The rigid trims along it** [the unit test, on the whole design's level pull]: a balance at each of the 31 sizes. Level at rings 16, 23 to 25 and 30. At the fins' free travel (a reach) at rings 7, 8, 15, 21 and 22. Elsewhere at the front side's edge (9.4). The strips' use is 1.00 at the most (ring 8), the bank 4.0 degrees at the most.
      - **A flight on the CPU step through the fourth prop** [`RING=21 GROW=1 LEVER='0,0.7' CHARGE=3`, with build 168's two mends]: the plane at ring 21 turns 48 degrees in its first 4 s with its fins at the end of their free travel, and holds 22 to 32 degrees off while the spider builds. The fourth prop pulls at 22.6 s. The trim then finds level flight with its fins near the middle, and the plane flies at 4.0 m/s with its heading within 8 degrees of where it started.
    - **The crew hull** [b169; Tony, 2026-12-16, 10:42: "Let's try A. The small fuselage is meant to build smoothly into the large fuselage, as though the small fuselage were incomplete, the charachter seats sit exposed, and as the plane builds up the main fuselage should be extended and modified to become a proper crew compartment with windows. It's one plane constantly modified small to big, not one plane that becomes each next plane. We may need a modify-repair step that let's the spider push out walls and shift things side to side. Stop and think about it." At 11:12: "A. You've got it, but while building the outer part, credit the sticks and paper, so that the spider doesn't have to run for parts while shifting out walls. I had figured to add a one step pop to speed modification over repairs. It doesn't need a motion, it's more like 5 repairs really fast. You're overthinking the second, We stay growing the one frame, we just need a modified state for the crew hull completion level. It's meant to be peeled down when needed for repairs or to extend a wing. The covering of the crew box is the lowest priority parts, they are removed first to repair a wing, before the other wing is shortened." `crew` in the stage `matchstick plane` and the crew's part of `proc/grow.js`; `lvl`, `crewJ` and `crew` in `proc/frame.js`; `rings`, `start`, `image` and `ranks` in `proc/grown.js`; the pops and the takes in `proc/spider.js` (10.2). The numbers are Claude's].
      - **Claude's reading, and Tony's answer.** At 10:42 Claude stopped, as Tony asked, and sent a note with no build: the box as the last part of the one growth, the seats open on the start plane, and an A/B question on how the spider moves a wall. Tony took A at 11:12, and his "You're overthinking the second" set the frame: the plane grows in the one frame as before, and the crew hull is a state of that frame, its completion level. No joint moves. The spider builds the box's new walls outside the small fuselage, and then takes off the parts that the box replaces.
      - **The design.** The middle hull's keel is the box's spine: its top chord runs on the props' line, 39 mm under the wing's line, and its lower chords 41 mm under that. Its prop stays at the front. The seats (`seats: [1, 4]`): over the bays 1 to 3 ahead of the wing, a pan on each side of the keel's top chord, 48 mm wide on the props' line, with a brace from the keel's lower chord to each pan's outer corner: 22 sticks and 6 squares, the part `seats`. They are in the start plane, open to the sky. The box (`ahead: 5`): 9 bays long (432 mm), from the wing's trailing stick to bay line 5 ahead of its leading stick, 96 mm wide and 80 mm tall. Its floor runs on the keel's lower chords' level out to two walls of two rows at x = ±48 mm, which sweep back as the wing's rib 1 does. Ahead of the wing a roof stands on the wing's line, and the wing itself is the roof over the rest. A front wall and a back wall close it. 128 sticks and 60 squares, the part `crew`.
      - **The windows** (`windows: [1, 4]`): one on each side, over the seats, 3 bays long. The wall's top row and the roof's side stay open in those bays (6 squares a window), and the two posts inside a window go. The top rail, the roof's ridge and its cross sticks stay as the window's frame (Tony, 2026-12-15: "Frame as needed for strength otherwise open").
      - **The frame's levels.** Each part has a level: 1 for a crew part, -1 for a part that leaves at the crew level, 0 for the rest. The parts that leave are the first hull's web under the wing, 4 squares inside the box's walls. A crew joint is a joint at which only crew sticks meet. The crew level is the growth's last ring: ring 31, after the fifth hull's ring 30. The start plane holds no crew joint. **Build 174** (9.6): level 2 is the second engine's wheels. Its parts are 2 for the first hull's middle wheel and its wires, and -2 for its two side wheels and their wires. A joint that only a level's coming sticks hold comes with that level, and a joint that only its leaving sticks hold leaves at it. A level is on once a joint that comes with it is built. Level 2's ring is the ring of the second hull's wheel, ring 7.
      - **The image at the crew level**: once a crew joint is built, the plane's image leaves out the parts of level -1. So Home, a snapshot and a plant read the plane at that level with the box and without the web.
      - **The whole plane**: 950 joints, 1904 sticks, 710 squares, 216.3 g, a margin of 0.36 (five hulls without the box: 895, 1754, 644, 201.7 g and 0.31). Level flight: 4.30 m/s with the keel at 2.6 degrees, on 123.3 mN a prop (without the box: 3.73 m/s, 3.9 degrees, 90.6 mN). The box's weight sits ahead of the old balance point, so the plane flies faster on less attack.
      - **The start plane**: 189 joints (181 before the seats). Its parts weigh 43.0 g, and the step's joints 47.2 g: a joint's mass is the design's, so half the mass of each part that touches a built joint sits on that joint, built or not (build 168's start plane: 41.7 g against 40.7 g of parts). The seats' joints carry the box's walls and floor in this way. On the design's pull the start plane flies at the tail's edge with its keel at 8.6 degrees, 4.19 m/s on a path of -2.5 degrees. The game sets it level on 143.6 mN of the lever's pull (build 168: 119.2 mN). **Build 170**: the step's joints weigh the parts, 43.0 g (5.1). On the design's pull the start plane flies at the tail's edge with its keel at 8.6 degrees, 3.96 m/s on a path of -1.0 degree, and the game sets it level on 130.1 mN.
      - **The rigid trims along the growth** [the unit test and `F.air.design`, 9.4]: a balance at each of the 32 sizes. At ring 30 the plane has the web and not the box (207.2 g in the step). At ring 31 it has the box and not the web (216.3 g), and it flies level with every strip flat. The strips' use is 1.00 at the most, the bank 5.2 degrees at the most.
      - **A flight on the CPU step through the crew level** [`STAGE='matchstick plane' START=1 RING=30 GROW=1 BENDS=1 tools/fly_trim.js 600`]: the spider builds the box's 188 parts in pops in about 2.1 s, and then takes the web's 4 squares off in 4 steps. The plane flies on level at 4.4 to 4.5 m/s, straight, with no cracked end and no built stick bent past 0.5 degrees. The trim's tail goes from 1.9 degrees at ring 30 to 0.1 degrees with the box.
    - **One plane: a fuselage, four booms, one tailplane** [b171; Tony, 2026-12-16, 12:09: "The whole should be more contiguous, it feels like a plane on a plane on a plane with a camper van strapped on. The tails should at least look connected." At 13:16: "A." (one fuselage with the cabin in it, four booms from short noses at the wing, and one tailplane: 16). `boomAhead` and `inc` in the stage `matchstick plane`, the tail's part and the crew's part of `proc/grow.js`, `start` in `proc/grown.js`, `stallByZone` in `proc/air.js` (6). The numbers are Claude's].
      - **The booms.** The middle hull keeps its long keel: 10 bays ahead of the wing's leading stick, with its prop at the front. The four outer hulls are booms: each keel starts 3 bays ahead of the wing's leading stick (`boomAhead: 3`), with its prop on that short nose, and runs back to the tailplane. The keels: 122 sticks for the middle hull, 89 for the second and the third, 98 for the fourth and the fifth (build 168: 122, 131 and 140). **Build 174**: each boom starts 4 bays ahead (`boomAhead: 4`), since one wheel under each hull took weight off the front (9.6). The keels: 122, 95, 95, 104 and 104 sticks.
      - **The tailplane.** One flat tailplane runs from tip to tip, with the wing's sweep (14 degrees). Each hull has its part of it: from the middle between it and its inner neighbour out to the middle between it and its outer neighbour, and at the tips out to the tail's half span (3 bays) past the outer keel. In each part the column lines stand a bay apart from the hull's keel, and a line that would stand less than 24 mm from the part's edge goes. The line between two hulls' parts comes with the inner hull. Two spars run under the tailplane, under its leading row and its trailing row: in each column a stick from each of the column's two corners down to a point under its middle, one cell deep, or to the keel's lower chord beside a keel, and a stick along to the next column's point. A spar's stick between two hulls' parts comes with the outer hull. Each hull's fin stands on the tailplane at its keel. The tail's sticks are one piece.
      - **The tails before** [corrected at build 171]: each hull's tail was a flat rectangle with no sweep, and it stood back with its hull, 71 mm a hull. So the tails made a staircase across the span. Build 170's spec (16) called them chevrons and a sawtooth, and the "Now" panel of the plan views sent with build 170 drew chevrons. Both were wrong.
      - **The cabin's cones.** The box's front wall and back wall are gone. At each end a cone closes the box onto the keel by even steps from bay line to bay line: the floor's edges onto the keel's lower chords, and the rails and the roof onto its top chord. The front cone runs from the box's front (bay line 5) to the keel's nose (bay line 10), where the middle prop stands. The back cone runs from the wing's trailing stick to the keel's station 3 bays behind it, where the keel meets the tailplane. Each ring between carries paper on all its faces, and the last step onto the keel is sticks alone, as build 94's cones end at their tips. The box with its cones: 232 sticks and 100 squares (build 169's box: 128 and 60).
      - **The wing at 3 degrees** (`inc: 3`, build 170: 4). With short noses on the booms the balance point moved back, and the margin fell from 0.36 to 0.15. At 4 degrees the whole plane flew level with its keel at 7.0 degrees, past the front side's edge (9.4), and the plane at ring 7 found no balance: its fins went past their free travel with every boom from 3 to 10 bays long. At 3 degrees the whole plane flies level with its keel at 5.8 degrees, and every size of the growth has a balance.
      - **The start plane's joints** (`start` in `proc/grown.js`): the joints within the start plane's half span (192 mm) that hold together with its middle, as before, and of those only the joints that a stick of the wing or of the first hull holds. The second hull's part of the tailplane begins 143 mm from the middle line, inside that half span, and its joints come with the second hull. The start plane: 189 joints and 43.1 g (build 170: 189 joints, 43.0 g).
      - **The whole plane**: 892 joints, 1836 sticks, 666 squares, 206.1 g, a span of 1.72 m, a margin of 0.15. Level flight: 3.44 m/s with the keel at 5.8 degrees, on 84.6 mN a prop (build 170: 4.30 m/s, 2.6 degrees, 123.3 mN). With five props and no box: 185.1 g. **Build 174** (one wheel under each hull, and the booms a bay longer): 901 joints, 1856 sticks, 678 squares, 203.2 g at its last size (206.0 g with the side wheels that leave at level 2), a margin of 0.15. Level flight: 3.44 m/s with the keel at 5.75 degrees, on 83.3 mN a prop.
      - **The growth**: the props that pull: one in rings 0 to 7, two in 8 to 14, three in 15 to 21, four in 22 to 28, five in 29 and 30, and the crew level at ring 31. A prop now pulls in its zone's last ring but one (build 168: in its last ring). The outer corner of its hull's part of the tailplane stands farthest back, so it comes with the zone's last ring, and the keel is whole a ring before it.
      - **The rigid trims along the growth** [the unit test, on the whole plane's level pull]: a balance at each of the 32 sizes. Level at rings 8, 9, 15 to 20, 22 to 27 and 29 to 31. At the fins' free travel (a reach) at rings 14 and 28. Elsewhere at the front side's edge. The strips' use is 1.00 at the most (ring 21), the bank 4.1 degrees at the most.
      - **A prop lost** [the unit test]: with the left outer prop lost at 1.5 times its level pull, the fins stand at the end of their free travel (-10.5 degrees) and the props' differential is 0.183, and the plane flies level at 3.65 m/s. At 2.5 times the differential is 0.048. Build 168's plane held the loss at 2.5 times with its fins alone. With an inner prop lost the fins hold it alone (-5.9 degrees).
      - **The start plane on the design's pull**: its keel at 9.40 degrees at the front side's edge, its tail at -6.21 degrees, 3.98 m/s on a path of -6.11 degrees. The game sets it level on 129.6 mN of the lever's pull, at 3.99 m/s with its keel at 9.2 degrees (build 170: 130.1 mN).
      - **Two flights on the CPU step**: from ring 30 through the crew level [`STAGE='matchstick plane' START=1 RING=30 GROW=1 BENDS=1 tools/fly_trim.js 600`], the spider builds the crew level's 332 parts in pops, and then takes the web's 4 squares off in slots 443 to 446. The plane flies level at 3.5 to 3.9 m/s, with no roll, no turn, and no cracked or snapped end. The trim's tail goes from 6.2 degrees at ring 30 to 0.2 degrees with the box. From ring 6 with the lever at 0.7 [`STAGE='matchstick plane' START=1 RING=6 GROW=1 LEVER='0,0.7' CHARGE=3 tools/fly_trim.js 2400`], the spider builds 103 parts to ring 8, with no crew part and no take (10.2), and no end cracks. The plane sinks 0 to 0.27 m/s at 3.2 to 3.6 m/s. In 22 of the 96 reads the trim found no balance, and in those stretches the heading went from -12 to +22 degrees (16: the trim's start).
    - **The fins have three rows** (144 mm tall; the one hull has one row). A lopsided plane's pull and its drag stand off its balance point's line and turn its nose. With fins of one row no ring of the lopsided growth had a balance with one prop. With two rows the fins' strips went past their free travel in 6 rings. With three rows every ring has a balance.
    - **The growth's order** [`zones`]: a hull at a time, in the order of the design's hulls. Each hull has a zone of the wing: the first hull's is its own wing (2 rings, a part and its twin, as on the one hull), the second hull's is the right wing from rib 6 to rib 12 (7 rings), and the third hull's is the left wing from rib -6 to rib -12 (7 rings). A hull's own joints come with its zone's rings by their way along the keel from the middle of the wing's chord: the nose in the first 0.7 of the rings, the tail with the last ring, and the gear with the last ring. A part in a lopsided zone has no twin. **Build 173** (the sit test, 9.6): a hull's wheels and its pin come with the last joint that their wires hold on to, a ring or two before the zone's last. **Build 174** (9.6): the first hull's middle wheel comes at level 2's ring, with the second hull's wheel, and its side wheels leave there.
    - **A prop pulls once its band spar is built** [b166, Claude's mend after the growth flight below; `keels` in `proc/frame.js`, `pulls` in `proc/grown.js`, `spared` in `particle/frame.wgsl`'s `airJ`, `test/cpu_air.js`'s `forces`]. The band runs along the hull's keel from the prop's hook at the front to the rear hook at the keel's back (9.2: a longer hull section gives its motor more torque). So a prop pulls once every stick of its band spar is built: the truss of its hull's chain, the chain's sticks and every stick of the chain's parts joined to them (the matchstick plane: its hull's whole keel, 131 sticks; a boom's truss on the older stages). A stick that is not built, or that left the plane, has the mark 64, and while one of its spar's sticks has it the prop does not pull. The trim counts the props that pull by the same rule, from the read's marks. So the second prop pulls at the right zone's last ring (ring 9), and the third at the left zone's (ring 16). A spar that loses a stick to a part that leaves stops its prop until the spider builds it back; a cracked, snapped or severed stick does not.
    - **Why** [the CPU step's growth flight, `STAGE='matchstick plane' RING=6 GROW=1 LEVER='0,0.7' WHO=1 tools/fly_trim.js`]. The first rule let a prop pull as soon as its joint came, with the first stick that the spider glued to it, on a nose of a few sticks. The second hull's prop came at 6.7 s and its pull (106 mN) cracked both glued ends of a stick of the nose 0.3 s later, then 40 ends in 5 s. A glued end cracks at a bend of about 1.6 degrees (2 strength t / (E a), with its scatter), which a moment of about 3.1 mN m makes on the glue's bending stiffness (E a^4 / (12 t)), and the pull on one 48 mm stick across the nose makes 5.1 mN m. The earlier whole growth flight had stalled on it: at 71 g for 40 s while the spider mended the ends and they cracked again (11 to 25 at a time). With the band spar the flight from ring 8 kept the nose whole: the second prop pulled from about 15.8 s, the trim found level flight on two props at its next read, and the plane flew level from 17.5 s to 25 s (4.0 m/s, a bank of 2.5 degrees) with no new damage. 1 to 4 glued ends of the tail's end cracked while the spider built it, before the prop pulled, and she mended them.
    - **So the right zone grows on one prop** (rings 3 to 9). From ring 7 on, the trim reaches its strips' free travel there (fins at 18.9 degrees, a use of 1.8): the plane sinks on a path of 4.4 degrees (0.27 m/s) and turns slowly (12 degrees over 15 s) until the second prop pulls.
    - **Why that pace.** A zone's wing is 0.29 m of lift to one side, and a hull is 27 g at that zone's inner edge. The balance point follows the middle of the lift only when the hull's weight comes on as the wing grows. Three orders on the rigid lattice, by the wing's strips that the trim needs in the zone's first ring: the hull's part under the wing and its gear at once: -13.9 degrees (past the free travel). The nose in 0.45 of the rings: the same. The pace above: -8.2 degrees, and less in each later ring.
    - **The rigid trims along the growth** [`tools/hulls_trim.js`, on the whole plane's pull of 91.2 mN a prop]: a balance at each of the 16 rings, the strips' use 0.89 of the free travel at the most (ring 6), the bank 3.5 degrees at the most. With one prop (rings 3 to 6) the plane sinks on a path of -3.6 to -4.4 degrees. With two props (rings 7 to 9) it flies level with a bank of 3.5 to 2.1 degrees. In the left zone on two props (rings 10 to 13) it sinks on -1.2 to -1.9 degrees. With three props (rings 14 to 16) it flies level.
    - **Flights on the CPU step** [`tools/fly_trim.js` with `RING=`]: the plane with two hulls flies level at 3.87 m/s with a bank of 2.2 to 2.4 degrees, and its heading stays. The lopsided plane with one prop holds a straight line on a moderate pull, and it glides straight. On a strong pull its nose swings: at ring 4, 186 mN on the one prop turned it 109 degrees in 5 s, and it flew straight again as the band ran out. A prop cut from level flight to standby rolls the lopsided plane 14 to 24 degrees for a second or two, and the lean brings it back.
    - **What limits it** (each a step on the road, 16; build 167 mended (1) with each prop's own pull, 9.2): (1) every prop takes the same pull, so the pull's line misses the balance point while a hull grows; (2) the stall rule by zone (6) stands in for the stall of the plane as it stands; (3) a joint's mass is the design's from the step in which it comes, so the first plane inside this design weighs 1.6 g more than its sticks; (4) the prop comes with its nose's last joint.
    - The gear adds 2.8 g under the hull, and most of it stands ahead of the wing. With the keel 11 bays ahead of the wing the plane was nose heavy: a margin of 0.22, and level flight at 3.99 m/s with the keel at 3.1 degrees on 123.5 mN.
    - So the nose is one bay shorter: the prop stands 10 bays ahead of the wing. That bay's 6 sticks (287 mm of wood, 0.7 g) had about the same area in the air as the gear's 998 mm of wire, so the plane's drag is about as before.
    - **The whole plane with its gear**: 205 joints, 404 sticks, 46.0 g, a margin of 0.17 (build 162: 205 joints, 401 sticks, 43.8 g, 0.18). Level flight: 3.48 m/s with the keel at 5.0 degrees on 103.9 mN (before: 3.56 m/s at 4.2 degrees on 101.4 mN). Its glide with flat strips: 3.38 m/s, 1 in 4.4 (before: 3.48 m/s, 1 in 4.25).
    - **The start plane** (173 joints, 40.5 g; the whole gear stands in it): on the level pull the trim holds the front side's edge, with the keel at 8.2 degrees and the tail at -4.0 degrees, 3.88 m/s on a path of -1.6 degrees. So a cruise starts with a sink of 0.11 m/s (build 163: 3.81 m/s on -0.84 degrees, 0.06 m/s). A plane a ring short of its whole size holds its height from a pull of 110% of the level pull.
    - **Flights on the CPU step** [`tools/fly_trim.js`]: the growth from the start plane builds its 84 parts in 21 s with no cracked end and no snap, at 3.4 to 3.9 m/s and about level while the band lasts (the lever stays at 0.69, so the band is empty after 20 s, and the whole plane then glides at 3.24 m/s with a sink of 0.70 m/s). The bank reaches 12 degrees at 2 s, as build 164's same flight did (11.9 degrees), and the nose bobs as before.
  - **The growth on the CPU step**, with flat strips: the 84 parts in 21 s at the spider's own pace, with no cracked end and no snap; the bank within 10.9 degrees while a part waits for its twin (build 160: 10.6; build 159: 10.4). In the game the trim and the wing's lean act on it (9.4).

- **Home and the last size** [b158; Tony, 2026-12-15, asked which plane starts the cruise after Home: "oh, so like quit to menu and restart? A but fast build speed back to last size."]. Home makes the start plane again. The spider keeps each part that was whole on the plane at some time since the plane was planted (`reach` in `proc/spider.js`: the plane's last size). In the cruise after Home she builds those parts back at the super build's pace, a part a step, with no end of parts, and she looks at those parts alone. Then she builds on at her own pace from a full load. The last size does not outlive a plant or a page that opens again: a saved flight comes back as it stood.
  - **Three mends came with it.** (1) The CPU's view of the plane is home's from the step that takes the plane home (`fill` in `proc/main.js`), not from the step where that step's summary arrives some steps later. With the late view the spider planned her first parts on the plane before Home, and the late view then dropped her first parts from her copy, so she sent them twice. (2) Home drops the parts that she sent ahead of it from the log (`dropAhead` in `proc/inputs.js`): they acted in the next cruise when it began within 16 steps. (3) Her order with no end of parts is not her own pace's order, so in the way back she looks at the last size's parts alone until none is left.
  - **In the page's own loop** [`tools/page_take.js`]: after Home the next cruise builds the 302 parts back at a part a step, with 302 joins in all. She counts the last of them 292 steps after Home (her plan runs up to 16 steps ahead of the step), and the plane is whole again at 87.33 g.

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 1430 to 1472, 22 passages, from "[Tony, as build 138 shipped] "we build smoothly from small ..." to "Soup cans skin a fuselage past a count of bands, ..."]

#### 9.2 Power [b94 unless tagged]

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 1476 to 1485, 10 passages, from "Bands weigh nothing and stack without limit." to "A broken band spar loses half its bands. On repair, ..."]

**The engine as built** [b164; `proc/motor.js`; `engine` and `K[28..35]` in `proc/keeper.js`; inputs of kind 10 (`proc/inputs.js`); `plant`, `trimWork`, `leverShow` and `leverTouch` in `proc/main.js`; `shell.html`].

[Tony, 2026-12-15, after build 163] "Do we have engines yet? The throttles are meant to control those, so it's a bit silly if we haven't. If there is a ground I'm hoping to rebuild and charge my bands and try taking off." Until build 164 the new code had a prop with one steady pull, and no band, no charge and no throttle.

- **The motor is build 94's**, with the numbers of `PHYS.motor` and `PHYS.hamster`: the strands for twice the glide's drag at full power, a prop matched to the band's torque at the glide's speed, a governor that holds the speed that the lever sets (from standby, 1% of the full pull, to full) and gears the band down, the band straight through when it is too weak for the set speed, and a brake for off (the band keeps its turns, and the still blades drag).

- **Each step's pull.** The keeper holds the lever that the player set, the off switch and the band's turns. For each step it reads the plane's speed along its nose from the summary that the step may read, and works out the prop's pull and the band's spend. The pull goes to the step as word 19, as the steady pull did. No kernel changed. A replay reads the same summaries, so it takes the same pull.

- **The lever** acts slowly up (0.67 of its travel a second) and fast down (4 a second): build 94's brake.

- **The wind**: a prop that is off or at standby is wound by 2% of a full band a second (10% on the ground, when there is one), and a prop that is off goes on to 200% at three quarters of that pace. The wind steps the band's energy. (Build 94 stepped the turns by the power over the torque, which fills an empty band in one step.) The hamster himself is not drawn, and his walk and his weight are not in it.

- **The throttle's inputs** are of kind 10 in the log: the lever (0 standby to 1 full), and the off switch. The keeper's state has 36 numbers, and a snapshot's CPU part 40 words (version 27).

- **The one hull's motor**: 26 bands in 13 strands, a prop of 346 mm at up to 17.2 rev/s, a full band of 7.9 J (189 turns).
  - Full lever: 518 mN at rest, 208 mN at 3.56 m/s, 82 mN at 5 m/s. Standby: 2 mN. Off: a drag of 67 mN at 3.56 m/s.
  - Level flight of the whole plane takes the lever at 0.58 and 6% of the band a second: 13 s on a full band, and the pull falls from a charge of 27% on. With 60 bands: 38 s.
  - A band at 60% still gives the full pull. At 25% it gives 124 mN, and at 10% 69 mN.
  - At full lever the whole plane flies level at 4.3 to 4.4 m/s (the trim holds a level path, 9.4), and the band spends 10% a second.
  - At standby the plane glides at 3.2 m/s with a sink of 0.65 m/s, and the band gains 1.8% a second. With the prop off it sinks at 1.05 m/s: the still prop drags 52 to 56 mN there.
  - So 26 bands do not hold the plane up: 13 s of level flight for 50 s of wind. That is Tony's early game ("to begin we don't have enough bands for safe flight"). The wind needs about 80 bands to keep pace with level flight.

- **A cruise starts** with a full band, and with the lever at which the prop pulls the whole plane's level pull at the start plane's speed (0.62 for the one hull's start plane).

- **Not in it yet**: a pull for each prop (word 19 is one pull for every prop, which holds while the plane has one prop); the manager; the blades' count; the bands that a player owns, and band pickups; the wind on the ground; the hamster's arrival (10.1 says that nothing winds the bands before it: for now he winds from the start).

- **A point for Tony**: at build 39 he said that off applies "a slight drag". With this prop the still blades drag 52 to 74 mN, which is two thirds of the plane's own drag: off is a strong air brake.

- **Tony's answer** [2026-12-15, 20:20, to build 164's question 1, on the still prop's strong drag (B: the blades fold back when the prop is off, so it drags only a little)]: "1. B  props: blades: each prop has one pair of counter rotating blades (4 surfaces) these increase to 8(16) but for now we will just deal with 2 blade props. More blades is an efficiency gain, more thrust per rotation spent."
  - **Build 165: the blades fold back.** A prop that is off folds its blades back, so they lie along the air. `PHYS.motor.prop.stopDrag` is 0.003 of the prop's diameter squared for each blade: a blade of 6% of that square at a drag coefficient of 0.05 [the number is Claude's]. Build 94 had 0.036, the same blade across the air at 0.6.
  - The one hull's prop then drags 5 to 6 mN at 3.2 to 3.6 m/s, a twentieth of the plane's own drag (build 164: 52 to 74 mN). With the prop off the whole plane sinks at 0.73 m/s (build 164: 1.05 m/s), where it sinks at 0.65 to 0.68 m/s at standby. So off is no air brake now. Off still winds the band past full, to 200%.
  - **Claude's reading of the blade rule.** A prop is one pair of blades that turn against each other. So a prop gives the plane no torque about its nose, and the step's pull along the nose is the whole of it. The motor's `blades: 2` is this prop. Later a prop gets more blades, up to 8, and more blades give more pull for each turn that the band spends. Build 94's law raises a prop's pull and its torque by the same factor with each blade, so that gain is not in the law yet. It is a call for the build that makes blades parts.
  - **The prop is not drawn yet**, so the fold shows only in the drag.

- **The one hull's motor with the gear** (build 165; the plane is heavier and slower, so its match is new): 26 bands in 13 strands, a prop of 353 mm at up to 16.4 rev/s, a full band of 7.9 J (189 turns).

- **The matchstick plane's motors** (build 166): each prop has build 94's match for a third of the whole plane's need: 26 bands in 13 strands, a prop of 343 mm at up to 17.6 rev/s. Full lever: 523 mN at rest, 237 mN at 3.3 m/s, 185 mN at 3.9 m/s. The props stand 286 mm apart, so two discs lap by 57 mm as seen from the front. They turn 71 mm apart along the nose.
  - **One lever and one band's state for every prop** [a limit of build 166]: the keeper holds one lever and one band, and word 19 gives every prop that pull. A prop that starts to pull takes the same pull at once (when its band spar is built: 9.1), so the whole pull doubles with the second prop.
  - **Each prop's own pull** [b167; Tony's "B" at build 166: "each prop's own pull first, so the engines help the trim"; `share` in `proc/grown.js` and `particle/frame.wgsl`, `forces` in `test/cpu_air.js`]. The lever's pull (word 19) is the top pull of every prop. The trim's differential d (-1 to 1; the step's word 40, which the keeper holds as `K[37]` from an input of kind 9 with x 5) lowers the pull of the props on one side: d > 0 lowers the right props, the rightmost by d and the leftmost not, so the nose turns right; d < 0 lowers the left props. A prop between them takes its share in a line by its place along the span (`St.propX`: the mean x of its front joints; the air's table holds it in each prop's fourth number). One prop, or props in one place, take the whole pull. The step's inputs grew to 44 words (11 vec4s) for word 40.
  - Still one band for every prop: the band's spend does not follow the props' shares.
  - **A cruise starts in level flight** [`level` in `proc/trim.js`]: the pull that holds the start plane's height, 119.2 mN (the whole plane's own: 91.2 mN a prop), with the lever at 0.71. Builds 163 to 165 started on the whole design's pull, on which the start plane of this plane sinks 0.26 m/s.
  - Full lever: 508 mN at rest, 202 mN at 3.48 m/s, 68 mN at 5 m/s. Standby: 2 mN.
  - Level flight of the whole plane takes the lever at 0.60 and 6% of the band a second. At full lever it flies level at 4.2 m/s and spends 10% a second.
  - A cruise starts with the lever at 0.69 (the level pull at the start plane's 3.88 m/s).

**The super wind** [b200; Tony, 2026-12-18, after build 199's run]:

- [Tony, 14:55 and 14:56] "I've noticed the props are very partial." "I mean that I can't fly continuously and we don't have band pickups yet so I'm doomed to crash cause I think maybe I have a little propulsion." **The numbers agreed**: in build 199's play the start plane at the cruise's lever (0.88) spent 9% of its band a second, so a full band gave about 11 s of level flight. The hamster winds 2% a second in the air at standby or off, and 10% on the ground (but the keeper always passes "not on the ground": a limit below). A crash in the valley ends the flight. Asked: A the ground's play (Claude's pick), B band pickups, C the road and the start.

- [Tony, 15:17] "D. A super wind button that gives 20% charge a second every 60 seconds". [15:22] "No it goes to 200%".

- **As built**: in a cruise with an engine, a button beside the speed build's gear: a band wound into a coil (`shell.html`'s `#wind`), with its wait's share done beside it, that spins when it is ready and spins fast while it winds (`windShow` in `proc/main.js`, as the speed build's gear). A press goes into the input log (kind 12, `proc/inputs.js`'s `c[28]`), and the keeper takes it while the button is ready and the band stands short of its top (`engine` in `proc/keeper.js`): the band winds at 20% of a full band a second, whatever the lever, up to 200% (the motor's `M.over`, the top that the hamster winds a prop that is off to). The prop spends as it runs, so at the cruise's lever the band gains about 11% a second. The button is ready again 60 s of game time after the press (`K[38]`, its wait; `K[39]`, 1 while it winds), and each cruise starts with it ready. Tony's numbers are `PHYS.motor.superWind`. A snapshot keeps both words, so a replay presses it at the same step.

- So one press from an empty band gives two bands: about 22 s of level flight for the start plane, once a minute. With the hamster's wind at standby the plane still comes down slowly. Tony flies it and calls the numbers.

- [Tony, 15:25] "There are engine examples that are good prototypes with some issues to smooth out in build 94, and a working auto manager. Yeah we are going to add the wheels and hamster with the engine step." **Claude's reading**: the engine step of the plan (a band for each engine, the hamster's wheels, the hamster himself and his manager) ports build 94's engines and its manager, with their rough spots smoothed. The super wind does not wait for it.

- **A limit found** [b200]: the keeper passes "not on the ground" to the hamster's wind in every step, so his 10% on the ground never acts, and at a crash in the valley the engine stops with the flight. Build 201's ground's play mends both (9.6).

#### 9.3 Controls [b94 unless tagged]

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 1531 to 1581, 17 passages, from "Any trailing edge is a control surface. The player is ..." to "Each main wheel rolls freely while its engine runs, and ..."]

**The new UI and the endless flight** [Tony, 2026-12-15, 18:58, in the middle of build 163's work. Not built yet, but the speed build's gear and full start (10.2). His words, whole:]

> Also, really soon I want this to land in an infinite flight and get a ui workover.
> We will do pure html/css throttles. The build 94 throttles are flawed: the origin should be the middle, such that we are looking down onto a matchstick poked into paper that the rest of the game is drawn on.
> This game will require a dark mode with inverted white/black for all graphical features. Put a sun moon icon up top center with a compass around it.
> Still Html/css:
> On the left margin, altitude bar caligraph looping around the number right of the flourish pip. The coils travel like a barber pole, and the up/down look is basically the fine up/down feedback, so in a fast fall it's scribbling, but in level flight it stops. On the right margin - parts count, zero, log to 10000 two caliglyphs installed maxing at the perf max calculated at boot, they won't ever overlap by the nature of their scales. total shows all total available.
> The calligraphic sliders move the numbers and loops up and down the full width of the screen relative to their scales. The altitude max is 3k or 10k or w/e is already the cap. the sliders curve toward the focal loop, and have nice little flowing ends
>
> Inside those bounds left to right: [all engines engine target attitude throttle uses engines to trim the glide, it has a full detent and an off detent. This is a straight matchstick like build 94
> Next, slightly smaller, are the throttles s as described above: hinged at the base matchsticks in caligraphy style. we are looking down on the throttles, they tilt forward/up and back/down, where back/down is idle, with a tap detent to off when pulled to idle.
> Detents: the throttle matchsticks move when dragged freely from idle to full, but tap to click into/out of off. (The all throttle has a full power detent that overrides hamster charge manager and off toggled throttles)
> Throttles use speed scaling for control granularity. If you move real slow it takes the whole screen to drag full power. If you flick it it pops right up.
>
> Make speed build a gear that spins when it's ready. And start it full. I'm pretty excited to float around and go from small to big for the first time.
> Then we will have delight feel, cause what we got ain't much yet.

Claude's reading, told to Tony with build 163. He has not confirmed it yet:

- **Pure HTML and CSS** for the throttles, the margins' bars and the icon. The game's picture stays on the canvas.

- **A throttle** is a matchstick poked into the paper on which the game is drawn, seen from above. Its base is the origin, in the middle of its travel. Its head tilts up the screen for more pull, and down the screen to idle. (Build 94's lever had its origin at one end.) A drag moves it freely between idle and full. A tap at idle clicks it off, and a tap clicks it on again.

- **The big matchstick** stands left of the throttles. It is straight, as build 94's lever, and it is for all engines. It sets a target for the glide, and the engines trim the glide to that target. It has a full detent, which overrides the hamster's manager and the throttles that are off, and an off detent.

- **Speed scaling**: a slow drag needs the whole screen for a throttle's full travel, and a flick sends it to full at once.

- **Dark mode**: white and black change places in every picture of the game, the canvas's too. A sun and moon icon at the top center switches it. A compass ring around the icon shows the heading.

- **The left margin: the altitude.** A calligraphic line runs along the margin. At the plane's height on its scale the line makes a loop around the number, right of a pip with a flourish. The loop's coils run like a barber pole with the climb and the sink: still in level flight, a scribble in a fast fall. The scale's top is the flight's cap (3000 m today).

- **The right margin: the parts.** A log scale from 0 to 10000 with two such marks: the parts on the plane (their most is the count that the phone can run, measured at boot) and all the parts at hand.

- Each line curves toward its loop and has flowing ends. The number and its loop ride up and down the margin with the value ("the full width of the screen" is read as the margin's whole length).

- **The endless flight**: a flight that goes on for as long as the plane stays up. The throttle gives the player the height, and the height gives the spider her time.

Open points, asked in build 163's report: what the big matchstick commands (the path, with the engines' pull following from the trim: Claude's reading; or the pull itself); what the right margin's second mark counts, and whether both marks ride one scale; and what else the endless flight needs in its first form.

[Tony, 2026-12-15, 19:26, with build 163's phone run] "Calls: 1. A. 2. B". So the big matchstick commands the path (climb, level or sink), and the trim sets the engines' pull to hold that path (1 A). And the endless flight has a ground, on which the plane crashes (2 B): "If there is a ground I'm hoping to rebuild and charge my bands and try taking off." The look of every UI element is brush work on the paper (4.1).

**The throttle as built** [b164; `shell.html`, `leverShow` and `leverTouch` in `proc/main.js`]. One engine, so one throttle, in HTML and CSS above the status line, in a cruise of the game:

- A matchstick poked into the paper, seen from above. Its base is the origin, a dark dot in the middle of its way. The head stands down the screen at standby, over the base at half (only the head shows), and up the screen at full. The stick is black brush, wider toward the head, and the head is brown ink. Under it stands the band's charge.

- A drag moves the lever between standby and full. A drag of the whole screen's height is the full travel for a slow finger, and the travel grows with the finger's speed: times 1 + (speed / 300 px/s) squared, 20 at the most. So a flick sends it to an end.

- A tap at standby clicks the prop off (a hollow head), and a tap clicks it on again. A drag moves nothing while the prop is off.

- The numbers of that feel are Claude's (`LEVER` in `proc/main.js`).

- Not built yet: the big matchstick (the path), the margins' two bars, the dark mode, the sun and moon icon with its compass, a throttle for each of several engines.

#### 9.4 Trims, the autopilot and the manager

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's line 1626, "Every trim computes from the forces on the plane as ..."]

[b132] No trim acts yet: a released surface goes back flat. The trims are the next builds of the controls, the auto trim first. [b161: the auto trim acts, and a released surface goes back to its trim angle. See "The auto trim as built" below.]

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's line 1630, "[Tony, at build 132] "Basically don't forget the passive trims ..."]

[Tony, 2026-12-13] "The auto trims are meant to 95% cover the deflections of things like hamster traversal weight, damage trim, and engine management but leave a taste so the planes activities matter and the player needs to help correct large losses while the spider move bits of wing wing over to the other side an handfull at a time."

[b156] The growth shows the need (9.1): the start plane holds its bank by itself, and nothing holds its heading. The spider keeps the two sides even part by part, since no trim takes up a one-sided load yet.

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 1636 to 1646, 6 passages, from "[b135] A whole plane gives the auto trim nothing to ..." to "[Tony, as build 138 shipped] "keeping trim compensated best and ..."]

[Tony, 2026-12-15, after build 159] "the trim accounts off-balance configuration so the plane remains mostly stable as it goes." The plane grows through lopsided shapes (a second prop on one side with a bigger wing there: 9.1), and the auto trim holds it through them. It is the next build after build 160's wing, before the hull that grows and before the second prop.

**The auto trim as built** [b161; `proc/trim.js`; the keeper's trim angles (`K[20..23]` in `proc/keeper.js`); inputs of kind 9 (`proc/inputs.js`); `trimWork` in `proc/main.js`; `view` with the marks in `proc/air.js`].

- **What it solves.** For the plane as it stands (its joints, its mass, its balance point and its marks, from the newest read of the structure: `proc/stands.js`), on the rigid lattice: the strips' angles at which that plane flies straight, with level wings, at the design's attack, on its props' pull. Six numbers balance the three forces and the three moments about the balance point: the speed, the slip, the pitch, and three strip angles (the wing's two sides against each other, the tail's, the fins'). The design's attack is the whole design's own at the same pull with flat strips. So the whole plane's trim is every strip flat (build 135's line above), and no plane has a tune of its own. (Build 163 changed the attack: "The attack" below. This bullet says what builds 161 and 162 held.)

- **How it acts.** The strips take 95% of those angles (Tony's "95% cover ... but leave a taste"), within the flaps' limit of 20 degrees. The keeper holds them as each surface's angle with no finger on it, and moves the strips there at the flaps' rate, 60 degrees a second (Tony's "best and soonest it can be"). A finger's pull adds to the trim. A cruise starts with the trim of home's plane, from the plant. In flight the page asks for a solve after each read of the structure. The solve runs in slices: one call of the lattice's air a slice, and 1 ms of a refresh at the most. Its angles join the input log at the next step as inputs of kind 9, so a replay takes them at the same steps. No kernel changed. A solve that finds no balance (more than 1e-4 of the weight is left) sends nothing, and the trim that acts stays. Home ends a solve that runs. The accept test's flights fly without the trim.

- **The strips on the rigid lattice** (`bend`): each spar's tip turns about its root by its group's angle, as the step turns the spar's rest direction, and a strip panel's normal turns as its square's own normal turns. The live air on a plane posed that way agrees with the lattice to a part in a thousand, in each moment, for each surface, from 3 to 15 degrees (`tools/strip_posed.js`).

- **The numbers on the one hull**, on the rigid lattice (raw angles; the strips take 95%):
  - The whole plane: 0 on every strip.
  - The start plane: tail -0.21 degrees. It flies at 4.51 m/s on a path of -3.7 degrees (its own trim: 4.57 m/s and -4.0 degrees). So the trim does not slow the small plane: its wing is small for its weight, and the hull that grows is the mend for that (9.1). [Wrong, and corrected at build 163: the trim held that attack by Claude's own choice of its target. With the search below the trim does slow the small plane.]
  - The left wing's outer bay off: wing +4.84 and -4.84, tail +0.54, fins -2.09 degrees, at 3.77 m/s with a slip of 0.80 degrees.
  - The left wing two bays short (it ends at 0.20 m, and the right wing at 0.29 m: Tony's "oddly big wing on one side"): wing +9.49 and -9.49, tail +1.46, fins -3.80 degrees, at 4.10 m/s on a path of -2.5 degrees, with a slip of 0.87 degrees.
  - The left wing down to 0.10 m: wing +17.8 and -17.8 degrees.
  - A solve takes 4 rounds and 29 calls of the lattice's air, 5 to 7 ms here on the one hull. On the big daddy a call takes 4 ms here, so its slices need a smaller piece of work before the big plane is the game's.

- **The finding** [`tools/fly_trim.js`: flights on the CPU step, with the keeper's flaps and the trim]. The balance is right on the rigid plane. It is not enough on the live plane.
  - A plane whose left wing ends two bays short, from home. With flat strips it rolls to 56 degrees and spirals down: 7.8 m/s, a sink of 4.1 m/s. With the trim it flies a steady turn at 29 degrees of bank: 5.2 m/s, a sink of 0.85 m/s. With the whole of the trim's angles (100%) the bank is 27 degrees.
  - The whole plane with its left wing's outer bay cut off in flight. With flat strips: a turn at 39 degrees of bank, 5.8 m/s, a sink of 1.36 m/s. With the trim, which acts 0.3 s after the cut's read: 3 degrees of bank a second after the cut, 10 degrees after 2 s, and a steady turn at 18 degrees, 4.2 m/s, a sink of 0.23 m/s.
  - **Why.** The live wing twists under its strips' load, so the strips turn the live plane with about 6 parts in 10 of their rigid power. The whole plane's first roll rate at 6 degrees of strip is 33 degrees a second, where the rigid lattice gives 50. In a study the wing's strips also leaned against the bank, 1 degree of strip for a degree of bank: the plane two bays short then flew at 6.5 degrees of bank with 15.6 degrees of strip, where the rigid trim is 9.5. The spars stand within 3% of their angle under the air's load, so the loss is the wing's, not the strips'.
  - And a lopsided plane with a balanced trim does not hold its bank by itself. A bank of 10 degrees grew to the steady turn with a time of about 2 s.
  - In the page's own loop (`tools/page_play.js`): the left wing's outer bay cut off, with the spider held: the trim's angles act 40 steps after the cut, and the bank is 1 degree there, 3 degrees 150 steps after the cut and 11 degrees after 410 steps, with a sink of 0.25 m/s. Most of the right wing cut off, with the super build on: the trim goes to 16.9 degrees on the wing, and 270 steps after the cut the plane flies at 6.0 m/s with a sink of 0.67 m/s and 5 degrees of bank. Build 160 dived there at 9.8 m/s.

- **Open call for Tony after build 161** (asked in its report; his answer: A, below): how the plane holds its wings level.
  - A: the trim also reads the flight. While no finger holds the wing, the wing's strips lean against the bank, and the trim walks until the wings stay level (build 94's rule: a tab in the pilot's hands waits). The study flew the lean alone. The walk is not flown yet.
  - B: the trim stays a balance, and the player holds the bank.
  - Claude recommends A: Tony's "the plane remains mostly stable as it goes" needs it, since the rigid balance cannot see the wing's twist.

[Tony, 2026-12-15, with build 161's phone run] "A. We will surely have more plane tuning later on, but straighter is better. Consider adding a little bracing for rigidity where appropriate." So the trim also reads the flight (A), the numbers of it may change with the tuning to come, and the one hull's spars are tied to its keel (9.1).

**The wing's lean against the bank** [b162; `flaps` and `step` in `proc/keeper.js` (`K[24..27]`); `FBF.LEVEL` in `shared/consts.js`].

- **What it does.** In a cruise of the game, the keeper reads the bank from the summary of step s - lag (its frame's words 20 to 23), as every trim and helper reads the flight. The bank counts by the cosine of the pitch, so it means nothing with the nose straight up or down. The wing's strips lean against it: 0.5 degrees of strip for a degree of bank, the right strips with the lean and the left strips against it. The lean that stays walks: 0.5 degrees of strip for a degree of bank each second, until the wings are level. The walk reads no more than 6 degrees of bank, so a turn or a roll does not wind it up. The lean adds to the trim's angle, within the flaps' limit.

- **A finger on the wing makes the lean wait** as it stands (build 94's rule: a tab in the pilot's hands waits), and the pull adds to it. So the player banks the plane as before, and the plane comes level when the finger lifts. A finger on the tail or on the fins changes nothing of it.

- The lean reads the summaries alone, so a replay takes the same lean at the same steps, and it needs no input. The keeper's state has 28 numbers, and the snapshot's CPU part 32 words (version 25: a saved flight of an older build does not fit, and a new flight starts). A test's glide (no growth) has no lean, so the accept test's flights stay as they were.

- **The numbers are Claude's** (lean 0.5, walk 0.5 a second, band 6 degrees), to change when Tony flies them.

- **Flights on the CPU step** [`tools/fly_trim.js`: the keeper's flaps with the trim and the lean, the bank read 6 steps late, on the plane with its spars' ties]:
  - The plane two bays short, from home: the bank stays within 3.3 degrees and is within half a degree from 4 s on. The strips stand at 13.4 degrees, 4.3 of them walked. It flies at 3.90 m/s with a sink of 0.13 m/s. Its nose turns 29 degrees in the first 5 s and 1 degree a second after that: nothing holds the turn yet.
  - The whole plane with its left wing's outer bay cut off in flight: the bank stays within half a degree. The nose turns 7 degrees in the first second and 0.6 degrees a second after that. 3.72 m/s, a sink of 0.04 m/s.
  - The whole plane with its right wing cut at 0.10 m: the trim asks for 17 degrees, and the strips stand at their limit of 20. The bank swings within 8 degrees for 3 s and then grows to a steady turn at 31 degrees, 6.3 m/s, a sink of 1.9 m/s. Here the player and the spider must help.
  - The whole plane after a full pull on the wing for a second (44 degrees of bank): 9 degrees half a second after the release, and within 3.1 degrees from 1.5 s after it. Without the walk's band the bank swung 10 degrees past level.
  - The start plane after the same pull (on its back, in a dive at 9 m/s): within 4 degrees of level a second after the release. After a full pull down on the tail for a second (the nose straight down): level 2 s after the release. No glued end broke and no stick snapped in these flights.

- **In the page's own loop** [`tools/page_play.js`]: the keeper reads the bank from the summaries as the lab does. The left wing's outer bay cut off, with the spider held: the bank is 0.8 degrees 40 steps after the cut, and 0.3, 1.6 and 0.9 degrees 150, 270 and 410 steps after it (build 161: 11 degrees at the last). Most of the right wing cut off, with the super build on: the bank is 1.4 degrees 260 steps after the cut, with the strips at 18 degrees. When she has built the plane whole again, the lean still holds 7.3 degrees that walked on the lopsided plane, and it walks back by a bank of a few degrees for some seconds: a limit of build 162.

**The attack: as level as the pull allows** [b163; the search in `job`, and `start`, in `proc/trim.js`; `plant` in `proc/main.js`; `tools/fly_trim.js` with `GROW=1`; `tools/small_planes.js`].

- **How the reading drifted.** Build 159's call named two mends for the fast start plane: the hull that grows (A), and the auto trim (B: "the tail's strips hold a slow flight at each size"). Tony said "Both". Build 161 built the trim with one attack for every size, the whole design's. That was Claude's choice, and it was not B as asked. It kept the small plane at 4.5 m/s with a sink of 0.30 m/s, and it cancelled what a short hull does (a balance point farther back, so a wing at a larger angle). Build 161's report then told Tony that the trim cannot slow the small plane. That was wrong. Claude told Tony so before build 163 was built.

- **The rule.** The plane flies as level as its pull allows, on its front side, with half of its strips' travel kept free. It reads only the forces on the plane as it stands. No plane has a tune of its own, and no table holds an attack.
  - g is the path's angle at an attack (the pitch less the attack), on the props' pull, with every force and moment in balance. s is its slope with the attack. At a low attack the plane is fast and sinks, and more attack lifts its path. At the top of g the path is the flattest, and past it more attack only slows and sinks the plane.
  - **The front side** is where s is 0.3 at the least (`LIFT`): a degree more attack lifts the path by 0.3 degrees or more. There a pull on the tail still lifts the plane. Its edge lies 1 to 2 degrees under the attack of the flattest path, and costs a quarter of a degree of path.
  - **The attack** is the lowest at which the plane holds its height on its front side. When its pull holds no height there, it is the front side's edge.
  - Why not the top itself: near the top a level path's attack jumps by degrees with each part that the plane gains or loses (the attack moves by 1/s of the path's change), and the wing flies close to its stall.
  - **The strips' free travel.** Over the design's attack the search goes only as far as each surface keeps half of its travel (`FREE`): for the lean, for a finger, and for what the live wing's twist takes of the strips' power. Speed is the strips' power, so a lopsided plane stays near the design's attack, as in build 162. At the design's attack and under it nothing limits the search.
  - With more pull than a level path needs the plane flies level and faster, not up (as the autopilot's line below: any lever past the trim's and short of full gives level flight).
  - On the pull that holds the whole design level, the whole plane's trim is still every strip flat.

- **The search.** At one attack the balance is build 161's solve (six numbers). Its own slopes give s for 7 calls more. From the design's attack, or in flight from the last solve's attack: Newton's step on g toward a level path; the slopes' line toward the edge; the travel's line toward the free travel's end; the middle of the two nearest attacks when a step leaves them; no step over 2 degrees, and 20 attacks at the most. It agrees with a plain scan of the attack (each tenth of a degree) on 22 planes: three sizes at four pulls, and lopsided planes. On one more plane (the start plane with its left wing cut at 0.10 m) the scan's own curve was ragged at low attacks and named 1.2 degrees, where the search gave the design's attack with the strips past their free travel, as for the planes beside it. From starts of 2 and 12 degrees it finds the same attack within 0.01 degrees. A solve takes 15 calls of the lattice's air for the whole plane, 29 to 36 from the last solve's attack when nothing changed, 60 to 110 when a part came, and 90 to 160 from the design's attack (build 161: 29). A call takes 0.3 ms on Tony's phone.

- **A balance's cold start** [b172; `cold` in `proc/trim.js`; Claude's mend, from build 171's growth flight; Tony, 2026-12-16, 14:31: "A."]. The search's first attack, and the design's attack when it tries that too, start the balance cold: level wings, flat strips, the design's path, and a speed. Builds 161 to 171 took the design's speed scaled by the square root of the weight alone, as if the plane had the design's whole wing. For a small part of a plane of hulls that speed was far too low: build 171's plane at ring 6 (62.8 g) started at 1.90 m/s, where 3.2 m/s holds its weight. The fins are weak at a low speed, so from there the first round asked them for 28 degrees. The next round's step then left the strips' reach (1.5 times the flaps' limit) at every length, and the solve stopped with no balance where one stood. Now the start takes the speed at which the air with flat strips lifts the weight at that attack: one call of the air at the design's speed, since the lift goes with the speed squared (at ring 6 on the design's attack: 3.48 m/s). From there the balance converges in 3 rounds. At an attack where the air does not lift the plane, the start keeps the design's speed. The search and the balance's rounds did not change, and a search that finds a balance still carries it from attack to attack.
  - **At every ring on 122 mN** (the lever at 0.7 in the lab's growth flight), from the last ring's attack and from the design's: build 171 found no balance at ring 6, and build 172 finds the front side's edge there (keel 7.5 degrees, fins 9.6). Every other ring gives the same trim as before.
  - **The growth flight from ring 6** [`STAGE='matchstick plane' START=1 RING=6 GROW=1 LEVER='0,0.7' CHARGE=3 tools/fly_trim.js 2400`]: 96 reads, each with a balance (build 171: 22 without one). 19 end at the front side's edge, and 77 at the end of the fins' free travel. The heading stays within 14 degrees of the start, and the roll within 3 degrees (build 171: -12 to +22 degrees, and 7). A solve takes 53 calls of the air on the mean, and 118 at the most. 103 parts to ring 8, with no cracked end.

- **A cruise starts at the trim's own flight** (`start`): its speed, its pitch and its path. Before, it started at the rigid flight with flat strips, and the strips then moved to the trim. A saved flight has version 26: an older build's saved flight starts new.

- **Numbers on the one hull**, on the rigid lattice (raw angles; the strips take 95%):
  - The whole plane: every strip flat, level at 3.56 m/s, keel at 4.24 degrees.
  - The start plane: the edge, keel at 8.16 degrees, tail -4.30 degrees, 3.81 m/s on a path of -0.84 degrees (a sink of 0.06 m/s). With flat strips: 4.59 m/s on -4.07 degrees. At its flattest path (keel at 9.87 degrees): 3.65 m/s and -0.59 degrees.
  - A ring short of whole (half span 0.24 m, 41.5 g): level, keel at 6.24 degrees, tail -1.76 degrees, 3.59 m/s.
  - The left wing's outer bay off: level, keel at 5.46 degrees, wing +5.54 and -5.54, tail -0.58, fins -3.09 degrees, 3.55 m/s.
  - The left wing two bays short: the free travel's end, keel at 5.02 degrees, wing +10.51 and -10.51, tail +0.95, fins -4.78 degrees, 3.94 m/s on a path of -1.86 degrees. (Its front side's edge at 6.8 degrees would ask 12.8 degrees of wing strip.)
  - The left wing down to 0.15 m or 0.10 m: the design's attack, as in build 162.
  - The start plane on 110% of the pull: level at 4.03 m/s, keel at 6.56 degrees. The whole plane with no pull: its glide at the edge, keel at 6.51 degrees, 1 in 4.6.

- **Flights on the CPU step** [`tools/fly_trim.js`]:
  - The start plane alone: steady 4 s after its start at 3.83 m/s, with a sink of 0.06 m/s and a pitch of 7.0 degrees.
  - **The growth at the spider's pace** (`START=1 GROW=1`, 84 parts in 21 s): 3.4 to 3.9 m/s all the way, about level (a sink between -0.2 and +0.3 m/s, none in the mean), no cracked end, no snapped stick. **With build 162's trim** the same growth starts at 4.59 m/s, slows to 3.5 m/s in 16 s, and sinks at 0.1 to 0.3 m/s for 14 s (about 2 m of height). The bank is the same in both (11 to 12 degrees for a moment at 2 s, 6 degrees at 14 s).
  - **The nose bobs twice in the growth**: 7 to 1 to 9 degrees of pitch when paper lands at the wing's front (second 9), and 5 to 1.5 to 6 degrees when the last ring's first squares let the plane hold its height at a lower attack (second 14). Build 162's trim bobbed half as far at the same parts. With the trim 40 slots late, as the phone's solve may be, the bobs were smaller (4 degrees at the least pitch). The cause is the read: the trim learns of a part after it stands. A trim that knows the spider's next part would act with the part.
  - The plane two bays short, from home: the bank within 2.8 degrees, level from 4 s on, strips at 14.2 degrees (4.2 walked), 3.78 m/s, a sink of 0.10 m/s (build 162: 3.3 degrees, 13.4, 3.90 m/s, 0.13 m/s).
  - The left wing's outer bay cut off in flight: the bank within half a degree, and the plane holds its height at 3.52 m/s (build 162: a sink of 0.04 m/s).
  - The right wing cut at 0.10 m, and a full pull on the whole plane's wing with its release: as build 162.
  - The start plane with 12 degrees more of tail for 1.5 s: it climbs, slows to 3.0 m/s, stalls, drops its nose to -12 degrees and flies again. It is steady 4 s after the release. Nothing broke.

- **In the page's own loop** [`tools/page_play.js` with `30,220,420,620 -1`]: the cruise starts at 3.8 m/s. At steps 36, 223, 425 and 625: 3.82, 3.84, 3.88 and 3.86 m/s, a sink of 0.09, 0.08, -0.01 and -0.01 m/s, the bank within 1.4 degrees, 22 parts built, 24 solves and 56 trim inputs, no page error.

- **The numbers are Claude's**: `LIFT` 0.3 and `FREE` 0.5.

- **What stays open**: the two bobs. A plane whose tail cannot hold the design's attack still gets no trim (the search starts there). On the big daddy a solve is long (a call takes 4 ms here).

- **Build 164: the trim with the engine.** The prop's pull now changes with the lever and the band, so the page asks for a solve when the pull moved 2% of a prop's full pull from the last solve's (`PULL_STEP`, Claude's number), and the solve takes the engine's pull as the newest step took it. The design's attack is one flight of the design now: its level flight with flat strips (`ref`), where builds 161 to 163 took the design's flight at the solve's own pull. On the level pull nothing changed. With the prop off the solve takes the still prop's drag as a pull under none.

- **Build 167: the engines help the trim** [Tony's "B"; the order is Claude's pick, asked of Tony as A]. When two props or more pull at different places, the trim can turn the nose with the props' differential (9.2) as well as with the fins. The fins go first: the balance takes the fins as its sixth number with every prop at the lever's pull, as before. When the fins reach the end of their free travel, or find no balance at all, the fins stand at that end, and the differential takes what passes it. The side on which the fins stand comes from the yaw at the design's attack when the fins found no balance. The differential's slope in the balance comes from its own side of 0, since its share has a corner there.
  - **Why the fins first** (a study on the rigid lattice during build 167, at each ring of the matchstick plane at the whole design's level pull, with an engines-first order that the build did not keep): with the engines first and flat fins, the left zone (rings 10 to 15, two props) needs d of 0.50 to 0.89, and the plane sinks 0.37 to 0.54 m/s on paths of 5.5 to 8.3 degrees. With the fins first it sinks 0.07 to 0.20 m/s on 1.2 to 3.3 degrees, with fins of 3.9 to 10.5 degrees. Lowering a prop's pull costs more than the fins' drag. So the engines take only what passes the fins' free travel, and the player keeps that travel.
  - **Where they act**: in none of the growth's rings (ring 15's fins end at their free travel, 10.5 degrees, with d at 0), and in none of the losses tried at the whole design's pull: the left wing's outer bays off (there the wing's strips reach their travel, and the engines cannot roll the plane), the left hull's tail and fin off (fins 8.8 degrees), the left hull off (4.1), a lost prop (its band spar broken: 9.1). At 2.5 times that pull a lost prop needs them: the fins stand at 10.5 degrees and the props on the strong side pull 5% less, where the fins alone find no balance. A flight on the CPU step (`RING=16 LEVER='0,1' CHARGE=3 TAKE='632,120' MARK=1 tools/fly_trim.js`): the left prop stops at 1 s, the nose swings 25 degrees, and the plane settles on a heading 17 to 19 degrees off with a bank of 6.6 degrees, level at 4.07 m/s. Build 166's trim in the same flight set the fins past their free travel (11.7 degrees) and the heading still drifted a degree a second at 9 s.

- **Build 168: the yaw as one number** [`proc/trim.js`; Claude's mend of build 167's two passes]. On a plane with two props or more that pull at different places, the balance's sixth number u turns the nose. The fins take u up to the end of their free travel (10.5 degrees). Past it, the props' differential takes (|u| - free) / free, on the side that turns the nose the same way. So the yaw has one slope through the whole of its range, and the balance holds wherever the fins end. The bound of u is twice the fins' free travel. The strips' use counts the fins' share of their travel and the differential's share of 1 - FREE.
  - **Why** [the rigid lattice, the five-hull plane]: build 167's balance put the fins first and then the differential on what passed them, in a second pass from the fins' end. With the left outer prop lost, the second pass started at a point where the differential's slope pointed the wrong way, and it found a differential of -0.498: the left props pulled more, the wrong side. With the one number the differential takes the right side: 0.050 at 1.25 times the level pull, 0.026 at 1.5 times.
  - **What it gives** [the unit test, at the whole design's level pull, on the whole five-hull plane]: with the left outer prop lost at 1.5 times that pull, the fins stand at the end of their free travel and the right props pull a little less (a differential of 0.026), level at 4.15 m/s. The mirror case is the same with -0.026. At 2.5 times the pull the fins hold it alone (-9.6 degrees). With an inner prop lost the fins hold it alone (5.3 degrees). At the design's level pull no ring of the growth takes a differential. In the flight through the fourth prop (9.1) the trim took one of up to 0.24 at rings 21 and 22, on a pull about a third stronger.

- **Build 169: the design's attack at its last level** [`design` in `proc/air.js`]. The trim's reference, the plant's pull and the lab's pull come from one flight: the design's own level flight with flat strips on every prop's pull, or its glide when it has no prop. A design with a crew level (9.1) flies it at that level, its last: with the box, and without the web that leaves there. Build 168's reference flew the whole lattice with the web, so the matchstick plane with the box trimmed with its strips at 2.6e-4 rad, where the rule says every strip flat. With the design at its last level the whole plane is flat in 8 calls. The designs with no crew level read the same numbers as before. **Build 174**: the design's lattice takes the image's own joints, so a part that leaves at a level has no drag in the reference. With the whole frame's joints the first hull's side wheels' wires flew their drag there, and the whole plane trimmed its strips at 3.0e-3 rad in 68 calls (the short test found it). Now it is flat in 9 calls.

- **Build 166: the trim's bank.** The balance's second number is the bank, and the plane flies with no slip (builds 161 to 165: level wings, and the slip). A lopsided plane has its props' pull and its drag off its balance point's line, so its fins must push sideways to hold its nose straight. With level wings only a slip could take that push up, and the sticks and the fins give so little side force that the slip went past any flight: no balance. A bank of a few degrees does it with the plane's own weight, as a plane with one engine out flies. The keeper takes the bank with the trim's angles (the fifth input of kind 9, `K[36]`), and the wing's lean holds that bank where it held level wings. A cruise's start has it too. A plane that is the same on both sides has none.

[Tony, 2026-12-15, 18:58, in the middle of build 163's work] "Also I see you fighting big cuts and trims: Don't overthink it, this is a crashing and building back up game. It's great if the plane can cut in half and keep flying smoothish, but it's also perfectly expectable for it to swirl round and have a crash unless you're way up in the air so the spider has 3 minutes and two speedups to recover. That's why the spider has to equalize first though, later we will have limited pieces so losing a wing, we have to make the plane we can make right now, quickly. It's not about stable half planes. It's about excitement." So no further build goes into a half plane's steady flight. The lean and the strips' free travel stay as they are. What mends a lopsided plane is the spider: she equalizes first (10.2, 16), and then she builds the plane that the parts at hand allow.

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 1736 to 1754, 9 passages, from "Auto trim: it finds the trim of the plane as ..." to "Manager: it picks which prop the hamster winds. [b94]"]

#### 9.5 The camera [b94 unless tagged]

- **The bird camera's window** [b198; Tony, 2026-12-18: "We want that second view window from 94 too", and "We should do it now, so that it's in for performance metrics"]. Build 94's window (Tony, build 67): a small window at the top right, under the buttons (120 by 90 CSS pixels), that follows the bird the pilot should know about, from behind it and a little above. With no bird it orbits the plane slowly, and it eases between the two. A tap on it changes its zoom (1, 0.6 and 1.7). Its frame flashes a warning while the bird shows a tell, and a tail on its edge points the bird's way.
  - Build 198 (`proc/pip.js`, `render/render.js`'s `window`): the window shows while the view follows the plane. With no birds yet it orbits the plane at 2.2 spans of the plane as it stands, times its zoom, 0.45 of that over the plane, at 0.25 rad a second of real time, and its eye eases over 0.6 s and stays 5 cm over the floor (build 94's numbers). It draws the same world, paper and sticks with a camera of its own into a picture of its own, and the picture lands on the screen inside the page's frame (`#pip`, the last item under the buttons). Its pass has its own GPU timestamps: the frame's GPU time counts it, the pacer counts it as draw time, and the accept test's pace line gives it apart. The bird's parts (the follow, the flash, the tail) come with the birds.

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 1761 to 1772, 8 passages, from "[Tony, after build 145] "The camera will go slightly wider ..." to "Instruments around the globe, as small symbols: speed, sink rate, ..."]

- [b180, Tony, 2026-12-17, 00:19: "there was a moment the camera vibrated on the tree crash test. The camera anchors should be eased so they can never do that." `ease` in `proc/nav.js`, `look` in `proc/main.js`] **The camera's anchors on springs.** The point that the view looks at and its heading behind the course each follow their goal on a critically damped spring, exact over each frame's step (a goal on a line through the step, so a steady glide lags nothing at any frame rate), in game time (slow motion and a pause slow them as they slow the plane):
  - The point follows the newest summaries' places alone (8 rad/s), and the summary's age and the spring's lag go by the spring's own velocity. The heading follows the course of that eased velocity (2 rad/s, softer under 1 m/s over the ground). Up to build 179 they took each summary's velocity, which a hit's summaries flip from one slot to the next.
  - A shake of the goal comes through at about (8 / its rate)^2 of its size. In the lab's worst hit (the place shaking 60 mm and the velocity 6 m/s from frame to frame at 60 frames a second) the point moves 1.3 mm from frame to frame at the most (104 mm before).
  - At a sudden stop the point runs past the plane by its speed / (e 8), 0.23 m at 5 m/s, and comes back with no swing.
  - A check's own view (14.4) follows its aim on the same spring (5 rad/s of real time).

- [b181, Tony, 2026-12-17, 01:40: "C. Fix the terrible judder", and at the question "The camera shakes" (the view jumps while the plane moves smoothly)] **The judder's cause and its mend.** The camera works from the GPU's summaries, which reach the CPU some frames late. To show the plane where the frame draws it, the view moves the newest summary on by its age (build 139). The clock counted each slot that had not answered as a full step (8.1). In a hit on the phone up to 16 substeps waited in the GPU's queue, so the age read up to 133 ms of game time, and at 5 m/s the view's goal ran 0.7 m past the stopped plane and came back in uneven steps as the answers landed. Build 180's springs smoothed that wrong goal. A harness that replays the phone's timeline (`tools/cam_timeline.js`: a refresh every 16.7 ms, a draw every second refresh, 2.7 ms a free slot and 28 ms a slot with contacts, the answers in the GPU's order) showed it.
  - The clock counts a slot that has not answered at most twice the slot before (8.1).
  - The goal (the newest summary's place, moved on by its age along the plane's velocity from its places over 1/60 s of game time) lies inside the spring now, so a goal that the clock corrects eases in and never jumps. The view leads the spring by its own lag (2 / 8 s) at the spring's eased velocity, so a steady glide stays where the frame shows the plane.
  - The GPU's queue stays within a frame of work (14.2), so a hit's first slots wait in no long queue.
  - [b183, Tony, 2026-12-17, 08:08: "there was a wierd thing where the new camera takes a moment to settle"] **The velocity's window never reaches back across a set.** A set is a jump of more than 2 m between two slots (the cut's own rule). In build 182's phone run the part's leave check set the plane 3000 m up at step 1, the window reached back to step 0 at home, the plane's velocity came out at 360 km/s, and the eye flew off the plane for the whole check (16.6 km off at step 16 on the software GPU, 71 m at step 130). Now the window stops at the set, and the eye stays on the plane (0.17 m at most, a unit test).
  - In the harness the view's lunge past a stopped plane fell from 0.7 m to the spring's own 0.23 m, and the frames from 100 to 117 in 4 s.

- [b181, Tony, 2026-12-17, 01:40] **The crash camera** (`proc/rig.js`). Tony: "I think is that is the target behavior of the camera in a crash: Zoom across points of damage anchored around the center of gravity, but never pass through the plane, extend the rod so the camera passes wide past surfaces. (This is to support the camera panning the deck) With the primary rotation. The thinner stick penetrates further, so the camera, on the front slow impact, should swing left to right, zooming cinematically across the wing and then turning camera to follow the destruction through the tree from the side ... The camera completes one total orbit, setting back behind the plane. IMPORTANT This is not a canned camera move, this is emergent camera behavior from the impact and physics drawing focus and shifting, the slow down prompts the swing around. Shutting off all props at the same time from full should do it too, but no breakage no slowdown no zoom on damage, just orbit cam cause the rate of change spiked a direction. This should always orbit center of gravity or center of wing. The nose dives should zoom in and also circle the wreckage in response, with the same mechanisms, low surface angle looking parallel to impact swoops back and out and around keeping the radius of any flying debris while rotating. I use the word zoom a lot, think of it as a pole from the cog extending and retracting, zoom would retract the pole toward the plane, and damage attractors turn the camera to sweep the action on the direction of the rotation." At the questions: the orbit's middle is "a point above/below the center of gravity that will yield a view of the destruction", the damage attractors "pull the camera close up to the destruction starting by wobbling to the inside of the rotation (hit left start left because the nose will go left, right opposite, and some vertically may be appropriate)", and after the orbit it settles "Behind its motion".
  - **The pole:** the eye is a mass on a pole from the focus, in real time: its angles round the focus (round the up axis, and up from level) and its length.
  - **The focus:** the plane's eased balance point (above), moved toward the newest action by 0.6 of the way while the action is fresh. So it stands above or below the balance point where the destruction is.
  - **Inertia:** when the focus's motion on the screen changes, the eye keeps its own motion, and the change acts on the eye along and round the pole. A hit's stop throws the eye in toward the plane (the zoom) and round it. The slow motion's ease slows the screen, so it swings the eye too ("the slow down prompts the swing around").
  - **Rest:** the following cam's place (behind the course, 5 degrees left, 15 degrees up, its fitted distance). The rest springs (heading 2 rad/s, height 3 rad/s, length 3 rad/s) hold the eye there in a glide, the same place as before. Under 1 m/s over the ground the heading holds softer. The rest's grip eases off while an action is fresh or the sweep runs, so the eye swings free in a crash and settles behind the motion after it.
  - **The action:** a slot whose fastest contact comes in faster than the stop speed, or a slot that breaks glue. Its freshness is 1 at the action and fades over 1.2 s of real time. While fresh it shortens the pole to 0.45 of its rest length, moves the focus toward the action's place, and lowers the eye toward a level look (4 degrees) where the action is on the ground (the nosedive's look along the impact).
  - **The sweep:** a crash's start (or the props' cut from full, below) starts a drive that sweeps the eye round the focus at 2.4 rad/s, the way the plane yaws (its angular momentum over its inertia), or the way before. The drive fades from the crash's start so that its whole sweep is about one turn (its integral is 1.25 turns, which the springs' lag spends). Past half a turn the rest springs pull the short way, forward, so the eye goes on round and settles behind: one orbit, from the hit's own turn. The plane's pitch, as the eye sees it, sweeps the eye's height at half that rate.
  - **Never through the plane:** the pole is never shorter than the plane's reach (summary word 27) and 0.12 m, from the balance point. While an action is fresh the pole also keeps the debris' reach (word 31) in view, at most 3 times its rest length.
  - **The props' cut** (Tony's "Shutting off all props at the same time from full should do it too"): the props' pull falls under 0.3 of its high mark of the last quarter second. The sweep starts, with no zoom and no shift of the focus, and the eye goes round the way the plane yaws, or to the left. [Claude's reading of "the rate of change spiked": the pull's own fall, so a flap's pull does not swing the view.]
  - **In the harness** (a 5 m/s hit with a yaw of 4 rad/s, slowed to 15%): the pole from 4.3 m to 2.3 m, the eye once round in about 5 s of real time, then behind the motion. In the page's own loop on the software GPU (the solid throw, the whole matchstick plane): the slow motion eased to 15% at the first contact (the guess: 86 sticks), the pole came in from 3.6 m to 1.7 m, and the eye went round the tree's fork. The tree's wood can stand between the eye and the plane: the pole keeps clear of the plane only.

- [b182, Tony, 2026-12-17, 03:34: "Good first draft on the camera. It should smoothly swoop and look toward action as it passes. It went below the ground. It went too far back (yes I said keep stuff in frame. That's more if we've effectively stopped. The rota triggers too easy. Cinematic like a game trailer. A smooth spline with camera turns looking where the damage will be, before swinging around to rest. Like a drone camera video."] **The drone camera** (`proc/rig.js`). It replaces build 181's pole with inertia. Each crash plans its own move from its numbers, on curves whose speed and change of speed start and end at the rest's.
  - **The rest**: the following cam's place, on its springs (heading 2 rad/s, height 3, length 3), all the time, in a crash too. The eye is the rest plus the move's offsets, so a move ends on the rest as it stands then (behind the motion), with the rest's own speed.
  - **The trigger**: a new crash from the slow motion (`proc/slowmo.js`'s count, and its depth d), or the props' cut from near the flight's highest pull (the pull falls under 0.3 of its high mark from over 0.8 of the flight's most).
  - **An orbit** (d 0.5 or more, and the props' cut): 7 s of real time. A crash's orbit first wobbles 0.4 rad toward the hit's side, the inside of the turn ("hit left start left"), and then sweeps once round the way the plane turns (Tony at 01:40: "sweep the action on the direction of the rotation", "swing left to right"). A hit on the left stops the left wing and the nose goes left: the eye goes out left, then round by the right, the nose and the left, and rests behind. The props' cut sweeps the way the plane turns, with no wobble.
  - **A swoop** (d under 0.5): the eye swings out toward the hit's side and back, up to 1.2 rad at d 0.5, over 2.5 to 4.5 s.
  - **The zoom and the dip**: over the move the pole shortens toward 0.45 of its length (by the depth), and the eye dips toward a level look at the move's middle: 4 degrees over level where the hit is on the ground (the nosedive's look along the impact), 6 degrees under level at a wood hit.
  - **The look**: the point that the eye looks at eases toward where the damage will be (the newest hit's place, led by the plane's motion over 0.05 s of game time), weighted up over the move's first 15% and down over its last 30%, on a spring (4 rad/s). The orbit's middle eases half of that way toward the hit.
  - **Never under the ground** (the eye at least 0.08 m over it) and **never inside the plane's reach** (0.12 m past it, from the focus).
  - **Too far back**: the pole keeps the debris in view only once the plane has stopped (under 1 m/s) and no move runs, at most 3 times its rest length.
  - **In the harness** (a 5 m/s hit with a yaw of 4 rad/s, depth 1): the eye 24 degrees out to the hit's side, then 360 degrees round with the turn, the pole from 4.3 m to 1.9 m, at rest behind the motion. Depth 0.26: a swoop of 37 degrees out and back. The unit test: one orbit to within 1e-6 rad, at rest exactly behind, no jolt (the largest change of speed 1.4e-4 rad a frame^2).
  - All the numbers above are Claude's play-feel numbers, except the 15 parts, the following cam's place and the one orbit.

- [b197, Tony, 2026-12-18, 07:45] "The camera plane overall needs to rotate about the COG slightly higher, and the slow mo fly by should be twice as long. Add a slider for impact time. The max zoom out is just twice as far from center. Add a min max silder for the camera in out travel extents." Asked which camera change the first sentence meant, a pivot above the balance point or an eye higher over the same pivot, he answered "Both, and use 22.5 degrees." (`proc/rig.js`, `proc/nav.js`):
  - **The pivot:** the eye goes round, and looks at, a point over the plane's eased balance point, 0.05 of the following cam's distance up [Claude's number: "slightly higher"], at rest and in every move. The focus that a move eases toward the hit, the look toward the damage, and the reach's rule all start from it.
  - **The look down:** 22.5 degrees over the plane (Tony's number, where Claude's was 15 up to build 196), at rest and as the base of a move's dip.
  - **The fly-by:** an orbit takes the impact time's high pip (3.5), 14 s at the start (7 s up to build 196). A swoop takes the same shares of it as before (2.5 s, and 2 s more at depth 0.5, of the 7 s orbit): 5 to 9 s at the start.
  - **The camera's in and out:** a move's zoom comes in to the near pip (3.5) at full depth, and the debris' view goes out to the far pip at the most (twice the following cam's distance at the start, from 3 times). The pole never goes past either pip, and never inside the plane's reach.

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 1810 to 1831, 5 passages, from "[b131, a stand-in until M3's camera] In the first glide ..." to "[b135] In a cruise the stand-in view stays behind the ..."]

#### 9.6 The ground [b94 unless tagged]

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 1835 to 1839, 2 passages, from "A flight starts at rest on the strip. At full ..." to "Landing gear:"]

- **The one hull's gear as built** [b165; Tony, 2026-12-15, 20:20, to build 164's question 2, on what comes first (B: a wire and wheel gear first, and then the ground): "2. B"; `gear` in a stage of `proc/grow.js`, `PHYS.build.gear`; the numbers are Claude's]:
  - **Two main wheels on wire**: one bay ahead of the wing's leading edge, 192 mm apart (the hull is 48 mm wide), 100 mm under the hull's lower chords. Each wheel's joint hangs on three wires: one from the hull's lower chord on its own side, one from the lower chord on the other side (a triangle across the hull), and one from its own side two bays ahead (the brace along the hull).
  - **A wire pin under the tail**: its tip stands 10 mm under the hull's lower chords and 24 mm behind the hull's last frame, on three wires from that frame's two lower joints and its top joint.
  - **A wire** is steel of 0.6 mm: 2.22 g a meter, and its own width in the air. It is about as stiff along its length as a matchstick (5.7e4 N against 4.0e4 N), so a wire link keeps a stick's stiffness and a stick's strength in the frame. A wire's own bend and its own strength wait for the ground: a hard landing will show what they must be.
  - **A wheel** is 24 mm across and 4 mm wide, a weight of 0.3 g at its joint. A wheel's own drag (about 0.7 mN at 3.5 m/s) is not in the air.
  - **The gear weighs 2.8 g**: 998 mm of wire in 9 links, and the two wheels. All of it stands in the start plane. The spider counts a wire as a stick.
  - **On the ground** (from the frame's shape; no ground acts yet): the wheels stand 140 mm ahead of the balance point, so the pin carries 28% of the weight. The keel stands at 6.1 degrees, nose up. The prop of 353 mm clears the ground by 23 mm. The prop's size sets the gear's height.
  - **No wire holds on a flap.** The first form's third pin wire held the tail flap's trailing joint. The trim turns that flap (4 degrees on the start plane), and the wire held it back, so the flap's stick cracked at its hinge in the first slots of a flight. The growth flight showed it (`WHO=1` in `tools/fly_trim.js` names each damaged stick). The gear's wires now take their joints only from sticks that are no flap's.
  - **In the page** the renderer draws the wires as it draws sticks. Each wheel is an ink disc with a light hub, in HTML and CSS, laid on its joint as the spider's mark is. It takes the outline of a short cylinder: from the side the wheel's circle, and from behind a bar as wide as the wheel (`wheelShow` in `proc/main.js`).
  - **Not in it yet**: the ground under the cruise, wheels that roll, the pin's drag on the ground, the take-off.

- **The sit test** [b173; Tony, 2026-12-16, 15:02: "Maybe also a sitting still on the ground test too. All planes should bear their own weight when landed gently. I expect the tail pins will need to connect to more sticks." `tools/sit_test.js`; the numbers are Claude's]. A plane stands on a flat floor on its gear, at rest, with gravity and no air, on the CPU step with its contacts (no catch, no tree). Its pitch is the first hull's gear's, with both wheels and the pin on one level, and its lowest built joint starts 0.5 mm over the floor (`DROP=0.005`: 5 mm). Each size prints the share of the weight on each joint that touches, the new breaks and peels, each part's worst glued end against its break bend at the end and the worst in the run, the pull against the grip, and the fastest joint after 3 s. The big daddy and build 94's other planes have no gear, so the test runs on the matchstick plane at each of its 32 sizes and on the one hull.
  - **Build 172's plane**: nothing broke at any size and no paper peeled, set down or dropped 5 mm. The worst glued end in a run came to 0.66 of its break bend (a spar's, at ring 15, as the plane dropped onto its gear). The pins' wires stayed at 0.06 of it at the most: the pins hold the plane as they are. Two faults of the gear:
    - **The gear stood on several floors.** The plane sits nose up (4.8 degrees), and a hull that stands back with the sweep stood lower: 6 mm for the second and third hulls, 12 mm for the outer two. So the plane rested on its hindmost hulls' gear alone, and every other wheel and pin hung over the floor (the whole plane on the fourth and fifth hulls', 11% to 23% each).
    - **A hull's gear came with its zone's last ring**, after its keel. The lopsided plane then sat on the new hull's bare keel and its tail, and did not come to rest in 3 s (rings 4 to 8, and 15).
  - **The mends** (build 173):
    - **One floor** (the gear in `proc/grow.js`): each hull's wheels and pin reach the floor of the hindmost hull's gear, one plane at the gear's own pitch. The middle hull's legs are 11.9 mm longer, and the second and third hulls' 6.0 mm. The whole plane weighs 206.4 g (206.1 g).
    - **The gear with its anchors** (`zones` in `proc/grown.js`): a wheel and the pin come with the last joint that their wires hold on to. The second hull's wheels come at ring 7 and its pin at ring 8, where its zone ends at ring 9. The wheels wait for the boom's nose, which holds the brace wire.
  - **Build 173's plane**: at 29 of the 32 sizes, every present hull's wheels and pin touch the floor and carry the whole weight, nothing breaks, the plane sinks 0.6 mm, and after 3 s no joint moves faster than 0.01 mm/s. The whole plane rests on all 15 points (4% to 12% each), and its worst glued end in the run came to 0.04 of its break bend (build 172: 0.31). At rings 4 to 6 the second hull's keel stands with no wheels yet. The plane's balance point lies near the edge of the first hull's gear there (65 mm to the right at ring 6, where the edge is 66 mm), so the plane leans onto the new keel and rocks. Nothing breaks there (0.39 of the break bend at the most).
  - **The contacts gain energy** [a finding of the sit test; mended at build 175: the ground's step, 5.7]. The plane at ring 4 rocks from wheel to wheel, and its energy (strain, motion, height and the floor's springs) grows by 3 mJ in 2 s, and by 8 mJ with no friction. A wheel's landing stops it in a slot, and in the next slots the other wheel lifts at a growing speed (0.09, 0.18, 0.22 m/s) while the energy rises 0.76 mJ. No joint passes into the floor without a contact. Starting BDF2 again in every slot halves the gain but does not end it. So the gain lies in how the step meets the floor, and the next step finds it.

- **One wheel under each engine** [b174; Tony, 2026-12-16, 16:10: "Double wheels is only necessary with a single engine. After that they should be single wheels below each engine rather than to the side." The gear in `proc/grow.js`, the levels in `proc/frame.js`, `image` and `ranks` in `proc/grown.js`, the spider's takes (10.2). The numbers are Claude's]:
  - **The gear**: while the plane has one engine, the first hull stands on its two side wheels and its pin, as before. With the second hull's wheel (ring 7) the first hull gets one wheel straight under its keel, and its two side wheels leave. Every later hull has one wheel under its keel, in line with its prop, and its pin. A single wheel hangs on four wires: one from each of the keel's two lower chords at the wheel's station, and a brace from each of them two bays ahead. The whole plane stands on 5 wheels and 5 pins (build 173: 10 wheels and 5 pins). The first hull's gear has 13 wires in all, and each other hull's 7.
  - **The swap is the frame's level 2** (9.1). The middle wheel and its 4 wires come with it (1.5 g), and the side wheels with their 6 wires leave at it (2.7 g). The design's balance counts the whole plane, so the side wheels and their wires weigh nothing in it. From ring 7 the plane's image leaves out the side wheels, as it leaves out the web at the crew level. The spider builds the middle wheel's parts in ring order and then takes the side wires off (10.2).
  - **The booms a bay longer** (`boomAhead: 4`, from 3; 9.1). One wheel under each hull took weight off the front: the margin fell to 0.13, and the whole plane flew level with flat strips at 6.8 degrees, at the front side's edge (9.4). So the trim's unit tests of the level start and of the start plane failed. With a bay more on each boom's nose the margin is 0.15, and the whole plane flies level at 5.75 degrees and 3.44 m/s, with a balance at every size. The other ways that Claude weighed: the wing at 2.5 degrees (a margin of 0.11, under the growth's floor of 0.12) or at 2 degrees (0.09).
  - **Build 174's plane on the floor** [the sit test at all 32 sizes, 360 slots]: at rings 0 to 3 it stands on the first hull's side wheels and its pin, as before. From ring 8 every present wheel and pin touches the floor and carries the whole weight, the plane sinks 0.5 to 0.6 mm, and after 3 s no joint moves faster than 0.01 mm/s. The whole plane (203.2 g) rests on its 10 points, 6% to 24% each (the middle wheel 24%), and its worst glued end in the run came to 0.04 of its break bend. At ring 7 it stands on three points (the middle wheel, the middle pin and the second hull's wheel) until the second hull's pin comes at ring 8, and the second hull's tail bends 7 mm there (0.26 of the break bend; build 173: 0.27). At rings 14, 21 and 28 a new hull's wheel stands before its pin (0.13 to 0.15). At rings 4 to 6 the plane still leans onto the second hull's keel and rocks, as at build 173 (0.41 of the break bend at the most), and the contacts' gain makes the rocking grow. Nothing breaks at any size. The sit test's pitch now comes from the first hull's first wheel that is built.
  - **A flight from ring 6 with the lever at 0.7** [`STAGE='matchstick plane' START=1 RING=6 GROW=1 LEVER='0,0.7' CHARGE=3 BENDS=1 tools/fly_trim.js 2400`]: the spider builds 103 parts to ring 8. At ring 7 she brings the middle wheel, and then she takes the side wheels' 6 wires off in slots 707 to 712. The trim's tail goes from -0.3 to 3.2 degrees as the side wheels leave. Each of the 96 reads has a balance, no end cracks, and the heading stays within 18 degrees (build 172: 14).

- **Build 175's plane on the floor** [b175; the ground's step, 5.7; the sit test at all 32 sizes, 360 slots]: at every size the floor holds the whole weight, nothing breaks, and the plane comes to rest. Rings 4 and 5 stand on the first hull's two side wheels and its pin (15%, 53% and 32% at ring 4), where build 174 rocked them at up to 0.33 m/s. Ring 6 tips onto the second hull's tail (9%) and rests there (0.24 mm/s at 3 s): its balance point stands just past the edge of the first hull's gear. The worst glued end in a run: 0.30 of its break bend (ring 6's keel). Dropped 5 mm at rings 0, 6, 15 and 31, the plane lands and rests, with 0.31 of the break bend at the most. The one hull sits on its two wheels and its pin (36%, 36% and 27%). The unit test of build 175 sets ring 4 down: its energy falls 0.39 mJ in 120 slots and never rises over its start.

- **Takeoff** [a study after build 175, on the CPU step; Tony, 2026-12-16, 18:44: "A. But consider takeoff." The start plane (43.3 g) at rest on its gear on a flat floor, with the air]:
  - The plane is a taildragger: its main wheels stand ahead of its balance point, and a pin stands under its tail. On its gear the keel stands at 4.76 degrees (the middle hull's wheel to its pin 504 mm, the pin 42.0 mm over the wheel).
  - The motor at full lever (26 bands, the 313 mm prop, a full wind) pulls 445 mN at rest, 299 mN at 2 m/s, 152 mN at 4 m/s, and nothing from 7 m/s.
  - With the frame's friction (0.5) on every point, the plane creeps (4 mm/s at 130 mN). With 0.08 on every point at full lever, it tops out at 4.26 m/s, where the pull (133 mN) meets the drag, and it stays on the floor, with flat strips or with the trim's.
  - A steady 250 mN lifts it off at 5.80 m/s (after 1.93 s), and 300 mN at 5.97 m/s (1.42 s). At full lever the trim holds the keel at 8.80 degrees at 4.05 m/s, 8.25 at 4.13 and 7.80 at 4.20: at the speed the motor reaches, the wing needs about 8.5 degrees, and the stance gives it 4.76.
  - Builds 174 and 175 rolled alike (374.42 and 374.48 mJ of motion at 6 s). With the trim's strips, build 174's tail pin hopped up to 3.9 mm, and build 175's rolled smoothly (0.5 mm).
  - The legs: for 8 degrees on the gear the main wheels stand 29 mm lower, for 8.5 degrees 33 mm, for 9 degrees 38 mm.
  - **Asked of Tony after the study**: how should the plane leave the ground at full lever? A (Claude's pick): the main legs about 33 mm longer, so that the keel stands at about 8.5 degrees on the gear. B: keep 4.8 degrees, and more pull at speed. Tony: A (19:25). The steeper stance is build 177.

- **Build 176's wheels on the floor** [b176; the gear's friction, 5.5]:
  - At full lever the start plane rolls to 4.25 m/s in 3 s with flat strips (4.26 m/s with the trim's), and it stays on the floor, as the study's 0.08 on every point gave.
  - Set rolling at 0.5 m/s, the start plane slows at 1.196 m/s^2: the wheels' 0.08 and the pin's 0.25 times the floor's push on each give 1.200 m/s^2, and the pin carries 25% of the weight. Set sliding sideways at 0.5 m/s, it stops within 0.25 s.
  - The sit test (rings 0, 4, 5, 6, 15 and 31) and the drop of 5 mm (rings 0, 6, 15 and 31) read as at build 175: every size rests, nothing breaks, and the worst glued end comes to 0.30 of its break bend (ring 6, as it tips onto the second hull's tail).

- **The steeper stance** [b177; Tony, 2026-12-16, 19:25: "A." (the main legs longer, about 8.5 degrees on the gear). The gear in `proc/grow.js`. The number is Tony's pick of Claude's proposal]:
  - The gear's design numbers hold its stance (8.5 degrees: the keel's pitch on its gear) in place of the axles' drop under the lower chords. The axles hang where the floor through the pin's tip at that pitch meets their bay. Every hull's gear stays on that one floor (build 173), so a hull that stands further forward reaches lower.
  - The legs (each axle's and pin's drop under its wires' anchors at its own bay): the outer hulls' wheels 133.3 mm (100.0 mm), their pins as before (51.0 mm). The second and third hulls' wheels 144.0 mm (105.9) and pins 61.7 mm (56.9). The middle hull's wheels 154.6 mm (111.9) and its pin 72.3 mm (62.9), since the steeper floor falls further under the hulls ahead. The 41 wires add 893 mm: the whole plane weighs 208.0 g (206.0 g), and the start plane 43.8 g (43.3 g). The one hull takes the same stance: its wheels 133.3 mm (100.0), 46.4 g (46.0 g).
  - The props clear the floor more: the matched prop's tips stand 44 to 108 mm over it (8 to 43 mm at 4.76 degrees). The matched prop grows from 313 to 323 mm, since the wires' mass and drag change the design's glide.
  - **Takeoff at full lever** (the CPU step, the start plane, 0.08 on the wheels and 0.25 on the pin; the strips move to their angles at the flaps' rate):
    - With the trim's strips for full lever (the trim at 140 mN: the tail at -4.42 degrees, 95% of it on the strips): the tail lifts only a little (the pin 12 mm up, the keel at 7.4 degrees), and the plane leaves the floor at 1.97 s at 4.35 m/s. It climbs at 0.08 m/s with the keel at 8.3 degrees.
    - With flat strips: the tail comes up at about 1 s, and the plane rolls on its main wheels with the keel at 4.9 degrees (the pin 32 mm up). It stays on the floor at 4.41 m/s. The pull's line and the lift behind the main wheels tip it forward, and nothing holds the tail down.
    - With the tail's strips held at -6 degrees, the plane leaves the floor at 1.33 s at 4.23 m/s and climbs at 0.33 m/s; at -20 degrees it leaves at 2.91 s and pitches up to 29 degrees. At +20 degrees the tail comes up 99 mm and the keel stands at -2.7 degrees. So a negative tail angle holds the tail down.
    - At build 176's 4.76 degrees, with the trim's strips: no liftoff. The plane rolls at 4.19 m/s on all three points.
  - **The study's strips broke** [Claude's own, found at build 177]: the takeoff study after build 175 set the trim's strips at once. The glue at a spar's root breaks past 2.5 degrees of bend, so the strips broke loose at the start. Then every tail angle gave the same roll, and a strip that broke on one side turned the plane. The runs now move the strips at the flaps' rate (60 degrees a second), as the keeper does. The study's conclusion stands: at 4.76 degrees the plane stays on the floor, with the trim's strips too.
  - **A wheel touches the floor at its axle** [a finding]: the step's contacts hold a joint, so a wheel's axle rests on the floor, and the drawn wheel (12 mm) sinks into it by its radius. With the rims on the floor the keel would stand 1.4 degrees steeper. The stance counts the axles, as the contacts hold them.

- **The nosedive** [b178; Tony, 2026-12-16, 08:48: "For now do ground contact physics including a nosedive test on a flat floor". `tools/dive_test.js`, a unit test, and the accept test's nosedive line]:
  - The test: a plane flies nose first into a flat floor on the CPU step, with gravity, no air, no catch and no tree. Its keel lies along its path, at a dive's angle under the horizon, at a speed, its lowest joint 5 mm over the floor, for 3 s of game time. It prints the hit (its substeps, the deepest joint under the floor, the largest push along a stick), the breaks by part, the pieces, the energy and its largest rise in one call, and how the plane lies at the end.
  - The start plane (43.8 g), with build 178's mend of 5.7 (the sweep's secant step; build 179's fourth length reads the same, 5.7):
    - 5 m/s, 45 degrees: the gear meets the floor first. Nothing breaks, and the plane comes to rest on its gear. The largest push along a stick 31.5 N.
    - 5 m/s, straight down: 89 glued ends break (spars, tail, wing and fins most), and the plane falls over onto its fin and keel. Push 52.5 N.
    - 10 m/s, 45 degrees: the gear takes it, and the tail slams down: 37 glued ends, most in the tail. It rests on its gear. Push 90.7 N (a gear wire).
    - 10 m/s, straight down: 178 glued ends. It bounces about 0.2 m, falls back, tips over and lies on its keel and fin. Push 125.5 N (a keel stick). In the hit's first substeps the energy rises once by 57 mJ, 2.6% of the hit's motion: BDF2 at a contact's onset (5.7, the build 175 finding), which a hit keeps (Tony at build 117).
  - The whole plane (204.8 g at ring 31): 5 m/s straight down, 775 glued ends; 5 m/s at 45 degrees, 468 glued ends and 2 squares peeled, on its gear at the end; 10 m/s straight down, 1722 glued ends, 43 sticks severed, 62 squares peeled, 13 pieces (debris of 0.2 to 0.4 g), the deepest joint 5.7 mm under the floor, its energy's largest rise in a call 310 mJ (3.0%). Before the mend, a debris joint of this run sank 119 mm under the floor (5.7).
  - **What a nosedive does not do**:
    - **No stick snaps** (to build 185). A stick snapped only when a contact between its joints bent it, and a flat floor touches the joints alone. A stick also held any push: the 10 m/s nosedive pushed a keel stick to 125.5 N (the start plane) and 194.6 N (the whole plane). A matchstick's Euler load (the wood's 9 GPa, 2.1 mm square, 48 mm long) is 63 N with both ends free to turn, and 250 N with both held. So the nose did not crush (asked of Tony, 16; his A of 22:54, 60 N, is built at build 186, below).
    - **Nothing big comes off** (to build 185). Broken glued ends fold like hinges, and a stick leaves its joint only when it pulls out or snaps.
    - **The paper stays on**: at most 62 squares peel, in the whole plane's 10 m/s nosedive.
  - **At build 186 the nose crushes** [Tony's A of 2026-12-16, 22:54: a stick or a wire snaps past 60 N of push (5.2); `tools/dive_test.js`]. The start plane (43.8 g), 3 s of game time:
    - 5 m/s, 45 degrees: 4 glued ends (tail), no snap; the largest push along a stick 32.8 N. It rests on its gear.
    - 5 m/s, straight down: 145 glued ends, no snap (55.0 N, a fin stick). It lies on its fin, keel and wing.
    - 10 m/s, 45 degrees: 55 glued ends (29 in the tail), 4 sticks snap (3 keel, 1 gear wire), 2 sever, and a 0.2 g piece comes off. It rests on its gear and tail.
    - 10 m/s, straight down: 136 glued ends, 19 keel sticks snap, 15 squares peel, and 5 pieces come off: the nose (2.5 g: the prop and the hamster's wheel on 3 joints) and four of 0.7 g. The rest (38.5 g) comes to rest on its gear. The unit test's 0.4 s: 112 glued ends and 20 snaps (build 185: 207 glued ends, no snap).
    - The whole plane (204.8 g), 10 m/s straight down, 1 s: 1571 glued ends, 22 sticks snap (11 crew, 10 keel, 1 seat), 27 sever, 57 squares peel, 11 pieces (the plane 203.8 g, debris of 0.1 to 0.2 g); the largest push 59.9 N; the energy's largest rise in a call 8.8 mJ (build 185: 1924 glued ends, 58 severed, 20 pieces, a push of 156 N, a rise of 202 mJ).
    - **Debris slides on the floor** [a finding at build 186, for Tony's call (16)]: the nose's piece slides at 1.4 to 1.5 m/s for the whole 3 s, where its friction (0.5 of its weight, and its contacts hold its whole weight) would stop it in about 0.3 s. The sweeps cannot move a stiff piece as one, and only the main piece has the end's rigid correction (build 183). The coarse correction serves the whole plane with one length on its line. With levels made from the breaks (the game makes them 3 s after a read), the piece's own part of the correction lowers G (by 1.2 to 1.7 uJ, it slows the piece by its friction), but the crushed plane's part raises G at every length (by 131 mJ at the full length, 0.31 mJ at 1/16), so the line search refuses the whole correction. With the start plane's levels the piece's own part raises G too.
  - **At build 187 the debris comes to rest** [Tony's A of 2026-12-17, 13:36: each piece takes its own rigid correction (5.7)]. The start plane at 10 m/s straight down, 3 s: 123 glued ends, 20 keel sticks snap, 5 squares peel, and 6 pieces come off (the nose's 2.5 g and five of 0.7 g or less). After 1 s no joint of a piece of two joints or more moves at over 0.1 m/s, and at 3 s the fastest joint moves at 15 mm/s (build 186: 1.39 m/s, the nose's piece). The other three cases read as at build 186. The whole plane at 10 m/s straight down, 1 s: 1532 glued ends, 19 snaps, 21 severed, 50 squares, 8 pieces, its energy's largest rise in a call 12.7 mJ.
    - **A lone joint skates** [a finding at build 187, for Tony's call (16)]: a joint whose links all broke is a piece of one joint, and its own sweep is its whole solve. In the whole plane's nosedive such a joint (0.22 g, of the crew box) flies off at 11.6 m/s and still slides at 6.0 m/s after 1 s. On the floor its friction holds its whole weight and slows it at mu g (4.9 m/s^2), but every few slots it lifts off by under a micrometre, and in the air it has no friction: from 0.6 s to 1.0 s it slows at a half to a third of mu g.
    - **At build 188 it stays on the floor** [Tony's "A." of 2026-12-17, 14:30]: the coarse correction lifted it (5.7). Each piece now takes its own length on the coarse correction's line, so the plane's correction no longer carries a lone joint. The same joint slows from 8.80 m/s to 1.10 m/s in 1.6 s, at 4.82 m/s^2 (mu g: 4.91 m/s^2), and its highest point stays 0.065 um under the floor's plane. It still flies off at 11.6 m/s, as at build 187.
  - **The GPU check** (the accept test's nosedive line, in the short test too): the game's plane (the whole frame, 901 joints) straight down at 10 m/s, its lowest joint 1 mm over the floor, 8 GPU slots of the hit (an impact's substeps, 1.04 ms) against the CPU step's, by the throw's rules.

- **The splat** [b179; Tony, 2026-12-16, 23:00: "So set me up to splat my planes right during the accept test." The keeper's flight 4, `splatPose` and the flights' sixth in `test/accept.js`]: the accept test sets the plane nose first at 10 m/s straight down, its lowest built joint 1 mm over the ground, at home's place in M1's world (the tree's trunk stands 0.59 m ahead), and the game's own loop runs it until it stops, on the screen with the camera on the plane. A splat has no catch: its hit is the ground's. Twice: the whole matchstick plane after the throws and the glides, and its start plane at the test's end. Its line: the slots, the substeps, the breaks, the paper at the stop, and game time against real time.

- **The finding of build 179: the floor's reach** [Claude's own; a point for Tony]: a slot finds its contacts on the free path of each joint (its place now to its place after the slot's free move). In the whole plane's 10 m/s nosedive a heavy joint (2.4 g) bounces up at 2 m/s, so its free path leaves the floor and the slot of h finds no contact at all. In that slot the solve drives the joint down to -8 m/s, 37 mm into the floor, and the next slots throw it back with some 60 J, five times the hit's whole motion. Build 178 does the same from another start height (9 mm: 36 mm deep, 59 J), so the flaw is older than the sweep's change. The search must cover the solve's reach, not the free path alone. Not in build 179: Tony at 23:50, "Well these tests are meant to test the ground. Seems like they're working."

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 1914 to 1917, 4 passages, from "Landing is hard but possible. Hop-and-recharge is a strategy: land, ..." to "The big planes with several hulls exist for this. Enough ..."]

- **The ground's play** [b201; Tony, 2026-12-18, after build 200]:
  - [15:49] "Isn't A the current state?" Claude: not quite. The flight went on while the plane moved (a touch-and-go could work), but once it rested (slower than 0.4 m/s for 0.6 s) the flight ended, and a touch started a new cruise.
  - [15:56] "I need a way to restart. Or a way to roll back. The problem is many crashes leave you kinda stuck. After time stopped on the ground, put a restart button at the top left. A(with reset) CB." So the order: A with the restart (this build), then C (the road and the start), then B (band pickups).
  - [16:03] "Whole the plane is under 1m the hamster winds at 10/s. There is a good prototype on build 94 but it's height was a little too low. It needs like a shaking hamster wheel when it's active. But just enough to grab attention not like breaking the plane." (Claude's reading: "While the plane is under 1 m".)
  - **The rest is a part of the flight**: in a cruise in the valley the keeper's stop no longer ends it (`step` in `proc/keeper.js`: `rests`). The air, the engine, the spider and the super wind go on at rest. The other flights (the throws, the glides, the splat, the accept test's cruises 3000 m up with the catch) still end at their stop. `F.keeper.resting` says that a valley's cruise rests (slower than the stop speed for the stop time).
  - **The hamster's fast wind**: 10% of a full band a second while the plane's middle stands under 1 m over the ground under it (build 94's rule, `PHYS.hamster.groundH` raised from 0.25 to 1), on a prop that is off or at standby, to full, or past full to 200% at three quarters of that pace on a prop that is off. Higher, 2%. `F.keeper.low`, `winds` and `windsLow` hold the rule, for the keeper's engine and for the page. Until build 200 the keeper passed "not on the ground" in every step, so this wind never acted.
  - **The hamster's wheels** [Tony, 16:27: "Each prop will get a permanent wheel slightly larger than the fuselage rank it replaces (visual only), in grey hues. The hamster runs and climbs up the wing and runs across the wing and down to rest in the back of the cabin where there will be a like kitchen dining zone they rest at when resting for character portrait stuff while he's chillin. The kitchen is later. We need charging." 16:28: "Fast charge charges all props."]: each prop that the plane holds has a grey wheel, visual only, in the place of its hull's front rank: its axis along the prop's line, its middle on the circle through the rank's three corners (the hull's truss, `F.grow.HULL`: 27.5 mm from the top chord), and 15% larger than that circle (63 mm across, 6 mm wide: Claude's numbers). While the fast wind acts every wheel shakes a little (6 degrees, about 4 times a second each way), since it charges all props. The plane does not shake. The wheels are HTML discs that the page places on the screen as it places the gear's wheels (`discAt` in `proc/main.js`, one function for both, with the disc's axis as an argument). Today one band serves every prop, so the fast wind reaches them all. When the engine step gives each engine its own band, the fast charge still winds every band at once.
  - **The props' picture** [Tony, 16:36: "And I think you already figured out we need the counter rotating props visualizer, with support for up to double 8 per prop, added as pairs are collected. The higher prop count is an efficiency gain, we're already governing total thrust I think."]: each prop drawn as two rotors that turn against each other, from one blade each (today's 2-blade prop) up to 8 each (16 blades), a pair added as pairs are collected (pickups). More blades give the same governed pull for less of the band (the governor holds each prop at the speed that the lever sets, so the pull is capped). With the engine step and the pickups.
  - **Later** [Tony, 16:27]: the hamster's run (he climbs up the wing, runs across it, and climbs down to rest at the back of the cabin), and a kitchen and dining place there where the crew rest, for the characters' portraits. The kitchen is later.
  - **The restart button**: while a valley's cruise rests, a Restart button stands at the top left (`restartShow`). It sends Home's input (kind 4), so it does what Home does: the plane goes home whole, and a touch starts a new cruise. The Home button at the bottom does the same in any cruise. No rollback yet.
  - **A take-off from the rest** [the accept test's valley line, on the software GPU from 0.6 m]: the start plane came to rest 2.6 s after its start with no break. At rest with its prop off the band wound at 7.5% a second (10% on the ground, three quarters of it past full). At full lever it rolled 6.45 m, at up to 4.18 m/s, and left the ground 1.45 s after the throttle at 3.99 m/s.
  - The accept test's valley line waits for the rest by the keeper's own rule, then holds 1 s at rest, then 6 s at full lever, then sends the restart.
  - **The start on the road** [b202; Tony's call A on a flight's start, 4.7]: a flight of the game starts at rest on the road, with its band full and its throttle at standby, so the take-off from the rest is the way every flight begins. The hamster's fast wind acts there (the plane's middle stands under 1 m). On the software GPU the start plane held still for 1 s at standby (0 m/s, its middle 0.157 m over the road), then at full lever rolled 19.07 m and left the ground 3.88 s after the throttle at 4.09 m/s.

### 10. The critters

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's line 1935, "Tony writes the characters. This section holds only what he ..."]

#### 10.1 Captain Chris P. Hamster [b94 unless tagged]

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 1939 to 1954, 11 passages, from "He weighs 1.5 g." to "Big planes reach endless flight through his strength skill, not ..."]

#### 10.2 The spider [b94 unless tagged]

[b156] In the new code she is a worker on the page with a place on the frame, a pace, a load and a super heal (9.1, `proc/spider.js`). She builds and mends. [b157] Her power is the super build now: in its run she builds a part a step. In a ring she mends the damaged sticks before she builds new ones (9.1). [b158] After Home she builds back to the plane's last size at a part a step (9.1). [b163] Tony, 2026-12-15: "Make speed build a gear that spins when it's ready. And start it full." His word for the super build is now the speed build. Its button is a gear (`shell.html`, `spiderShow` in `proc/main.js`): it stands with the charge's percent beside it, spins when the charge is full, and spins fast while the run lasts. A new spider's charge is full (`make` in `proc/spider.js`), so a first cruise can start with a speed build. And: "That's why the spider has to equalize first though, later we will have limited pieces so losing a wing, we have to make the plane we can make right now, quickly." Her order after a loss is to equalize first. That is not built yet (16). Her catch of a loose part, her steering and her look are not built. [b169] **Her pops and her takes at the crew level** (9.1; Tony, 2026-12-16, 11:12; `credit`, `POP`, `toTake` and `takeOff` in `proc/spider.js`). The box's parts are credited: she does not carry them, she does not go for them, and her load stays as it is. She builds them in pops of 5 parts (`POP`, Claude's number from Tony's "5 repairs really fast"). Each part of a pop takes the speed build's fix time. She walks to a pop's first part, and the next 4 come with no walk ("It doesn't need a motion"). When every crew part stands, she takes the parts of level -1 off, one a step, by build 158's take. **The peel-down** [Tony, 11:12; not built yet]: the crew level is peeled down when the plane needs parts for a repair or to extend a wing. The box's covering is the lowest of the parts: she takes it off first to repair a wing, before the other wing is shortened. It comes with the parts' count, since parts are free today. [b171] **Her credit keeps the ring order** (`pick` in `proc/spider.js`; Claude's mend, from build 171's growth flight). A credited part needs no load. In a flight from ring 6 with build 169's rule her load ran out at ring 9, and the lowest ring with a part that she could build was then the crew level's: she popped the whole box at ring 9, and then took the web off the half-grown plane. Now the crew level waits while a ring under it has a part to build, with her load or without it. The same flight with the mend: 103 parts to ring 8, no crew part, no take. [b174] **Her takes at each level** (9.6; Tony, 2026-12-16, 16:10; `can`, `crewOf`, `apply`, `pick` and `toTake` in `proc/spider.js`). The frame has two levels now: 1, the crew, and 2, the second engine's wheels. A level is on once she brings a joint that comes with it. Level 2's parts (the first hull's middle wheel and its 4 wires) are parts of ring 7: she builds them with her load, in ring order, with no credit. When every part of a level that is on stands, she takes the parts that leave at it off, one a step, by build 158's take: at level 2 the side wheels' 6 wires. Their wheels then hold nothing and leave with the pieces' search. A part that left at a level that is on is not built again.

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 1960 to 1990, 9 passages, from "She weighs a quarter gram. She works where her job ..." to "Skills: strength, for big moves, and wits, for small corrections ..."]

#### 10.3 The crow [b94: its visits]

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 1994 to 1997, 4 passages, from "A trader. It lands on the plane, or beside it ..." to "It is smaller than the attackers, and its kind may ..."]

#### 10.4 The crew [Tony]

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 2001 to 2003, 3 passages, from "Hidden until the twist (section 12)." to "The crew appear when a post has room. They pack ..."]

### 11. The birds

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's line 2007, "The SKY RATS doc is the design reference. Every bird ..."]

#### 11.1 The roster [b94 unless tagged]

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 2011 to 2026, 8 passages, from "| Bird | Tier | Role in SKY RATS | ..." to "Later: tail and flight feathers with their own health and ..."]

#### 11.2 Waves [b94 unless tagged]

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 2030 to 2037, 6 passages, from "Birds come in waves from ahead, up the valley. An ..." to "At lower levels, a wave waits for repairs. [new: b57]"]

#### 11.3 When birds come, and cover [b94 unless tagged]

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 2041 to 2045, 5 passages, from "A wave comes after a minute above the treetops. Below ..." to "Event locations will lower the threat. [Tony]"]

#### 11.4 Tells and fairness [b94]

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 2049 to 2052, 4 passages, from "A red ring marks the part a bird targets, and ..." to "The tells come early enough for a phone player, and ..."]

#### 11.5 Strikes on the live structure [new]

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 2056 to 2060, 2 passages, from "A strike is a force on the joints the bird ..." to "Each called outcome is a test on every stage:"]

#### 11.6 The grapple [new: after Tony plays the waves]

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 2064 to 2066, 3 passages, from "A hook on a fleeing bird gives the plane a ..." to "The grapple can also reach a cut half, so the ..."]

#### 11.7 Scare and kill [b94]

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 2070 to 2072, 3 passages, from "A scared bird flees with hard wing beats." to "These serve the turrets later."]

### 12. The crew phase: the hidden twist [Tony]

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 2076 to 2092, 10 passages, from "Tony writes this phase's spec. Here is only what he ..." to "What the flight game owes this phase:"]

### 13. Sound

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 2096 to 2099, 4 passages, from "Tony makes the music: a calm main track, and a ..." to "Slow-motion sound deepens and crunches as time slows. [later]"]

### 14. Smooth frames and speed

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's line 2103, "Tony's perf spec (v1.0) stays in force, except where this ..."]

#### 14.1 Three layers on one thread [new: Tony, 2026-12-08, replacing the two threads of 2026-12-02]

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 2107 to 2126, 10 passages, from "The particle engine (WebGPU compute) holds the physics state and ..." to "Node runs the unit tests of the CPU modules. The ..."]

#### 14.2 Frame pacing [new: Tony, 2026-12-02]

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 2130 to 2139, 10 passages, from "The main thread draws on every N-th refresh of the ..." to "The ladder's slower rate slows only the draw [b127, Tony's ..."]

- **The GPU's work in flight** [b181, `proc/pacer.js`'s room]. A slot goes to the GPU only while the work that waits there, at each kind's learned cost, ends within a drawn frame, and one slot always goes when nothing waits. The costs (a free slot, a slot with contacts, a draw) come from the answers' times: a frame's GPU time is its answer's time less the time when the GPU could start it (the answer before, or its own submit). So the rule needs no GPU timestamps. A slot counts as one with contacts when the newest summary's slot had them, or when the plane's reach may meet the scene's wood or ground within the game time that the queue and the new slots hold. Up to build 180 a refresh queued up to 4 slots behind 4 frames, so a hit's frames ran 150 to 166 ms on the phone.

- **The slots a refresh from the GPU's own time** [b182, `proc/pacer.js`'s `credit`, `spent`, `answered` and `lateFrame`]. It replaces the work in flight. Each refresh adds `allow` slots to a credit (at most twice allow, so idle refreshes save no burst), and sends its due slots while the credit lasts. When a contact may come in the slots that go now, a refresh sends one at most. Each answer gives the ms of its slots' pass and of its draw from the GPU's timestamps, and allow aims at the slots whose ms, with a draw every N refreshes, fill 85% of a refresh's period [Claude's number]. It falls halfway to that aim at once, and rises a tenth of the way each answer. A device with no timestamps steers by its late frames: a late frame cuts allow to 0.7 of itself, an on-time frame adds 0.05.
  - **Why**: on the phone, build 181 priced each slot from its answer's time, and the answers come a frame late. It sent at most one slot a frame, and game time fell to 30% of its aim in a glide (29.1 slots a second, Tony's build 181 report).
  - **What to expect**: in free flight a slot costs about 11 ms on the phone, so about one slot a refresh fits, 60 slots a second: 50% of real time against the top pip's 60%. The GPU sets that limit. In a hit (about 28 ms a slot) allow falls near 0.5, one slot every other refresh: even frames, and game time slows.

- **The contact guess at home** [a finding at build 193; Tony's answer after build 193's run: the pace line flies the cruise]. `touchSoon` (proc/main.js) guesses that a contact may come when the plane's reach (summary word 27: its farthest joint from its balance point) meets the scene's ground or wood within the game time that the queue and the new slots hold. At home the matchstick plane's reach is 0.90 m, and its balance point stands 0.49 m over the ground and in front of the tree's fork, so the guess holds every refresh to one slot, though the keeper holds the plane still and no joint is near. The accept test's pace flight waited at home, so from build 182 to build 193 it ran 1.00 slot a refresh whatever the GPU cost: 60 a second at 60 Hz, 62.4% of the top pip's 96 (Tony's top pip at 80%). Build 193 cut a frame's GPU time from 12.25 to 11.30 ms, and the line did not move. From build 194 the pace line flies a cruise, the game's own flight with the air, where no ground is in reach. The guess's mend (each joint's own gap, from the GPU) comes with the ground under the cruise, where the plane flies near the ground.

- **Fixed rates** [b181, Tony, 2026-12-17, 02:07: "Also add fixed 30 and 60fps options"]. The options (3.5) can fix the rate at 30 or 60 fps: N is the screen's rate over it, and the ladder does not move it. Auto is the ladder above.

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's line 2146, "The logic's lag after build 127 [a finding]. With the ..."]

#### 14.3 Budgets on the Galaxy S20 Ultra [new]

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 2150 to 2154, 5 passages, from "The processing layer: the input, the logic, the overlay and ..." to "Debris, particles, draw calls (25 at most) and the rules ..."]

#### 14.4 Rules kept from the perf spec

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 2158 to 2193, 27 passages, from "Data in typed arrays, as a struct of arrays. No ..." to "The view's history is not the flight's state [b150, b153]. ..."]

- **What the phone decides at build 156** (rule 14.4: no change to a step kernel, or to the data that it reads, counts as right until the phone's accept test passes):
  - `pre`, `pieH` and `airH` read home's image (`hom`); with the whole plane's image (all zeros) they do what they did. The accept test's own flights use the whole plane, so their numbers stand against build 155's.
  - `papS`: a square with the mark 255 has no paper. `grwS`: it mends a damaged stick of the plane, and writes 255 for a square at a joint that comes. `prolong0` reads the gone table. `airJ` reads the turns and the props' table: its 8 buffers are all that a kernel may bind.
  - The new clause "the growth" runs an engine with the start plane's image against the CPU step: the image after a set, word for word, and 5 slots of places.
  - In play: the start plane's cruise, the spider's parts in the log, the lattice and the levels that follow them, and the pace with a part each few steps.

- **Build 156 on the phone** [Tony's two runs, 2026-12-15, on the S20 Ultra in Chrome 158: a `content:` page with a canvas of 1080 by 2191]: only the pace failed, at 88.2% and 88.5% of game time (build 155: 99.0% and 98.1%), with 128 and 127 late frames of 396 and 405, and 20 and 15 waits for the GPU. The step is no slower: 13.52 and 13.18 ms in one pass, and the usual time a step 13.89 and 14.02 ms (build 151: 14.16 and 14.09 ms). The glides ran at 77% to 81% of their target. The likely cause is the browser, not the build: the runs of builds 144 to 155 came from the Claude app (Chrome 159's web view, an `about:` page, a canvas of 1080 by 1972: 96% to 99%), and the last runs from Chrome 158 were build 143's, at 91.1% and 90.9% with a usual step of 14.42 ms. A run of one build in both would show it. Every other clause was right in both runs:
  - the growth: the image after the set word for word, the set within 1.543 um, the flights 0.378 and 0.404 um, the stick with its joint 6.473 um with 1 joint past 5 um, the flight with the new joint 0.748 um, stick 146 with joint 78, the coarse lengths 1/1 in every slot
  - the levels' flight: the levels acted at step 428, 360 steps after their read, a job of 934 and 956 ms, and the replay gave the same state
  - the leaves' flight: 3 of 3 squares left (build 155's wrong clause)
  - the part's flight: 1 new levels job, the spider's 7 parts at steps 516 to 654, 13 steps apart or more, 5 gone joints back, the replay the same, and Home whole
  - the throws: 68, 807 and 908 broken ends, and the glide at 3.411 m/s, 1 in 4.64

- **A fault of build 156 that its phone runs could not show** [found at build 157, by the code]: the accept test's end did not clear the input log. So the game after a test started with the log of the test's last flight, which holds a touch, a cut, the leaves, the spider's parts and a Home. Build 157's plant clears the log.

- **What the phone decides at build 157** (rule 14.4). No step kernel changed. Two things are new to the phone's GPU:
  - The engines on a device share the pipelines (`gpu.kit`): the page's engine, the accept test's own engine and the engines of its checks. Before, each engine compiled its own. Every check of the accept test runs on such an engine, so the test decides it.
  - The game's plane is the one prop, which no build ran on the phone's GPU. The accept test's new line "the game's plane" runs the growth's check on it at the test's end: the start plane's set, two slots of flight, a stick with its joint, a slot with the new joint and a paper square, against the CPU step. On the software GPU: the image word for word, the set within 0.089 um, the flights 0.171 and 0.450 um, the stick with its joint 4.338 um, the slot after it 1.462 um, no joint past 5 um.
  - The accept test's pace flight starts at the pacer's slow rate (N at its most). Up to build 156 the page flew the big daddy before each run, and the pacer had found that rate by itself (N 2 at the start in each report). The one prop may draw at a faster rate, and the big daddy's first frames would then come late. The way back to a faster rate stays the pacer's own.
  - In play: the pace on the one prop (429 joints where the big daddy has 1098), the super build's part a step, and the plane before and after the accept test.

- **Build 157 on the phone** [Tony's two runs, 2026-12-15, in the Claude app: Chrome 159's web view, an `about:` page, a canvas of 1080 by 1972]: only the pace failed, at 96.0% and 98.4% of game time (92 and 60 late frames of 419 and 424, 13 and 27 waits for the GPU, the usual time a step 14.09 and 14.16 ms, a step 12.94 and 12.70 ms in one pass, the pacer at N 2 at the start and at the end). So the Claude app's page runs the big daddy at 96% to 98% as before, and build 156's 88% was Chrome's page. Every other clause was right in both runs, on pipelines that the engines share. The big daddy's lines hold build 156's numbers. The new line on the game's plane: the start plane's image word for word, the set within 0.228 um, the flights 0.349 and 0.494 um, the stick with its joint 4.311 um, the slot after it 0.967 um, and no joint past 5 um. The three flights were right (the levels at step 428, 3 of 3 squares left, the spider's 7 parts 13 steps apart or more), and a run took 192 and 194 s.

- **Build 158 on the phone** [Tony's run, 2026-12-15, in Chrome 158: a `content:` page, a canvas of 1080 by 2191]: only the pace failed, at 89.0% of game time (117 late frames of 408, 24 waits for the GPU, the usual time a step 13.96 ms, a step 12.60 ms in one pass, and 9 dispatches for the pieces in 0.04 ms). Chrome's page gave 88% to 91% before, and the Claude app's page 96% to 99%. Every other clause was right, so the take's kernels and `pieG` count as right on the phone's GPU. The growth's line on the big daddy: each slot within 1.6 um, with a stick under paper at 0.562 um, a square that comes off at 0.430 um and a stick that comes off at 0.416 um; stick 146 comes off, and joint 78 goes 1 slot later. On the one prop: within 1.5 um, and joint 20 goes 3 slots later. The join's slot reads 0.585 um and 0.255 um, where builds 156 and 157 read 6.5 um and 4.3 um: the test's CPU step takes the part before the air now. The three flights were right (the levels at step 428, 3 of 3 squares left, the spider's 7 parts and Home whole).

- **Build 159 on the phone** [Tony's run, 2026-12-15, in Chrome 158: a `content:` page, a canvas of 1080 by 2191]: only the pace failed, at 86.8% of game time (129 late frames of 410, 20 waits for the GPU, the usual time a step 14.09 ms, a step 14.23 ms in one pass and 12.19 ms with a pass for each dispatch). Chrome's page gave 88% to 91% before. Every other clause was right. The big daddy's growth line holds build 158's numbers (each slot within 1.6 um). The new plane's line, the one hull: its start plane, 176 of 208 joints, set at 4.66 m/s with 99.0 mN on its prop; the set within 0.127 um, a stick with its joint 0.178 um, a square that comes off 0.552 um, a stick that comes off 0.619 um, each slot within 0.9 um and no joint past 5 um; stick 13 comes off, and joint 1 goes 3 slots later. The device was back 4306 ms after a loss. The throws broke 68, 807 and 908 glued ends, and the glide flew at 3.411 m/s. The three flights were right (the levels at step 428, 3 of 3 squares left, the spider's 7 parts and Home whole), and the storage was right.

- **What the phone decides at build 160**: no kernel changed. The game's plane is another frame again (the one hull with its swept wing: 205 joints, and squares that lean back), so the accept test's line on the game's plane runs on it, and the play does.

- **Build 160 on the phone** [Tony's run, 2026-12-15, in the Claude app: Chrome 159's web view, an `about:` page, a canvas of 1080 by 1972; 207 s]: only the pace failed, at 98.8% of game time (36 late frames of 431, 34 waits for the GPU, the usual time a step 14.02 ms, a step 13.93 ms in one pass and 14.42 ms with a pass for each dispatch). The Claude app's page gave 96% to 99% before. Every other clause was right. The big daddy's growth line holds build 158's numbers. The line on the game's plane, the one hull with its swept wing: its start plane, 173 of 205 joints, set at 4.57 m/s with 100.5 mN on its prop; the set within 0.069 um, a stick with its joint 0.291 um, a square that comes off 0.313 um, a stick that comes off 0.540 um, each slot within 0.9 um and no joint past 5 um; stick 13 comes off, and joint 1 goes 3 slots later. So the swept frame counts as right on the phone's GPU. The device was back 4439 ms after a loss. The throws broke 68, 807 and 908 glued ends, and the glide flew at 3.411 m/s. The three flights were right (the levels at step 428, 3 of 3 squares left, the spider's 7 parts and Home whole), and the storage was right.

- **What the phone decides at build 161**: no kernel changed, and no data that a kernel reads: the trim reaches the step through the flaps' words, as a finger's pull does. The accept test's flights fly without the trim, so its lines must read as build 160's. One line is new: the trim's solve on the phone's CPU, with its time. In play: a cruise, and a cut of a wing's end (a double tap on the plane).

- **Build 161 on the phone** [Tony's run, 2026-12-15, in the Claude app: Chrome 159's web view, an `about:` page, a canvas of 1080 by 1972; 193 s]: only the pace failed, at 96.7% of game time (77 late frames of 423, 15 waits for the GPU, the usual time a step 14.09 ms, a step 13.14 ms in one pass and 12.78 ms with a pass for each dispatch). Every other clause was right, and each line read as build 160's, number for number: the big daddy's growth line, and the game's plane's (each slot within 0.9 um). The new line, the auto trim on the phone's CPU: the same angles as here (wing 4.84 and -4.84, tail 0.54, fins -2.09 degrees with the left wing's outer bay off), 29 calls of the lattice's air in 9.2 ms, so 0.32 ms a call (0.17 ms here). The device was back 4364 ms after a loss, and the throws broke 68, 807 and 908 glued ends.

- **What the phone decides at build 162**: no kernel changed. The game's plane is another frame (the one hull with 4 sticks more: 401), so the accept test's line on the game's plane runs on it, and its numbers are new. The accept test's flights fly without the trim and without the lean, so the big daddy's lines must read as before. In play: the cruise with free strips, a pull on the wing and its release, and a cut of a wing's end.

- **Build 162 on the phone** [Tony's run, 2026-12-15, in the Claude app; 193 s]: only the pace failed, at 98.3% of game time (81 late frames of 423, 16 waits for the GPU, a step 13.29 ms in one pass and 13.11 ms with a pass for each dispatch). Every other clause was right. The big daddy's growth line read as before (1.543, 0.378, 0.404, 0.585, 0.661, 0.562, 0.430, 0.416, 0.564, 1.603 and 1.070 um). The game's plane with its four ties: the start plane, 173 of 205 joints and 38.2 of 43.8 g, set at 4.59 m/s with 101.4 mN; each slot within 1.5 um (0.070, 0.092, 0.481, 0.238, 0.620, 0.818, 0.626, 0.320, 0.476, 1.434 and 0.710 um), no joint past 5 um; stick 13 comes off, and joint 1 goes 3 slots later. The trim's line: wing 4.85 and -4.85, tail 0.54, fins -2.11 degrees, 29 calls in 9.1 ms (0.31 ms a call). The device came back in 4435 ms. So the tied frame counts as right on the phone's GPU.

- **What the phone decides at build 163**: no kernel changed, and no data that a step kernel reads. A cruise's set has other numbers, since it starts at the trim's own flight. So the two growth lines of the accept test read with other numbers on both planes, and they must pass as before (here: the big daddy's start plane set at 5.76 m/s, each slot within 1.35 um; the game's plane set at 3.81 m/s, each slot within 0.61 um). The trim's line is longer: the attack and the path of each solve, and the start plane's trim, which must read keel at 8.16 degrees, tail -4.30 degrees, 3.81 m/s on a path of -0.84 degrees, with its 109 calls' time. The other lines must read as build 162's. In play: a cruise that starts near 3.8 m/s and about level, the growth, and the gear.

- **Build 163 on the phone** [Tony's run, 2026-12-16T01:25Z, in the Claude app; 201 s]: only the pace failed, at 99.1% of game time (39 late frames of 441, 25 waits for the GPU, a step 12.98 ms in one pass and 13.37 ms with a pass for each dispatch). Every other clause was right. The big daddy's start plane was set at 5.76 m/s, and each slot of its growth line was within 1.43 um (1.006, 0.444, 0.635, 0.520, 0.458, 0.884, 0.395, 0.547, 0.779, 1.426 and 1.109 um). The game's plane was set at 3.81 m/s, each slot within 0.90 um (0.183, 0.126, 0.182, 0.133, 0.442, 0.895, 0.394, 0.482, 0.560, 0.889 and 0.436 um). The trim's line read as the lab's: the start plane with its keel at 8.16 degrees, tail -4.30 degrees, 3.81 m/s on a path of -0.84 degrees, 109 calls in 32.5 ms; the plane with its outer bay off, 103 calls in 19.7 ms (0.19 ms a call). The device came back in 4502 ms.

- **What the phone decides at build 164**: no kernel changed, and no data that a step kernel reads: the engine's pull goes to the step as the steady pull did. The accept test's flights have no growth and so no engine, and its growth lines take the level pull as before, so each line must read as build 163's. A saved flight of build 163 does not fit (version 27). In play: the throttle (a slow drag, a flick, a tap for off and on), the band's charge, and a flight by pulse and glide.

- **Build 164 on the phone**: no run came. Tony answered build 164's two questions without one.

- **What the phone decides at build 165**: no kernel changed, and no data's layout. The game's plane is another frame: the gear's 9 wires with its 2 wheels and its pin, and a nose one bay shorter. It has 205 joints as before (the nose bay's three went, and the gear's three came) and 404 sticks (401). Its wires are long thin links: up to 156 mm, where a stick has 48 mm. So the accept test's line on the game's plane runs on a new frame, and its numbers are new. Here: the start plane, 173 of 205 joints and 40.5 of 46.0 g, set at its trim (3.88 m/s) with 103.9 mN, each slot within 1.07 um. The trim's line reads: the start plane with its keel at 8.21 degrees, tail -3.98 degrees, 3.88 m/s on a path of -1.61 degrees (131 calls), and the plane with its outer bay off with its keel at 6.80 degrees, 3.41 m/s, level (117 calls). The big daddy's lines must read as build 163's. A saved flight of build 164 does not fit (a different structure), so a new flight starts. In play: the gear under the hull with its two wheels, a cruise that sinks about 0.1 m/s at its start until the wing grows or the lever goes up, and the prop off (the plane glides on about as at standby).

- **Build 165 on the phone** [Tony's run, 2026-12-16T02:58Z, in the Claude app; 205 s]: only the pace failed, at 99.2% of game time (43 late frames of 439, 31 waits for the GPU, a step 13.75 ms in one pass and 13.73 ms with a pass for each dispatch). Every other clause was right. The big daddy's start plane was set at 5.76 m/s, and each slot of its growth line was within 1.18 um (1.006, 0.413, 0.489, 1.144, 1.003, 0.601, 0.894, 0.643, 0.707, 0.954 and 1.176 um). The game's plane with its gear: the start plane, 173 of 205 joints and 40.5 of 46.0 g, set at 3.88 m/s with 103.9 mN, each slot within 1.11 um (0.056, 0.296, 0.333, 0.375, 0.968, 1.111, 0.710, 0.378, 0.881, 1.040 and 0.807 um), no joint past 5 um. The trim's line read as the lab's: the start plane with its keel at 8.21 degrees, tail -3.98 degrees, 3.88 m/s on a path of -1.61 degrees, 131 calls in 33.7 ms; the plane with its outer bay off with its keel at 6.80 degrees, level, 117 calls in 27.1 ms (0.23 ms a call). The device came back in 4453 ms. So the frame with its wires counts as right on the phone's GPU.

- **What the phone decides at build 187**: each piece of two joints or more takes its own rigid correction (5.7): `rsum`, `rsolve` and `pickP` run a workgroup for each joint, `lineP` writes each term's objective, and a new buffer (`pcf`) holds the pieces' numbers. So the splats' and the throws' debris should come to rest on the floor, the splats' lines read new numbers, and the ground's profile shows the rigid correction's new cost. The accept test has a new line, the debris (the nosedive with its nose cut off). On the software GPU the short test passed in 412 s: the tree hit within 0.98 um, the wheels within 1.88 um, the nosedive within 1.33 um, the debris within 0.01 um (8 of the nose's corrections each took a length).

- **The pace's rule** [b197; Tony, 2026-12-18, 07:45: "The game feels smooth. Switch our fail to a warn on the gpu time and let's move on."]: late frames and GPU waits still fail the pace line (at most 1% of the frames, or 2), and game time under 98% of the target is a warning. The report lists the warnings under its errors.

- **The view check's band** [b197; the part's leave in the game]: a joint lies near the view's side where the draw's f32 sums may round either way: within each clip number's rounding (the blend's ulp of the place, and the four terms of the matrix's row: 3 ulps of their magnitudes). Up to build 196 the band was 1e-4 of w. 3000 m up an f32 place holds only about 0.2 mm, and build 196's run put 3 joints past the old band.

- **What the phone decides at build 197**: the part's leave check with its new band, the pace as a warning, the profile's warm-up (24 steps after the study's build), and the new camera on the throws and the splats (the pivot, the look down, the 14 s fly-by, the slow motion's real hold). On the software GPU the short test passed in 269 s: the step is build 196's.

- **Build 197 on the phone** [Tony's run, 2026-12-18T15:02Z, in the Claude app; 195 s]: PASS, with no error and no warning. The cruise ran at 99.1% of game time with 0 late frames of 681, the GPU 13.62 ms a frame, and the profile on the ground 21.37 ms a slot with 16 contacts.

- **Tony's calls after build 197** [2026-12-18]: the world redesign (4.2, 4.7), "A, ish" on the floor's height, 1A with a world scale, and 2A: the next build puts the ground as a mesh in the step, with a slow roll on a bumpy mesh. Then A on a flight's start, and the bird camera's window now (9.5).

- **What the phone decides at build 198**: the step's ground is a mesh in the world's uniform (17,312 bytes from 368), every contact of a wheel stands a radius out, and the gear hangs its axles at the rims. So `touchJ` and `ploose` read the mesh, and the game's plane stands 12 mm higher on its rims at the same stance. The accept test adds two checks: the bumps (8 GPU slots down a bumpy fall against the CPU step) and the live roll (3 s at real time on the screen). The bird camera's window draws in every frame of a cruise, so the pace line now holds a second pass: the accept test gives its own time and the GPU's time without it. On the software GPU the short test took 889 s. Every line was right but the wheels' check, on two clauses that build 198 mended: its count of the wheels that touch now takes the rims, and the rigid move's band now takes the slot's own coarse corrections' gaps (a rigid move of 0.689 um stood 0.010 um from the CPU step's, where the corrections stood 0.09 and 0.10 um apart). The wheels' check alone then ran right. The bumps: 8 slots within 0.47 um, the rims sunk 0.031 mm at the most, 6 of 12 wheels and pins on the mesh. The live roll: 2.03 m down the fall in 360 slots, the rims sunk 0.068 mm at the most, at 1% of real time there.

- **Build 198 on the phone** [Tony's run, 2026-12-18T19:22:48Z, in the Claude app; 220 s]: FAIL on the rest line alone: at home with no gravity the middle drifted at 2.275 um/s, past 2 um/s. The bumps (8 slots within 0.49 um, the rims sunk 0.031 mm), the live roll (2.02 m down the bumps at 40% of real time, the rims sunk 0.452 mm at the most) and the wheels (12 of 12 on the floor) were right. The pace: 98.8% of game time, 2 late frames of 681, the GPU 13.86 ms a frame, the bird camera's window's pass 0.20 ms of it.

- **The rest line's drift** [a finding with build 198's run]: on the software GPU the same check gives 1.72 um/s for build 197 and 1.20 for build 198, nothing touches the plane at home, and a trace of 240 steps shows the middle's velocity wander as a random walk of about 0.1 um/s a step: the GPU's f32 solve keeps no exact momentum. Tony's call A (2026-12-18, after the run): the middle's drift and speed warn, as the pace does; a joint's move past 5 um and a break still fail.

- **What the phone decides at build 199**: the valley. The pace's cruise flies down the valley, with its terrain and its moving ground mesh, and its replay must still match bit for bit. The new valley line crashes the game's start plane on the valley's ground. The rest line warns where it failed. Here, on the software GPU: the valley line from 0.6 m stopped 310 slots after its start (its first contact at slot 83, the mesh moved 3 times, no joint under the ground), and a short replay down the valley (a snapshot at step 20, the mesh's move at step 96, the replay to step 110) matched bit for bit.

- **Build 199 on the phone** [Tony's run, 2026-12-18T20:53:15Z, in the Claude app; 228 s]: FAIL on one line, the plane as it stands after throw 2: the CPU's read held generation 33 (after step 516) and the GPU's pieces 36, with no joint that differed, when the check's 5 s ran out. The valley line was right: from 3 m the start plane touched the valley's ground at slot 240 and stopped at slot 573 (9.6 s of game time, 6.9 s of real time), the mesh moved 3 times, and nothing broke. The pace's cruise down the valley replayed bit for bit (the mesh moved 8 times). Two warnings: the pace (93.8% of the target, the GPU 13.97 ms a frame, the bird camera's window 0.39 of it) and the rest line (Tony's call A).

- **The stands check's wait** [b200; a mend of the check after build 199's run]: the parts that leave the held plane still break as they fall, and each break's search makes a new generation, so a wait of 5 s of real time can end before the page loop's read of the newest one. The check now counts the loop's steps: the CPU has had its read once the GPU's generation stands for the reads' lag, their gap (24 steps) and 24 steps more, and 30 s of real time is the most. It reads the pieces' buffer alone (the whole state every 50 ms loaded the GPU while it waited), and its line says how many steps the loop ran while it waited. On the software GPU, throw 2 alone (`tools/page_flight.js PAGE throws`) passed with no wait.

- **A mesh move before a read's ask** [b200; Claude's own find while the check was mended]: in build 199's submit loop the watch could ask for a read after a step, and a mesh move's break before that step then left the ask with no read, so the CPU would miss that generation until the next. The move now comes before the watch. It mattered only in the valley, where the mesh moves.

- **What the phone decides at build 200**: the stands line after each throw and glide, with its new wait (its line says how many steps the loop ran while it waited), and the super wind's new line: the game's start plane in a cruise down the valley, a press 2 s after the start, the band from about 82% to 200% at about 11% a second net, a second press 1 s later that does nothing, and the wait at the end, 15 s of game time in all. No kernel changed.

- **What the phone decides at build 201**: no kernel changed. The valley line now holds the whole ground's play: from 3 m the start plane glides down with its engine off, comes to rest with its flight going on, the hamster winds its band on the ground for 1 s (7.5% a second past full), then 6 s at full lever (the roll and the take-off), then the restart takes it home. The super wind's line and the stands line as at build 200.

- **Build 201 on the phone** [Tony's run, 2026-12-18T23:05:51Z, in the Claude app; 508 s, the page hidden for 241.6 s of it]: FAIL on the valley line alone, and the fault was the check's own: it read the ground mesh's mode after the restart had moved the mesh home. The ground's play itself was right: the rest 4.4 s after the start, the wind at 7.5% a second, a roll of 20.53 m, off the ground 1.32 s after the throttle at 4.10 m/s, and 2.99 m up at the end. The super wind went from 81.7% to 200% in 11.72 s. The stands checks were right. The pace ran at 30 frames a second (N 2) and 99.6% of game time. The one warning: the rest line (Tony's call A).

- **What the phone decides at build 202**: no kernel changed, but the step's world now holds 8 capsules at the start (the fork's 5 and the start's tree's 3), which the touch reads in every slot. The valley line reads the mesh's mode before the restart (its mend). The new start line: the game's start plane at rest on the road under the tree, 1 s at standby, then 6 s at full lever: the roll down the road and the take-off. On the software GPU it rolled 19.07 m, at up to 4.23 m/s, and left the ground 3.88 s after the throttle at 4.09 m/s, with no break.

- **Build 196 on the phone** [Tony's run, 2026-12-18T13:38:22Z, in the Claude app; 203 s]: FAIL on two lines. The pace: the cruise at 97.8% of the target (94.2 slots a second, 1.57 a frame, 1 late frame of 688, the GPU 13.62 ms a frame, its usual time a step 8.49 ms from 11.21, 82% of real time at the top pip's 96), the target 96 at the top pip's 80%. And the part's leave in the game: the draw's kernels by hand showed 814 of 901 joints in the view, and 4 differed from the CPU's rule, 1 of them in the old band (see the band above). Every other line passed, with the GPU nearer the CPU step: at the start 0.141 um after 3 steps, the glide 0.170 um, the wheels 0.13 um, the nosedive 1.04 um, the growth's slots up to 0.158 um. The profile read about 1.3 times slow, after the study's build at its start (a step 12.31 ms in one pass, 8.85 ms with a pass for each dispatch): in ms a run, the touch 0.20 (3), the start 0.93, a sweep 0.46 (3), the gradient 0.15 (2), the turns 0.40 (2), the restriction 0.25 (2), the cycle 1.61 (2), the prolongation 0.09 (2), the line 0.39 (2), the rigid correction 0.04, the end 0.42, the summary 0.05. The sweep's colors 0.090/23, 0.090/22, 0.074/22, 0.074/21, 0.066/13, 0.057/7, 0.049/3, and its study (23 workgroups: the links 0.025, to the steps 0.049, whole 0.082). The cycle's parts: level 1 0.352, level 2 0.459, level 3 0.319, level 4 0.172, level 5 0.098, level 6 0.082. The air's chain 0.65. A slot on the ground with 16 contacts: 23.67 ms (a sweep 1.17, the cycle 7.16).

- **What the phone decides at build 196**: the sweep's tries on the energy change from the step (a sweep's run and its colors, and the pace in the cruise), the blocks in 9 vec4s (the cycle's levels, the restriction and the prolongation), and the profile's study, the cycle's parts and the air's parts timed with the GPU's clock up (the study's pipelines built before any timing). The physics lines read new last digits, nearer the CPU step. On the software GPU the short test passed in 297 s with the energy change alone, and in 293 s with the blocks too, every number the same. The pace line's cruise to step 100 replayed bit for bit from a snapshot at step 40.

- **Build 195 on the phone** [Tony's run, 2026-12-18T12:12:26Z, in the Claude app; 223 s]: FAIL, on the pace alone: the cruise at 79.1% of the target (76.2 slots a second, 1.27 a frame, 1 late frame of 852, the GPU 14.03 ms a frame, its usual time a step 11.21 ms), the target 96 at the top pip's 80%. Every other line passed, the air's lines with new last digits (the glide's farthest joint 0.868 um). The profile: a step 9.47 ms in one pass (9.52 at build 194) and 9.27 ms with a pass for each dispatch, in ms a run: the touch 0.15 (3), the start 0.73, a sweep 1.15 (3), the gradient 0.12 (2), the turns 0.34 (2), the restriction 0.17 (2), the cycle 1.25 (2), the prolongation 0.07 (2), the line 0.29 (2), the rigid correction 0.03, the end 0.32, the summary 0.03. The sweep's colors: 0.229/23, 0.238/22, 0.229/22, 0.197/21, 0.139/13, 0.082/7, 0.074/3, and a dispatch that returns at once 0.008. The rest came after the driver built the study's two pipelines, while the GPU's clock was down, and read about 1.8 times slow (the whole first color 0.442 against 0.229 in the colors' line, and the cycle's parts add to 2.25 against its 1.25): the sweep's study (23 workgroups: the links 0.041, to the steps 0.188, whole 0.442, and 3 workgroups: 0.025, 0.057, 0.131), the cycle's parts (level 1 0.573, level 2 0.655, level 3 0.451, level 4 0.246, level 5 0.164, level 6 0.131, the top 0.008, `wgram` 0.016, `wsolve` 0.008, `wcomb` 0.000), and the air's chain 0.87 (`airG` 0.12 and `airK` 0.16, from 0.24 and 0.30). Their shares hold: the length passes some 57% of a sweep and the links 9%, and levels 1 to 3 about three quarters of the cycle. A slot on the ground with contacts: 25.28 ms (a sweep 2.32, the cycle 6.28).

- **What the phone decides at build 195**: `airG` and `airK` a workgroup a panel (the air's chain, and the pace in the cruise), and the profile's two studies: the sweep cut after its links and after its steps (on the colors of 23 and 3 workgroups), and the cycle's parts (each level's six dispatches, the top, and `wgram`, `wsolve` and `wcomb`). The air's lines read new last digits. Every other check should read as at build 194.

- **Build 194 on the phone** [Tony's run, 2026-12-18T06:39:21Z, in the Claude app; 228 s]: FAIL, on the pace alone: a cruise (build 194) at 73.4% of the target (70.8 slots a second, 1.18 a frame, 6 late frames of 913, the GPU 13.95 ms a frame, its usual time a step 11.60 ms), the target 96 at the top pip's 80%. Every other line passed with build 193's numbers. The profile: a step 9.52 ms in one pass (10.45 at build 193) and 9.11 ms with a pass for each dispatch, in ms a run: the touch 0.16 (3), the start 0.75, a sweep 1.14 (3), the gradient 0.12 (2), the turns 0.33 (2), the restriction 0.17 (2), the cycle 1.26 (2), the prolongation 0.08 (2), the line 0.29 (2), the rigid correction 0.02, the end 0.31, the summary 0.03; the sweep's colors 0.229/23, 0.229/22, 0.221/22, 0.205/21, 0.139/13, 0.082/7, 0.074/3; the air's chain 0.87 (`airG` 0.24, `airK` 0.30, `airJ` 0.07). A slot on the ground with 16 contacts: 23.74 ms (a sweep 2.22, the cycle 6.32).

- **What the phone decides at build 194**: the pace in a cruise. The pace line now flies a cruise with the air (the game's own flight), so it reads the GPU's pace: at build 193's cost (a step 10.45 ms and the air's chain 1.25 ms) the pacer's aim gives about 1.13 slots a refresh, some 71% of the top pip's 96. The profile shows the sweep's colors with the 2 KB array (whether the colors of 21 to 23 workgroups run in fewer rounds), and `airG` and `airK` with eight reads at a time. The pace line now prints the top pip that the flight ran (builds 179 to 193 printed 100%, the test's real time). Every other check should read as at build 193. On the software GPU the short test passed in 294 s, with build 193's numbers to the last digit, and the cruise flight to step 100 with a snapshot at step 40 replayed bit for bit (`scratch/b193/pace_try.js`).

- **Build 193 on the phone** [Tony's run, 2026-12-18T06:02:18Z, in the Claude app; 239 s]: FAIL, on the pace alone. Game time ran at 62.4% with 0 late frames: 1.00 steps a frame, the GPU 11.30 ms a frame (12.25 at build 192), its usual time a step 11.47 ms. The flight sat at home, where the contact guess allows one slot a refresh (14.2). Every other line passed with build 192's numbers. The profile: a step 10.45 ms in one pass (11.39 at build 192) and 9.21 ms with a pass for each dispatch, in ms a run: the touch 0.15 (3 a step), the start 0.75, a sweep 1.12 (3; 1.84 at build 192), the gradient 0.13 (2), the turns 0.33 (2), the restriction 0.18 (2), the cycle 1.26 (2), the prolongation 0.08 (2), the line 0.28 (2), the rigid correction 0.03, the end 0.34, the summary 0.03; the sweep's colors (ms and workgroups) 0.254/23, 0.254/22, 0.229/22, 0.221/21, 0.156/13, 0.090/7, 0.082/3, and a dispatch that returns at once 0.008; the air's chain 1.25 (`airG` 0.43, `airK` 0.50; the table by columns). A slot on the ground with 16 contacts: 26.06 ms (a sweep 2.38, the cycle 7.00 a run; its colors 0.573/23 down to 0.106/3).

- **What the phone decides at build 193**: the pace. The sweep works out one length at a time (5.7), and `airG` and `airK` read the air's table column by column (6). The profile's line times each color of the first sweep alone, with its workgroups, and a sweep dispatch that returns at once: whether a color's time follows its workgroups, or stays the same for 3 and for 23, says where the rest of the sweep's time goes. Every check should read as at build 192. On the software GPU the short test passed in 309 s, with build 192's numbers to the last digit (the lost paper's line too: `airX`, `airY`, `airH` and the snapshot's way back).

- **Build 192 on the phone** [Tony's run, 2026-12-18T05:16:55Z, in the Claude app; 259 s]: FAIL, on the pace alone. Game time ran at 62.3% of the target with 0 late frames: the phone made one slot a refresh, 60 a second, where the top pip asks 96 (80% of real time). The GPU took 12.25 ms a frame, and its usual time a step was 12.32 ms (89% of real time at 72 steps a second, and the way back to a faster rate needs under 80%). The leave line passed: 320 squares of kind 11 with the loose squares that left (320), and after the cut the spider sent sticks only (the 6 in the window: 1853, 1843, 1845, 1854, 418 and 419), all 6 whole, none cracked again; 3 gone joints came back and 12 more went (433 gone). The overspeed line held with the flags on the phone's GPU. The profile: a step 11.39 ms in one pass (200 dispatches, and 9 for the pieces), in ms a run: pre 0.00, the touch 0.16 (3 a step), the start 0.72, a sweep 1.84 (3), the gradient 0.12 (2), the turns 0.34 (2), the restriction 0.18 (2), the cycle 1.24 (2), the prolongation 0.08 (2), the line 0.29 (2), the rigid correction 0.03, the end 0.31, the summary 0.04, the air's chain 1.13 (`airG` 0.37, `airK` 0.43), the pieces 0.02. A slot on the ground with 16 contacts: 28.84 ms (the cycle 6.99 a run, a sweep 4.48).

- **What the phone decides at build 192**: the leave line with the paper's flag (her parts after the cut should go to sticks and joins, and the clause of the squares that left counts the loose squares too), and the overspeed line with the flags on the GPU against the CPU step. The snapshot's version is 32. On the software GPU the short test passed in 326 s, with build 191's numbers, and the overspeed line's flags right: 134 of the 136 damaged squares flagged at 8 m/s with the spin, and 0 differ on the GPU.

- **Build 191 on the phone** [Tony's run, 2026-12-18T04:49:33Z, in the Claude app]: FAIL, in 255 s, on two lines. The pace at 62.4% with 0 late frames. The overspeed line held with the zip on the phone's GPU. The part's leave line failed in two clauses. 320 squares had kind 11 where it wanted 319: a square that the zip took left the view (the page sent one leave of a loose square). And the spider sent 13 parts from step 499, the 11 in the window: squares 424, 510, 2, 388, 515, 394, 400, 409, 400, 400 and stick 410. Square 400 stood peeled again (the mark 8) each time, so 8 stand whole. Stick 410 brought back a gone joint (424 became 423). The rest as at build 190.

- **What the phone decides at build 191**: the overspeed line with a fourth slot, every fifth square with one to three edges peeled (the zip on the GPU against the CPU step). The leave line still fails until build 192: the falling half flies past 5 m/s, and the spider patches paper first. On the software GPU the short test passed in 305 s, with build 190's numbers (the tree hit within 0.98 um, the wheels 1.88, the nosedive 1.33, the debris 0.01), and the overspeed line's fourth slot right: the CPU step and the GPU let go square 385 edge 3, held by its last seam, at 3.198 of its limit.

- **Build 190 on the phone** [Tony's run, 2026-12-18T03:54:56Z, in the Claude app]: FAIL, in 289 s, on two lines. The phone hid the page once, for 17.3 s, in the fast throw (its longest frame 17.4 s): 8 late frames, and the pace at 61.2% of the target (the GPU 12.39 ms a frame). The overspeed line held on the phone's GPU (the same seams and charges as the CPU step's, and 0 of the stick ends with counts differ). The part's leave line: the view test passed (0 of 739), and from step 499 the spider sent 21 parts, all paper: squares 424, 515, 510, 409, 410, 398, 400, 394, 388, 400, 405, 400, 2, 400, 433, 16, 17, 525, 524, 21 (square 400 four times). 20 stand whole, but no join came in the window, so no gone joint came back (0 went), and the window ran to its end at step 1099. After the cut the falling half flies past 5 m/s, so overspeed peels a seam every 41 slots, and she patches paper first. The step 11.26 ms in one pass (195 dispatches); the throws, the glides and the splats as at build 189.

- **What the phone decides at build 190**: the new line of overspeed and the new dice (the GPU against the CPU step: one slot of `over` with the charge full, empty, and with counts on the squares; and `glue0` with `marks` on stick ends with counts of 0 to 4). The leave line now counts the joints that came back apart from the joints that went. The kernel `over` adds one dispatch a step (195). A flight saved by build 189 does not load (the snapshot's version 31), so the page starts afresh once. On the software GPU the short test passed in 271 s, with the same numbers as build 189's: the tree hit within 0.98 um, the wheels 1.88, the nosedive 1.33, the debris 0.01, the pieces as their own bodies 0.064; and the new line: in the charge's three slots the GPU let go the same seam as the CPU step (none with the charge empty, and the charge the same), and of the stick ends with counts of 0 to 4, 923 sticks with a broken end, none differ.

- **Build 189 on the phone** [Tony's run, 2026-12-17T23:20:38Z, in the Claude app]: FAIL, in 257 s, on two lines. The pace held at 62.4% of the target (the GPU 12.19 ms a frame, 0 late frames). The part's leave line: the view test passed (0 of 735 shown joints differ). After the cut the spider sent 7 parts from step 474 (6 in the window): sticks 1853, 1843, 1845, 1854, 418 and 419. All 6 stand whole, and none cracked again: the mend's jolt is gone. The window stopped 24 steps after the sixth part, so one of them brought back a joint that was gone at the window's start. But the clause counted the net change: 424 gone joints became 433, as her takes freed the fin's top, so it read -9. Build 190 counts the two apart. The rest held: the tree hit within 1.12 um, the wheels 1.44, the nosedive 1.04, the debris 0.01, the pieces 0.098; the step 11.21 ms in one pass; the throws, the glides and the splats as at build 188.

- **What the phone decides at build 189**: the kernel `offs` adds one dispatch a step (194, build 188: 193), so the profile's step and the pace should read as at build 188. The part's leave line reads the spider's new work after the cut: a damaged stick that stands too far off its design comes off, its joints come back once its part has left, and no mend jolts. The accept test's touch checks hold a stick's mark 128 to the CPU step's own test, each clause within its own band. On the software GPU the short test passed in 268 s: the tree hit within 0.98 um, the wheels within 1.88 um, the nosedive within 1.33 um, the debris within 0.01 um, the pieces as their own bodies within 0.064 um, the air's objective along the first coarse correction within 1.9e-9, and no break differs at its edge in the touch checks.

- **Build 188 on the phone** [Tony's run, 2026-12-17T21:26:17Z, in the Claude app; 257 s]: two lines failed. The pace failed as before (62.3%, the GPU at 12.37 ms a frame, 2 late frames of 1080). The part's leave line failed in two clauses: the draw's view test and the CPU's rule disagree on 1 joint of 901, with none near the view's side (build 187: 0), and the spider's 24 parts after the cut brought back none of the 424 gone joints (5.4, the mend's jolt). The profile: a step 11.32 ms, the rigid correction 0.03 ms again (build 187: 0.35 ms), the rounds' line 0.29 ms (build 187: 0.20 ms: one workgroup now sums the plane's terms in pickP); the ground's slot with 16 contacts 28.68 ms (the rigid correction 1.40 ms, the line 0.33 ms). The debris within 0.01 um, the tree hit within 1.12 um, the wheels within 1.44 um, the nosedive within 1.04 um, the pieces as their own bodies within 0.098 um (3 paths another way: each piece's lengths). The throws: barely 99 glued ends and 2 snaps, solid 560 and 21, fast 672 and 44 (65 severed). The whole plane's splat stopped after 471 slots (362 shorter than h) with 1586 glued ends and 25 snaps, the start plane's after 227 (63) with 120 glued ends and 21 snaps.

- **What the phone decides at build 188**: each piece takes its own length on the coarse correction's line (5.7), so `pickP` runs in both rounds of every slot and `lineG` is gone, and `rsum`, `rsolve` and `pickP` launch a workgroup for 64 joints. So the profile's rigid correction should read near build 186's 0.03 ms a step again, and the rounds' line near build 187's 0.20 ms. The splats' and the throws' lines read new numbers: lone joints slow by their friction on the floor. On the software GPU the short test passed in 277 s: the tree hit within 0.98 um, the wheels within 1.88 um, the nosedive within 1.33 um, the debris within 0.01 um, and the pieces as their own bodies within 0.064 um (each of the 3 slots on the GPU's own lengths of each piece: the check now compares them).

- **Build 187 on the phone** [Tony's run, 2026-12-17T20:26:39Z, in the Claude app; 266 s]: two lines failed, as before: the pace (62.4%, the GPU at 12.37 ms a frame, no late frame of 1081) and the part's leave in the game. The new debris check stood: the farthest joint within 0.01 um in 8 of 8 slots, 16 corrections of pieces, and the nose's 8 each took a length. The tree hit within 1.12 um, the wheels within 1.44 um, the nosedive within 1.04 um. The throws: barely 99 glued ends and 2 snaps, solid 561 and 20, fast 732 and 44 (81 severed). The whole plane's splat stopped after 471 slots (362 shorter than h) with 1584 glued ends and 27 snaps, the start plane's after 230 (68) with 115 glued ends and 21 snaps. The profile: a step 11.26 ms, with the rigid correction at 0.35 ms (build 186: 0.03 ms), and the ground's slot with 16 contacts 28.71 ms, with the rigid correction at 1.51 ms (build 186: 1.22 ms).

- **Build 186 on the phone** [Tony's run, 2026-12-17T19:23:03Z, in the Claude app; 248 s]: two lines failed, as before: the pace (62.5%, the GPU at 12.07 ms a frame, no late frame of 1080) and the part's leave in the game. The snap's check stood: 1554 and 44 sticks snapped on the GPU, each mark as the CPU step's. The wheels took the coarse correction's full length in both rounds of all 8 slots (within 1.44 um; build 185 from slot 3 on took less). The tree hit within 1.12 um (4 breaks, none that differ), the nosedive within 1.04 um (42 breaks). The throws: barely 100 glued ends and 2 snaps, solid 520 and 17, fast 676 and 40 (67 severed; build 185: 1154, 29 and 52). The whole plane's splat stopped after 479 slots (375 shorter than h; build 185: 251) with 1587 glued ends and 26 snaps, the start plane's after 225 (85) with 111 glued ends and 21 snaps. The ground's slot with 16 contacts 29.06 ms (the cycle 6.28 ms twice, the rigid correction 1.22 ms).

- **What the phone decides at build 186**: a stick or a wire snaps past 60 N of push (5.2), in `marks` with one more uniform number (the World uniform grows by a vec4), and `wtan` keeps a sliding friction with no room in the coarse correction's gradient behind a storage barrier (5.7). So the throws' and the splats' lines read new numbers: more snaps in a hard hit, fewer glued ends and fewer pieces in the whole plane's nosedive on the CPU step, and debris that slides on the floor (9.6). The wheels' check should take the coarse correction's full length again. On the software GPU the short test passed in 323 s: the tree hit within 0.98 um (4 breaks, none that differ; build 185: 13), the wheels within 1.88 um with the full length in both rounds of 8 of 8 slots, the nosedive within 1.33 um (42 breaks, none that differ; build 185: 17). The tack's check squeezes the frame to 0.994 and 0.9946 of its size: 1554 and 44 sticks snap on the GPU, each mark as the CPU step's.

- **Build 185 on the phone** [Tony's run, 2026-12-17T18:10:09Z, in the Claude app; 243 s]: two lines failed: the pace (62.0%, the GPU at 12.11 ms a frame, 3 late frames of 1082) and the part's leave in the game (the spider's 24 parts brought back none of the 424 gone joints in the check's window). The tree hit passed: 1.12 um at the farthest joint in 8 of 8 slots, its rigid moves within 0.001 um, 13 breaks with none that differ. The wheels within 1.13 um, but from their third slot the coarse correction took shorter lengths than build 184's (0.5 and 0.125, then 1 and 1, 0.25 and 0, 0.125 and 0, 0.0625 and 0, 0.0625 and 0; the CPU step 0 and 0 in slot 8): the finding of 5.7 at build 186. The nosedive within 1.21 um; the splats stopped after 251 slots (162 shorter than h) and 347; the throws: barely 100 glued ends, solid 517, fast 1154 (29 snapped, 52 severed); the ground slot with 16 contacts 32.41 ms (the cycle 6.96 ms twice, 6.28 at build 184), 193 dispatches a step.

- **What the phone decides at build 185**: the coarse correction's columns change in every slot whose contacts hold frictions (5.7): the throws' and the splats' lines read new numbers, and a hit's slot runs up to 10 more columns through the cycle (each a run of the cycle on the phone: about 0.3 ms a column a round, by build 184's ground profile), so the hits' slow motion may run a little slower. On the software GPU the short test passed in 229 s: the tree hit within 0.98 um, its rigid moves within 0.000 um, its slots 7 and 8 now take the coarse correction's full length in both rounds; the wheels within 1.01 um; the nosedive within 1.33 um.

- **Build 184 on the phone** [Tony's run, 2026-12-17T17:24:26Z, in the Claude app; 228 s]: two lines failed: the pace (62.3%, the GPU at 12.15 ms a frame) and the part's leave in the game (the spider's 24 parts brought back none of the 424 gone joints in the check's window). The tree hit passed: 0.86 um at the farthest joint in 8 of 8 slots, its rigid moves within 0.001 um, 15 breaks with none that differ. The wheels within 1.26 um, the nosedive within 2.24 um; the splats stopped after 186 slots (92 shorter than h) and 305 (85); the throws: barely 59 glued ends, solid 406, fast 1114 (22 snapped, 50 severed); the ground slot with 16 contacts 28.87 ms.

- **What the phone decides at build 184**: two contact kernels changed (5.5): `touchJ` and `touchS` take a height over a capsule from the place's high and low parts, so each tree contact's push moves by its old rounding (up to some 0.08 N). The contact check starts its hit 3.76 mm farther back, with no stick inside an arm (5.7). On the software GPU the short test passed in 254 s: the tree hit within 1.14 um in 8 of 8 slots, its rigid moves within 0.001 um, 15 breaks with none that differ; the wheels within 1.94 um, the nosedive within 2.26 um. The phone decides whether the tree hit passes there too: the coarse correction still pulls on the friction without its stiffness (5.7), so the phone's f32 can still swing it in a deep slot.

- **Build 183 on the phone** [Tony's run, 2026-12-17T16:41:42Z, in the Claude app; 233 s]: three lines failed. (1) The pace: 62.4% of game time with no late frame (0 of 1081), the GPU at 12.10 ms a frame. (2) The tree hit: 1402.67 um at the farthest joint, 854 joints past 5 um (its first coarse correction 673 um from the CPU step's), and slot 8's rigid move 0.006 um off the CPU step's 0.269 um. (3) The part's leave in the game: the view stayed on the plane (738 of 901 joints in view), but the spider's 24 parts brought back none of the 424 gone joints within the check's window. The rest stood: the wheels within 1.26 um, the nosedive within 2.24 um (its rigid moves within 0.000 um), the whole plane's splat stopped after 186 slots (93 shorter than h; build 182: 642) and the start plane's after 316 (95), the throws: barely 70 glued ends, solid 502, fast 1074 (32 snapped, 46 severed); a step 10.86 ms, a slot on the ground with 16 contacts 29.04 ms (its rigid correction 1.25 ms).

- **What the phone decides at build 183**: seven dispatches more in a slot that touches, after the final sweep (5.7: `grad`, `rsum`, `rsolve`, `rdz`, `lineG`, `pick`, `lineW`; a slot with no contact runs them as returns), and `touchJ`'s floor height from the place's high and low parts (5.5). So the throws' and the splats' lines read new numbers, the splats should stop sooner and rest (the crumpled plane on its whole weight), and a slot on the ground costs a little more. The contact check's tree hit stays WRONG (5.5: the tree's contact heights and the coarse correction's f32 in the hit's first slot); its rigid move now spreads the first slot's gap to most joints. On the software GPU the short test: the wheels' rigid moves about 1 nm from the CPU step's, the nosedive's within 0.5 nm, the tree hit WRONG in slots 1 and 8. The whole plane's splat in the game's own loop stopped after 186 slots (82 shorter than h), where build 182's phone run took 642 (479). The view's window changes no kernel.

- **Build 182 on the phone** [Tony's run, 2026-12-17T13:51:35Z, in the Claude app; 219 s]: three lines failed. (1) The pace: 62.4% of game time with no late frame (0 of 1082) and no wait for the GPU, the GPU at 11.99 ms a frame for a slot a frame: the phone's GPU is the limit (14.2's credit holds 85% of a refresh). (2) The tree hit: 1402.52 um at the farthest joint, 128 joints past 5 um (build 180's finding). (3) The part's leave in the game: no joint of 901 in view from step 1, as the follow view's window reached back across the check's set (9.5, mended at build 183). The rest stood: the spin and the kick right, the replays identical, the whole plane's splat stopped after 642 slots (479 shorter than h) and the start plane's after 320 (89), the slow motion's guesses: the barely throw a crumple of 0.24 (63%), the solid and fast throws cuts (15%), the whole splat a cut of 5 parts at 0.33 (53%), the start plane's splat 0.27 (61%).

- **What the phone decides at build 180**: three kernels changed (5.5): `touchJ` and `touchS` read the solve's places (`xc`, one buffer more each), and with `tdecide` they run once more after each round (D.a.x 2: six dispatches more a slot); `tdecide` makes a slot after a substep at most twice as long. So the throws' and the splats' lines read new numbers, the contact check's slots after its first are shorter (its slot 2 is h / 16, where it was h / 8), and the pace must hold. On the software GPU the short test passed in 294 s (alongside the lab's dive runs): the tree hit as at build 179, its slots and contacts the CPU step's, the nosedive within 1.43 um, the wheels within 2.90 um. The camera and the part flight's window change no kernel.

- **Build 179 on the phone** [Tony's run, 2026-12-17T06:17Z, in the Claude app; 207 s]: the pace came back: 99.8% of game time, 1 late frame of 452, a step 10.72 ms in one pass (the sweep's run 1.66 ms) on the matchstick plane. Two lines failed. (1) The tree hit: in its first slot the GPU and the CPU step ended 1.4 mm apart at 128 joints, from starts 0.05 um apart and first sweeps 0.29 um apart; their first coarse corrections differ by 673 um (the software GPU: 32 um; the CPU step against itself with its start nudged 0.3 um: 1.1 um). The path and every choice are the same. Read as the phone's f32 in the coarse correction (the cycle and the contacts' columns) when a stiff contact (827 kN/m) meets the wing; not yet found where. (2) The part's leave in the game: the spider mended cracked sticks first, so her first 6 parts brought no lost joint back, and the check counted 6 (build 180 waits for one that does). Every other line was right: the ring 27.773 Hz and 0.362 (the CPU step 27.78 and 0.362), the spin 99.895%, the flown glide's flaps, the glides, the throws (barely 265 glued ends, solid 433, fast 1134), the splats (the whole plane 1764 glued ends in 725 slots; the start plane 121 and 1 stick snapped), the levels, the leaves. The throws ran at 33%, 13% and 3% of real time, and the whole plane's splat at 19%: an impact's substeps take a slot each.

- **What the phone decides at build 179**: the sweep kernel changed again (5.7): build 178's secant pass and its two barriers are gone, and the fourth length lies at the slide's turn, from the lead in part 1's w. So the sweep's time a run and the step's time must come back near build 177's (2.30 ms and 13.23 ms), and the pace with them. The accept test changed more than any build since 157. It flies the matchstick plane, whole, where it flew the big daddy (Tony at 23:33: "that outdated plane"), so every line on the test's plane reads new numbers. It shows each check on the screen, its flights run at real time (the pace flight keeps the game's clock: it measures the game's pace), the camera stays on the plane in its flights, and it splats the whole plane and the start plane (9.6). Its bounds that held the big daddy's numbers: the wing's ring stands beside the CPU step's (27.78 Hz, 0.362 of critical) and is held to nothing, the flown glide's roll and heading stand against no CPU flight, and the pressed points' stop is held to the f32 rounding of the speeds it handles (64 ulps of the largest), where it was 1e-5 m/s. On the software GPU the short test passed in 164 s: the tree hit on the matchstick plane within 353 um at the farthest joint, 6 joints past 5 um (9 may), the pressed stop 1.2e-5 m/s within 1.2e-4; the wheels within 2.90 um; the nosedive within 1.43 um (16 breaks); the growth lines as before.

- **Build 178 on the phone** [Tony's run, 2026-12-17T04:50Z, in the Claude app; 276 s]: only the pace failed, at 76.8% of game time (154 late frames of 471, 49 waits for the GPU, a step 18.14 ms in one pass, the sweep's run 3.99 ms where build 177's took 2.30 ms, the ground's slot 33.69 ms). The cause: build 178's secant pass in the sweep, which costs in every slot whether it acts or not (5.7). The contacts within 1.03 um (119 breaks), the wheels within 2.47 um, the nosedive within 0.67 um (16 breaks), the game's plane within 1.002 um, the big daddy within 1.258 um; the throws: barely 161 glued ends, solid 709, fast 938 and 12 snapped sticks; the trim's line right, the plane as it stands right. Tony could not see the crashes: the checks drew nothing, and the throws flew the outdated plane.

- **What the phone decides at build 178**: the sweep kernel changed (5.7): a joint that touches, when no length of Newton's step goes down, takes the step with its friction's secant stiffness, behind two more barriers. So every slot's sweeps run new code, and the throws' lines read new numbers (the throw's check here: 119 breaks, 106 before). The accept test gains the nosedive line (9.6). On the software GPU the short test passed in 213 s: the nosedive within 1.43 µm in 8 of 8 slots (16 breaks), the throw's contacts within 0.91 µm, the wheels within 2.90 µm.

- **Build 177 on the phone** [Tony's run, 2026-12-17T03:22Z, in the Claude app; 208 s, the page never hidden]: only the pace failed, at 98.0% of game time (59 late frames of 422, 23 waits for the GPU, the GPU 19.79 ms a frame, a step 13.23 ms in one pass). The throw's contacts within 0.55 µm, the wheels within 2.47 µm at 8.5 degrees, the game's plane (43.8 of 208.0 g, set at 4.02 m/s with 134.0 mN) within 1.002 µm in every slot, the big daddy within 1.258 µm, the trim's line as the lab's, and the stands check yes on all three throws. So builds 175 to 177 hold on the phone.

- **What the phone decides at build 177**: no kernel changed, and no data's layout. The game's plane is another frame: longer legs and 893 mm more wire (208.0 g, its start plane 43.8 g). So the growth line on the game's plane and the wheels line read new numbers, and they must pass as before. The wheels check stands the plane at the new 8.5 degrees. On the software GPU the short test passed in 181 s: the game's plane (43.8 of 208.0 g, set at its trim at 4.02 m/s with 134.0 mN) within 0.837 µm in every slot, the wheels within 2.90 µm in 8 of 8 slots, and the big daddy as before (1.398 µm).

- **What the phone decides at build 176**: the contacts' kernels changed. `touchJ` reads each joint's turn and its gear word (two more buffers: `trn` and `sqr`) and writes each joint's frictions and each plane's rolling way beside its planes. `tterm` takes its friction from its caller (a wheel's two parts), and `rstop` takes each row's friction (`rowFr`). The spars' rows now sit after the gear words in `sqr`, so `flapRow` and the renderer moved with them. The accept test gains a check (also in the short test): the game's plane (901 joints) on its 7 wheels and 5 pins, 0.5 mm over the floor, rolling ahead at 2 m/s and sliding sideways at 0.3 m/s, 8 GPU slots against the CPU step's. On the software GPU the short test passed in 190 s: the wheels within 3.19 µm in 8 of 8 slots, the plane slowing ahead at 0.127 g and its slide at 0.31 g; the throw's contact check within 0.34 µm, as at build 175 (the big daddy has no gear).

- **Build 175 on the phone**: no run came. Tony answered build 175's question (A) without one.

- **What the phone decides at build 175**: two kernels changed. `tdecide` gives a slot of h that touches implicit Euler's weights and its own kind of levels, and the dispatch's uniform grows to 192 bytes for 9 kinds. The levels hold one kind more. So the phone's accept test decides it (rule 14.4). The contact check's 8 slots are a hit's substeps, so they run by BDF2 as before. The throws' slow slots after a hit, a plane on the ground and the catch's approach run by implicit Euler now. On the software GPU the short test passed in 157 s: the contact check within 0.34 µm in 8 of 8 slots, the big daddy's growth line within 1.40 µm in every slot, the game's within 1.04 µm, each joint's mass within 2.4e-7 and 1.8e-7 of the CPU step's. A saved flight of build 174 fits: its last slot's kind reads the same.

- **Build 174 on the phone** [Tony's run, 2026-12-16T23:16Z, in the Claude app; 507 s, with the page hidden 3 times for 119.5 s]: only the pace failed, at 96.4% of game time (74 late frames of 424, 48 waits for the GPU, the GPU 21.81 ms a frame, a step 13.29 ms in one pass). The game's plane: 189 of 901 joints and 43.3 of 206.0 g, set at its trim (3.99 m/s) with 130.6 mN, within 0.738 µm in every slot. The big daddy's growth line was within 1.258 µm. The trim's line read as the lab's (9, 75 and 132 calls, and the outer bay 1.6 g), and the throws' stands check read yes on all three. So the single wheels count as right on the phone, the pace aside.

- **What the phone decides at build 174**: no kernel changed, and no data's layout. The game's plane is another frame: one wheel under each hull, the first hull's side wheels that leave at level 2, and the booms a bay longer (901 joints, 1856 sticks and 678 squares, where build 173 had 892, 1836 and 666). Its start plane holds 189 joints and 43.3 g of 206.0 g, set at its trim (3.99 m/s) with 130.6 mN of the lever's pull. The trim's reference flies without the parts that leave (9.4). The accept test's trim line weighs the outer bay against the whole plane as its image holds it (1.6 g less), where it took the whole frame with the side wheels (4.4 g). On the software GPU the short test passed in 170 s: the big daddy's growth line within 1.96 um in every slot, the game's within 0.86 um, each joint's mass within 2.4e-7 and 1.8e-7 of the CPU step's. The trim's line: the whole plane flat in 9 calls, the outer bay off level with its keel at 5.97 degrees in 75 calls, and the start plane at the front side's edge with its keel at 9.42 degrees and its tail at -6.25 degrees, 3.99 m/s on a path of -6.41 degrees. A saved flight of build 173 does not fit (another frame), so a new flight starts.

- **Build 173 on the phone** [Tony's run, 2026-12-16T22:06Z, in the Claude app; 217 s]: only the pace failed, at 99.0% of game time (54 late frames of 429, 27 waits for the GPU, the GPU 19.43 ms a frame, a step 14.89 ms in one pass). The game's plane: 189 of 892 joints and 43.3 of 206.4 g, set at its trim (3.99 m/s) with 130.6 mN, within 0.814 um in every slot. The big daddy's growth line was within 1.258 um. The trim's line read as the lab's (9, 75 and 132 calls), and the throws' stands check read yes on all three. So build 173 counts as right on the phone, the pace aside.

- **What the phone decides at build 173**: no kernel changed, and no data's layout. The game's plane is another frame: every hull's gear reaches one floor (the middle hull's legs 11.9 mm longer, the next pair's 6.0 mm), and each hull's gear comes earlier in its zone. Its start plane holds 189 joints and 43.3 g, set at its trim (3.99 m/s) with 130.6 mN of the lever's pull. On the software GPU the short test passed in 186 s: the big daddy's growth line within 1.96 um in every slot, the game's within 0.76 um, each joint's mass within 2.4e-7 and 1.8e-7 of the CPU step's. The trim's line: the whole plane flat in 9 calls, the outer bay off level with its keel at 6.02 degrees in 75 calls, and the start plane at the front side's edge with its keel at 9.42 degrees and its tail at -6.27 degrees, 3.99 m/s on a path of -6.16 degrees. A saved flight of build 172 does not fit (another frame), so a new flight starts.

- **Build 172 on the phone** [Tony's run, 2026-12-16T21:00Z, in the Claude app; 215 s]: only the pace failed, at 99.1% of game time (48 late frames of 437, 27 waits for the GPU, the GPU 19.03 ms a frame, a step 12.80 ms in one pass). The trim's line read as the lab's: the whole matchstick plane flat in 9 calls, the outer bay off in 75, the start plane in 132. The big daddy's growth line was within 1.258 um in every slot, and the game's within 0.807 um. So the trim's start counts as right on the phone.

- **What the phone decides at build 172**: no kernel changed, and no data that a step kernel reads. The trim's solve runs on the CPU, and only its start changed. The accept test's trim line reads the same angles with other counts of the air's calls: the whole matchstick plane flat in 9 calls (build 171: 22), the plane with its outer bay off in 75 (74), and the start plane in 132, as before. On the software GPU the short test passed in 207 s: the big daddy's growth line within 1.96 um in every slot, the game's within 1.12 um, each joint's mass within 2.4e-7 and 1.8e-7 of the CPU step's. A saved flight of build 171 fits. In play: the trim holds the lopsided right zone on a strong pull, with no stretch of reads without a balance.

- **Build 171 on the phone** [Tony's run, 2026-12-16T20:28Z, in the Claude app; 217 s]: only the pace failed, at 99.3% of game time (55 late frames of 437, 24 waits for the GPU, the GPU 19.35 ms a frame, a step 12.81 ms in one pass), as at builds 165 and 166. The throws' stands check waited for the GPU's generation and read "yes" on all three (generations 5, 10 and 17). The big daddy's growth line was within 1.728 um in every slot, and the game's plane within 1.106 um. Each joint's mass was within 2.4e-7 and 1.8e-7. The trim's line read as the lab's. So the one plane's frame and the test's wait count as right on the phone's GPU.

- **What the phone decides at build 171**: no kernel changed, and no data's layout. The game's plane is another frame: the one plane with four booms, one tailplane and the cabin's cones (892 joints, 1836 sticks and 666 squares, where build 170 had 950, 1904 and 710). Its start plane holds 189 joints and 43.1 g, set at its trim (3.99 m/s) with 129.6 mN of the lever's pull. So the accept test's line on the game's plane and the trim's line run on a new frame with new numbers. The air's table holds other stall onsets for a few tail panels (6). After a throw, the accept test's check of the plane as it stands now waits for the GPU's own generation, 5 s at the most (build 170's run, below). On the software GPU the short test passed in 224 s: the big daddy's growth line within 2.50 um in every slot, the game's within 0.89 um, each joint's mass within 2.4e-7 and 1.8e-7 of the CPU step's, and the fin spar came back with no mark on both planes. The trim's line: the whole matchstick plane is flat (1.5e-15 rad, 22 calls). The start plane stands at the front side's edge with its keel at 9.40 degrees and its tail at -6.21 degrees, and flies 3.98 m/s on a path of -6.11 degrees. The short test skips the throws, so the phone runs the stands check's wait first. A saved flight of build 170 does not fit (a different structure), so a new flight starts. In play: the new look, a slower cruise (3.4 m/s on 85 mN a prop on the whole plane), and the trim's gaps in the right zone's growth (16).

- **Build 170 on the phone** [Tony's run, 2026-12-16T19:16Z, in the Claude app; 212 s]: two clauses failed. The pace: 98.7% of game time (55 late frames of 431, 29 waits for the GPU, the GPU 18.46 ms a frame, a step 13.07 ms in one pass). And throw 1's check of the plane as it stands: "NO (0 joints differ, the GPU's generation 5, the summary's 4)". No joint differed. The GPU's search had ended one generation after the newest summary that the CPU had read, so the check compared the CPU's plane with an older summary. This race is in the test, not in the engine. It came now because the throws broke other ends: the masses moved the f32's last digits (throw 1 broke 125 ends, where build 169's broke 68). Build 171's test waits for the GPU's generation. The masses: each joint's mass within 2.4e-7 of the CPU step's on the big daddy and 1.5e-7 on the game's plane. The big daddy's growth line was within 1.728 um in every slot, and the game's within 0.995 um. The start planes: 146.4 g set at 5.76 m/s with 256.1 mN, and 43.0 g set at 3.97 m/s with 130.1 mN. The trim's whole plane was flat (1.5e-14 rad, 22 calls). So `masJ` counts as right on the phone's GPU.

- **What the phone decides at build 170**: a kernel is new, and a table. `masJ` (a thread a joint) runs in a step that goes home, that leaves, or that builds or takes a part, after those kernels and before the air: each joint's mass from its own weights and its built parts (5.1), into its place's w. `jms` holds each joint's own weights and each link's share of its mass (`masJ` binds 4 buffers). The engine's first state takes the masses of home's image. The accept test's growth lines check each joint's mass on the GPU against the CPU step's in every slot (within 1e-5: here 2.4e-7 on the big daddy and 1.5e-7 on the game's plane). Both start planes are lighter: the big daddy's 146.4 g (148.4 g before), set at 5.76 m/s with 256.1 mN, and the game's 43.0 g (47.2 g), set at 3.97 m/s with 130.1 mN. On the software GPU the short test passed in 189 s: each slot within 2.51 um on the big daddy and 0.95 um on the game's plane. The whole plane's lines must pass as before: their joints' masses now come from `masJ`'s sum, where they came from the design's, with the same values to the f32's last digits. A saved flight of build 169 does not fit (version 29). In play: a lighter start plane that needs less pull, and a plane whose weight grows with each part.

- **Build 169 on the phone** [Tony's run, 2026-12-16T18:06Z, in Chrome; 235 s]: only the pace failed, at 89.2% of game time (123 late frames of 407, 16 waits for the GPU, the GPU 22.13 ms a frame, a step 15.52 ms in one pass and 12.58 ms with a pass for each dispatch). Each kernel's time was near build 168's (the sweep 2.34 ms, the cycle 1.47 ms, the air's chain 1.42 ms), and the CPU took 1.40 ms a frame, where the Claude app's page took 0.70. So the pace is Chrome's page, as at builds 159 and 167. The big daddy's growth line was within 1.629 um in every slot, and the game's plane with the crew hull within 1.151 um, its joint gone 4 slots after the take. The fin spar's join read "joined, no mark" on both planes. So the crew frame counts as right on the phone's GPU.

- **What the phone decides at build 169**: no kernel changed, and no data's layout. The game's plane is another frame: the matchstick plane with the crew hull (950 joints, 1904 sticks and 710 squares, where build 168 had 895, 1754 and 644). Its start plane has the seats (189 joints, 47.2 g), set at its trim (4.20 m/s) with 143.6 mN of the lever's pull. So the accept test's line on the game's plane runs on a new frame with new numbers. The flights after a take and after a fin spar's take now run until the joint goes, 3 slots at the least and 8 at the most: on the game's plane the pieces' search ends 4 slots after the take, where build 168's frame took 3 (and the same design with no crew level takes 3). The big daddy's joint goes 1 slot after its take, so its lines hold build 168's slots. On the software GPU the short test passed in 188 s: the big daddy's growth line within 1.44 um in every slot, the game's within 0.79 um, and the fin spar came back with no mark on both planes. The trim's line: the whole matchstick plane is flat (8 calls). The start plane stands at the tail's edge, its keel at 8.58 degrees and its tail at -5.49 degrees, and flies 4.19 m/s on a path of -2.53 degrees (139 calls). With the left wing's outer bay off, the plane flies level at 4.32 m/s (66 calls). A saved flight of build 168 does not fit, so a new flight starts. In play: the seats on the start plane, the growth to five props, and then the box in pops of 5 parts, with the web's squares off at its end.

- **Build 168 on the phone** [Tony's run, 2026-12-16T16:38Z, in the Claude app; 202 s]: only the pace failed, at 98.1% of game time (62 late frames of 426, 27 waits for the GPU, the GPU 20.73 ms a frame, a step 12.98 ms in one pass). `airJ` took 0.09 ms and `airR` 0.02 ms, and the air's chain 1.16 ms (build 167: `airJ` 1.26 ms, the chain 2.45 ms). So `airR` took back build 167's cost, and the pace came back near build 166's. The big daddy's growth line was within 1.629 um in every slot, and the matchstick plane's within 1.215 um. The fin spar's join read "joined, no mark" on both planes. So the new kernel and the three changed ones count as right on the phone's GPU.

- **What the phone decides at build 168**: three kernels changed and one is new. `airR` is new: one workgroup of 64 threads after `airJ`. It flags each prop's band spar that has a gone stick (each thread reads every 64th stick of each spar), and then each prop's thread adds its prop's pull with its share (9.2). `airJ` no longer reads the spars and the shares: build 167 had put that loop in every thread of `airJ`. `grwA` turns a flap spar's new joint by its flap's angle (5.4), and it binds the squares' table for that (8 buffers). `flapEnds` reads a spar's flap through the same functions as the join, with the same arithmetic. The accept test's growth line has six more slots: a fin strip's paper comes off, then its spar, its tip goes, and the spar comes back with its tip while the fins stand at 1 degree. On the software GPU the short test passed in 182 s: the big daddy's growth line within 1.44 um in every slot, the game's within 1.45 um, and the fin spar came back with no mark on both planes. The game's plane is the matchstick plane with five hulls (895 joints, 1754 sticks), so its lines run on a new frame: its start plane is set at 3.88 m/s with 119.2 mN, as before. A saved flight of build 167 does not fit, so a new flight starts.

- **Build 167 on the phone** [Tony's run, 2026-12-16T14:40Z, in Chrome; 235 s]: only the pace failed, at 89.8% of game time (123 late frames of 397, 22 waits for the GPU, the GPU 22.98 ms a frame, a step 14.32 ms). `airJ` took 1.26 ms (build 166: 0.38), the air's chain 2.45 ms (1.45), and `airJ` in the bodies' chain 2.02 ms (0.72). The growth lines passed: the big daddy's within 1.485 um, the matchstick plane's within 1.100 um. So build 167's loop over the spars in every thread of `airJ` cost about 1 ms a step, which `airR` takes back. On the software GPU `airJ` and `airR` take 0.88 and 0.09 ms, where build 166's `airJ` took 0.96 and build 167's 1.04.

- **What the phone decides at build 167**: `airJ` changed (each prop's share), and the step's inputs grew from 40 to 44 words, so every kernel binds 176 bytes of inputs (the slot is still 256 bytes). Every line of the accept test must pass. The growth's line now runs every slot with the props' differential at 0.35, so the big daddy's 3 props that pull take 100%, 82.5% and 65% of the lever's pull. On the software GPU the short test passed: the big daddy's growth line within 1.40 um in every slot, the game's within 1.28 um. Build 166 on the phone (2026-12-16T13:06Z, 211 s): every check passed but the pace, at 99.3% (43 late of 431, 31 GPU waits), as in build 165; the game's growth line within 1.10 um, the big daddy's within 1.22 um.

- **What the phone decides at build 166**: two kernels changed. `restrict0` skips a gone joint, so a joint that is not in the step gives the coarse correction no gradient (5, the coarse correction while parts are built), and it binds the pieces' table (`pcs`) for that: 7 buffers. `airJ` pulls a prop's joint only while its band spar is built (9.1): `spared` reads the spar's sticks from the air's table, which now holds each prop's spar after the props' table, and the marks, which `airJ` bound already (still 8 buffers). So every line of the accept test must pass again, the big daddy's included. On the software GPU the short test passed: the big daddy's growth line within 0.8 um in every slot, the game's within 0.4 um. The game's plane is another frame, the matchstick plane with three hulls (547 joints, 1074 sticks; the one hull had 205 and 404), so the accept test's line on the game's plane and the trim's line run on it with new numbers, and a step costs about half of the big daddy's. The air's table has other stall angles for its flat panels (6). A cruise's set starts level on the start plane's own pull. The big daddy's growth line starts level too, so its numbers are new. A saved flight of build 165 does not fit. In play: the growth past the first plane, the lopsided plane with its bank, the second prop and the third, and the speed build, which now runs through the whole growth.

- **What the phone decides at build 159**: no kernel changed. The game's plane is another frame (the one hull: 208 joints), so the accept test's line on the game's plane runs on it, and the play does.

- **What the phone decides at build 158** (rule 14.4). Two kernels changed and one is new. `grwS` takes a part off in a step whose word 27 names it, and `grwA` builds nothing in such a step. `grwB` raises the generation at a take too. `pieG` is new in the pieces' list of every step (9 dispatches after the step's own, where 8 were), with 7 buffers. The accept test's growth line holds six slots more for them on each plane: a stick under paper, a square that comes off, a stick that comes off, and three slots of flight in which its joint goes. Its join slot now takes the part before the air, as the GPU does, so its number is new: 0.7 um here, where build 156 read 6.4 um. In play: Home, and the way back at a part a step.

#### 14.5 What changes from the perf spec

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 2304 to 2313, 10 passages, from "The frame target: 14.2 replaces the target of 60 fps." to "The ladder's last step, physics from 120 Hz to 60 ..."]

#### 14.6 Benches

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 2317 to 2326, 2 passages, from "| Bench | What it does |" to "Each bench passes with no hitch, with the clocks that ..."]

#### 14.7 One renderer: WebGPU [new: Tony, 2026-12-02]

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 2330 to 2335, 6 passages, from "WebGPU draws everything: the sticks, the paper, the terrain, the ..." to "M0 tests WebGPU on the S20 Ultra before any drawing ..."]

### 15. The save

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 2339 to 2346, 5 passages, from "One save, with a version. Each step of migration lifts ..." to "The save lives in localStorage. On Tony's phone, the game ..."]

### 16. The plan

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 2350 to 2356, 5 passages, from "Tony's call (2026-12-02): a fresh skeleton from this spec, with ..." to "Claude's drift, named to Tony with build 153's report: builds ..."]

- [Tony, 2026-12-13, his answer to build 153's question on what keeps the plane in the air in the woods] "B. When we get the characters in, the ground stop chatter will typically be celebration "look how far we got that time" while the bands wind up for takeoff on the dwindling crashed out plane. To begin we don't have enough bands for safe flight. Minimum game doesn't even need ground."
  - So props pull the plane with a steady force in the minimum game, and it has no ground. Later the bands run out, the plane comes down, and the crew winds them at a ground stop (9.2, 10).
  - The road from build 154: the join (build 154: a lost part grows again in place; build 155: one part at a time), then the small plane that grows to the big one with the props' pull, then the woods.
  - Build 155's finding sets the next build's first work (5.4): the coarse correction must live while the plane is built. The growth is nothing but parts that are built for minutes, so the two go into one build: the levels follow the work, and the plane starts small and grows.
  - **Build 156** did that: the start plane, the props' pull, the spider with her pace, her load and her super heal, the mend of damaged sticks, and the levels that follow the work (5.4, 6, 9.1). What the phone decides is in 14.4.
  - **Build 155 on the phone** [Tony's two runs, 2026-12-13]: only the pace failed, as in every run (99.0% and 98.1% of game time). The join's clause and the part's flight were right: 6 parts at steps 487, 550, 611, 671, 732 and 794, the levels with 0 new jobs, the throws at 68, 807 and 908 broken ends. The leave off the screen was wrong in both runs: 0 of 3 peeled squares left, because build 155's order mended every square that was not whole within half a second. Tony's answer was "C" (9.1).
  - **Open calls for Tony after build 156** (asked in its report):
    1. What "new build should be clean frame shape" asks for (9.1).
    2. The heading: an auto trim that holds the wings level and the heading (9.4), or the player's hand alone for now.
    3. Home: the start plane again (build 156), or the plane as the spider built it.
  - **Tony's answers** (2026-12-15, with build 156's two phone runs, 14.4): "We should start from a wee one prop plane. The game is about smoothly growing the plane bigger and bigger by collecting bits. For now the bits are free and we're tuning the feel of it. Calls: 1. yes. Papering damaged spars before straightening them is good gameplay. Building crooked is not. 2. A. But we dont care too much about that, it's literally just graphics effects after it stops being connected. 3. What?" And a little later: "Super heal should be super build. And as it is, it doesn't add much build speed as the largest wait is spider travel. For super build the spider "teleports" with an extreme travel speed."
    - 1: the mend of a damaged spar is what he meant. Paper goes over a damaged spar before its mend, and no new part goes on a crooked one (9.1).
    - 2: in the report the question was the next work: A, the flying paper's second half and then the woods, with the heading in the player's hand, or B, the auto trim first. He took A, and the flying paper has no hurry: it is a picture of a thing that left the plane.
    - 3: he did not understand the question on Home. Build 157's report asks it again in plain words.
  - **Build 157** did the start and the two small calls: the game's plane is the family's one prop, grown from its middle. The page plants a stage of the family as its plane, and the accept test plants the big daddy for itself. The spider mends before she builds new. Her super build builds a part a step (9.1, 14.4).
  - **Open calls for Tony after build 157** (asked in its report):
    1. How the plane grows past the one prop (9.1). A: the family's planes keep their shapes, and the spider takes parts off and builds them again at their new places (his words at build 81). The engine then learns two things: a part comes off, and the frame grows in flight. B: Claude changes the planes so that each holds the one before it, and the growth only adds parts. The one prop then loses its booms and becomes a long stick with a centre tail, the big daddy's spine (not flown yet). Claude recommends A: a part that comes off is in his recoveries too (the spider takes paper down on the unhurt side).
    2. Home, in plain words: after Home, the next cruise starts with the small start plane again (builds 156 and 157), or with the plane as big as the spider built it. Claude recommends the start plane while the bits are free, so each Home shows the growth again.
  - **Tony's answers** (2026-12-15, a quarter of an hour after build 157's report, and then its two phone runs with no words: 14.4): "Small to big. The minimal 1 prop plane, to beyond the big daddy, smoothly grown as it's flown, reconfigured one piece at a time after its been broken, then built again. There is only the one matchstick plane, that smoothly grows larger. This is a detailed game system, the procedurally growing and shifting plane. 1. A. And the notes above. I'm expecting at least one plane design phase during the proceduralize the plane phase. 2.oh, so like quit to menu and restart? A but fast build speed back to last size." (9.1 holds Claude's reading.)
  - **Build 158** did the first engine step of A and call 2: a part comes off the plane (5.4), and after Home the spider builds back to the last size at a part a step (9.1). Nothing in play sends a take yet.
  - **Open call for Tony after build 158** (asked in its report): the least plane with one prop. A: build 157's start plane (a keel, two booms and the tail between them: 66 g, 0.6 m of span). B: smaller still, one keel with the prop, a small wing and one small tail on the keel's end, where the two booms come with the second prop (Claude's estimate from today's parts: about 35 g and 0.4 m of span, with the keel 6 bays longer behind, 0.4 m of wing and a tail of 0.2 m; not designed and not flown yet). Claude recommends B.
  - **Tony's answer to that call, and his calls on how the plane grows up** (2026-12-15, 13:02 to 13:17; 9.1 holds his words and Claude's reading): one tail at the start is right, and the grown plane has three tails or more.
  - **Build 159** made the first stage, the one hull, and it is the game's plane (9.1). The stage ends at 0.57 m of span.
  - **Open call for Tony after build 159** (asked in its report): the start plane is the fastest plane, because the hull does not grow. A: the hull grows with the wing. B: the auto trim comes first. Claude recommended A.
  - **Tony's answer, and his words on the one plane** (2026-12-15, 15:12 and 15:19; 9.1 holds them and Claude's reading): "Both." One matchstick plane stage that grows in one smooth run from one prop to five props and more, lopsided on the way, with the trim holding it. A little sweep, a lower dihedral, stable flight. Windows that are open to the top, with a frame where the box needs it for strength.
  - **Build 160** did the wing: a sweep of 14 degrees and a dihedral of 7 on the one hull, with the flight still stable (9.1). One step, by Tony's "Ok calm down man" of build 159: do one step, and report it.
  - **The order from here** (told to Tony with build 160): the auto trim next (9.4), then the hull that grows with the wing, then the second prop on one side with its wing. The windows come when the hull grows into the box.
  - **Build 160's phone run** came with no words (14.4), so the next step went on: the auto trim.
  - **Build 161** made the auto trim as a balance of the standing forces (9.4): the strips' angles for the plane as it stands, from the rigid lattice, 95% of them on the strips. Claude's test, told to Tony at the turn's start: a plane with one wing's end cut off must mostly hold its line. The flights do not pass it. The trim halves the bank and takes most of the sink away, and the plane still turns (9.4 has the numbers and the reason: the live wing twists under its strips, and a lopsided plane does not hold its bank). Claude reports that as it is, and asks one call.
  - **Open call for Tony after build 161**: A, the trim also reads the flight and levels the wings while no finger holds the wing, or B, the trim stays a balance and the player holds the bank. Claude recommends A. By the answer: A is the next build, and then the hull that grows. B: the hull that grows is next.
  - **Tony's answer** (2026-12-15, with build 161's phone run: 14.4): "A. We will surely have more plane tuning later on, but straighter is better. Consider adding a little bracing for rigidity where appropriate."
  - **Build 162** did both, since the lean's numbers hang on the wing's stiffness: the ties from the one hull's spars to its keel (9.1), and the wing's lean against the bank (9.4). Claude's test of build 161, a plane with one wing's end cut off, now passes: the bank stays within half a degree, and the nose turns 0.6 degrees a second.
  - **Noted for the tuning to come**: the rear spar under the trailing stick (9.1); a hold on the turn with the fins (a lopsided plane with level wings still turns about a degree a second); the lean's three numbers (9.4); the strips' limit against a large loss.
  - **The order from here**: the hull that grows with the wing, then the second prop on one side with its wing. The windows come when the hull grows into the box.
  - **Build 163** [2026-12-15, after build 162's phone run, which came with no words: the next step as announced, the hull that grows with the wing]. Claude measured first, and found that the hull could not do its work under build 161's trim (9.4: how the reading drifted). It told Tony so in the middle of the turn, and built the mend of the trim: the search for the attack, and a cruise's start at the trim's own flight. The start plane now flies at 3.8 m/s and about level from its first second.
  - **Tony's message in the middle of that build** (18:58; 9.3 and 9.4 hold his words): the endless flight and a new UI come "really soon"; the speed build is a gear that spins when it is ready, and it starts full (in build 163); and no more work on half planes: "It's not about stable half planes. It's about excitement."
  - **The hull that grows with the wing waits** [Claude's proposal in build 163's report; Tony may say otherwise]. Its purpose at build 159, a slower start plane, is met by the trim. What it would still give: a tenth less weight and a sixth less pull for the start plane, and the look of a plane that grows longer (9.1's list). It needs a prop that moves with the nose. That is a prop as a part of its own, and the second prop needs the same.
  - **The order from here** (told to Tony with build 163): 1. the new UI and the endless flight (9.3), in pure HTML and CSS, with the throttle as an input of the step; 2. props as parts, with the second prop on one side and its wing; 3. the spider equalizes first after a loss. The windows come when the hull grows into the box.
  - **Open points for Tony after build 163** (asked in its report): what the big matchstick commands; what the right margin's second mark counts; what else the endless flight needs in its first form.
  - **Tony's answers** (2026-12-15, 19:26, with build 163's phone run; 9.3 holds his words): 1 A, the big matchstick commands the path; 2 B, a ground on which the plane crashes. He asked whether the game has engines yet, since the throttles are meant to control those, and he hopes to rebuild, to charge his bands and to take off again when there is a ground. He stated the final look (4.1).
  - **Build 164**: the engine (9.2) and its first matchstick throttle (9.3). Claude put the engine before the rest of the UI and told Tony the order at the turn's start.
  - **The order from here** (told to Tony with build 164): 1. the ground under the cruise: a crash, the rebuild, the wind on the ground, and a take-off; 2. the big matchstick (the path, with the engine's pull from the trim), the margins' two bars, the dark mode and the icon with its compass; 3. props as parts, with the second prop on one side; 4. the spider equalizes first after a loss.
  - **Tony's answers to build 164's two questions** (2026-12-15, 20:20; 9.2 and 9.6 hold his words): 1 B, a prop that is off folds its blades back, with his rule on a prop's blades; 2 B, a wire and wheel gear first, and then the ground.
  - **Build 165**: the folded blades' drag (9.2), and the one hull's landing gear with its nose one bay shorter (9.6, 9.1). One mend on the way: the pin's first form held on the tail's flap and cracked its stick.
  - **The order from here** (told to Tony with build 165): 1. the ground under the cruise: the plane stands and rolls on its gear, a crash, the rebuild, the wind on the ground, and a take-off; 2. the big matchstick (the path, with the engine's pull from the trim), the margins' two bars, the dark mode and the icon with its compass; 3. props as parts, with the second prop on one side; 4. the spider equalizes first after a loss.
  - **Tony, 2026-12-15, 21:06** (after build 165's phone run, as Claude began the ground under the cruise): "I feel like we are forgetting the plane growing up."
  - **The drift** [Claude's account to Tony, before any rebuild]. His goal is one plane that grows from the least plane with one prop to beyond the big daddy (9.1). Today the growth is 84 parts: the one hull's wing from 0.38 m to 0.57 m, with one prop, one hull and one tail, and then it ends. At build 163 Claude parked the hull that grows with the wing (Claude's proposal). After Tony's message on the UI and his question on engines Claude put the growth third in the order, behind the ground and the UI. So builds 163, 164 and 165 gave the small plane a trim, an engine and a gear, and none made the plane grow further. The goal did not change. Claude's order did. No code for the ground was changed: Claude had only read the contacts' code.
  - **Claude's reading of the growing up, for Tony to correct**: the plane grows by hulls. A second hull comes on one side with its own prop and its own tail, the wing on that side is oddly big on the way, and the trim holds the plane. Then the other side grows, and so on, to five props and more and three tails or more.
  - **Asked of Tony**: which comes next. A (Claude's pick): the plane grows up, first to the second prop, and the ground comes after it. B: the ground first, as planned, and the growth right after it.
  - **Tony's answer** (2026-12-15, 21:11): "A".
  - **Build 166**: the plane of hulls (9.1), with the trim's bank (9.4), the level start (9.2) and the stall rule by zone (6); a prop pulls once its band spar is built (9.1); and the coarse correction takes no gradient from a gone joint (5). Two kernels changed: `restrict0` and `airJ` (14.4).
  - **The road of the growing up from here** [Claude's, told to Tony with build 166]: 1. each prop's own pull, and the engines trim the nose (the pull's line through the balance point; it needs a step input for each prop: rule 14.4), with the stall onset of the plane as it stands in the same phone test; 2. a joint's mass that follows its built sticks; 3. the prop as a part of its own; 4. hulls 4 and 5, and the windows when a hull grows into the box. The ground comes after step 1 unless Tony says otherwise. After the band spar (9.1, later in build 166) the right zone grows on one prop, so step 1 would help only the left zone, where two props pull. **Asked of Tony with build 166**: A (Claude's pick): the ground under the cruise next. B: step 1 first. **Tony, 2026-12-16, 07:08: "B."** So build 167 is step 1: each prop's own pull (9.2) and the engines in the trim (9.4). The stall onset of the plane as it stands waits. **Asked of Tony with build 167** (sent mid-turn, no answer yet): A (Claude's pick): the fins first, the engines past their free travel. B: the engines first, flat fins.
  - **Build 167**: each prop's own pull and the engines in the trim; and the panels hide (Tony, 2026-12-16, 07:08: "I've got two panels of metrics covering my page. Make them hideable."): a Hide panels button in the bottom row hides the metrics' panel at the top (`proc/perf.js`, which then draws nothing) and the status panel, and the page keeps that choice across visits (`localStorage`); the accept test's report has a Hide report button of its own, and a new report shows again.
  - **Tony, 2026-12-16, 08:48** (with build 167's phone report): "The cpu thread will generate small slices of valley in its spare time. For now do ground contact physics including a nosedive test on a flat floor. And the plane is meant to grow up to 5 props and the big fuselage. Do that first before the ground." So the order is: the five props (build 168), then the big fuselage, then the ground's contact with a nosedive test on a flat floor. The valley's slices come later, made by the CPU thread in its spare time.
  - **Build 168**: the plane grows to five props (9.1), the trim's yaw as one number (9.4), the props' pull in a kernel of its own (14.4), a flap spar's join (5.4), and the spider's order of new sticks (9.1). Three kernels changed and one is new (14.4). The growth flights found the last two: the spider cracked each new hull's tail while she built it, in builds 166 and 167 too.
  - **Asked of Tony with build 168** (sent mid-turn, no answer yet): the big fuselage is the crew box of the family's design (2 cells wide, 3 rows tall, the wing on its roof, 6 windows open to the top). A (Claude's pick): the box grows around the middle hull, with its keel as the box's spine, and the middle prop stays at the front. B: the middle hull comes off, and the box takes its place with the middle prop on the box's nose.
  - **Tony's answer** (2026-12-16, 10:42): "Let's try A. The small fuselage is meant to build smoothly into the large fuselage, as though the small fuselage were incomplete, the charachter seats sit exposed, and as the plane builds up the main fuselage should be extended and modified to become a proper crew compartment with windows. It's one plane constantly modified small to big, not one plane that becomes each next plane. We may need a modify-repair step that let's the spider push out walls and shift things side to side. Stop and think about it." Claude stopped and sent a note with no build, with an A/B question on how the spider moves a wall. **Tony, 11:12**: "A. You've got it, but while building the outer part, credit the sticks and paper, so that the spider doesn't have to run for parts while shifting out walls. I had figured to add a one step pop to speed modification over repairs. It doesn't need a motion, it's more like 5 repairs really fast. You're overthinking the second, We stay growing the one frame, we just need a modified state for the crew hull completion level. It's meant to be peeled down when needed for repairs or to extend a wing. The covering of the crew box is the lowest priority parts, they are removed first to repair a wing, before the other wing is shortened."
  - **Build 169**: the crew hull (9.1): the seats on the start plane, the box as the frame's last level with a window on each side open to the top, the web that leaves at that level, the spider's pops of 5 parts on credit and her takes (10.2), the trim's reference at the design's last level (9.4), and the accept test's flights after a take, which run until the joint goes (14.4). No kernel changed. The peel-down waits for the parts' count.
  - **Asked of Tony with build 169**: the start plane weighs 47.2 g in the step and 43.0 g in its parts, since a joint's mass is the design's (build 168: 41.7 g against 40.7 g). The box's half masses sit on the seats' joints. A (Claude's pick): a joint's mass follows its built parts next (the build and the take move a part's mass onto its joints and off them: a step change, so a phone run), and then the ground. B: the ground next, as planned, and the masses after it.
  - **Tony, 2026-12-16, 12:09** (with build 169's phone report): "A." (to "a joint's mass follows its built parts next, and then the ground"), and: "And your airplanes overall are ugly abominations kinda. The whole should be more contiguous, it feels like a plane on a plane on a plane with a camper van strapped on.  The tails should at least look connected." **Claude's drift**, shown to him at the turn's start: Claude read his "dual and more tail/fuselage" (2026-12-15, 13:02) and "at least three tails" (13:17) as whole hulls, each a copy of the one-hull plane with its own nose, tail and fin, hung under the wing on posts, and the big fuselage as a box around the middle keel. He meant one plane: one frame, with its tails joined and its cabin a part of the fuselage.
    - **What makes the sawtooth** [Claude's measure of the design]: each hull's tail is the one hull's own chevron (swept 72 mm in 142 mm, about 27 degrees), and it stands back with its hull (71 mm a hull under the swept wing). So the tails meet edge to edge across the span, but each outer tail's inner edge stands 72 mm ahead of its neighbour's edge. A tailplane with the wing's sweep (72 mm in 286 mm, about 14 degrees) passes through the middle of every hull's tail as it stands now.
    - **Corrected at build 171**: that measure was wrong. Each hull's tail was a flat rectangle with no sweep, and it stood back with its hull, 71 mm a hull. So the tails made a staircase across the span, not a sawtooth of chevrons. The "Now" panel of the plan views sent with build 170 drew chevrons too. Build 171's tailplane has the sweep (9.1).
  - **Asked of Tony with build 170** (sent at the turn's start, with plan views of the plane now, A and B): A (Claude's pick): one fuselage, four booms and one tailplane. The middle hull keeps its long nose, and the box tapers into it at both ends as its cabin. The four outer hulls become booms: a short nose with its prop just ahead of the wing, and the boom back to the tail. One tailplane runs from tip to tip with the wing's sweep, each hull's fin stands on it, and it grows out with each new hull as the wing does. The cost: the outer noses no longer weigh at the front, so the balance point moves back. B: the same tailplane and cabin, and the five hulls keep their long noses. Claude's order: build 170 the masses (Tony's A), build 171 the look, then the ground.
  - **Build 170**: a joint's mass follows its built parts (5.1; 14.4).
  - **Tony, 2026-12-16, 13:16** (with build 170's phone report): "A." (to the look: one fuselage with the cabin in it, four booms from short noses at the wing, and one tailplane).
  - **Build 171**: the one plane (9.1): four booms from short noses, one swept tailplane with every hull's fin on it, and the cabin's cones. The wing stands at 3 degrees, and a later hull's joints in the start plane's half span come with their hull. Three mends that its checks found: the stall onset of a tail panel (6), the spider's credit in ring order (10.2), and the accept test's wait for the GPU's generation after a throw (14.4). No kernel changed.
  - **The trim's start** [Claude's finding with build 171; not mended]. In the flight from ring 6 with the lever at 0.7 (107 to 123 mN on the one prop), 22 of 96 reads found no balance, in two stretches (slots 32 to 273 and 981 to 1244), and the trim that acted stayed. The solve at an attack starts cold: the design's speed, no bank, flat strips. On the plane at ring 6 with 122 mN, that start finds no balance at each attack from 5.8 to 8 degrees. From 9 degrees it finds one, and the search then ends at the front side's edge, 7.48 degrees, with the fins at 9.6 degrees. So a balance exists where the cold start finds none. The search tries its first attack and the design's, and then stops. Build 170's plane at ring 6 on the same pull finds its balance from every start. The same flight before the stall mend (6) had 22 such reads too.
  - **Asked of Tony with build 171**: A (Claude's pick): the trim's start next, as one change: the solve at an attack starts from the last balance's own state, and the search goes on over the design's attack when its first attacks find none. Then the ground. B: the ground next, as planned, and the trim's start after it.
  - **Tony, 2026-12-16, 14:31** (with build 171's phone report): "A." (the trim's start next, as one change, and then the ground).
  - **The reading changed** [Claude's trace, sent to Tony mid-turn]: the cause was narrower than the two pieces named in the question. The trim's cold start took the design's speed scaled by the weight alone: 1.90 m/s at ring 6, where 3.2 m/s holds the weight. From there the first round asked the fins for 28 degrees, and the next round's step left their reach. With the start at the speed at which the plane's own wing lifts its weight, the solve finds the balance in 3 rounds, from the design's attack too. So build 172 mends that start alone. The warm start from the last balance and the longer search would have covered a broken start.
  - **Build 172**: a balance's cold start at the speed that holds the weight (9.4). No kernel changed. The flight from ring 6 with the lever at 0.7: 96 reads, each with a balance (build 171: 22 without one), the heading within 14 degrees (build 171: -12 to +22). Next: the ground (Tony's order of 08:48).
  - **Tony, 2026-12-16, 15:02** (with build 172's phone report): "Maybe also a sitting still on the ground test too. All planes should bear their own weight when landed gently. I expect the tail pins will need to connect to more sticks." **Claude's reading**, sent at the turn's start: the ground build starts with tests on a flat floor, the sit test first (each plane set down gently on its gear must hold its own weight with no crack, at every size), and the nosedive after it. The big daddy has no gear, so the sit test runs on the matchstick plane's 32 sizes and on the one hull.
  - **Build 173**: the sit test (9.6) and the two mends of the gear that it found: one floor for every hull's gear, and the gear with its anchors in the growth. The pins hold as they are: their wires' glue came to 0.06 of its break bend at the most. The test also found that the contacts gain energy when the plane rocks on its wheels (9.6). No kernel changed.
  - **Asked of Tony with build 173**: the tail pins. The sit test says they hold (0.06 of the break bend), against Tony's expectation. A (Claude's pick): leave the pins as they are, and test them again in landings with speed once the contacts stop gaining energy. B: tie each pin to more sticks now. Claude's order: the contacts' energy next, then the nosedive.
  - **Tony, 2026-12-16, 16:10** (with build 173's phone report): "Double wheels is only necessary with a single engine. After that they should be single wheels below each engine rather than to the side. A." (A: the pins stay as they are, and a landing with speed tests them again once the contacts stop gaining energy.) **Claude's reading**, sent at the turn's start: when the second hull arrives, every hull gets one wheel straight under its own keel, in line with its prop, and the middle hull's two side wheels go. The spider takes them off, as she took off the web under the cabin. The pins stay, one under each hull's tail. Order: this gear change first (build 174), then the contacts' energy, then the nosedive.
  - **Build 174**: one wheel under each engine (9.6): the frame's level 2, at which the first hull's middle wheel comes and its side wheels leave (ring 7, with the second hull's wheel), the spider's takes at a level (10.2), the booms a bay longer for the balance (9.1), and the trim's reference without the parts that leave (9.4). No kernel changed. Next: the contacts' energy, then the nosedive.
  - **Tony, 2026-12-16, 17:16** (with build 174's phone report): "Continue" (the contacts' energy next, as announced). **Claude's reading**, sent at the turn's start: find where the energy comes from with the sit test at ring 4 on the CPU step, then mend it in the step on the CPU and the GPU. The check: rings 4 to 6 come to rest, and a rocking plane loses energy. The phone's accept test decides.
  - **The mend drifted, and came back** [Claude's own, before the build shipped]: the first mend ran every slot that touches by implicit Euler, a hit's substeps too. Tony ruled that step out for hits at build 117 ("I think euller is right out, we want a nice springy crunch around the poles"). So build 175 keeps BDF2 in a hit's substeps and runs implicit Euler only in the slots of h that touch.
  - **Build 175**: the ground's step (5.7): a slot of h that touches runs by implicit Euler. The contacts no longer gain energy, and at all 32 sizes the plane on the floor comes to rest (9.6). Two kernels changed (14.4). Next: the nosedive on a flat floor.
  - **Asked of Tony with build 175**: the ground's step. A (Claude's pick, in the build): implicit Euler only in a slot of h that touches (a plane that sits, rolls, rocks or lands slowly), and BDF2 in a hit's substeps, so a hit keeps its crunch. B: implicit Euler in every slot that touches, a hit's substeps too: one rule for the ground, and a hit loses some crunch (build 117's finding: in a hit implicit Euler's own damping took most of the plane's energy).
  - **Tony, 2026-12-16, 18:44**: "A. But consider takeoff." (A: implicit Euler only in a slot of h that touches, as build 175 has it.) **Claude's reading**: before the nosedive, find whether the plane can leave the floor at all. The study ran on the CPU step, with no build (9.6, Takeoff).
  - **Asked of Tony after the takeoff study**: how should the plane leave the ground at full lever? A (Claude's pick): the main legs about 33 mm longer, so that the keel stands at about 8.5 degrees on the gear. B: keep 4.8 degrees, and more pull at speed.
  - **Tony, 2026-12-16, 19:25**: "A." **Claude's reading**, sent at the turn's start: first the wheels roll (build 176): each wheel rolls along its hull with build 94's 0.08 and grips across it with 0.5, the tail's pin drags at half the frame's friction, every other contact keeps 0.5, and a wheel's rolling way comes from its joint's own turn. The check: a takeoff run on the CPU step, in which the start plane at full lever rolls to about 4.3 m/s and stays on the floor until build 177, and a GPU check with the plane on its wheels. Then the steeper stance (build 177), then the nosedive.
  - **Build 176**: the gear's friction (5.5): wheels that roll, and the pin's drag. The contacts' kernels changed (14.4), and the accept test checks the game's plane on its wheels. At full lever the start plane rolls to 4.25 m/s and stays on the floor, as planned. Next: the steeper stance (build 177).
  - **Asked of Tony with build 176**: build 94's wheel braked. Should a wheel's friction follow its engine? A (Claude's pick, in the build): no. Every wheel rolls at 0.08, whatever its engine does, as the physics has it. B: build 94's rule: a wheel under a running engine rolls at 0.03, and a wheel under a stopped engine brakes at 0.4, so a landed plane stops when its band runs down.
  - **Tony, 2026-12-16, 20:26**: "A." (no brakes: every wheel rolls at 0.08, whatever its engine does.) **Claude's reading**, sent at the turn's start: build 177 is the steeper stance. The main legs get longer, so the keel stands at about 8.5 degrees on the gear; the pins stay; every hull's gear stays on one floor. The check: a takeoff run at full lever on the CPU step, in which the start plane must leave the floor.
  - **The measurement against the plan** [Claude's own]: the stance alone does not lift the plane. With flat strips the tail comes up at about 1 s, and the plane rolls on its main wheels at 4.9 degrees and stays on the floor. With the trim's strips for full lever the tail stays near the floor, and the plane leaves it at 1.97 s at 4.35 m/s (9.6). The plan assumed that the plane keeps its stance in the roll; it keeps it only while the tail's strips hold the tail down.
  - **Build 177**: the gear's stance as the design's number (8.5 degrees), the legs from it (9.6). No kernel changed. With the trim's strips the start plane leaves the floor at full lever. Next: the nosedive on a flat floor.
  - **Tony, 2026-12-16, 21:23** (with build 177's phone report, no words): go on with the announced step. **Claude's reading**, sent at the turn's start: the phone holds builds 175 to 177; the nosedive next, a plane nose first into the floor at a glide's and a crash's speed with no catch on the CPU step, the start plane first, then the whole plane, and a GPU check of the hit's first slots if the CPU step holds.
  - **Tony, 2026-12-16, 21:25**: "Oh, when speed is over 7ish, we should start losing squares to overspeed." **Claude's reading**, sent mid-turn: a speed limit for the paper. Nothing does that today: the air pushes on the joints, not on the paper's glue, and with the glue's 30 J/m^2 the air's pressure alone would peel a square only near 120 m/s (the start plane flew level at 12 m/s for 1 s and lost no paper). So 7 m/s is a limit of its own, a new number and Tony's. Asked: A (Claude's pick): each glued paper edge gets its own speed limit by the glue's dice, and an edge peels when its square's own airspeed passes it; a square loose on every edge flies away. B: a rate past 7 m/s.
  - **Tony, 2026-12-16, 21:37**: "A. but it should be very gradual if we're scaling by glue dice, put critical fails down near 5. And calc each seam so all have to fail for it to fly away. Very spread out, maybe a global proc cap, like a few per second." **Claude's reading**, sent mid-turn: each seam's limit from the dice with a long low tail, the rare worst (critical fails) near 5 m/s and most holding to 7 m/s and past it; each seam fails on its own, and a square flies away only when all its seams have failed; a global cap of a few seams a second over the whole plane, Claude's number to pick and list. Overspeed is the build after the nosedive.
  - **Tony, 2026-12-16, 21:41**: "When the spider repairs stuff it should get new dice." **Claude's reading**, sent mid-turn: each part the spider builds back rolls fresh dice for its glue. Today a stick end's dice come from a hash of the stick and its end, so a repaired stick keeps its old roll. The hash will also take the part's build count, so each repair rolls anew and a replay rolls the same: the stick ends, and the seams' overspeed dice from the start. With overspeed.
  - **The finding of the nosedive** [Claude's own]: in the whole plane's 10 m/s nosedive a debris joint sank 119 mm under the floor, its push growing to 3.9 kN, and the run's energy grew from 11.6 J to 235 J: the sweep's Newton step for a lone joint pressed hard (5.7). Mended in the build: the sweep's secant step.
  - **Build 178**: the nosedive (9.6): `tools/dive_test.js`, a unit test, and the accept test's nosedive line; and the sweep's secant step (5.7), a kernel change. Next: overspeed, with new dice on repair.
  - **Asked of Tony with build 178**: should a stick snap under a push? A (Claude's pick): yes, at its Euler load, from the wood's stiffness and the stick's size and length (63 N with both ends free to turn, 250 N with both glued ends holding), with no new number. Then a 10 m/s nosedive crushes the nose, and hard hits snap more sticks. B: no, a stick holds any push, as today, and the glue stays the plane's weak link.
  - **Tony, 2026-12-16, 22:54** (with build 178's phone report): "Is inertia/momentum accounted across the sim? I can't see the breaks. A. 60N  Also I've got stale planes in tests and a bunch that just freeze my screen. And most disappointing, I can't see the crashes to determine how they've gone." **Claude's reading**, sent at the turn's start: yes, a spin keeps 99.9% of its angular momentum and a free part keeps its velocity; build 178's secant pass slowed the step from 13.2 to 18.1 ms, Claude's fault, mended first; A at 60 N: every stick and wire snaps when its push passes 60 N. Asked how Tony wants to watch the crashes. Claude read "stale planes" as old frames on the screen (corrected at 23:33).
  - **Tony, 2026-12-16, at the question**: "Ok so my understanding is that I do the gpu tests on my phone. So I'm meant to be doing all those tests while we monitor the performance and I'm meant to see the hits to judge the physics numbers." Then, 23:00: "So set me up to splat my planes right during the accept test. Hook the renderer into the tree crashes again. That stuff." 23:01: "And yeah the tests with no rendering are my freeze complaint." **Claude's reading**, sent mid-turn: every part of the accept test draws on the screen, the tree throws with the camera on the plane, a full splat in the game's own loop, and the lighter sweep for the pace.
  - **Tony, 2026-12-16, 23:08 to 23:14**: "We're not here to polish the tests to perfection btw. I just gotta see the crashes. That's the part of the game this whole project is meant to fix. Also, can we kill the time dilation on tests?" "From the tests" "Live." "We want the mechanism in, but it's choppy right now so part of removing the dilation helps me feel it out." "On my device there should be no need to record. If a cpu test is super slow, just show me the slideshow." **Claude's reading**: in the accept test's flights game time aims at real time, with no 0.6 and no slow motion at an impact (the clock's `real`); the game keeps both. Where the GPU cannot keep up, game time falls behind real time by the GPU's pace alone, and the report says how far. The checks against the CPU step show as a slideshow.
  - **Tony, 2026-12-16, 23:33**: "I see you took screenshots of the wing strike tests. Did you fix that outdated plane I hope" **Claude's reading, and the drift** (sent mid-turn): "stale planes" meant the big daddy, the outdated plane that the test planted for its flights since build 157, not old frames. Build 179 flies the matchstick plane in the whole accept test: the throws with the whole plane, the splats with the whole plane and the start plane, the checks on it, and the big daddy's numbers measured again or dropped.
  - **The finding of the floor's reach** [Claude's own, sent at 23:33]: a joint that bounces up finds no floor on its free path, and the solve drives it 37 mm into the floor in one slot (9.6). **Tony, 23:50**: "Well these tests are meant to test the ground. Seems like they're working." Not in build 179.
  - **Build 179**: the sweep's fourth length at the slide's turn, in place of the secant pass (5.7, a kernel change); the accept test on the screen, at real time, on the matchstick plane, with the splats (9.6, 14.4). Next: by Tony's answers to build 179's questions (the floor's reach, then the snap at 60 N and overspeed).
  - **Tony, 2026-12-17, 00:19** (with build 179's phone report): "A. there was a moment the camera vibrated on the tree crash test. The camera anchors should be eased so they can never do that." **Claude's reading**, sent at the turn's start: build 179's pace is back (99.8%); two lines failed (the tree hit's first slot on the phone, a point to look at; the part flight's window, a test's); build 180 mends the floor's reach (A), puts the camera's anchors on critically damped springs, and waits in the part flight for a lost joint's return.
  - **Build 180**: the floor's reach (5.5), the camera's springs (9.5), the part flight's window. Next: by Tony's answer on the tree hit's precision on the phone, then the snap at 60 N and overspeed.
  - **Asked of Tony with build 180**: the tree hit's coarse correction on the phone (14.4). A (Claude's pick): a build that reports each stage of the coarse correction on the phone (the cycle, the contacts' columns, their small system, the correction), to find the kernel that loses the digits. B: hold the hit check to the correction's own size, and let the phone's f32 stand.
  - **Tony, 2026-12-17, 01:40** (with build 180's phone report at 01:41): "C. Fix the terrible judder. It did a good job though, it flipped to the deceleration side. I think is that is the target behavior of the camera in a crash ..." (9.5 holds the whole message), and "Ask clarifying questions." **Claude's reading**, sent at the turn's start: the crash camera as a pole from the balance point, the slow motion back in the test's flights (the new eased one in, the old stretch at each substep out), and "C" sets the tree hit's precision aside for the judder first.
  - **Asked, and Tony's answers (01:57)**: which judder: "The camera shakes". How a crash decides on slow motion (A: count the real breaks, B: guess at the first contact from the hit's energy): "Do a fast approx solve of the one rank and decide the slowmo factor down to 15% time if we may lose 15 parts." The orbit's middle once the plane breaks up: "This is a bigger ask than you think: the damage attractors pull the camera close up to the destruction starting by wobbling to the inside of the rotation (hit left start left because the nose will go left, right opposite, and some vertically may be appropriate, so we might say in short answer "a point above/below the center of gravity that will yield a view of the destruction."" Where it settles: "Behind its motion".
  - **Tony, 02:00**: "Yeah this time we are doing rhe slowmo by changing the timestep, I think we had a different mechanism before. Idk though. Before it always dropped to 30fps at the same time and then it all felt weirdly choppy." **02:01**: "This brings slow motion back into the test's flights. At 23:08 you had me take time dilation out. I read it this way: the new eased slow motion goes in, and the old stretch at each substep stays out." (Claude's reading, confirmed.)
  - **Tony, 02:07**: "Hold up slowmo slots and what's this? The game runs at 60% real time. Make that able to smoothly scale to an arbitrary number. Make an options menu and put a double pip slider in there. Max is 120%, min is 3% the two pips define the bounds. Also add fixed 30 and 60fps options. I can't remember how many hz our physics sim goes." **Claude's answer**, sent mid-turn: 120 Hz of game time, a step split into as many as 128 substeps in a hit, a slot is one step that the GPU runs, the game at 60% since build 94. **Claude's reading of the pips**: the top pip is normal play's speed, the bottom pip the deepest slow motion, and the test's flights keep 100% as their top.
  - **Build 181**: the judder's mend (8.1, 9.5), the GPU's work in flight (14.2), the hit's slow motion by the time step from the one rank's guess (8.2), the crash camera (9.5), the options (3.5), and the summary's words for the hit, the plane's reach and the debris' reach (5.7). Next: Tony's phone run of it, then the tree hit's precision (build 180's question), the part flight's spider, the snap at 60 N and overspeed.
  - **Tony, 2026-12-17, 03:34** (with build 181's phone report): "B. Good first draft on the camera. It should smoothly swoop and look toward action as it passes. It went below the ground. It went too far back (yes I said keep stuff in frame. That's more if we've effectively stopped. The rota triggers too easy. Cinematic like a game trailer. A smooth spline with camera turns looking where the damage will be, before swinging around to rest. Like a drone camera video. Also squares should come of more in crashes. One test ran long slipping across the floor slowly so didn't detect as stopped. Continue." **Claude's reading**, sent at the turn's start: B for the guess (only the parts that a hit cuts off count, a crumple is lighter), the camera as a planned smooth path from each crash (a look toward the damage, never under the ground, the debris kept in view only once stopped, fewer orbits), the slow motion's least kind that made the splat's resting slots jitter, and the pace that fell to 30% on the phone.
  - **Asked, and Tony's answer**: more squares off in crashes, A (snaps free the paper), B (each seam gets its own dice, his 21:37 plan) or both: "Both".
  - **Build 182**: the cut's guess and the floor off a resting slot (8.2), the drone camera (9.5), the seams' dice (5.2), the slots a refresh from the GPU's time (14.2), and the finding on the crumpled plane's slide (5.5). Two mends in the accept test: its spin and kick checks read the summary's u32 words as floats (word 25's none, 0xFFFFFFFF, is a NaN), so build 181 said "finite no" with the right numbers; and a replay from a snapshot now puts the snapshot's newest summary back on the GPU, since the reaches read the slot before's balance point (build 181's replays differed in 1 or 2 words). Next: by Tony's answer and his phone run.
  - **Asked of Tony with build 182**: the next build. A (Claude's pick): the crumpled plane's slide (5.5): find where its weight goes and mend the push that the friction reads, so every crash ends at rest. B: overspeed first (squares off from about 7 m/s on the seams' dice, his plan of 21:25 and 21:37), with new dice at the spider's mend (21:41).
  - **Tony, 2026-12-17, 07:55** (with build 182's phone report): "A", build 182's A: the crumpled plane's slide (5.5).
  - **Tony, 08:08**: "Oh there was a wierd thing where the new camera takes a moment to settle. It might be that." (About the part's leave check, WRONG in build 182's run.) **Claude's answer**, sent mid-turn: yes. The follow view's velocity window reached back across the check's set, so the eye flew off the plane for the whole check (9.5).
  - **Build 183**: the end's rigid correction (5.5, 5.7: the crumpled plane rests on its springs with its whole weight, and the friction holds on its whole push), the floor's height from the place's high and low parts and the scene's numbers in f32 (5.5), and the follow view's window that stops at a set (9.5). A finding: the tree's contact heights still hold the f32 rounding of places (5.5).
  - **Asked of Tony with build 183**: the next build. A (Claude's pick): the tree hit's precision. The tree's contact heights from the places' high and low parts, as the floor's at build 183, then the coarse correction's stages in the hit's first slot (build 180's A) to find where its 32 um come from. B: the snap at 60 N (his A of 22:54), with the tree hit's check left WRONG for now.
  - **Tony, 2026-12-17, 10:43** (with build 183's phone report): "A.", build 183's A: the tree hit's precision (the tree's contact heights from the places' high and low parts, then the coarse correction's stages in the hit's first slot). **Claude's reading**, sent at the turn's start: those two steps; the pace and the part's leave line wait.
  - **Build 184**: the tree's contact heights from the places' high and low parts (5.5), the contact check's hit set 1 mm short of the arms by every stick (5.7), and the finding: no kernel loses digits, and the coarse correction pulls on the friction without its stiffness (5.7).
  - **Asked of Tony with build 184**: the next build. A (Claude's pick): mend the coarse correction's friction. On the CPU step, try both mends (no friction in its gradient, or the friction's stiffness within the cap of 16 columns) over a set of hits, keep the one that converges best with no energy rise, then build it on the GPU. B: the snap at 60 N first (his A of 22:54); the coarse correction's friction waits.
  - **Tony, 2026-12-17, 11:27** (with build 184's phone report): "A.", build 184's A: fix the coarse correction's friction (both mends over a set of hits on the CPU step, keep the one that settles best with no energy gain, then the GPU). **Claude's reading**, sent at the turn's start: those steps, from the same hit states (the three tree throws and the whole plane's splat), against a settled solve of each slot.
  - **Build 185**: the coarse correction holds each friction with its stiffness (5.7), and the parse check (`tools/parse_check.js`) flags a comment that holds a key with a list, a list's end or a dispatch (a comment set in a line's middle swallowed a kernel's entry at builds 182, 183 and 185).
  - **Asked of Tony with build 185**: the next build. A (Claude's pick): the snap at 60 N (his A of 22:54): every stick and wire snaps when its push passes 60 N. B: the part's leave line first: why the spider's parts bring back no gone joint within the check's window.
  - **Tony, 2026-12-17, 12:20** (with build 185's phone report): "A.", build 185's A: the snap at 60 N. **Claude's reading**, sent at the turn's start: a stick or a wire snaps when its push along its length passes 60 N, on the GPU and on the CPU step. First a mend of a step back that his report showed: from the wheels' third slot the coarse correction took shorter lengths than at build 184, as build 185 left the wheels' sliding frictions out; a friction that slides has almost no stiffness, so it can stay in, tried on the CPU step first.
  - **Build 186**: a stick or a wire snaps when its push along its length passes 60 N (5.2, 9.6); a friction that slides stays in the coarse correction's gradient when the cap has no room for it, and `wtan` waits on a storage barrier (5.7). The finding: debris slides on the floor (9.6).
  - **Asked of Tony with build 186**: the next build. A (Claude's pick): the end's rigid correction for each piece: each piece on its own takes its own shift and turn after the final sweep, as the main piece has since build 183, so debris slows by its friction from its first slot on the floor. B: the part's leave line first: why the spider's parts bring back no gone joint within the check's window.
  - **Tony, 2026-12-17, 13:36** (with build 186's phone report): "A.", build 186's A: the end's rigid correction for each piece. **Claude's reading**, sent at the turn's start: after the final sweep each loose piece takes its own shift and turn from its own sums, and its own length on its own line, so a loose piece slows by its friction from its first slot on the floor; the main piece keeps its correction as it is; the CPU step first, then the GPU.
  - **Build 187**: each piece of two joints or more takes its own rigid correction and its own length (5.7), the accept test's debris check (14.4), and two findings: a toppling piece spreads the coarse correction's f32 (5.7), and a lone joint skates (9.6).
  - **Asked of Tony with build 187**: the next build. A (Claude's pick): the lone joint that skates: find why a joint on its own lifts off the floor by under a micrometre every few slots, and mend it, so it slows by its whole friction. B: the part's leave line first.
  - **Tony, 2026-12-17, 14:30** (with build 187's phone report): "A.", build 187's A: the lone joint that skates. **Claude's reading**, sent at the turn's start: find why a joint on its own rises from the floor every few slots, mend the cause, and check that it slows by its full friction; the CPU step first, then the GPU. With it Claude named a cost that build 187 added: in free flight the rigid correction takes 0.35 ms a step (build 186: 0.03 ms), since each slot launches 901 workgroups three times, even when nothing touches. Claude mends it in the same build, as a separate item, unless Tony says no.
  - **Build 188**: each piece, a lone joint too, takes its own length on the coarse correction's line, so the plane's correction no longer carries a lone joint off the floor (5.7, 9.6), and the end's per-piece kernels launch a workgroup for 64 joints (5.7, 14.4).
  - **Asked of Tony with build 188**: the next build. A (Claude's pick): the part's leave line: find why the spider's 24 parts bring back none of the 424 gone joints in the check's window, and mend the cause. B: overspeed with new dice on repair first (Tony's calls of 2026-12-16, 21:25 to 21:41).
  - **Tony, 2026-12-17, 15:27** (with build 188's phone report): "The parts leave line? Is this what's causing my tails to stay crooked and the spider keeps repairing nothing or the same thing over and over at the tail?" **Claude's answer**: the same fault, which the line only shows: the mend's jolt (5.4). Asked with it: how should the spider mend a stick that stands far from its design angle? A (Claude's pick): she straightens the part as the glue sets (its glue starts where the stick stands, and its rest returns to the design's over a short time). B: the glue sets where the stick stands and keeps that angle.
  - **Tony, 2026-12-17, 15:45**: "A." **Claude's reading**, sent at the turn's start: at a mend each glued end of the stick gets a set, so its new glue starts at the angle where the stick stands, and the set shrinks to zero at a pace that Claude picks; if the load is too much for that stick, only its own glue cracks. The study on the CPU step (5.4) met the plan in part: no jolt and no cascade, but a part that twisted as a whole still cracks while it straightens. Claude built no page and asked again.
  - **Asked of Tony after the study**: how should the spider bring back a part that bent as a whole, such as the fin? A (Claude's pick): she rebuilds it. A damaged stick that stands too far off its design to hold (its bend past its glue's break bend, or pulled out past its grip) comes off, with the paper on it first. Once a joint loses all of its sticks, the join brings it back at its design place, as in the growth, so the part comes back straight. B: the glue sets where the stick stands and keeps that angle: no jolt and no new crack, but the part stays crooked until Home. C: the study as it stands: each mend starts with no jolt and straightens at a slow pace, the hull's mends hold, and a part that bent as a whole still cracks again while it straightens.
  - **Tony, 2026-12-17, 16:39**: "A." **Claude's reading**, sent at the turn's start: the rule is the step's own test: a damaged stick stands too far off its design to hold when, glued back at its design angle and length, one of its ends would bend past its break bend, its twist would pass that bend, its pull would pass its grip, or its push would pass 60 N. No new number. The GPU marks such sticks at each slot's end, and a mend of a marked stick does nothing, so no mend can jolt again, even if the spider's copy is old. The spider takes a marked stick off instead, after the paper squares glued on it. When a joint loses all of its sticks, it goes, and her usual order brings it back at its design place. She patches no paper onto a marked stick. A take costs her the walk and the part's own work time, and no load. The CPU step first on his tail case, then the GPU.
  - **Build 189**: the spider rebuilds a part that bent as a whole (5.4, 9.1): the mark 128, a build that does nothing on a marked stick, her takes with the paper first, and a new stick with the mark that waits.
  - **Asked of Tony with build 189**: the next build. A (Claude's pick): overspeed with new dice on repair (Tony's calls of 2026-12-16, 21:25 to 21:41). B: the debris that stays in view first: a part on the ground keeps its joints, so the spider cannot rebuild what it held.
  - **Tony, 2026-12-17, 20:52**, with build 189's phone run: "A." (overspeed with new dice for each build). **Claude's reading**, sent at the turn's start: the jolt is gone (6 parts whole, none cracked again), the view test passes, and the leave line fails on its net count, which build 190 splits. Each paper seam gets a speed limit of 7 m/s times its glue dice, so a critical seam at 5 m/s and the others from 5.25 to 8.75 m/s. The speed is the square's own airspeed. One seam at a time, at most 3 a second over the whole plane, the most past its limit first; a square flies away only when its last seam lets go. Only the plane's paper. Each part that the spider builds rolls new dice from a count of its builds that the hash reads, so a replay rolls the same; a count of 0 keeps the dice of before, and home keeps the counts. The off test uses the dice of the next build.
  - **Build 190**: overspeed and the new dice (5.2), the off test with the next build's dice (5.4), the leave line's count of the joints that came back apart from the joints that went, and a check of overspeed and the new dice on the GPU against the CPU step.
  - **Asked of Tony with build 190**: on the CPU step a 6 s dive to about 8.5 m/s let 14 seams go, all of them critical, and no square flew away: the 143 critical seams go first, so whole squares go only after about 50 s past 5 m/s. A (Claude's pick): the air's pull on a square is shared by the seams that still hold it, so each seam's limit falls with the square root of its square's held seams (3 of 4: 87%, 2: 71%, 1: 50%). No new number. The same dive then lost 3 squares and left 4 more with loose edges. The 81 flap strips (three seams and a free edge) go first, so a dive costs flap paper first. B: keep overspeed as built, and go on to the ground under the cruise.
  - **Tony, 2026-12-17, 21:55**, with build 190's phone run: "A." (the zip). **Claude's reading**, sent at the turn's start: the leave line failed because the spider spent all 20 parts in the window on paper (square 400 four times): the falling half flies past 5 m/s, overspeed peels a seam every 1/3 s, and she patches paper first. And a drift from his "over 7ish": as offered, a whole flap strip carries its load on 3 seams, so its critical seam holds only to 4.33 m/s and its weakest normal seam to 4.55 m/s; on the CPU step the start plane lost 4 strips in 10 s at full lever and 2 in a gentle turn. Asked: a whole strip like a whole square (Claude's pick) or weaker, as offered; and, for the build after this one, whether the spider skips paper that would peel again at once (Claude's pick) or keeps paper first.
  - **Tony, 2026-12-17, 22:08**: "Like a whole square" and "Skip paper that would peel".
  - **Build 191**: the zip (5.2), with a whole part's limit at 7 m/s times its dice, strips too; the overspeed line's fourth slot.
  - **Next, build 192** (Tony's answer of 22:08): the spider skips paper that would peel again at once, build 189's rule for paper: she leaves such a square, and builds sticks and joins first.
  - **Tony, 2026-12-17, 22:50**: build 191's phone run, with no words: the go for build 192, as the report of build 191 asked. **Claude's reading**, sent at the turn's start: the zip holds on his GPU; the leave line failed on the squares that left (a loose square that the zip took left the view: the clause should count the page's leaves of loose squares, mended in build 192) and on square 400, patched three times and peeled again each time. Build 192: a square that is not whole would peel again when one of its seams, patched now with the dice of its next build, would stand past its limit at its airspeed. The GPU marks such squares at each slot's end in a table of their own, which the spider reads with the marks; she leaves them and builds sticks and joins first, and returns to them once the plane slows. A patch of a marked square does nothing. The CPU step first, on the leave line's cut.
  - **Build 192**: the paper's flag (5.2, 9.1), the read when the flags' count changes, and the leave line's count of the loose squares that left.
  - **Asked of Tony with build 192**: the next build. A: the ground under the cruise. B: the pace first: each step takes 12.5 ms of the phone's GPU, so the game runs at 62% of its target.
  - **Tony, 2026-12-17, 23:17**, with build 192's phone run: "B." (the pace first). **Claude's reading**, sent at the turn's start: the run passed every line but the pace; the phone made 60 slots a second where the top pip asks 96, and for 96 at 60 fps a slot must cost about 8.5 ms (12.5 ms now: the sweeps 5.5 ms, the cycles 2.5, the air 1.1, the rest 3.4). Two findings, both mended without a change in the numbers: the sweep works out four lengths where one nearly always takes, and `airG` and `airK` read the air's table a row apart across their threads.
  - **Build 193**: the sweep's lengths one at a time (5.7), the air's table column by column (6), and the profile's sweep colors (14.4). The pace's next step follows the phone's profile.
  - **Tony, 2026-12-18, 00:03**: build 193's phone run, with no words. **Claude's reading**, sent at the turn's start: the GPU got faster (a step 10.45 ms in one pass, from 11.39; a sweep 1.12 ms a run, from 1.84), but the pace line stayed at 62.4%, since its flight waits at home, where the pacer's contact guess (the plane's reach, 0.90 m, about its balance point) meets the ground and the tree and allows one slot a refresh (14.2); Claude's reading at build 192 tied the 62% to the GPU's cost, and it was wrong. The sweep's colors run in rounds of about 8 workgroups (7 KB each in 32 KB a compute unit), and the column order did not help `airG` and `airK` (a read at a time, about 1.2 us each).
  - **Asked of Tony** (at the turn's start): how the pace line flies. "Fly the cruise" (Claude's pick): the pace line flies a cruise with the air, the game's own flight, and the guess's mend comes with the ground under the cruise. Or "Fix the guess now": each joint's own gap to the scene in the summary, and the pace line stays at home with no air. **Tony**: "Fly the cruise".
  - **Build 194**: the pace line flies a cruise (14.2, 14.4), the sweep's own 2 KB array (5.7), and `airG` and `airK` read eight panels at a time with the air's table in rows again (6).
  - **Tony, 2026-12-18, 00:41**: build 194's phone run, with no words: the go for the pace's next step, as build 194's report asked. **Claude's reading**, sent at the turn's start: the pace line reads the cruise now (73.4%, from 62.4%), the step fell to 9.52 ms in one pass and the air to 0.87 ms; the sweep's 2 KB array did not change its rounds, so its cost is the work in each workgroup; one round of the solve would save some 3.5 ms a slot, but the wing's first bend no longer rings, so the solve keeps two (5.7).
  - **Build 195**: `airG` and `airK` a workgroup a panel (6), and the profile's studies of the sweep and the cycle (5.7, 14.4).
  - **Tony, 2026-12-18, 06:13**: build 195's phone run, with no words: the go for the plan in build 195's report. **Claude's reading**, sent at the turn's start: the pace rose to 79.1% (1.27 slots a refresh). The study's numbers read about 1.8 times slow, since the profile built its pipelines in the middle of its timings and the GPU's clock fell, but their shares hold and point at the sweep's length passes (some 57% of a sweep). On the software GPU each sweep workgroup ran 2.7 passes in the cruise, not 1: the tries' steps were tiny, and the f32 rounding of the two totals hid their change, so the test fell at random. The mend takes each joint's energy change from the step itself (on the software GPU: 1.00 pass a workgroup). A slot costs about 11.2 ms in the flight, and the top pip needs about 8.6 ms.
  - **Build 196**: the sweep's tries on the energy change from the step, the blocks in 9 vec4s (5.7), and the profile's study pipelines first (14.4).
  - **Tony, 2026-12-18, 07:39**: build 196's phone run, with no words. **Claude's reading**, sent after his message of 07:45 below: the pace at 97.8% missed the 98% line by 0.2%, with the GPU's usual time a step at 8.49 ms (11.21 at build 195) and a sweep at 0.46 ms a run (1.15). The profile read about 1.3 times slow, since build 196 built the study's pipelines just before the timings. The part's leave check failed on its band, too narrow 3000 m up for f32, not on the game.
  - **Tony, 2026-12-18, 07:45**: "The game feels smooth. Switch our fail to a warn on the gpu time and let's move on. The camera plane overall needs to rotate about the COG slightly higher, and the slow mo fly by should be twice as long. Add a slider for impact time. The max zoom out is just twice as far from center. Add a min max silder for the camera in out travel extents."
  - **Asked of Tony** (with Claude's picks): which camera change "rotate about the COG slightly higher" means (a pivot above the COG, or the eye higher over the same pivot: 20 degrees for 15), and what the impact time slider sets (the slow motion's hold after the last hit, or the fly-by's length). **Tony**: "Both, and use 22.5 degrees." and "Both. It's separate ends of a double slider."
  - **Build 197**: the pace as a warning and the view check's band (14.4), the camera's pivot, its look down, the fly-by and its in and out (9.5), the impact time's and the camera's sliders (3.5), and the slow motion's real hold (8.2).
  - **Tony, 2026-12-18, 08:32**: "If you dont know next steps, it's time to consult the specs and notes against where we stand and offload us for clean context." **Claude's drift**: build 197's report asked him for the next step, and this plan held it: the ground under the cruise, queued since build 192, when he chose the pace first. **Claude's reading**, sent at once: the live structure, the air, the plane that grows, the spider, the gear and the floor's contacts, slow motion, the cameras, the options and the save are built. Of the minimum playable (2026-12-13), the growing plane is there and the woods are not. The cruise on the ground, the woods and the valley, the UI workover, the bands for each engine and the hamster, the birds, the paper phase and sound are not yet in the new code.
  - **Asked of Tony**: the ground under the cruise first (A, Claude's pick: the flight starts on the strip, lands and crashes on the ground, the spider rebuilds, the hamster winds, and the plane takes off again, and the trees then stand on that ground), or the woods first (B, in the air, as at build 153: "Minimum game doesn't even need ground"). **Tony**: "The ground first".
  - **The order from here**: the ground under the cruise (its cost on the phone first: a slot with 16 contacts took 23.7 ms at build 196, and the contact guess holds a refresh to one slot near the ground), then the woods, then the UI workover, then the bands for each engine and the hamster. `docs/FBF_handoff_b197.md` holds it, written again for a clean context, and the history of builds 174 to 197 is in `docs/record/FBF_history_b174_b197.md`.
  - **The road to the one plane** [Claude's plan after build 158, written before Tony's words of 15:12: where it says "stretch" or "shift", read one smooth growth; the design leads, and the engine learns each thing when the plane needs it]:
    1. The plane design phase, from Tony's call on the least plane: the generator's one-prop stretch, studied here (the trim, the lateral modes, flights on the CPU step), and then flown by Tony with today's growth.
    2. The second prop, which is the first shift of the plane's shape (by B: the booms and their tails come, and the keel's tail goes). It needs the spider's takes, a frame that holds both shapes, and a joint's mass that follows its built sticks.
    3. Size by size to the big daddy and past it. When the plane outgrows its frame, the engine takes a bigger frame in flight. The phone's pace sets how far that goes at full speed: the big daddy runs at 96% to 98% of game time in the Claude app (14.4).
    4. After a break she evens the plane out by parts that come off, and then she builds it back up.
  - **Next** [after build 157, before Tony's answers]: the growth past the one prop, by Tony's answer to call 1. Then the woods (trees in reach of a flight and their contacts, with no ground). The second half of "C" waits (the paper that still flies goes on flying when its square is mended: a slot of its own in the paper's table, in `papS`, `grwS` and the draw). The auto trim comes if Tony calls for it.

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's line 2528, "M0 The skeleton. [built in build 95] The particle engine ..."]

- **M1 The live structure.** The big daddy's frame from the growth generator (a port of `growBuild`), the solver, the breaks, the pieces and the contacts. Accept: the tests of 5.3 that need no air, and S3 and S4 within budget on the S20 Ultra.
  - The order after the solver's speed: the glue's loss, then contacts (the ground, and one tree with a fork, hit by a throw), then breaks, then pieces with the tree fork's test (5.3 test 3). [Tony, 2026-12-08: call A, a tree to hit before breaks]
  - The three proofs at the tree fork (5.5): barely, solid and fast throws in turn. Build 104: the contacts, with red marks on each glued end past its break bend. Build 105: the breaks make the crumples. Build 106: the pieces take the wings off. [Tony, at build 103] Build 104 broke the pace on the phone, so build 105 fixes the step's speed, and the breaks and the pieces come after it. Build 106 fixes the resting plane's drift. Build 107: the breaks, and each throw starts from the exact home (Tony's call 2A at build 106). Build 108: a snapped stick lets the tree through. Build 109: the accept test's contact check bounded by the GPU's own corrections (Tony's call 2A at build 108). Build 110: the paper tears past its strength (Tony's call 1A at build 108). Build 111: the paper peels off its sticks, and a snapped stick lets go of its paper (Tony at build 110). Build 112: the paper covers the outside of its faces and never tears (Tony at build 111). Build 113: the glue grips each end in pull, and a cracked end only pushes (Tony's calls 1B and 2A at build 112). Build 114: the rigid stop holds the friction, so a thrown plane stops. Build 115: the coarse levels of each slot's own step (Tony's call 2A at build 114). Build 116: a slack stick lies at its own length from its glued end (Tony's call 1A at build 114). Build 117: the frame logic allocates nothing (Tony's call A at build 116). Then Tony's target at build 117: a homemade plane of matchsticks, paper squares and hot glue, whose collisions break it apart cinematically, with no implicit Euler, a springy crunch, and the fast throw splitting both wings off while the fuselage carries on. Its order, one build each: the paper pulls only (build 118), the step (build 119: BDF2 in every slot, Tony's call B at build 118), the catch before the ground (build 120, Tony's call A at build 119: the tail and the fall added breaks to the impact test), hot glue's numbers and its own loss (build 121: a standard solid), the solve's convergence in a hit (build 122, Tony's call 1A at build 121), the pacer's way back to 60 fps and the contact check's places (build 123, Tony's call 2A at build 122), hot glue's loss spread over four relaxations and the bend test (build 124, his calls 2A and 3A at build 121), the logic's lag at the slower rates (build 125, Tony's call A at build 123), the glue's factor once a slot (build 126, with the short test on the software GPU: Tony at build 125, "You need shorter tests dude"), the ladder's slower rate for the draw only (build 127, Tony's call A at build 126), hot glue's two ways to break with the 6 cm fade (build 128: the tack of 0.05 N, Tony's call A at build 118, and the sever), the paper's grip from the glue's (build 129, Tony's call A at build 128), the three throws with the whip's break (Tony at build 129: the first stick after the contact breaks at both ends, 5.7's finding on where the wing breaks), and the pieces (Tony's notes at build 129, 5.4) [Tony, at build 117: A, the solve before the pieces]. Tony's call 1A (2026-12-11, after build 129): M1 rests here, and the air (M2) comes next with M3's controls and camera, so Tony can fly. The whip, the pieces and the speed return after that. His call 2A on the same day: a loose stick or square stays in the GPU engine (5.4). His call 3B on the same day: the air first, on the little box, before the camera that the player turns (9.5). Tony at build 121: "We can do the prototyping on the smaller planes and save the big sim for me on the actual gpu." The speed work comes after the pieces [Tony, at build 110: B]. His idea for it: "We can sleep stable segments of the wings/body if their neighbors are uniform. Basically we can interlace processing on half the cells most of the time and save a bunch over uniform areas."

- **M2 The air.** The lattice on the live structure, the props and the wind. Accept: every stage passes the flight tests of 9.1.
  - After build 129 (2026-12-11, Tony's call 3B: the air first, on the little box): the lattice's port with its mesh of one panel a square, the finding on build 94's mesh and the stages' balance, Tony's calls 1A and 2A on them, the frames with the strips and the generator's rule, the air on the CPU step, and the first glides of the three small stages there (section 6). Build 130: the page takes the new frames with the three throws (M1's references and the accept test's numbers again, for the new big daddy), and the GPU takes a square's free edge. Tony's phone gives the step's time for the bigger frame. Build 131: the air's kernels on the GPU, with the first glide (Tony's call A, 2026-12-11: section 6). [Tony, at build 130] "Even slower time is fine. We will have camera zooms later." So the speed work keeps its place after the air. Build 132: the flaps bend (the rest angle at the roots of a strip's spars, on the CPU step and on the GPU), a touch on a trailing edge flies the glide with the link of Tony's call 1A, and the ground's lines are lines, so they leave the pace alone. Build 133: build 132 broke on the phone where the plane met the tree or the catch (5.7), so the sweep takes build 131's air helpers again, and a glide follows a glide (Tony's call A at build 132). Build 134: build 133 failed the same way on the phone, so the reading of build 132's fault was wrong. The spars' flap words leave the links' kind words, and the kernels with contact code are build 131's again (5.7). Build 135: the phone's contacts stood again at build 134 (5.7), so the cruise comes (section 6): the glide starts 3000 m up with no ground in reach, the floor's picture follows the plane and the view stays behind its course (9.5), and the Home button ends the flight. Next, in the order of Tony's note at build 132 (9.3): the auto trim, then the pieces with the lattice's loss of lost paper and the double tap's cut, then the repairs and the spider's repairs. A whole plane gives the auto trim nothing to balance (9.4), so Claude asked Tony at build 135 if the pieces and the cut come before it. [Tony, at build 135] "A", "B. The hamster moving.", "Both" (9.4). Build 136: lost paper leaves the lattice (section 6), the first of the steps to the cut. From here, one change a build: the pieces (5.4: the search, the plane as the main piece, its body frame, and the panels of a part that left), then the double tap's cut (9.3), then the hamster's weight on the frame as he moves (10.1), then the auto trim against the damage and against that weight (9.4). The trim boxes, the props and the levers, and the camera that the player turns follow. Still to come in the air: the wind, and the air in the throws. [Tony, at build 136] "A.": that order stands (9.4). Build 137: the pieces on the GPU (5.4: the search, the plane as the heaviest piece, the summary and the body frame from its own joints, a part's panels out of the lattice, and a part's own air as flat plates). A finding there (5.7): the step still carries a part with the plane, and the plane's slow bends freeze once a part is away. Claude's question to Tony at build 137: the step's two fixes first, one a build (each piece's own rigid motion, then the coarse correction for the plane alone), and then the cut (A, Claude's recommendation), or the cut next on the step as it is (B). The rest of the order stands. [Tony, at build 137] He answered with an idea: the split bodies fly themselves together by a trim across the gap, and join again (5.4). It needs the step's first fix in every reading, so that fix is the next build. After it, in the idea's order: a near part stays in the lattice, each body keeps its bends, the cut, the trim for each body and across the gap, and the join. Claude asked Tony which join he means. [Tony, with build 137's reports] The spider's mechanism: it collapses the dead cells and pulls the points across the split together (5.4, 10.2). Build 138: each piece moves as its own body (5.7: the step's start and end carry every piece by its own rigid move). Next, one change a build: each body's slow bends after a split, a near part's place in the lattice, the double tap's cut, the trim for each body and across the gap, and the spider's join. The hamster's weight and the auto trim keep their places in that order (9.4). [Tony, as build 138 shipped] "Next after aero we build smoothly from small to big and and cut in half keeping trim compensated best and soonest it can be. You can change the plane through stages as desired, see prior specs. If missing detail, ask clarifying questions." The reading: the next goal after the air work in hand is one flight. The plane grows in the air from the small plane to the big one, a part at a time (9.1's growth, 5.4's parts). Then a cut splits it in half. The auto trim acts all the way, as well and as soon as it can (9.4). Claude may change the stages' shapes so that the growth is smooth. What that goal needs from the engine is in 5.7 (the note on a structure that changes). Claude's questions to Tony: if the cut in half goes through the body too, the growth's pace in that flight, and the following cam's angle (9.5). [Tony's answers, 2026-12-11] "1. A." The cut in half goes through the body too: every stick that crosses the cut's plane snaps, as the double tap's cut does at any place (9.3), and two halves fly apart. "2. Fast as the spider can build. You just test snapshots. The spider carries ten squares of paper, 20 matchsticks, and has spider glue with identical properties don't even code it." And: "Spider goes to nearest engine to resupply then continues building." (9.1, 10.2). "3. Behind and like 5 degrees turned but also looking forward and down slightly. Off center just enough to see the rudders." And: "We will do the little second camera at the top soon too." (9.5). Build 139: the following cam, with the touch's handles on their strips (9.3, 9.5). It changes no step kernel and no step data, so its accept test on the phone is build 138's test too. [Tony, at build 139] "Continue." Build 140: each body's own solver levels (5.7's second fix), built for the step and for the engine's data, with the game still on the design's levels. Claude's question with it: after a break the CPU must make new levels, from the marks and the pieces. The CPU reads them from the GPU when they change, and the new levels act a fixed time later (A, Claude's recommendation). Or the CPU reads nothing new, and only the changes that the CPU makes itself get new levels: the double tap's cut on a whole plane, growth and repairs (B). [Tony, at build 140] "A" and "Continue." Build 141: the double tap's cut (9.3). Build 140's report named a near part's lift as the next build. The cut came first, because it is Tony's own order at build 136 (the pieces, then the cut), and it lets him test each later step in play. It changes a step kernel's list and the step's data (a new kernel, and the step's words 38 and 39), so the phone's accept test decides it (14.4). Next, one change a build: the game's use of the levels by call A, a near part's place in the lattice, the trim for each body and across the gap, and the spider's join. In the first of them the CPU reads the marks and the pieces, and the same read gives the plane as it stands to the touch, the flaps and the following cam. Claude's question with build 141: what a double tap cuts. One chordwise plane through all that it crosses, from any tap (A, as built). Or the surface under the finger only, with a fin cut across its height, while a tap on the body cuts all that the plane crosses (B, Claude's recommendation). B can cut a tail's end or a fin alone, which A cannot. [Tony, at build 141] "A." The cut stays as built (9.3). He sent the phone's two runs of build 141 with it: only the pace failed (5.7). Build 142: the plane as it stands (5.4). The CPU reads the marks and the pieces at fixed steps after each search for the pieces ends, and the touch and the following cam use the plane's own joints. Build 141's report named the read and the levels together. They are two builds: the read with its two users first, because they show in play that it works, and the levels next on the same read. Next, one change a build: the game's use of the levels (5.7), a near part's place in the lattice, the trim for each body and across the gap, and the spider's join. Claude's question with build 142 (5.4's finding): which piece is the plane after a cut. The heaviest of the pieces that the cut made from the plane, so a part that left never becomes the plane again (A, Claude's recommendation). Or the plane is the heaviest piece of all, as now (B). With A, that small change comes first, then the levels. [Tony, at build 142] "The heaviest part, naturally. A." He sent the phone's two runs of build 142 with it: only the pace failed, and it ran in another browser (5.7). Build 143: the plane after a cut is the heaviest of the pieces that the cut made from the plane (5.4). Next: the game's use of the levels (5.7). [Tony, at build 143] "Continue." He sent the phone's two runs of build 143 with it: only the pace failed, and the pace was back in the same browser as build 142's runs (5.7). Build 144: the game's use of the levels (5.7). Each read of the structure asks for its levels, made in slices on the page's thread and taken at the step 360 steps after the read, with the steps waiting for them there if they are late. Home asks for the design's levels at the next step. A snapshot keeps their sources, and the engine's levels' buffers grow when new levels need more. Next, one change a build: a near part's place in the lattice, the trim for each body and across the gap, and the spider's join. [Tony, at build 144] "Continue." He sent the phone's two runs of build 144 with it: only the pace failed, and the levels in the game stood (5.7). A study for the near part (section 6) shows that a part keeps its lift only with a lattice of its own, and that the flow between the bodies is worth 12% to 21% of each one's lift within the first 10 to 30 cm. Claude's question with it: which air the bodies fly on after a split. One lattice for both while the part is within about 20 cm, then each body's own, with a jump in the lift at the switch (A). Each body on its own lattice from the cut, with no flow between them, 12% to 21% short of lift while near (B). Each body on its own lattice, and the flow between the bodies from their true places in each step, right at any distance, in two builds: B's lattices first, then the flow between them (C, Claude's recommendation). [Tony, after build 144] "C." Build 145: each body on its own lattice (section 6). Next: build 146, the flow between the bodies from their true places in each step. Then, one change a build: the trim for each body and across the gap, the spider's join, and the growth from small to big. [Tony, during build 145] Two notes on the look (4.1), and: "We should make a proper tree like organic tree like apples grow on generator. 94 had an ok one. We gotta translate the world into solids. I was gonna make the overworld just caligraphy strike skyline and trees and draw a little minimap witht he grab and rotate dynamic. Till we are close up. Then trees gain a second line and appear in the sim and the spider trim tries to avoid contact as we pass through branches. The spider should be on the paper plane phase. How far are we from slowly growing a plane from small to big as I fly it around big tree trunks? Ask clarifying questions as needed." Claude's answer and questions are in build 145's report and handoff. [Tony, after build 145, with the phone's two runs: only the pace failed] "Prioritize growth and beauty." To the questions: "1. Sure 1. But did we do the pieces and paper tumbling off screen and falling out of sim yet?" (the look first, 4.1; no: the pieces separate and fly on their own from build 137, but no piece leaves the step, and paper does not tumble away). "2." the paper plane is the folded letter sheet (7). "3." a torn square is a point with a sprite (4.1). "4. Both" (9.1). And: "I think we never did pieces. Maybe paper just isn't well visualized yet." "It's procedural plane time real soon. Let me know when it's time for fresh context." The camera's note is in 9.5, and the time's in 8.2. So the order: the look, then the growth (with the spider, and the pieces that leave the step), then the trees as solids and the branches. [Tony, after build 145] "We're in the middle of aero. Finish." Build 146: the flow between the bodies (section 6), which ends call C. Then the look. [Tony, during build 146] A note on the renderer's lines (4.1), and the free flight society's technical library to glance through before the growth's steps (9.1). [Tony, 2026-12-12, at the fresh context's start, with build 146's phone runs: only the pace failed (section 6)] He answered build 129's two questions again: "B. The pieces. I think the whip breaks already. It's fine if it just juggles. So finish air and pieces." And: "A. Till its offscreen then it disappears. The visual representation will curl and ripple smoothly." So the order changes: the pieces come before the rest of the look, and the whip gets no build (5.4). Build 147: the paper's picture (4.1). It is the look's first build, and the pieces need it first, because the page drew sticks only. Next, one change a build: a piece leaves the step when it leaves the picture, a loose square's own four corners with the air on them, loose sticks, and the air in the throws with the catch for the plane alone. Then the rest of the look, then the growth. Claude's three questions with build 147's report (Appendix B): what "finish air" holds, what a cut square does, and the parts' room. [Tony, 2026-12-12, with build 147's phone runs: only the pace failed, and the paper's picture stood (4.1, section 6)] "1. Weren't we just working on aero?" "2, they can flap with one stuck edge or more.b" "3. No it's to force the sim to smoothly accept changes a half second apart all the time." (5.4 holds the readings.) So a square flaps on one glued edge or more, and the parts' rule is a demand on the engine: a change each half second, all the time, with no stall (5.7). The order from here, as Claude offered it with these readings: paper that flaps (a square's loose corners, with the air on them), a piece's leave from the step when it leaves the screen (a loose square too), then the change each half second as a standing check with what it needs (the levels in turn with no stall at their act, each piece's sums by many threads, a part that joins in flight), then the air in the throws. Then the rest of the look. Build 148: paper that flaps (5.2's band, 5.4's flaps, 4.1's picture), with the cut squares' answer taken as the glue's seeded scatter until Tony says other. It leaves the frame's step as build 147's. Next, on Tony's word: a piece's leave from the step when it leaves the screen, with a loose square's own flight (call 2A). [Tony, 2026-12-12, with build 148's phone runs: only the pace failed, and the flaps stood (5.4, section 6)] "A": a loose square flies and leaves the step when it leaves the screen, and a cut part leaves the same way. It holds two changes, so it is two builds (5.4). Build 149: a loose square flies (5.4, 4.1). It leaves the frame's step as build 148's. Build 150: the leave off the screen, one mechanism for a loose square and for a cut part. Then, as offered before: the change each half second as a standing check with what it needs, loose sticks, and the air in the throws. One question went to Tony with build 149's report (Appendix B): a loose square's sway dies in a few seconds, and a flutter without end needs the air's own mass in its rule. [Tony, 2026-12-12, with build 149's phone runs: only the pace failed, and the loose squares stood (5.4, section 6)] "1. A.": the sway that dies is enough. Build 150: the leave off the screen (5.4), as its path from the picture to the step with a loose square on it. It leaves the frame's step as build 149's. Next: build 152, a cut part's leave on the same path, which changes step kernels. Then, as offered before: the change each half second as a standing check with what it needs, loose sticks, and the air in the throws. Build 150's report asks no question. It names Claude's two numbers for the leave, for Tony to judge: a grace of 1 s and a gap of half a second, both in game time. [Tony, 2026-12-12: "Continue", which he stopped, and then build 150's two phone reports with no words. The pace failed, and one new check: two leaves lay 57 and 58 steps apart in the log (5.4, section 6)] Build 151: the leaves keep their gap in the input log (5.4). It changes the sender and the log on the page, and no kernel. Next: build 152, a cut part's leave on the same path. [Tony, 2026-12-12, with build 151's phone runs: only the pace failed, and the leaves' gap held (5.4, section 6)] "Continue". Build 152: a part can leave the step (5.4). It is the step's half of a cut part's leave: a leave that names a piece holds its joints and hides them. It changes five step kernels and adds one. Next: build 153, the picture's half. The draw says when a part did not show, the page sends its leave, and the lattice lets the part go, so the pace after a cut returns.

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 2534 to 2544, 10 passages, from "M3 The pilot's tools. The controls, the camera, the levers, ..." to "the fold engine"]

- the lattice

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 2546 to 2560, 14 passages, from "the growth generator and its default family" to "the folds as hinged loose parts"]

### 17. Working agreements (Tony's rules)

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 2564 to 2568, 5 passages, from "Tony makes every design call. Ask explicit A/B questions with ..." to "Do not invent characters, and do not get ahead of ..."]

- Take Tony's pictures as pictures (his frog, 2026-12-15: "that was what is referred to as a metaphor"). Answer calmly ("Ok calm down man."): say the reading in a few lines, do one step, and report it.

- It is a crashing and building-back game (Tony, 2026-12-15: "It's not about stable half planes. It's about excitement."). Do not spend builds on a broken plane's steady flight. Do not overthink.

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 2571 to 2572, 2 passages, from "Deliver builds as downloadable files. Put the report in the ..." to "One change, one test, one report. Comments at the ends ..."]

- The accept test is where Tony sees the physics (2026-12-16, 23:00 to 23:14): every check shows on the screen, a slow check as a slideshow ("If a cpu test is super slow, just show me the slideshow"), the flights run at real time with no time dilation (the game keeps its own), live and never recorded, and the test flies the game's current plane, never an outdated one. The tests are not polished to perfection: "I just gotta see the crashes."

### Appendix A. Calls that later calls replaced

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's line 2577, "Each line gives the old call, then the call that ..."]

- **The end of a cruise in the valley.** Its stop ended the flight, and a touch started a new one (b199) → the rest is a part of the flight, and Home or the restart button ends it (Tony's A with the restart, 2026-12-18: b201, 9.6).

- **The hamster's fast wind's height.** The plane's middle within 0.25 m of the ground (b57, b94) → within 1 m (Tony, 2026-12-18, 16:03: "it's height was a little too low": b201, 9.6).

- **The catch in a cruise.** On from the throw until home in every flight but the splat (b119, b179) → off in a cruise down the valley, so the plane crashes on its ground (Tony's call 2B at build 163: b199, 4.7).

- **The rest line.** The middle's drift past 2 um or 2 um/s at home failed (b106) → it warns, and a joint's move past 5 um or a break still fails (Tony's call A, 2026-12-18: b199, 14.4).

- **The floor's height in the matchstick phase.** The floor follows the plane: flat while it holds altitude, and falling a little less steeply than it sinks when its bands run out (Tony, 2026-12-02: 4.4) → the ground stays fixed, mostly flat or falling as real terrain falls (Tony's "A, ish", 2026-12-18: 4.2).

- **The valley.** Build 94's corridor: a floor 12 to 25 m wide on a winding middle line, trees within 46 m of it, walls as a power of the distance, garages with a drop (b94: 4.2) → a great valley in a desert, carved by an equation with geological bits, with places that change its wall, a gravel road, and no end (Tony, 2026-12-18: 4.2, 4.7).

- **A wheel's contact.** At its axle: a drawn wheel sank 12 mm (b176) → at its rim, a radius out from its joint, with the stance counted at the rims (b198: 4.7).

- **The following cam's look down.** 15 degrees, Claude's "down slightly" (b139) → 22.5 degrees over a pivot above the balance point (Tony, 2026-12-18: b197, 9.5).

- **The crash camera's fly-by and its zoom out.** An orbit of 7 s, and the debris' view out to 3 times the following cam's distance (b182) → 14 s and twice, each a pip of its own slider (Tony, 2026-12-18: b197, 3.5 and 9.5).

- **The slow motion's hold.** 0.12 s of game time after the last hit (b181) → the impact time's low pip in real seconds, 0.8 s at the start (Tony's double slider: b197, 8.2).

- **The pace line's game time.** Under 98% of the target failed the pace line (b179) → it warns, and late frames and GPU waits still fail (Tony, 2026-12-18: b197, 14.4).

- **A hit's slow motion's guess.** The one rank's guess: the hit's energy buys glued sticks, and 15 of them take it to the bottom pip (b181) → the cut's guess: the parts that the hit would cut off count, and a crumple is lighter (Tony's B at build 181: b182, 8.2).

- **The crash camera.** A mass on a pole with inertia, which the hit's stop and the slow motion's ease swing round (b181) → a drone path that each crash plans: a wobble toward the hit and one orbit with the plane's turn for a deep crash, a swoop for a light one (Tony, 2026-12-17, 03:34: b182, 9.5).

- **The slots a refresh.** The GPU's work in flight, at costs learned from the answers' times (b181) → a credit from the GPU's own timestamps (b182, 14.2).

- **An impact's slow motion.** A substep takes a frame's slot as a step does, so game time slows by the substep's share (Tony's call 1A at build 104) → an eased slow motion that slows the time step itself, from a guess at the hit's loss at its first contact (Tony, 2026-12-17: b181, 8.2).

- **Game time's speed.** 60% of real time, fixed (b94); real time in the accept test's flights (b179) → a scale between the options' two pips, 3% to 120% (Tony, 2026-12-17: b181, 3.5).

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 2597 to 2645, 49 passages, from "The pitch. "More an endless runner than a plane-crash simulator" ..." to "The whip. A study, and then a build so that ..."]

- **A flight's start.** 20 m over the valley's floor, 120 m down the valley, along its axis (Claude's stand-in, build 199) → at rest on the gravel road under a tree's limb, near a house, with the band full and the throttle at standby (Tony's call A, 2026-12-18, 11:49: build 202, 4.7).

### Appendix B. Tony's specs still to come

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 2650 to 2662, 7 passages, from "Tony answered build 153's report at once, before a phone ..." to "Tony answered build 147's three questions on the same day ..."]

Tony answered build 144's question with "C." (6): each body flies on its own lattice, and the flow between the bodies comes from their true places in each step, in two builds (145 and 146). Tony answered build 145's four questions (16): the look first, the paper plane is the folded letter sheet, a torn square is a point with a sprite, and both the auto trim and the spider trim. Tony answered the question of build 146's place with "We're in the middle of aero. Finish.": it came before the look. Tony answered build 142's question with "A" (5.4): after a cut the plane is the heaviest of the pieces that the cut made from the plane. He answered build 141's question with "A" (9.3): a double tap cuts with one chordwise plane through all that it crosses. He answered build 140's question with "A" (5.7): the CPU reads the marks and the pieces from the GPU when they change. Tony answered build 138's three questions on the same day (16): the cut in half goes through the body too (9.3), the growth runs as fast as the spider can build (9.1), and the following cam stands behind the plane and about 5 degrees to a side (9.5). One thing waits for his word: what the little second camera at the top shows first (9.5). Tony answered what joins the bodies again in his idea at build 137: the spider's webs pull the points across the split together, and the dead cells collapse (5.4, 10.2). Tony answered the flaps' link and the visible trim effect at build 131 (9.3), and the touch cycle at build 132 (section 6's first glide). He answered the double tap's cut at build 133 (9.3), and the order of the next steps at builds 135 and 136 (9.4: the pieces and the cut, then the hamster's weight, then the auto trim against the damage and that weight). Two readings wait for his word: the parts' pace (5.4) and the spider's transfer (9.1). A call for M9: which number of the air the edge stripe's ripple reads (9.3). Build nothing that depends on these items until Tony sends them:

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's lines 2666 to 2671, 6 passages, from "the crew phase and its turrets" to "the dialog and story scenes at the landing places"]

- the castle

- [Word for word in `docs/record/FBF_handoff_b156_cut.md`: spec v1's line 2673, "the birds of tiers 3 and 4"]

## Part 3. The record of each build from build 203 on

### Build 203: band pickups and the pool of bands (2026-12-18 to 2026-12-22)

**Tony's words**

- 2026-12-18, 19:42, to build 202's question (A: the tunnels next, B: band pickups first): "B."
- 19:45: "When spinning the props are simplest with a slowly rotating S inscribed in a circle as one smooth brushstroke. When stooped the prop should be swept across brushstrokes per prop pair"
- 19:56, with build 202's phone log: "Rubber bands is a major ui element. Make a nice wobbly tan circle and put a total number inside /  built engines engines. Show both figures. Html/css. Bands are distributed evenly between engines alternating sides and recalculated on new engine or engine lost or bands gained.  losing the charge energy of the lost engine. Band pickups arrive with full energy and 10% of total capacity per pickup. Pickup sizes may vary up to 10. Stick pickups go up to 50. Paper pickups go up to 75.  Prop pickups go up to 16, one full prop. It looks like I forgot the test. Here."
- 20:10, with a sheet of 16 brush icons: "2,2 rubber bands 3,1 matchsticks 4,3 paper squares. And let's have a little magnet power on by default, coming near they will chase you accelerating."
- 2026-12-21, 08:01, in another session: "203 is already pickups. It delivers Tuesday."

**Claude's readings, sent to Tony the same evening, to correct**

- The props' strokes wait for the engine step and the brush. "Stooped" reads as stopped.
- The bands are one pool. The engines share one lever, so they share one charge. A new engine splits the bands again and leaves the charge as it is. A lost engine takes its share of the charge, and its bands stay in the pool, since the new words lose only the charge. The odd band's side waits for the engine step.
- The band pickups wear his gold band with their count. The magnet takes the place of the grab in flight.
- The stick, paper and prop pickups wait for the stock.

**Build 202 on the phone** (his run of 2026-12-19T01:37:53Z, 2712 s)

- FAIL on the levels in the game alone. The phone hid the page 6 times, 2414.9 s in all. That check runs its cruise until step 510 or 60 s, and its clock counted the hidden time, so it stopped at step 397, before its levels act at step 429. No levels acted, and the replay from the snapshot differed from that flight.
- The start line was right: at rest 2.50 m from the trunk's foot, its middle 0.157 m over the road at 0.000 m/s, then a roll of 19.06 m, off the ground 4.34 s after the throttle at 4.07 m/s, 1.12 m up at the end, no breaks. The valley line passed. The pace ran at 30 frames a second and 62.7% of game time, with the page hidden in it (the warning).
- The mend: every limit in the accept test counts only the time that the page shows (`vis`, from the page's log of each time hidden).

**What the build holds**

- The band pickups (5.6), the pool and the table of its level flight (9.2), the bands' circle (9.3), snapshot version 34 (16), and the start line's pickup (15.6). No kernel changed.

**Found on the way**

- The first pool started each cruise at 26 bands, while Home brings the plane back to its last size within seconds. On five engines a full pool of 26 bands holds level flight for 2.3 s, so a restart after a crash had no chance. Now Home and Restart keep the bands (Tony, 2026-12-15: "Rubber bands are generally not lost").
- The accept test's first take came before its step hook held a step to compare with, so the line said "NOT taken". It now waits for three steps first.
- The circle's first wobble moved its border's shape, and each mark had a CSS shadow: both draw on the page's thread. The wobble is transforms alone now, and the mark's dark edge is in its picture (15.4, the DOM HUD's rules).

**Checks here**: 125 of 125 unit tests. The start line on the software GPU (668 s): the plane held still for 1 s, rolled 19.07 m and left the ground 3.88 s after the throttle at 4.09 m/s, and a pickup of 3 bands took the pool from 26 to 29 bands and its charge from 41.42% to 57.39%, as due. The short test passed in 725 s.

**What the phone decides at build 203**: the start line goes on after its take-off and takes the nearest band pickup within 60 m as a tap does. The pool must gain its bands wound and 10% of its capacity in that step. The magnet and the engines' count send inputs in any cruise, so the pace's replay holds them too.

**Calls that later calls replaced**

- **A band pickup.** 10% of a full band to every prop (Tony, build 38) → 1 to 10 bands that join the pool wound, and 10% of the pool's capacity more, up to full (Tony, 2026-12-18, 19:56).
- **A lost engine's bands.** Half of them lost (Tony, build 57 and 2026-12-15) → its charge lost, its bands kept in the pool (Tony, 2026-12-18, 19:56, as Claude read it).
- **A pickup by flight.** A joint of the plane within 0.35 m of it (build 94's grab) → the magnet: one within 3 m chases the plane (Tony, 2026-12-18, 20:10).

### Build 204: the inventory, the stronger bands and the sets of the growth (2026-12-22)

**Tony's calls**

- 08:22, on the question of build 203's report (growth against bands) and on the push: "She builds beyond 2 engines when there is enough capacity for continuous flight with the hamster charging one. She builds the second engine right away, but never leaves it half finished, she waits till the parts are in inventory to put it up smoothly. The pulsing growth and flyability management interactions are a bit tricky.  The two prop plane will be a long stage, so it needs polish." And: "Yes we're meant to start using that repo and deploying the build as index.html so my tester can get it off github.io easy."
- 08:31, on Claude's reading with its numbers (680 bands for three engines, 1160 for four, 1760 for five, by build 82's rule and the hamster's 2% a second): "We need to make the bands stronger individually. That's ridiculous numbers."

**Claude's readings, told to Tony the same day**

- The rule for a further engine looks at the plane with that engine: she starts engine 3 when the bands carry three engines, the hamster on one of them.
- Parts count from now on. Sticks and paper come from pickups with his icons and sizes, and she builds and mends from them. A flight starts with a handful of each (his words of 2026-12-15).
- A band is 6.5 times as strong. The factor puts the two-prop plane's continuous flight at about 26 bands an engine, his goal of build 71. The first plane starts with 4 bands, which hold the energy of the old 26. One pickup in five holds bands, since each is worth more.
- The two-prop plane's polish is a build of its own, the next one, with the engine step's parts: on the rigid trim its fins need 12 and 17 degrees of their 20 with one engine down.

**Build 203 on the phone** (his run of 2026-12-22T14:27:04Z, 258 s): PASS, no errors, and the known warning on the rest line's drift. The start line's pickup of 3 bands took the pool from 26 to 29 bands and its charge from 41.33% to 57.31% (57.32% due). The pace: 30 fps, no late frames in 525, 100% of game time, 12.25 ms of GPU a frame.

**What the build holds**

- The pickups of three kinds (5.6), the inventory and the sets (9.1), the stronger bands and the bands of continuous flight (9.2), the inventory's counters (9.3), snapshot version 35 (16), and the start line's three pickups (15.6). No kernel changed, and the frame is the same.
- The repository gets each build from build 203 on, with the page as `index.html` (rule 18).

**Found on the way**

- The lab's loader (`tools/lab_load.js`) had no valley since build 202, so every lab flight stopped at its start. It loads the valley now.
- The first form of the sets held a set open once she had begun it. After a crash that tore the new engine off, she then built it again in bits as parts came. Now a set counts as begun when half its joints stand, and below that it waits for its parts.

**Checks here**: 132 of 132 unit tests. The start line on the software GPU: the plane held still for 1 s, rolled 19.56 m and left the ground 3.68 s after the throttle at 4.09 m/s. The spider built 26 parts from the handful, and then a pickup of 3 bands and one of 20 sticks came in one step: the pool from 4 to 7 bands and its charge from 30.75% to 70.35%, as due, and the inventory from 0 to 20 sticks. The short test passed in 851 s, with a lab flight beside it.

**The second engine in flight, on the CPU step** (`tools/fly_trim.js`, 20 bands an engine, a study's pilot that holds the height with the lever):

- At her own pace it takes 77 s. The wings stay within 7 degrees of level and nothing breaks. One engine carries 50 to 80 g meanwhile, with the lever near full from 45 s on, so the 20 bands are empty after about 70 s with no pickup.
- In a speed build it takes 3.4 s. The trim follows about a second late, so the plane banks up to 21 degrees and swings up to 90 degrees off its way. It flies straight again 2 s after the last part, on the old heading.

**Calls that later calls replaced**

- **Free parts.** "For now the bits are free and we're tuning the feel of it" (Tony, 2026-12-15) → the inventory (Tony, 2026-12-22, 08:22).
- **The growth's pace.** As fast as she can build, to the whole size (builds 156 to 203) → a set at a time, with its parts and its bands (Tony, 2026-12-22, 08:22).
- **A band's strength.** 0.5 J, an office band of 0.5 g (build 38's numbers on) → 3.25 J (Tony, 2026-12-22, 08:31).

### Build 205: the plane's forms (2026-12-22)

**Tony's call**

- 11:40, on build 204's report and its question on the two-prop plane's shape: "If go one step further and split half the crew cab, so two props is an equal balanced plane, which is then modified back down when more engines are added.  This patern can return for 4 props as well. The cabin is meant to go on and off between each engine upgrade. Generally the cab is on, except when it's been taken down to build a new engine."

**Claude's readings, told to Tony the same day, with the picture `docs/pictures/plane_forms_b205.png`**

- Each form is the same on both sides to the last stick. With two engines the plane's middle lies between the two hulls, and each hull has a long nose, open seats and one half of the cabin. With three engines the right hull becomes a boom, and the whole cabin stands on the middle hull. Four engines repeat the two, and five the three.
- The start plane with its one engine has no cabin.
- The cabin comes down before each engine from the third on, and goes up after it. From the third engine on she waits for the parts of the engine and of its cabin together, so the cabin comes down only when it can go up again.
- The wing is straight with raised, swept ends, because a wing that sweeps from the middle hull cannot be even about the middle between two hulls. The ends move out as the plane grows.

**What the build holds**

- The plane's forms, the split cabin, the straight wing with its moving ends, the fins of four rows, the modifications' pops both ways, and the form in the inventory's gates, the input log and the snapshots (9.1). Snapshot version 36 (16).
- The strips of the wing's two halves part at the middle of the wing that stands (9.3), and the auto trim, the lean and the link work about it (9.4).
- The stall onset of the plane as it stands, for each body (7).
- Each engine's size from the count of engines, and a lever that moves with a motor change, so the plane feels no jolt (9.2).
- A joint that goes with its last stick, a wider fit for a new stick between two joints that stand (6.4), and 8 free steps after a break in a speed build (9.1).
- The accept test on the whole plane in a frame of its own, then on the game's plane, with a line for the time of the game's own frame (15.6).

**Found on the way**

- **The plane with two engines stalled unevenly.** The stall onset came from the smallest plane that holds a panel, so the older half of the wing stalled 3 degrees later. The even plane flew with 1.5 degrees of strips against each other. With one onset for each body as it stands, its strips are flat.
- **The half cabins ask for more pull than one old engine had.** The two-engine plane with its cabin flies level on 314 mN, and an engine of build 204 gave at most some 200, so the rule of continuous flight had no answer. Each engine now follows the count of engines: with one idle, the others hold the plane with 10% to spare.
- **Holes that nothing closed.** The plane bends in flight, so two joints that stand are 0.2 to 1 mm off a new stick's length. Build 189's rule (a damaged stick may be 0.2 mm off) kept those sticks out for good. One of them was in the right hull's keel, so the second engine never pulled, and the side wheels never left.
- **A speed build lost its own frame.** Each part starts the pieces' search again, and in a speed build a part comes in every step, so no search ended. The old wing tip that she took off kept the plane's label and fell metres behind, and the plane's frame, its trim and its lean followed it. This fault is as old as the takes (build 158), and build 205 is the first with takes in its growth.
- **The lean wound itself up on the ground.** A plane that stands on its wheels cannot roll to the trim's bank, so while one side grew ahead the lean walked to 5.5 degrees and would bank the even plane at its take-off. The walk follows the speed's square now, and it goes back to 0 at rest.

**The growth in flight, on the CPU step** (`tools/fly_trim.js`, the pool of 40 bands, a study's manager that holds the lever at the least level pull)

- From one engine to two at her own pace: 105 s from the start plane. The height holds within 0.1 m/s, the wings stay within 9 degrees of level, and one stick cracks. While the second hull goes up on one engine, the fins take up to 12 of their 20 degrees and the wing's strips 10. The second engine pulls 87 s after the start.
- The two half cabins at her own pace: 6.5 s, with the wings level to 0.1 degree, no turn, and no drift to the side. The plane with two engines then flies level at 4.04 m/s with flat strips.
- In a speed build, from the start plane to two engines with the cabin: 11 s. The plane banks up to 10 degrees and turns up to 58 degrees off its way, and it flies straight again 2 s after the last part.
- From two engines to three in a speed build: the two halves of the cabin come down, the engine goes up on the left, and the whole cabin goes up on the middle hull, in 11 s. The plane banks up to 12 degrees meanwhile, no stick cracks, and then it flies level with flat strips.
- The speed build to two engines with the cabin at rest on a flat floor (`FLOOR=1`): the plane stands on its gear the whole time within 0.2 degrees of level, and nothing breaks.
- The take-off of the plane with two engines and its cabin from that floor, at full lever: it leaves the floor 2.5 s after the throttle, level to 0.1 degree, and flies on at 5.0 m/s just over it.

**In the page's own loop** (`tools/page_forms.js`, the software GPU): a speed build with every part in the inventory brought the start plane to two engines with the cabin in 1100 steps, with each part where that form's image has it and no stick damaged. Home brought the start plane back, and in the next cruise she built the same size again in 1000 steps.

**Checks here**: 138 of 138 unit tests. The growth's check on the GPU is right in every slot (within 0.16 um of the CPU step), the takes, the wing's split and a square that comes back among them. The short test passed in 1762 s, with lab flights beside it. The start line passed in 1292 s: the plane rolled 18.71 m, left the ground 3.87 s after the throttle at 3.92 m/s, and stood 2.96 m over the road at the end; a pickup of 3 bands took the pool from 4 to 7 bands and its charge from 30.11% to 69.96%, as due.

**Calls that later calls replaced**

- **The cabin of the plane with two engines.** One long hull with a boom beside it, and a cabin with five hulls alone (builds 169 to 204) → half a cabin on each of two equal hulls, and a cabin at every count from two on (Tony, 2026-12-22, 11:40).
- **The growth's direction.** Parts only join, but for the side wheels and the web under the cabin (builds 158 to 204) → the plane "is then modified back down when more engines are added" (Tony, 2026-12-22, 11:40).

### Build 206: the part limits' setting (2026-12-22)

**Tony's words**

- 16:07, after he flew build 205: "I've just got damaged under the 2 engine threshold.  There is nothing to repair the tail with. Take the engine down when it can't be repaired fully with what's on board." And: "You about nailed pace and band power. Good job."
- 16:10: "Put a setting in to toggle part count limits. It's a pain to actually collect them for testing."

**Claude's reading, told to Tony the same day**: the setting comes first, and the rule for the damaged plane is the next build. With the limits off, sticks and paper are free, the spider waits for no bands, and each new engine brings the bands that endless flight takes. With the limits on again his own counts come back, and the bands stay.

**What the build holds**: `O.limits` in `proc/opts.js` (On and Off in the options panel, which scrolls on a low screen), `S.all` in `proc/spider.js` (free parts), and the least bands of the pool in the engines' input (kind 14's y, `c[39]`; `proc/keeper.js`'s `pool`; `endless` in `proc/main.js`). The inputs' controls hold 40 words. No kernel changed.

**Checks here**: 139 of 139 unit tests, and the setting in the page: off, the counters show ∞ and the pool goes from 4 to 54 bands on one engine; on again, the inventory stands at 20 and 20 as before.

### Build 207: repairs with what is on board (2026-12-22)

**Tony's call**: 16:07, after he flew build 205 (whole in build 206's record): "There is nothing to repair the tail with. Take the engine down when it can't be repaired fully with what's on board."

**Claude's reading, sent to Tony before the work**: the rule of build 205 was too narrow. It looked at the second engine alone, and she stepped back only when that engine was gone. His rule looks at the whole plane. When a repair needs parts that are not on board, the cabin gives them first, its paper before its sticks (his call of 2026-12-16). When the cabin does not have enough, the last engine comes down, and its parts repair the rest. The engine goes up again when all of its parts are on board.

**Added to the reading while building** [Claude, from his words of 2026-12-16: "before the other wing is shortened"]: after the cabin and before the engine, the wing's two ends give their parts, the same on both sides. Without that step a plane with no cabin would lose its engine over a few broken sticks. The one-engine plane has the same help: its wing's ends repair its tail.

**What the build holds**: the rule in the spider's gates and the order in which she takes parts off (9.1), and a lost part in view that leaves for a repair (6.4). No kernel changed.

**Found on the way**

- A lost tail that lies in view kept its places for good (a limit since build 153), so no repair of it could begin on the ground, with parts or without. It disappears now when a repair needs its places, 5 s after it broke off.
- The squares of a lost part counted as whole, so the count of the paper that a repair needs was too small.
- The first form of the rule moved single parts to and fro: with one stick at hand she put a square back on the wing's end, and took it off again for the next stick. The core has the first claim now, and the ends and the cabin get only what it does not need.
- With nothing in the inventory she took a hull bay's bent long sticks off one after the other, with no stick to put back, and the plane's nose with its prop fell off (the start plane at rest on the floor, its wing cut at 0.17 m). Now each bent stick comes off when the stick for its place is at hand, and its place gets that stick before the next one comes off.

**Found in the solve, for the next build**: three faults that break a plane which already lies damaged on the ground. They are older than this build.

- After a break the solve's correction for long shapes (its coarse levels) still joins the lost part to the plane, until the new levels act 3 s later. When the lost part has fallen some 40 mm, the plane's own correction is refused at every length. The standing plane then sags, and its legs crack.
- The coarse correction takes 16 contacts at the most, in the joints' order. A lost part that lies on the ground can fill all 16, so the plane's own wheels get none.
- A joint that she builds under the ground is pushed out at 16 m/s. A plane that leaned on a broken leg flew off the floor at 3.5 m/s when its wheel came back.

**The repairs in the lab**, on the CPU step with an empty inventory:

- The tail's end of both hulls breaks off on the floor, with two engines and no cabin: the engine comes down, and the plane with one engine stands whole and level on its gear, with nothing new broken. At her own pace it takes 36 s in her plan, with 229 sticks and 81 squares over.
- The same loss with the cabin up: the cabin gives 109 sticks and 46 squares, and both engines stay.
- The right wing's end cut off in flight, with no cabin: both engines stay. The left end gives 30 parts, the wing's strips go from 17 degrees to 8 while she repairs, and the plane keeps its height.

**In the page's own loop** (the software GPU, the start plane at rest on the road with its parts built, the right wing cut off at 0.17 m, nothing in the inventory): the wing's left end gave its parts, the counter named it, the lost part left 5 s after its loss, and no error came. But the plane broke up while she worked, by the first two faults of the solve above: 201 joints after the cut, 152 four seconds later.

**Checks here**: 143 of 143 unit tests. No kernel changed, so the GPU's short test did not run again.

**Calls that later calls replaced**

- **An engine that is damaged.** One that stands by half is mended as the parts come (Claude, build 204) → the whole plane is repaired with what is on board, or the engine comes down (Tony, 2026-12-22, 16:07).

### Build 208: the view stays on the plane in a crash (2026-12-22)

**Tony's words**

- 18:23, while Claude worked on the solve's faults: "What trouble are you having here? You've been at something for ages." And: "That long stiffness, what do you mean it loses stiffness for 3s?" Then he stopped that work.
- 18:57: "I see the structure of the problem. And we will repair it in new context. The problem is those long bits on the cpu. That's meant to be figured on gpu. The plane is meant to be like a state machine in a dumb way, don't get excited. Ask clarifying questions before we schedulethe changes. The plane should have all those solves built into it.  The structure is easy. We can calculate and know loads across it as it's "built" or "toggled on" such that we know where the loads reach, and can solve it with just one extra step.  It sounds like we have a bunch of points with interactions on their neighbors that travel out in a wave each pass. Like, am I wrong that we should be able to solve force propagation in our media like a distance shader? I might be." And: "Also, right now it gets all choppy when I crash into stuff. like the viewport moves on then the plane catches up or similar judder. I was in some of the farther terrain, so it might be a non flat ground contacr issue. Once, the viewport followed a single square while the plane flew on."
- 20:11: "A. Tentatively. "A crash must cost much less is a dangerous statement to give fresh context. This sounds dangerously like "rebuild the entire physics engine" rather than just optimizing how and where the solves work. Maybe we should continue here. I'm not trying to collapse what we have. I'm trying to integrate the expensive part the cpu is doing into what the GPU is doing.  As it is the timescale of the desirable ripple effect is too fast to observe anyway. Things are a little more rigid than I expect, no flex of the superstructure before parts start to break." And: "I think the correct solve for the ground is to "float" the plane when it's mostly stopped and engines below takeoff threshold. Those legs are made of springy wire. So is the tail pin. It's meant to have that little bounce. Just float me up on the landing gear ghosts when they're missing so things can build clean from stopped. Moving, the air does it naturally."
- 21:04, his answers: "1. . Yep.  The plane on its belly will lift when you turn all the engines off. And the wire is glued with all the segments through the line it's connected. 2.A. 3. C. The spider builds a crane nearby, lifts and winches it over, then it floats after settling and repairs begin. 4. The current visible throttle is the collective throttle. It's center detent, yes. It's meant to hold enough thrust/speed for stable level flight. Higher trends us up. Lower trends us down.  It should work together with the auto trim, not against.  I think the flex I'm complaining is missing might be a contributing factor to my impression the trim is wrong at speed, I bet the body is flexing. 5. I think it's mostly I'm misattributing trim errors to correct flex effects its right just we built a stiffer plane because we needed to. In crashes the damping is probably still too high, there is no wiggle and come to rest." And: "Is there a good reason the plane needs this whole split fuselage? Can't the tail pylons come out of the back of the wing? Then we can put wheels on just the fuselages, two split on one fuselage." And: "Also. When the engine is ready, it should be a player decision to build it unless super build is activated, then it builds to extents it activates till lost. That makes the repair a super heal that grows us larger and forces the spider to work the plane back smoothly because the spider doesn't get new parts from inventory when oversize. It must scavenge the plane down as bits go, and stow sticks that can't be papered."
- 21:50, on Claude's drawing of the two layouts: "No no, the two and four split fuselages are fuselages with wheels. The other parts move the tail up. The actual tail rudder part carry the tail elevators to their current heigth and the gear pins to those tail keels."
- 21:54, with a sketch of the plane from the side, its control surfaces in red: "Like this profile yhe co trol surface marked in red. Sorry is squiggly. Ask clarifying questions." 21:56: "Yeah don't worry about that image too much you understood while I was drawing."
- 22:24 to 22:26, on Claude's picture of the new layout: "No don't take the colors up. We have a whole spec about the look at this point. 1. A. Basically turn the tail upside down. The rear elevator stays tge same size and position. The rudder will need to shore up sticks to brace out the load." Then: "Yeah the illustration is coresct. I liked the pushed back tail with a little sweep on the wing." And: "The props tucked against the wing was desirable. The prop boom extends through the wing and back to the rudder."

**The scope of the solver's work, agreed the same day** (his "1. . Yep." to Claude's text): only the coarse correction changes. Its blocks become fixed ones, and the GPU adds up their stiffness from the parts that are on, inside the step that it already runs, so the CPU's job goes. The joints, sticks, glue, breaks, paper, contacts, air and the time step stay as they are. The proof comes first, on the small plane in the lab: the same crash must break about the same parts as today, and if it does not, Claude stops and shows Tony. A lower cost of a crash is no goal of its own.

**The judder's cause**, from a model of the frame loop with the game's own clock, pacer and camera and the phone's times (7.3 ms a step in the air, 20 ms with contacts):

- The page made the view from a guess: the newest summary's place, moved on by its age. In a hit the steps on their way are up to 32 times shorter than the page knows, so the guess ran 0.16 m past the plane in 80 ms. Then the spring held the view there for seconds, because the spring runs in game time, and game time nearly stands in a hit. The plane crept after it. After a stop at 5 m/s the view stood up to 0.23 m past the plane, and more than 30 mm for 3.3 s.
- A lost part's contact took the plane's speed as its own. So a square that only lay on the ground made every step of the plane a short one, and it was the hit that the camera turned to: "the viewport followed a single square while the plane flew on".

**What the build holds**

- The plane's place in the view comes from the GPU (`aimC` in `render/draw.wgsl`), from the two steps that the frame draws. In the model the view stands at most 0.08 m past the plane after the same stop, and more than 30 mm for 0.6 s.
- The page's own spring takes each step's own place and time, and it is three times as stiff (24 rad/s of game time, from 8), since the place needs less smoothing now.
- The hit in the summary, the slow motion's hold and the breaks that hold it are the plane's own. A lost part's contact sets short steps by its own speed alone.
- The look at a hit ends as the plane flies on from it. Before, it stayed on the hit's place for up to 10 s.
- The mends of the solve that build 207 found, on the GPU and on the CPU step: a part that broke off takes no part in the plane's coarse correction while the old levels still hold it with the plane, it has a start point of its own, the plane's own contacts come first of the 16, a part that left the step touches nothing, and the ground lets a joint that she built under it pass, where it threw the plane into the air at 16 m/s. Claude's leg that comes up through the ground was built and dropped: Tony's float takes its place.

**Found on the way, for the solver's work**: in a hit the game time nearly stands (about 1% of real time in the model), because each step of h / 32 costs 20 ms. In a nosedive of the small plane (5 m/s, 45 degrees, five speeds a few cm/s apart), the steps of h / 32 and shorter give the same crash with no coarse correction (104 to 108 broken ends against 102 to 111), but the steps of h / 16 and longer need it (19 to 23 broken ends without it, and a solve with three times the rounds gives 110 to 120).

**Checks here**: 146 of 146 unit tests, three of them new (the view in a hit, the look that leaves a hit, and a lost part on the ground that sets no short step: build 207's code fails the last one with 6 short steps of 6). On the GPU: the aim stands within 0.027 mm of the same spring in f64 through a made-up hit, and in the game's own cruise the plane stands in the view where the page has it. The short test ran in 1180 s. Its checks of the hit, the nosedive, the debris, the pieces and the growth failed on their own code (a read buffer for the solve's numbers was too small, the contacts' word now holds the breaks too, and one check expected the old levels to refuse the plane's correction). With those mended, each of them is right, within 5 um of the CPU step in every slot. In the page's own loop (the software GPU), build 207's test again: the start plane at rest on the road, its right wing cut off beside it, and nothing in the inventory. The plane still stands whole 4 s later, with 201 joints of 201. With build 207 it fell apart to 152. What only the phone can show: whether the judder is gone.

**Calls that later calls replaced**

- **The leg that comes up through the ground** (Claude, the plan of build 207) → the float (Tony, 2026-12-22, 20:11 and 21:04).
- **A wire that snaps at 60 N as a stick does** (Tony, 2026-12-16, 22:54: "A. 60N", for sticks and wires alike) → springy wire that bends and springs back (Tony, 2026-12-22, 20:11).
- **Each hull a whole fuselage with its gear** (builds 166 to 208) → fuselages with wheels in the middle, and engines on the wing with a pylon behind them (Tony, 2026-12-22, 21:04 to 22:26).
- **A new engine goes up by itself when its parts and its bands are on board** (Tony, 2026-12-22, 08:22) → the player decides (Tony, 2026-12-22, 21:04).

### Build 209: the new fuselages, the booms and the tail (2026-12-23)

**Tony's calls**: his words of 2026-12-22, 21:04 to 22:26, are in build 208's record. With them:

- 22:33, on the seats beside the keel in Claude's picture: "Oh lose the seats or whatever. The characters will sit in tge lower covered fuselage squares. The bits inside tge middle breaking the inside line there are not needed."

**The reading that he confirmed** (22:24 to 22:26), with the picture `docs/pictures/new_layout_draft.png`: with two and with four engines two fuselages stand in the middle, each with its half cabin, its engine at its nose and one wheel. With one, three and five engines one fuselage has the whole cabin and both wheels. A fuselage ends at the wing's back edge. An engine on the wing has no fuselage and no wheel: its prop stands close to the wing, and one straight boom goes from it through the wing and back to the rudder. The tail is upside down: the rudder part hangs from the boom to a tail keel, and the tail keel carries the elevators, where they were, and the pin.

**What the build holds**

- The nine forms with the new parts (9.1, the picture `docs/pictures/plane_forms_b209.png`, drawn from the game's own frame). The frame has 1064 joints, 2320 sticks and 810 squares (1074, 2257 and 852 at build 208). The last form weighs 203 g.
- The place to the right of the middle changes between a fuselage and an engine on the wing. One rule says when a part comes off: what takes its place stands first. So no engine stops in a change, and two wheels or more stand at every moment. The spider's price of an engine is the most that is out of the inventory at one time.
- The motors are matched to each count of engines (9.2), and the design's own flight is the level flight at the front side's edge of the lattice's lift (9.4).
- Claude's new numbers: a prop weighs 2 g (0.5 g before), the wing stands at 3 degrees to the keels, a boom's prop stands 2 bays and a hub ahead of the wing, the rudder part stands two rows over its boom, and the growth's pace for the parts behind the wing (`PACE`: 0.7 for the booms, 0.85 for the tails).

**Found on the way**

- **The tail's weight.** Behind each engine on the wing hang a rudder, a tail keel and a share of the tailplane, and ahead of the wing stands only a short nose. With a prop of 0.5 g the wide planes had their balance point too far back. A real balsa prop of 0.35 m weighs about 2 g, and with that weight, a short nose and the cabin ahead of the wing the margins of all nine forms lie between 0.05 and 0.33.
- **The trim needed more than its reach.** With the old order of the parts the long tail came before the wing around it, and on the way to the second engine the trim needed 1.5 times its reach. With the new pace it needs 1.02 times, for 2.5 s, and the second engine pulls 20 s sooner.
- **The design's own flight stood near the stall.** The whole plane with flat strips flies at 11 degrees and swings up and down there. The trim took this attack as its goal, so a lopsided plane flew too slow, with its strips past their free travel. The goal is the front side's edge now (7 degrees), and the accept test's glides start with the trim's strips.
- **A landing cracked the pin's three wires at once**, because all three held on to one line. The third wire goes up to the elevators' back spar now, and a touch at 1 m/s cracks nothing.
- **A hard nose-first landing cracked the ties between the wing's back spar and the pylon** (32 ends). With a square on each side of the fuselage's last bay the start plane cracks 15 ends, 14 of them in the tail keel, by the tail's slap on its stiff pin. Build 208's plane cracked 2, because its papered keel ran through to the tail. The two-engine plane with its cabin cracks 53 (6 before). Whole cross sticks in the tail keel did not help, so they are not in. The springy wire of the next build is meant to take the slap.

**The lab's flights** (the CPU step)

- From the start plane to two engines at her own pace: 92 s, with the wings within 6 degrees of level, a loss of height of about 1 m, and no broken end (105 s, 9 degrees and one end at build 205).
- A speed build in flight from two engines with the cabin to three, four and five: no broken end, and at most 5 degrees of roll.
- Full pulls on the tail and on the fins of the two-engine plane, with a dive to 8.2 m/s and out of it: no broken end.
- One engine of two stopped, the cabin up, at full lever on half a charge: the plane holds its way within 2 degrees with its wings 4.5 degrees down to one side, and it sinks 0.42 m/s (build 208's plane turned 7 degrees a second and sank 0.49 m/s).
- At rest on the floor in a speed build from three engines to five: the wheels change places with no broken end. At the end the second fuselage's wheel stands a hair over the floor, which is the float's work.

**Checks here**: 148 of 148 unit tests, two of them new (the change of the right place, and the price of an engine). The short test on the software GPU ran in 1505 s, with a lab flight beside it: every slot of the GPU within 0.6 um of the CPU step, and no page error. Three of its checks failed on their own rules: the pieces (the levels' bend measured against a bend near 0), the bumps (the f32 of a wheel's place over an edge of the mesh) and the trim (it asked for flat strips on the whole plane). With those rules mended each of the three is right, run alone. The accept test's glide of the whole plane on the GPU, from 10 m with the trim's strips: 3.25 m/s, 1 in 4.99, no swing and nothing broken (the rigid trim says 3.28 m/s and 1 in 4.94). In the page's own loop (`tools/page_forms.js`, the software GPU), a speed build with every part in the inventory brought the start plane by two engines to three with the whole cabin in 2680 steps, each part where that form's image has it and no stick damaged.

**What the numbers say about the engines**: three to five engines need 8 to 17% less power for level flight than build 208's planes, because the long noses are gone. The two-engine plane with its cabin needs 6% more pull (6 g heavier at the same glide).

**Calls that later calls replaced**

- **Each hull a whole fuselage with its gear and its long nose** (builds 166 to 208) → one or two fuselages in the middle, and the other engines on the wing (Tony, 2026-12-22, 21:04 to 22:26).
- **A keel that runs through to the tail, with the fin on top** (builds 159 to 208) → a boom, and a rudder part that hangs from it to the tail keel (Tony, 2026-12-22, 22:24).
- **Open seats beside the keel, in the cabin's place** (Tony, 2026-12-16: "the charachter seats sit exposed") → no seats: the crew sits in the covered squares (Tony, 2026-12-22, 22:33).
- **A prop of 0.5 g** (build 94's number) → 2 g for the game's plane (Claude, at this build).

### Build 210: the tail's paper on top (2026-12-23)

**Found by Claude** in the picture of that last run: the tailplane showed its bare sticks from above. The rule that picks each square's outside (build 111: the side where a line from the square meets no other paper) saw the pylon's paper over the tailplane, so it took the tail's underside for the outside. On build 208's plane the closed keel lay under the tailplane, and the same rule gave the top.

**What the build holds**: the tailplane's design names its paper's side, the top, as on the wing (9.1). Nothing else changed. Build 209 went to Tony as a page alone, and its sources and its push come with this build.

**Checks here**: 148 of 148 unit tests (two of their rules follow the new plane: two pops of the cabin run together where the walk between them is shorter than a step, and the cabin gives a repair at most all of its squares and the sticks that it needs). The whole short test passed on the software GPU in 1255 s, with no page error. Pictures of the forms with one, two, three and five engines in the game's own view show the paper on top. The hard landings crack the same count of ends with the paper on either side.

### Build 211: the balance of the wide planes (2026-12-23)

**Found by Claude in Tony's phone log of build 210** (07:55, no words, the accept test passed). The line of the flown glide gave no number for its reading at 6 s, because the flight was over: the plane met the ground after 5.78 s. The test pulls 6 degrees of strip on the left wing for 2 s. The plane banked 22 degrees, then its nose went down, and it did not come up again. Four edges of paper peeled in the fast fall. The test called the glide right all the same.

**The fault** is Claude's, of build 209. The new wide planes were tail-heavy. A wing engine's boom, rudder and tail keel weigh more than its short nose, and the balance point of the whole part lies 70 mm behind the point where its air pushes. Claude read each form's margin at the slow flight's attack of 7 degrees alone. There the wing is near its stall, so its lift grows less than the tail's, and the margin reads 0.05 to 0.33. At 0 degrees, where a dive flies, the forms with four and five engines had margins of -0.07, 0.13, -0.12 and -0.09. The spec's own rule (build 159: each size flies out of a speed two thirds over its trim) finds this, and Claude did not run it on the new forms.

**What the build holds**

- The game's props weigh 5 g with their shaft (2 g before). Each engine on the wing has a ball of clay of 3 g in its hub, as a model plane has. The fuselages' noses reach 8 bays ahead of the wing (10 before), so the two-engine plane with its cabin is less nose-heavy. The other props stay close to the wing, as Tony wants them.
- The margins at 0 degrees are 0.08, 0.19, 0.35, 0.12, 0.13, 0.09, 0.20, 0.06 and 0.08 for forms 0 to 8. Each form comes out of a speed two thirds over its trim by itself.
- `cruise` in `proc/air.js` reads each count's level flight with the tail's strips as the trim holds them (flat strips read 6.5% too little pull for the two-engine plane with its cabin). So the prices, the pool's times and the bands of continuous flight are new (9.1, 9.2).
- The growth builds the parts behind the wing a little sooner (`PACE`: 0.8 for the tails), so the trim needs 1.12 times its free travel at the most, for 6 s, on the way to the second engine.
- The accept test's flown glide is right only when the plane still flies 3 s after the pull ends, banked less than 45 degrees. A new unit test holds the rule for all nine forms, and `tools/dive_out.js` flies it.
- The ground profile's line counts contacts again. It read a word that holds two counts since build 208, so it said 496 million.

**Found on the way**: the first try had props of 7 g and no clay. The wide planes were good, but the start plane then went from stall to dive for more than 9 s after a fast start, because its margin was too large. So the weight belongs on the engines on the wing.

**The lab's flights** (the CPU step)

- The accept test's glide of the widest plane with the pull on its wing: it banks 25 degrees, dips to 4.6 m/s, and settles in a steady turn at 17 degrees and 3.8 m/s. Nothing breaks.
- A start two thirds over the trim's speed: settled after 7 s (one engine), 10 s (three), 4 s (four), 9 s (five with the cabin). Build 207's planes took 6 to 9 s. Build 210's widest plane does not come back.
- From the start plane to two engines at her own pace: 91 s, with no broken end, the wings within 9 degrees of level, and a loss of height of about 2 m. Half of that loss comes in the second in which the new prop and its wheel (6.5 g) go on at the nose, before the trim has the new balance.
- Landings: a level drop of 0.05 m (1 m/s) cracks nothing with one and with two engines. A drop of 0.1 m cracks 1, 4, 26 and 41 ends with one, two, three and five engines and their cabins (2, 2, 17 and 40 at build 210). Nose first at 4 m/s and 30 degrees down, 9 ends crack on the start plane and 28 on the two-engine plane with its cabin (15 and 53 at build 210).

**Checks here**: 149 of 149 unit tests, one of them new. The whole short test passed on the software GPU in 1773 s, with lab flights beside it and no page error.

**Calls that later calls replaced**

- **A prop of 2 g** (Claude, build 209) → 5 g, and clay of 3 g in the hub of each engine on the wing (Claude, at this build).
- **A fuselage's nose of 10 bays** (Claude, build 209) → 8 bays (Claude, at this build).

### Build 212: the springy legs (2026-12-23)

**Tony's phone log of build 211** (12:28, no words): the accept test failed by one check, "a part's leave in the game": 3 of 845 joints differed from the rule on what shows in the frame. Everything else was right. The flown glide of the wide plane, which build 211 mends, held a steady turn: banked 25.0 degrees at 3 s and 18.6 at 6 s.

- **The fault was the check's own**, since build 208. The page's last frame of the flight marks each joint in view with the step's number, and since build 208 the GPU moves that frame's view onto the plane. The check then ran the same kernel by hand with the same number and with the page's guess of the view. A joint between the two views kept the frame's mark, so it counted as wrong. The check takes the next step's number now. On the software GPU 1 joint differs with the old number at step 100, and none with the new one.

**The springy legs** [Tony, 2026-12-22, 20:11: "Those legs are made of springy wire. So is the tail pin. It's meant to have that little bounce.", and 21:04: "And the wire is glued with all the segments through the line it's connected."]. What the build holds (spec 6.1, 6.5, 6.7, 8.2, 9.6):

- **A spring under each wheel and each pin**: 80 N/m. The wheel's or the pin's joint holds to the frame by its stiff wires. The ground pushes that joint with the leg's stiffness in place of the ground's own (33 kN/m), so the joint sinks under the ground by the wire's bend, and the draw lifts the wheel or the pin by that bend. So on the picture the wheel stands on the ground while the plane sinks onto it.
- **A leg gives back less the faster it springs out**: its stiffness times 1 - v / (1 m/s), with v the joint's speed off the ground, down to a twentieth. Without this a landing at 5 m/s threw the plane 41 to 53 cm up. With it, 12 to 15 cm.
- **A landing on the legs is no hit**: no short steps, and no slow motion.
- **The wires hold at their glued ends** (his words above), with no crack there. A push of 60 N along a wire still snaps it.
- **The pin hangs 30 mm under the tail keel** (10 mm before), so the tail has a way to go. At the same stance of 8.5 degrees the axles stand 20 mm lower, and the props' tips clear the floor by 37 to 46 mm with the plane's weight on its legs. At build 211 a prop of 410 mm on the wing would have cut the floor by 8 mm.
- **A new leg takes the weight slowly**, from none to its whole share in 1.5 s, so a leg that the spider builds under the ground lifts the plane onto it. Before (build 208), the ground let such a leg pass until the plane had carried it out, so a plane that lay on its side stayed there. On springy legs that rule alone would let the plane sink through each new leg, because a plane at rest stands a few mm lower than its design.
- **A new engine's wheel comes one ring later**, once the keel's bays from the wing to its wires are whole. On springy legs each wheel takes its share of the weight at once, and in the lab a half-built keel broke under its wheel.
- Claude's numbers: the 80 N/m, the 1 m/s, the 30 mm and the 1.5 s.

**The first version, and why it is not in** (it ran in the lab only): each wire was a soft link with soft ends, and then stiff arms with soft springs. The coarse correction works with the shape of the plane at rest, so it refuses parts that swing 10 to 20 degrees on stiff links: it took a quarter to an eighth of its length, and the plane hung low for 0.4 s after a landing. Side wires splayed out and their friction ate the bounce, and a pin on three soft wires folded flat. With the spring under the wheel the frame's links keep their stiffness, and the correction takes its whole length.

**Found on the way: the growth stopped at two engines.** In the lab's speed build of build 211 the last 10 parts of the new engine's tail never came, so its cabin and every further engine never came either. A new stick between two joints that stand waits until they stand near enough to it (build 205's 1 mm). The spider learned that from her last read, when the tail still swung, and a stick that comes to fit starts no new read. Now she looks at the marks again every quarter second while she rests and such a stick waits, or while no read shows her last part (`spiderLook` in `proc/main.js`, `looks` in `proc/spider.js`, `look` in `proc/stands.js`). The look takes no part in the reads' schedule, so a replay needs none. In the lab the tail is whole after two looks, and the cabin follows.

**The accept test**: each leg's bend on the GPU stands against the CPU step's. The live roll begins with a landing from 5 cm, so Tony sees the legs bend and spring back on his phone. The ring's expected number is 25.56 Hz (25.60 before) on the longer legs.

**The parse check** also refuses two functions with one name in one scope. A new `look` in `proc/main.js` took the place of an older one, and the page did not start.

**The lab's flights** (the CPU step), against build 211:

- A level landing at 1 m/s cracks nothing with one to five engines. At 1.4 m/s it cracks nothing with one to four engines, and 19 ends with five (1, 4, 26 and 41 with one, two, three and five at build 211). Those 19 sit in the front spar beside the fuselage: the wing itself takes 4 to 5 g.
- In that landing the plane sinks 17 to 31 mm onto its legs, and the plane with one engine springs back 9 mm over its first touch. It rests after about a second. At rest the legs are bent by 2 mm (the start plane) to 7 mm (five engines).
- Nose first at 4 m/s and 30 degrees down: 1 end on the start plane, 1, 8 and 29 with one, two and three engines (9, 19 and 28 on the start plane and with one and two engines at build 211).
- With speed, at 1 m/s of sink and with one wheel first (12 degrees of bank): 4 and 6 ends with one and two engines (6 and 11 at build 211). The plane rocks over to the other wheel and back, and rolls on.
- Set sliding sideways, the wheels stop, and the plane rocks on its legs for about a second.
- A plane at rest on its belly whose legs are all new stands on them after 1.5 s. It rises at 0.33 m/s at the most, and nothing cracks.
- A leg snaps at rest: the plane falls onto its side at 32 degrees, the spider rebuilds the leg 5 s later, and the plane stands level again after 1.5 s more. At build 211 it stayed at 31 degrees.
- On the ground, in a speed build at rest: from one engine to two with the cabin, and from three to four, with no broken end. The plane leans by 6 degrees at the most while one side is ahead, and stands level at the end. At build 211 the plane with one engine tipped onto its right wing at 24 degrees there. (Since build 209 the wheels stand under the middle fuselages alone, and no check flew this case.)
- In the page's own loop on the software GPU the start plane rests on the road with its legs bent by 2 mm, rolls 19 m and leaves the ground 2.5 s after the throttle.

**Checks here**: 154 of 154 unit tests, five of them new (the wires, the springy legs, the props' height over the floor, the new legs that lift the plane, and the spider's look), and five older ones follow the new legs. The whole short test passed on the software GPU in 938 s with no page error: each leg's bend within 0.05 um of the CPU step's and each new leg's time within a ten-millionth. The start on the road passed alone (1515 s, before the new legs' slow push). Pictures in the game's own view, with legs made six times softer, show the wheels at their wires' ends on the ground.

**Calls that later calls replaced**

- **The pin 10 mm under the tail keel** (Claude, build 209) → 30 mm (Claude, at this build).
- **A wire breaks as a stick does** (Claude, build 165) → its glued ends hold (Tony, 2026-12-22, 21:04).
- **"Nothing breaks a wire"** in Claude's plan of build 212 → a push of 60 N along it still snaps it, so a crash can still take a leg (Claude, at this build).

### Build 213: the float (2026-12-23)

**Tony's phone log of build 212** (17:03, no words): the accept test failed by one check, "the debris", in slot 6 of its 8: "it passed over the start 1, at the least within the bands". Everything else was right, among it the check that failed on build 211 (a part's leave in the game: 0 joints differ from the rule) and the springy legs: the live landing bent them by 21.86 mm at the most, the valley's landing cracked nothing in no short step, and from the road the start plane rolled 19.2 m and left the ground 2.5 s after the throttle.

- **The fault was the check's own rule.** In that slot the plane's pieces fall with no load, and the five starts of the solve have the same exact energy, to a part in 10^15. The GPU works in f32, so its five numbers differ by its own rounding (up to 3e-10 J), and it takes the first one within its band of the least. The check asked more: that no start before the picked one lies within the bands. The CPU step's band is far narrower there, so the rounding alone could fail the check. Any start within the bands of the least is as good as another one there. The check now asks that alone, with the exact energy.

**The float** [Tony, 2026-12-22, 20:11: "I think the correct solve for the ground is to "float" the plane when it's mostly stopped and engines below takeoff threshold. ... Just float me up on the landing gear ghosts when they're missing so things can build clean from stopped. Moving, the air does it naturally.", and 21:04: "The plane on its belly will lift when you turn all the engines off." and "2.A.": the float carries every part of the plane]. What the build holds (spec 9.6):

- **One push for every gram.** Each joint of the plane takes its own mass times one field: gravity's opposite, and the push and the turn that bring the plane's frame to its goal. A field that is the same for each gram bends no stick, whatever hangs on the plane. The GPU works it out in the step itself, from the body frame of that step, so no answer from the page is late (`airL` in `particle/frame.wgsl`).
- **The stance** comes from the ground's heights under every wheel and every pin of the form that the spider works toward, the missing ones too: the pitch and the roll by least squares, then up until every wheel and pin clears the ground by half a millimeter and no joint lies in it. A plane that lies tilted by more than 2 degrees comes level over its stance first, by as much as its legs and its wing need on the way, and then down to it. (The first version turned it at the stance's own height: a new wheel under the low side touched the ground, its friction held the turn, and the plane hung at 17 degrees for a second and more.) The page works it out and logs it as an input, so a replay holds it.
- **When**: the plane rests, the throttle stands at its center or under it (or the props are off), and she has work, or a leg is missing, or the plane does not stand as its design does. Once she is done and every leg stands, the weight comes onto the springy legs in 1.5 s. The throttle past its center lets the plane go in half a second.
- **The props pull no plane that floats.** With the throttle just under its center they would push it 2 cm off its place and tilt it by 2 degrees.
- **The ghosts**: a pale line for each wire of a leg that does not stand whole, and a pale disc for each missing wheel. The wheels stay on the ground while the plane comes up over them, so the legs seem to unfold under it.
- **A plane on its back, its side or its nose** (its own up less than 15 degrees over the level) gets no float. The status line says so. The crane comes for it.
- Claude's numbers (`PHYS.float`): 0.08 m/s and 20 degrees a second at the most, the share of the weight in 0.5 s and out in 1.5 s, 0.5 s when the throttle lets go, 0.75 s of her rest before the set-down.

**The lab's flights** (the CPU step, a flat floor):

- The start plane loses every leg at rest: it falls on its belly (one glued end of the fin cracks), floats up from 65 to 164 mm over the ground in 2 s, the spider mends the fin and rebuilds the legs once the lost ones give up their places (5 s after the loss), and it stands on its own legs again with no glued end broken.
- The same with three engines and the cabin (151 g): level after 2 s on five ghost legs, and whole again 8 s after the loss.
- The legs' wires come off one after another, so the plane falls on its left wing (27 degrees of roll): it stands level 2.5 s after the float begins, and whole on its own legs again 7.3 s after the loss.
- One wheel's leg lost, with no stick on board: the plane lies on its wing at 34 degrees, comes level on the ghost in 2.2 s, and stays up there. The throttle past its center lets it fall on that wing again.
- In a speed build at rest, from one engine to two with the cabin: the plane stands at 8.5 degrees of pitch with 0.0 of roll the whole time (6 degrees of lean at build 212), all 883 parts fit at once, and no glued end cracks. From three engines to four it stands within 0.1 degrees of level the whole time, with no crack either.

**In the game's own loop on the software GPU** (the accept test's new live line): the start plane at rest on the road, its middle 156.5 mm over it. Its 9 leg wires come off, and it lies on its belly at 14.9 degrees of roll. The float begins 1.1 s later, the spider is done 3.2 s after that, and 1.5 s later the plane stands on its own legs at 156.5 mm and 8.42 degrees again, with nothing broken.

**The accept test**: the new live line, two slots of the float in the growth's check (the GPU within 0.08 um of the CPU step), and the debris check's rule.

**Checks here**: 162 of 162 unit tests, eight of them new (the stance on a level floor and on a slope, the way that the plane takes while it turns, the keeper's share, the push as one field, a plane that comes to its goal with no stick strained, and when the float acts). The whole short test passed on the software GPU (1150 s, with another run beside it) with no page error. The float's live line passed alone (944 s), and so did the start on the road (835 s: it rolls 19.22 m and leaves the ground 2.53 s after the throttle, as at build 212) and the valley's flight (685 s). Pictures from the side show the pale legs with their wheels on the ground.

**Calls that later calls replaced**

- **A new leg lifts the plane onto it** (Claude, build 212) holds today only with the throttle over its center. Under it the float carries the plane, and its legs clear the ground.

### Build 214: the crane (2026-12-23)

**Tony's phone log of build 213** (19:13): the accept test failed by two checks, the valley and the float. Everything else was right: 30 fps, 12.08 ms of the GPU a frame, the float's two slots 0.117 and 0.102 um from the CPU step, and the start on the road (19.23 m, off the ground after 2.52 s).

- **The valley** ("did NOT come to rest ... its first contact none"): the check's own fault. It put the engine's off switch into the log at a step that the page had sent already, so the engine stayed on and the plane flew on down the valley. The switch now comes at a step that no frame has sent.
- **The float**: the plane lay on its side (66 degrees) when the float began, 2.3 s after its legs came off. The spider had set a new leg under it before the float held it, the leg pushed that side up, and the plane fell on its other side. Then the float turned it by 66 degrees by itself. Two rules answer that: she waits for the float (below), and a plane that leans that far waits for the crane.

His words with that log, 19:13: "The crane is free and packing it up before flying off gives some extra sticks. It's generally built such that it pulls the plane per to face generally down the valley.  No spooky rotates. As needed the spider takes the plane into sections I'm not sure we have a contractor in the physics for the reeling situation.  The spider web string connects to lots of joints at its connection."

Claude's reading, sent to him at the start: the crane is free, and packed before he flies off it gives some extra sticks; it stands so that the pull brings the plane over with its nose generally down the valley; only the string and the plane's weight turn it (the plan of build 213's handoff used the float's push for that, and it was dropped as the spooky rotate); there was no contractor in the physics, so one comes: a web string that a winch makes shorter, that pulls and never pushes, and that ends on many joints; a plane too large to turn in one piece comes over in sections.

**What the build holds** (spec 9.6):

- **The web string in the step** (`webJ` in `particle/frame.wgsl`): from the crane's trolley to each joint of the plane within 13 cm of its place there, each with its share of the pull, so 15 to 53 joints take it. Its winch pulls less the faster the string comes in, and it holds back more the faster the string runs out. So the string never jerks, and the plane never falls. It pulls with 1.4 times the plane's weight at the most.
- **The moves** (`proc/crane.js`): the string takes the plane at its nose, its tail or a wing's end, lifts that end while its tip runs a little ahead of it, leans more as the end comes over the plane's other end, and lets the plane down once it would fall by itself. A plane of 0.7 m and more of span comes over its nose, and a narrower one over a wing. A try that brings the plane no further ends on the winch's brake, and the next one goes another way (12 tries).
- **The nose down the valley**: more than 60 degrees off, the string lifts the nose by some 9 degrees and walks it round, with the tail on the ground. When a wall stops the nose there, the next walk goes round the other way.
- **The spider** builds the crane in 2.5 s and works it from its trolley. Then the plane settles, the float takes it, and she repairs it. A second after her last repair she packs the crane in 1.5 s, and 12 sticks join the inventory. With the throttle past its center the string lets go, and a plane that flies off leaves the crane behind, for no sticks.
- **She waits for the float** on the ground (near it, slower than 1 m/s, the throttle at its center or under it): no part of hers comes or goes before the plane stands at its stance.
- **The float** takes a plane that leans up to 45 degrees (75 before).
- **The picture**: a tower of three legs, a jib that turns on it and grows as she builds, a trolley, the string, and the web's strands on the plane's own joints. The view steps back until the plane and the crane are both in it, and it keeps one side, from which the ground does not hide the plane. It goes back 8 s after the crane's last move.
- Claude's numbers: `PHYS.crane`.

**How the moves came** (`tools/crane_study.js`, each size as a rigid body from random poses at rest):

- A string from a fixed place drags the plane along the ground, or lifts it free. So the trolley runs with the end that it lifts.
- A string of a set length with a stiff spring needs a pull that comes a tenth of a second late from the page, and it jerks. A pull by the string's own speed is right at each step on the GPU, whatever the page sends.
- The brake must fit the mass that the string feels at its place on the plane, or it shakes a light plane from step to step.
- At first the nose of the wide planes came over their tail. In the lab the plane with three engines cracked 6 glued ends of its fins as it stood on its tail's end, so they come over the nose now.
- Ten sizes from ten poses each came over on level ground: 100 of 100, in 9.2 to 11.1 s on average, 15.5 s at the longest. Slopes of 18% and 30%: 110 of 110 (up to 40 s). With the tail gone and with the nose gone: 100 of 100. With a wing's end gone: 48 of 50.
- The valley's walls came last. After a crash into a wall the plane lies at its foot. There every plane came onto its belly, but in 3 or 4 of 10 the walk of the nose got stuck: the short way round led into the wall, and she tried the same way again. Now the next walk goes round the other way: 180 of 180, with walls that rise by 1 and by 3 m a m.
- The view and the mast at 931 random places in the valley: the ground hid the plane from the eye at 52 of them, and the mast's foot stood up to 3.45 m over the plane, so the tower would have stood upside down. Now the ground hides it at none, and the foot stands within 0.81 m.

**On the full CPU step in the lab**: the start plane from its side (one move) and from its back (over a wing in two moves, then the walk), the planes with two, three and five engines from their backs over the nose, then the walk from 166 and 99 degrees off to 8 and 11: no glued end broke on any of them. With the walk's last rule the plane with three engines ran again: from its back to 8 degrees off the valley, 0 ends. On the software GPU, in the game's own loop, the start plane with its legs off came over from its back in 7.8 s (its nose from 151 to 3 degrees off) with one glued end broken, which she mended.

**Tony, 19:54**, while the build was made: "I been playing 213. There was a moment I was pretty stoked: I bent my nose right proper crooked, landed, and the nose was lower than the wheels. The nose broke off at the root. All good so far. Then the spider began to repair it, and instead of pulling the near pieces to position, the entire nose vanished right there in front of my face. It should have put some webs on and pulled the nearby hull back to its spot with constrictor thread stuff." That is build 207's rule for a lost part. The webs are the next build (spec 2.2, item 1, and 11.2), on this build's string.

**Three more messages of Tony's while the build was made**

- 21:30: "Move accept test, full screen, skeleton and restart into options. [new paragraph] The plane should pause building, fully built, cab on, with with each stage,  The player chooses to promote the plane or demote the plane. The cabin is only built at the selected rank. So a player can go straight for 3 or 5 engines at start, and not build/remove intermediate cabins on the way. [new paragraph] Stopped onbthe ground engines off, the spider should repair 3x as fast. [new paragraph] I think, when repairing a big mangled mess, that it's just cutting it off and it's timing out. It's meant to smooth the red sticks into shape repairing broken sticks in place. I think this needs to be a gradual walk of adjustments till the plane is back into shape. I think the first fix breaks the further parts off. [new paragraph] Continue."
- 21:34: "Oh while you're touching the buttons, put the super build and super wind power buttons left of the small viewport, and make that 2nd viewport larger enough for 3 buttons on the left. Basically 1/3rd again the size it is now. Hard in the top right corner."
- 21:37, on the order that Claude sent him: "215: Stuff inside the camera view isn't meant to vanish. The main camera, second little one don't count. If we can see it we try to retrieve it. [new line] You have it all right. Continue."

Claude's answer to 21:30, sent at once: this build takes the options and the pace on the ground. Build 215 is the repair in place, together with the webs that pull a lost part home. Build 216 is promote and demote. In this build:

- **The options** hold Restart, Full screen, Skeleton and Accept test in their first two rows. A press acts and closes the panel. Restart acts in any flight, and no longer waits for a rest.
- **The top right corner**: the small viewport is 160 by 120 px (120 by 90 before) and stands in the corner with no margin. Options, the speed build and the super wind stand to its left, as high as the viewport together. The metrics panel opens under them.
- **The spider's pace**: 3 times as fast while the float carries the plane, her work and her walk (`PHYS.spider.ground`, `pace` in `proc/float.js`): 42 parts in 10 s in the air, 134 on the ground.
- **Her line** tells a player whose plane rests too far over with the throttle past its center to pull the throttle back, so that she can bring her crane.

**The accept test**: the crane's live line takes the place of the float's: the start plane on its back on the road, its nose up the valley and its legs off, the crane, the float, the new legs, and the packed crane. Two slots of the string stand in the growth's check.

**Checks here**

- Unit tests: 171 of 171, 292 s beside another run (9 new: the crane's moves, its strands, the string's pull, the keeper and the log, when she has a crane, the walk beside a wall, the view and the mast beside a wall, her wait for the float, and her pace on the ground).
- The GPU against the CPU step, the short test: PASS, 1280 s beside another run. The string's two slots stand 0.056 and 0.051 um from the CPU step.
- The crane's live line on the final page: right, 1967 s with lab flights beside it. She built the crane in 2.5 s, the string brought the plane over in 7.8 s with its nose from 151 to 3 degrees off the valley, its middle at 0.76 m/s at the most, the float held it within its bounds, its 9 leg wires were on again after 3.5 s (5.5 s before the new pace), and the packed crane gave 12 sticks: 16.7 s in all.
- The valley's live line with the mended off switch: right, 933 s. It came to rest 2.8 s after its start, and it took off again.
- The start on the road, live: right, 1181 s. It rolled 19.42 m and left the ground 2.60 s after the throttle.
- The page: each of the four buttons in the options acts, and pictures of the crane at work and of the new corner.

**Calls that later calls replaced**

- **The restart button at the top left while the plane rests** (Tony, 2026-12-18, 15:56): in the options (2026-12-23, 21:30).
- **The small viewport's size** (build 94's 120 by 90 px) and its place under the buttons: 160 by 120 px in the corner (2026-12-23, 21:34).
- **The float turns a plane that leans up to 75 degrees** (Claude, build 213): 45 now ("No spooky rotates.").
- **The plan of the crane in build 213's handoff** (the float's push turns the plane under the crane's string): dropped for the same words.

**The case for the next build** (`DIVE='11,60,25'` in `tools/fly_trim.js`): the start plane hits the floor at 11 m/s, 60 degrees nose down with 25 degrees of roll. It rests with some 110 broken glued ends and 5 snapped sticks. By today's rules the spider takes 78 parts off in 20 s, and at 19.5 s the repair itself breaks a part of 12 g off the plane. That is Tony's words: "I think the first fix breaks the further parts off."

### Build 215: a throttle for each engine (2026-12-23)

Build 214's report asked Tony one question: must the crane also turn a plane that stands upright with its nose up the valley? His answer, 22:38, is a third way:

"C. Expose all engine props individually to the user as build 94. Throttle to a side prop will turn the plane as desired by the player. They have a little hide throttled pill that hides and shows them. It's left of accept test button and shaped like the power buttons with a prop symbol."

Claude's reading, sent to him at the start: the crane leaves an upright plane alone, and the player turns it with the engines. Each engine gets a small throttle, in the order of the props from left to right, with its own charge under it, and a tap at the bottom turns that prop off and on, as in build 94. The big throttle still sets all of them at once. A side throttle turns the plane on the ground and in the air, and the auto trim does not fight a turn that he sets. A side throttle past its center also lets the float go. The pill stands first in the bottom row, where Accept test was (that button is in the options now). Claude built this first, as build 215, because it is the smaller work: the repair in place follows as build 216, and promote and demote as build 217.

Two more messages while the build was made:

- 22:46: "Move the top right buttons below the port. They're obscuring forward."
- 22:49: "Also the pickups floating on the little viewport should be clickable. Long press on it to change zoom. Double tap to focus characters."

**What the build holds** (spec 9.2, 9.3, 9.4, 9.5, 4.5)

- **The engines**: each of the five places along the span has a lever, an off switch, a charge and a pull of its own (`proc/keeper.js`, `K[67..97]`), on the one motor that all engines have. The step takes each engine's pull at its own prop (`airR` in `particle/frame.wgsl`, the step's words 72 to 79). A band spends by its own lever.
- **The big throttle** sets all levers, and its full end turns every prop on. After a change of one engine it stands at the mean.
- **The pool**: a new engine takes its share of the bands and starts with the mean charge, and the others keep theirs. A lost engine takes its charge with it, and its unwound bands thin out the charge of the others. A pickup winds every band by its share, and the super wind winds every band.
- **The hamster** winds one band at a time in the air, the emptiest of those whose prop is off or at standby, and all of them at once near the ground ("Fast charge charges all props"). His wheel shakes at the engines that he winds near the ground.
- **A turn in the air**: the wing's leveling waits while the levers of the props that turn differ by more than 2%. With it at work the first try in the lab stopped after 30 degrees. The auto trim takes the mean pull of the props that turn, so it does not fight the turn. A prop that is off is no turn: the trim flies straight on the others.
- **The page**: the small throttles right of the big one (46 by 108 px against 64 by 132), the pill with an S in a circle, and the counters in a line above when the throttles need the room. A small throttle within 5% of the others falls in line with them (build 94's rule). The page keeps the pill's choice.
- **The top right corner**: the three buttons in a row under the small viewport.
- **The small viewport's touches**: a tap takes the pickup whose mark lies there, a long press changes its zoom, and a double tap goes from the plane to the spider and back. She is the one character with a place today, on the frame or at her crane.
- Claude's numbers: 2% for even levers, 0.45 s for the long press, 0.35 s between the two taps, and 0.35 m from the eye to the spider.

**The lab's flights** (`tools/fly_trim.js` with `ENG`, the CPU step):

- On a flat floor, two engines, the left one at full: half round in about 2.3 s, in a circle of about 1.5 m, with nothing cracked. Three engines, the outer left one at full: faster still, with nothing cracked.
- In the air, two engines, the left one at full and the right one at standby: the plane banks to 30 degrees and flies a full circle in 5.5 s, 9 m wide, at 4.9 m/s and 1 m/s of sink, stable, with nothing cracked. With the levers even again the wings are level after a second, and a small swing dies out.
- One prop off and the other at full: the trim holds the heading within 10 degrees, then steady 3 to 4 degrees off, with the fins at up to 8 degrees.

**Checks here**

- Unit tests: 180 of 180, 297 s (9 new: the engines' own throttles, the hamster's one band, the super wind on every band, the leveling that waits, the pool with uneven charges, the places, the pulls on the plane, the trim with a prop off, and the viewport's focus).
- The GPU against the CPU step, the short test: PASS, 897 s. New in it: the five engines of the whole plane, each with a pull of its own, with each joint's force within 0.050 uN of the CPU's (119.0, 38.8, 64.8, 77.0, 120.0 mN).
- The page: every new touch acts (a drag of each throttle, the fall in line, off and on by a tap, the big throttle over the small ones, the pill, the long press, the double tap, and a pickup taken through the small viewport), with pictures of the screen with one, two, three and five engines.
- Live on the page (software GPU, the game's own loop): a plane with two engines and its cabin at rest on the road, and the left small throttle dragged to full. The lever opens in 1.5 s, the plane starts to turn after 0.7 s, and 2 s after the drag its nose stood 107 degrees farther to the right, at 2 m/s, with nothing broken. With the throttle back down it rolled on round by some 80 degrees more in half a second as it slowed.

**Calls that later calls replaced**

- **The three buttons left of the small viewport** (Tony, 2026-12-23, 21:34): below it (22:46).
- **A tap on the small viewport changes its zoom** (build 94's): a long press does (22:49).
- **One lever and one charge for every prop** (builds 164 to 214).
- **The order after build 214**: the repair in place was build 215. It is build 216 now, and promote and demote is build 217.

### Build 216: the throttle's target, the blades, the shadow and the wheels (2026-12-24)

Tony's phone run of build 215 (00:37): PASS in 495 s. The pace held 60 fps with 13.95 ms of GPU time a frame and 48.9% of real time (the one warning), the GPU stood within 0.158 um of the CPU step, the valley, the super wind, the start and the crane were right.

With it he wrote:

"Those gpu tests take you a hundred years. They take me 2 minutes. You're meant to have me return what you need for those tests instead of taking 3 hours. I'm on the clock dude, quit goldbricking.

Add thrust values so I can understand the throttling and rubber runout. The big throttle is meant to hit a target. The individual throttles are explicit 100-0% thrust, tap off. Also did we add prop blades in yet? Each engine gets a blade count with its charge. More blades burns charge slower for the same thrust and makes more peak thrust. One prop is passively charged by the hamster at a time, there was good hamster charging logic in build 94.

Rearrange the pill and move that suff bottom right or top left might be good too. If top left, don't move that pill.

The throttles cram in that space above the buttons.

Show panels and home can go in options, panels don't block options anymore."

And while the build was made:

- 00:45: "Oh the charge out of 100 can be represented by the sweep of the match head outline. Like it's only a quarter circle at empty, maybe some gentle color fade green to yellow orange to red. Anything in orange (under half) will be hamster queued."
- 00:54: "We need a shadow boundary vector from a high noon sun or just off so that we cast a shadow just behind us, generally, for depth feeling. Not filled just the outline for now, respecting the current wing coverage and stuff but no stick shadows. Paper."
- 01:04: "I'm wrong on the angle. It's gotta be  chasing light so we can see it when moving. That counters the anestheticof flying into sunset. We will compromise, and we're gonna add day/night  just do it quick and fake 10 on 2 off and a sun and moon fly across the sky over those spans. They can be fuckin emoji tracking in view if it's easier than a circle and crecwnt for now."
- 01:08: "It's just the shadow and a thing on a big orbit in the sky that is occluded by the horizon plus a little"
- 01:09: "No shading this game has a visual spec that is not yet implemented. It's a brush drawn art piece each frame."
- 01:15: "Also while you're in the rendering, the wheels
 All kinds of wheels are drawn out of order and pop through."

**What the build holds** (spec 9.2, 9.3, 9.4, 9.6, 5.1, 5.6, 4.5)

- **The big throttle sets a target** for the thrust of all engines together: its center holds level flight, its top gives everything. The engines share the target, so they open together as the bands weaken. An engine's own throttle is its thrust from 0 to 100%, and a tap turns its prop off.
- **The auto trim holds one attack** in place of the level path, so more thrust climbs and less sinks (his call of 2026-12-22, 21:04). It also names the thrust that holds the plane level.
- **The blades**: 4 to 16 on each engine. They burn less for the same thrust and make more at the peak. Blade pickups hold 2 to 16, one in each 50 m.
- **The manager and the hamster's queue** of build 94: one engine at a time waits at standby and gets wound, while the others hold the target.
- **The screen**: thrust, time, charge ring and blades at each throttle, the counters at the top left, Home and Hide panels in the options.
- **The shadow's outline, the sun and the moon** (10 minutes and 2 minutes).
- **The wheels** drawn in the world by the renderer, in place of the page's elements over the picture.

**The first readings that changed**

- The shadow of the first try fell behind the plane, 18 degrees off the zenith (his 00:54). At 01:04 he turned it: the light chases the plane now.
- With an orbit that stood still in the world, the shadow left the portrait screen in every bend of the valley, since the screen shows 13 degrees to either side. So the orbit turns after the view.
- At an even pace of the sun, the plane or the picture's edge hid the shadow for most of the day. So the sun stands 32 to 50 degrees up behind the plane for half of the day.
- While the player turned the plane by one throttle, the target's learning opened the other engine and stopped the turn. So it waits for the turn's end.
- The target learned from the bare climb at first. That gave thrust at the low and fast end of each slow swing of the nose, so the swing did not die out: in the growth from one engine to two the nose went 28 degrees up and 25 down, again and again. Now it learns from the height with the speed in it, and the swing dies out in some 5 s.

**The numbers from the lab** (the CPU step)

- Level flight takes 136 mN (the start plane), 322 mN (two engines) and 464 mN (five). At twice that they climb at 12 to 18 degrees, and with none they sink at 12 to 17.
- The growth from one engine to two with the cabin in a speed build (10 s) at the throttle's center: the wings within 10 degrees of level, 49 degrees off its way at the most, the nose between 25 degrees up and 12 down, a loss of 1.4 m of height, nothing broken, and level again 2 s after the last part.
- Two engines at the center hold the height within 5 cm for 12 s, from 100 to 91% charge.
- The manager with 52 and 85% charge: at 50% the left engine goes to standby, the right one takes the target at 0.92 to 0.97, the plane banks 7 to 8.5 degrees, holds its heading within 4 degrees and its height within 10 cm, and the hamster winds 50 to 63% in 10 s. With three engines the middle one goes, and the plane holds its heading within 0.1 degrees.
- A take-off with two engines at full throttle: off the floor 2.4 s after the throttle, then a climb of 0.8 m/s.

**Checks here** (his new rule: no long GPU test)

- Unit tests: 185 of 185, 286 s (new: the target, its learning, the manager, the blades, the hamster's queue, the trim's one attack, the four kinds of pickups, the sun and the moon).
- The parse check, the page's start with no error, the auto trim's line of the accept test on the page (right), and pictures of the screen and of the sky.

**Calls that later calls replaced**

- **A shadow just behind the plane from a sun near noon** (00:54): the light chases the plane (01:04).
- **The big throttle at the mean of the engines** (build 215): it is a target.
- **The trim that turns more pull into more speed** (builds 163 to 215).
- **Restart in the options** (2026-12-23, 21:30): Home did the same, so one button is left.
- **The order after build 215**: the repair in place was build 216. It is build 217 now, and promote and demote is build 218.

### Build 217: the options start at Tony's own values (2026-12-24)

Tony, 02:31, with two copies of build 216's phone log and a picture of his options:

"These are optimal values btw. These should be defaults but not free parts.

I never tried the download before, is it the same?

Yep. Solid placement."

- **His phone run of build 216**: PASS in 407 s, every check right. 60 fps, 13.93 ms of GPU time a frame, and game time at 63.9% of his 102% (the one warning). New in it: a take-off 1.21 s after the throttle in the valley, the pickup of 16 blades, the level flight's thrust of 136 mN on a path of -0.01 degrees.
- **The two logs**: the copied text and the downloaded file hold the same report. The file also has the table of the pace check's 827 frames.
- **"Yep. Solid placement."** [Claude's reading, told to him]: the plane holds its height with the big throttle at its center, and the shadow stays where it is.
- **The starts** (spec 4.5): game speed 3% and 102%, impact time 20 s and 40 s, camera 0.35 and 0.96, world scale 0.5, a fixed 60 fps, the part limits on.

**Checks here**: 185 of 185 unit tests, 413 s, and the page in a browser with no saved options: the panel shows his values, and the start plane stands under its tree in a valley at half scale.

**Calls that later calls replaced**: the starts of builds 181 and 197 (60% and 15%, 0.8 s and 14 s, 0.45 and 2), and of build 199 (the world's scale 1). The order after build 216: the repair in place was build 217. It is build 218 now, and promote and demote is build 219.

### Build 218: the spider's webs pull the plane back into its shape (2026-12-24)

Tony's words of 2026-12-23, after he played build 213 (whole in the record of build 214): 19:54, on a nose that broke off at its root and vanished ("It should have put some webs on and pulled the nearby hull back to its spot with constrictor thread stuff."), 21:30 ("It's meant to smooth the red sticks into shape repairing broken sticks in place. I think this needs to be a gradual walk of adjustments till the plane is back into shape. I think the first fix breaks the further parts off."), and 21:37 ("Stuff inside the camera view isn't meant to vanish. The main camera, second little one don't count. If we can see it we try to retrieve it. You have it all right. Continue.").

- **What is new** (spec 6.4, 9.6): while the float carries the plane, webs pull each joint to its place in the plane, on lost parts too. She glues each stick where it stands, once it fits. Nothing comes off first, and no part that shows leaves the step.
- **The first try failed, and why** [the lab]: the pull alone, from the float's own grip up to 8 times gravity, left a crushed nose 65 to 72 mm off its place. With 50 times gravity it broke 90 more glued ends. A cracked stick is a hinge that still holds its length, so the crushed frame is locked in its shape. The answer: a damaged stick that does not fit holds nothing while the webs pull. The crushed zone falls into its sound parts, each comes home whole, and the nose was home within 0.1 mm in 2 s.
- **A fault that this found**: a joint with no glued end has no inertia and no glue that gives it a turn, so it spun on for good, and in a piece of its own its turn jumped at random (the fit of one point). No stick at it could ever fit. The webs set it as the plane stands.
- **In the air** she never cuts a bent part off any more. It waits for the ground, and a bent plane gets no next engine.
- **A severed stick** takes her glue alone now. Its wood is whole. Up to build 217 it cost a new stick.

**Checks here**: 189 of 189 unit tests, 410 s. The growth's check on the software GPU against the CPU step, with the new slots: 0.13 um, the marks and the pieces the same, the loose joints' turns within 1e-7. The lab's crashes on the CPU step: spec 9.6 has them. A new live check for the phone: a cut takes the ends of the right wing and the tailplane off on the road, and the webs bring them back. Seen here on the software GPU's pictures (`tools/page_webs.js`).

**Calls that later calls replaced**: a bent stick comes off first (build 189, Tony's A of 2026-12-17, 16:39) holds in the air for small parts alone now. "Disappear the debris" where a repair needs its place (2026-12-13; build 207, after 5 s in view) holds off the screen alone.

### Build 219: the player promotes and demotes the plane (2026-12-24)

Tony's words of 2026-12-23, 21:30 (whole in the record of build 214): "The plane should pause building, fully built, cab on, with with each stage,  The player chooses to promote the plane or demote the plane. The cabin is only built at the selected rank. So a player can go straight for 3 or 5 engines at start, and not build/remove intermediate cabins on the way." And of 2026-12-22, 21:04: "When the engine is ready, it should be a player decision to build it". On 2026-12-24, 07:21, with his phone's log of build 218: "continue."

- **What is new** (spec 9.1, 9.3): the rank, 1 to 5 engines, with a button up and a button down at the bottom right. The spider builds the plane to it, puts the cabin on there alone, and stops. On the way up no cabin goes on, and on the way down the cabin comes off first and the engines after it.
- **The bands hold no engine up any more**: the player decides. The counter names the bands that keep a plane of the next size flying.
- **His phone's run of build 218** (13:20 UTC, 367 s): the webs brought all 23 cut joints back, glued 3.0 s after the cut and whole after 4.0 s. The run was at 30 fps with 14.93 ms of GPU a frame, and game time at 59.8% of a target of 120%. (Build 216's run: 60 fps, 13.93 ms, 63.9% of 102%.) Two faults, both found from the log:
  - The webs' line said WRONG, since joints of the cut parts had left on the way. The camera flew round the plane, the cut end of the tailplane was out of the phone's narrow view for a second, and the leave off the screen took it from her webs. She built it again from the inventory. No part leaves now while the plane rests on the ground or the webs pull.
  - The headline said PASS under that line. The lines of the super wind, the start, the crane and the webs did not count in it. Every line counts now.
- **A flaw that the lab showed**: a plane that starts in a form with the whole cabin held two unbuilt sticks of the half cabins as whole ones, unseen. The first flight down from three engines cracked its nose in one step when the other joint of one of them left, and then broke up. The game's planes grow from one engine, so they never had them (`image` in `proc/grown.js`).

**Checks here**: 195 of 195 unit tests, 398.6 s, with new ones for the ranks and the leave. The lab, on the CPU step: from the start plane at rest on the floor straight on to the third engine with no cabin, then demoted to two engines with the cabin, with no crack. In the air from three engines to two: the cabin and the engine off in 8.5 s in a speed build and in 11.5 s at her own pace, with no crack, up to 10 degrees of bank and less than 1.5 m of height lost. In the air from two engines toward four: over the forms 3 and 5, with no crack and up to 9 degrees of bank. The page itself: the buttons, the rank in the log and in a snapshot, no error at its start, and pictures of the screen. No GPU test here: no kernel changed.

**Calls that later calls replaced**: the bands of continuous flight before the third engine and each after it (2026-12-22, 08:22, build 204). His words of 21:04 the same day and of 2026-12-23, 21:30, give that decision to the player.

### Build 220: straight from one count of engines to another (2026-12-24)

Tony, 2026-12-24, 09:57, with his phone's log of build 219 (PASS):

"The target plane build stays.

It's still building the intermediate stages. Like long 4 props when going to 3 from 5.  Mark the correct bits and let the spider bring it down equally.

The paper/sticks needs a debuild priority, so that when I'm low on paper, selective targeted coverings are moved where they're needed for flight and authority.
This allows for important structure to build put with higher priority, taking nonsensical coverings.  The cabin is part of this, so that when the next engine is marked valid, all noncritical coverings including the cabin are utilized as needed. The plane will lose some strength when flying lean. It should be OK as long as you don't fully hammer the fins, but lean coverings will naturally have a more fragile look too, and likely higher drag.

A lean plane can barely maintain level flight at full power (all engines full power, 75% charge.).  Paper is always shifted to maintain control authority, then lift.

Also while I'm thinking about it: when a square deforms, at least two sides of the paper must have come loose. Paper is a lot of our strength. Put sticks across the diagonal as needed for the depapering process. We might be about to add a ton of structure that only exists when paper is short and is taken down when papered. This needs to not calc while it's dead. Let's actually just add a state to the existing paper calcs and draw the stick. That's a better plan.

A dialog note for later: "We are losing height!"
"Throw something overboard."
"There I'd nothing left to throw"
The camera cycles somber character faces and the last face looks shocked and scared. Then resigned. He jumps and returns with the crow and 50 paper if you stay up, or 100/100 paper,sticks if you're on the ground.
This is an event not a falling penalty."

At 09:59: "Non structural", and "Coverings I mean.  You're meant to basically see how low you can go and stay reasonably flyable." (So the "nonsensical coverings" are non-structural coverings.) At 10:21: "Below that surface lean threshold the plane sizes down and needs manual promotion again. We are gonna do the same thing for all the sticks, so we get generally weaker and at risk in the opposite condition of plentiful paper before the plane sizes down rather than becoming unflyable."

Claude split this into three builds, one change each: the straight way (220), the bare square with a stick across it (221), and the lean plane (222). The dialog note is an event for later (spec 2.3).

- **What is new** (spec 9.1): the spider goes straight from the plane that stands to the plane of the player's count. Build 219 went over the forms between: from five engines to three it took engine 5 off, then engine 4, built a second fuselage on the way and took it down again, with the whole cabin off and on: 1391 takes and 629 builds. Now it is 890 takes and 128 builds, and the 128 are the wing's two ends in their new places. The same holds on the way up.
- **Both sides at once**: two hulls as far from the plane's middle on its two sides are a pair. Their parts share the rings of the growth, and she puts five parts up on one side and then their five twins on the other.
- **The balance** had to be solved anew. An engine is most of the weight of its hull's nose and stands at its front, so with two engines at once the balance point jumps by up to 55 mm. By the growth's rings alone the plane had no balance in the air for 120 parts on the way from one engine to three. The rule now follows the balance itself: the balance point against the center of lift of the paper that stands. 110 rigid trims of half-built planes gave that center: the wing's lift at a quarter of its chord, and a tailplane that lifts a third as much as a wing of its size.
- **What the lab flights showed**, one after the other: (1) with the two engines of a pair off at one time the plane pitched 27 degrees up, stalled and lost 9 m. So the engines of a pair go one after the other, one or two seconds apart, while the plane is still heavy, and she works a part a step at the other end right after each. (2) A lone hull's tail came off from the pylon first and hung on the tailplane, which cracked the middle tail's pylon. The order of what stands farthest out had counted a twin that was not there.
- **His word on the open question of build 219** (does the count stay after a loss?): "The target plane build stays." So nothing changes there now. From build 222 on it holds above the lean limit alone (his words of 10:21).
- **His phone's run of build 219** (15:13 UTC, 379 s): PASS with no WRONG line. The webs brought every cut joint back, glued after 7.4 s and whole after 7.6 s. 30 fps, 14.97 ms of GPU a frame, game time at 59.6% of a target of 120%.

**Checks here**: 200 of 200 unit tests, 432 s, with new ones for the straight way, its two sides and its balance. Rigid trims along all 20 ways between two counts (`tools/way_trim.js`): on 14 of the 20 ways the strips hold the plane within their reach. From one engine to two or four, from two or three to one, and from four to one they need 1.2 to 1.4 times their reach for about a second after an engine (from one to three 1.01). In the lab: no part cracked on the way from two engines to one and from three to one at her own pace, and from one to three and from five to three in a speed build. When an engine leaves a light plane, the nose swings by up to 22 degrees up and down for about two seconds, and the plane loses up to 1.4 m of height.

**Calls that later calls replaced**: none. Build 219's way over the forms between two counts was Claude's reading.

### Build 221: a square that bends loses its paper, and a stick holds a bare square (2026-12-24)

The second part of Tony's message of 2026-12-24, 09:57 (the record of build 220 has it whole): "when a square deforms, at least two sides of the paper must have come loose. Paper is a lot of our strength. Put sticks across the diagonal as needed for the depapering process. We might be about to add a ton of structure that only exists when paper is short and is taken down when papered. This needs to not calc while it's dead. Let's actually just add a state to the existing paper calcs and draw the stick. That's a better plan."

- **His rule was not true before** [a finding]. In a hit of the plane with three engines (6 m/s, 60 degrees down) squares with all four sides glued turned a corner by up to 64 degrees. The paper pulled along its diagonals and never pushed, so a crushed square cost it nothing, and no seam let go.
- **The shape** (spec 6.2): a corner that stands off its angle by more than the glue of its two sticks can bend lets the weaker of its two seams go. The same for a side whose stick came off a joint, and for a strip whose two spars are twisted. When one side alone is loose after that, its weaker neighbor goes too. In the same hit no corner of a square with fewer than two loose sides is off by more than 3.2 degrees now. The law has no number of its own: it takes the glue's break bend and the seams' dice.
- **The stick across** (spec 6.2, 9.1): a state in the mark of a bare square. The square's two paper ties then hold as a stick does. One tie pulls when the square leans one way, and the other when it leans the other way, as one stick pulls and pushes: the energy is the same within 0.2%. So no kernel got a new sum for a square with paper on it.
- **"As needed"**: the step flags a bare square once a corner of it stood off its shape by half of what paper takes. The spider then puts a stick across, when no paper is on board for it. When paper comes, the paper goes on, and the stick goes back into the inventory.
- **What the lab showed for the lean plane**: the plane with two engines flew level with all 216 coverings of its hulls, its pylons and its cabin off, with no break and no square more than 0.6% off its diagonals. So in level flight these coverings carry nothing, and the bare squares need no stick there. A stick across weighs 127 mg, and the paper of its square 52 mg.
- **Landings**: planes with one, two, three and five engines came down on their wheels at 1.0 and 1.5 m/s, and no paper came loose.
- **The GPU**: a new check of the accept test, "a square that bends": the masses, the stiffness, the marks and the flags of all 770 squares of a bent frame, and the building and the taking of a stick across, are the same on the GPU as on the CPU step.
- The spec had the glue's break bend and its grip from a stronger glue (0.0429 rad, 56.9 N). The code's glue of 2 MPa gives 0.0286 rad and 37.9 N. The spec has these now.

**Checks here**: 203 of 203 unit tests, 426 s. The GPU's kernels for the paper alone, in the browser here (2 s): right.

**Calls that later calls replaced**: none.

### Build 222: the lean plane (2026-12-24)

The third part of Tony's message of 2026-12-24, 09:57 (the record of build 220 has it whole), with his words of 09:59: "Non structural", "Coverings I mean.  You're meant to basically see how low you can go and stay reasonably flyable." And of 10:21: "Below that surface lean threshold the plane sizes down and needs manual promotion again. We are gonna do the same thing for all the sticks, so we get generally weaker and at risk in the opposite condition of plentiful paper before the plane sizes down rather than becoming unflyable."

- **What is new** (spec 9.1): each part of the plane has a number for how much the plane needs it. When a place lacks a part and the inventory is empty, the part that is needed least gives its own. Paper: the cabin's coverings, the hulls' level faces, the faces that stand (for a stick across), the wing's rows from the back. The tail, the fins and the control strips keep theirs. Sticks: the cabin's, the tail's braces, the wing's two ends.
- **The limit is the flight itself**: the auto trim solves the plane as it stands. When level flight takes more than all engines give at full throttle with their bands at 75%, and she has moved all that she can, the cabin comes off after 2 s, and then an engine, with the player's count.
- **How low it goes** (rigid trims, sticks across the hulls' standing faces): one engine flies level on 71 of its 150 squares, two with the cabin on 128 of 372, three on 182 of 418, four on 236 of 558, five on 278 of 604.
- **The wing gives rows, not its ends** [a finding]: a wing with its back rows bare keeps its span. It flies with half as many squares again gone as a wing with bare ends.
- **A correction of build 221's record**: it says that in level flight the hulls' coverings carry nothing. That held for two engines. The start plane with a bare hull cracked its nose in level flight, at 4.1 m/s and 167 mN of pull, and that bay then leaned until its diagonals were 5.6% off. The hulls have no sticks across their bays, so the paper of the faces that stand is their strength. So these faces swap their paper for a stick across, in one step. With them the planes with one and two engines flew at their limit with no crack, and no bay of a hull stood more than 0.06% off its diagonals. The swap costs weight: 5 g on the start plane's 51 g.
- **What else the lab flights showed**: (1) The spider took a cracked, bent stick off the nose in flight, so the engine stopped, and the new stick did not fit the bent nose. Now the bent sticks of an engine's hull stay on in the air. (2) A lean plane that dived at 5.3 m/s lost squares to overspeed all the time. She kept the paper on board for tail squares that could not take it, and the verdict waited for her work for good. Now such a square keeps no paper from the others, and the verdict's 2 s run on while she works. (3) With the cabin off, the lean plane with two engines went from 118 g to 100 g, and from 1.13 of the thrust at 75% to 0.59. It then held its height.
- **No engine left** (Tony, 2026-12-24, 13:45, while this build was in work: "If all engines are knocked off, all tge throttles should be off too, so you naturally float and start frame repairs after a bad crash."): all throttles go off when the last engine comes off (spec 9.3). In the lab the start plane lost its nose with the throttle at full: the throttles went off with the next read of the structure, and the float took the plane 0.8 s later.
- **The drag of a bare frame** (spec 7): four times the faired drag for a stick whose squares have all lost their paper. The GPU's air is the same as the CPU's within 0.03 uN a joint, with 712 bare sticks.
- **Which sticks are spare**: in the lab the plane with two engines flew level without its tail's braces. Without its spar's braces 10 glued ends broke, and none broke when only the outer 30% were off, which the wing's ends hold already.

**Checks here**: 209 of 209 unit tests, 530 s. The accept test's air check and the check of a square that bends, alone in the browser here (22 s): right. Lab flights of the lean planes with one and two engines, the swap in flight, and the cabin's leave at the limit.

**Calls that later calls replaced**: the count that stays after a loss (09:57: "The target plane build stays.") holds above the lean limit alone. The next engine no longer waits for the paper of its cabin and its level faces.

### Build 223: the super build and the long wing (2026-12-24)

Tony, 2026-12-22, 21:04: "When the engine is ready, it should be a player decision to build it unless super build is activated, then it builds to extents it activates till lost. That makes the repair a super heal that grows us larger and forces the spider to work the plane back smoothly because the spider doesn't get new parts from inventory when oversize. It must scavenge the plane down as bits go, and stow sticks that can't be papered." While Claude worked on it he wrote, 2026-12-24, 15:03: "We should actually just grow more wing  on the super build overage. Rather than dropping engines in that aren't scheduled." and "And tail duh." And at 15:01: "The shadow should anchor on plane heading, it's wierd on the camera." On his phone build 222 passed (14:58, the log with no words).

- **What is new** (spec 9.1): a super build's parts are free. It mends the plane, builds the engines that the player asked for, and then the wing and the tail grow at both ends, a bay of each a side with every step, up to the wing and the tail of a plane with two engines more. The long wing stays until it is lost. While it stands the inventory gives nothing: a hole takes the paper of the outermost bays, and the sticks go into the inventory.
- **The drift in Claude's reading**: up to 15:03 Claude had planned engines past the player's count, up to five. Tony's two messages came before any of that was written.
- **No new part in the frame**: a longer plane's wing and tail are those of the larger planes, so only the marks of the forms are new. Every table of the frame, the lattice and the levels came out as at build 222, bit for bit, but the drag flags of a few sticks that stand bare in a longer plane. So planes with four and five engines have no longer wing.
- **The tail must grow bay for bay** [a finding]: with the wing alone, or with half as much tail, the pitch margin falls and the elevators reach their end.
- **What the lab flights showed**: (1) In the first flight the plane banked 11 degrees while the tips came off. She built five parts on one side and then their five twins, the auto trim read the plane between the two, and its angles then held a plane that was even again. Now each twin follows its part at once in a super build: 4 degrees. (2) The run of 8 s was too short for two engines at once, and an engine without parts would have come down again. Now the run lasts as long as its parts need. (3) After Home she still aimed at the long wing. (4) A lost end never left the lab's step, so she waited for its places for good. The lab has the game's leave now (`LEAVE=1`).
- **The shadow** (spec 5.1): the light turned after the camera since build 216, so a look round the plane swung the shadow. Now it turns after the plane's heading.

**Checks here**: 213 of 213 unit tests, 443 s. The page's start: no error. Lab flights on the CPU step: super builds with one and two engines in the air and with one on the ground, and the longest wing with its left end cut off. The accept test has a new live line for the phone, the long wing.

**Calls that later calls replaced**: a super build past the player's count of engines (2026-12-22, 21:04: "it builds to extents") is more wing and tail now. The super build's parts from the inventory (Claude's reading of build 204) are free again.

### Build 224: the quick trim, the limits of the count, and three mends of the picture (2026-12-24)

Tony, 2026-12-24, 17:12, with build 223's log (every line right but the long wing's): "1. A. 2. You can't set engines higher than the stable band requirement -25%,  similarly the lean and weak thresholds prevent higher settings and reduce the setting. The parts counters are kind of confusing wor what the fraction means sometimes. I'm noticing paper hanging that pops into place instead of smoothly sliding. The camera must take better care to not go behind the ground. Move options and the powers around the corner again but make them and the  bands part a little transparent." (1 A: four and five engines keep their wing in a super build, which only mends there. 2: his answer to the question whether a super build may give engines for free.)

- **The long wing's dive** [a finding, from his log: 13.8 m of height lost, 20 degrees of bank, 5 paper edges torn]: the auto trim came too late. A solve took about 110 calls of the lattice's air, and the phone made one call a refresh, at 4.3 ms. So a trim acted 80 to 140 steps after its read, while the plane grew from 55 to 88 g in 5.6 s and its elevators' angle went from 0 to 9 degrees. Claude's lab let a trim act after 12 steps and did not show it. With the phone's delay the lab shows the same dive: the nose swings between 19 degrees up and 24 down, the plane stalls at 2.3 m/s, and it falls 24 m in 4.5 s. With a third of that delay it does not dive.
- **What is new in the trim** (spec 9.4): a solve starts at the last solve's balance, goes along the slopes that it has, and steps at once to about the right attack: 33 calls in place of 108 on a chain of 25 planes, with the same angles within 0.02 degrees. And a call counts only the panels that stand: 0.3 to 1.5 ms here in place of 3.4. So a solve takes between a seventh (five engines) and a thirtieth (one engine) of the time. The page gives it 2 ms a refresh (1 before).
- **In the lab with the phone's new delay** the planes with one and two engines keep their height within 0.4 m and their bank within 5 degrees while the long wing grows and for 3 s after it.
- **The long wing's check** judges the height now (3 m at the most), and it reads the inventory only until the wing stands whole. In build 223 a bay that came off after the run put its parts into the inventory, and the line called that wrong.
- **The limits of the player's count** (spec 9.1): three quarters of the bands of continuous flight (87, 122, 219 and 258 for two to five engines), and the parts on board for that plane, lean as she builds it. A count that does not hold any more goes down to the engines that stand after 2 s.
- **The counters** (spec 9.3) show what is on board, with no fraction. What is missing stands under them in words.
- **Hanging paper** (spec 6.2): the glue of a sheet that hangs holds again at one step, and the picture put the sheet at its place in the next one. Now the sheet turns on its hinge to its place in up to half a second. A corner that hung 96 mm away comes home at 4.6 mm a step at the most.
- **The camera** (spec 9.5) knew the ground's height under the plane alone. Of 400 random places and courses in the valley (at his world scale, with the pole of a large plane) the eye of build 223 stood under the ground at 5%, by up to 7 m. Now it looks at the ground along the whole line to the plane.
- **The buttons** (spec 4.5) stand left of the small viewport again.
- **What the lab also showed**: a long wing that gets into a dive does not come out of it by itself. At 5 to 8 m/s the plane bends, and the trim's elevators do not lift the nose. It belongs to the check of the trim at speed (spec 2.2, item 2).

**Checks here**: 218 of 218 unit tests, 457 s. The page's start and the count's limits on the page: no error. The check of the sliding paper and the one of a square that bends, alone in the browser here: right. The lab flights above.

**Calls that later calls replaced**: a player who promotes a plane at any time (build 219), and at the start for 3 or 5 engines (2026-12-23, 21:30), can do so now only within the bands and the parts on board. The count that stays after a loss (09:57: "The target plane build stays.") stays as long as the parts on board can build that plane.

### Build 225: generous at first (2026-12-24)

Tony, 2026-12-24, 17:55, on Claude's question of build 224 (the second engine now needs 83 bands more than a flight starts with, about 380 m of flight: A: the band rule for every engine, B: the second engine needs parts alone): "A. But be generous at first with the drips."

- **What is new** (spec 5.6): while the player's count is one engine, the pickups that come into view are the big ones, in the mix of what is still missing for the second engine. The page decides each one when it first shows, so no number changes on the screen. It counts on half of those that hang ahead, so the gifts end by themselves once the second engine's bands and parts are on board or nearly so.
- **What it brings** (worked out over 40 valleys at his world scale, at 3.4 m/s): the second engine can go up after 37 s in place of 115 s for a player who takes every pickup, after 70 s in place of 234 s for one who takes half, and after 103 s in place of 363 s for one who takes a third. The pool then holds 94 to 101 bands, so the third engine (122) stays a stage of its own.
- **After a bad crash** that leaves one engine and few parts the gifts come back, until the second engine can go up again.
- **The take's input** holds what the pickup held, so a replay takes the same.

**Checks here**: 219 of 219 unit tests, 429 s. The page's own first pickups and a tap on one of them: right, no error.

### Build 226: the sound (2026-12-24)

Tony, 2026-12-24, 17:45, in his sound conversation, with the numbers that he had tuned by ear on the sound test page (`soundlab/`): "final numbers ship it with the builder and expose em in the ui. I thiinnk we probably can merge so this is just in now." On his phone that page took 1.72 ms of CPU a frame for the sound at 13% of the time, against the perf spec's 0.5 ms, on its own thread, at 60 fps with no late frame.

**What is in**: the test page's generator as `proc/sound.js`, its thread as `proc/speaker.js`, and `proc/hear.js`, which tells it what the game does (spec 14). A crash is live: the summaries of the step count its breaks, so no recording plays. The options have the sliders, a switch, a copy and a reset (4.5). The game's time starts at 13% and 100%, his numbers.

**The cost** (mean ms of CPU for a 16.7 ms frame in node here, his numbers, all parts at once): the first generator 0.50 in a cruise and 0.55 in the large crash, the new one 0.14 and 0.19. The new one takes 0.23 to 0.27 at 48000 samples a second: one table of noise, tighter loops, the props' slow parts at every fourth sample, and the sliders' math only when one moves. The rest comes from 32000 samples a second. At 48000 its band levels stay within about 1 dB of the first generator's. At 32000 the top octave, over 10 kHz, is 2 to 5 dB lower.

**The live crash against the test page's recordings** (the CPU step's own nose drops through `proc/hear.js`): the small plane 12 snapped sticks and 241 glued ends (the recording: 12 and 232), the large one 70 and 1630 (70 and 1575). The first loud sample comes 5 ms after the page knows of the hit, about two frames after the step that the picture shows.

**Mended on the way**: a volume of the crash also scaled the flight's rustle. The monitor said "over" in its first seconds, since a sound thread's clock gives whole milliseconds. A plane that starts with loose squares on the ground made them land again.

**Checks here**: 233 unit tests, 511 s (14 of them the sound's): 232 passed, and the one that held the old starts of the game's time was right once it had Tony's 13% and 100%. The built page in a simulated browser with made-up summaries: the start, the roll, a climb, a hit, the slow motion, each option, the switch, Home: no error. No GPU test here: the phone's run is Tony's.

### Build 227: the crash math on the GPU (2026-12-24)

Tony, 2026-12-22, 18:57: "The problem is those long bits on the cpu. That's meant to be figured on gpu. The plane is meant to be like a state machine in a dumb way", and 20:11: "I'm not trying to collapse what we have. I'm trying to integrate the expensive part the cpu is doing into what the GPU is doing." With build 224's log on 2026-12-24 at 18:21, and build 226's log (the sound's build) at 19:47: both fail by the long wing alone.

- **What is new** (spec 6.7): the solve's coarse correction has fixed blocks, made once from the design. The GPU adds up in each round what holds them, from the parts as they stand in that moment, and solves them together exactly. The CPU's job for it (2 s of work after each change, whose result acted 3 s later) is gone, with 13 kernels.
- **The long wing's dive** is not mended: its cause is the air's lattice, which the CPU still makes. Claude first named the wrong table to Tony, and sent him the correction in the same turn (two things had changed at once in the lab). Build 228 is that step.
- **The proof** (glued ends broken / sticks snapped / paper squares peeled, on the CPU step):

| The crash | Build 226 | Build 227 | Solved to its end (8 rounds) |
|---|---|---|---|
| The start plane at 10 m/s, nose first, from 5.0, 5.3 and 5.6 mm | 263 / 12 / 32, 227 / 13 / 36, 270 / 17 / 45 | 333 / 19 / 53, 366 / 17 / 79, 321 / 11 / 51 | 350 / 18 / 73 |
| The start plane at 6 m/s, 45 degrees | 68, 64, 61 ends | 75, 70, 73 ends | 126, 123 ends |
| Two engines at 10 m/s, 60 degrees | 528 / 24 / 54, 563 / 22 / 65, 607 / 15 / 64 | 722 / 18 / 92, 737 / 21 / 115, 916 / 17 / 150 | 972 / 20 / 173 (from 5.0 mm) |

  The same parts break, and the pieces have about the same sizes. More glue breaks in the wing and the tail, because the shock reaches them in the same step.

- **One step against the converged one** (the root mean square of the joints' distance, um, for five states out of crashes of the start plane; the levels' two rounds / the new two rounds / the new one round): 170 / 60 / 93, 200 / 79 / 214, 139 / 47 / 70, 142 / 43 / 65, 84 / 20 / 34. With two engines: 23 / 24 / 28, 18 / 13 / 17, 16 / 12 / 15, 86 / 63 / 69.
- **What did not work**: blocks of whole cross sections alone broke only half as much glue in a crash at 45 degrees. A loose joint on a slack, cracked stick stepped 0.1 m and made the line search refuse the whole plane's correction: the fading pull had no stiffness in the matrix. A block that a cut went through belonged to the piece with most of its joints, and its other joints then stood still in the plane's own correction: now it belongs to the plane.
- **The GPU against the CPU step** (the software GPU here, each kernel's own check alone): three free steps within 0.09 um, a hit's eight slots within 0.49 um, on the wheels 0.12 um, the nosedive 0.03 um, the debris 0.05 um, the pieces 0.06 um, the growth's slots within 0.6 um.

**Checks here**: 234 unit tests, 454 s, all right.

### Build 228: the music (2026-12-24)

Tony, 2026-12-24, 21:41, in his sound conversation, with two files: "Drifting beneath is the general theme. The other is the battle theme. Loop em with a few minutes silence between for general. And just loop the battle. The battle theme plays when birds attack."

**What is in** (spec 14): the player (`proc/music.js`) and the two themes as files beside the page (7.9 MB together). The page's own size stays 2 MB, and the browser streams a theme when it first plays. Unpacked whole in memory the two would take 175 MB, so the page never does that.

**What waits**: the battle theme's call from the birds, which the new code does not have yet. The sound test page has a button for an attack, so the change between the themes can be heard there.

**The levels**, measured (EBU R 128): the general theme -14.1 LUFS and the battle theme -14.9 in Tony's files, a cruise with every sound beside the stream about -17, and at the stream's usual distance some 4 dB under that (worked out, not measured). The themes play at 0.32 and 0.5 of their files' level: -24 and -21.

**The cost**: 0.11 ms of CPU for each 16.7 ms of music to unpack here (one thread), and under 0.001 ms a frame of the page's own thread.

**Checks here**: 243 unit tests, 350 s (9 of them the music's, with a stand-in for the browser's player: the loops, the silence, an attack and its end, the switch, a hidden page, a page with no music folder). The built page in a simulated browser: no error.

### Build 229: tabs in the options (2026-12-24)

Tony, 2026-12-24, 22:20, on the question if the music should have a volume slider: "Volume and effects sliders, sound gets a tab. Graphics will get a tab. Terrain will get a tab, etc", and "And all tge sound shit."

- **The tabs** (spec 4.5): Game, Sound, Graphics and Terrain. The settings that stood in one list moved into them. The only new settings are the two volumes that he asked for.
- **The volumes**: Music and Effects, from off to +6 dB, first in the Sound tab. The sound test page has both on its Everything panel, and its copied numbers name them.

**Checks here**: 245 of 245 unit tests, 379 s. The built page in a simulated browser: each tab shows its own settings alone, both volume sliders move what they name, the last tab is kept, no error. The sound's CPU time is as before: 0.26 ms for a 16.7 ms frame with every part at once.

### Build 230: the clean break (2026-12-24)

Tony, 2026-12-24, 22:01, after he flew build 227: "It's gotta be a little stronger", and "Let's try 2/3rds back to 226, though the damage spreads to everything right now, and I want it to shatter clean kinda without breaking the bulk so much in a light crash." At 22:18: "Stop. What half of what a step does did you delete and why?" (none: Claude had compared the step's times of two different planes at two different speeds of the phone. The right pair, from the logs of builds 224 and 227: 10.3 ms and 8.0 ms a step in flight, 26.6 and 9.7 ms on the ground, 64% and 79% of real time.) At 22:23: "Yeah let's get on either it but some splintering was desirable to keep the carnage feel and blow some panels around."

- **What was wrong**: every glued end had the same strength, so the first shock of a light crash passed the limit all over the wing in one slot of 1 ms (41 ends at once at 6 m/s). Each joint cracked a little and none broke through.
- **The rule** (spec 6.2): the glue at a joint is one lump. While it is whole, each end there holds 1.5 times the glue's strength. With a crack in it each end that is left holds 0.8 times. Once 60% of its ends let go it holds no paper, so the squares there let go of it. So a sound joint takes more, a joint that starts to go goes whole, the load leaves its neighbors, and the panels round a shattered joint fly off.
- **The numbers**, from a ladder of crashes of the start plane (393 sticks, 130 squares) on the CPU step, the first 0.2 s: glued ends broken / at how many joints / whole panels off, from 5.0, 5.3 and 5.6 mm:

| The crash | Build 227 | Build 230 |
|---|---|---|
| 6 m/s, 45 degrees | 74 / 42 / 0, 69 / 39 / 0, 72 / 41 / 0 | 15 / 8 / 0, 12 / 6 / 0, 9 / 5 / 0 |
| 7 m/s, 45 degrees | 155 / 79 / 0, 130 / 70 / 0, 135 / 74 / 0 | 84 / 41 / 3, 104 / 48 / 4, 73 / 36 / 1 |
| 8 m/s, 45 degrees | 105 / 58 / 0, 145 / 75 / 0, 204 / 87 / 0 | 46 / 23 / 1, 58 / 24 / 4 |
| 10 m/s, straight down | 333 / 128 / 1, 366, 321 | 267 / 99 / 40, 375 / 122 / 49, 276 / 105 / 31 |
| Two engines at 10 m/s, 60 degrees | 722 | 463 / 183 / 48 |

  A panel counts here once its four edges let go. In the picture a square also flies when its sticks snapped: 0.25 s after the hit 2 and 3 squares fly at 7 m/s (6 and 25 more hang), and 7 and 54 straight down. Build 226 broke 263, 227 and 270 ends in the nosedive and 528 with two engines.
- **What was tried**: a new crack only at the joint with the highest load among its neighbors (no gain once a sound joint is stronger). A joint next to a crack with the glue's plain strength (the cracks then spread again over the wing). The strength by the share of the glue that is left (fewer clean breaks). A cracked joint at 0.6 (more ends in the nosedive, and a mend at such a joint would hold less).
- **Mended on the way**: the accept test's air check read the joints' air at a wrong place since build 227.

**Checks here**: 247 of 247 unit tests, 413 s. Each check of the changed kernels alone on the software GPU: the nosedive (149 breaks, 0 differ), a hit, the wheels, the debris, the pieces, the growth, the dice, the tack, the peel, the bent squares, the air (each joint's force within 0.08 uN): all right.

### Build 231: the spider webs a chunk (2026-12-25)

Tony, 2026-12-24, 22:01, after he flew build 227: "the spider has to repair bent stuff by priority of how bent it is quickly in flight. As it is even super build is useless. You bounce fairly light, crack a wing middle and it gets fused at a crazy angle and the only way to fix it was crash and float." At 22:11: "Rather than webbing the whole plane, the spider webs and fixes the largest near chunk. There was a prototype with spec in build 94." At 23:44, with build 230's phone log: "She webs right quick as the joints go below a critical amount."

- **What was wrong**: webs pulled only while the float carried the plane at rest. In the air a stick that stood too far off to glue waited for good, so a folded wing stayed folded.
- **The chunk** (spec 6.4): a part of the plane that fewer than three joints hold. She finds it in each read of the marks and webs it at once, the ones out of their place first, then the largest. Then she glues it before all other work.
- **The webs in flight** (spec 9.6): build 94's, one along each damaged stick, but inside the solve. A web holds its two joints at a length that closes on the stick's own by a sixth a step, and turns each cracked end back to its angle. It pulls on both joints alike, so it does not push the plane. Bare squares at the crack get webs along their diagonals: a tail's end on straight parallel sticks swung sideways without them.
- **What the lab taught**: webs at 6 N broke the chunk that they saved, since glue bears 0.06 N sideways at the end of a stick. So a web pulls hard only along a stick that stands at its angle. And a part that had folded right over stayed on the wrong side, with every length right. So a web on such a stick is a string: it pulls, and it hardly pushes.
- **On the ground** the webs take one chunk at a time too, and all that broke off comes home at once, nearly three times as fast as before.
- **The super build** webs the whole plane at once.
- `FBF.SOLVE.wide` is 9, by the phone's times of build 230 (1.25 ms a solve, 1.39 with 6).

**Build 230 on the phone** (2026-12-24, 23:44): FAIL by the long wing alone (4.5 m of height lost, 3 m may). A step of the start plane in flight 7.57 ms, on the ground 9.40 ms, 82.7% of real time. The splat of the start plane: 261 glued ends, 21 snapped sticks, 52 squares on the ground.

**In the lab** (the CPU step, the start plane but where it says otherwise):
| What | Build 231 | Before |
| --- | --- | --- |
| A wing and a tailplane that cracked through in a cruise, 12 of 14 sticks | webbed 11 steps after the crack, every stick whole after 1.1 s | bent for good |
| The same on the plane with two engines, a wing half of 41 joints | back in its place in half a second, whole after 1.4 s | bent for good |
| A wing's end cut clean off in a cruise (16 sticks) | back in its place in 0.8 s, glued on after 1.8 s; the small end of the tailplane was lost | lost |
| A dive at 9 m/s, 50 degrees nose down | in shape within 3.4 mm after 1 s, before it came to rest; it stood on its wheels, and the last crack was glued after 3.5 s | broken in two, home at 7 s, 56 cracks left at 9 s |
| A super build on a crashed plane with 94 cracked ends | 7 left after 0.9 s, in the air | the bent sticks waited for the ground |
| A wing's end cut off at rest on the ground | home and glued after 1.5 s, whole after 1.9 s | 2.4 s and 4.2 s on the phone |

**In the page's own loop** (the software GPU, a cut at rest on the road): her webs went on 4 steps after the cut, the wing's end was home after 0.39 s of game time, and she had glued it on 40 steps later, before the float took the plane.

**Checks here**: 250 of 250 unit tests, 468 s. The software GPU against the CPU step: the growth's check with six slots of webs in flight (within 3.2 um, no mark, piece or square different), the step, the nosedive and the pieces.

### Build 232: the monitor in the options (2026-12-25)

Tony, 2026-12-25, 07:33, in his sound conversation: "Put full screen on the top bar nest to game, rather than in the settings.  Graphics settings should also show the rendering details, resolution, and most of the perf monitor stuff. Game shows the graph and frame rate." Claude read "Game" as the game's screen. At 07:34: "No game options gets the perf visual and a legend."

- **Full screen** is a picture button on the options' top bar, left of the Game tab.
- **The Game tab** has the frame rate, the graph and its legend. Each color has its number.
- **The Graphics tab** has a list of 29 rows: the picture's details (new: the resolution, the pixel scale, the GPU's name, the color format, the samples, the shadow, the sticks, squares and triangles), the times, and the simulation.
- **The Sound tab** has the lines of the sound's cost and of the music.
- **The panel on the game is gone.** Hide panels hides the status line alone now, so it reads Hide status.
- The graph's green and red looked alike to some color-blind eyes. They are a blue-green and an orange now, which passed a check.

### Build 233: the sound takes less time (2026-12-25)

Tony, 2026-12-25, 08:27, with build 232 on his phone: "It gets up to 1.01 ms in a crash. Double the 0.5 and parks around. 0.8ms. I think it will be fine, it all sounds really good. Unless there are simple optimizations that won't reduce the quality."

- **What took the time**: with every part at once a crash is two thirds of it, and in it the sticks' rings, the loose sheets, the banks and the clicks, each about as much. And the state's sliders lay in the browser engine's slow form, which every block read.
- **What changed**: the sliders' state in the fast form, and at rest while no slider moves. The sums in f64. A voice's four modes in one loop, the high two at rest once they are faint. The sheets' filter and the limiter with less waiting.
- **The time here**, ms of CPU for a 16.7 ms frame, build 232 and build 233 in turn in one run:

| Part | Build 232 | Build 233 |
|---|---|---|
| Everything, in the crash | 0.38 | 0.31 |
| The crash alone | 0.26 | 0.19 |
| The flight | 0.055 | 0.042 |
| Five props | 0.077 | 0.062 |
| The river | 0.058 | 0.037 |

- **The sound is the same**: both generators from one seed, sample by sample, over 7 s: the difference is 83 dB or more under the crash, and 141 dB or more under the flight, the props and the river.

### Build 234: the nose crumples, the plane stays (2026-12-25)

Tony, 2026-12-25, 06:54, with build 231's phone log: "A. But she should start catching at B

These are still smashing down to little lumps in a hard crash. The whole plane is gone after a hard hit, still.  I thought I said 2/3rds of the way back to the lesser destruction we had before.   The old nose crashes were almost perfect."

- **The drift**: at 22:01 the day before he asked for "2/3rds back to 226". Claude read that for the light crash alone. The hard crash stayed at build 227's level, and build 230's paper rule made it worse: the whole plane's splat on his phone left 1 square on the ground at build 219, 93 at build 226, 194 at build 227 and 229 at build 231.
- **The cause**: build 226's solve stopped short, and the slot's end moved the plane as a rigid body to keep its momentum, so a hit slowed the plane with no load in its frame. Build 227's solve converges. Then a hit runs through the whole frame, and nothing took the speed out of the torn parts: a cracked end turned freely, and a snapped stick held nothing.
- **Torn glue drags**: a cracked end holds against its turn with the moment at which it broke, and it stays where it stops.
- **Snapped sticks take work**: their halves push on each other while they fold, with half of the wood's strength at the break.
- **The paper at a broken joint** lets go once all of the joint's ends are off, not 60% of them.
- **The spider catches earlier**: her webs go on a part that fewer than five joints hold (his B). Fewer than three (his A) comes before the others.
- **A fault of build 231**: she began the same chunk again and again (10830 times in his flights). And on the GPU a snapped stick with a web on it still held its paper.

**Hard crashes in the lab** (the CPU step, the start plane, the mean of five starts each):

| Crash | Measure | Build 226 | Build 227 | Build 231 | Build 234 |
| --- | --- | --- | --- | --- | --- |
| Straight down, 10 m/s | still in the plane's shape | 61% | 47% | 33% | 60% |
| | squares that stay whole | 69% | 56% | 37% | 61% |
| Straight down, 8 m/s | shape | 72% | 64% | 60% | 79% |
| | squares | 84% | 68% | 35% | 83% |
| 45 degrees, 10 m/s | shape | 80% | 67% | 49% | 85% |
| | squares | 87% | 79% | 53% | 89% |
| 60 degrees, 8 m/s | shape | 84% | 77% | 48% | 85% |
| | squares | 95% | 94% | 74% | 96% |
| The mean | shape | 74% | 64% | 48% | 77% |
| | squares | 84% | 74% | 50% | 82% |

**The whole plane** (845 joints, 227 g, one run each; the share of its mass in the five largest rigid parts, and the largest one):

| Crash | Build 226 | Build 231 | Build 234 |
| --- | --- | --- | --- |
| Straight down, 10 m/s | 75%, largest 51% | 38%, 10% | 63%, 15% |
| Straight down, 8 m/s | 65%, 22% | 72%, 27% | 87%, 33% |
| 45 degrees, 10 m/s | 90%, 62% | 58%, 22% | 92%, 39% |
| Squares that stay whole (the same order) | 61%, 58%, 71% | 28%, 50%, 39% | 56%, 66%, 68% |

So the whole plane breaks into a few large parts again. In the straight nose dive at 10 m/s its wings now break off at the roots, where build 226 kept them on the hull. A ground that gives more, and one that bounces less, did not change that. Tony's call is open: the wings come off as large parts (A), or stronger wing roots (B).

**Light crashes**: at 6 m/s and 45 degrees 18 ends at 9 joints and 2 paper edges (build 231: 16, 9 and 18), at 8 m/s 56 ends at 26 joints (50 at 24).

**Repairs in the lab**:

| What | Build 234 | Build 231 |
| --- | --- | --- |
| A wing that cracked through in a cruise | whole after 0.74 s, never more than 2.4 mm off its place | 1.2 s, 11 mm |
| The same with four long sticks left | caught and whole after 0.72 s | not caught |
| A wing half of the two-engine plane | whole after 1.1 s | 1.4 s |
| A dive at 9 m/s, 50 degrees nose down | in shape after 1 s, the last crack glued after 4 s | 1 s and 3.5 s |
| A wing's end cut off at rest on the ground | home within 1 s, glued on after 1.25 s, whole after 1.8 s | glued on after 1.5 s, whole after 1.9 s |

**What did not help**: a softer ground (a hit then lasts longer and lower, but at 45 degrees the hull broke at the gear), and stiffer splinters.

**Checks here**: 252 of 252 unit tests, 492 s. The software GPU against the CPU step: the step (0.2 um), the tree hits (0.09 um), the nosedive (0.03 um, 105 breaks, none different), the debris (0.05 um), the pieces, and the growth with the webs and the squeezed plane (no mark, piece or square different).

### Build 235: a bent wing unrolls, and each part is glued once (2026-12-25)

Tony, 2026-12-25, 10:23, with build 234's phone log: "A.
But the repair/straightening step should be more successful.  As it is, it is still kinda building everything twice instead of 3/4 and done, building parts that break a minute later. The wing should be worked flay outside in. And the motion should propagatethrough the structure as er go such that a "curled up/rolled up" wing unwinds from the root without breaking off or losing all its paper twice."

And at 10:55, while this build was in work: "Idk man this is almost so close to perfect already I almost told you to stop work." and "Build 234."

- **"A"** settles build 234's question: in a straight dive at 10 m/s the wings come off at the roots in large pieces, and that stays.
- **What he saw**: when a wreck came to rest and the float took it, the ground had webs of its own. A damaged stick that did not fit held nothing while they pulled, and each joint went straight to its place by itself. So a wing that hung on its cracks fell apart into its sound parts at that moment, its paper tore off, and she built again what she had glued before.
- **One law of webs**: the webs of the air, along each damaged stick and inside the solve, act on the ground too. On the ground they lie on the whole plane at once. The haul brings only what broke off.
- **How Claude read "outside in" and "from the root"**: a rolled-up wing has its root in the outer layer. All of its folds open together, and each part rides on the one that is nearer to the root. Nothing comes off first.
- **What broke in the first tries**: webs that caught a part from 13 cm away (136 ends in 0.2 s), and the webs across bare squares, which pushed across the folds (20 to 46 ends in a rolled-up wing). On the ground the first ones are gone, and the second ones go by the joints' turns now. The webs also pull more gently there, since nothing hangs on them while the float carries the plane. In the air and on the crane they pull as at build 234: with the gentle numbers a folded plane on the crane stayed folded.

**The same wreck, mended by both builds** (the CPU step in the lab, from one saved state of a hard crash):

| Wreck of the plane with two engines | Build | Broken when the float took it | Built | More than once | Broke during the repair | Still broken |
| --- | --- | --- | --- | --- | --- | --- |
| A bent fuselage and a bent wing | 234 | 205 sticks, 85 squares | 211 parts | 21 | 18 glued ends, 34 paper edges | 40 sticks and 79 squares after 5.9 s |
| | 235 | the same | 290 | 0 | 1 paper edge | none after 5.25 s |
| A wing half folded up, first on the crane | 234 | 219 sticks, 72 squares | 143 | 13 | 4 glued ends, 13 paper edges | 112 sticks and 57 squares after 4.6 s |
| | 235 | the same | 291 | 0 | none | none after 5.6 s |

**A wing rolled up in the lab**, at rest: rolled by 80 to 300 degrees it is flat again after 0.8 to 1.4 s, with 0 to 5 new cracks and 0 to 4 paper edges.

**In the air** the three cracked wings of build 234's record are whole as soon as before.

**Checks here**: 253 of 253 unit tests, 519 s. The software GPU against the CPU step: the growth with the webs in the air, on a bent and a folded tail on the ground, and the haul (0.4 um at the most, no mark, piece or square different).

### Build 236: the night, the birds and the fire have their sounds (2026-12-25)

Tony, 2026-12-25, 11:29, in his sound conversation: "We need a bunch of birdcalls. And we need fire noise. And we need... crickets.and frogs." At 15:00, with the sound lab's page on his phone and his numbers: "The night has way too much going on. The not battle guns blazing part is peaceful zen flying." At 15:11, asked whether they go in the game with their sliders in the Sound tab: "Quietly though. Barely below the music, blended witht the props. Birds are a little louder."

- **What is in**: `proc/wild.js` from the sound lab. The crickets and the frogs sing at night. The birds' calls and the fire are ready, and wait for the birds and the fires in the game. The Sound tab has three more groups, with 26 sliders.
- **Why the night was too busy**: at the lowest "How many" the crickets still sang for 99% of the time and the frogs for 93%. Now the animals take turns, with some seconds of quiet between them. That slider is now "How busy".
- **The loudness**, measured by BS.1770 through a low cut at 500 Hz, as a phone's speaker plays it:

| Sound | LUFS |
|---|---|
| The battle theme | -22.9 |
| A wave of birds | -24.8 |
| The general theme | -26.8 |
| One bird's call, the mean of all twelve | -27 |
| Five props | -27.0 |
| A plane on fire | -29.9 |
| The night | -30.2 |
| One prop | -36.9 |

- **The CPU time here**, ms for a 16.7 ms frame: the heaviest moment (the large crash with five props, the wind and the water) 0.15 before, and 0.20 with a wave of birds, a fire and the night on top. The night alone takes 0.02. With no night, no bird and no fire they take nothing. The page's own thread takes 0.001 ms.
- **What was there sounds the same**: with the three off, the old and the new generator make the same samples.
- **The plane's shadow has a light that stands still** (from Tony's brush conversation, 893ccb8): this is the first page with it. The first cut of this build went out some minutes before with the old light. Its picture was not seen here.

**Checks here**: 261 of 261 unit tests, 264 s. No kernel changed, so no GPU check ran.

### Build 237: the first birds (2026-12-25)

Tony, 2026-12-25, 17:23: "Collect the data and requirements for birds and let's design how they fit into the game and build the crow and one bird that bites a stick or paper off us.
Ask clarifying questions."

His look for the birds (17:53), his answers (17:56) and his "Solid. Sure send a bird button." (18:29) are in spec 12.9, with the design as built.

- **The bite** is a force and a peel, not a mark that a script sets: a hold loads the joints of the part, and the beak's pull peels the paper edge by edge with the paper's own peel energy. A stick lets go when the pull bends its glue past the break. On the start plane a square comes off in 3 slots and a stick in one, on the CPU step and on the GPU step.
- **The plane feels it**: the tug is 4% of the plane's weight, and it turned the start plane 7 degrees in 0.7 s when the merlin hung on a wing's tip.
- **The shake**: the part moves away from the bird's own steady way by 5 cm when the pilot does nothing, and by 12 cm after 0.5 s of a full stroke of a wing's strip. The merlin's neck gives 9 cm.
- **The lock of the line** (spec 12.9): with build 94's rule the merlin missed by 1.7 m a plane that nobody steered, because the spider was building it.
- **A fault that the lab found**: the spider mended the tail's square while the merlin still pulled at it. She leaves a part in a beak alone now.

**The cost**: a tick of the birds takes 3 to 5 us on this computer, the cutout's mesh about 0.8 ms and the strokes 0.2 ms, and only while a bird is there. The GPU draws one picture of 512 px and two small passes for a bird in each view. The phone's time is not measured yet.

**Joined**: this was build 235b while Tony flew it. The bent wing (build 235) and the night's sounds with the shadow's still light (build 236) went to the repo in the meantime, so the birds are build 237, on top of both.

**Checks here**: 267 of 267 unit tests, 313 s. On the game's own step in a software GPU: a merlin's bite at the wing and at the tail, the crow's trade, and the growth's check, where the bite peels as on the CPU step.

### Build 238: the first birds call (2026-12-25)

From Tony's sound conversation. His words for these sounds: "We need a bunch of birdcalls." (11:29) and "Quietly though. Barely below the music, blended witht the props. Birds are a little louder." (15:11). Build 236 made the calls, build 237 the first two birds, and this build joins them.

- **The merlin** chips as it circles. Its attack chatter begins with its warning, 1.5 s before the dash, so an ear knows when to turn. Its beak closes on the plane and it falls silent. One that flees chatters as it goes.
- **The crow** caws as it comes beside the plane, gives its rattle as it stands beside the nose, waits in silence, and caws as it leaves with a trade.
- **The sound reads what the birds do** (`flock` in `proc/hear.js`), so `proc/birds.js` did not change. A call flies with its bird, slows down with the slow motion, and does not come late when the sound is switched on again.
- **The hush**: the generator had no way to end a call. The merlin's chatter lasts up to 3 s, and its beak closes 1.9 s after the warning began.

**The loudness**, measured as in build 236 (LUFS, through a phone speaker's low cut), with the birds where they fly, seen on an upright phone:

| Sound | Start plane | The largest plane |
|---|---|---|
| The battle theme | -22.9 | -22.9 |
| The merlin's attack chatter | -22.6 | -24.4 |
| The merlin's chips | -26.0 | -27.8 |
| The general theme | -26.8 | -26.8 |
| The crow's caws | -26.7 | -28.6 |
| The crow's rattle | -28.1 | -30.0 |

The crow's caws were 3 dB over the general theme at first, so they have 0.7 of their loudness.

**The CPU time here**, ms for a 16.7 ms frame, on the sound's own thread: the wind, one prop and the stream take 0.062, with a merlin that chatters 0.075, and with a crow that caws 0.075. With five props 0.077, and 0.090 with the merlin. The heaviest moment is as it was (0.19), since it had a wave of birds in it before. The page's own thread takes 0.0004 ms more while a bird is there. The GPU has no part in it.

**Checks here**: 273 of 273 unit tests, 271 s, 5 of them new. The birds and the fire sound the same as before, sample by sample. No kernel changed, so no GPU check ran. Nobody has heard it in the game.

### Build 239: from the fuselage out (2026-12-25)

Tony, 2026-12-25, 12:59, on build 235's two questions (1: how fast a rolled-up wing opens, 2: whether "outside in" means from the root):

"1. C 20 seconds would be fine even. It should come by adjusting the inner edge pont and smoothing the damage out the end.  You might get it mostly into shape and then crane it over. 

2. I was thinking of it rolled outside in. So to correct it you start at the famage closest to the fuselage and each segment pulls the outer in without breaking cause it's rigged with webs.  Starting at the tip would be impossible to clear given the constraints, the inside flat would exceed the diameter.  To unroll we go fuselage out."

- **What build 235 did**: all the folds opened at the same time, each part on the one nearer to the root. In the lab that works, but it is not what he meant.
- **What stood in the way**: what hangs on cracks alone still counts as a piece of the plane, and the solve moves it by nothing under a weak pull. With one segment pulling and the others holding, the wing stuck 58 mm off its shape. As a piece of its own it moves freely.
- **From the fuselage out**: her webs hold every damaged stick as it stands, so all that hangs beyond the first damage is rigged as one body. She frees the sticks of that first segment, the body goes home as one with its inner edge first, and she glues the segment. The next segment is the one behind it, out to the tip. The sticks farther out stay free until their turn. In a first version they all held again after each segment, and 35 glued ends and 40 paper edges broke.
- **Mostly into shape, then the crane**: a plane that lies over is mended as it lies first, and the crane comes once that brings little more.
- **A second fault, on the GPU alone**: a part of one joint got a turn from the rounding. It broke glue that still held.

**The lab** (the CPU step, the plane with two engines):

| The wreck | Build 235 | Build 239 |
|---|---|---|
| A wing rolled up under the plane by four folds of 60 degrees | whole after 4.3 s, 128 parts, 3 of them built twice, 4 breaks | whole after 5.2 s, 126 parts, each built once, nothing broke |
| The same wing rolled up over the plane | whole after 4.0 s, 121 parts, each built once, 3 breaks | whole after 5.0 s, 120 parts, each built once, 3 breaks |
| 290 broken parts from a crash, on the wheels' side | whole after 5.3 s, each built once | whole after 5.3 s, each built once, nothing broke |
| On its back after a hit at 10 m/s | the crane starts at 2.7 s with 259 cracked sticks | the crane starts at 6.9 s with 95 cracked sticks, the frame is whole at 27.5 s |

(The times of the first three count from the moment when the float has the plane.)

- **Two faults of this build's own first tries, which the lab showed**: the haul lost a part's inner edge as soon as her webs held the segment, since it asked for free sticks alone. For the few steps until the pieces' search had joined the part to the plane it turned the part away again (15 ends, 5 paper edges, 11 parts twice in one flight). And while the float took the weight, webs that pulled at full strength or let go at once broke the frame beside the fold.
- **The number**: while this build was in work Tony's sound conversation shipped build 236 and his birds conversation the builds 237 and 238, so this one is 239. The page has them all. The step's input has 116 words now: the birds' holds are its words 92 to 107, and her list came to the words 108 to 115, with input kind 22.
- **Seen, not mended**: after the crash on its back one paper square would not hold, though all of its sticks were whole. She tried it 10 times.

**Checks here**: 268 of 268 unit tests, 440 s (all of them after the merge). The software GPU against the CPU step: the growth with the webs that hold, the list, the pieces, the way home and the webs again (0.1 um at the most in those slots, no mark, piece or square different), the contacts and the pieces. The page starts with no error.

### Build 240: new paper lifts at once, and the nose holds (2026-12-25)

Tony, 2026-12-22, 18:57: "The problem is those long bits on the cpu. That's meant to be figured on gpu." The coarse correction went to the GPU at build 227. This is the other one, the air's lattice. At 15:52 on 2026-12-25 he wrote "Continue.", and at 16:37 he sent build 239's log: every line right but the long wing, which came down by 6.0 m (3 m may).

- **The lattice follows the paper by itself.** The GPU keeps the lattice's solved form, and up to four panels a step join it or leave it, exactly. New wing paper lifts two steps after the spider sets it (72 to 120 steps before). A part that breaks off gets a lattice of its own in the next steps. The CPU's job for it is gone (50 ms of the page's thread after a cut on his phone, in slices).
- **It did not mend the long wing.** Claude had told Tony that it would. In the lab the plane with a lattice that acts at once fell 12 m. So the late lattice was only one of the causes. The others:
  - **The longest planes with one engine are tail-heavy.** Their tail's weight draws the balance point behind the point where their lift grows (a margin of -0.13 of a chord, where the rule of build 211 asks for 0.06 or more). From 1.3 times their speed they dive on, also as rigid planes with a lattice that is right. Build 223 made these planes, and Claude did not check them by that rule then.
  - **Nothing held the nose.** The trim is a balance of the plane at rest in its flight, and it reads no flight. Each change of the plane made it swing up and down for some seconds, and in one of those swings the long plane went over into its dive.
  - **The trim came late, and for a plane that stood no more.** In a super build a read of the plane often finds a square on one wing whose twin comes a step later. The trim bent the wing's strips by 10 degrees each way for it, half a second later.
- **The tail's strips hold the nose now**, as the wing's strips have held the bank since build 162, with the same numbers. The nose's place is the trim's attack over the path that the thrust gives, so more thrust still climbs. A hold of the attack alone made the swings grow in the lab. The path's part stops them.
- **The trim comes with the part**: a solve looks at the plane with the spider's sent parts and her next part in place, up to 40 steps before that part stands. In a super build it takes the twins along that follow at once.

**The long wing in the lab** (one engine, nothing in the inventory, a super build 1 s after the start, with the page's own delays):

| The code | Height after 9 s | The lowest in 10.8 s | The most bank |
|---|---|---|---|
| Build 239 | 0.56 m down | 1.84 m down, in a dive | 10 degrees |
| The lattice on the GPU | 3.24 m down | 12.0 m down, in a dive | 13 degrees |
| The nose held besides | 0.35 m up | 0.02 m down | 12 degrees |
| The trim with her parts besides | 0.33 m up | 0.02 m down | 1 degree |

With two engines the same super build keeps the height within 0.2 m and the bank under 1 degree. From one engine to two with nothing in the inventory, build 239 lost 3.4 m in 5 s, with the nose 20 degrees down on the way. Now it is 0.4 m. The bank of the first second and a half is larger there (23 degrees, 15 before), because the second engine's parts all come on one side.

**The growth to the second engine in the lab** (8.2 s, with what the inventory holds): build 239 banked by 19 degrees when a square of the new wing side came on, and lost 0.28 m. Now 8 degrees and 0.02 m.

**Out of a dive**, as rigid planes from 1.3 times their speed: the start plane is within a tenth of its speed after 0.5 s (3.0 s with still strips), and the longest plane with one engine after 0.8 s (never). From 1.67 times, each of the 27 planes comes back, and none falls below its start.

- **Tried and left out**: a bound on the path's part of the hold (at the bound the swings grow again).
- **Reckoned and left out**: a gram of ballast in the nose for each step of the long wing. It gives the longer planes a margin of 0.07 to 0.11 again, at 6 g on a plane of 88 g. The hold does it without that weight.
- **A fault of the lab**: when an engine went to standby it lost its pull at once there. The game's engine closes in a third of a second. The lab does the same now.
- **Two faults of this build's own first versions, which the checks showed**: the CPU's reference kept the force of a panel that waited to leave with no paper, and a snapshot that is taken right after Home could take an older read's plane.

**Checks here**: 277 of 277 unit tests, 458 s. The software GPU against the CPU: the air's check (panels leave and join again: each joint's force within 0.05 uN, the solved form within 1.1e-6), the pieces (two parts get their own lattices in 41 runs: 0.018 uN), the growth's check, and a short form of the flight with a cut in the game's own loop (5 panels change their lattice, and the replay is the same bit for bit). The flight of a part's leave ran on no GPU here. The page starts with no error.

### Build 241: the view never jumps, and easy mode (2026-12-25)

Tony, 2026-12-25, 17:29, to build 240's report. To the question whether the view jumps when a repaired part joins the plane again: "View never jumps. View frame should have a 60s fade when disturbed inward, but only 1s when spreading outward." To the tail-heavy long planes (A the tail's strips alone, B a gram of weight in the nose for each step of the wing): "B as a setting. Easy mode."

- **The view did jump.** In the lab half a wing came off, and joined again 90 s later. The eye took the new frame in one picture. The rig has had a spring for the pole's length since build 181, but its far limit was a share of the plane's own fit, and since build 217 that share is 0.96 (Tony's own setting). So the limit always held, and it had no spring. The view's shift to the side had none either.
- **Now each side of the frame has Tony's rule**, and the jump of the balance point does not reach the view at all: the GPU and the page take it out of the plane's place, and the view goes after it slowly.
- **Easy mode** is a switch in the options, under Game. The nose carries a gram for each step of the long wing, with one engine and with three. So those planes have the balance of their rank's own plane, and they come out of a dive with no help from the strips. It is off at the start.

**The view in the lab** (half a wing off, then on again after 90 s):

| The plane | The balance point jumps | The largest move of the plane on the screen between two pictures, build 240 | Build 241 |
|---|---|---|---|
| One engine | 44 mm | 14.6% | 0.8% |
| Two engines with the cabin | 74 mm | 12.7% | 0.8% |
| Five engines | 319 mm | 21.9% | 1.7% |

**The longest plane with one engine in the lab**:

| | Easy mode off | Easy mode on |
|---|---|---|
| Its weight | 88 g | 94 g |
| Its margin at 0 degrees of attack | -0.13 | 0.11 |
| The tail's strips in level flight | 9.1 degrees | 1.6 degrees |
| Thrust of level flight | 144 mN | 160 mN |
| With still strips, from 1.3 times its speed | it dives on | it comes back |

- **Two faults of this build's own first version**, which a picture from the software GPU showed: the eye stood 60 m behind the plane, because the summary of the step that sets the plane at its start measures its reach from home. And a start near home would have counted as a jump of the balance point.

**Checks here**: 282 of 282 unit tests, 447 s. On the software GPU the camera's aim stands within 0.04 mm of the reference through four jumps of the balance point, and the masses are the same as on the CPU with 4 g in the nose. The page starts and flies with a cut wing, with no error and with the plane in the frame.

### Build 242: the guns have their sounds (2026-12-25)

From Tony's sound conversation: "Next up is weapons." (15:11). Claude made the nine guns' sounds on the sound test page first (sound lab 8) and asked "Should I put the guns' sounds in the game, with their sliders in its Sound tab?" His answer: "Put them in" (18:01).

- **The game holds `proc/arms.js` now**, the same file that the test page plays. The Sound tab has the group Weapons with its 18 sliders: the volume of all guns, of the loads, the shots and the hits, one for each gun, and five characters (bands, wood and metal, fire and air, hits, tone).
- **The levels are Claude's own.** Tony sent no numbers for them, and nobody has listened to them yet.
- **No gun is in the game yet.** The first one waits in his weapons conversation. So nothing calls these sounds today, and the game sounds as it did.
- **For a gun's code** there is one call: `FBF.hear.gun(name, act, post, x, y, z, o)`. It takes the side and the distance from the camera. In a pause, with the sound off and at a new flight the calls are dropped, so no shot sounds late.

**The CPU time here**, ms for a 16.7 ms frame, on the sound's own thread (the median of 9 runs of 6 s). Each slingshot loads, shoots and hits every 1.4 s, which is as fast as the light one can.

| What plays | With no gun | With slingshots |
|---|---|---|
| The wind, one prop and the stream | 0.070 | 0.094 (one) |
| The same with a merlin that chatters | | 0.105 (one) |
| The wind, five props and the stream | 0.078 | 0.162 (five) |
| The same with a merlin that chatters | 0.090 | 0.173 (five) |

The heaviest moment (the largest plane's crash with five props, birds, a fire and the night) takes 0.24 ms with all nine guns at their largest, and 0.20 without them. The page's own thread takes 0.0001 ms for each thing that a gun does. The GPU has no part in it.

**Checks here**: 284 of 284 unit tests, 275 s, 2 of them new. With no gun the sound is the same, sample by sample. `node soundlab/check_arms.js` is within its figures. No kernel changed, so no GPU check ran.

### Build 243: the raven drops stones (2026-12-25)

Tony, 2026-12-25, 18:03: "Add the calls and do another bird." The merlin and the crow had their calls since build 238. On the bird (18:04): "Raven, it's a good one cause it has a clear hit mark to tune the looks on that." Spec 12.10 has the raven as built, with Claude's numbers marked.

- **The stones fly inside the step** (`rockS` in `particle/frame.wgsl`, `rocks` in `test/cpu_step.js`): a new kernel, after the contacts' way back and before the paper's pull. Each stone falls through the slot and meets the sticks and the paper squares in the order of their contact, six in a slot at the most. The push goes into the joints' speeds and into the step before them, so the solver sees a kick and not a jump.
- **The physics step changed**, so the accept test is due on the phone.
- **The first version cracked 139 glued ends with one stone.** A stone that only grazed a stick gave it the whole push of a rigid stop. Now a grazed stick bends aside: the push is at most the stick's strength for as long as the stone lies on it.
- **One stone in 200 differed between the GPU and the CPU**: two parts met it at the same moment, at their shared joint, and the rounding chose. The moments now count in 2048ths of the slot, and the part with the lower number goes first.
- **The ring stood a frame ahead of the wing**, because the aim counted from another moment than the picture. It stands within 20 mm now, and the page shows each hit at the step that has it.
- **The splash** looked like a face in its first drawing. It is a burst of ink strokes with red between them now.

- **The trees' wood from Tony's forest conversation** (ab62cb5: lines of wood that the step can hit, for the forest lab) is in the game's page for the first time with this build. The game has no trees, so the step gets no line and nothing changes.

**In the lab**, over a simple plane: three hits of three on a plane that flies straight on, five of six with two stones a pass, and none of three on a plane that turns by 40 degrees a second once the ring is red. A slow steady circle is hit about half of the time.

- **The ring's brush looked like a comb** in the first pictures of the game: half of the brush stood in the paper. The ring stands 3 cm nearer to the eye now, on the eye's own line, so it stays at its place in the picture.

**Checks here**: 288 of 288 unit tests, 4 of them new, in 100 s as four parts at the same time. The software GPU against the CPU: 120 stones on the game's plane, 119 hits and 174 broken parts, none different, within 1.9 um. The growth's check of the accept test passes with the stone in it (0.2 um), and so do the air's step, the peel, the stick across, the slide, the slack sticks, the catch, the camera's aim and the wheels. This software GPU (Mesa's, not Chrome's) drops the low half of a place that is 3 km up, so the growth's check ran near the ground, and two checks of a hit take another path on it, at build 242 as at 243. The raven flew its pass in the page's own loop three times with no error: a hit with two stones, a hit on the tail, and a miss after a stroke of the controls. The Accept test ran on no phone before the push. Tony, 2026-12-25, 19:15, on a test page or the live one: "Push it live instead".

The app that Tony talks to Claude in shows an attached page as code. So a build that he is to fly needs its page on the game's site.

### Build 244: the controls answer (2026-12-25)

Tony, 2026-12-25, 18:46, with build 241's phone log: "The flight controls feel really unresponsive. Something went sideways when you moved the air to gpu." And: "And I'm always spinning out trying to climb now, the trim solver?" At 19:51: "Controls have a display feedback problem.  You can't tell if it feels the touch or what surface you have."

He was right on both, and Claude's hold of build 240 was the main cause. There were four faults.

- **The spin in a climb.** Build 240's hold turned all of the thrust past level flight into a climb at once. The light plane with two engines pulls more than its weight at full throttle (1058 mN of thrust, 949 mN of weight). So its nose went past the vertical, and the wing's lean rolled it over. The same loop is in build 239, but there the nose rose more slowly.
- **The wide planes did not come out of a bank.** The wing's lean gave half a degree of strip for a degree of bank on every plane. A wide plane needs 0.52 to 0.61 only to hold its turn. So after a finger lifted, the plane with five engines turned on, with its strips at their limit, and a second finger could add nothing.
- **The middle of the tail was dead for a pull up or down.** The fin's edge stands in front of it on the screen and took the finger. The rudder answers only to a swipe from side to side. Build 94 had a rule for that, and it is back. The sign of the touch showed this fault: a pull of 124 px read "Rudder 1%".
- **The pace.** Game time ran at 55% of real time on his phone, against 79.6% at build 239, so each answer came late. One kernel of the air took 0.51 ms a step (0.01 before), and the rest was mostly the phone's warm clock.

**What is new**: the auto trim measures how each plane answers its strips, and both holds go by that (spec 9.4). A finger on the wing takes the lean's place, and a finger on the tail asks for an attack. The touch has a sign (spec 9.3). A step in free flight takes one round of the solve (spec 6.7).

**Quick flights as a rigid body** (`tools/fly_rigid.js`), a turn in a climb at full throttle, the time until the plane is level after the finger lifts:

| Plane | Build 239 | Build 241 | Build 244 |
|---|---|---|---|
| One engine | 0.5 s | 2.4 s | 0.5 s |
| Two engines | 0.8 s | 3.6 s | 0.8 s |
| Five engines | 2.5 s | never | 1.3 s |

- At full throttle with no finger the light plane with two engines looped in builds 239 and 241. Now its path goes to 38 degrees at the most, and then it climbs steadily at 20 degrees.
- All 27 planes came back from a full throttle, a turn, a climbing turn, a dive, a cut of the throttle, a push of the wind, a lost wing end, a turn by the throttles and a pull on the tail.
- **On the plane that bends** (`tools/fly_trim.js`): the same full throttle ends in a steady climb of 20 degrees at 4.57 m/s (build 241 tumbles at 3 s). A climbing turn with two engines banks by 30 degrees and climbs on (build 241: 71 degrees and a dive). Take-offs, the growth at full throttle and the long wing's super build are clean.
- **One round against two**: the largest difference over 260 to 1080 steps is 0.1 degree and 0.01 m/s, on the start plane, on five engines in a climbing turn and on the long wing's super build. On a plane whose outer wing hangs on a hinge it is 0.3 degrees. No stick more breaks. The step takes a third less time on the CPU. On his phone Claude expects about 90% of real time. His log will say.

**Checks here**: 297 of 297 unit tests, 450 s, 9 of them new. The software GPU against the CPU: the air's forces within 4.0e-6 of the largest. The page's own loop with a finger on it: the sign's name, its percent and the strips are right on the wing, the tail, a fin, off the plane, and on the way to a strip. The accept test ran on no phone before the push.

### Build 245: a raven of level 10 (2026-12-25)

Tony, 2026-12-25, 19:49, on build 243's raven: "That's a lv 1,  that could never kill my lv 1 plane maybe. show me a lv 10." Claude showed him the bird beside level 1 and a pass from the game in pictures. At 20:42 he said: "Push it live".

**What is new** (spec 12.10): the raven has levels from 1 to 10. A level sets its size, and its weight, its speed, its strokes, its rock and its aim follow from that. Level 1 is build 243's raven. No setting is new: "Send a bird" brings level 10 first.

**The step changed**, because a rock of 26 cm meets far more at once than a stone of 4 cm:

- A stone met 6 parts in a slot at the most. Now it meets up to 96, each part once, and the search stops as soon as nothing more is in the way.
- A stone met a square of paper only when its middle stood over the square. Now a wide stone also meets the nearest place of the square's rim.
- What broke off inside the rock stayed behind in the air. Now each loose joint that the rock has inside takes the rock's speed, by its own mass, and the rock loses that much.

**What it took to kill the start plane**: a stone of 5.4 kg (16 cm) made it fall in each of six tries, but five times the plane stayed in one piece. At 15 kg most hits broke the plane in two, but one left the nose on and the plane glided down. So level 10 has 24 kg in the middle case, and it aims near the plane's middle.

**A fault that the pictures showed**: the first aim at the middle took a square of the body under the wing, and the ring lay hidden there. The raven aims only at paper with nothing over it now.

**Checks here**: 298 of 298 unit tests, one of them new, in 106 s as four parts at the same time. The software GPU against the CPU: 60 stones from 50 g to 40 kg on the game's plane, 1082 broken parts, none different, within 1.9 um. The accept test's own checks of the air's step, the peel, the slide, the stick across, the slack sticks, the catch, the camera's aim, the wheels and the growth (near the ground, as at build 243) pass. The raven of level 10 flew its pass in the page's loop, on this build with build 244's controls too: it hit where its ring lay, and the plane came down in pieces. A turn after the ring was red made it miss (flown before the join with build 244). The Accept test ran on no phone before the push.

### Build 246: the loop (2026-12-25)

Tony, 2026-12-25, 20:35, with build 244's phone log: "B. and we might upgrade to a plane builder. Ill have a different tobot redesign the plane." "B." answers the question of build 244's report: a long pull up on the tail may loop the plane. (A was: it ends at a climb of 40 degrees.)

**The trap in B.** With no end for any pull, a pull of a tenth took the light plane with two engines over the top at full throttle, three times in ten seconds, and the plane with its cabin fell off the top. That is the spin in a climb that he had just complained about. So the end at 40 degrees stays for a pull under 70% of the full one, and a longer pull has none. The sign at the finger says "loop" from there on.

- **In quick flights as a rigid body**: at full throttle the two-engine planes turn over with their wings level. The plane with the cabin comes out on its old heading. Without the wing's new rule for a plane on its back the lean rolled it upright at the top.
- **On the plane that bends**: two engines at full throttle go over the top 1.1 s after the pull starts and are level again after 2.5 s. No glue and no stick broke, and 4 paper edges peeled at up to 7.3 m/s.
- A pull of 10 to 50% flies as in build 244.

**The log of build 244** (FAIL, 20:34):

- **One slot of the growth's check**: a squeezed plane with snapped sticks, 60 joints up to 21 um apart. It is the check's fault, not the GPU's. In that slot a change of 0.05 um in the places moves the CPU step's own answer by 38 to 80 um. The raven's stone of build 243 broke a stick there before, and that brought the check to this edge (build 241: 4.5 um, just under the line). Now a first step after the marks counts for nothing and the squeeze is a quarter. The software GPU is within 0.71 um, with 9 halves that push and 87 sticks that drag.
- **The pace line said 79.1%**, as at build 239 (79.6%), and not the 90% that Claude had named. The accept test's cruise with the whole plane still took two rounds of the solve in each step, because the rule asked for a growing plane. Now it takes one round. In the same log a step with two rounds took 7.02 ms, and one with one round 4.11 ms.

**The forest lab's limbs that bend and break** (c9fc6c0) are in the game's page for the first time with this build. The game has no trees, so nothing of it runs.

**Checks here**: 299 of 299 unit tests, 450 s, one of them new. The software GPU: the growth's check passes, and a flight with the light step comes back from its snapshot bit for bit (100 steps, 34 of them light). The accept test ran on no phone before the push.

### Build 247: on time (2026-12-25)

Tony, 2026-12-25, 21:55, with build 246's phone log (PASS): "The loop feels pretty good a little sketchy but only just. Fix whatever is late first. Do a perf scan." So the loop stays as it is.

**The scan.**

- **The cruise's 92.4%**: the pacer's own fault. In each log from build 193 on the GPU stood at 13.9 to 14.0 ms a frame, which is 85% of a refresh, the limit that the pacer gave it. A phone lowers its GPU's clock until the work fills most of the time. So a light step read as a heavy one, and the pacer left out one step in 14.
- **The ground**: the start plane made about 30 of 120 steps a second while it rolled or rested. A step with contacts took 9.65 ms and more. Two single workgroups read all 5336 places for a contact eight times each, for 3 to 24 contacts. A rolling plane that hopped a little held the page to one step a refresh, because the page took each hop for the way to a hit.
- **The uneven time**: a step that did not fit was cut off, refresh by refresh. So under load the shown time went on by 1, 2, 2, 1 steps, and the motion shook although no frame was late.

**The mends.**

- **The pacer**: the steps that are due may fill 90% of a refresh, and up to 95% while no frame's work waits. It reads that from the GPU's own time stamps. A slot's price is the middle one of three answers. When not all steps fit, the game's clock slows evenly. The way back from 30 to 60 frames a second no longer waits for a light load. A model of the phone's screen and GPU (`tools/pace_model.js`): on a warm phone the old step ran at 82%, with the shown time uneven by 29%. The new step runs at 100%, even. On the ground 52% becomes 99%, and warm 38% becomes 63%.
- **Free flight** takes a short list of kernels: 86 in place of 133, before the air's 16. Nothing that is left out changed a number: after 40 steps the state is build 246's, bit for bit.
- **A plane that rolls, hops, rests or hangs on the float** takes one round of the solve with no search and no rigid correction. In the lab a landing, a roll with a take-off and a hard touch-down came out the same to the last printed digit as with two rounds. A crash at 9 m/s that breaks the nose off ends within 0.1 degree, with the same breaks, and lies still at the same time. The spider mends a crashed plane on the float in the same steps, part for part, over 7.5 s.
- **The two single workgroups** keep a list of their contacts (bit for bit the same).
- **Six colors in the sweep** in place of 8, on all planes. Ten crashes in the lab: 2590 glued ends and 102 sticks broke, against 2675 and 103.
- **Sticks that are not built** meet nothing.

**The log's new lines** ("where the time goes") name the cost of a step for the game's own start plane in free flight, on the ground and at rest, which no log had: the profiles timed the last form alone, or a frame with the parts of all 27 forms at once.

**The accept test's ring** is measured again on the CPU step: 23.21 Hz and 0.386 of critical (it said 25.56 and 0.305 since build 212). The phone's own 23.213 Hz and 0.387 were right.

**Merged**: the forest lab's faster search for near wood the birds that lose the plane under trees, and the pickups that hang in them, the seasons of the woods (a8cf348, 37ee84b, 0c9dce2, 3f9f9d5), from Tony's other conversations. The game's valley has no trees yet, so its pickups keep their places.

**Checks here**: 311 of 311 unit tests, 515 s, four of them new and two anew. The software GPU: the growth's check with a step on the short list (0.06 um from the CPU step), the wheels with two steps of a plane that rolls (0.96 um), the nosedive, the tree hit, the air and the pieces. The accept test ran on no phone before the push.

### Build 248, its first part: the falcon, and the merlin's chomp (2026-12-25)

Tony, 2026-12-25, 21:10, after his flight with the raven of level 10: "Build more birds. Then the waves." The falcon came first (spec 12.11).

**The hit needed no new physics.** Build 94's falcon had a rule of its own for the root (`rootShear`). Now its fists are a ball in the step, as the raven's stone is, with the falcon's mass behind it. Two things are new in `rockS` and in `rocks`: a ball that a bird carries feels no gravity, and it ends after the steps that the bird gives it.

**What the lab said about the way in** (one hit on the start plane's root, 3 kg at 21 to 22 m/s): from the side and above, fists 4.2 cm wide broke 9 to 14 sticks and fists 6 cm wide 15 to 24. From ahead along the wing's chord, fists 4.8 cm wide broke 15 to 18. From ahead is also where the pilot looks, so the falcon comes over the nose. The first try came from beside and above the wing, and on a phone held upright the bird stood out of the picture for its whole warning.

**Too good a hunter**: with the merlin's reach (45 cm off the locked line) a full turn at the red line did not shake it off. The turn takes the root 26 cm off the line in that time. So the falcon's reach is 18 cm.

**The merlin's chomp.** Tony, 22:24, while the falcon waited for his yes: "The basic bird bite should be mire than a single paper. It should chomp me good there, sticks and paper. It's tge swarm that just takes 1 part bites." So the merlin's beak is a ball in the step too (spec 12.9). The first try went out along the bird's own pull, up and ahead, and took one paper and three sticks, because the tip's corner is all that lies there. Now the ball starts inside the wing and comes out over the tip, in the wing's own plane. It took 4 papers and 10 sticks at level 1, and 15 and 38 at level 10. Tony, 23:14: "How about 1 paper per level." So the ball is as wide as so many papers need, and the bird takes exactly that many. The merlin got levels with it.

**The accept test's growth check** got two more kinds of slots: the rock of the level 10 raven (24 kg) on the wing's middle, on its side and on the tail, and the fists of a level 10 falcon in the wing. Each is one slot from the same plane.

**Checks here**: 303 of 303 unit tests, four of them new, in 108 s as four parts at the same time. The software GPU against the CPU step: the growth's check passes near the ground, with 142 parts met in the four new slots, all within 0.44 um, and the rock itself within 0.06 um. The checks of the air's step, the peel, the catch and the camera's aim pass. Falcons of level 1 and 10 flew their passes in the page's loop, with a turn that both missed. No phone ran the build before the push.

### Build 248, its second part: the starlings (2026-12-26)

Tony, 2026-12-25, 21:10: "Build more birds. Then the waves.", and 23:14: "Continue." The starlings are the second of the birds left (spec 12.12). They take the bite of one part that build 237 gave the merlin, because Tony said at 22:24: "It's tge swarm that just takes 1 part bites."

**A flock is one bird to the rest of the game.** `flock` flies the middle of the cloud with the merlin's own way in and circle (`comes`), and the marks, the sounds and the cover under the trees know the flock and not its 24 birds (`heads`). Each bird is in the list for itself, so each can be hit for itself.

**The pictures.** A frame has room for 5 pictures of cut paper, so the flock has three: its left line, its right line, and the birds that bite or fly off. The lines stood too far out at first, and a phone held upright cut the left one off.

**The fault of the first flight**: one sum lacked its factor, so the birds had no place at all. The test world has flat ground and did not mind. The game's ground search never ended. The test now asks for the two lines beside the wings, which fails without a place.

**From main**: the falcon was packed as build 247 first, and another of Tony's conversations pushed its own build 247 ("On time", c4100d4) before it went up, so both parts are build 248. A step with a bird's hold or with a ball in it takes all rounds of the solve, as that build's `calm` asks (words 92, 100 and 117). The cover under the trees came from the woods' conversation (37ee84b). The falcon and the flock take part in it, and `test/unit_cover.js` flies all four hunters.

**Checks here**: 318 of 318 unit tests, 11 of them new. The software GPU: the growth's check with the rock and the fists (0.27 um from the CPU step at the most among the new slots), and one visit each of the merlin at level 5, the raven at level 10, the falcon at level 1 and the flock at level 10. The page's own loop with "Send a bird" ran with no error. The accept test ran on no phone before the push.

### Build 249: Professor Pip and the first gun (2026-12-26)

Tony, 2026-12-25, 17:18: "For now we are going small to medium to large to structural in one gun. [...] Start small. Start shooting. I'll go add one bird." Claude picked the slingshot. The first gunner was a stand-in mouse. Tony, 21:02: "Where did you get that charachter?", and 21:16: "Make him Pip". Then 2026-12-26, 02:23: "Weaken it first", 02:47: "Test page first", 05:17: "How he looks", 05:33, to three looks on a sheet: "Make it a setting.", and 06:28, to the question if Pip goes into the live game: "Yes."

**The gun is physics.** The band's energy gives the speed (15.3 m/s) and the kick (2.6 mN s a shot). The kick goes through the log into the two joints of his place, so a replay has it.

**The first slingshot was too good**: with a wind of 1.2 s and a scatter of 0.5 degrees it beat the merlin in 20 of 20 visits, with no bite. Now it winds for 3 s and scatters by 3 degrees.

**What he does against each kind** (the lab, 20 visits each, from the open hull and from the window, against the visit with no gunner):

| Bird, level 1 | With no gunner | Hull | Window |
|---|---|---|---|
| Merlin: bites that land | 4 of 4 | 2.0 | 2.9 |
| Merlin: falls | 0% | 40% | 35% |
| Falcon: stoops | 3 | 2.3 | 2.5 |
| Falcon: falls | 0% | 40% | 25% |
| Raven: stones let go | 4.1 | 3.6 | 3.6 |
| Starlings: bites that land | 6 of 6 | 6 | 6 |

- He gets three shots at a flock, and about one of them hits. The flock is done before he winds the band again.
- **A bird of level 10 falls more often than one of level 1**: 80 to 85% of the falcons and 60 to 70% of the merlins. It is a larger target, and one hit takes one stroke of it, whatever its size.

**From main**: the save of the flight's place (8939bbb) is in the page from this build on. The number of the CPU state's words is 168 and the snapshot's version is 48, after build 247's 164 and 47.

**Checks here**: 337 of 337 unit tests. The software GPU against the CPU step: a kick of 1 m/s on his two joints agrees to 0.98 um after 3 steps, and the GPU twice is the same. On the page's own loop he met the merlin, the falcon and the starlings of level 1 with no error. No phone ran the build before the push.

### Build 250: tougher big birds (2026-12-26)

Build 249's lab flights showed that a bird of level 10 fell more often than one of level 1, since it is a larger target and each hit took one stroke whatever the bird's size. Tony, 06:52, to the question if big birds should take more hits before they fall: "Yes, make them tougher", and 07:32, after the test page: "Put them in".

**The rule is a feather's strength** (spec 12.9): its section grows with the square of the span, so the push that breaks it does too. No level and no kind has a number of its own.

**What it does** (the lab, 80 visits each, hull and window): a merlin of level 1 falls in 39 and 41%, as before. One of level 10 falls in 16 and 9% (59% from the hull before). A falcon of level 1 falls in 24 and 10% (66% from the hull before), and one of level 10 never (94% before). It still loses 0.1 to 0.4 of its 3 stoops, because a hit breaks an attack off.

**From main**: a step near a tree does all of the crash work only for wood on the plane's way (7d3fb66), and that is in the page from this build on.

**Checks here**: 341 of 341 unit tests, one of them new. A falcon of level 10 came on the page's own loop, was hit 4 times, stayed up, and no error came. The step itself did not change. No phone ran the build before the push.

### Build 251, its first part: the golden eagle (2026-12-26)

Tony, 2026-12-26, 00:11: "Push and continue." Build 248 went live, and the eagle came next: the last of the birds before the waves (spec 12.13).

**The strike.** One ball as wide as an eagle's open foot would have to be to take half of the big plane's tail (1.4 m) would take the wing with it. So the two feet do different work: one cuts the tail beside its middle, and one rips out along it. Both come from steps that were there: the merlin's snap (`jaw`, `mouth`, `mouthful`) and the falcon's fists (`fists`, `throwBall`).

**The warning is one code now** (`warns`) for the falcon and the eagle.

**The picture.** The first eagle squared up 1.7 m over the plane, and a phone held upright showed its feet alone. It squares up a meter lower than the plane now. The first crown was of propeller blades, and it looked like a war bonnet, so it is a crown of gold paper.

### Build 251, its second part: the waves (2026-12-26)

Tony, 2026-12-26, 00:11: "Push and continue." The waves are the last part of "Build more birds. Then the waves." (spec 12.14).

**The rules stand alone** in `proc/waves.js`, with no bird in them, so a test rolls thousands of waves in a second. The birds' own flights did not change: a wave only says who comes, who waits, and whose turn it is.

**A level has its price.** With free levels, wave 20 of build 94's pool had 19 birds of level 3 on average. That is too many for a phone to draw and for a pilot to read. With the price it has 7.

**One line at a time.** Build 57's call was "Each bird keeps its own cycle and timing". That stands, but the marks can show one line, and two red lines from two sides leave no way out. So a bird that is ready holds its place until the other one's strike is over.

**The V.** It first followed the river, and the first bend took it out of a phone's narrow picture. It comes straight from the place where the pilot first saw it now.

**The save** holds the number of the wave in its header, beside the ground's mode. A save of build 249 has 0 there, so it goes on at wave 1.

### Build 251, its third part: the speed, and the phone's picture (2026-12-26)

Tony, 2026-12-26, 01:02: "Keep making it all better first. And do a performance check."

**The birds' pictures were the largest waste.** They lay side by side in one texture of 3584 by 1024 px, a row for each view. A phone's GPU works on a whole texture in tiles, so each of the six passes cleared or loaded, and then stored, all of it: 17 to 21 million pixels in a frame, eight times the screen. The pictures that a frame needs fill 0.05 to 0.15 million. Small textures for each view, and the smallest that fits, bring it to 1.2 to 2.3 million.

**The meshes were made again in each frame**, all of them, also for a bird of 20 px, and also behind the camera. The table of turns lets a mesh stay as it is while its bird flies on. A vertex of the body takes a third of the time now, because its ways are packed once. The throwaway numbers of a frame fell to about a quarter.

**A stone that missed slowed the physics** until it lay on the ground: a stone in the step always asked for all rounds. A step in the open takes about half of the time of one with all rounds on Tony's phone.

**A phone's page hides the top of the picture.** All of the pictures of the waves up to then showed the game without the page's own controls. With them drawn in, the V flew in behind the small viewport. The test's camera also had the wrong time, so it trailed behind the plane, and the birds seemed to be out of view more than they are. `wave_gpu.js` gives it the right time now.

**Found on the way**: the falcon began its next pass without asking for its turn, so three birds could attack at once. The crow stood 7 cm over the ground, since its height was taken for a bird of 1 m.

**From main**: build 250's tougher big birds. In a wave the first slingshot now beats small birds alone (spec 12.14).

**Checks here**: 330 of 330 unit tests. Waves 12 and 21 and a flock flew on the page's own loop on a software GPU with no error. The step changed: a ball of a bird that is far from the plane runs in the short step too. No phone ran the build yet, and the eagle's hit on the plane with five engines waits for Tony's phone.

### Build 252: a giant eagle (2026-12-26)

Tony, 2026-12-26, 02:54, after build 251 went live: "Golden eagle should be way bigger".

**Why it looked small**: it was 7.4 m wide, seven times as wide as the start plane. But `wide: 3` kept it three times as far away as its size asked for, so that a phone held upright shows it whole. So it took 235 of 390 px, less than the plane.

**The size**: three sizes flew on a phone's picture, 7.4, 14.8 and 18.5 m, at the same distance. At 18.5 m its body fills the free part of the picture and its wings run out of it. Its speeds stay, so the time to turn away stays too. It beats its wings slower, as a larger bird does.

**The picture**: all that waits keeps its body over the plane's nose now (`VIEW.end` in `stage`), and a wave that a giant leads begins at six of its spans and breaks up at 1.2, so it does not fly by on top of the eye.

**Found on the way**: a bird's picture that was as high as its texture had a straight black line under it. The pass that measures the distances (`fsE`) read one row past the texture's end, and such a read gives 0, which means "here is the bird". It is as old as the birds, and the small textures of build 251 made it likely: each bird that is higher than wide on the screen had it.

**Checks here**: 330 of 330 unit tests. The eagle alone and wave 21 flew on the page's own loop on a software GPU with no error, and a turn of 14 degrees on the red line dodged it. Against the slingshot, in 12 waves of the lab, the eagle made all of its strikes, as before. The step itself did not change.

### Build 253: its own size (2026-12-26)

Tony, 2026-12-25, 21:55, with build 246's phone log: "Fix whatever is late first. Do a perf scan." Build 247 was the scan. Its phone log (23:59, PASS, no words) showed what was still late.

**What the log said.** The cruise of the whole plane ran at 76.9% of the game's speed, after 92.4% at build 246. Claude's report of build 247 had expected all of it. The start plane in the valley made 53 of 120 steps a second.

**Why:**

- **The light steps came only in the open.** Each surface near the plane asked for all of the solve, and so did the first half second of each flight. Two steps of five took it, at twice the time.
- **A small plane paid for the largest one.** The frame holds the parts of all forms of the plane, 1030 joints. The start plane has 224 of them. The phone's time for a step goes with the size of the frame.
- **Low flight got one step a refresh**, because the page took each near surface for a hit to come.
- **The pacer gave back a part of the GPU's time** for a wait of 2.7 ms that the phone's own screen makes, whatever the game sends.

**The mends.** Each size of the plane has its own lists of work, and all tables hold the parts of the smaller sizes first. Low flight takes one round of the solve with the contacts, and only a surface that comes faster than 2 m/s asks for more. A light step leaves out its first sweep. The pacer takes no such wait for a full GPU.

**The growth.** Tony, 2026-12-26, 00:34: "Take care to keep smooth growth working." That check found a fault that no other test had shown. In a super build from one engine to two the plane tore apart in one step, 92 steps after it had left its first size. A joint that the spider had just built still hung on sticks that only a larger plane has. The small lists never make the numbers of those sticks, so they pulled with the numbers of an old step, toward places more than 2 m behind the plane. Now each loop over a joint's links leaves such a stick out. The accept test builds such a joint too, and it fails without the mend.

**From main.** Tony, 2026-12-26, 03:02, named four clashes with builds 248 to 251, all mended:

- The build's number: 253, since another conversation pushed 252 meanwhile.
- The step's word 70 names the joints of a gun's kick since build 249. The size stands in word 127, which nothing used.
- The save's version 48 is the first gun's. This build has 49, so a flight saved by an older build does not come back.
- `calm` and `touchSoon` keep the call for a forest's wood on the plane's way and do all of the crash work when it says yes. `comes`, build 251's rule for the birds' stones, stays.

**The parts have other numbers now**, since the tables hold the smaller sizes first. The brush lab's recorded flights went by the old numbers, so its tape is renumbered in the same push. All six pages of the other conversations build on this tree, and the brush game and the builder's flight ran with no error.

**One rule changed on the way**: her webs lie across a square only where a plane of its size has paper. Two repairs of a cracked wing in the lab went the same with both rules.

**What a step costs here**, on the software GPU, in ms, build 252 and then 253: with one engine 219 and 56 in free flight, and 513 and 155 with a contact and all of the solve. With five engines 222 and 194, and 541 and 506. A phone's gain is smaller, since each kernel has a fixed cost there.

**Checks here**: 357 of 357 unit tests, 525 s. In the lab, build 247 against this one: a climb with a turn within 0.3 degrees, a landing, a take-off, a dive at 4 m/s and a touch at 5 m/s within 0.1 degree, and a crash at 9 m/s the same. Eleven dives into the ground broke the same, but one with 250 glued ends in place of 247 and one with 171 in place of 155. The growth from one engine to two had the same count of parts at each time, at her own pace and (but for one part of 583) in a super build, with no break. The software GPU: 440 steps of the game's own loop with 272 parts built, two kicks of a gun, a flight between four trunks and a wing that meets a fifth (89 steps with contacts, 71 glued ends broken), on the small lists and again on the whole ones, bit for bit the same. So were 33 parts built back on planes of one to four engines, and a wing that bends a limb. The growth's, the wheels' and the air's own checks passed. The accept test ran on no phone before the push.

### Build 254, a start that holds (2026-12-26)

**Why.** Tony, 2026-12-26, 08:27: "I think i can't initiate the gpu or something wierd". 08:28: "Live game. I can see the initial draw but can't tap to fly". 08:37: "I van get an orbit at menu, but I can't start the game." Build 253 was live since 04:21, and no check of it ran on a phone.

**The likely cause.** Each dispatch reads its numbers from a uniform buffer at a dynamic offset. Up to build 252 that buffer was 33 KB long. Build 253 gave each of the nine plane sizes its own list, and it put all of them into one buffer of 296 KB. The whole frame's list lay at its end, and home and each start work with that list. A buffer with offsets past 64 KB never ran on his phone before. The software GPU here reads all of it, so every check here passed. With zeros written past the first 64 KB of that buffer, build 253 did here what he saw: the plane stands at home, the view goes around it, a tap starts nothing, and then the page stops answering. Only his phone can prove the cause: the accept test's log now says how far its GPU reads such a table right. Each size has a short table of its own again (33 KB), with its own bind groups.

**A second fault, found here.** The brush game's conversation wrote in its push (73058b1) that build 253 loses the plane two steps after a double tap's cut. It came back here with a cut at 5 cm from the middle of the start plane, after half a second on the road. A wheel's joint with all of its sticks cut stood alone in its block of the coarse correction, and nothing held its turn. What was left of its turn's stiffness was the rounding of terms that cancel, below zero, and the exact solve took its root. The answer was no number, and a step with one round takes the correction with no line search. So the whole plane was lost, and the page then ran the valley's code without end. The order of the parts changed with build 253, and with it which blocks are solved first. Build 252 with the same cut was fine.

**The mend.** A block's turn has a least pivot of a millionth of the terms that it is added up from, some ten times their rounding. A block that is well held keeps its numbers, bit for bit. A correction that is no number is left out. After a cut the next 24 steps take all of the solve.

**The page speaks now.** Each answer is checked before the CPU works with it, and one that is no plane's stops the steps. The status line shows a wrong answer, a GPU error or 8 s with no answer, and asks Tony to send the line.

**The save** is version 50, since a flight that build 253 saved on a phone may hold wrong numbers. A kept place that no flight reaches is left out too.

**Checks here**: 358 of 358 unit tests, 520 s. Cuts at seven places of the standing start plane, which build 253 lost at two of them. Cuts at four places of the forms with one, two and three engines, the same on the own and on the whole lists, bit for bit. The growth's check, a page start with a tap, a start at a kept place after a refused save, a saved flight that goes on after the page loads again, and the fault line with zeros in the table and with no answer. No phone has started it yet.

### Build 255, the solve holds again (2026-12-26)

**Why.** Tony, 2026-12-26, 10:43, with build 254's phone log (FAIL): "Damage is way down in crashes. In a bad way."

**What the log showed.** The GPU step was 358 um from the CPU step after a kick (0.2 um in build 247), the wing did not ring, and the nose crash of the whole plane broke 347 glued ends (1546 in build 247), the start plane's 35 (293). With every coarse correction set to zero, the software GPU gives the phone's three numbers of the kick to 0.01 um. So the phone's coarse correction was garbage in nearly every step, and the guard of build 254 threw it away and said nothing. In build 253, without the guard, the first step with one round took the garbage as it was, and the plane was gone: "I can see the initial draw but can't tap to fly".

**Claude's report of build 254 named a wrong cause.** The long table of dispatches was not it: the same log says that the phone reads all of a uniform buffer of 296 KB right.

**The cause.** Between build 252 and build 253 two lines changed in the kernels of the coarse correction: a `continue` at the head of the loops of `blkK` and `blkA`, for sticks of a larger plane. The numbers are healthy and the tables have the same form, so the phone's compiler probably makes something wrong of that text. The accept test now runs each of these changes alone, so the next log tells.

**The mend.** The text of these kernels is build 252's again. What the two lines were for now stands in the data: a stick that is not built holds nothing by its own numbers. The solve's small floor under a joint's turn (the whisker) is ten times larger, since a loose wheel's block came out below it and cost the whole plane its correction. The guard marks what it throws away, the summary carries the mark, and the status line and the accept test say it.

**From main.** "The view goes round the trunks" (9c2cfde, another conversation) is in this build.

**The save** is version 51.

**Checks here**: 362 of 362 unit tests, 500 s. The kick's check 0.09 um. The growth's check, with no joint past 5 um. New joints on planes of one to four engines whose sticks belong to a larger one, and cuts at eight places, the same on the own and on the whole lists, bit for bit. The start plane's nose crash at 10 m/s on the software GPU: 301 glued ends broken, 17 sticks snapped and 103 paper edges peeled (the phone in build 247: 293, 17 and 110), with no correction thrown away. The six changes of the text run right on the software GPU. No phone has run it yet.

### Build 256, in brush, with trees (2026-12-26)

**Why.** Tony, 2026-12-26, 12:56, with his phone's numbers of the brush's test 11: "Push it up." Before that, 2026-12-25, 20:52, asked if the brush goes in first or waits: "Wait for the trees".

**What the numbers showed.** Near trees 60 pictures a second with none late, and 98 of 120 steps a second, so the game at 76% of real time. In test 10, on build 252, it was 33%. Farther off 95%, from 50%. Most of that gain is build 253's and 255's work on the step: a free step near trees took 2.7 ms, where it took 11.2.

**What came in.** The brush (tests 1 to 11 on a page of its own), and the forest's woods with their trunks and thick branches in the step. The brush's modules moved from `brushlab/` and `brushgame/` to `render/`. The trees' modules stay in `forestlab/`. The old address of the test page leads to the game.

**New for the game itself.** A flight that was saved before the trees came gets a clearing round its plane, so no trunk stands in it. When the brush cannot start, the older drawing paints and the status line says why.

**Checks here**, on the software GPU: 118 steps with a cut end in the same state as on build 255's page. Three saved flights of build 255 go on step for step as they do in build 255, and a flight of build 256 opens in build 255. Home, a lost GPU, an accept test before a flight and a brush that cannot start give no errors. The accept test's short pass gives the same answer in each of its 20 checks as build 255's page (7 fail on this software GPU with either build). 364 of 364 unit tests. No phone has run it at its commit.

### Build 258: the hit warning, the bald eagle and a smaller boss (2026-12-26)

Claude made these as three builds (255 to 257), and none of them went out before Tony's next notes. They are one build now, on top of build 256 (in brush, with trees) of another conversation. Tony, 13:11: "Push it live".

**The golden eagle.** Tony, 09:32, on build 252: "Bird too big by like 30%. Golden eagle lv1 should hurt." It is 13 m wide at level 10 in place of 18.5, and 5.5 m at level 1. The sizes of the levels follow from the level 10, and no number was set for the damage. The first hit of a level 1 takes half of the start plane's tail. 10:44: "Golden eagles are only bosses and final bosses." So the waves and the button send it at level 10 alone.

**The mark of a hit** (spec 12.16). Tony, 10:29: "Do a pass on the hit warning ui. No line from the bird, just the incoming hit.  It should be a nice 3d thing oriented wth the plane and with timing indicators." A dial of 12 paper blocks lies round the place of the hit, and an arrow comes down on it. It is one mark for every bird and for the raven's stone. The dashed line and the ring on the page, the raven's two brush rings and the ochre paint in the shader are gone.

**The mark, second pass.** Tony, 12:04, on the pictures: "Let's make the pips of that ring a little less tall. And the dodge window shrinks to 1/3rd. It's a little to bright red maybe. Add some dark orange accents throughout. And it should have an instability to it, like a pulse of the ring diameter and the pieces move apart and together".

- The blocks are 0.22 of the ring's radius high (0.36 before). The red went from (190, 48, 30) to (158, 40, 26), and the sides of the blocks and every second face of the arrow are dark orange.
- Each block goes out and back along its own way, faster and wider after the lock.
- The dodge window is the last third of the time for every bird (spec 12.9). It was 46% for the merlin and 59% for the eagle.

**Found on the way**: the locked aim took the straight way, so a plane in a gentle turn was never hit, whenever the turn began. With a window of a third that made no sense. A bird now aims ahead round the turn that the plane is in, as the raven's stone did from the start, and only what the pilot changes after that helps. How far a bird still corrects was a number for each kind (12 to 50 cm), and it is one rule for all now.

**The bald eagle** (spec 12.17). Tony, 10:44: "Add some bald eagles for the lower level stuff." 10:46, to the question what it attacks: "2." (the tail, a charge like a smaller golden eagle). It is 3.2 m wide at level 1 and 7.5 m at level 10, and it flies the golden eagle's charge by the same code. From wave 9 to 20 one leads each wave.

**Smaller things**: the countdown of a wave with the boss said up to 0.7 s too much. An eagle's pupil lay hidden under its iris since build 251.

### Build 259: the solve holds on a broken plane (2026-12-26)

**Why.** Tony, 2026-12-26, 11:43, with build 255's phone log (FAIL by three lines): "One of the solves in anvreak is still wrong. When the plane is broken it tells me the solves are wrong and prompts me to tell you. Crashes feel pretty good."

**What the log showed.** The GPU step is right again: 0.13 um from the CPU step after a kick, the ring 23.1 Hz, and the solve kernel by kernel within 0.5 um. The nose crash of the whole plane at 10 m/s broke 1690 glued ends (1546 in build 247), the start plane's 271 (293). The study of the solve's text names the words that his phone gets wrong: the `continue` at the head of `blkK`'s loop, 358 um off. The same line in `blkA`'s loop is right, and both forms of a least pivot are right. No step of the test's own flights lost its correction. Three lines were wrong: a square that bends, the long wing, and the start.

**The alarm.** It was right. After a crash the spider lays a web along each damaged stick, and a web turns the stick's two joints over the length between them. In a crash that pushes a bay of the hull together that length can fall to almost nothing. In one flight in the lab it was 0.2 um. The web was then 16 million times stiffer than a sound stick, the blocks beside it came out with no number, and so did the correction of the whole plane, in each step for as long as that web lay there. The software GPU shows the same: 326 of 400 steps of one crash.

**The mend.** A web lies around the wood, so its lever is never shorter than the wood is wide (2.1 mm). The same crash and five others: 0 of 2400 steps lost, and the pivots stand 2000 roundings or more over zero. The fault is as old as the webs (build 231). So up to now a broken plane with such a stick was solved by the sweeps alone.

**The three wrong lines of the log** were two faults of the last builds.

- The long wing and the start: "11 glued ends broke on the way" were sticks that the spider had not built yet. From build 255 on a stick that is not built holds nothing, so a new joint turns a little on its first stick, and its other sticks counted as broken. They do not break any more. No real stick broke in those flights. Each false break also asked for 60 steps with all of the solve, so a growing plane was slower than it had to be.
- The square that bends: a stick across a bare square rolled another square's dice from build 253 on, so its glue had another strength than on the CPU step. One square of 604 showed it.

**The accept test** has a new case, a web on a stick that folded up to nothing. It finds the old fault (1505 um off, all 192 joints) and passes now (0.06 um). The study of the solve's text is out again.

**From main.** Build 256 (in brush, with trees) and build 258 (the hit warning and the eagles), from other conversations, are in this build.

**Checks here**: 373 of 373 unit tests, 580 s. The growth, the wheels, the air, the bent squares and the kick right on the software GPU. The long wing, the start and the landing from 3 m with 0 broken ends. No phone has run it yet.

### Build 260: one drawn instrument (2026-12-26)

**Why.** Tony, 2026-12-26, 13:33, after build 256 went out: "The altimeter needs a beauty pass. The elements are there but the final result is not. We need to merge the compass, the rubber band count, paper and stick counts, the minimap that isn't ported yet, and the engine count request promotion and indicators all into one beautiful drawn look. The stick and paper pool/need counts can be removed to the right side scroll art indication in the spec. Should feel kinda like vertical health pool bars. I should have a feel of the surplus more than a number. Maybe one line is a stack of paper and the other a line of sticks. Give the ui a little blend transparency." And 13:39: "I want a sim speed indicator bottom right little bitty colored perf pie."

**What stands now** (spec 9.3). One piece at the top left: the map as a ball, the horizon's ring, the compass with the acorn, the speed and the climb, the rubber band round all of it with its count in a small loop, and a drawn wing with the engines on it. The wing's stroke runs on down the left margin as the altitude's line. The paper and the sticks are two lines on the right margin, and the speed of the game is a pie at the bottom right. The bands' circle, the counters, the rank's buttons and the first compass of build 256 are gone.

**The map** is build 94's globe (its `miniMap`), painted new. A finger on it turns the view with build 94's numbers, and the view glides back once the plane banks by 10 degrees, turns fast or crashes.

**Changed on the way, Claude's picks**: the right margin's lines go by what the next thing takes and not by a log scale to 10000 (Tony's plan of 2026-12-15). On the log scale 200 sticks where 395 are needed stand at 88% of the need's height, so nobody would feel what is missing. The line of words under the counters ("Engine 2 needs 395 sticks ...") is gone, because the lines show it. What the spider does still stands there in words.

**Checks here**, on the software GPU: 118 steps with a cut end in the same state as on the page of the build before it. In a flight the page writes 4.5 times a picture, from 4.8. The instruments were looked at in made-up flights and in the page's own flight, upright and lying, with no error. 374 unit tests. No phone has run it at its commit.

### Build 261: the altitude is one line (2026-12-26)

**Why.** Tony, 2026-12-26, 15:11, on build 260: "The coil scale should appear to be the one line". In build 260 the scale was five pictures on top of each other: the line over the number, the line under it, the loop, a scribble laid over the line, and the ground. The seams showed, and the coils looked like a second line.

**What stands now** (spec 9.3). One stroke from the wing's corner to the ground. The coils are the line itself, wound up beside the number. In level flight a few small curls stand still. In a climb they grow under the number, in a fall over it, and the line ahead of the number is pulled straight.

**How.** `render/coil.js` makes the line's points anew when something of it moved by a third of a px, and lays one outline round them on a canvas. A drawing takes 0.11 to 0.14 ms on the computer here. The page writes 4.5 times a picture, as before.

**Checks here**, on the software GPU: 118 steps with a cut end in the same state as in build 260. 375 of 375 unit tests, with a new one that follows the line at each height and climb. No phone has run it at its commit.

### Build 262: chests from the birds, and their feathers on the plane (2026-12-26)

**Why.** Tony, 2026-12-26, 15:02, on build 258: "The dial is a little large and a little rough. Needs to look like feathers a little. I need a loot chest with stuff to appear after each bird. A chest and counter. I open them individually or as a pile. I'll put you in charge of loot feather color and performance on the plane.  Not the instance items the natural paper."

**What stands now** (spec 12.16 and 12.18).

- The mark of a coming hit is a wreath of 12 barred feathers, a fifth smaller, with a feathered arrow. Its time, its lock and its pulse are as before.
- Each bird leaves a chest. A drawn chest with a count stands under the small viewport. A tap opens one, "Open all" opens the pile.
- The feathers of each kind of bird have their own colors, grip and weight. The spider mends with them, and she dresses the wing and the tail in them when she has nothing else to do.

**In the step.** A square's count of builds holds its material in the bits above 12: the kind, its seams' share and its weight. The seams' dice, the build of a square and the joints' masses read it. Paper has 0 there, so a plane with no feather flies to the last bit as before. A free word of the step's inputs (95) carries the material of the square that is built.

**A chest is one number** of 24 bits: the kind, the level, beaten or not, the strokes lost, and the dice. Its contents follow from it, so the log holds one input for each chest and one for each opening (kind 26), and a replay opens the same.

**The save** is version 52, and a flight of version 51 comes over whole. Up to now each new version ended the flight.

**Changed on the way, Claude's picks**: the feathers of a chest go by the bird's points, twice as many when it was beaten. The dressing counts as rest, because the waves wait while the spider mends, and they would wait for a whole wing of feathers.

**Checks here**: all unit tests, seven of them new (`test/unit_loot.js`). The accept test's square that bends has squares of each kind now: masses, seams, marks and counts agree on the software GPU and the CPU step. The page's own loop with five chests ran with no error, and so did its save, also as version 51. No phone has run it yet.

### Build 263: the quills point in (2026-12-26)

Tony, 15:40, with his yes to push build 262: "As if goes down tge feathers turn to point quil in from how they are now." Claude's reading, told to him: as the time of the mark goes down, each feather of the dial turns until its quill points at the place of the hit.

- `DIAL.r` in `render/bird.js` is where a feather's middle stands (it was its quill), and `DIAL.lean` is the lean at the first warning, 45 degrees. The lean goes down with the time left, and none of it is left at the hit. Each feather turns round its middle, so the dial keeps its size.
- The small turn that goes with the pulse gets less in the same way, so the quills are true at the hit.
- Nothing else changed: no kernel, no input, no save.

Checks: `node test/unit_birds.js` measures the lean at four moments: 45, 30, 15 and 0 degrees. Pictures of a bald eagle's charge on the software GPU, no errors.

### Build 264: the instruments at the sides (2026-12-26)

**Why.** Tony, 2026-12-26, 15:35, on build 261: "It's meant to be almost hard against the side. Similarly the parts indicators don't use therein space and the whole top left is 20% too big." 15:37: "The matchsticks should tuck behind the paper stacks almost."

**What changed** (spec 9.3), on a screen of 412 by 836 px, his phone's.

- The altitude's line stands 5 px from the left side, from 13. Its coils and its loop all lie on its right, so nothing is cut off.
- The paper ends 2 px from the right side, from 6. The matches stand half behind it. The two take 37 px, from 57, and they are 638 px high, from 458: from under the small viewport down to the pie.
- The wing's stroke and the altitude's line fade into each other over 10 px at the corner, so that the two are as dark as the ink everywhere and no seam shows (`share` in `render/coil.js`).
- The round piece, the wing with the engines, the pen of the altitude's line and its loop are 15 to 20% smaller. The digits shrank less, and the areas for a finger stayed as they were: 46 by 45 px for a chevron, and 93 px across for the map, from 96.

**Beside the chests** of build 262: a chest keeps 15 px clear of the two lines, so nothing of it moved.

**Checks here**, on the software GPU: 119 steps with a cut end in the same state as on the page of the build before it. 381 of 381 unit tests. Looked at over a real flight in his phone's shape, before and after. No phone has run it at its commit.

### Build 265: the accept test shows its report again (2026-12-26)

**Why.** Tony, 2026-12-26, 15:26, with build 261 live: "I think tge accept chain got broken."

**The fault** was Claude's, from build 259. That build took the finished study of the solve's text out of the accept test, and one line of the report still asked for its result. The test ran through all of its checks and flights and then stopped with an error, just before the report. The last status line stayed on the screen, and the button did nothing until the page opened again. Claude ran the checks one by one before build 259 went out, and not the whole chain, so the fault did not show.

**The mend.** The line is out. The chain of the checks stands apart from the run that makes the report now, so an error in the test's own code ends the chain and the report still comes, with the lines up to there and the error. The build's parse check refuses a name that nothing declares. It names this fault in the page of build 262 and finds no other. A tool runs the whole chain here in its short form, to the report.

### Build 266: matches to count by, and the band on the middle prop (2026-12-26)

**Why.** Tony, 2026-12-26, 16:22, on the pictures of build 264, with two blue lines drawn on them: "Right: sticks, paper and indicator press right to the paper lines current position. That rightmost line so the paper goes off the edge of the screen. The matches should be laid flat alternating head visible every 5th stick so you can count em easy. Head colors for 10 20 etc. Minimal intrusion to illustrate. The alt wing engine area: the center prop joins the band loop, moving up a bit".

**What changed** (spec 9.3).

- **The right side** takes 20 px of the screen, from 37. The paper's left line stands 8 px from the side, where its right line stood in the picture, and the rest of the paper runs off the screen. The mark of the next engine moved with it.
- **The matches** lie flat, each at the height of its number in the pile, and each second one lies the other way round. Every fifth shows its head. The heads' colors go by the first digit: 5 red, 10 blue, 20 green, 30 yellow, 40 white, 50 red, and the same again, larger, for the hundreds and the thousands. Where the pile gets too fine for that, the smaller heads go first (from a need of about 290 matches on), so there is always room between two of them.
- **The wing with the engines** stands 22 px higher. The band's small loop ends at the hub of the middle engine's prop, so the band hangs on it. With an even number of engines the loop lies between the two in the middle.
- The two arrows moved outward, to leave room for five engines.

**Checks here**, on the software GPU: 119 steps with a cut end in the same state as on the page of the build before it. 383 of 383 unit tests, with two new ones for the pile and the engines. Looked at over a real flight in his phone's shape. No phone has run it at its commit.

### Build 267: the combat test (2026-12-26)

Tony, 16:13: "Accept is broken. Give me a contained combat test set and new button."

**The test** (spec 15.6, `test/combat.js`): 12 rounds in the game's own loop, each from one snapshot, with a report of its own. `plant` in `proc/main.js` takes `full`, so a flight can start with the whole plane: the last round flies the plane with five engines, whose fight with the golden eagle was never flown here before. `G.arena` is 1 in a single fight and 2 in the wave. With it the page saves nothing, the test's planes fly among trees, and the critter fires in the wave alone.

**A fault that it found, Claude's own from build 237**: `destroy` in `render/render.js` went by a list of names, and one of them (`pic`) is a number since then. So once a bird was on the screen, `plant` stopped with an error. The accept test plants its plane first, so it stopped at its first step whenever a bird came before it. `destroy` takes all buffers and textures that the birds' drawing has now, whatever their names, and the pictures of the birds go too, which stayed on the GPU before.

**A finding for Tony**: with the critter's gun, a falcon of level 4 did not strike once in 24 s. Each hit makes a bird break off (`hit` in `proc/birds.js`), whatever its size, and a shot came every 3 s.

### Build 268: Chris runs, winds and rests (2026-12-26)

**Why.** Tony, 2026-12-26, 15:58: "Pip is part way in. Let's have all the characters and the hamster properly implemented." Up to build 267 the hamster wound the bands and only his wheels showed. On two sheets of drawings Tony chose at 16:30: "1A 2B 3. AB. Paper veil blows off, it doesn't last. Repeatedly." So Chris runs inside his wheel, and he wears a folded paper hat. (The veil is Sister's, for a later build.) On the pictures of this build, at 16:57: "Put Chris in".

**What changed** (spec 11.1).

- **His run.** He runs along the plane's own sticks at build 94's 0.6 m/s: up the hull, over the wing's front edge, across the wing and down into the cabin. The way comes from the sticks that are there and whole, so it fits each size of the plane, and a break sends him round it. When his part of the plane leaves, he leaps back to the rest.
- **His work.** He goes to the wheel of the band that the engine step winds, and near the ground to the emptiest one. In the air a wheel turns only while he is in it. He stays there until another band needs him.
- **His rest.** Once all bands stand at 90% or more he goes to the back of the cabin and sleeps there. With no cabin he shouts at the crew from the middle of the wing, sits down and sleeps.
- **The small viewport** looks at him too: the double tap goes from the plane to the spider, to the gunner, to Chris and back.
- His look follows Pip's setting: ink on paper, brush strokes or cut paper.

**Not in it** [Claude]: his weight, his arrival after the first empty bands, his skills and the kitchen. The band winds from the step that chose it, up to 2.4 s before he gets there.

**Checks here.** 391 of 391 unit tests, five of them new. A flight in the page showed that he turned to and fro at a full band, which the step winds every second step. So a band counts as work only under 97% of its top, and the wheels shake by the same rule. Looked at in the page on the software GPU: the run, the wheel, both rests and the small viewport, in the three looks. No kernel, no input and nothing in the engine step changed. No phone has run it at its commit.

### Build 269: a short accept test (2026-12-26)

**Why.** Tony, 2026-12-26, 15:56, while build 265 was in work: "Can we make the accept test more targeted anyway? It's a million shit in a row? Can we condense the checks?"

**What it was.** 41 checks and flights in a row, some 5 minutes on his phone, with a report of 100 KB. Each build had added its own. Most of the time went into 14 flights that test the page's logic, which is the same on each device. The checks of the GPU against the CPU step, the only ones that need his phone, took some 50 s of it. The pace came from a flight with the older drawing, and not from the brush.

**What it is.** Three things. The step on his GPU against the CPU step, in twelve checks, and only while the step's code is new to his phone. The whole plane in the game itself: a cruise for the pace, then a dive into the ground. The start plane: the same dive and the spider's repair. The report starts with the verdict and one line for each. The other checks stay as rows that Claude runs in the lab by name. The player's flight stands where it was after the test. Up to build 265 the test ended with the start plane at home, and a page that the phone hid meanwhile saved the test's plane over the flight.

### Build 270: gold leaf and real matches (2026-12-26)

**Why.** Tony, 2026-12-26, 16:54, after build 266: "The Hud is set. Give it some glitz and a polish." 16:59: "Oh make the throttles more like the spec matchstick levers." 17:00: "Make them be yge prototypical stick, the most tightly defined of any the player is exposed to. These are tge ones we touch."

**What changed** (spec 9.3). No part moved to another place, and nothing new asks to be read.

- **The throttles** are matches poked into the paper, seen from above: square wood with two faces in view, its grain, the wax under the head, and a rough red head with a gloss, in ink. The match stands in a hole that it tore into the paper, and leans about that hole. It is short where it stands up and long where it lies, its head is nearer to the eye where it stands up, and its shadow falls to the lower right, longer the more it stands up. The charge ring follows the head's own outline. The drag, the taps, the detents and the numbers are as before.
- **A change of meaning**: every head is red now. Before, a brown head followed the big throttle and a red one was set by hand. Now a head with a white tip is one that the player set by hand, and a pale head is a prop that is off, as before.
- **The round piece**: a gold ring and a glass dome on the map, with their light where the game's sun or moon stands off the nose, so the gold glints as the plane turns. Gold leaf along the compass's ink, a red N, gold marks, drops of glass for the speed and the climb, a gold wire under the band, and the band's knot as one cord that crosses itself.
- **The rest**: gold hubs on the props, a gold chevron when the next engine can go up, a gold ring round the need's mark when both pools hold enough, glossy match heads, gold leaf on the surplus, gloss on the pie, and ink with a thread of gold round the buttons and the small viewport.
- **The words and the numbers** that were in a print font are brush letters now: a font of 80 letters that the page makes at its start from the same strokes as the digits.
- **The stars**: a star of light flashes where bands, paper or matches come on board, where an engine stands, where the next one is ready, and where a need is met.

**Checks here**, on the software GPU: 119 steps with a cut end in the same state as on the page of the build before it. 394 of 394 unit tests, with three new ones for the font, the matches and the shine. The font passes the check that browsers put a font through (OTS). As many page writes a picture as before (4.5), and none of them asks for a layout. Looked at over a real flight in his phone's shape, drawn by a picture tool and not by a browser. No phone has run it at its commit.

### Build 271: the charge in the creases (2026-12-26)

**Why.** Tony, 2026-12-26, 17:21, after build 270: "The charge indicator ring should be wrinkles around the bottom hole."

**What changed** (spec 9.3). The ring round a throttle's match head is gone. The band's charge is in the paper round the hole: 36 small folds that all lean to one side, as paper does that something twists. They stand in color from the top round: a quarter of them at an empty band, all of them from a full one on. The colors are the ring's: green over yellow and orange to red, and blue-green past 100%. The folds that are not charged stay as pale creases. While the hamster winds a band, its folds turn. The head and the stick show whole now.

**Checks here**, on the software GPU: 119 steps with a cut end in the same state as on the page of the build before it. 395 of 395 unit tests, with a new one for the folds. No phone has run it at its commit.

### Build 272: Charlotte in place of her dot (2026-12-26)

**Why.** Tony, 2026-12-26, 15:58: "Let's have all the characters and the hamster properly implemented." The spider built and mended the plane, and a black dot marked her place. After build 145 Tony wanted "a small spider climbing around the plane and web swinging occasionally. This is the busy focus darting about the plane at quick but not too fast speed, guiding the eye to building actions and damage". On the pictures of this build, at 17:22: "Put Charlotte in".

**What changed** (spec 11.2).

- **Her body**, small, gray and brown with pale marks down her back, in the three looks of Pip's setting.
- **Her ways**: she walks along the plane's sticks at build 94's 4.5 m/s to each part that she builds, glues or takes off, and she is there while the work lasts. On some long ways she leaps on a thread, over the plane or under it.
- **Her rest**: with no work she rides on a thread behind the tail's end.
- **Her dot** shows only while her body would be under 14 px tall.
- **The small viewport** calls her Charlotte.

**Not in it** [Claude]: her weight, her pilot, her feathers and her house.

**Checks here.** 396 of 396 unit tests, one of them new. Watched in the page on the software GPU: she built 20 parts of a wing at her own pace and 84 in a super build. No kernel, no input and nothing in the engine step changed. No phone has run it at its commit.

### Build 273: black creases (2026-12-26)

**Why.** Tony, 2026-12-26, 17:29, on build 271: "100 is black, about half as many marks, and they grow longer to 20p. Lose the color.", and six seconds later: "200".

**What changed** (spec 9.3). 18 creases go round a throttle's hole, not 36, and they are black ink with no color. Up to a full band they turn black one after the other, clockwise from the top, so half a circle is half a band, and at 100% all of them are black. The ones that wait are pale creases. From 100% on all of them grow longer, up to 200%, where they are about twice as long. At an empty band none is black: the quarter circle at empty (build 216) was there to show the red, and there is no red any more. The hole's own cracks are gone, because they looked like charge. The table of the charge's colors (build 216, `HUES` in `proc/main.js`) is gone.

**Checks here**, on the software GPU: 119 steps with a cut end in the same state as on the page of the build before it. 396 of 396 unit tests, with the one for the creases written anew. No phone has run it at its commit.

### Build 274: stress in the paper (2026-12-26)

**Why.** Tony, 2026-12-26, 17:39, on build 273: "No they don't spin. It's like stress in the paper."

**What changed** (spec 9.3). The 18 creases round a throttle's hole pull straight out from its torn edge now, wide at the hole and sharp at the end, some short and some long. They do not go round in any way: they do not lean to one side, they do not turn black one after the other round the hole, and they do not turn while the hamster winds. The paper's stress shows in all of them at once: pale at an empty band, darker with the charge, black at 100%, and from there longer, up to 200%. That the hamster winds shows on his wheel at the plane, as before.

**Checks here**, on the software GPU: 119 steps with a cut end in the same state as on the page of the build before it. 396 of 396 unit tests, with the one for the creases written anew. No phone has run it at its commit.

### Build 275: the crew talks (2026-12-26)

**Why.** Tony, 2026-12-26, 16:02: "Next we do the charachter conversational UI. The second viewport looks at the speaking character and we speech bubble off them over the main window." He chose the bubble from three drawings at 16:25, "A: one brush line", and at 17:00 that the game flies on while they talk: "Fly on".

**What changed** (spec 11.5).

- **The small viewport** glides to the one who speaks, and back. The character's name shows on it for a moment.
- **The bubble** is one brush line from the mouth, round the words and back, over the main picture. The words are in the brush's own handwriting and come one after the other.
- **Pip, Chris, Charlotte and the crow** talk. Each line and its moment come from the character file and the cards.
- **A warning goes first**: a bird that warns closes the bubble at once.
- Chris at his rest wakes up, turns round and shouts. His eyes show in the small viewport, which they did not in build 274.

**Mended on the way**: in build 274 the small throttles asked for a name that nothing declares (`w` in `leverShow`), so from two engines on, with the throttles open, each picture stopped there with an error. It asks for the winding itself now. The parse check of build 265 names such a line.

**Not in it** [Claude]: answers to tap, sounds of voices, the crew's portraits, and the acorn exchange, since the game has no acorn yet. Pip has the odds for three and for five birds, because his cards have no others.

**Checks here.** 404 of 404 unit tests, eight of them new. A flight of 240 steps with a cut and a talk ends in the same state as on the page of the build before it. Looked at in his phone's shape and on its side: a wave of three, a chest under the viewport, a crow, a break, a held flap, and Chris in his wheel and on the wing. No phone has run it at its commit.

### Build 276: the altitude on its side (2026-12-26)

**Why.** Tony, 2026-12-26, 17:53, after he called the creases of build 274 "Perfect.": "The alti thing is broken in horizontal."

**What was wrong**: on a phone that lies on its side the altitude's line had a place of its own (from build 260 on), 128 px from the left. So it stood alone in the picture, cut off from the wing's stroke that fades out where the line should go on, and it ran through the engines' own throttles from the second engine on.

**What changed** (spec 9.3). There is one layout for both ways to hold the phone (`seat` in `render/dials.js`), and only its scale differs: 0.8 upright, 0.6 on its side. The wing's corner stands at the left edge, and its stroke runs on as the altitude's line down to the ground at the lower edge. The line begins as thin as the smaller wing's stroke is and swells to its own width. The lower row begins right of the line: first the throttles' pill, then the throttles beside it, under the round piece (`shell.html`). The left side keeps clear of a camera's hole in the screen (`safe-area-inset-left`). When the phone turns, the line is drawn anew at once.

**Checks here**, on the software GPU: 119 steps with a cut end in the same state as on the page of the build before it, and a live flight with two engines and their throttles open without an error. 404 of 404 unit tests: the one for the altitude's line goes through short lines too. The pictures of the screen on its side are drawn from the page's own parts, not by a browser. No phone has run it at its commit.

### Build 277: a real hamster wheel (2026-12-26)

**Why.** Tony, 2026-12-26, 17:27, on Chris in the live game: "Oh his wheel is weirdly small and dumb." The wheel was from build 201, 63 mm across and 6 mm wide, and Chris was drawn smaller in it to fit. Claude drew two new ones, A of gray wire and B of matchsticks and paper, and asked which one goes in the live game. Tony, 17:56: "Grey wheel till lost, just on the middle one."

**What changed** (spec 11.1).

- **The wheel** is twice as wide and five times as deep as before, with bars, spokes at the front and an open back. The hull's nose stands in it.
- **The gray one** is on the middle engine until it is lost. The other engines have one of matchsticks and paper, and so does the middle one after the loss. A new flight from home has the gray one again [Claude].
- **Chris** runs in it at his full size, up its left side, so he shows beside the hull from behind.
- **It turns** as fast as his feet and runs out after he left. It still shakes while he winds near the ground.

**Not in it** [Claude]: the wheel has no part in the physics but its weight, as before.

**Checks here.** 405 of 405 unit tests, one of them new, with this change on build 275, and the tests of the crew, the talk and the dials again on this build. Looked at in the page on the software GPU, with one engine and with five, and at home. A nose that was cut off and webbed back kept the gray wheel. No kernel, no input and nothing in the engine step changed. No phone has run it at its commit.

### Build 278: the crew comes aboard (2026-12-26)

**Why.** Tony, 2026-12-26, 15:58: "Let's have all the characters and the hamster properly implemented." To the question how they come aboard, one by one or all from the start, 17:26: "They come aboard when you land with 2 prior and a cab on, or one when you fly near trees/ground or land after encountering a bird." On the pictures of this build, 18:37: "Put the four in".

**What changed** (spec 11.4).

- **Gerald, Harold, Sister and the Hundred Ants** leap aboard one at a time, in this order [Claude].
- **At a landing** on a plane with two props or more and its cabin on, one of them comes.
- **After a bird** has been there and left, one comes at the next flight near a tree or the ground, or at the next landing, on any plane.
- **Their seats**: Gerald ahead of Pip in the left windows, Harold and the Ants in the right ones, Sister on top of the wing. With no cabin they stand on the wing. When a seat breaks, its critter leaps to another one.
- **Sister's paper veil** blows off in the wind, again and again (Tony, 16:30: "Paper veil blows off, it doesn't last. Repeatedly.").
- **A new flight from home** starts without them, and a saved flight keeps them [Claude].

**Not in it** [Claude]: Gerald's jump, and with it Lenny and Remy, who come after it. Their guns, their weight and their talk.

**Checks here.** 406 of 406 unit tests, one of them new. Looked at in the page on the software GPU, with two engines and the cabin. No kernel, no input and nothing in the engine step changed. No phone has run it at its commit.

### Build 279: the golden eagle's claw (2026-12-26)

**Why.** Tony, 2026-12-26, 17:09, with the first report of the combat test from his phone (build 267, 332 s): "Solid. The golden eagle also gets a crush attack where it Flys up and just crushes rhe shit out of your wing in a random spot with its claw. Like it grabs the chord." In that report 10 of 12 rounds were right. Both merlins missed a plane that nobody steered.

**What changed** (spec 12.13, 12.9, 15.6). No kernel, no input kind and no word of a snapshot changed.

- **The claw on the wing.** One of the golden eagle's two passes is new. It waits low and far ahead, flies up over the wing, and one foot closes round the chord at a random place. The toes and the hind claw are two balls in the step with the eagle's mass, and they meet in the middle of the chord. That one leg alone turns into strokes. Tony saw the first picture and wrote, 18:39: "That's a big claw dang. Maybe 75% size." So the eagle's feet are 75% of that size (`leg.size` in `render/bird.js`), in the picture and in the step. The bird stays 13 m wide.
- **A bird aims better.** Its locked aim knows how the plane gains speed and height, not only its turn. The lock counts from the time that the frame shows: in a frame longer than 33 ms it began up to 25 ms early, 9 cm of flight. The first starling's aim was one frame off, 6 cm, so it missed. A merlin's neck grows with the merlin.
- **The combat test** has 14 rounds: the claw on the small plane and on the one with five engines. The small plane's rounds start once it flies calm.

**What did not work.** The first claw came from ahead with the eagle's body upright before the plane: its cut paper lies over all of our drawing, so it hid the wing. And all of the bird turned into ink at once, a black wall for half a second. Now the body stands high over the plane, and one leg alone is ink. A claw that closed in 0.12 s pushed the wing more than it broke it.

**A cut edge, mended.** The picture of a bird that reaches past the eye was too small and stood a little off, so its paper ended in a straight line (`birdPics` in `render/render.js`, `birdMid` in `render/draw.wgsl`). It is as large as the screen now for such a bird. The eagle's charge had it for a moment, too.

**An old fault, mended.** The log starts one ball in a step, and an eagle threw two in one step. The second took the place of the first, so from build 251 on only the foot to the side struck, and the foot through the tail never did. The page now starts the second ball a step later. So the eagles hit harder. On the start plane the golden eagle of level 10 at the tail broke 86 sticks and 33 papers on Tony's phone, and 128 and 48 here now. A bald eagle of level 4 broke 30 and 9, and now 38 and 11.

**Checks here**, on the software GPU: 409 of 409 unit tests, three of them new. The 14 rounds of the combat test are right, and the rounds that fly again from their own logs end in the same state. No phone has run it at its commit.

### Build 280: dark mode, and the sun and moon sign (2026-12-27)

**Why.** Tony, 2026-12-15: "This game will require a dark mode with inverted white/black for all graphical features. Put a sun moon icon up top center with a compass around it." 2026-12-24: "dark mode only. Night changes view distance and tge trees are darker while dark mode does the dark mode thing and doesn't mute pizazz." 2026-12-26, 18:48, to "Should I build dark mode with the sun and moon sign next?": "Build it".

**What changed** (spec 5.1 and 9.5). In dark mode black and white change places in every picture, and each color keeps its hue and gets no paler. Only the player's tap on the sign switches it, never the hour of the day, and the choice stays on the device.

- **The painted world**: the brush's lab had a swap from the start, `tone` in its shader. It stands in `render/draw.wgsl` now (`turnedBy`), and the older drawing goes through it too: the crew, the gun, the birds and their marks, the wheels, the crane, the accept test's planes. The washes are kept unturned and turn as they are laid down, so a tap changes the whole picture at once. Only the far crowns' own picture is kept turned, and a tap makes it anew.
- **The page**: `render/tone.js` has the page's ink and paper as a list, `PAINTS`, and writes them as CSS variables, by day as they were and in dark through the same formula. So one tap turns every picture on the page, and none is drawn again but the three canvases (the map, the altitude's line, the pile of matches). Gold, glass, matchwood, rubber and feathers keep their look, and so do the shadows under things.
- **The sign**: a round pane in a gold ring, half day with the sun and half night with the moon. A tap turns it over, so the half on top is the one that the game is in. It stands at the top in the room between the round piece and the buttons, so nothing of the set layout moved, and in the middle of the top edge on a phone that lies on its side.

**Checks here**, on the software GPU: in light mode the game's picture is the same as that of build 278 to the pixel, and 119 steps with a cut end are in the same state as on the page of the build before it. A live flight with two engines and their throttles open runs without an error. In dark the pictures were looked at upright and on the side: near the ground and high up, in blossom, summer and autumn, with the skeleton, the crew in the small viewport, birds near and far, a speech bubble and a chest. 410 of 410 unit tests, a new one among them: ink and paper change places, seven colors keep their hue and get no paler, every painter of `render/draw.wgsl` goes through the swap, and the panels' words stand out in both. The instruments' pictures are drawn from the page's own parts, not by a browser, and the Options panel was only checked by numbers. No phone has run it at its commit.

### Build 281: the birds have health (2026-12-26)

**Why.** Any hit from the critter's gun ended the attack of any bird, even of the golden eagle of level 10. Claude asked if a bird should break off only when a shot takes a stroke off it or pushes it aside. Tony, 2026-12-26, 19:00: "Yes, only then / They need a level based hp and the guaranteed interrupty requires hitting for at least a quarter total health over a timer or something."

**What changed** (spec 12.9, 12.10, 12.14). Only `proc/birds.js`. No kernel, no input kind and no word of a snapshot.

- **Health.** A bird's whole health is what all of its strokes take together, so it grows with its level. Each hit takes its push off, and the bird falls once the health is gone. The head and the body no longer come off before that.
- **A break.** A quarter of the whole health within 5 s breaks an attack off for sure. A lost stroke does it by chance, and the chance is the share of that quarter. A light hit changes nothing.
- **The combat test** says for the wave how often the gun hit, and how many attacks and birds it stopped.

**What it does to Pip.** With one shot in 3 s he can stop merlins of level 1 for sure, and larger birds only by luck. In waves 3, 10, 20 and 25, five each, 3 of 111 birds fell. Before it was about one in seven. A test of his (`test/unit_shots.js`) let 36 of 48 bites land at the most, and now it lets 42.

**Checks here**, on the software GPU: all unit tests, one of them new, and the rounds of the combat test that the change can touch. No phone has run it at its commit.

### Build 282: Sister at work (2026-12-26)

**Why.** Tony, 2026-12-26, 18:37: "Sister takes a paper off the plane to make a veil when the plane is stopped. Prefer one already on the ground. She jump/flies to fetch it. She jump flies to melee attack birds as they take bites, amazing their general health with a face hit, and can late game cut of free feet during claw strikes with her "Chopper"". To "Should I put Sister's part in with Chopper A or B?", 19:19: "Both are valid weapons."

**What changed** (spec 11.4).

- **Her veil** no longer comes back in the air. When the plane stands, she flies to the nearest loose sheet on the ground and folds a veil from it. With none near, she takes a sheet off the top of the plane, and Charlotte puts a new one there from the stock.
- **A bird that bites** gets blows in the face for as long as it bites. Each one comes off its health (build 281), and a quarter of that within 5 s makes it let go.
- **Her Chopper** cuts the feet of eagles as they strike: a bald eagle's at once, the golden eagle's at the second cut. A claw that holds the wing lets go when it is cut. Tony, 2026-12-26, 19:19, on the pictures of a razor blade on a match (A) and a tin lid on a match (B): "Both are valid weapons." So she has both, and they take turns, an eagle's visit each [the turns: Claude].

**Not in it** [Claude]: her fatigue, her frying pan (a find among the cards), and words of her own for this.

**Checks here.** 417 of 417 unit tests, six of them new. In six visits of a merlin of level 1 the plane lost 88 parts with her and 132 without, and the merlins had 4% of their health left. In the page on the software GPU she took a sheet off the plane, picked one up from the ground and hit a merlin that bit. No kernel changed. No phone has run it at its commit.

### Build 283: the night (2026-12-27)

**Why.** Tony, 2026-12-24: "dark mode only. Night changes view distance and tge trees are darker while dark mode does the dark mode thing and doesn't mute pizazz." 2026-12-27, 01:42Z, to "Should I build the darker night next?": "Build the night".

**What changed** (spec 5.1). Up to now a night was a day with a pale disc in place of the sun.

- **One number** says how much night it is, from 0 to 1 (`night` in `render/land.js`). It is 1 while the moon is up, and it follows the sun's height under the horizon: none while the sun touches it, all of it at the lowest point of the sun's way. So the night comes over 85 s and goes the same way, and its 2 minutes are the darkest.
- **How far one sees**: the haze stands at 325 m in place of 1250 m, and it is more of a wall than a slope, so what is near stays clear. What lies past it goes into the paper all the way, and so do the far hills, in the big picture and in the small viewport.
- **The trees** get darker, near and far: their own color laid on thicker, over a wash of dark olive. In dark mode they are painted with less light, so they get darker there too.
- **The moon** is a crescent of blue ink, as on the picture of the look that Tony approved. The warm wash along the horizon goes with the sun. The paper keeps its color, and the plane, the river and the instruments keep theirs.
- **The page's address with `?night`** opens a minute before the moon comes, so nobody has to wait 8 minutes to look at it.

The distance, the olive and the speed of it are Claude's numbers.

**Checks here**, on the software GPU: by day the picture is that of the build before (0.2% of its pixels differ, by 3 of 255 at the most), and 119 steps with a cut end in the same state. A live flight with one engine and with two runs without an error. The change from sun to moon was flown with the sky's clock 20 times as fast: from one picture to the next the light never changed by more than 1%. The night was looked at in light mode and in dark mode, in all four seasons, near the ground and high up, upright and on the side. 418 of 418 unit tests, a new one among them. No phone has run it at its commit.

### Build 284: a wreck wobbles before it lies still (2026-12-27)

**Why.** Tony, 2026-12-22, 21:04: "In crashes the damping is probably still too high, there is no wiggle and come to rest." The report of build 241 asked how long a wreck shall shake: A about 1 s, B about 3 s, like loose springs. His answer, 2026-12-25, 18:46: "B."

**What was wrong.** A wreck lay dead 0.1 to 0.3 s after its last touch. In each step on the ground the solver took the motion out (implicit Euler, from build 175), and the ground under the frame was hard. The frame itself cannot show a wiggle: it is a stiff truss that swings by less than half a millimeter.

**What changed** (spec 6.5, 6.7, 9.6, 15.6).

- **The ground is turf.** A part of the frame meets soft blades 10 mm over the drawn ground, and the hard soil 12 mm under it. So a wreck rocks and bobs in the blades before it lies still.
- **The legs and the blades keep a small wobble and swallow a slam.** What they give back depends on how fast they spring out: nearly all of it in a slow wobble, nearly nothing in a slam.
- **The solver takes no motion out** where the plane stands on its legs or in the blades. It still does where wood meets wood or soil.
- **The float waits until the wreck lies still**, as Tony said on 2026-12-22, 21:04: "then it floats after settling and repairs begin". Before, it took the plane 0.6 s after it slowed down.
- **The accept test** flies at real time again (rule 16 of the spec). In builds 269 to 283 its two flights ran at the speed of the player's own options, a fault of build 269. The start plane dives with its engine off, so the test shows its wobble, the float and the repair on the ground, in 9 s after the hit in place of 14.

**How long it wobbles.** The start plane on the CPU step: 1.7 to 3.2 s after the hit it stands in its last place to the millimeter, with 13 to 16 turns up and down on the way (build 280: 5 to 10 turns). In the page's own test it came down 1.2 s after the hit and lay still at 2.6 to 3.0 s. The damage of twelve crashes is the same as before. A hard landing springs back by 9.5 cm in place of 5.

**Checks here.** The GPU's step against the CPU's step: 12 of 12 checks right. All unit tests, two of them new: a plane that falls on its side wobbles and then lies still, and the float waits for it. The phone's test in short form to its report. No phone has run it at its commit.

### Build 285: health bars on the altimeter (2026-12-27)

**Why.** Since build 281 the birds have health, and nothing on the screen showed it. Claude asked if a bird should show it as a row of feathers over it. Tony, 2026-12-26, 19:43: "Just show little health bars for each one with an icon on. Put them on the altimeter."

**What changed** (spec 9.3, 12.9). Only the picture: no kernel, no input, nothing in the engine step.

- **A new module**, `render/lives.js`: a small bar with the bird's head for each bird that is here, right of the altitude's line and at the bird's own height. Red is the health that is left, and the loss of the last 5 s stays pale. A notch stands at each quarter.
- **`lives` in `proc/birds.js`** gives the list: each bird once, a flock of starlings as one, no crow and none that leaves.

**Checks here.** All unit tests, three of them new. Looked at in the page on the software GPU: a wave of four and one with the golden eagle, by day, in dark mode and on a phone that lies on its side. No phone has run it at its commit.

### Build 286: the lemmings' jump (2026-12-26)

**Why.** Tony, 2026-12-20: "It should be possible to preserve Gerald, he is activatable. The player chooses the first hit to shield. Then Lenny returns in his place.", and "at critical moments Gerald highlights but after Lenny just goes." To two pictures of how Gerald leaves the plane, a drift under his scarf (A) and a fall with a wave (B), 21:00: "Ending B, he falls and waves".

**What changed** (spec 11.4).

- **Gerald's shield.** When a hit is about to cost the plane ten parts or more, time slows, light falls on Gerald, and a shield button shows beside him. A tap sends him into the way of the hit, and the plane keeps its wing or its tail. He falls behind the plane and waves [Tony, 2026-12-26, 21:00: "Ending B, he falls and waves"].
- **Lenny.** The next landing brings Lenny to Gerald's seat. He jumps by himself at the next such hit, and each landing after that brings a new Lenny.

**Not in it** [Claude]: a shield against trees and the ground, Gerald's other lines, and Remy, who is to come with the first Lenny.

**Checks here.** 428 of 428 unit tests, five of them new: he stops a falcon, a bald eagle, both of the golden eagle's attacks and a raven's heavy stones, and passes clear of the plane. In the page on the software GPU he met a falcon and the wing stayed whole, and a stone of level 5 broke 87 parts without a jump and none with one. No kernel changed. No phone has run it at its commit.

### Build 287: two steps in one (2026-12-27)

**Why.** Tony, 2026-12-25, 21:55: "Fix whatever is late first." Build 284's accept test ran at real time again, and his phone's log of it (2026-12-26, 20:58) showed the whole plane's cruise at 76 of 120 steps a second, with 32 late pictures in 8 s. A step in free flight took 6.4 ms on the warm phone, and a picture 5 ms with its small viewport. Two steps and a picture do not fit into a refresh of 16.6 ms.

**What changed** (spec 6.7). While nothing can touch the plane, two steps go to the GPU as one slot of twice the time. So free flight takes about half of the GPU's work for the physics. All else keeps its steps of 1/120 s and shorter: a crash, the ground, the woods, the half second after a break, a bird's bite and the webs.

- **The same on every device.** Which steps go together hangs on the flight alone, never on the device's speed. So every device flies the same plane, and a replay forms the same pairs.
- **The same flight.** The lab flew the same climbs and turns both ways: after a turn of 160 degrees the start plane's heading differs by 6 degrees, the whole plane's by 2. A super build put up the same parts, and nothing broke in either.
- **The logic did not change.** The strips, the engines, the spider and the birds still take each step of 1/120 s on its own.

**Checks here.** The GPU's step against the CPU's: 12 of 12 checks right, with pairs and with single steps after them. A replay of the whole plane's cruise is the same bit for bit. All unit tests, four of them new. A cruise and a take-off in the page. No phone has run it at its commit.

### Build 288: a faster wreck and repair (2026-12-27)

**Why.** Tony's phone's log of build 287 (2026-12-26, 22:32) showed the whole plane's cruise at 94 of 120 steps a second, after 76 in build 284, and its wreck at 36. "Fix whatever is late first." (2026-12-25, 21:55) still holds. With the log he answered "A." to the question "should the whole plane's wreck wobble too?": no, a flat heap lies still.

**What was wrong.** The cruise in the test was late because of the test. Since build 269 its whole plane had the rank of one engine, so the spider took it apart as it flew, a part in every step. Build 287's pairs of steps held one part at the most, so few pairs formed.

**What changed** (spec 6.7).

- **The test's plane keeps its size.**
- **A pair of steps holds a part in each of its steps.** So a super build and a plane that comes down in size fly in pairs too.
- **A plane at rest goes in pairs**: on its wheels, on the float and as a wreck, also in the slow motion after a crash and while the spider repairs it. That is about half of the GPU's work for the physics there.
- **A slow wreck asks for less**: once it is slower than 3 m/s on the ground, a break or a hit brings the whole solve back for a tenth of a second or less.
- **The hit itself did not change.** Half of its work made crashes weaker in the lab, by 17% of the broken ends, so it stays as it was.
- **The report says why** a step took the whole solve.

**Checks here.** The GPU's step against the CPU's, with the new slots on the wheels, on the float and with the webs. A replay of a cruise, bit for bit. All unit tests, two of them new. Nine crashes with their repairs in the lab, with one to five engines, each with single steps and with pairs. The whole plane's cruise and wreck in the page. No phone has run it at its commit.

### Build 289: a steady plane (2026-12-27)

**Why.** Tony, 2026-12-27, 13:42 UTC: "The plane is juddering in flight rn. Just the plane.  I think its draw location is a frame behind or ahead. Live build.".

**The cause.** Since build 287 two steps can go to the GPU as one slot. The plane's joints then blend over both steps, but the view's aim (`aimC` in `render/draw.wgsl`, build 208) still blended the balance point over the second step alone. So the view stood up to one step's way ahead of the plane that it drew, and how far changed from picture to picture.

**What changed.** The aim takes the newest slot as the joints do: from the slot's start, with the time of both steps. The page tells the GPU whether that slot is a pair. And where the pieces change in a pair, the balance point's jump lies whole in the second step (`halfway` in `particle/frame.wgsl`), so the views count all of it and not half.

**Checks here**, on the software GPU, from the GPU's own buffers: in a cruise at 78% of real time the plane jerked by up to 31 px of his phone from one picture to the next on build 288, and by 0.9 px now. On build 286, before the pairs, it was 0.8 px. At full speed it is 1.1 px, on the road at the start 2.0 px (as on build 286), and at rest 0.1 px. The accept test's row "the camera's aim" has pairs of steps now: it is right on this build, and wrong by 33 mm with the old aim. The steps are the same as on the build before but for the first step's summary in a pair where the pieces change. 434 of 434 unit tests. No phone has run it at its commit.

### Build 290: a load without an engine (2026-12-27)

**Why.** Tony, 2026-12-27: "the spider was waiting idle with no engine till I did speed build, sitting on rhe ground in a wreck. Couldn't turn my engine on as it was missing." To "Should I put Charlotte's fix and Remy in the live game?", 08:36: "Put both in".

**What changed** (spec 11.2). The spider took new sticks at an engine only, so on a wreck with no engine she stopped once her 20 sticks were built in. Now she takes them where an engine belongs, and she builds the engine back.

**Checks here.** 435 of 435 unit tests, one of them new. Four dives of the start plane on the CPU step: in each one it lost its engine, and in one the crane had to turn it. The old code rested with some 285 sticks on board, and the new code went on. No phone has run it at its commit.

### Build 291: Remy's kitchen (2026-12-26)

**Why.** Tony, 2026-12-24: "He's back there with a cooking show on half the time.  It's the camera view his portrait look sees inside his spot back of the cabin area under the wing." To "Should I put Charlotte's fix and Remy in the live game?", 2026-12-27, 08:36: "Put both in".

**What changed** (spec 11.4).

- **Remy comes aboard** with the first Lenny, into a kitchen at the back of the cabin under the wing. If the cabin breaks, he leaps onto the wing and the show goes on.
- **His show** is on half the time. On the air he stirs, waves and smiles. Off the air he sits on a bottle cap and looks at the pot.
- **The small viewport** sees him through the show's camera: when he speaks, and after a double tap on it once Chris was shown.

**Not in it** [Claude]: his two extra slots, the odd thing in every recipe, the inspection and the strike.

**Checks here.** 439 of 439 unit tests, four of them new. In the page on the software GPU he said hello with his bubble, and thanked a Lenny after his jump. No kernel changed. No phone has run it at its commit.

### Build 292: a body that snaps out (2026-12-27)

**Why.** Tony, 2026-12-27, 03:13Z, on the flying copy of the spider's moves: "Love it. The spider should stick a crank in the wing and spin it to shift the wingtip.  The spider has to build around the fuselage so that is all believable kinda.  It should have like a roll out effect from one end and snap like it's spring loaded to the extents, and winch shut real slow." 14:38Z: "Put the spider stuff live on the main game then you can update the page." And 14:39Z: "Touch the physics as little as possible. The slide out should just be a ton of sticks and paper flipped on after the effect."

**What changed** (spec 9.1, "The slide").

- **One engine more**: the spider lays the new body folded around the side of the outermost fuselage, from the tail to the nose, in 3.5 s. She walks to a crank in the wing and lets it go, and the body snaps out in half a second. Then all its sticks and paper turn on in one step. Before, she carried them one by one: 40 s for the second engine and 59 s for the third.
- **One engine fewer**: the parts turn off first and go back into the inventory. Then she winds the drawn body in with the crank for 8.2 s and takes it off.
- **The physics is the same.** The slide is a picture alone. The step that turns the parts on is the kind of step that starts each cruise. No kernel of the step changed.
- **It costs the parts.** The slide takes what the new body has out of the inventory, as part by part [Claude: in the flying copy it was free].

**Not in it**: the crank for the wing's ends. Flat ends are another form of the plane, with a button of their own. With one to three engines the frame has their parts already, and with four and five it does not. Tony was asked.

**Checks here.** 452 of 452 unit tests, 13 of them new. In the page on the software GPU: from one to five engines and back to three, with real prices, after Home, after a snapshot's way back, and with a cut in the wing during the lay, the snap and the winch. No stick and no glue broke at a flip, and the joints that stay moved 0.3 to 0.9 mm at the most. No phone has run it at its commit.

### Build 293: the plane opens in the middle (2026-12-28)

**Why.** Tony, 2026-12-27, 15:53Z: "Oh the extender animation has a really bad flicker to it. It's only drawing every other frame or something." 16:35Z: "When an engine is ready, the structure should be pre-built next to us as now, and fall away smoothly if the plane is damaged or extensions is prevented. / The pre built slide is ready to extend as soon as you tap bigger. The spider builds the engine on. It's too clean snapping straight out. The body and wing are great but the engine needs post install. / The winch in should be a little shorter time. 6s.  2 into one hull(and 4 into 3 hull, right now it extends the right end and builds the nose. This is incorrect. Split the middle again like 1 to 2.), spider should take down the inside of each so it just fuses together rather than collects against the side..  Chris P can turn Cranks if any other work takes the spider. / Is there a happy medium physics where the slider is only prevented by damage in the zone it will cover, and can slide damage to the outside out? Basically if the hull/pylon is damaged.. / There should also be a similar feature for tail extensions. / I'm having kind of a bad bug about multiple props staying at the same pylon. The spider should be taking that engine down as the slide winch in starts." 2026-12-28, 14:06Z and 14:07Z: "The tails should go separately, just built by the spider." "But the pylon and rudder should bome out, and the end tail slides." "So the between tail is the built after bit"

**What changed** (spec 9.1, "The slide").

- **The flicker**: the folded wing of build 292 lay in the wing's own surface, and the two fought for each dot of the picture. Now nothing in the picture lies in the surface of another part. (Claude's test pictures of build 292 showed the small window and not the main picture, so they missed it.)
- **The middle opens at each count of engines**: the plane splits at its center body. The outer half rides out whole, with its wing, its engines, its pylon, its rudder and the end of its tail, and the new body fills the gap. With two engines and with four the left half goes out, and with one and with three the right half.
- **The next body waits beside the center body** as a plate, from the moment when the next engine is ready. A tap on bigger lets it go. The plate falls away when something hits the center body, and when the engine is not ready any more.
- **The spider builds the engine and the tail between the two bodies** after the slide, the engine first.
- **On the way back** the engine goes first, then the tail between the bodies, then the inside of the two bodies, from the tail to the nose. The winch takes 6 s. The half that comes meets the center body, and the two are one.
- **Chris turns the crank** when the spider has other work.
- **Damage**: only the center body, its pylon and the first bay beside it have to be whole. Other damage rides out with its side.
- **One engine on a hull**: the right hull has its engine at the nose with two and with four engines, and on the wing with three and with five. She takes the old one off just before the new one goes up.
- **The engine's mount**: its three sticks go on in one move. With one stick alone the engine sagged by over a millimeter until her next look, and then the others did not fit. So a fourth engine could stay without its prop.

**The physics is the same.** No kernel of the step changed.

**Checks here.** 457 of 457 unit tests, 18 of them on the slide. In the page on the software GPU: from one to five engines and back, with real prices, after Home, after a snapshot's way back, and with a cut in the center body and in the wing's end during the slide. No glue broke at a flip. Until the new engine pulls, about a second, the plane rolls by up to 13 degrees and comes back. Pictures of the main view at 60 Hz, one after the other: steady. No phone has run it at its commit.

### Build 294: the crank turns the wing's ends (2026-12-28)

**Why.** Tony, 2026-12-27, 15:44Z: "Add the crank / Whenever the spider would build wing under the lifted wing and then take down the tilted portion, the spider should instead stick the crank in and crank the wing down, or vice versa.  It's not a player thing. This is spider plane build stuff." 2026-12-28, 15:40Z: "The prepped keel should only be built once when ready. if it's dropped, it is rebuilt when the engine size up is requested. Don't keep building it and dropping it." "Super repair is doing something wierd to the build state and the diahedral wings are showing at all segments during some of the accept tests." 15:40Z: "Oh there was a little flicker when turning a lot with the pre-built frame."

**What changed** (spec 9.1, "The slide").

- **The wing's ends**: when the wing grows past its raised ends, she goes to the crank and turns them flat in 1.5 s. On the way back the wing past them comes off first, and then the crank lifts them. The same sticks and the same paper stand the other way, so it costs nothing. Before, she built the flat bays part by part and took the raised ones off, 126 parts for two ends.
- **It has its turn in her order.** A repair nearer to the middle goes first. A hit while she turns the crank lets the ends go back, and she lets go at once, so her webs catch what flies off. The same holds for the slide now: up to build 293 she stood 0.4 s at the crank after a hit.
- **The next body beside the plane is built once** for each size. When it was dropped she builds it again at the tap on bigger.
- **The flicker in turns**: hard turns pull paper edges loose, and with each of them the picture of the next body was made anew and went out for one picture. Now the old one stays until the new one is ready.
- **The accept test's whole plane** flew with each part of the frame, the parts of all sizes at once: 278 g, with raised wing ends at each place where any size has them. Now it is the plane with five engines and its cabin, 227 g. Its numbers do not compare with older logs.

**The physics is the same.** No kernel of the step changed.

**Checks here.** 465 of 465 unit tests, 8 of them new. In the page on the software GPU: the long wing out from one, two and three engines and back, in flight and on the ground, with cuts in the wing and in the middle while the crank turned. No glue broke when the parts changed. Pictures of the main view at 60 Hz, one after the other, through a turn of the crank and through hard turns with the next body beside the plane: steady. No phone has run it at its commit.

### Build 295: the super repair slides and gives back (2026-12-28)

**Why.** Tony, 2026-12-28, 15:40Z: "Super repair should use the slide out staging if appropriate moments appear. It should no longer overbuild and should end and refund percent charge so that one full charge builds us from 1 prop to 5." "Repairs in combat should be 25% speed but not the catch webbing."

**What changed** (spec 9.1, "What a super build costs").

- **It slides.** The plane opens for each engine that the player asked for, one after the other, and she builds the rest at a part a step. Where it cannot slide (near the ground, a hit center body) she builds part by part, as before.
- **It ends.** Once the plane stands whole at the player's count of engines the run is over. Up to build 294 it ran for 8 s at least, and went on to a longer wing and tail.
- **It gives back.** Each part takes its share of the charge, and the rest stays on the button. A full charge is the work from one engine to five.
- **The long wing is gone**, and with it easy mode in the options, which only served that wing.
- **In combat** the spider works at a quarter of her pace. Her webs and the super build keep theirs.
- After any slide the next one waits for the new engine.

**The physics is the same.** No kernel of the step changed. The frame has the same joints, sticks and squares.

**Checks here.** 465 of 465 unit tests. In the page on the software GPU: a super build from one engine to five in flight took 14 s and four slides, and no glue broke. From five engines back to three: as before. No phone has run it at its commit.

### Build 296: the cabin slides across the wing (2026-12-28)

**Why.** Tony, 2026-12-28, 15:40Z: "The spider should take the nose off at the first prop and let it hang below the shorter prop, stopped. then recovered last." "4-5. 2-3 props.  The wing goes out the side. Then the prop is removed to move the cabin nose halves together sliding across the wing. The wing stays extended.  Then the prop is put on the pylon and the tail is built.  The 4-3 close is perfect. We are just doing that with the fuselage cabin to clean up the build across phase of the extensions."

**What changed** (spec 9.1, "The cabin goes across").

- **From two engines to three and from four to five** the half of the cabin on the hull beside the center slides across the wing to the center body, after the wing went out and the new outer engine runs. Before, she built that half anew there, part by part, and took the old one off.
- **The old long nose** comes off in one piece with its engine and hangs on two threads under the new short nose, its prop at rest. She takes it in last. It falls away on a hit and near the ground, and its parts are on board all the same.
- **Less to build by hand**: from two engines to three she builds 135 parts, and before 282. The plane stands whole 25 s after the tap here, and before after 27 s.
- **The super build** does the same, faster. Its full charge is smaller now, since these parts cost nothing: from one engine to five it uses nine tenths.
- **Chris shows at the crank again.** In builds 294 and 295 he turned it and could not be seen.

**The physics is the same.** No kernel of the step changed. The half and the old nose change places in one step of the slide's own kind, and the rest is a picture.

**Checks here.** 471 of 471 unit tests, 6 of them new. In the page on the software GPU: from two engines to three, from four to five, on to five in one go, back to two while the nose hangs, and super builds from one and from two engines. No glue broke. Pictures of the main view one after the other at the start and at the end of the way across, and from below: steady. No phone has run it at its commit.

### Build 297: both outside wings come in at once (2026-12-28)

Tony, 2026-12-28, 17:05Z: "Did i say about going 4 props to-2? Should reel in each outside wing." Up to build 296 the way from four engines to two went over three: the right side came in, the cabin joined on the center body, then the left side came in, and she split the cabin again by hand.

- With two engines fewer, both sides come in at once. Each opens at the outer body of the smaller plane on its side, so from four to two the two bodies in the middle stay as they are, with the cabin's halves and the long noses. From five to three and from three to one it is the same move (Claude's addition, told to Tony).
- The split knows two sides (`proc/split.js`), each with its own body, its way and its likes. The flip has a bit for it (128), and the picture gives each joint its side. One crank stands in the middle.
- A second tap on smaller counts while she is on her way to the crank.
- **A fault of build 293, found here**: at a slide out from two or four engines, the half of the cabin on the center body lost the 103 of its parts that reach past the body's side. She built them again by hand. They stay now. A full charge of the super build holds 2201 parts (2407 before).

**Checks**: 473 of 473 unit tests, 2 of them new. On the software GPU, from four engines to two, from five to three and from three to one: roll and yaw stay at zero, no glue breaks, and the plane is whole from the flip on (from one engine on she builds the ten parts of the start plane's gear). Pictures of all three ways.

### Build 298: the long nose comes down to size (2026-12-28)

Tony flew build 296 on his phone. 2026-12-28, 17:11Z: "That hangingnenginenfeelsnfunny. Shenshouldnjust take it down to size, prop horizontal, before the cabin move, then the prop starts after. / Is looking great." 17:12Z: "Hanging engine feels funny she should just take it down to size*"

- From two engines to three and from four to five: the wing goes out and the new outer engine runs. Then the old nose's prop stops with its blades level, and she takes the long nose off from its front. The engine goes back with her to the short nose (1.2 s). Then the crank winds the cabin's half across (2.5 s). Then the engine's own three sticks go in, and the prop starts.
- The threads, the swing and the last take of the old nose are gone, with their numbers.
- She no longer puts that engine on while the half is on its way. She goes on with the tail meanwhile.
- **The super build's charge** counts from the start plane, whose wing's ends lack 84 parts (2285 parts). In a flight from one engine to five here build 297 used it up with a few parts left, and build 298 ends with 4% of it (the accept test's row with 12%).

**Checks**: 473 of 473 unit tests, 5 of them changed. On the software GPU: from two to three and from four to five, and a super build from one engine to five, with no broken glue. That hull has no engine for some 4.4 s: up to 46 degrees a second of yaw for a quarter of a second, then a bank of 9 degrees with three engines and 5 with five, level again once the prop pulls. Pictures of both ways.

### Build 299: the combat test waits for the spider (2026-12-29)

**Why.** On build 288 nine of the combat test's 14 rounds read WRONG in the lab: "the damage came -4.75 s after the mark's end". The birds were right. The test was at fault.

**What was wrong.** The small plane's rounds started 3.25 s after its start, and the spider builds on the start plane until some 5.2 s. Where she glues a stick, a paper beside it can come loose, and she mends it 0.2 s later. That happened at 1.1 s in all of builds 285 to 288. Since build 287 it also happened just after the snapshot that each round starts from, in a slot of two steps, and the test took that paper for the bird's first damage.

**What changed** (spec 15.6). `ready` in `test/combat.js`: the snapshot waits until the spider's count of parts in work (`G.Sp.now`) is 0. The five engines' rounds start as before. Only the test changed, nothing in the game.

**Checks here.** All 14 rounds on the software GPU. On build 298 a merlin and a raven still read WRONG by the same fault. All unit tests, one of them new. No phone has run it at its commit.

### Build 300: the super build ends on time and speeds up the crank (2026-12-29)

Tony flew build 298 on his phone, with the accept test. 2026-12-28, 18:15Z: "Growing 3-5 has a similar extra step. To 4 that should be skipped.  It's clean on the way down. Kick out one side at a time. / 3-2 should crank the crew pod across. / 2-4 with pod is unnecessarily going through 3 and moving the crew pod / Super repair is still burning it's timer after it deactivates. Super repair should effect cranknand slide times." This build has the last two of these.

- **The run's end.** After a cut in flight here the run never ended: she glued the same four squares of paper every 25 steps, they came off at once, and each of them took its share of the charge. Each part that she sent counted as work, and so did her webs. Now a run ends when for 2 s no read of the plane shows at least four parts fewer that lack than before, 6 s on the ground. New damage counts anew. What is left of the charge stays.
- **Paper in vain.** Paper that comes off within a second of her glue waits: a second, then two, then four. A bare square that lost some of its shape gets a stick across then. This holds at her own pace too, where such paper used up the inventory.
- **The crank and the slides** go five times as fast in a run (Claude's number): the snap in 0.1 s, the winch in 1.2 s, the wing's ends in 0.3 s, the nose in 0.24 s, the cabin's half in 0.5 s, the plate in 0.5 s, and no walk to the crank. A press while the winch turns speeds it up from there, with no jump in the picture.
- **The accept test's row "across"** said FAIL on his phone at build 298. The fault was the test's: it still gave the GPU 4 g in the nose, which build 295 took out of the CPU side. The game itself sends no such weight.

**Checks**: 476 of 476 unit tests, 2 of them new and 2 changed. On the software GPU: the row "across" is right; after two cuts in flight the run ends 2 s after her last gain, with 90% and 99% of the charge; a super build from one engine to five; a press while the winch turns.

### Build 301: a farmyard by the road (2026-12-29)

**Why.** Tony, 2026-12-29, 03:22 UTC: "Draw the house. Sure, give me a proper modern farm yard. Do some research about a typical family farm scale homestead layout appropriate for the geography." Up to build 300 the house was one plain gable in the ground's shape, 5 m from the road beside the start.

**What changed.** A family farm stands along the road, from 10 m to 250 m down the valley from the start, on the side away from the stream: a hay field with cut rows and round bales, a farmhouse with a porch and a garage, a gravel drive into a court with a loop, a steel shop with solar panels and an open bay, two grain bins, a red barn with a corral, a hay shed, a cherry orchard of 24 trees, a row of elms, an oak, a garden, a propane tank, a pump house, a yard light, a tractor and a pickup. `proc/farm.js` holds all of it as one list. The ground's heights, the wood in the step, the woods and the brush read that list, so the plane meets what the page shows. `render/yard.js` and `render/yard.wgsl` paint it: flat washes in the land's own soft picture, and lines with the plane's own brush. At night six of ten windows are lit and the yard light throws a pool of light. In winter the roofs are white.

**The plan** follows what the extension services print about farmsteads (spec 5.3 has the rules and the pages).

**Checks here**, on the software GPU: the game's state after 119 steps from the start on the road is the same as on the build before, to the last bit. A plane that flies into the barn's end at 4 m/s breaks on its wall and falls, and one that flies into the field's fence stops on its rails. The takeoff on the road jerks by 0.9 px at the most in the view. The ground mesh takes 0.3 to 0.4 ms by a building and 0.2 ms elsewhere. In software the yard adds 3 ms to a picture of 37 ms at the start and 6 ms to one of 34 ms with the whole yard in view. Live flights with one and with two engines went without an error. 482 of 482 unit tests, 7 of them new (`test/unit_farm.js`). No phone has run it at its commit.

### Build 302: two engines more in one move, and the crew pod goes back (2026-12-29)

The other half of Tony's message of 2026-12-28, 18:15Z: "Growing 3-5 has a similar extra step. To 4 that should be skipped.  It's clean on the way down. Kick out one side at a time. / 3-2 should crank the crew pod across. / 2-4 with pod is unnecessarily going through 3 and moving the crew pod".

- **From two engines to four and from three to five** the plane grows in one move. The right side goes out, a new plate stands where the left side opens, and the left side goes out, 1.1 s later. Then all new parts turn on in one step, and she builds both engines. The cabin stays where it is. Two taps on bigger within about half a second make it one move: she waits so long before she lets the first side go. The super build goes this way too: from one engine to two, then to four, then to five.
- **From one engine to three** it stays two moves. That plane carries both new engines' bodies behind its balance, and the trim finds no level flight before the engines are on.
- **From three engines to two and from five to four** the half of the cabin stays on the center body while the wing comes in. Then the crank moves it back under the wing to the hull beside, in 2.5 s, with that hull's prop at rest. The long nose grows forward behind its engine, in 1.2 s. Then the engine's sticks go in, and the prop starts. Up to now she took the half apart and built it anew.
- A hit, the ground near by, or a half that lacks more than a quarter of its sticks: she does the rest by hand, as before.

**Checks**: 489 of 489 unit tests, 6 of them new. On the software GPU: two engines to four, three to five, three to two, five to four, and a super build from one to five. No joint broke. Pictures of each move from start to end.

### Build 303: a full charge holds the whole way again (2026-12-29)

Build 302 counted the super build's charge along the way that the slides take now: one engine to two, to four, to five, 2099 parts. Where the plane cannot slide she builds part by part, and that way needs more. On the game's plane it ended with 0% of the charge, and on shape A's plane (`builderlab/fly/`) with 154 parts still to build. Tony asked that "one full charge builds us from 1 prop to 5" (2026-12-28, 15:40Z), and that holds for each way. So the count goes size by size again, as at build 300: 2285 parts. Part by part 8% stays on the game's plane and 2% on shape A's.

**Checks**: 489 of 489 unit tests, on the game's plane and on shape A's. On the software GPU: a super build from one engine to five, with 10% of the charge left.

### Build 304: two engines more is asked once (2026-12-29)

A plane that does not fly level with both new bodies on it goes one engine at a time (build 302). She asked for both again after each part that she built meanwhile, some 15 times in half a second, and the picture changed between the two moves each time. Now she waits 5 s before she asks again from the same size (Claude's number). The game's own whole plane passes that check, so only a damaged one could show it. Shape A's plane showed it in a super build from two engines, before its cabin was there.

**Checks**: 490 of 490 unit tests, 1 of them new, on the game's plane and on shape A's.

### Build 305: creases in the paper (2026-12-29)

**Why.** Tony, 2026-12-29, 12:49 UTC: "Draw the creases". His words on them: "rippling false folds, a crease with a high center and a small shadow inside the area of the crease propagates over the plane to give a feeling of airspeed and express the fragility of the paper", "the crease should be angular and feel like the wings shaking. [...] The effect should be slightly chaotic and based in the forces on the wing components" (2025-11), and "In the final graphics the crease and deflection will be visually amplified." (2026-12-11).

**What changed.** Where the air pulls hard on a wing, one angular crease after the other runs over its paper, from the front to the tail. It breaks at the ribs, it wanders a little at each of them, and a small shadow lies behind its ink. Its ink goes by the air's pull on each strip of the wing in the step, softened over half a second, so a calm wing stays clean. It runs at a tenth of the air's speed, because the real one crosses a wing in a twentieth of a second.

**A fault found on the way.** The load that the brush shows (the ribs under the paper, the colors of the open sticks) compared a joint's newest turn with the stick's way between two steps. So each turn of the whole plane read as a bend of its glue: in a pull half of all sticks read 0.22 of what breaks them, and it was 0.02. Now both come from the newest step. The ribs show the real load alone, so they show less often.

**Checks here**, on the software GPU: the game's state after 119 steps from the start on the road is the same as on the build before, to the last bit. In a calm cruise at 3.9 m/s the wing's middle strips carry up to 1.7 times the plane's weight on their area, so the creases stay out of sight. In a pull out of a dive at 5.8 m/s they carry 2.8 times, and the crease is black there. Looked at: the start plane upright and on its side, with two engines, in dark mode, in a turn, in a pull. 494 of 494 unit tests, 5 of them new (`test/unit_fold.js`). No phone has run it at its commit.

### Build 306: the campfire at night (2026-12-29)

**Why.** Tony, 2026-12-26: "fire should cast light a night in a way that looks interesting in our art style.", "Cheaply.", "First fire light work is the campfire cookout scene." On 2026-12-27, to its drawing: "Build it". The first form stood on the fire's test page (`firelab/`), and on 2026-12-29, 03:12 UTC, he said of it: "It's too weirdly bright and not an intimate backdrop for a simple card game or other parked activities." To the dim form, 12:32: "Yes, like this". On the live game, 12:47: "Put it in".

- **The camp.** At night, once the plane has stood for 2.5 s, those aboard leap out one after the other and sit round a fire of matchsticks beside it. Charlotte works on, and Chris comes when he has no band to wind. The view goes to them. The throttle or a fighting bird calls them back, and all are aboard some 1.5 s later. The moon holds its place while the plane stands.
- **Remy and Lenny.** Remy cooks in his thimble pot at the fire, and Lenny sits in Gerald's place. An odd number leaves one place of the ring free, so nobody sits behind the flames.
- **The light.** Only the flames are bright. Where the fire reaches, the ground and the crew come back in a dim warm wash that thins with the square of the way, and the night closes in round it, in light mode too. The ground in front of the fire stays calm for a game. No game is built.
- The new guns, the cards and the burning plane are not in this build. They stay on the test pages.

**Checks**: 503 of 503 unit tests, 8 of them new. On the software GPU, in light and in dark mode: seven at the fire with the plane behind them, all aboard 1.5 s after the throttle, and the plane grew from one engine to two while the crew sat there. No phone has run it at its commit.

### Build 307: five ants are a stick (2026-12-29)

**Why.** Tony, 2026-12-28, 21:21: "I actually like the idea that the ants can just become sticks... they just get papered over and have antennae poking out the seam. And the ants are a second large part save. They grab while the spider is busy. They regen 1 a second. 5 ants make a stick. 20 ants grab a part. 40 ants fire a gun. It should prefer large part saves to guns. The ants should nust be little caligraphy 8s with checks across and the sticks are just wto likes with 5 little 8s in the span.", and 2026-12-29, 07:03: "Let's make the ants look better. Mind the perf." (Read as: just be little calligraphy 8s, and just two lines.) It takes the place of ropes of ants across a break, which never went out.

**What changed** (spec 11.4).

- **Five ants become a stick**: in flight they run to a snapped or missing stick and are it from then on, with nothing out of the inventory. In the open it is two lines with five little 8s between them. Under paper only their antennae show, out of the seam. When the stick breaks, they are gone.
- **Twenty ants hold a big part**: when a second part breaks loose while Charlotte's webs are on the first one, they take it, five on each of up to four of the broken sticks. They hold it as her webs do, take the place of its broken sticks, and come back once it is glued.
- **The count**: a hundred at the most, and one comes back each second. They keep twenty back for a big part, and those at a gun leave it for one.
- **The look**: each ant is a little calligraphy 8 with three checks across. Its legs are bent and walk, and it has two feelers. At their seat they climb over each other in a heap, which gets smaller when fewer are free.
- **The cost**: an ant is one stroke. The heap takes 47 strokes of the crew's (241 in the first drawing of the day) and 0.011 ms of the page's thread for each drawing (0.152), and a row of five takes 5 (80).
- **Their line**, word for word from their card, as they take hold: "We." "Have." "The." "Wing."

**A fault of build 306 that this build ends**: the small window's washes had no camera in their bind group (`render/small.js`, `lay`), and since the campfire's light each color of the brush reads the camera (`tone`, `lit`). The GPU refused each picture with the small window in it. Found on the software GPU, on build 306's own page too.

**Checks**: 513 of 513 unit tests, 10 of them new. On the software GPU: a stick of ants and its count of builds are the same as the CPU step's in six cases. In flights of the two-engine plane with two and three breaks at once, twenty ants held a tail fin of 8 joints and a wing of 19 while Charlotte's webs held another part, and these parts came home. The ants built three to eight sticks in some 3 s. A picture with 147 ant sticks in view took as long as one with none, within the noise. No phone has run it.

**His yes for the push:** "Put the Ants in" (2026-12-29, 07:48), to "Should I put the new Ants in the live game?" with the pictures of their new look.

### Build 308: loose paper curls (2026-12-29)

**Why.** Tony, 2026-12-29, 13:52 UTC: "Curl the loose paper". His words on it: "Till its offscreen then it disappears. The visual representation will curl and ripple smoothly." (build 146, 2026-12-12).

**What changed.** A torn square no longer flies as a flat card. It bends away from the air that hits its face, by its real speed and by how stiff the plane's paper is, and a ripple runs over it along the air. It turns that bend as the air goes over it another way. On the ground it lies still with a small curl. A flap that hangs on one edge, or on the fold between two corners, bends from there out, and its far end stays where the physics has it. One brush line goes round each bent sheet, and one more stands where the sheet turns away from the eye. The side away from the light takes one flat wash with a dry edge.

**What did not change.** The step, its forces and its numbers: the bend is in the picture alone, and in the engine a loose square is flat as before.

**Checks here**, on the software GPU: the game's state after 119 steps from the start on the road is the same as on the build before, to the last bit. A picture takes the same time as on the build before, in a calm flight and with torn paper in the air. Looked at from close up: sheets that fly, turn over and lie on the ground, flaps on one edge, squares that hang by a corner fold, all of them in dark mode and in the small window too, and two engines. 516 of 516 unit tests, 3 of them new (`test/unit_loose.js`). No phone has run it at its commit.

### Build 309: Sister tires, and the crew has status icons (2026-12-29)

**Why.** Tony, 2026-12-29, 08:05, to whether Sister's tiredness is next: "Build it / That's more about her chatter attitude than combat prowess. Let's put it in and make her slow down to 2/3rds speed when tired and put a warning icon somewhere.  We will need icon status for all crew effects." So Claude's reading of 2026-12-24, that a tired Sister hits harder, was wrong.

**What changed** (spec 11.4).

- **Sister**: 24 blows tire her. Then she leaps, strikes and folds at 2/3 of her speed, her eyelids hang, and she sways and nods at her seat. She rests at her seat (40 s) or at the campfire (10 s). Her blow stays the same.
- **Her talk**: she talks now, with lines of her own card. The more tired she is, the more her voice changes and the sooner the next line comes. When she tires out: "Everyone go inside, please."
- **The icons**: a column at the right, between the paper and the throttles. Each has the critter's head, a mark, and a ring that shows how much is left. Red: the bands are empty, Sister is tired. Gold: Chris winds, Charlotte's webs hold a part, the lemming's shield is ready, the Ants hold a part. Blue: the Ants come back, with their number. An icon is there only while its effect is.

**Checks**: 521 of 521 unit tests, 5 of them new. On the software GPU: Sister at her seat, fresh and tired, and a phone's picture with five effects set by hand. The icons were drawn from the page's own SVG and not in a browser. No phone has run it.

**His yes for the push:** "Put both in" (2026-12-29, 08:25), to "Should I put tired Sister and the icons in the live game?" with the picture sheet.

### Build 310: the wings bend to the eye (2026-12-29)

**Why.** Tony, 2026-12-29, 14:26 UTC: "Draw the bend larger", and 14:28: "Careful, this is overrepresentation is flight feel stuff not destruction look stuff." It is his line of 2026-12-11: "In the final graphics the crease and deflection will be visually amplified."

**What changed.** Each half of a wing and of a tail bends in the picture like a soft beam, by the air's real force on its panels. The tips rise in a pull, sink in a dive, go apart in a roll and swing after a gust, and a long wing swings slower than a short one. All that sits on a wing goes with it: its sticks, engines, props, webs and crew, and the strips under a finger.

**What did not change.** The step, its forces and its numbers. While the plane touches anything, for 0.6 s after a break, on a half with broken sticks and while the body changes its form, the extra bend goes away, and the plane draws as it is.

**Checks here**, on the software GPU: the game's state after 119 steps from the start on the road is the same as on the build before, to the last bit. A picture takes the same time (55 ms here, on both). The start plane's real wing tips move by less than half a millimeter in the air. Drawn, they stand some 7% of the half's length up in a calm flight, 2 to 3% in a dive, and 9 to 11% in a pull out of it. In a dive into the ground the bend is gone within a tenth of a second from the first contact. The loads on the ribs and the sticks read as before. Looked at: the start plane and the one with two engines, in a dive, a pull, a turn and a crash, and the small window. 527 of 527 unit tests, 6 of them new (`test/unit_flex.js`). No phone has run it at its commit.

### Build 311: Harold talks (2026-12-29)

**Why.** Tony, 2026-12-29, 08:27, to "Should I give Harold a voice next?": "Build it". He was the only one of the eight with no word in the game.

**What changed** (spec 11.4).

- **His voice**: 21 lines, word for word from his card and the character file. He answers the others, explains a falcon and a flock, heckles a falcon that missed, and calls the left wing out like a ball game. On a quiet flight he talks from his porch by day and like a radio host at night.
- **The mask**: once in a flight, when the plane lies shattered on the ground, his calm slips. His eyes open, his small fire is out, and he says that he felt all of it. Then he is easy again.

**Checks**: 535 of 535 unit tests, 8 of them new. On the software GPU: Harold at his seat, with his easy face and as his calm slips, and a phone's picture with a line set by hand. No phone has run it.

**His yes for the push:** "Put it in" (2026-12-29, 08:50), to "Should I put Harold's voice in the live game?" with the picture sheet.

### Build 312: the buttons and the options by the brush (2026-12-29)

**Why.** Tony, 2026-12-29, 14:53 UTC, to the offer to draw the buttons and the options like the HUD, as a picture first: "Draw the picture", and 15:17 to the picture: "Build it". It was his line of 2026-12-15 too: "stylized caligraphy black brush on white paper forms the plane and all UI elements."

**What changed** (spec 9.3).

- **The options** are a sheet of paper with one stroke of ink round it, a thread of gold inside and a folded corner. The tabs are words, and the open one lies under a broad pull of the brush. All words are in the brush's letters.
- **Choices** that exclude each other share one piece of paper, with the pull of ink under the chosen one. A button that acts has its own piece.
- **The sliders** are matches that lie flat. The red head is what the finger moves, and a slider of two numbers has a head at each end.
- **The graph** of the last frames: strokes of ink, the CPU's share in tan, a late frame in red, the aim a line of gold. Its legend says Frame, CPU, Late and Aim.
- **The same paper** for the status line, the crow's trade sheet and the strip of the combat test, and a drawn edge for the buttons of the main screen and the small viewport's frame. The crow's price is a match that grows, and gold once it is enough.

**What did not change.** The order of the controls, what each does, and their sizes for a finger. The report of a test stays plain text.

**Checks here**: the game's state after 119 steps from the start on the road is the same as on the build before, to the last bit. The page's real controls, from its own code, laid out by a layout program (WeasyPrint, no browser) with the sizes that it gave: the four tabs, the status line, both faces of the crow's sheet that a trade begins with, and the strip of the combat test, in light and in dark mode, at 412 x 836 px and at 915 x 412 px. The pictures of one tab take some 10 ms to make here, once. 541 of 541 unit tests, 6 of them new (`test/unit_page.js`). No browser and no phone has run it at its commit.

### Build 313: the crow's columns line up (2026-12-29)

**Why.** A look at build 312's picture of the crow's sheet, whose rows did not line up. With small counts that was the layout program's fault (it does not keep a least width), and with large ones it was the page's.

**What changed.** The minus and plus buttons of the crow's trade sheet stand in one line from row to row. A count had a least width of 30 px and grew with its number, so with a stock of a thousand parts or more the buttons of that row stood up to 11 px to the left. Each column has a width of its own now, which holds a count of four digits.

**Checks here.** 542 of 542 unit tests, one of them new (`test/unit_page.js`), and the picture of the sheet with counts of one to four digits. No phone has run it at its commit.

### Build 314: the crow's rows as they were (2026-12-29)

**Why.** Tony, 2026-12-29, 15:48 UTC: "It wasn't desirable for the numbers to neatly align. This is an animals shop. We can't do crow till cards are in." The fix of build 313 was Claude's idea, and nobody had asked for it.

**What changed.** The columns of the crow's trade sheet are as in build 312: the fix of build 313 is out again. Nothing else. The crow's own look waits for the cards (spec 11.3). On the buttons and the options of build 312 he said: "The rendering looks fine."

**Checks here.** 541 of 541 unit tests, and `shell.html` is the same as in build 312, to the last byte.

### Build 315: the steps go first (2026-12-29)

**Why.** Tony, 2026-12-25, 21:55: "Fix whatever is late first." His phone's log of build 307 (2026-12-29: "I've got a recent one.") showed two things that were late. The whole plane's cruise made 99 steps a second in pairs, though the GPU had a third of its time free. And its hit made 28 steps a second.

**What changed** (spec 15.1, 15.2).

- **The steps go to the GPU ahead of the picture**, in a submit of their own. A pair of steps needs the answer of the pair three refreshes before it. Up to build 314 that answer waited until the whole picture was done, and in one refresh of six it came too late. Then the game lost that time.
- **A hit keeps its share of the late refreshes.** When a step and a picture take longer than a refresh, the screen leaves a refresh out. The steps lost the share of that refresh, and now they keep it.
- **The report says what holds the game back**: how many refreshes lost game time, and why, and after how many refreshes the answers came.
- **The guard for the black screen of build 306**: the small viewport is made whole at the page's start, so a fault in it shows before a build goes out.
- The whole plane's cruise in the accept test takes 7 s in place of 8. In the last log the plane met the valley's side after 7.9 s.

**Studied and left as it is.** The slow motion's short steps in a hit: 66 of 357 steps in the first second of the whole plane's crash, so they are not the cause of its cost. A picture at every second refresh in a hit: it does nothing at the options' fixed 60 fps, and in Auto the ladder does that job.

**Checks here.** All unit tests, one of them new (the credit in `test/unit.js`). A replay from a snapshot is the same as the flight, to the last bit, over 240 steps. The phone's test in its short form: PASS, with the start plane's dive and its whole repair. The page's start with the flight on: no GPU error, and no wrong bind group. The same flight makes as many steps a second as build 314 on the software GPU (0.36 and 0.32). The whole plane's cruise and the start of its hit ran in the page with no error. No phone has run it.

### Build 316: the signs and the pull by the brush (2026-12-29)

**Why.** Tony, 2026-12-29, 16:16 UTC: "Look for more UI stuff. Did you do the power and engine hide buttons and options button? and look for more that needs refined or represented. The way the elevator pulls indicate breaks our visual style as well." The buttons had the brush's paper since build 312, but the signs on them were still thin lines of one width. The sign of a finger was an orange patch, a thin ring and a print font.

**What changed.**
- **The pull of a finger** (`proc/grip.js`; spec 9.3): the surface that it holds stands out as a flap of white paper with a free edge of one stroke, and short strokes shade its bend, longer and thicker with the pull. The pull is a round stroke of the brush round the finger. The ink goes the way of the plane's ribs: pale, black at 90%, red at 99%. The flap lies under the instruments, so it hides no number, and the ring and the words lie over them.
- **The small signs** (`render/marks.js`, new): the gear, the band's coil, the prop, the corners of the full screen and the spider's mark. A gear or a coil that is ready is gold, as the chevron of the next engine.
- **The rest that was not the brush's**: the blades and the count of a pickup, the tick on the big throttle, the arrow to a bird, a bird's name, countdown and words (`proc/birdview.js`), the words and the warning on the small viewport, the finger's mark on the ball, and the test's report. A tap no longer shows the phone's own blue box.
- **A fix**: a surface that a finger holds kept no handle of its own while a second finger looked for one, so its thread jumped to another place (`proc/touch.js`).

**Left alone.** The crow's sign and sheet wait for the cards. Tony's own icons of a band, a match and a sheet of paper stay.

**Checks here.** 545 of 545 unit tests, and the step's state is the same as in build 315. The sign of two held surfaces costs 0.4 ms of a frame here while they move and 0.06 ms while they rest, and nothing with no finger on the plane. Pictures of light and dark mode with the tail, both wings, the fins and a bird: not seen in a phone's browser.

### Build 317: the pelican steals the wheels (2026-12-29)

**Why.** Tony, 2026-12-29, 15:46 UTC, to the drawings of the gear thief: "Build the pelican. It only attacks when the plane is pretty high up. It's not meant to pull us all the way down." The spec asked for a gear thief since build 57 (12.1).

**What changed.** A new bird, the pelican (spec 12.19). It attacks above 30 m, hangs on the wheels for 5 s with a gentle pull, and flies off with them. Under 15 m it lets go. It is in the waves from number 5 on while the plane flies high, first in the list of the "Send a bird" button, and in two new rounds of the combat test (16 now), whose flights start 50 m up. It leaves a chest with white feathers. The physics step did not change.

**What a test showed.** At first it pulled with 40% of the plane's weight. In the page's own flight that made the start plane so fast that paper peeled off, so the first damage was the wing's and not the wheels'. Now it pulls with 15% at level 1. A bird of level 10 had no mix of strokes at all (its sum was larger than its parts allow), and the unit test found that.

**Checks here.** All unit tests pass, three of them new. On the software GPU, in the page itself, with no error: the pelican's two new rounds, a merlin's and the starlings' of the combat test (all right, and the level 10's flight ends the same from its log), a level 10 against five engines (both wheels lost, 8 m of height, before the pull got weaker), and a hard bank that shook it off. Fins alone at 20 degrees did not. No phone has run it at its commit.

### Build 318: the tail's stick (2026-12-29)

**Why.** Tony, 2026-12-29, 16:57 UTC, on build 316's sign of a pull: "No, change it. We need a number of elements. The big red bar across should fade to red at the tip, and curve in direction the paper moves with the finger pull. The tail should always get a dragging stick type control so that center is understood, and always grab tail elevator and rudder. There should be a small blend with the wings at large extents, make a good arcade controller. The wings can still be grabbed separately. Similarly, their tip rises or falls, rather than the full panel representation now. We're tweaking the tail line work to illustrate the players touch and influence, and putting a watercolor tea ring stain as the stick borders. It drags by the border at 100% input."

**What changed.**
- **One stick for the tail** (`proc/touch.js`): a finger that takes a strip of the tail or of a fin holds the elevator and the rudder. Its center is where the finger landed. Up and down on the screen is the elevator, side to side the rudder. Past the full pull the center comes along, so the way back acts at once. A wing's pull drags the same way. A pull within 7 degrees of one of the two ways goes that way alone (`FLAP.snap`). The old rule, that a finger on a fin takes the tail once it goes far enough up or down, is gone with its number.
- **The wings join far out** (`proc/keeper.js`: `leans`, `wing`; `LEVEL.turn`, `LEVEL.from`): from 60% of the travel to a side on, the wing's strips hold a bank into the turn, up to 15 degrees at the full rudder. It goes through the hold that levels the plane, so the plane levels out as before once the stick comes back. In `tools/fly_rigid.js` the start plane turns by 286 degrees in the 4 s of a full pull instead of 136, and the plane with five engines by 176 instead of 53. It loses half a meter of height at the start of such a turn.
- **A finger with no pull up or down leaves the path to the plane** (`asks`, `LEVEL.own`): until now a finger on the tail took the hold of the path away, even at no pull. With the rudder on the same stick a turn would have lost its height.
- **The lines** (`proc/grip.js`, anew): along the trailing edge of what the finger holds runs one stroke that bends the way the paper moves, by nothing in its middle and by the most at its tip, and its ink fades to red there. The plane's own paper bends with it: `render/flex.wgsl` moves the edge's joints in the copy that the brush draws (`BEND`). While the wings join the stick their tips do too.
- **The tea ring** (`#tea`): the stain is painted once for its size and tone, on a canvas of its own, and then only moves. A drop marks the center.
- **Gone**: the white flaps, their shading, the round stroke round the finger, the thread, and the blinking at the full pull.

**Checks here.** 552 of 552 unit tests. With no finger on the plane the step's state is the same as in build 317. Turns, reversals, and climbing turns at full throttle fly without a spin on all nine sizes of plane. A long pull up at half throttle stalls a wide plane as it did before. The lines cost 0.3 ms of a frame here while they move, and the stain 30 ms once at the page's start. Pictures of light and dark mode: not seen in a phone's browser.

### Build 319: a self test for each device (2026-12-29)

**Why.** Tony, 2026-12-29, 16:22 UTC: "This sorta needs to solve these block sizes and stuff and optimize as it goes and on various devices. I was expecting a cool self test to find the device limits and change the max plane size and stuff per device, based on performance stuff." Claude asked three questions, and he said "A. A. A." (16:49 UTC): the flight must run at full speed, and a big crash may play slower. On a weaker device more engines come first, at 30 pictures a second. The player sees the plane grow on the road to the device's limit, and then go back to its first size.

**What changed** (spec 15.8).

- **The show**: on a device's first visit the plane grows on the road, engine by engine, with the farm behind it. It says how many engines the phone carries, goes back to its first size, and the flight begins there. A tap ends it.
- **The limit**: meanwhile the GPU times each size with its own clock. The wing offers no engine that the device does not carry at full speed, and its button says why.
- **The pictures**: a size that is too much at 60 pictures a second is drawn at 30, in Auto.
- **The solver**: each size times up to five ways to split the exact solve and keeps the fastest. The flight stays the same, to the last bit.
- **In flight** the game goes on to measure. With no room for the steps for 10 s, first the pictures go to 30, and then the limit falls by one engine. At the next stop a larger plane gives one up.

**Checks here.** All unit tests, 8 of them new (`test/unit_device.js`). In headless Chrome on the software GPU: the show to five, three and two engines with pictures, the hand-over to the game (the same distance and height, 1.7 degrees of turn), a first and a second visit, a quiet measure, and a tap. The state after 40 steps is the same with three ways of the solve. The phone's test in its short form: PASS. No phone has run it.

**A study beside it.** In a hit a contact comes at most 2 mm nearer in one step (Tony's call of build 122). With 4 mm five crashes of the lab took 57% of the steps, but they broke only 58% of the glued ends. So the 2 mm stay.

### Build 320: the lights at the tips (2026-12-29)

**Why.** Tony, 2026-12-29, 17:49 UTC, on build 318: "Blue for falling. The swap side of the wing should be. The tail should load the colors real plane orientation lights are meant to go. I don't remember. For the wing we turn toward. Also the red is too bright. Make it like pumpkin color. A little brown in. Not bright. The circle should be a little smaller. Like 80% size. Also I've just seen the spider is an icon now... not desirable."

**What changed.**
- **The colors at the tips** (`tips` in `proc/grip.js`): a wing's tip that falls is blue, and one that rises is pumpkin. The tail has the position lights of a real plane, red on its left and green on its right (14 CFR 25.1385). A turn loads the one on the side it goes to, on the fins too, and a pull up or down loads both. The red is the pumpkin. All three are muted, and the same in dark mode.
- **The wing's other half** shows as strongly as the one under the finger, so its color reads.
- **The tea ring** is 80% as large, and the way to the stick's full pull with it (`FLAP.ring`). A wing's travel stays.
- **No sign stands for the spider** any more, on the big picture or the small one. Up to build 314 a black dot marked her where she was small, and builds 316 to 319 drew an icon there. Now her own drawn body stands there at every size.

**Checks here.** 561 of 561 unit tests, and the page flies with no error. Pictures of light and dark mode: not seen in a phone's browser.

### Build 321: only the tips bend (2026-12-29)

**Why.** Tony, 2026-12-29, 18:12 UTC, on build 320 and to the question what blue marks: "The tip that bends down. The bending tips are only meant to be the outer 10% of the wing edge, and the color half that. The curve to the root looks ridiculous.  It would be OK if it was very progressive."

**What changed.**
- **The bend** (`curl` in `proc/grip.js`, `flexJ` in `render/flex.wgsl`): an edge is straight from its root to nine tenths of its half. Only the last tenth bends, more and more toward the tip. At the full pull a tip goes by nine tenths of the length that bends: 1.7 cm on the start plane's wing and 8 cm on the widest plane's. Up to build 320 the whole edge bent from the root on. It is one rule for the wings, the tail and the fins.
- **The color** lies on the outer 5% of an edge's half (`INK`). It no longer grows with the pull. Its strength does.
- **Blue** stays on the tip that bends down.
- **The paper's corner** goes with the tip, and the hinge of the strip stays where it is. The plane's own ink on that piece of the edge would show the straight way to the corner, so it stays out while a finger bends it (`fingered` in `render/brush.wgsl`), and the finger's line is the edge there. A sliver of paper on the page (`draw` in `proc/grip.js`) closes the way from the painted paper to a raised tip's line.

**Checks here.** 561 of 561 unit tests, and the page flies with no error. Pictures of light and dark mode: not seen in a phone's browser.

### Build 322: the skeleton in the lantern's light (2026-12-29)

**Why.** Tony, 2026-12-29, 18:29 UTC, after the candle lantern came to the cards' test page: "A basic skeleton of the wing should cast through with the glow from the flickering light below."

**What changed.**
- **The sticks cast their shadows through the paper** (`render/glow.js` and `render/glow.wgsl` are new). At night, where a flame burns on the far side of the paper from the eye, the paper glows and the sticks between show on it as soft dark lines: the wing's grid, and the truss under it.
- **How.** One small pass draws the sticks as the flame sees them, each with its way from the flame. The paper looks there. A stick on the paper casts a sharp line, and one that stands off it a wide and soft one. One that stands far off casts none, because its light went through other paper first. So the wing shows its own frame and not the body's.
- **The flicker** leans the flame by up to 3 mm, so the shadows sway, and those of the truss sway the most.
- **It works with the one light of a fire that the page has** (`R.fire`): the campfire's in the game, and the lantern's on the cards' test page. By day and with no flame there is no pass.
- **The cards' test page** (`cardlab/index.html`) has it too, put into its built page. Its next build takes it from here.

**Checks here.** 564 of 564 unit tests. Both pages fly at night with no error, in light and dark mode, and so does the small viewport. On the software GPU a picture takes some 5 to 10 ms of 65 more. Not seen on a phone.

### Build 323: a fainter skeleton (2026-12-29)

**Why.** Tony, 2026-12-29, 19:09 UTC, to the question how strong the skeleton shows: "Make it fainter".

**What changed.**
- **The skeleton's shadow** on the paper takes about 35% of the flame's light, where it took 70% (`lit` in `render/draw.wgsl`).
- **The tail** glows with no shadow under a lantern that hangs at the wing. That light only grazes it, and in build 322 its shadows were rows of streaks with a seam at the elevator (`castOn` in `render/glow.wgsl`).
- **The cards' test page** has both too, put into its built page.

**Checks here.** 564 of 564 unit tests, and both pages fly at night with no error, in light and dark mode. Not seen on a phone.

### Build 324: the ink burst (2026-12-29)

**Why.** Tony, 2026-12-29, to the offer of an ink burst for hard hits: "Draw the picture" (19:41 UTC), and on the picture: "Build it" (19:48 UTC). His performance spec names "the ink starburst" (`docs/Airship_Perf_Spec_v1_0.md`, 12).

**What changed.**
- **The burst** (`render/burst.js`, `render/burst.wgsl`, new): a hit that breaks something on the plane leaves 15 pulls of the brush round its place, on the flat that touches what the plane hit. They land in 0.045 s, stand up to 0.16 s, and dry off from their inner ends until 0.55 s, all in the game's time. So a hit's slow motion holds them longer. In dark mode they are white.
- **Its size** goes by the hit's energy: 0.42 m of radius for each root of a joule, with the plane's mass at the contact as the slow motion's guess has it. The start plane's nose at 3.9 m/s makes one of 23 cm. One under 7 cm does not show.
- **The plane stands before it.** The burst goes on the land and the woods before the plane's strokes, and the paper goes over it once more at its own depth (`sheets` and `mark` in `render/brush.js`). It costs that only while a burst shows.
- **The start's tree** draws before the plane's strokes now, so it no longer covers their outer half.

**Checks here.** 568 of 568 unit tests, four of them new (`test/unit_burst.js`). Flights into a tree with the nose and with the body's side, and into the ground, on the software GPU, in light and dark mode, with no error. No kernel of the step changed. Not seen on a phone.

### Build 325: a smaller ink burst (2026-12-29)

**Why.** Tony, 2026-12-29, 20:13 UTC, to the question how the ink burst looks in a crash: "Make it smaller".

**What changed.** The burst of a hard hit is two thirds as wide as in build 324: 0.28 m of radius for each root of a joule (`NUM` in `render/burst.js`). The start plane's nose at 3.9 m/s makes one of 16 cm, so its longest pulls end a little outside the prop's circle. The smallest and the largest burst shrank with it, to 5 cm and 1.1 m.

**Checks here.** 568 of 568 unit tests, and a flight into a tree in light and dark mode with no error. Not seen on a phone.

### Build 326: full speed near trees (2026-12-29)

**Why.** Tony, 2026-12-29, 18:09 UTC, with build 320's phone log: "Start with the trees next. It's really jarring how the speed drops too near trees. It should just be adding fairly simple collision geometry when it's close enough to need to be ready for a hit." His log: nearer than 12 m to a tree the game ran at 6% of real time.

**What the log and the lab showed.** The collision lines of the wood cost next to nothing for a plane that touches none of them. Four other things slowed the game:
- **The slow motion.** A wing tip that brushed a tree at 4 m/s took the game to 13% of its speed, and his 20 s of impact time held it there although the plane flew on.
- **Tiny steps.** Each contact counted the speed of the whole plane, so that brush took 176 steps, and an outer wing's 411, at 16 ms each.
- **Loose paper.** The curled sheets of build 308 cost 5 ms in the picture and 9 ms in the small viewport on his phone, because each corner of each piece worked out its whole bend anew.
- **The pictures came first.** At the fixed 60 pictures a second the steps got what the pictures left, and near trees that was next to nothing. A second rule halved the game's speed whenever wood stood on the plane's way.

**What changed.**
- **The game goes first** (`proc/pacer.js`): the steps take what they need of each refresh, and the pictures go to 30 a second when both do not fit, also at the fixed 60. They come back to 60 by themselves.
- **A touch costs what it moves**: a contact counts the share of the plane's mass that comes on behind it. The brushed wing tip takes 31 steps in place of 176, with the same breaks. A nose crash stays as it was.
- **The slow motion lets go** of a plane that flies on, a tenth of a second of game time after its last contact, and the crash camera goes home with it. A crash keeps its 20 s.
- **The loose paper** looks the same. Its bend is worked out once a picture for both views, and a sheet that is small on the screen has fewer cells. On the software GPU the loose paper of a wreck takes a sixth of the time that it took.
- **After a hit or a break** the whole solve stays on for a tenth of a second (0.2 s and half a second before). Six crashes of the lab broke the same ends.

**Checks here.** 574 of 574 unit tests. The GPU against the CPU step: right in the tree hit, the debris, the bumps, a kick and the growth. The page flies with no error, and the wreck's picture shows the same loose sheets as before. The brushed wing broke 72 ends in place of 69, and six crashes on the ground 4% fewer in all. In a model of his phone the flight past trees keeps 100% of its speed, and a brushed wing tip slows it for about 2 s of real time (over 30 s before). No phone has run it.

### Build 327: the burst round the nose (2026-12-29)

**Why.** Tony, 2026-12-29, 20:23 UTC, on build 325: "Looks like it's maybe crooked center." He was right, for two reasons. The burst of a hard hit stood round the one joint that touched first, and a nose touches with a corner, 5 cm from its prop's axle. Then the plane bounced off, and the burst stayed where it was.

**What changed** (`render/burst.js`, `render/burst.wgsl`).
- **A nose's burst** stands round its prop's axle: a hit within 55 mm of an axle in the design counts as the nose's (`middle`). Any other part keeps the joint that hit.
- **It goes after that joint** while the plane bounces off, along the flat of what the plane hit, to where the eye sees the joint. It goes half of its radius at the most, softly, and then the plane leaves it behind (`after`).
- **Its pulls** are straighter, and their inner ends lie closer to one circle.

**Checks here.** 575 of 575 unit tests, one of them new. Flights into a tree with the nose and with the body's side, in light and dark mode, with no error. Not seen on a phone.

### Build 328: the magpie takes the chest (2026-12-29)

**Why.** Tony, 2026-12-29: "More birds. More variety. More mechanics." (19:42 UTC). Claude drew six new birds, each with an answer other than the turn at the red mark, and he said: "Build all six" (20:10 UTC). This is the first one, his Pickpocket.

**What changed.**
- **The magpie** (`proc/birds.js`, `render/bird.js`; spec 12.20): it takes the chest that another bird leaves out of the air and flies off with it. The plane that follows it gets the chest back by its magnet, and so does a hit that makes it break off. In the waves from number 5 on, as a bird of tier 2.
- **A chest in the air** (`proc/birdview.js`): cut paper, as the birds are.
- **Its feather**: grip 1.30 and weight 0.55 of paper's, black with a green shine and a white end.
- **The save** is of version 53: its header has room for 15 kinds of feathers, for the birds that come next. Flights of versions 51 and 52 come over.
- **The combat test** has 18 rounds: a magpie of level 1 and of level 10, which the plane chases.

**Checks here.** 578 of 578 unit tests, three of them new. On the software GPU both new rounds ran right, and a magpie took the chest of a merlin that was shot down, with no error. The step did not change. Not seen on a phone.

### Build 329: take-offs at full speed (2026-12-29)

**Why.** Tony, 2026-12-29, 20:37 UTC, sent build 326's phone log, whose check of the tree hit had failed. To build 326's question, what a light touch of a tree should do, he said "A": it keeps its short slow motion of about 2 seconds. The take-off with five engines was next.

**What the log showed.** The game goes first now, and it works: the cruise makes 120 of 120 steps a second, the wreck 80 (4 in build 320), and the start plane 114 (104). Near trees 1% of the pictures come late (23%), and the small viewport takes 1.6 ms (10.3).

**What changed.**
- **The failed check** was wrong, not the game. It held the GPU's stop at a branch to the CPU's stop at a branch that stood 0.00001 degrees otherwise. Now both stop at the same plane, and the plane is checked by itself.
- **The roll** (`rolls` in `proc/keeper.js`): a plane that rolls without a jolt takes two steps as one, as it does in free flight and at rest. So does a plane that flies low while no ground comes nearer. A bounce, a landing's first touch and a hit still take one step at a time.

**Checks here.** 579 of 579 unit tests, and the short form of the accept test. The GPU against the CPU step: right in the tree hit, the debris, the bumps, the wheels and the nosedive. In the lab a take-off with five engines, landings at 0.9 m/s with one and with five, and six wrecks that slide came out the same, on a floor, on the game's road and on bumps of 1 cm. In the page the start plane rolled from rest to 3.3 m/s in pairs with nothing broken. No phone has run it.

### Build 331: the woodpecker drills (2026-12-29)

**Why.** Tony, 2026-12-29: "More birds. More variety. More mechanics." (19:42 UTC), and to the drawings of six new birds: "Build all six" (20:10 UTC). This is the second one.

**What changed.**
- **The woodpecker** (`proc/birds.js`, `render/bird.js`; spec 12.21): it lands on the wing, which no turn dodges, and drills through one stick of the body after the other. A dive and a hard pull up make it heavier than its claws hold, and it falls off. Left alone it flies off with one paper for each level. In the waves from number 5 on, as a bird of tier 2.
- **Its feather**: grip 1.65 at paper's weight, black with white spots and a red end.
- **Sister** goes for a bird that drills as she goes for one that bites (`proc/sister.js`).
- **Its knocks**: it knocks at each stick, with the raven's knock (`proc/hear.js`, `proc/wild.js`).
- **No crew through a bird** (`render/render.js`): who sat behind a bird showed through its paper. It covers them now.
- **The combat test** has 20 rounds: a woodpecker of level 1 and of level 10, which a dive and a hard pull up shake off.

**Checks here.** 581 of 581 unit tests, two of them new. On the software GPU both new rounds and the first one ran right, with no error, and one visit each of level 1, 5 and 10 on a plane with no hand on it. The step did not change. Not seen on a phone. The number 330 stays unused: a build of Claude's with it never went out, and its work is in this one.

### Build 332: the owl hears your props (2026-12-29)

**Why.** Tony, 2026-12-29: "More birds. More variety. More mechanics." (19:42 UTC), and to the drawings of six new birds: "Build all six" (20:10 UTC). This is the third one.

**What changed.**
- **The owl** (`proc/birds.js`, `render/bird.js`; spec 12.22): it comes at night, hears the props and goes for the loudest engine. It follows the sound, so no turn dodges it, and it pulls rubber bands out of that engine, which loses its charge. With the props off it hears nothing and misses. It breaks no part of the plane. It leads the waves of the night from number 5 on.
- **A new input** (kind 28): an engine's charge and the plane's bands after an owl's pull.
- **Its feather**: grip 1.45 at 0.65 of paper's weight, sand with brown bars and a cream end.
- **The combat test** has 22 rounds: an owl of level 1, and one of level 10 with the props off, both at night.

**Checks here.** 585 of 585 unit tests, four of them new. On the software GPU both new rounds ran right, with no error, and the first flew the same again from its log. Flights with no hand on the plane: level 1 and level 10 against the start plane, level 10 against five engines, and with the props off at both levels. The step did not change. Not seen on a phone.

### Build 333: the jay screams, and your crew stops (2026-12-29)

**Why.** Tony, 2026-12-29: "More birds. More variety. More mechanics." (19:42 UTC), and to the drawings of six new birds: "Build all six" (20:10 UTC). This is the fourth one.

**What changed.**
- **The jay** (`proc/birds.js`, `render/bird.js`; spec 12.23): it stands ahead and to a side of the nose, breathes in and screams through a cone of paper. As long as it does nobody on board works: no shot, no blow, no repair, no winding, and the birds that circle come sooner. A plane that turns its nose at it makes it flee for good. It takes no part of the plane, and it never comes alone.
- **A new input** (kind 29): for how many steps the hamster covers his ears.
- **Its feather**: grip 1.20 at 0.47 of paper's weight, bright blue with fine black bars.
- **The combat test** has 24 rounds: a jay of level 1, and one of level 10 with the nose turned at it.

**Checks here.** 590 of 590 unit tests, five of them new. On the software GPU both new rounds and the merlin's first round ran right, with no error, and the jay's first flew the same again from its log. Flights at levels 1, 5 and 10, with and without the turn at it. The step did not change. Not seen on a phone.

### Build 334: the peacock and its fan (2026-12-29)

**Why.** Tony, 2026-12-29: "More birds. More variety. More mechanics." (19:42 UTC), and to the drawings of six new birds: "Build all six" (20:10 UTC). This is the fifth one.

**What changed.**
- **The peacock** (`proc/birds.js`, `render/bird.js`; spec 12.24): it opens its train to a fan right ahead of the plane and beats a gust at it. The gust is a real wind of the step: it throws the nose up until the plane stalls and falls. A plane with its props off just before the gust stays level.
- **A new input** (kind 30): the wind at the plane. The step had a wind from the start, and it was 0 in the game.
- **Its feather**: grip 1.95 at 1.05 of paper's weight, green with an eye.
- **The combat test** has 26 rounds: a peacock of level 1, and one of level 10 with the props off.

**A fault in the replay.** The same flight from its log ended in another state in one of five runs. A look of the spider, which only the live flight has, took a pair of steps apart (since build 287). It now waits for the pair's end, and all runs after that ended the same.

**What the flights showed.** A gust with a sudden end made the plane fall with any answer, and three gusts in a row made the props off worse than no answer. So it is one gust that fades slowly.

**Checks here.** 593 of 593 unit tests, three of them new. On the software GPU both new rounds ran right, with no error, and the peacock's first flew the same again from its log. Flights at levels 1 and 10, with one and with five engines, with and without the answer. The step did not change. Not seen on a phone.

### Build 335: the engines take turns (2026-12-29)

**Why.** Tony, 2026-12-29, 22:20 UTC, sent build 329's phone log (PASS, no warning) and the numbers of his own flight with five engines, 142 s. The take-off holds its speed: the game ran at 97% of real time. The two-engine plane in flight was next. His words of 2026-12-22, 08:22: "The pulsing growth and flyability management interactions are a bit tricky.  The two prop plane will be a long stage, so it needs polish."

**What the lab showed.** The two-engine plane flies most of its time on one engine, while the hamster winds the other. Each change from one engine to the other was a jolt. The strips went to their new place at once, and the engines took 1.5 s, so the plane rolled over 14 degrees in half a second. For a second it had 15% too much thrust, and it hopped by 0.25 m. This came every 4 to 20 s. With weak bands both engines ran down together, the hamster had no band to wind, and the plane fell at 1.5 m/s. At rest with the throttle at its center the engines pulled against the float and emptied their bands.

**What changed.**
- **The change of engines** takes 2.2 s now, with the same thrust in all. The strips and the bank go with the engines' real pulls. The height stays within 2 cm.
- **A lost or weak engine**: the strips answer in the same step. The plane turned aside by 5.5 degrees in place of 9.7 when one of two engines stopped.
- **Weak bands**: the engines take turns, so the hamster always winds one. With 88 bands the plane sinks at 0.3 m/s in place of 1.5.
- **At rest** the engines idle, and the hamster winds them all, also with the throttle at its center.
- **The accept test** measures what each part of a picture costs on the phone, because his five-engine flight came at 33 pictures a second and the test's cruise at 59.

**Checks here.** All 602 unit tests pass. In the page's own loop the two-engine plane flew 10.8 s through two changes of engines, with its height within 6 cm and no break. The short form of the accept test passes, with its new measure of a picture's parts. No phone has run it.

### Build 336: the way out of a tree (2026-12-29)

**Why.** Tony, 2026-12-29, 20:40 UTC: "I keep getting stuck in trees. Like I crash but they go half through and I hang from like a tail or scrap edge of wing. The critters need to solve this." 20:51: "I think they have to gut the damage back, then if my throttle is on, fly, if it's off we go to the ground pointing away from the tree. Also similar should be used when I'm nosed up against a tree to quickly spin me around." 20:52: "Cause the tree quickly gets repaired into the wing as it is." And 2026-12-30, 00:53 UTC: "Put it and the fix in. The main game."

**What the lab showed.** He was right. A wing breaks open round a limb, and the spider built each part back at its place, so the limb ended up inside a whole wing. The float and the crane knew no tree and pulled against it.

**What changed.**
- **No part grows into the wood.** The spider leaves a place alone while a limb stands in it.
- **The cut.** Once the plane hangs still, she cuts away what the wood holds, on the way out that costs the fewest parts. The parts go back into the inventory.
- **Her string** goes over a limb, draws the plane clear, turns its nose away from the tree, and she mends the plane there.
- **The throttle decides.** On: the string swings the plane off into flight. Off: it lets the plane down on free ground, nose away from the tree.
- **The nose against a trunk.** The string draws the plane back and spins it round in about 1.5 s.
- **The slow motion** of a crash lets go once the crew starts.
- **The fault line** names an error of the page's own code, with its place, beside the GPU's.

**A black picture, not explained.** The test page (`rescuelab/`, build 333) went black on Tony's phone with a GPU error. It had taken up a flight that build 334 had saved, on open ground with no tree near. The lab gets the same line and the same black picture from any error of the page that comes back in each picture, and it did not find that error's place. Build 336 reads all that build 334 saves, and its line names the place if it comes again.

**Checks here.** 610 of 610 unit tests, eight of them for the rescue. On build 329's code 8 of 8 two-engine planes that hung in a birch, a cherry or an oak came free. On this build's code: a two-engine and a four-engine plane came out of a birch and flew away whole, 2.6 and 3.9 s after they hung, and with the throttle off the string let two two-engine planes down whole at 1.2 m/s. The step did not change. The test page ran on one phone, up to its black picture, and no rescue was seen there. Its address leads to the game now.

### Build 337: the small viewport on high ground (2026-12-29)

**Why.** Tony, 2026-12-29, 19:08 local, sent a picture of build 336: a black screen on his phone with a line about a count that is out of range. The line named the place, the small viewport. The black picture of the tree rescue's test page, a few hours before, had the same GPU line.

**What was wrong.** On high ground the small viewport sees farther down the valley than on the floor. It counted its lines from the big picture's last row, so the first line got a number below 0. The browser refuses such a number, and the page lost the whole picture. The error also came between the two submits of a frame, so the GPU threw the next steps away too.

**What changed.**
- **The small viewport counts its own rows.** It draws on high ground now, as far as it sees.
- **An error in a picture costs that picture alone.** If the small viewport fails, the game goes on without it, and the line names it.

**Checks here.** The same error came in the lab on build 336 with the plane low over ground that stands 45 m over the floor: 13 of 24 pictures failed. On this build all 24 came. Flights at 24 places all along the valley drew both pictures with no error. With an error put into each small viewport on purpose, the big picture and the steps went on. All 611 unit tests pass.

### Build 338: a smaller plane with no fault (2026-12-29)

**Why.** Tony, 2026-12-29, 20:06 local, sent a picture of build 337 with a GPU error, and at 20:07: "I had just told the plane to get smaller."

**What was wrong.** A change of size has a second drawing for the cabin's half. With no part of it on the plane its list was shorter than one entry, and the GPU threw those pictures away. The line stayed over the picture until the page was loaded again.

**What changed.**
- **The list has room for one entry at the least.** The lab got the same error on build 337, and none on this build.
- **The line of a GPU error goes after 20 s**, and the copied numbers keep it.
- **The engine limit** goes by the calm steps alone. His log of build 337 said "at the most 1 engines" after two hits in trees, and his phone's calm steps leave room for five.

**Checks here.** The unit tests of the self test (9) and of the small viewport pass, and the page draws at places along the valley with no error.

### Build 339: the goose and her golden egg (2026-12-30)

**Why.** Tony, 2026-12-29: "Build all six" and "Goose is dumb." (20:10 UTC), about a convoy of geese. Claude drew another idea, one goose that lays a golden egg on the wing, and Tony said: "Build the golden goose" (23:56 UTC). This is the sixth and last one.

**What changed.**
- **The goose** (`proc/birds.js`, `render/bird.js`, `proc/birdview.js`; spec 12.25): she sits on one wing for 20 s, and her weight is a real load on it. A pilot who flies gently gets the golden egg. If the plane leans too far, the egg rolls off, and she bites a big piece out of that wing.
- **The golden egg** (`proc/loot.js`, `render/chest.js`): the best chest of the game.
- **Her honk** (`proc/wild.js`): a new call.
- **Her feather**: grip 1.75 at 0.95 of paper's weight, brown with a cream end.
- **The combat test** has 28 rounds: a goose of level 1 with no hand on the plane, and one of level 10 with a hard turn.

**What the flights showed.** Her weight as first planned, 20 to 36% of the plane's, was too much: the wing's strips at their stop did not hold it, and all of it at once threw the plane to 36 degrees in 2 s. So it is a share of what the strips can hold, 10 to 18% on that plane, and it comes on over 4 s.

**Checks here.** 617 of 617 unit tests, five of them new. On the software GPU both new rounds ran right, with no error, and the one of level 10 flew the same again from its log. Flights at levels 1 and 10, with and without a hand on the plane, with one and with five engines. The step did not change. Not seen on a phone.

### Build 340: the feathers fall (2026-12-30)

**Why.** Tony, 2026-12-29, 21:05 UTC: "I figured out your next job. The feathers birds drop." 21:09: "Yeah and we gotta figure out the look of the feather plane.  It's meant to have much less drag, more lift, and be faster." 21:10: "Same engine and shape though. Not a whole new thing. This is meant to be a thing we slowly shift the paper to. It's better paper." 21:11: "Effects are fine but keep em small." On the pictures, 2026-12-30, 02:30 UTC: "Build it". This build is the look. The flight's numbers (less drag, more lift, faster) come after it.

**What changed.**
- **A feather falls** (`shed` and `quillsFly` in `proc/birds.js`, `feather` in `render/bird.js`; spec 12.18): each stroke of a wing or a tail that a shot takes off a bird is one loose feather of its kind. Up to this build the stroke was gone, and the chest had one feather more for it.
- **It comes on board alone**: the magnet of the pickups takes it, and it goes into the inventory when it arrives (an input of kind 26 with x 2). One that the plane leaves behind is gone.
- **The squares of feathers** on the plane are drawn anew (`vane` in `render/brush.wgsl`): thin washes of the bird's color on the paper, tips that differ in width and length, and a thin line of ink round them. The plane's shape is the same.
- **One table of colors** (`DYE` in `proc/loot.js`) serves the feathers on the plane and those that fall.
- **Two lines on fire** in the spec are right now: match-head pops, char, smoke and flames go with the fire's spread (Tony, 2026-12-29, 20:41 UTC: "That's fire propagation stuff maybe.").

**What it costs.** On the software GPU a plane all in feathers makes a picture 7 to 9% dearer than plain paper, about as much as the feathers of build 262 did. The squares add no draw call. The falling feathers share the draw of the scraps of cut paper, and their lines share the draw of the birds' strokes.

**Checks here.** 618 of 618 unit tests, one of them new. Hits on a merlin, a jay and a peacock in light and dark mode, and a plane in the colors of each kind but the goose's, with no error. A merlin's five feathers all came on board within a second. Not seen on a phone.

### Build 341: the feathers fly (2026-12-30)

**Why.** Tony, 2026-12-29, 21:09 UTC: "It's meant to have much less drag, more lift, and be faster." 21:10: "Same engine and shape though. Not a whole new thing. This is meant to be a thing we slowly shift the paper to. It's better paper." 2026-12-30, 02:56 UTC, to a choice of two sets of numbers: "Make it stronger". Build 340 gave the feathers their look. This build is their flight.

**What changed.**
- **Less drag** (`pack` and `exposed` in `proc/air.js`, `exposed` in `particle/frame.wgsl`; spec 6.5 and 12.18): the wood along the paper's edges and the braces make 42 to 45% of the plane's drag in level flight. A feather square's plumes lie over the wood at it, so a stick has the share of its drag that its squares of paper are among its squares. Between feathers alone it has none.
- **More lift** (`ARCH` and `bowsOf` in `proc/air.js`, `bowed` in `particle/frame.wgsl`): a wing's strip of feathers is arched by 6% of its chord, as a bird's wing is. Each feather square bends its own part of that arch. The air follows it, so the angle at which the flow lets go is the strip's, not the panel's own (`bow` in `proc/lattice.js`). The tail and the fins stay flat.
- **Faster** (`paper` and `more` in `job` of `proc/trim.js`; spec 9.4): less drag alone makes the plane only climb better, because the auto trim held the slow edge of its flight. On a plane that wears feathers it now holds the lower attack at which the same throttle takes it along the same path as with paper. What the feathers save is speed.
- **A square of feathers stands 1.25 times the speed** that overspeed gives paper (`WIND` in `proc/loot.js`), since a plane all in feathers flies a quarter faster.
- **The spider dresses the body too** (`tips` in `proc/spider.js`), after the wing and the tail, from the nose back.
- A plane of paper flies as before, to the last digit.

**The numbers**, on the same throttle at the center, from paper to all feathers: 3.37 to 4.16 m/s with one engine, 4.03 to 5.11 with two, 3.76 to 4.78 with three. Level flight takes 34 to 40% less thrust, so a band lasts longer. At full throttle each climbs as steeply as with paper, 11 to 15% faster. With half of the squares in feathers the gain is about half.

**Checks here.** 621 of 621 unit tests, three of them new. The step's air on the CPU and the trim's lattice agree on feathers to 2 parts in 10 million of the weight. The GPU's air chain agrees with the CPU's to 0.02 uN a joint with feathers on two squares in five and on all (the accept test's row `air`). The plane as a rigid body with one, two and three engines, in paper, half and all feathers: level, full throttle, engines off, turns, kicks of 30 degrees and pushes on the tail, each steady, and it stalls less. The live plane on the CPU step: 3.36 and 4.16 m/s at the same lever, a take-off 2 s after the throttle with both. Not flown on a phone.

### Build 342: the combat test keeps to its own plane (2026-12-30)

**Why.** Tony, 2026-12-30, 02:39 UTC: "The combat test has broken."

**What was wrong.** Two options of the player reached into the test. With the part limits off the spider never came to an end on the test's start plane, so the test stopped after 20 s with "the cruise did not start". It was so since build 289, where the test began to wait for her. And with a world scale that he had just changed, each plane started on the road and not in the air.

**What changed.**
- **The part limits** (`proc/opts.js`'s `free`): off, they free the parts in the player's own flight alone.
- **The world's scale** (`test/combat.js`): the test flies in the world at the game's own scale, and the player's scale is back at its end.

**Checks here.** All 28 rounds of the combat test, for the first time, on build 339 with the options at their starts (in three parts), and in one go with the mended test on build 340, with the part limits off and another world scale: all right, with no GPU error. After the join with build 341 seven of the rounds ran again, all right. 622 of 622 unit tests, one of them new. Not seen on a phone.

### Build 343: a start all in feathers, and the climb of a feathered plane (2026-12-30)

**Why.** Claude asked whether a page of the game should start with a plane all in feathers, so that their flight can be felt at once. Tony, 2026-12-30, 03:39 UTC: "Add it". The first flights of that page showed a fault of build 341: a start plane all in feathers left the road 1.3 s later than in paper at full throttle, hardly climbed after that, and in the air its props could not hold it level.

**What changed.**
- **The page's address with `?feathers`** (`boot`, `plant` and `fresh` in `proc/main.js`; `dress` in `proc/loot.js`): each flight starts with every square in a merlin's feathers. She has feathers on board for all squares to come, so the plane grows in feathers. That page reads and writes no save, so the player's own flight stays as it is. The accept test goes back to paper.
- **One throttle, one trim** (`gives` in `job` of `proc/trim.js`; spec 9.4): a prop's pull falls as the plane gets faster. Build 341 gave the trim the pull of the moment. On the road at 4.7 m/s that is small, whatever the throttle, so the trim took it for level flight and held the plane at the fast, low attack. Now the trim gets the speed at which the pull was read, and takes the pull that the same throttle gives at the speed that it looks at.
- **No faster than its props** (`ends` in `proc/motor.js`, `Tr.V0`): the line on which the pull falls ends at 5.7 m/s for the first engine. Build 341 ended it at 1.7 times the speed of the paper plane as it stood. That fits a whole plane. The start plane is faster than what its props are matched to, so it was sent to 4.95 m/s, where its props pull less than its drag.
- A plane of paper flies as before, to the last digit.

**The numbers**, the page's start plane at full throttle from the road: off the ground after 2.3 s of game time with both. In the air, from level flight to full throttle: a climb at 8.8 degrees that holds. Paper climbs at 10.6 degrees at first, but its band runs down sooner, and after 3.3 s it has gained 2.0 m against 2.3 m. Level: 4.56 m/s, where paper flies at 3.8 to 4.0 with the same parts. The planes with one, two and three engines as rigid bodies climb within 1 degree of paper's path at full throttle, 11 to 16% faster, and their level speeds are build 341's.

**Checks here.** 624 of 624 unit tests, two of them new. The page on the software GPU: starts on the road at 0.6, 0.7 and full throttle, a flight at the throttle's center and then at full throttle, a second start after Home, no errors. At 0.6 of the throttle a plane all in feathers rolls about twice as long as in paper, since it has to reach 4.5 m/s. Not flown on a phone.

### Build 344: the same picture for less (2026-12-29)

**Why.** Tony, 2026-12-29, 19:57 local, to the log of build 337: "I want to approve cuts, some stiff is first pass and needs optimization stuff more than cut." With five engines his phone drew 33 pictures a second, and a picture took 9.76 ms.

**How it was found.** The open driver for his GPU compiles the game's programs in the lab and counts their instructions, and the page counts the corners and the pixels of each draw at his phone's size. Together they give the work of a picture, draw by draw: some 1570 million instructions at the farm, of which the plane's strokes alone took 443.

**What changed.** Nothing in the look.
- **Work that was the same for a whole stroke, a sheet, a rock or a fence** is done once a picture in a kernel. Up to build 343 each corner, and often each pixel, did it anew.
- **Empty pixels end first.** The strokes, the lines, the props, the sky and the trunks all had wide empty borders, and each empty pixel paid for the bristles too.
- **The programs are split by kind**, so a plain outline no longer carries the code of webs and ants.
- **No whole-number division** is left in the drawing of the land: a phone's GPU has none, and one place took 400 instructions.

**What it gives by the count.** A picture takes a third of the work: 490 million instructions in place of 1570 at the farm, and 430 in place of 1330 beside the stream. The phone's true times come with the next log: the accept test's line of parts now runs a fixed job beside each picture, so the GPU's changing clock no longer hides a part.

**A fault on the way.** The kernel of the farm's lines threw away what lay outside the picture, and it counted from the wrong corner, so the fence was gone. No error said so. The comparison pictures showed it before the build went out.

**Checks here.** The unit tests pass (626 before the merge with build 343, and those of the parts that met it after). The page draws at 80 places along the valley with no error. The short accept test passes. The comparison pictures of this build and of builds 338 and 342 are alike at the farm, beside the stream, among trees, at night with a flame, and with feathers on the plane.

### Build 345: feathers on every new square, and feathers that puff out (2026-12-30)

**Why.** Tony, 2026-12-30, 04:22 UTC, on the plane all in feathers (build 343): "You did something wierd, they only show on the inside of broken fuselages or something." The drawing was right. New squares were of paper in three cases: when a next body slides out, when parts are free (the part limits off, a super build, the way back after Home), and with the part limits off she never dressed the plane either. So a plane that grew covered its feathers with white squares, and what was left of them showed from the inside. A plane that grew from one engine to three had 114 of 418 squares in feathers. 04:24 UTC: "It seems to fly normal. In a situation the paper(feathers) would fly off, the three feather puff out and dissipate. One in 6 loose feathers floats away. For performance."

**What changed.**
- **One rule for every new square** (`gives`, `stock` in `proc/spider.js`; `gild` in `proc/slide.js`; spec 12.18): it takes feathers from the stock first, and paper only when there are none. That holds for what she builds by hand, for a body that slides out and for free parts. Feathers are always counted: free parts are of paper, and a feather is one that the player won. With the part limits off she dresses the plane too.
- **The picture of the slide** (`fill` in `render/slide.js`, `slideG` and `slideP` in `render/slide.wgsl`): the squares of the body that comes out show the feathers that they will have, and a square that rides along keeps its own in the picture.
- **Feathers that come off** (`puffAt`, `puffOn`, `pclear`, `plie` in `particle/frame.wgsl`, with their reference in `test/cpu_step.js`): a square of feathers whose last edge lets go leaves the step at once. It flies no loose sheet, so it costs no loose square's work. Rows 4 and 5 of its flap keep where the middle of its three feathers is in the world, its velocity, its age, the bird and how the square lay. The middle falls as a flat sheet with the step's own plate and air. She can build the square anew while the old feathers still fly.
- **Their picture** (`foldC`, `vsPf`, `fsPf` in `render/brush.wgsl`): the three feathers leave their places on the square, turn over and dissolve from their thin parts on, in 0.65 to 0.95 s of game time. One in six lives for 4.5 s, rocks down slowly and goes with the wind. Ten corners a feather, one draw for all of them. The small viewport goes without them.
- The page with `?feathers` has feathers on board for 99 planes, so crashes do not use them up.
- A plane of paper flies, breaks and draws as before.

**Checks here.** 631 of 631 unit tests, three of them new. On the software GPU: a plane that grows from one engine to three has 418 of 418 squares in feathers, and three in the middle of the way. A wing cut in flight, with feathers and with paper: the feather squares puff, the paper ones fly on as sheets. No errors. Not flown on a phone.

### Build 346: the large birds change slowly, and a false alarm is gone (2026-12-30)

**Why.** Tony, 2026-12-30, 04:16 UTC, with the combat test's report of build 342 (28 of 28 right): "I had a gpu problem between the tests 13, 15, 25, 27. The large birds need to shift art styles more gradually. Can we fade em to black then shitty morph the shapes in? Mind the perf."

**The GPU problem.** The rounds before which it came make a new plane. The health check (`sane`) measures how far a plane stands from its start, and the start that it knew was the one of the flight before, 60 m away. So it said "The GPU gives wrong numbers" for a moment. It was seen here too, on build 344, and it is gone: `fresh()` forgets the old start.

**The birds.** Up to build 344 each part of a bird jumped from cut paper to strokes in one picture, all of them within 0.25 s. Now a part's paper fades to the ink's black, and then its black shape falls together onto its strokes.
- The times (0.35 s times the root of the span above 1 m) and the point where the paper goes (0.45) are Claude's numbers.
- A first try had 0.55 s. The largest eagle was then gone before its paper was black.
- Each corner of the black shape goes to the nearest point of its part's strokes. Which one is found once for each part, and not in each picture.

**Cost.** On the computer here the shapes take 0.2 ms for each picture while a bird changes, 1.2 ms at the most, and nothing before and after. A bird never has more corners on the GPU than its whole paper has: 5463 for the golden eagle, 5919 for the pelican.

**Checks here.** Eight rounds of the combat test on the software GPU before the join with build 345, and three after it, with no false alarm and no GPU error; visits of the golden eagle and the pelican in pictures; 634 of 634 unit tests, three of them new. Not seen on a phone.

### Build 347: whole squares show their feathers on the phone (2026-12-30)

**Why.** Tony, 2026-12-30, 04:52 UTC, on build 345: "No its still only on broken paper or something." 04:53: "Like I start in a paper plane. If I cut the wing off tge damaged part looks like feathers till its fixed." So on his phone the plane wears feathers in the step, a loose or hanging square shows them, and a whole one is white. Build 344 changed how a whole square draws: the kernel `paperB` read what it is made of, packed it into a number with other bits, and the square's corners unpacked it. A loose sheet's corners (`vsCu`) read it themselves, as every square's did up to build 343. The software GPU draws both right, so the fault shows on his phone alone. Which part of the new way his driver gets wrong is not known.

**What changed.**
- **A whole square's corners read what it is made of themselves** (`vsPw` in `render/brush.wgsl`), with the same two functions as a loose sheet's (`feathers`, `plumeAt`), and hand it to the pixels in the same form. `paperB` keeps the three bits of how the square turns and is shaded. The white squares stay as cheap as build 344 made them.
- **No array's length in a shader's sums** (`feathers` in `render/draw.wgsl`, `cam.gnd.w`; `SQUARES` in the brush's constants): the page says where the squares' counts start, and how many squares there are.
- **Copy numbers** has a line with how many squares are in feathers as the step has them, and whether the page is the one with `?feathers` (`plumes` in `render/hook.js`).

**Checks here.** 634 of 634 unit tests. Pictures on the software GPU before and after a cut wing: a plane all in feathers shows them on whole, hanging and loose squares, in the small viewport too, and a plane of paper stays white everywhere. No errors. **Not proved**: that this is the end of it on his phone. His word decides.

### Build 348: a crash keeps the speed that you set (2026-12-30)

**Why.** Tony, 2026-12-25, 21:55: "Fix whatever is late first.", and 2026-12-29, 19:57 local: "I want to approve cuts, some stiff is first pass and needs optimization stuff more than cut." Build 344 made the picture cheap. Two things are late after that: a crash, and the page's own thread.

**The crash.** The slow motion makes the steps shorter: at 13% of real time each is an eighth of a step, so the GPU gets as many of them as in normal play. In a crash each takes the whole solve, and his phone made a quarter of them. So a crash ran at a quarter of the slow motion that he set, 3% of real time in place of 13%, and its 20 s took more than a minute. Now the steps are only as short as the GPU keeps up with, and 30 a second at the least. The picture goes smoothly from one to the next, and an impact still takes the short steps that it needs. In the model of his phone the crash runs at 13% again, all but the first moment of the hit.

**The page's own thread** took 6.0 to 7.4 ms a picture on his phone in the log of build 337, and 13 to 15 for one picture in twenty. The largest single part was the auto trim, which works out the flaps' standing angles for the plane as it is. Its air made some 1600 small arrays a call, and the browser stops the page to clear such things. Each new solve also factored a matrix again that had not changed.

**What changed there.**
- **The trim's air** does the same sums in half of the time, with no small arrays. The answers are the same to the 14th digit.
- **The factored matrix stays** until the plane's panels change.
- **A wreck that lies still at a tree** goes with the light solve, as one on the ground does. Up to build 344 it took the whole solve in every step for as long as it lay there.

**A wrong reading, put right.** After build 344 Claude told Tony that a wreck near a tree runs at 20% of real time. That number holds the crash's own slow motion, which he chose. The accept test now tells the whole plane's crash second by second: how many steps the clock asked for, how many came, and what they waited for.

**Checks here.** The unit tests pass (636). Four crashes into trunks and limbs break the same parts with the old rule and the new one. A crash of the two-engine plane at 9 m/s breaks alike with short and with longer steps in the slow motion: 269 glued ends, 16 sticks and 116 paper edges with an eighth of a step, 267, 16 and 118 with a half. The page draws at 24 places along the valley with no error, and the short accept test passes with the new line. Builds 345, 346 and 347 of the other conversations are in it.

### Build 349: rings of birds, and the swarm (2026-12-30)

**Why.** Three words of Tony's on 2026-12-30. 02:36 UTC, to "Should I make every wave from number 5 on bring one of the new birds?": "Yes, every wave". 03:15: "The waves are meant to be a points pool randomly spent with lower chance for bigger stuff at low tiers, and high stuff at high tiers. Integrate the levels and overall attack power of each, sprinkle in the special ones, make sure everything has an offensive attack except the crow." 03:58, to the build that Claude made of that: "No to assure variety and wierd combinatorics the cheapest bird costs 10 and the next up us 25 and the golden eagle is 250 and lv 1 is 73 and lv 99 is 5000 points. There should be a chance of a bunch of stuff, and we need to have multiple rings. Close in and far out. So that many birds participate in large battles without bogging the game. BTW, the starlings are meant to swarm, take paper and sticks. And to combat the numbers we handle them as splats and their physicality attacks over and over while the bulk of swarm remains graphics and some health numbers and targets to hit.", and "Wave 73 and 99*". 05:00, to a first build whose wave 99 had all its 47 birds in the air: "That's maybe too many. It's just starlings there's sposed to be a whole mass at a time.", and 05:02, to "Should a wave have 12 birds at a time, or 12 in all?": "12 at a time". 05:55 and 05:56, with his yes to the push: "Stalings were almost perfect in build 94. Assure they aren't in the 12 cap, as they should be swarm units." and "Push it live / Yes but see build 94 starlings. They're not meant to be starter, but they show up as a taste."

**How the reading drifted.** Claude read "a points pool" as the pool that the game had, and kept its size: 1 point in wave 1, 27 in wave 20, 8 birds at the most. So the first waves were one merlin or one magpie, and the late ones had fewer birds the stronger they were. Tony meant a pool that buys a crowd. The eight birds were no wish of his but a limit of Claude's for the phone, and the far rings lift it. Then Claude drew every kind as a crowd, and Tony meant that for the starlings alone. The three builds before (fixed turns, the small pool, and the crowd) never went live.

**What changed.**
- **Prices and points** (`price`, `cost`, `pool`, `roll` in `proc/waves.js`; spec 12.14): Tony's three prices, with all other birds and levels on one rising curve through them by attack power (`power` in `proc/birds.js`). 73 points in wave 1, 5000 in wave 99.
- **The rings** (`seat`, `ringOf`, `afar`, `inward` in `proc/birds.js`; spec 12.14): up to eight birds fight near the plane, and the others of the 12 in the air fly round far out and take turns with them. The rest of a large wave flies in as others leave (`joins`). The swarms do not count in the 12.
- **The swarm** (`proc/swarm.js`, `raid`, `peck`, `swat` in `proc/birds.js`; spec 12.12): 24 to 123 starlings are one bird with one health and 3 to 6 targets. As in build 94 a flock of level 1 has 24, and none comes before wave 5. One beak of the physics takes a paper or a stick after the other.
- **The splats** (`sheet`, `splats` in `render/render.js`, `vsMany`, `fsMany` in `render/draw.wgsl`; spec 12.15): far birds and starlings are flat cutouts from stored pictures.
- **The jay bites** after each scream (12.23), and **the magpie bites twice** while its claws are empty (12.20). These two were the only birds that did no harm.
- **An old fault, live since build 317**: a raven that asked for its turn while a pelican had waited longer stopped the birds' code with an error (`turn(b)` without the world). One of 60 test waves of build 342 stopped so, and none of this build.
- `tools/bird_cost.js` works again (it had missed the drawing's table since build 331).

**Checks here.** 641 of 641 unit tests. The page on the software GPU: waves 1, 20 and 99 and swarms of level 1 and 10, no errors. Rounds of the combat test on the software GPU, all right: starlings of level 3, wave 6, wave 99, the golden eagle and the pelican of level 10, and before the join with build 345 the raven of level 10, the magpie and the jay of level 1. On the real step a swarm's beaks took each part that they pulled at: 12 of 12 at level 1. **A fault on the way**: the ring of beaks followed the wing no harder than a swerve allows, and it took its own way from part to part for a swerve of the plane, so a large swarm stood still after 8 parts. Not seen on a phone.

**The times here**, ms a frame for the birds on the page's thread: 2.0 in wave 99, 2.1 in wave 20, 1.0 in wave 30 of build 342.

### Build 350: the next body in feathers (2026-12-30)

**Why.** Tony, 2026-12-30, 06:06 UTC: "Slide out parts are always paper when they arrive. The ready to slide parts are similarly always paper. Do we have an upgrade step. Where the feathers are applied to the plane in patterns when available? / The look finally applied. Looks good. Continue." On the page with `?feathers` the plate and the new body were in feathers here, in each run. In the normal game they were not, for three reasons. She had put every feather on the plane by the time that the next body was planned, so nothing was left for it. A plate that waits kept what it was planned with: with 330 feathers on board, enough for all of it, it stayed white. And a plate showed feathers only when they were enough for half of the new squares.

**What changed.**
- **The body that waits takes new feathers first** (`feed`, `spare` in `proc/slide.js`; `dress` in `proc/spider.js`). While a plate stands beside the plane, the feathers that come on board belong to it, up to its last square, and she dresses the plane with the rest. A plate that falls gives them back. A torn square of the plane is still mended with them. The feathers are taken from the stock at the slide, as before. That the plate goes first is Claude's pick, and Tony was told.
- **Its body first, then the wing's bay** (`gild`): the squares that stand beside the plane take them from the nose back, and then the bay of the wing that comes out with them. In one bay the order is hers (`gildOrder` in `proc/spider.js`, which `tips` uses too).
- **Each square of the plate shows what it is made of** (`real` in the slide's view, `fill` in `render/slide.js`): the plate borrows the numbers of parts that the plane does not have, and now each one knows which new part it stands for. Up to build 349 the whole plate had one material.
- The plate's image and its trim are made again once no feather came for a second, or at once when the plane slides open.

**Checks here.** 642 of 642 unit tests, one of them new: 60 feathers go into 20 of the 100 new squares and none on the plane, 330 fill all of them and dress 10 squares of the plane, and the slide brings them along. Pictures of the normal game on the software GPU before and after, with a paper plane that wins feathers while the plate waits. No errors.

### Build 351: the starlings bite one by one (2026-12-30)

**Why.** Tony, 2026-12-30, 05:55 UTC: "Stalings were almost perfect in build 94." Build 349 took build 94's flock of 24 and its first wave, but not its bites. There the whole swarm ran as a ring over the end of one wing. He was asked at 06:10 "Should I make the starlings bite one by one, as in build 94?", and he answered at 06:16: "Bite one by one".

**What changed.**
- **The darts** (`dart`, `back`, `step` in `proc/swarm.js`; `raid`, `peck` in `proc/birds.js`; spec 12.12): the cloud stays ahead of the plane, and one starling after another darts to a wing in 0.12 s, takes one part and darts back in 0.2 s (build 94's times). Left and right take turns. The ring of build 349 is gone from the code.
- **The number of bites** (`pecks`): 8 in an attack at level 1 and 2 more with each level, up from 4 and 2. So the 24 starlings of level 1 take 24 bites in a visit of three attacks, one each, as in build 94. The price follows the attack power by itself: 49 points at level 1 (32 before) and 103 at level 10 (93 before).
- **The pace** (`each`): one bite each 0.16 s. Build 94 had 0.08 s, which the step's second hold does not reach on a phone.
- **Who misses**: the swarm knows where the plane's middle is, and follows it no harder than a swerve allows. A starling that arrives while the plane is out of reach snaps at the air and turns back.
- **Pip's targets** (the knots) leave out a starling that is out for a bite, so they do not jump.

**Checks here.** 642 of 642 unit tests. On the test's plane 24 of 24 bites at level 1 took a part, by 24 starlings, and 78 of 78 at level 10. A plane that kept its turn lost nothing, and one that swerved as they bit lost 27 parts and not 48 (level 5). On the page with the software GPU: a swarm of level 1 and one of level 10, no errors, and the first bites came 0.14 to 0.18 s apart. **A test mended**: in the test of large waves the plane was mended only when no bird attacked at a full 5 s, so a pelican found no wheels for 40 s and left. Now it is mended at the first quiet moment after 5 s. Not seen on a phone.

### Build 352: paper rolls out, and feathers go on in pairs (2026-12-30)

**Why.** Tony, 2026-12-30, 06:36 UTC, on build 350, whose next body took new feathers while it waited beside the plane: "No no, that's an easy to drop piece and feathers don't refund. That was not yhe intent. Paper rolls out. Always." And to the question whether the feathers of several birds should make patterns: "Yes severa birds." 06:37: "The pattern should just match once placed unless all other spots are full. To try and be symmetrical but not always achieved."

**What changed.**
- **A new body rolls out in paper, always** (`wear` in `proc/slide.js`, `fill` in `render/slide.js`): the plate that waits, the parts on their way and the parts that arrive, also with a full stock of feathers and on the page with `?feathers`. What rides out keeps its feathers. Once the body stands in the plane, the spider dresses it. This takes back build 350, and the part of build 345 that gave a sliding body feathers. A square that she builds or mends by hand still takes feathers first.
- **Each feather gets its match** (`dress` in `proc/spider.js`): first a place whose twin on the other side wears a kind that is on board. Then an open place, from the tips in, first of a kind that is enough for both sides, then of any. Another kind goes beside a square with no match only when no other place is left. Up to build 350 a pair waited for its own kind for good, and a feather square that was alone in its kind did not go on at all.
- **A mend** takes the kind of the square on the other side. While that kind is out it is of paper (`feather`).
- **The other side** (`twins`): the square in the same place on the other side of the plane's own middle. Up to build 350 it was the twin of the spider's building order, which with two engines 122 of the 372 squares have, and with four 318 of 558. So a plane with an even count of engines did not get matching wings. And the tips came first by their way from the design's middle, not from the plane's own, so with two engines one tip was dressed long before the other.

**Checks here.** 642 of 642 unit tests, two of them new: a plane all in feathers slides out 100 squares of paper and is dressed afterwards; feathers of several birds go on in pairs at each size. By beaten birds of levels 1 to 4, a start plane is all in feathers after 11 to 15 birds and one with two engines after 31 to 33, with every pair alike but one at the most. Pictures of both on the software GPU, no errors.

**Open**: "feathers don't refund." When the spider takes a feather square off the plane, as on the way to fewer engines, its feathers go back on board, as since build 262. Tony was asked whether they should be lost there too.

### Build 353: smaller eagles, and a slower change of the large birds (2026-12-30)

**Why.** Tony, 2026-12-30, 06:15 UTC, to the question how the change of build 346 looks on his phone: "Make it slower". And 06:27: "Let's reduce the siz3 of the very large bird. The big eagle claw is bigger than the plane.", then "Birds".

**The size.** He was right: the open claw of a golden eagle of level 10 was 51 cm wide and 93 cm long, and the start plane is 38 by 84. Both eagles are 61% as wide as before now, with smaller feet on top of that: the golden eagle 3.4 to 8 m with a claw of 17 by 30 cm at level 10, the bald eagle 2 to 4.7 m. The 8 m are Claude's number: 7.4 m was too small for him on 2026-12-26, and 18.5 m too big.

**What follows from it.** The weight goes with the cube of the size, so a level 10 has 227 kg, and its health with the square. A hit breaks less, so the golden eagle comes four times and not twice. Its whole visit costs about what it did, and its 250 points stay.

**What it breaks**, with one hit on the start plane, on the software GPU, old and new side by side:

| Golden eagle | Before | Now |
|---|---|---|
| Level 10, at the tail | 116 sticks and 40 papers, the plane falls | 86 and 31, in another flight 62 and 21, the plane falls |
| Level 10, its claw on the wing | 27 and 10, the plane falls | 14 and 8, in another flight 63 and 13, the plane falls |
| Level 1, at the tail | 31 and 8, the plane flies on | 18 and 4, the plane flies on |
| Level 1, its claw on the wing | 121 and 21, the plane falls | 10 and 2, the plane flies on |

**What else follows.** Sister's Chopper takes a foot off the golden eagle with one cut now, as off a bald eagle. It took two.

**The change of the art.** `N.soak` is 0.7 for 0.35: 0.6 s for a pelican of level 1, 1.9 s for the largest eagle.

**Checks here.** Visits of the golden eagle in pictures, old and new. Eight fights with the eagles before the join with build 352, and two after it, with no GPU error. 642 of 642 unit tests. Not seen on a phone.

### Build 354: slow wings for large birds (2026-12-30)

**Why.** Tony, 2026-12-30, 07:07 UTC, on the smaller eagles of build 353: "They flap they wings Luke hummingbirds. A lot of em do that shouldn't."

**What was wrong.** Each state of a bird set its wingbeat by hand, for birds of any size: 5 a second in free flight, 7 to 9 at an attack or on the way off.

**What changed.** A bird beats no faster than a real one of its weight and its wings (Pennycuick 1996: from the mass, the span, the wings' area and the air). The larger it is, the more it glides between its beats.

Wingbeats a second over the first 30 s of a visit, and the most:

| Bird | Before | Now |
|---|---|---|
| Golden eagle, level 10 | 2.8, at most 8 | 0.6, at most 1.5 |
| Bald eagle, level 5 | 1.6, at most 8 | 0.7, at most 2.4 |
| Pelican, level 5 | 5.0, at most 5 | 1.9, at most 2.9 |
| Raven, level 10 | 3.8, at most 5 | 1.8, at most 2.4 |
| Falcon, level 5 | 5.7, at most 9 | 2.8, at most 3.4 |
| Merlin, level 1 | 6.3, at most 9 | 5.4, at most 5.7 |

**Checks here.** Three rounds of the combat test (the pelican, whose pull goes with its beat, and the golden eagle), with no GPU error. 643 of 643 unit tests, one of them new. Not seen on a phone.

### Build 355: feathers from the worst to the best, and the player's primary color (2026-12-30)

**Why.** Tony, 2026-12-30, 07:11 UTC: "Make each birds feathers have slightly different properties from worst to best and let the player select a primary color to be used with priority if available."

**The order.** Up to build 354 each kind had its own grip and weight with no order: a raven's feather held well and weighed more than paper, a starling's was the lightest and held least. All flew alike. Now `RANK` in `proc/loot.js` is one list from the worst to the best: magpie, woodpecker, owl, merlin, jay, peacock, raven, starling, goose, pelican, bald eagle, falcon, golden eagle. It is the order of what each bird costs in the waves (Tony's own prices), so a harder bird has better feathers. A test holds the two together.

**The properties** follow from the place in that list, in even steps: grip 1.10 to 2.59 times paper's, weight 0.96 to 0.50 of paper's, and 76% to 100% of the drag of the wood under a feather taken away. The last one is new (`slickOf`; `exposed` in `proc/air.js` and in the step), and up to build 354 each kind took all of it. So the golden eagle's feathers are what every feather was in the air before. The arch of the wing stays the same for all: more of it lifts more, but it flies slower on the same thrust, so it does not make a feather better.

| All in feathers of | One engine, at the throttle's center | Two engines | Three engines |
|---|---|---|---|
| paper | 3.37 m/s on 121 mN | 4.03 on 322 | 3.76 on 340 |
| the magpie | 3.88 on 93 | 4.75 on 239 | 4.44 on 247 |
| the merlin | 3.91 on 89 | 4.79 on 227 | 4.49 on 235 |
| the raven | 3.95 on 85 | 4.84 on 215 | 4.54 on 222 |
| the golden eagle | 4.03 on 76 | 4.94 on 190 | 4.65 on 195 |

**The primary color.** The options have a tab Feathers: a feather of each bird, from the worst to the best, with how many are on board. A tap picks one. The spider takes it first for each open place. On a plane with no paper left it takes the place of another kind, in pairs, the worst kind first and from the tips in. What gives way is lost ("feathers don't refund"). With no color picked the best on board go on first (up to build 354 the kind with the most of it), and no feather gives way to another. The choice stays in the browser's options, not in the flight.

**The page with `?feathers`** has feathers of every bird on board now, so each color can be tried there.

**Checks here.** 645 of 645 unit tests, two of them new. The page on the software GPU: with the jay picked, a merlin's plane had 86 of 135 squares in the jay's blue after 16 s, from the tips in and even on both sides, and no GPU error. The GPU's air is within 0.023 uN of the CPU's on every joint with seven kinds mixed. Not seen on a phone.

**Open**: whether better feathers shall take the place of worse ones by themselves on a full plane, with no color picked. And, from build 352, whether the feathers of a part that the spider takes off are lost.

### Build 356: a smaller claw (2026-12-30)

**Why.** Tony, 2026-12-30, 07:32 UTC, on build 354: "Looks great.  Grab foot is a little giant yet." His report of the combat test on the Adreno 6xx: 29 of 29 rounds right, no error.

**What was wrong.** The foot of the golden eagle was 17 cm wide, but its border was 28 cm wide on each side. The border was a share of the bird's whole span on the screen, and right over the plane that is over four times the screen's width.

**What changed.** The ink edge, the rim and the shadow grow with a bird until it is as wide as the screen, and no more. The foot with its border is a third narrower on the screen. Nothing in the step changed.

**Checks here.** Pictures of the claw at the same moments before and after, three rounds of the combat test (the golden eagle, the bald eagle and the pelican), with no GPU error. 645 of 645 unit tests. Not seen on a phone.

### Build 357: the combat test with 2 and with 5 props (2026-12-30)

**Why.** Tony, 2026-12-30, 06:49 UTC: "Combat tests should run at 2 props and cab and at 5 props and cab." 06:50: "Also you left a stale starling test in." "It's like 4 or 5".

**What changed.**
- **Two planes** (`PLANES` in `test/combat.js`): the player's plane with two engines and the cabin, then with five (forms 2 and 8 of `proc/grow.js`). All 28 rounds fly with the first, then all 28 with the second. From build 267 to 356 it was the start plane with one engine, and the two attacks of the golden eagle also came at five engines. Those two rounds went out, because the second plane meets every bird.
- **`plant(name, form)`** (`proc/main.js`): the flights of a plane start whole in that form, with its own trim, its engines, and the bands of its endless flight. With the design's 4 bands for each engine the plane with two engines sank after 7 s. The spider takes the form for the player's own, so she has nothing to build on it.
- **The starlings**: the round of level 3 was from build 248's flock of 24. In its place come the smallest swarm (level 1) and the largest one (level 10). A round with a swarm ends only when its visit is over, because no chest comes before that.
- **The report** has a line over each plane's rounds: how many were right, and how fast they ran. The run from the log is flown with the first plane alone.
- **The dodge** begins 0.2 s before the mark turns red (`N.soon`), and not at the red. With two engines and the cabin a full stroke of the tail and the fins at the red still cost 3 sticks and a paper.
- **A small pelican takes both wheels of a plane with two fuselages** (`N.bill` in `proc/birds.js`). The new rounds showed that she held one, that her weight on that side turned the plane, and that she lost her hold after some 2.5 s with no hand on the plane. Her bill reaches a sixth of her span now, as a pelican's does: 31 cm at level 1, and the two wheels stand 29 cm apart. It was 0.12 of the span.

**Checks here.** All 56 rounds on the software GPU, in parts: each came out right, no GPU error, and the nine runs from the log the same. They ran while main went from build 351 to 356, so some of them flew on the join with 353 or 355, and the pelican's rounds with both planes on this build. With no picture drawn a step of wave 99 took 77 ms with either plane. In a quiet round it took 11 to 18. So the time of a large wave is the physics of the breaking plane (Tony's phone, build 354: 20.6 ms a step in wave 99, and about 5 in calm flight). 646 of 646 unit tests.

**Open.** How long both planes take on Tony's phone: 29 rounds took 666 s at build 354, so some 22 minutes for both.

### Build 358: golden eagle feathers fly half as fast again, and better feathers replace worse ones (2026-12-30)

**Why.** Tony, 2026-12-30, 07:34 UTC, on build 355 and its question whether better feathers replace worse ones on a full plane: "Replace them.  Looking good. I was thinking to go up to golden eagle, not down. It feel feel fast. Like 50% for golden eagle."

**What build 355 had wrong.** It gave the golden eagle's feathers what every feather was before, and the others less. He wanted the worst at the old level and the others above it.

**What held the plane back.** A prop pulls less the faster it flies, down to none at 5.7 m/s for the first engine. So a plane with half of the drag still flew only a fifth faster. The engine has the power for much more: thrust times speed is 0.41 W for the start size in paper, and as much carries it at 5 m/s in feathers.

**The gear.** The blades' pitch goes with the plane now (`M.g` in `proc/motor.js`): at the gear g a prop pulls at g times the speed with the same turns, and takes g times the torque for it. The auto trim finds g: how much faster than with paper the plane flies level on the same power. It is 1 for a plane of paper, which flies as before to the last digit. The trim's rule for a feathered plane is the same power now, where builds 341 to 357 took what a prop with fixed blades still pulls. It counts the paper plane's own weight, too.

**The feathers rub less on the air**, from almost nothing for the magpie to a fifth less than paper for the golden eagle (`rubOf`; the wing's panels and the body's covers, in the step and in the trim). Without that the golden eagle reached 38%.

| All in feathers of | One engine, at the throttle's center | Two engines | Three engines |
|---|---|---|---|
| paper | 3.37 m/s on 121 mN | 4.03 on 322 | 3.76 on 340 |
| the magpie | 4.15 on 97 (+23%) | 5.09 on 257 | 4.77 on 267 |
| the merlin | 4.32 on 93 (+28%) | 5.31 on 247 | 4.97 on 256 |
| the raven | 4.51 on 89 (+34%) | 5.55 on 237 | 5.21 on 245 |
| the golden eagle | 5.02 on 81 (+49%) | 6.20 on 213 (+54%) | 5.83 on 221 (+55%) |

The band's power for it is 0.95 to 1 times that of the paper plane, so a charge lasts as long, and the plane gets half as far again on it.

**In the lab** (`tools/fly_rigid.js`, 8 s each, one, two and three engines): at full throttle the golden eagle's plane climbs 9.4, 12.8 and 10.3 m, where the paper one climbs 7.1, 9.5 and 6.9 m. With the engines off it sinks as fast as the paper one and flies half as far again. In a turn with the tail's stick it keeps its height better. In a hard roll held for 4 s with three engines it dives 11.8 m, where build 355's dived 9.7 m and paper 4.6 m. From the road at full throttle (the page on the software GPU) it leaves the ground as soon as the paper plane does and is half a meter up after 3.6 s, 12 m down the road. The paper plane takes 3.8 s and 11 m.

**Overspeed.** A feather stands 1.27 times (the magpie) to 1.55 times (the golden eagle) the speed that paper stands with the same seams, where all had 1.25 (`GALE`). So the plane keeps the same distance to the speed that takes its squares off.

**Better feathers replace worse ones.** On a plane with no paper left the spider puts a better kind in the place of a worse one: first beside a twin that wears it already, then a pair at a time, the worst kind first and from the tips in. The player's color counts as the best of all, so nothing takes its place. What gives way is lost ("feathers don't refund").

**The page.** The Feathers tab says how much faster a plane all in a kind flies. The page with `?feathers` starts all in the golden eagle's feathers now (the merlin's before).

**Saves.** A snapshot is version 55: the keeper has one word more, the gear. A flight of version 54 comes over.

**Checks here.** 646 of 646 unit tests, one of them new. The air of feathers on the GPU is within 0.023 uN of the CPU on every joint, with seven kinds mixed. The page with `?feathers` on the software GPU: the plane flew level at 5.9 m/s on the lab's thrust, and slowed smoothly while the spider changed it to the magpie's. No GPU error. Not seen on a phone.

**Open**: from build 352, whether the feathers of a part that the spider takes off are lost.

### Build 359: golden eagle feathers fly three quarters faster than paper (2026-12-30)

**Why.** Build 358 had them half as fast again, and asked if that feels fast enough. Tony, 2026-12-30, 08:17 UTC: "Faster. And deploy it to main." How much faster is Claude's pick.

**What changed.** Two numbers. The best feather rubs 60% less on the air than paper, where build 358 had 20% (`RUB`), and the kinds below it follow in even steps. A golden eagle's square stands 1.82 times the speed that takes a paper one off, where it stood 1.55 times (`GALE`), so the faster plane keeps its distance to that speed. The gear, the trim and the engine power follow from build 358's rules. A plane of paper flies as before.

| All in feathers of | One engine, at the throttle's center | Two engines | Three engines |
|---|---|---|---|
| paper | 3.37 m/s on 121 mN | 4.03 on 322 | 3.76 on 340 |
| the magpie | 4.18 on 97 (+24%) | 5.12 on 255 | 4.80 on 265 |
| the merlin | 4.45 on 91 (+32%) | 5.47 on 240 | 5.12 on 248 |
| the raven | 4.78 on 85 (+42%) | 5.90 on 223 | 5.54 on 231 |
| the golden eagle | 5.79 on 70 (+72%) | 7.29 on 181 (+81%) | 6.85 on 188 (+82%) |

**In the lab** (`tools/fly_rigid.js`, 8 s each, one, two and three engines): at full throttle the golden eagle's plane climbs 10.4, 14.1 and 11.5 m. In a turn with the tail's stick it keeps its height. After a full pull of the tail for 1 s it zooms, slows to 2.5 m/s and ends up to 3.3, 5.0 and 5.8 m lower (build 358: 1.8, 2.9 and 3.2 m). In a hard roll held for 4 s it dives up to 4.9, 5.3 and 7.3 m (build 358: 4.4, 4.3 and 8.0 m, paper 3.4, 2.8 and 4.5 m).

**The lab's own step** was too long for these speeds. Above 5 m/s the air damps the pitch so fast that the lab's plane swung from step to step, which the game's step does not do, and it dived too deep (16 m). It takes two or more parts of a step now. So build 358's 11.8 m for three engines was 8.0 m.

**In the game on the software GPU**: the hard roll held for 3 s with three engines reaches 11.6 m/s and loses 9.2 m. No feather square came off. Up to 5 glued ends let go, and the spider had mended them all 3 s later. A paper plane in the same roll had up to 7 squares with a peeled edge. With two engines nothing broke. The start plane flies level at 6.8 m/s, and from the road at full throttle it leaves the ground after 12 m, as in build 358.

**Checks here.** 646 of 646 unit tests. No GPU error. Not seen on a phone.

### Build 360: large waves run faster (2026-12-30)

Tony's phone, build 354, 07:32 UTC: PASS, 29 of 29, but wave 99 ran at 32 fps, 20.6 ms a step (calm rounds: 5) and 67% of the game's speed. He was told at 07:54 that this comes next.

**The cause.** Not the birds' pictures and not their number. A step with the whole solve costs about four times one of free flight (`calm` in `proc/keeper.js`), and three things brought the whole solve in the air: the spider's webs on a chunk, a bird that holds on, and the gun's kick (20 to 50 steps a shot). After the first hit of wave 99 there was nearly always one of the three, so 1600 of its 2800 steps took it.

**The change** (spec 6.7).
- In the air these three take one round with the contacts' kernels. On the ground and on the float they keep the whole solve, since her webs broke sticks there with one round (build 288).
- Webs alone in the air go in pairs of steps, as free flight does. A hold or a kick goes alone.
- After a break the whole solve stays for 4 steps, for 12 since build 326.
- The crane, a cut, a part that leaves, a near stone or fist, and a surface that comes fast bring it as before.

**How it was measured.** A round of the Combat test, flown live with the old rule, then its log flown again with both rules on the software GPU: the same birds' blows at the same steps and places.
- Merlin level 1: the same ends, edges and mass, 4 cm apart. Starlings level 10: the same, 7 cm apart after 6 s. Falcon level 4: the same at each mark, 4 cm apart 3 s after the hit.
- Golden eagle level 10: 51 ends and 34 edges broke with both, the mass was the same, and the mends went on alike (19 and 21 ends open at the end). 4 cm apart after 4.5 s.
- Wave 99: with the new rule from 0.8 s before the eagle's blow on, 96 ends broke for 94, and 62 stayed open for 56. With the new rule from the start the plane was 5 cm off when the logged blow came, so it met another spot and 159 broke. The old rule from the same 5 cm on gave 166. So the place of the blow made that difference, not the solve. In a live flight a bird aims at the plane where it is.
- Golden eagle level 10 against five props: 404 ends broke with the old rule and 412 with the new one. The old rule flown again with one single step more under the whole solve gave 463, 406 and 423, so the difference is chance.
- A goose level 1 that sat for 13 s: nothing broke with both, and the plane was 6 mm lower after 50 m.
- The steps of wave 99: 1596 with the whole solve before, 135 now. A step took 34 ms before and 16 now, on the software GPU with other tests beside it.

**Checks here.** 647 of 647 unit tests, one of them new. Rounds of the Combat test on the software GPU, on the page of this build: merlin 1, eagle 10, goose 1 and wave 99 with two props, and starlings 10, falcon 4 and wave 99 with five: all seven right, no GPU error. (Flown before the join with build 359, whose feathers touch no step of the solve.) Not seen on a phone.

**Still slow**: a plane that rolls on the ground while the spider webs a chunk takes the whole solve in nearly every step (some 60 ms against 9 to 30 in the air, here). That is the second half of wave 99, once the plane is down.

### Build 361: a mark for each engine you can afford, and more bend on small planes (2026-12-30)

**Why.** Tony, 2026-12-30, 09:27 UTC: "Oh, the parts counter bar right needs to mark the threshold for as many engines as you can afford. Right now it's showing 1 and that is spotty." and "The status icons are in a dumb spot they go two rows if four top right below the minimap." 09:29: "Tail and tips lost too much bend on smaller planes, and the overall tilt of the big line looks funny."

**The marks on the right margin.** One mark stood for the next thing alone: now a repair, now the cabin, now an engine. So the scale jumped between them, and the mark went away where nothing was missing. And the third to the fifth engine take no paper from a whole plane, so the paper's line fell to nothing there. Now each engine that the parts on board make has its own mark with a gold ring, and the first one that they do not make yet has a plain one, where the one mark stood. `ladder` in `proc/spider.js` says what each further engine takes, with those before it and with the plane's repairs. Both lines share the marks: a pool at a mark holds just enough for it (`rule` and `level` in `render/dials.js`). The scale goes back to a mark only once a pool is 8% under it, so a repair does not make it jump. At the most engines a mark is an engine that could be lost and built anew.

**The status icons** stand in two rows of four under the small viewport, left of the matches. The code is the one of the cards' test page, where Tony asked for it at 08:03. The counter of the birds' chests stood there. It is 104 px lower now, under the icons and their words.

**The bend.** Build 321 bent the outer tenth of an edge, so the start plane's tail went by 1.3 cm at the full pull, where build 318 had 4.4. The part that bends is the outer tenth still, but never less than one square of paper: 4.3 cm on the tail and on the wing of the start plane. From three engines on the wing is as before.

**One tip did not bend at all** while the spider built the next body: the wing's halves meet up to a square beside its middle then, and the bend was measured from there. It goes by the two tips now. A gap between the two lines at that place is closed too.

**The tilt.** The line under a finger had the plane's place as the frame shows it, but its turn from the newest answer of the GPU, which is 3 to 6 steps old on a phone. A small plane rolls by several degrees in that time, so the line stood crooked to the wing. The turn goes on by the answer's age now, as the place does (`face` in `proc/touch.js`), for the touch too. In a roll of 200 degrees a second that speeds up it is 0.6 degrees off after 6 steps, where it was 12.9.

**Checks here.** 650 of 650 unit tests, 3 of them new. Pictures of the page on the software GPU at 412 x 836 px and on its side: the start plane with a wing and with the tail pulled, two engines with parts for two more, all icons at once. No GPU error. Not seen on a phone.

### Build 362: solid rocks, half the leaves, and shots and bites that slow the game less (2026-12-30)

**Why.** Tony, 2026-12-25, 21:55: "Fix whatever is late first." His phone's log of build 348 and the numbers of his flight with five engines (2026-12-29, 23:53): 35 pictures a second, and the game at 85% of real time far from trees and at 79% near them. In the middle of this build he wrote (2026-12-30, 01:37): "Fuck half the leaves. / Also while you're in there, the rock ripples need to wiggle some. And rocks will need collision.", and a minute later: "Like in the water."

**What his numbers said.** A third of his steps far from trees and 43% near them took all of the solve, some 400 ms of each second. The picture took 250 to 310 ms of it. A step with all of the solve costs 10 ms on his phone, and one of free flight 2.1 to 2.7. Every shot, every bite, every web and every break asked for the whole solve, for 12 steps and more each time. The birds' conversation found the same from wave 99 and mended the largest part of it in build 360, while this build was in work. The two rules are one now.

**The steps.**
- **In open air nothing of that needs the whole solve.** After a shot the plane came out within 0.5 mm of the full solve. A merlin's bites took the same parts in the same steps. Her webs brought a broken wing back in the same time, with no stick more broken. Cracked wings broke the same way under a hard pull-up. So a shot, a hold, her webs, a part that leaves and a break without a touch take the light solve there, and all but a bird's yank go in pairs of steps.
- **A plane with a break near a tree** counts the wood from 15 cm round each of its parts. Before, it was its whole reach.
- **In the model of his phone** that flight runs at 96 to 100% of real time with 52 to 60 pictures a second. The model gives 74% and 29 for build 348, a little under what he saw.

**The leaves.** Half of them go, the first cut that Tony approved. The rest get their colors from their corners, so an empty pixel ends at once: 148 instructions a pixel in place of 384. The trunks' and limbs' thin lines take 176 in place of 231. The colors are at most 2.7 of 255 off. In his log the leaves took 2.2 of a picture's 8.3 ms. By the count they take some 0.5 now.

**The ripples.** The rings round a rock in the stream wiggle with the waves of the river's own lines, each side by itself, small at the rock's front and wide behind it. They end at the banks. Up to build 361 they ran on over the grass.

**The rocks are solid**, from a radius of 10 cm on. Each goes into the step as one thick round log that lies half in the ground, beside the trees' wood. The picture and the step read one list of rocks, and the log fits the painted rock within 7% of its radius on the mean. A plane that lies on a rock stays there. The float and her crane count a rock as ground. The crew comes only when a part stands 1 cm inside a rock, and their words then say "rock". A flight saved before this build keeps a clearing round its plane until it goes home.

**A fault that the rocks brought to light.** In the lab the plane lay on a rock and lost all of its numbers: every joint had no place any more. The cause was old. Before each step with contacts the solve moves the whole plane as one rigid body (`rstop`), and again at the end of a hard hit (`rsolve`). It took the inverse of a matrix in f32, and there the contacts are some 1000 times as stiff as the plane's own weight. On flat ground most of the matrix is zero, so nothing is lost. On two or three contacts with a leaning face (a rock, a limb, a bank) the rounding took the rest under zero. The same solve by the matrix's factors keeps its digits: 96 made-up planes come out within 0.06% of the CPU, where the old one was up to three times off and gave none for the plane on the rock. So a hit at a tree starts from a better place too. And a plane with no place sent the page into a search for the ground under it that had no end, and it took all of the memory. Now that search says at once that there is no ground. If the game ever froze after a crash at a tree, this was the likely reason.

**New in the logs.** "Copy numbers" says how many steps took all of the solve and for what, near trees and farther off. The accept test has one more row, "a plane on a leaning face" (30 in all), and its growth row holds the shot's kick, a bird's tug and her webs with the light solve against the CPU step.

**Checks here.** All unit tests pass, 8 of them new. The GPU against the CPU step: the growth's row with its new lines within 0.5 um (her webs 2 um), the wheels on bumps within 0.3 um. The short accept test passes. On the page's own loop, on the software GPU: the start plane flew into a rock, broke a few glued ends, slid off, was mended and flew on, 1592 steps with no fault. A merlin and a five-engine flight among trees went with the 8 heavy steps of the start alone. Not seen on a phone.

### Build 363: the chests join the status icons, and the bend starts farther in (2026-12-30)

**Why.** Tony, 2026-12-30, 10:09 UTC, after build 361: "The chests join the status, long press to open all." and "The bend needs to start farther in on smaller planes. It's wee."

**The chests** are the first of the crew's status icons now, next to the matches: the drawn chest in the icons' own ring, with the count and the feather of the oldest one's bird. A tap opens the oldest one. A long press (0.45 s, as on the small viewport) opens all, and the ring fills while the finger holds on. A finger that slides away opens none. The button "Open all" and the counter's own place are gone. What was in a chest shows under the icons. The icon says once a visit: "Tap opens one, hold opens all" [Claude's words]. The finger's place is 8 px wider than the icon.

**The bend.** With one square of paper, as in build 361, only the last corner of the paper moved, so no curve showed. Now at least two squares (9.6 cm) of an edge bend, up to 60% of a half: from 34% of the start plane's half wing and 60% of its half tail. The tips go by 8.6 and 7.8 cm at the full pull, twice as far as before. With two engines it is 22% of the wing, and with five 11%.

**The line in a turn.** Where the stick goes far to a side, the wings' line came in with the turn, but the edge's own ink went out at once, so the outer wing had no edge for a moment. The line is there in full now as soon as the ink is out (`SOON` in `proc/grip.js`).

**The crew's bubbles** stood on the icons since build 361, because they went by the chests' old place. They stand under the icons and their words now, and the tail of a bubble runs down at the icons' left. Where a row of icons goes, an open bubble stays.

**Checks here.** 660 of 660 unit tests, 2 of them new. In the page: a tap opened 1 of 4 chests, and a long press the other 3. Pictures on the software GPU at 412 x 836 px and on its side. No GPU error. Not seen on a phone.

### Build 364: wheels come back with the engines off (2026-12-30)

**Why.** Tony, 2026-12-30, 07:52 UTC, on the bird that steals the wheels: "The wheels can't be built if the engine is on." Claude took that for a fault and built the reverse (never live). 09:12: "No. The player is meant to have to them off. In the air if they want em for landing." and "Player turn them off".

**What was wrong.** In the air the spider built stolen wheels in 2 s with the engines on. On the ground with the throttle up she built two of six wires under the plane's belly, the rest did not fit, and she stopped for good.

**What changed.** A lost leg waits while an engine is on, and while the plane slides on the ground without the float. With the engines off she builds it: in the air at once, on the ground when the float holds the plane.

**Checks here.** On the software GPU, both wheels taken off. In the air: no wire while the engine pulled, and both wheels stood some 2 s after the throttle went to the bottom or the switch went off, with one engine and with five. On the road at full throttle: no wire, then the plane stopped, the float took it, and both wheels stood. 661 of 661 unit tests, one of them new. Not seen on a phone.

### Build 365: the cards, the guns and the grapples (2026-12-30)

**Why.** Tony, 2026-12-30, 10:06 UTC, after he played them on the test pages: "Played em. They all seem great. Good job ship it all."

**What came in.** All that stood on the test pages of the cards, the guns, the fire and the grapples since 2026-12-26: the hand of cards along the bottom, the matchbox after each wave, merges, and a place on the plane for each thing.

- Guns: the slingshot in three sizes, the pencil gatling, the mousetrap and the firecracker rocket. All four fighters have their own.
- Things that stand on the plane: the soap bubble maker, the candle lantern, the Stirling engine, the paper owl, the scare tape, the gear hook, the pin spikes, the glue board and the hawk kite.
- Cards that do not stand: the trouser elastic, the party popper and the sparkler.
- Sixteen grapples in all five grades.
- What fire does to the plane, the weight of all that, and the wet paper.
- At night without a lantern that burns, the marks of coming hits are faint and the birds' health is hidden.

**What a player starts with.** One small slingshot in Pip's paws and an empty hand. The test pages' hands, free parts and buttons stayed there. A flight that build 364 saved goes on.

**What the join changed.** Build 362 lets a shot's kick take the light solve and go in pairs. The fire's air burst stands in the same words with a charge below 0, so it keeps the whole solve. A pair does not form over a change of the guns on the plane or of the water in the paper.

**Checks here.** 829 of 829 unit tests. On the software GPU at 412 x 836 px: a flight saved by build 361 went on, with a new deck. A new flight started with one engine. On a plane with two engines, a kite winder from the hand stood in 6 s, and a shot by the finger took a jay by its tail, with Sister not aboard yet. No GPU error. Tony's phone ran the cards on builds 358 to 360, and not this build.

### Build 366: more bend at the tips, a small tree, and the icons beside the night mode sign (2026-12-30)

**Why.** Tony, 2026-12-30, 10:47 UTC, after build 363: "A little more deflection at the tips. / Also, the tree on the altimeter should shrink down to 1/3rd size and in against the vertical. / The icons should be right of night mode and below the viewport, there is extra space."

**The tips** go by 1.15 lengths of the part that bends, for 0.9 (`TIP` in `proc/grip.js`): 11 cm on the start plane's wing at the full pull, for 8.6.

**The tree** at the foot of the altitude's line is a third as tall and as wide, and its crown nearly touches the line. Its strokes are a bit wider than a third, or they would hardly show. Its height says nothing about the woods now.

**The icons.** On a phone under 400 px wide the sun and moon sign stands under the viewport, and the icons stood under that sign, so the place right of it was empty. Claude had looked at the wider layout alone (412 px), where the sign stands at the top. Now the two rows of four begin right under the viewport on every phone, and on the narrow one they fill the room right of the sign: 34 px each on a screen of 360 px, and the full 38 px from 377 px on. The sign goes 3 px to the right on 360 px and a bit to the left on wider ones, so it leaves the climb's number free.

**Checks here.** 829 of 829 unit tests. Pictures on the software GPU at 360 x 720, 384 x 779 and 412 x 836 px. No GPU error. Not seen on a phone.

### Build 367: the second engine comes by itself the first time (2026-12-30)

**Why.** Tony, 2026-12-30, 10:49 UTC: "Leave the odds / The plane should auto promote 1-2 the first time you have enough parts." This came with the question if grapples should wait for the second engine, because a plane with one engine has no place for them. The matchbox stays as it is.

**What changed.** A flight with one engine goes to two by itself as soon as the sticks, the paper and the bands for it are on board. That is the moment at which the button up opens. It happens once in a flight. A player who goes back to one engine stays there, and so does a plane that lost its second engine for want of parts. All further engines wait for the button as before. A saved flight that never had two engines gets it too. With the part limits off the parts are always there, so it comes at once.

**Checks here.** 830 of 830 unit tests, one of them new. On the software GPU a flight saved by build 361 got the parts in the air, and two engines stood within 14 s. No GPU error. Not seen on a phone.

### Build 368: the birds talk again (2026-12-30)

**Why.** Rounds of the Combat test on builds 364 to 367, flown here to check large waves after builds 360 and 362, gave an error of the page: "Cannot read properties of undefined". It came each time a bird said something.

**What was wrong.** Build 363 let the tail of the crew's bubble run round the status icons, and its outline takes one more number for that. The birds' words draw their paper with the same outline, and their call did not have the number. So the outline had no place, and since build 363 a bird's bubble showed neither its paper nor its words.

**What changed.** The birds' call gives the number, with the value of before build 363, so the bubble looks as it did.

**The check of the large waves.** The cheaper steps of builds 360 and 362 are one rule in the code. The golden eagle's hit of level 10 flown again from its log, with the rule and with the whole solve in each such step: the same 34 glued ends and 25 paper edges broke, and the planes were 1 cm apart 2.5 s later. Wave 99 from the same spot: 52 ends with the rule, 58 with the whole solve.

### Build 369: the birds keep their colors in dark mode, and their change to strokes is a setting (2026-12-30)

**Why.** Tony, 2026-12-30, 11:17 UTC, on pictures of the crow's shop with a white crow in dark mode: "Inverted bird colors, not so much." And: "The bird morph to caligraphy should be a setting."

**The colors.** Since build 280 dark mode turned the birds as it turns our drawing, so a crow was white on a dark paper rim. Now the cut paper of the birds, its ink edge and its pale rim keep their own colors in dark mode (`kept` and `ours` in `render/draw.wgsl`). The night and a fire's light still act on them. The swarms' stored pictures, the ravens' stones and the chests of cut paper follow the same rule. What a bird carries off the plane, and its brush strokes, are of our drawing, so they turn as before. A part on its way into strokes fades to the pale ink that dark mode has, so its black shape does not jump to white.

**The setting.** "Birds that attack" in Options, Graphics: Brush strokes (the start) or Cut paper. It changes the picture alone (`PICKS.brush` in `proc/birds.js`): a part that touched the plane or was shot counts as touched as before, for its drag and its strength. It acts at once: a bird that is strokes goes back to paper as it came.

**Checks here.** 834 of 834 unit tests, three of them new. Pictures on the software GPU: the crow and a merlin in dark mode, the merlin with three parts on their way into strokes, and the same flight with the setting on cut paper. No GPU error. Not seen on a phone.

### Build 370: the samurai eagle (2026-12-30)

**Why.** Tony, 2026-12-30, 10:39 UTC, on the final boss: "Draw it as a golden eagle". 11:04, on the five pictures: "Build it like this".

**What changed.** A golden eagle of level 10, 8 m wide, in a paper helmet and paper armor, with a sword made of a snap-off blade, a coat button and a pencil. It warns with the hit dial on an engine, charges, and cuts that engine out of the wing. It stays until it is beaten. Then its last feathers fly off, and a naked chicken with a helmet falls. It comes first on the "Send a bird" button and has three rounds in the Combat test with each plane.

**A fault mended with it.** Each further hit on an eagle that already pulled away started its climb anew. Under heavy fire it rose 150 m and was gone.

**Checks here.** On the software GPU. A plane with five engines loses the outermost one and flies on level at 4.4 m/s with four. The same flight from its log ends in the same state, bit for bit. A plane with two engines loses one and flies on level with the other, for the 4 s that were flown. A hard turn after the lock dodges the sword. Shot feather by feather it falls after 21 of 23 feathers, and its chest comes. 836 of 836 unit tests, two of them new. No GPU error. Not seen on a phone.

### Build 371: the crow opens its shop (2026-12-30)

**Why.** Tony, 2026-12-30, 11:02 UTC: "A nice picture cards and the types graphical for sale, simple cells to pay. Feathers are worth 10x paper(trade)." 11:17, on the first picture: "Confusing about payment." 11:52, on the second one: "Build it".

**What changed.** A tap on the crow opens its shop in place of the plain list of build 237. The small viewport grows as wide as the screen and stays on the crow. Under it four cards stand in slits of an old newspaper, with heaps of sticks, paper and bands beside them, and each has one price tag in feathers. The player taps a thing. Then each cell shows the whole price in one kind: feathers, paper, sticks, bands, or a card of his own. He taps one cell, and "Trade" turns gold. So there is nothing to add up. The instruments are away while the shop is open, and the flight waits. On its side the phone shows the crow on the left and the paper on the right.

**The goods.** Three cards of the grade that the player holds most of and one of his highest grade below Legendary (13.10), and three heaps. The same crow always has the same, and it takes one trade a visit, as before. The cards are in the crow's trade for the first time.

**The prices** [Claude's, but for the ten papers]. A feather is 10 papers, so 8 sticks or 2 bands (rounded up). A Scrap card is about 3 feathers, a Fine 12, a Prized 96 and an Heirloom 768, a quarter more or less by the crow's dice: as many times the grade before as a merge takes. A heap costs a quarter more than its worth, as before. A card can be paid with one card of the same grade, and a heap with Scrap cards.

**Gone.** The old list with its rows, its scale and its second look (`open`, `put`, `fair` and `close` of `proc/birds.js`, `trade` and `paint` of `proc/birdview.js`, and their style).

**Checks here.** 842 of 842 unit tests, seven of them new. Pictures from the built page on the software GPU at 360, 384 and 412 px and on its side, by day and in dark mode, with a crow that stands and one that flies. A trade in the page took and gave what the shop said. No GPU error. Not seen on a phone.

### Build 372: the bottle cap (2026-12-30)

**Why.** Tony, 2026-12-30: "Draw it" (11:08 UTC), on the drawing "Build it" (11:55), and after the cards' test page "Put it live" (13:51).

**What changed.** A new Scrap card, a trick that costs no parts. The player drags it onto a fighter while a bird warns, dives, drills, screams or holds on. He puts his gun down, flings the cap, and takes the gun up again about a second later. The bird that it meets lets go, loses its stones and must come round again, whatever its size. It is not hurt. Of a swarm one starling falls, and the samurai eagle's helmet stops the cap. With no such bird the card stays in the hand. An eagle warns from 20 m away, so he holds the cap ready until it comes. If the bird breaks off first, the card goes back to the hand. After a throw it goes to the discard pile and does not burn. About 1 card in 12 of a matchbox is one [Claude].

**Checks here.** 850 of 850 unit tests, eight of them new: a throw at ten kinds of attack from a merlin to an eagle stops each. In the page on the software GPU a falcon broke off 0.6 s after the card was played, a golden eagle in its charge, and a swarm lost one starling. A card played in the last third of a second of an attack comes too late. No GPU error. Not seen on a phone.

### Build 373: the full step costs less (2026-12-30)

**Why.** Tony, 2026-12-25, 21:55: "Fix whatever is late first." His rule for it, 2026-12-29, 19:57: "I want to approve cuts, some stiff is first pass and needs optimization stuff more than cut." In build 362's log a wreck ran at 67 of 120 steps a second. The clock asked for half of real time there, and the phone had room for a third, because a step with all of the solve and contacts took 13.4 ms. With that log came the report of a combat test that had stopped by an error, the numbers of a flight, and his line on it (04:33): "Oh that was like a hundred birds on me too for the rate copy. It put me on wave 25000 or something".

**What costs in a step.** His phone's log of build 255 is the only one with the times of single kernels. A sweep of 23 workgroups takes 0.29 ms with contacts and 0.15 without, a dispatch that has nothing to do 0.008. The driver's own count of instructions does not explain that. The number of reads that wait for one another does: one to two microseconds each. The first form of many kernels had one thread that walks a long list: all joints for the fit of a loose part, all links of a joint, all contacts of the plane. Each is right, and each keeps 63 other threads waiting.

**What changed.** The same sums, by more threads at once, and no reads where nothing can be found:

- A loose part cost a walk through all 1030 joints, twice a step, also in free flight. It takes the whole workgroup now, and only that part's own stretch of joints.
- Each joint and each stick tested 8 old trunks near home and 18 triangles of the ground in each of three to four searches a step. The first search keeps how far each one is clear, and the later ones end at once.
- The solve's levels took three dispatches each on the way down, and take one.
- The contacts stand in one list. Up to build 372 four kernels each walked through the rows of all joints and sticks to find a few dozen contacts.
- Links, edges and contact points have a lane each.

**The same physics.** In the lab the old step and the new one ran from the same state, step after step: a dive with five engines, a crash in a crown of 300 limbs, wings cut off in the air and near the ground. The farthest joint of all of them was 1.03 um off, and no break differed. On the software GPU a step of the crash in the crown takes 1145 ms where it took 1853.

**The page checks it, too.** The software GPU was right about builds 132, 133, 253 and 254 while Tony's phone got them wrong, and the spec has a rule since then: such a change goes beside the old text first. So this page brings both steps. At its first start on a GPU it runs both for a few seconds and takes the new one only when it is right and faster there. His log says which one it is and what each kernel takes, old and new.

**The combat test.** He ended it by hand in the woodpecker's round. That round had no numbers yet, its line asked for them, and the error took the whole report with it. Such a round says "ended by hand" now. In the same log a pelican of level 1 let go of the plane with no damage. The lab's pelican took its 8 parts, so the report now says why it lets go.

**The wave.** A save made at home wrote a -1 over the count of the waves, and the flight came back at wave 16777215. "25000 or something" may have been the front of that number. It is mended, and an old save heals.

**A check on an edge.** One slot of the growth's row came out 78 um off. It was no error of the step: one cracked stick stood 23 nm from the length where it lets go, and there the CPU's own answer moves by 58 um when its start moves by 0.03 um. The check now measures that itself.

**Studied and not taken.** A lighter solve in the short slots of a crash. It would save a third of each, but with one round a hit breaks other parts than with two. That would change the crashes, so it needs Tony's yes.

**Checks here.** All unit tests pass (4 new in the main set, 6 for the page's choice of the step). The GPU against the CPU step: all 13 rows right. The short accept test passes, and a player's first start with the check of the step. Not seen on a phone.

### Build 374: feathers by the menu (2026-12-30)

**Why.** Tony, 2026-12-30, 14:30 UTC, on the feathers of the plane in dark mode: "Make it a setting. Both these are under thr feathers menu. When parts limit is off, and a feather type is selected, the builder should treat that feather type as available."

**The feathers in dark mode.** The options' Feathers tab has two buttons: "Keep their colors" (the start, Claude's pick after his "Inverted bird colors, not so much.") and "Inverted", as it was. It acts at once, on the plane, on its loose squares and on the feathers that fly off. The paper and the ink beside them turn as before.

**Free feathers.** With the part limits off, the feathers of the picked bird are free, as sticks and paper are. The spider dresses the whole plane in them with none on board, and mends with them. They cost nothing and none come back, so the feathers that the player won are the same once the limits are on again, and the plane keeps what it wears. The tab shows "Free" in place of that bird's count. With no bird picked, feathers come from the birds alone, as before. The accept test and the combat test have the limits on.

**Checks here.** 860 of 860 unit tests, two of them new. Pictures from the built page on the software GPU: a plane in golden eagle by day, and in dark mode with both choices, and one in magpie. In the page the setting was saved, and a plane with the limits off took golden eagle feathers in flight with none on board. No GPU error. Not seen on a phone.

### Build 375: critter style (2026-12-30)

**Why.** Tony, 2026-12-30, 15:12 UTC, on the crew in dark mode: "Keep colors again, a setting." And on Professor Pip's look: "Also the one has styles, all oth the chars should follow the chosen style, not just pips style. It's critter style setting."

**The name.** The three looks stood in the options as "Professor Pip's look", but each critter, the wheel and the crew's machines already had them. The row is "Critter style" now. In the page all of the crew aboard changed with each of the three buttons.

**The critters in dark mode.** Two buttons under it: "Keep their colors" (the start) or "Inverted", as it was. A critter's own paint keeps its color, and so do its eyes and its small marks. The ink line round it is of our drawing, so it turns pale, and a dark critter shows on the dark paper. The brush strokes have no line by day. In dark mode with their own colors they get a thin pale one, or Pip and Charlotte would hardly show [Claude's]. The Hundred Ants are ink alone, so they turn as before, and so do the shots and the threads.

**Checks here.** 861 of 861 unit tests, one of them new. Pictures from the built page on the software GPU: all critters side by side in the three styles, by day, in dark mode with both choices, and by a fire at night. By day and with "Inverted" they look as before. No GPU error. Not seen on a phone.

### Build 376: the heads on the status icons follow the critter style (2026-12-30)

**Why.** Tony, 2026-12-30, 15:12 UTC: "Also the one has styles, all oth the chars should follow the chosen style, not just pips style. It's critter style setting." Build 375 missed one place: the small heads on the crew's status icons had one cut-out look of their own.

**The heads.** One drawing of each head serves all three styles, and one function paints its parts. Ink on paper has a brush line that is thick below and to the right, and a wash that leaves white paper at the upper left. Brush strokes have the darker inks with dry streaks and no line, and a rim of bare paper round the eyes and the dark lines, so that a head 20 px wide keeps its face [Claude's]. Cut paper is the look that they had. Their colors come from the crew's own tables now, so a head and its critter always match. A tap on another style draws the icons that show anew.

**Dark mode.** The heads keep their own colors, as before, and the line round them turns pale. The brush strokes get the thin pale line that the crew has. The Hundred Ants' icon was black on black in dark mode. It is drawn with the page's ink now, so it shows.

**The cards.** Tony, 16:19 UTC, to whether they keep their colors in dark mode: "Invert is fine." So they stay inverted.

**Checks here.** 862 of 862 unit tests, one of them new. Pictures of all heads in the three styles, by day and in dark mode, and of the icons in the built page at 360, 384 and 412 px. Not seen on a phone.

### Build 377: the jay is the MockingJay (2026-12-30)

**Why.** Tony, 2026-12-30, 15:08 UTC: "Change Bluejay to MockingJay" and "Instead the name."

**What changed.** The name that the player reads: on the sign as the bird comes ("A MockingJay of level 3 comes"), in the two lines that say what to do against its scream, on its feathers in a chest and in the options, and in the Combat test. The bird itself is the same: its look, its scream, its bite and its price in a wave. In the code its kind stays `jay`, so saved flights go on and the feathers that a player has stay.

**A fault of the Combat test.** Since build 365 each fighter has his own gun (`G.Gun.list` in place of one gun), and the two rounds of this bird still asked the old place if the crew cover their ears. So they said "it did not scream" and ended wrong, though the bird screamed and the crew stopped. They ask all four fighters now.

**Checks here.** All unit tests. The 31 rounds of the Combat test with 2 props and cab, and this bird's two rounds with 5, on the software GPU: all right, on this change with build 374. The longest of the lines is 331 px wide, so it fits a phone of 360 px. Not seen on a phone.

### Build 378: no more explosion after a repair (2026-12-30)

**Why.** Tony, 2026-12-30, 10:09: "we keep exploding when we get fully repaired after a bad crash.", and 10:10: "On the ground so far I think."

**What happened.** The plane stood at rest on the float, and the spider glued a stick in every second step. As soon as her webs on the last part were off, the step changed from the whole solve to its cheap form with one round (the rule of builds 247 and 288). Four steps later joints flew off at 24 m/s, and 260 glued ends and 16 sticks broke. In a second run of the same steps the strain in the links went from 2e-7 J to 6e-5, 9e-3, 0.1 and 4500 J. With the whole solve it stayed at 4e-8 J, step by step and in pairs.

**Why the cheap form is unstable there.** It takes the coarse correction whole and does not look at its length. The coarse correction leaves out the links between two pieces, since two pieces share none. But each mend begins the search for the pieces again, the search takes three steps, and she mended in every second one. So the search never came to its end, and a joint that three whole sticks held for a long time still counted as a piece of its own. Each correction then moved the plane and left that joint behind.

**What changed.** On the float a plane with any damage takes the whole solve, and so does a plane that got or lost a part in the last 24 steps. While it rests, two steps go as one slot, so the phone's price of a step there is about the one of a single step with one round. A whole plane on the float keeps the cheap form.

**Not changed yet.** The search for the pieces still starves while she glues fast. That is a change of the step's kernels, and it comes next.

**Checks here.** 824 of 824 unit tests in `test/unit.js`, one of them new, and the other test files. Six crashes in the lab with the game's own page on the CPU step, each with the repair after it, up to step 5000: one engine at 13 m/s and 80 degrees, 11 m/s and 60, 14 m/s and 70, and two engines at 11 m/s and 60 degrees, 12 m/s and 45, 9 m/s and 70. In none of them did a part break after the repair began. Before the change the first crash with two engines flew apart at step 730 and again up to step 914. A wing cut in the air and glued on again in a super build was calm with the old rule already (three ways to cut it). The page starts on the software GPU. No kernel changed, so no check of the step starts on the phone. Not seen on a phone.

### Build 379: guns of their own (2026-12-30)

**Why.** Tony, 2026-12-30, on the clicky pen: "Draw it / Clicky pen also increases damage with the parts in it." (14:04 UTC) and "Build it" (14:31). On the starter guns: "The critters each bring their base card when they begin, to be played on the critter slot not a wing." (15:10). On three base guns: "Draw them" (16:32), then "The tacks... no. The ants shoot stink out that is a slow poison field cloud that the birds fly through on their circling path. / Also I need health bars of targeted birds over the shooter and on the attack view in the small viewport, across the bottom by the mob name." (16:52), and "Build, no straw limit" (17:15). After the cards' test page: "Put them live" (18:23).

**What changed.**

- Each fighter brings one card when he comes aboard for the first time, and it goes up for no parts once: Pip a small slingshot, Harold a spitball straw, Gerald a finger band, the Ants their stink cloud. Pip no longer starts with a gun in his paws. The player drags the card onto him.
- The straw: a wad that hits a bird's head covers its eye, and its next attack misses, with no limit.
- The finger band stings fast, and only birds within some 2 m.
- The stink cloud hangs in the birds' path, and a bird that flies through it is sick for 10 s and loses health slowly. Its bar is green meanwhile.
- The clicky pen: dragged onto a slingshot, the gatling or the mousetrap, it makes that gun free to put up once, and its spring makes it hit harder (44% at a small slingshot, 11% at a medium one). 1 card in 15 of a matchbox.
- A targeted bird's health stands over the fighter who aims at it, and with its name at the bottom of the small viewport. At night with no lantern it does not show.

**Checks here.** The unit tests, 14 of them new. In trials with one gun against one bird at a time, four visits each: the straw made 5 of 12 dives of a falcon and 5 of 16 charges of a golden eagle miss, and none of the bald eagle's 8, which circles too far out. The band brought down 4 of 4 merlins and reached no swarm. The stink brought down 4 of 4 merlins, took 90% of a swarm's health and 3 to 5% of an eagle's. In the page on the software GPU all three guns shot, and a sick merlin's bar was green. A saved flight of build 378 goes on. Not seen on a phone.

### Build 380: the auto trim costs a fifth (2026-12-30)

**Why.** Tony, 2026-12-25, 21:55: "Fix whatever is late first." In his flight on build 374 ("Couple birds near, nearly clipped a tree.") the GPU had room, and 13 to 16% of the pictures came late all the same. The page's own thread was the limit, with 9.3 to 10.6 ms a picture. The largest part of it was the auto trim: 3.4 ms in 72% of the pictures.

**What it did.** The spider sends some five parts a second, and each asked for a new solve. A solve called the lattice's air 21 to 24 times: four times for new slopes, two or three times for each attack that the search tried, and seven times for how the plane turns. And before that it solved the lattice's block for the panels that stand, from nothing.

**What changed.** A solve in flight starts with what the last one has. The solved form changes panel by panel. The slopes stay while the plane flies near the place at which they were taken. The attack stays while the plane is nearly the one of the last search, and one step along the slopes brings the balance back. When the air sees the same plane, that takes no call at all. How the plane turns is measured after the new angles are sent, and only when the plane changed enough.

**What it gives.** In the lab, a plane that gains and loses parts in flight: 3.5 calls and 3.7 ms a solve for the largest plane, where it took 21.2 calls and 17.5 ms. For the plane with one engine 1.3 calls and 0.35 ms, where it took 22.4 and 4.1. The attack stays within 0.1 degrees of a solve from nothing, and within 0.2 with feathers. The whole page at full speed: 7.2 ms a picture before, 4.9 after, with twice as many trims.

**Not changed.** The trim's rules, its angles and its limits. A thread of its own for the trim stays out: that is Tony's call 2A of 2026-12-08.

**Checks here.** 828 of 828 unit tests in `test/unit.js`, four of them new. A plane that starts small and grows in flight for 20 s on the CPU step, with the old trim and with the new one: the same 98 parts, 3.55 and 3.58 m/s, and 6 cm apart in height at the end, with no break in either. The page's own thread at full speed for 20 s, before and after. The page starts on the software GPU. No kernel changed. Not seen on a phone.

### Build 381: the soap dropper (2026-12-30)

**Why.** Tony, 2026-12-30: "Draw it" (18:42 UTC), on the drawing "Build it" (18:52), and after the cards' test page "Put it live" (19:30).

**What changed.** A new Scrap card, a trick that costs no parts. The player drags it onto a fighter while a bird is about. He puts his gun down, hugs the rubber bulb of a real eyedropper, waits until a bird comes within some 3 m, and squeezes six drops at it. The first one that hits spreads through its feathers. They stick together, so half of its wings carry nothing: the bird flies 30% slower and has half the lift until it leaves. One that is too weak then drops its loot and leaves for good. Of a swarm each drop takes one starling. After the squeeze the card goes to the discard pile, and if no bird came close it goes back to the hand. About 1 card in 17 of a matchbox is one [Claude].

**Changed from the drawing.** The jet goes 3 m and not 2, because the knots of a swarm come no nearer than 2.1 to 2.8 m.

**Checks here.** 887 of 887 unit tests, six of them new. With a small slingshot and one squeeze, in six fights each: 4 of 6 merlins gave up and one fell, and 3 falcons, 2 bald eagles and 1 raven gave up. No golden eagle did. Without soap none of these birds gave up. A squeeze took 2 to 6 starlings, and 1 swarm of 6 fled. In the page on the software GPU a falcon got its foam and a swarm lost starlings, with no GPU error. Not seen on a phone.

### Build 382: the quick solve knows each link (2026-12-30)

**Why.** Build 378 ended the explosion after a repair, but at a price: a damaged plane on the float took the whole solve. Tony, 2026-12-30, 11:37: "There isn't a way to keep the optimization but boot the states before the cheap math?"

**The cause, one layer deeper.** The quick solve moves fixed blocks of joints as rigid bodies, all at once. A joint of another piece takes no part in that move. The page counted the stiffness of the links to such a joint only where they cross from one block to another. A link within the block pushed the block, and nothing held against it. That does no harm as long as the pieces are right, since two pieces share no link. But they were old for as long as the spider glued fast, because each new stick began the search for them again.

**What changed.** Those links hold the block now. And a new stick joins the two pieces in its own step, before the solve begins. A search that runs goes on, since a new link only joins. A break in the same step still begins it again, because its counts lose just what the new stick took out of them.

**What the lab showed on the way.** Five whole joints with an old label each, one step of a flight: the old quick solve broke 40 to 140 sticks, the new one none or one. And an old label did harm with the whole solve, too: the joint has no share in the plane's own move, so it fell 0.7 mm behind in each step, and its new glue broke again. That made repairs in flight longer than they had to be.

**The optimization is back.** On the float the plane takes one round again, with any damage. While the spider's webs hold a chunk it still takes the whole solve, as since build 288. A study of ten repairs: with one round under her webs no stick breaks again now, and a plane with one engine is whole as fast or faster. But a crushed plane with two engines took a fifth longer in two crashes of five. So that stays out.

**The check at the first start is shorter.** The page compares the new step with the old one once on each GPU. On Tony's phone that took 22.7 s, most of it to compile each kernel twice. Now the old step takes the 75 kernels that did not change from the new one, and only 6 are compiled twice.

**Checks here.** 845 of 845 unit tests in `test/unit.js`, four of them new, and the other test files. The growth's check on the software GPU, with the glued joint and the old label in it: within 0.15 um of the CPU step. The first start's check: right, no joint off, no break differs. The six crashes of build 378 again, with the game's own page on the CPU step, up to step 5000 each: no part broke after a repair began, with the quick solve on the float in most steps. Not seen on a phone. Its first start there runs the check of the step once.

### Build 383: the paper dart comes first (2026-12-30)

**Why.** Tony, 2026-12-30, 20:32 UTC, to "Should I put the new dart and both intros in the live game?": "Put them in" and "Put a skip button in options for the dart."

**What changed.** The game opens with the paper start of spec 4.2: Charlotte's scene with the title, the dart, the plane in the tree, and then the plane of the collected parts on the road below it. A saved flight of less than a week goes on as before, but for the first start of this build. One button beside Home in the options is Skip dart while the dart flies and Paper start in the plane.

**How.** The dart's page (`dartlab/`) runs in a frame before the game asks for the GPU (`proc/paper.js`), so the two never share a device or a module. It hands over its parts and the tree's station. `proc/main.js`'s `handOver` starts the largest whole plane of those parts, puts the rest into the stock, and takes the flight over as a snapshot into the page's normal growth, so Home leads to the first plane. The growth's numbers moved out of `plant` into `growth`, with no other change. A save now holds its time (`proc/store.js`). `proc/place.js`'s `onRoad` finds the start below the tree, and `proc/world.js`'s `roadStart` takes a station.

**Checks here.** 896 of 896 tests in `test/unit.js`, six of them new (`test/unit_paper.js`), and `dartlab/test.js`. In node, with a stand-in for the page and the software GPU: the dart's page as the game opens it, from the short intro to the hand-over; a plane with one engine and one with two that stand whole and at rest on the road below the tree, with no GPU error; a Paper start, its count of the parts, a skip, and the saved flight that goes on. Not seen in a browser or on a phone.

### Build 384: the road, the mountain, the hard turns and the buttons (2026-12-30)

**Why.** Tony, 2026-12-30, 19:03 UTC: "The bridge and world gen need love overall, and I don't think we did tunnels. [...] We need to build a nice mountain up behind the starting area, right now the nothing chases us. That is undesirable, we will fly back up the valley maybe, and planes turn a lot. We need predictive draw for the world renderer when hard turning is initiated, so that the fade in after fast rotation is minimized." He flew the three on a test page (`valleylab/`), and said, 22:53 UTC: "Put the qarp in the options. Put the options bottom left. Put the powers bottom right and remove their borders. Put the prop show hide button above the collective throttle, against the side almost." and "And push it to main."

**What changed.** Four things, each below: the road, the mountain, the picture in a hard turn, and the page's buttons with the warps.

#### The road climbs, and it has tunnels and bridges

**Why.** Tony, 2026-12-30: "The bridge and world gen need love overall, and I don't think we did tunnels. The road is sideways messed up on cliffs and steppes, instead of building smooth ramps up and down for the various elevation changes where there is no room for the river and no tunnel."

**What was wrong.** The wheels met a level shelf that build 202 cut into the wall. The painted land knew nothing of that shelf, so the page showed the road on the bare slope, up to a cliff. A bridge was a flat piece of the ground's heights with no picture. No tunnel was built.

**What changed.** The road has a plan of its own (`proc/road.js`). In a canyon it climbs to the lower ledge and comes down again, on ramps of at most 9%. In a crevasse it goes through the rock in a tunnel that a plane can fly through. A bridge is a deck of planks on logs over the water, with rails and stone ends. The heights, the step's mesh, the painted land and the brush read the same plan. The painted land has ten columns on each side between the stream and the wall in place of four, so the road's shelf has sharp edges there.

**Found on the way.** The road was level across the valley and not across itself, so on a ramp in a turn one wheel stood up to 9 cm higher than the other. The ground's mesh for the step took 4.8 ms to make near the road at first, and takes 0.6 ms now (0.15 ms before this build). A piece of 256 m of the valley takes 2.8 ms to make (1.2 ms before).

**Checks here.** `test/unit_road.js` is new: seven tests over three valleys of 12 km. All other unit tests pass. On the software GPU a small plane flew in a tunnel and under a bridge with no break. It broke at a tunnel's stone front and at its wall. Not seen on a phone.

#### The mountain at the valley's head

`proc/mount.js` gives the valley slices before its start (stations -1536 to 0): both rims climb and meet in one summit 433 m over the floor (the valley's own meters), the river falls from a high bowl, and the road ends at the foot. `render/land.js` holds it as a fixed block of 251 rows with an ink of its own. Up to now a place whose y in the valley lay under 0 got the ground of y = 0, and this also bent the right wall from station 0 to 220 by up to 4.6 m off the drawn land. That clamp is gone. `test/unit_mount.js` is new. A plane that hit the headwall lost parts and bounced off.

#### The picture is ready before the turn gets there

**What was wrong.** The land, the woods and the washes were laid ahead of the plane alone. In a hard turn the view came to places that held nothing yet, so the paint faded in after it. In the lab's turn (two engines, full roll for 1 s) something was missing in 94 of 171 pictures.

**What changed.** The land reaches as far behind the eye as ahead of it (`FIRST`, `HALF` and `EYE` in `render/land.js`), and the woods 420 m both ways (`render/grove.js`). The camera makes a forecast of its own way from the plane's turn (`ahead` in `proc/rig.js` and `proc/nav.js`), and the washes, the stipple and the near trees begin where the eye will look. A set of washes looks to the middle of the coming sweep, up to three times as wide. Two of the 171 pictures lack something now. The painter took no more time in the lab: 0.47 strips a picture in place of 0.73.

**Found on the way.** After a long straight flight the forecast went by a stale time, so in the turn the next set of washes began anew in each picture. It goes by the painter's true pace now (`K.rate`, `K.haste`).

**What it costs.** While the view turns, a wash is coarser across, so the river's edge is a little rough. How long the phone's GPU takes is not known yet.

#### The buttons and the warps

- The small viewport has the top right corner alone. Options stands at the left over the big throttle, and left of it, at the screen's side, the prop that hides and shows the engines' throttles. The altitude's line ends 28 px higher for them.
- The two powers stand at the right end of the lower row, with no paper and no border: a rim of paper round the gear, the coil and the prop is a part of their drawing (`rim` in `render/marks.js`). Beside five throttles they are a column with the deck and the discards, and the grapple's reel stands higher for it.
- The lower row has one rule of layout for all cases in `shell.html`, and the hand of cards changes its few numbers.
- The warps of the test page are a module of the game (`proc/warps.js`), in the options' Terrain tab. A warp goes the way of the paper start's hand-over (`warp` and `handOver` in `proc/main.js`): the flight goes on at that place in the largest whole plane that its parts make, with the rest in the stock, its feathers and its wave.
- `proc/paper.js` counts a flight's parts from the GPU's own state in the snapshot, and no longer from the newest read, which could be some parts behind. A square of feathers gives its feathers back. So a paper start loses nothing there either.

**Checks here.** All of `test/unit.js`, 907 tests, with `test/unit_road.js`, `test/unit_mount.js` and `test/unit_warps.js` new, and `dartlab/test.js`. The dart's page is built anew on this valley, and it flew 14 s with no GPU error, on the same way as before. In node, with a stand-in for the page and the software GPU, all nine warps flew hands off with no break. A flight with parts for two engines kept its parts, its feathers and its wave through a warp, and Home led to the first plane. The buttons' places were worked out with a layout engine for five sizes of screen, from one engine to five. Not seen in a browser or on a phone.

### Build 385: the pace near trees (2026-12-30)

**Why.** Tony's log and flight on build 382 (2026-12-30, 20:04 UTC). The late pictures were nearly gone, but near trees the game still ran at 82% of real time, and three of the 62 combat rounds were wrong.

**The heavy steps near trees.** The page picks a step's kind six steps ahead, because the GPU's answers take that long. So near a tree it sent the whole solve, 11.7 ms a step on his phone, in case of a hit. In his flight half of the heavy steps near trees were there for wood, and most of them touched nothing. Now such a step looks for itself: it takes the light solve while nothing touches it, and the whole one from the first contact on, within the same step.

**What the lab showed.** A flight close past a tree: 137 heavy steps before, 48 now, with the same path. With a contact the step ends to the last bit where the whole solve ends. Eight dives into the ground: 1784 broken ends before, 1631 now.

**The three wrong rounds were faults of the test, not of the birds.** Sister came aboard during the test, and she beat a level 1 pelican and a level 1 woodpecker until they let go. The magpie got away because the test's own pilot swung from side to side: with five engines it pointed up to 86 degrees off the bird. It leads the bird now, as a hunter does, and has the chest after 5 s. A fourth number was wrong, too: the round at 29% of real time was one in which the phone showed another page for half a minute.

**One more fault on the way.** After the accept test and the combat test the crew of the player's flight was gone until the next landing. It comes back now.

**Checks here.** All unit tests in `test/unit.js`, three of them new. On the software GPU: the growth's check, the tree hit and the nosedive, each slot sent as a ready step, too, and the same to the last bit; the first start's check beside the step of build 382, right, no joint off. The seven combat rounds with the game's page on the CPU step, with Sister aboard, all right. Not seen on a phone.

### Build 386: a test for all weapons (2026-12-30)

**Why.** Tony, 2026-12-30, 20:28 UTC: "We need a weapons accept test for all weapons."

**What it is.** A Weapons test button beside the Combat test. Each card of the deck does its work once on the screen, at real time: 39 rounds with two engines and the cabin, and 10 with five: the guns on the mounts and what guards the wing fly with both, and the Ants' stink cloud with five alone. The card goes from the hand onto the plane, the spider puts the thing up, a bird comes that it is for, and the test works it as the player's finger does. A round ends 2 s after the work was seen. The report has a line for each one, right or WRONG with the reason. The rounds come from the deck's own list, so a new gun has one by itself, and any other new card is called wrong until its round is written.

**What it found.**

- **The gatling shot at no swarm** since build 349. It waits for a bird that comes in, and since then a swarm hangs beside the plane while its starlings dart to their bites, one after the other. Now it shoots at the swarm for as long as they bite, at one knot after the other, and at another one when the plane is in the way.
- **The mousetrap went off at no swarm** since build 349. It goes by the size that a bird looks, and the knots of a swarm had none. Now they have their own.
- **The Ants have no window with two or four engines.** Their one place is the last window of the whole cabin, which stands with three and with five engines alone. So on the other planes their stink cloud does not go up. That is as it was, and Tony was told.
- **A combat test changed the player's own cards.** His big guns were back in his hand after it, because the test's first plane has fewer mounts, and the matchboxes of the test's waves were in his deck. Now the cards come back as they were. (The crew was gone too. Build 385 mended that at the same time, and its way stands in the frame of both tests now.)

**Both tests have one frame** (`test/arena.js`), which was the combat test's own. Its rounds are the same, but Pip has his small slingshot alone in each of them, whatever the player's cards are. The options have the three tests in one row now.

**Checks here.** 930 of 930 tests in `test/unit.js`, nine of them new. On the software GPU, with the game's own page: each of the 39 rounds with two engines and each of the 10 with five came out right at least once on the way to this build, with no GPU error. That was on build 383 with these changes. On build 385 with them, five rounds were flown again. The rounds take some 14 minutes of flight together. Six rounds of the combat test on the new frame came out right, two of them with the same end again from their log. A plane of five engines with a crew of two and a medium slingshot: a combat test of build 382 took both of the crew and the gun off it, and after one round of either test of this build all of it stood as before. The look of the options with three buttons in a row was not seen in a browser or on a phone, and neither was the test.
