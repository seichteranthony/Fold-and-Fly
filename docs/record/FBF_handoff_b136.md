# FOLD → BUILD → FLY: handoff at build 136

Written 2026-12-11, with build 136. This file is the brief for a fresh context: where the work stands, the next build, and Tony's calls. `FBF_spec.md` holds the rules. Where the two disagree, the spec wins.

## Start here

- Tony is the sole developer and creative director of FOLD → BUILD → FLY. You write the code. He makes every design call.
- Build 94 (`port/b94/`) is the old game, and it stays the playable one. The new code started at build 95: a particle engine on WebGPU, a renderer on the same device, and a processing layer on the page's thread (spec 14.1). M1 (the live structure) is closed for now, and the work is in M2 (the air).
- To resume, Tony uploads `fbf_sources_b136.zip` and asks you to read this file, `docs/FBF_handoff_b136.md`.
- Unpack the zip into its own new, empty folder (this workspace used `/home/claude/fbf`). Keep scratch scripts and outputs in other folders (this workspace used `/tmp/fbfNNN` and `/home/claude/out`).
- This workspace's tools: node 22, Python 3.13 with numpy and scipy, Chrome for Testing 158 at `/usr/bin/google-chrome`, and Playwright and acorn in `/opt/npm-tools/node_modules/`. `test/browser.js` and `tools/parse_check.js` name these paths. If a new workspace puts them elsewhere, change only those paths.
- The first checks take about three minutes. Run them from the tree's folder:
  1. `python3 -I build.py b136` writes `build/fold-build-fly_b136.html` and parse-checks it. Its bytes match the build 136 that Tony has: 584,539 bytes, sha256 `d8e1529ef63aae2b4299fa52112a8f5860430951985bcd629b298b2d1af4156b`.
  2. `node tools/parse_check.js build/fold-build-fly_b136.html .` gives 33 of 33 scripts, 47 source files and 0 comments that may hide code.
  3. `node test/unit.js` gives 44 of 44 (about 60 s).
  4. `node test/browser.js build/fold-build-fly_b136.html short` gives PASS in about 75 s. When a page does not start, the run now prints the page's own words (a shader that does not compile shows there).
- Read in this order:
  1. This file.
  2. `FBF_spec.md`: section 0, then 5 (the live structure, with 5.7's phone lines and findings), 6 (the air, the flaps' bend, the cruise and lost paper), 5.4 (the pieces), 9.1 (the flight tests), 9.3 (the controls and the flaps), 9.4 (the trims), 9.5 (the stand-in view and the floor's picture), 14 (smooth frames and speed), 16 (the plan) and 17 (Tony's rules).
  3. `docs/record/FBF_handoff_bNNN.md`, only to trace a call or a mechanism. The record below says which file holds what.

## Where the work stands

- **Built in M1:** the big daddy's frame, the solver (BDF2 in every slot, the levels), hot glue (its four relaxations, the bend test, the grip in pull, the tack and the sever), the paper (pull only, the peel at the glue's grip), the contacts (the ground and the tree fork, the impact's slots), the snaps, the catch, and the pacing (the steps on every refresh, the lag).
- **Built in M2:** the lattice with one panel a square, the frames with the flaps' strips (build 130), the air on the CPU step, the air on the GPU with the first glide (build 131), the flaps' bend with the touch that flies the glide (build 132), the cruise with no ground in reach (build 135), and lost paper's leave from the lattice (build 136).
- **Build 130 on the phone** (2026-12-11): both runs passed every check. The pace held 30 fps with game time at 99.8% and 100.0%. The GPU's usual time a step was 12.78 and 12.71 ms, 92% of real time at the game's 72 steps a second (84% at build 129: 9% more time for 12% more joints). Spec 5.7 holds the full line, with the throws' counts on the new frame.
- **Tony at build 130:** "Even slower time is fine. We will have camera zooms later." So the speed work keeps its place after the air.
- **Build 131 on the phone** (2026-12-11): two runs, and both failed only the pace. The air's check passed as on the software GPU (the farthest joint 3.730 µm, no joint past 5 µm). The glide matched the CPU step: 13.68 s of game time in the air, 45.60 m ahead, 8 mm to the side, 3.411 m/s, sink 0.718 m/s, 1 in 4.64, nothing broken. Game time in the glide ran at 88% and 87%. The air's chain cost 1.02 and 1.26 ms a step. Spec 5.7 holds the full line.
- **The pace, by build, on the phone at home:** the GPU's usual time a step was 12.7 ms at build 130 (game time 100%), 14.0 ms at build 131 (92% and 95%), 14.6 ms at build 132 (88%) and 14.3 ms at builds 133 and 134 (90% to 93%). Claude read build 131's loss two ways, and build 132 showed both readings wrong: the draw's own pass is 1.4 ms a frame, and the sweep got slower (2.3 to 2.6 ms a run, from 2.0 to 2.3) after `airOf` took the air's reads out of a step with no air. What the numbers show: the sweep slows as its code grows. The air's chain costs 1.0 to 1.25 ms a step in a glide. The speed work keeps its place after the air (Tony at build 130: "Even slower time is fine"), and until then the pace check fails. Spec 5.7 holds the numbers.
- **Tony at build 131:** "1. A. Link. Sorry. Yes." and "2. The final lines will have a jitter amplitude reading thing to ripple large control surface edge stripe draws under aero turbulence." The first confirms the link (spec 9.3). The second answers the question on the visible trim effect: it is a part of the final look (M9), not a rule for the trims. Claude's question had read it as a rule for the trims, and the report of build 132 says so.
- **Build 132 on the phone** (2026-12-11): it broke where the plane met the tree or the catch. Tony: "These are turning all red. That doesn't appear to be the desired effect." Both runs failed the contacts (the first sweep 190 µm from the CPU step's, the places up to 1.59 mm), the pace and the flown glide. Each throw broke most of the plane (3662, 1630 and 2219 glued ends), and each glide broke about 76 glued ends at the catch. The free flight, the air's check with the flaps bent and the catch's check passed, and the software GPU passed everything. Spec 5.7 holds the full line.
- **Tony at build 132:** "A." After a glide, home offers the glide again. The three throws come once, and the accept test keeps all three.
- **Build 133 on the phone** (2026-12-11): both runs failed the same three checks with build 132's numbers to the last digit. So the form of the air's block in the sweep was not the cause, and Claude's first reading was wrong. Game time 90.5% and 92.6%, 14.3 ms a step. Spec 5.7 holds the full line.
- **Tony at build 133:** "A." The double tap's cut: every stick that crosses the chordwise plane through the tapped place snaps, and its paper lets go, so the part beyond comes off as one piece (spec 9.3).
- **Build 134 on the phone** (2026-12-11): two runs, and the contacts stood again: the farthest joint 0.55 µm, every path the same, all 106 breaks the same. The throws broke 68, 803 and 911 glued ends, as at build 131. The two glides broke nothing, and the flown glide stood on the CPU step's path in both runs (5.91 and 12.38 degrees at 3 s, 0.86 and 27.65 at 6 s). So the second reading held: the flap's bits in the links' kind words were the fault. Only the pace failed: game time 93.5% and 89.6%, 14.35 and 14.16 ms a step, the draw's own pass 1.38 ms a frame. Spec 5.7 holds the full line. Tony sent the two reports with no words.
- **Build 135 on the phone** (2026-12-11): two runs, and only the pace failed. The air's check ran 3000 m up there, as on the software GPU: the set within 0.056 µm, each joint's force within 0.101 µN, the farthest joint 2.409 µm. So the step's two-part places keep their accuracy at the cruise's height on the phone. Game time 98.5% and 97.7% at home, 95% to 97% in the glides. 14.68 and 14.32 ms a step, the draw's own pass 1.51 and 1.44 ms a frame. Spec 5.7 holds the full line. Tony said nothing of the cruise itself.
- **Tony at build 135:** "A", then "B. The hamster moving.", then "Both". So the pieces and the double tap's cut come next, and the auto trim then works against real damage and against the hamster's weight as he moves. The weight is spec 10.1's hamster (1.5 g, on the wing's decks between the hulls), and the game keeps it. Claude's question had called it a test tool.
- **Build 136** (this build, not yet on the phone): lost paper leaves the lattice, the first step to the cut. The section below holds it.
- **Tony's note with build 132's reports** (2026-12-11): "So a double tap on the plane should cut that cell rank through the chord. I want to tune the baked in trim and breakage reaction and repairs and spider repairs mechanics some while we cruise with no ground to hit. Basically don't forget the passive trims for flyability." Spec 9.3 holds the readings. The double tap is a tool to break the plane in the air. The cruise is a glide with no ground. The passive trims are the auto trim and the reactive trim (spec 9.4). The cut needs the pieces (spec 5.4) and the lattice's loss of lost paper first, because the air still lifts on a wing that left.
- **Left in M1 by the plan**, for after the flight (Tony's call 1A):
  1. The whip, with Tony's target at build 129 (below). It is 5.3 test 1, the local carnage.
  2. The fork's proof: 5.3 test 3, the fork cuts both wings off and the middle continues.
  3. The pieces (5.4), with Tony's notes at build 129 (below) and his call 2A.
  4. The speed: S3 and S4 within budget on the phone.
- **The plan from here** (spec 16), one change a build:
  1. First, the phone's runs of build 136. Its new line stands inside the air's line ("lost paper: ... (right)"). If it fails there, the section below says where to look.
  2. The pieces (spec 5.4): a search for the parts of the plane that still hold together, the plane as the main piece, its body frame and its balance point from its own joints, and the panels of a part that left out of the plane's lattice (they take build 136's way out). See "The pieces: notes for the next build" below.
  3. The double tap's cut (spec 9.3, Tony's call A at build 133).
  4. The hamster's weight on the frame as he moves (spec 10.1: 1.5 g, on the wing's decks between the hulls). A joint's mass sits in `pos` (the high part's w is 1 / mass), so the weight changes data that the step's kernels read: the phone decides.
  5. The auto trim against the damage and against that weight (spec 9.4). It can run on the CPU: the rigid lattice (`proc/air.js`'s `trim` is a Newton solve on it) with the flaps' angles as the unknowns.
  6. The repairs, a part a time (a mended panel's way back into the solved form), and then the spider's repairs.
  7. The trim boxes, the props and the levers, and the camera that the player turns.
  8. Still to come in the air after that: the wind's field, and the air in the throws.
  9. Still to come in the controls (spec 9.3): the trim boxes, the fin's finger that takes the elevators too, a side-to-side swipe for the rudder, a broken part's own zone, the drawn bend, and the dividing line that follows the balance point as parts leave.

## Build 136: lost paper leaves the lattice

Spec 6 ("Lost paper leaves the lattice") holds the rules and the numbers. This section is the map of the code.

- **What it is:** the first of the steps to the double tap's cut (Tony's call A at build 135). Until this build a square that lost its paper still lifted. Nothing new shows in play: no paper lets go in a cruise yet.
- **A panel's fill** (`particle/frame.wgsl`'s `paperOn`, in `airP`): the design's fill times the share of the square's tension field that is still glued, `(a0 + a2) (a1 + a3)` over 4, or over 2 for a strip with its free edge. `airP` keeps it in the panel's vec4 2 (w) of `adn`, and gives a panel with none a right side of 0. `airG` gives such a panel no circulation and takes the slot's fill for the wash. `airF` takes the slot's fill and reads the solved form's own diagonal from `amx`. `airJ` gives a covering square's friction its square's share. The panel's square sits in `ast` (the panel's vec4 9, w), and a covering square's in its second vec4 (z).
- **The way out of the solved form** (three kernels after `airP`, in every step with the air):
  - `airQ` (one workgroup): the lowest panel with no paper that is still in the solved form, the count of those that left, and those that wait, into `adn[AQ]` (index 10: the header is 11 vec4s now) as plain floats: the panel or -1, its place in the order, the count that waits.
  - `airX`: each panel's entry of the leaving panel's column and row, into the panel's vec4 7.
  - `airY` (a thread a row): `S_ik - S_ij S_jk / S_jj` on every other pair, zero in the panel's own row and column, and the panel's place in the order into `ael`.
- **The buffers** (`particle/engine.js`): `amw` is `amx`'s buffer as the two kernels that change it bind it. `ael` holds each panel's place in the order (a u32 a panel, 0 while it is in the solved form), and it is a part of the state (`STATE`), so a snapshot is version 14. `amp` holds the design's solved form alone (`proc/air.js`'s `inv`).
- **Home** (`recordSteps`): a step whose input word 11 is 3 runs `airH` after `pre`: the design's solved form from `amp`, and `ael` cleared. `load` does the same from the CPU.
- **A snapshot's way back** (`restoreState`, then `solvedFrom`): the design's `amx` from the CPU, and then a submit a panel: `airQ` in its second mode (the dispatch's numbers b.z 1, and b.w the wanted place in the order: `E.back`), `airX`, `airY`. The same operations in the same order give the same bits.
- **The CPU's reference** (`test/cpu_air.js`): `held` (the share), `leave` (build 94's dead set from the solved form's columns, and the diagonal without the panels), `reset` (home). `forces` takes one panel out a call, as the GPU takes one a step, and gives the lattice's model back as the design made it (the page's own tables share it). `proc/lattice.js`'s `aero` takes `model.pend`, the panels that wait: no flow and no circulation.
- **The unit test** (44 of 44, one new): the fills, the order, and the exact solve three ways.
- **The accept test** (`test/accept.js`'s `airCheck`, its last block): three panels lose their paper, a fourth one edge, a covering square one edge. Four runs of the air's chain against four calls of the CPU's `forces`. Then the solved form against the exact inverse, the wash unchanged, home bit for bit, and a snapshot's way back bit for bit.
- **Scratch drivers in the page's own loop** (the software GPU): the left wing's six outer panels lose their paper in a cruise, they leave in 6 steps, the plane banks 2.72 degrees to the left in 0.75 s, the Home button makes it whole, and the next cruise flies as the first. A saved flight with two panels out comes back with the same solved form (the same hash).
- **`tools/solved_form.js`** (new): f32 against f64 as many panels leave. 100 gone: 7.1e-7. 250 gone: 1.4e-6.
- **On the phone, expect:** the accept test as at build 135, with the air's line longer by "lost paper: 3 panels leave the solved form ... (right)". Only the pace fails. The air's chain has 10 dispatches now, so its time may rise a little (1.0 to 1.25 ms at build 135).
- **If the lost paper's line fails on the phone:** its words say which part parted (the order, the forces, the solved form, the wash, home, or the way back). The whole plane's numbers in the same line tell if the four changed kernels still stand with no paper lost. Then compare variants in one run, with no guesses (the lesson of builds 132 and 133).

## The pieces: notes for the next build

These are Claude's notes, not Tony's calls. Check each against spec 5.4 before the build.

- **What needs the pieces:** the body frame and the balance point (`airA`, `airB`: over the plane's own joints), the summary (`sum1`, `sum2`: the view follows the plane), and the lattice (a panel with a joint off the plane has a fill of 0, so build 136's way out takes it).
- **The GPU is the authority** (spec 14.4), and the CPU reads only the summary. So the search runs on the GPU: a label a joint, the least label over the live links, with jumps (label of label), in a few dispatches a step after a break shows in the summary's counts. A reset of the labels starts each search, because a least label cannot split a part.
- **Which piece is the plane:** spec 5.4 says the piece with the most props. No props yet, so a stand-in is needed (the heaviest piece), and the report must say so.
- **A part that left:** spec 5.4 keeps it live while it is in view (Tony's call 2A and his note at build 129). Its panels are out of the plane's lattice. Its own air is a later step (each square alone in the air, for a loose square's flutter). Until then it falls with its sticks' drag only, and the report must say so.
- **The cut's place:** the tapped surface's rank of cells through the chord (Tony's words). A tap on the wing inside the tail's span must not cut the tail behind it: ask Tony if the build's reading leaves a doubt.

## Build 135: the cruise with no ground in reach

Spec 6 ("The cruise"), 9.5 (the floor's picture, the view behind the course) and 14.4 (the draw's cut of a line, the drawing check) hold the rules and the numbers. This section is the map of the code.

- **What it is:** Tony's note at build 132 asks for a cruise with no ground to hit, where he tunes the trims, the breaks and the repairs. The glide in the game now starts 3000 m up, and the Home button ends it. `particle/` is build 134's, file for file: every change sits on the CPU's side or in the draw.
- **The start** (`proc/world.js`'s `cruise`, `proc/air.js`'s `start`): the trim's pose with the balance point `Math.fround(ground + 3000)` m up. The rounding gives the CPU check and the GPU's input the same number. `world.js`'s `glide` (10 m) stays: the accept test's two glides start there, and the floor's picture lies that far under a cruise.
- **The way home** (`proc/inputs.js`, `proc/keeper.js`, `proc/main.js`, `shell.html`): the Home button pushes an input of kind 4. `forStep` counts the step's homes in `I.c[9]`, and the keeper's `step` calls `home(K, P, Wn)` for one in any flight, the same way home as a touch after a stop. The button shows while `flying()` and no test runs. It is the row's last button, so no other button moves under a finger when it goes.
- **The status line** (`proc/keeper.js`'s `say`): the cruise's speed and sink from the newest summary, in tenths with a dead band (`band`), so the line is made again only when a shown number moves.
- **The floor's picture** (`proc/nav.js`, `render/render.js`, `render/draw.wgsl`): `fn[FN.floor]` (3 numbers) holds the plane's x and y in whole meters and the smoothed height `st[8]`. `nav.frame` moves that height toward the plane's at a rate of `max(1, D / gap) / FLOOR`, with D = 10 m and FLOOR = 3 s, so the picture gets out of a fall's way. The draw's `Cam` is 160 bytes: `floor` holds the shift of the ground's 6 vertices and of the lines (x, y, and `max(0, height - D - ground)`, so the picture never lies under the ground), and in w the lines' reach. `vsW` shifts only the first 6 vertices (`vertex_index < 6`), so the tree stays at home. The view's far plane is 4 km while it follows the plane, and 200 m at home.
- **The view behind the course** (`proc/nav.js`): `st[9]` is the course that the view stands behind. In a cruise it turns toward the course of the summary's velocity, the short way round, over `TURN` (1 s), and more slowly under `SLOW` (1 m/s over the ground). At home and in a throw it is +y, so M1's view stays. The eye's place round the plane is `st[9] - BACK` plus the sweep.
- **The ground and its lines** (`render/render.js`'s `field` and `groundLines`): with a cruise in the world the ground is 2 km each way and the lines reach 100 m each way, 402 lines. A line vertex is 6 floats: its own end and its line's other end.
- **A finding: the software GPU draws no line with an end behind the eye.** Before this build it showed only the lines wholly in front of the eye: none at home, and a far band in a cruise. `vsL` now cuts such a line itself, 0.1 m in front of the eye. Spec 14.4 has the rule. What the phone drew at builds 132 to 134 is not known.
- **A second finding: the lines' field showed its end on a dense screen.** A line fades where a meter takes less than two pixels, and on a screen 2400 px tall that is past the field's 100 m. `fsL` now also fades the lines over the field's outer 30% (a scratch driver at 2.625 device pixels a CSS pixel showed the end before, and none after).
- **The accept test** (`test/accept.js`): `throws` sets the glide's start to 10 m for its two glides and gives the cruise's height back in a `finally`. `airCheck` takes the world's start, so it now runs 3000 m up, on the phone too. `slackCheck` makes its camera block 160 bytes.
- **The page test's drawing check** (`test/browser.js`): it counts the pixels of the sticks' color and the pixels of the ground's lines, and each count must pass 1000 (17,421 and 11,694 here). Its old count, every pixel that is not the sky, was filled by the ground alone.
- **The unit tests** (43 of 43, three new): the keeper's cruise (the set 3000 m up, home after a stop, the cruise again, the Home button in flight), the floor's picture (its gap under the glide's sink, in a dive, in a fall and in a climb, and the whole meters), and the view (behind the course after half a turn and in the turn, no spin in a fall straight down, M1's view in a throw).
- **The allocation test** (`test/alloc.js`): its frames now take a cruise's view (a plane 3000 m up on a course, with the floor's picture), and they still allocate nothing (0.057 bytes a frame).
- **Its tests:** the parse check (33 of 33 scripts, 46 source files), the unit tests, the short test on the software GPU (PASS in 47 s; the air's check at the cruise's height: the set within 0.056 µm, each joint's force within 0.102 µN, the farthest joint 2.661 µm), and scratch drivers in the page's own loop there: the cruise's start, a real pointer's pull (the strips to 3.00 and -3.00 degrees), the Home button and the cruise again, the accept test's glide from 10 m over the true ground, and the pictures on a plain screen and at the phone's density.
- **The little box hands off** (`node tools/cpu_glide.js 'little box' 60 slot=600`: 37 s of game time in 280 s, so do not repeat it for each build): from 5 s on it holds 3.581 m/s and a sink of 0.839 m/s, roll 0.00 and heading 0.01 degrees, and it ends 14 mm to the side after 125 m. So a whole plane needs no trim.
- **The cruise's play-feel numbers** (Claude's, until Tony flies them): the start 3000 m up, the floor's picture 10 m under the plane with its 3 s, the lines' reach of 100 m with the fade over their outer 30%, the far plane at 4 km, and the view's turn toward the course over 1 s.
- **On the phone** (two runs): as expected, only the pace failed. "Where the work stands" above has the numbers.
- **Not known yet:** how long a cruise holds its line on the phone's GPU. Tony sent no word on the cruise.
- **A limit to keep in mind for the zooms:** the draw reads only the high part of a joint's place. At 3000 m that part rounds by 0.12 mm, which is 0.02 px in this view. A zoom closer than about 0.3 m will show it as a shimmer. The fix then: subtract the eye's place in two parts in the vertex shader.

## Build 134: the spars' flap words leave the links' kind words

- **The fault** (builds 132 and 133, on the phone's Adreno 650 only): the sweep gave wrong moves in slots with contacts. Each throw broke most of the plane, and each glide broke about 76 glued ends at the catch. The software GPU passed every check with both builds, so the lab cannot see this fault. Only the phone's accept test can.
- **What the reports show:** in the 8 slots of a hit the start stood within 0.01 µm and the objective along the corrections within 1.7 tie bands. The first sweep ended 190 µm off. The free flight, the air's check with the flaps bent, and the catch's check (a plane at its rest shape) passed. The glides' breaks at the catch (76, 76, 75) are close to the count of the strips (75) and of their spars (88).
- **The first reading, refuted:** build 132 had changed the air's damping block in the sweep to a struct that went from one function's result into another's parameter (`airOf`, `airEn`). Build 133 put build 131's helpers back (`airC`, `airD`, `airE`), and the phone gave build 132's numbers to the last digit. So that form was not the cause. The helpers stay as build 131 had them, because the struct form was also slower.
- **The second reading:** the fault sits at the flaps' spars. Their links are the only data that build 132 changed for the kernels with contact code (`sweep`, `grad`, `startG`, `lineG`, built with `override TOUCH` true): a spar's kind word carried the flap's bits, and `linkE` and `addLink` tested `(lk.w & 15u) == 0u`. The kernels without contact code test the same word right. Why the phone's GPU reads it wrong in the larger kernels is not known.
- **The change:** `proc/frame.js` keeps the kind word plain (0 a stick, 1 a tie) and makes `St.flapWord`, a word for each stick: 0, or for a spar its root end at bit 0 and its row in the spars' table, plus 1, from bit 1. `particle/engine.js` puts the words into `sqr` after the squares (4 a vec4), and the spars' rows after them. `flapEnds(k, e0)` reads the word and the row there, in `particle/frame.wgsl` and in `render/draw.wgsl` (`cam.a.z` and `cam.a.w` give the two starts). `linkE` and `addLink` test `lk.w == 0u` again. A diff against `fbf_sources_b131.zip` shows that the step's shader differs only by the three new vec4s of `Step`, `flapEnds` and `bendsOf` in `glue0` and `marks`, the summary's sixth vec4 and `adn[9]`.
- **The second run of the contacts** (`test/accept.js`, `touchCheck(G, det, alt)` and `noFlaps`): when the contact check is wrong, the accept test runs the same 8 slots on the same frame with no spar marked as a flap, and adds that run's line to the contacts' line. Read it so: if that run is right, the fault sits in the flaps' path of `glue0` and `marks`. If it is wrong too, the fault sits in what else changed since build 131: the step's longer inputs (`Step`, 160 bytes), the summary (`sum2` with `adn`), or the longer `sqr`. In that case build variants of the engine inside the check (a shader source with one of those parts as build 131 had it) and compare them on the phone in one run, with no more guesses.
- **A lesson for each build:** a change in a step kernel's code or in the data it reads is not safe until the phone's accept test passes, even when the software GPU agrees to the last digit. Keep such changes small, one a build, and say in the report that the phone decides.
- **Its tests:** the parse check (33 of 33 scripts, 46 source files), the unit tests (41 of 41), the short test on the software GPU (PASS in 47 s, with build 132's numbers), the second run forced once there (right), and a real pointer's pull in the page (the strips to 3.00 and -3.00 degrees, no warm color on the bent spars).
- **On the phone** (two runs): the reading held. "Where the work stands" above has the numbers.

## Build 133: what stays from it

- **The touch cycle** (`proc/keeper.js`): with a glide in the world, K[1] goes 0, 1, 2, 3 and then stays 3. The status line says "then the glides". (Tony's call A at build 132.)
- **The accept test and touches** (`proc/main.js`): the pointer and key handlers return while `G.testing` is set. In build 132's first run the flown glide left the CPU step's path between 3 s and 6 s. The step repeats exactly, so an input changed it: a finger can take a flap while the test flies a glide. Build 133's two runs stood on the path.
- **The air's helpers** are build 131's (`airC`, `airD`, `airE`).

## Build 132: the flaps bend, and a touch flies the glide

Spec 6 ("The flaps bend"), 9.3 ("As built at build 132") and 5.7 ("The flaps in the step") hold the rules and the numbers. This section is the map of the code.

- **The mechanism:** a strip's two spars carry it, and its crease is the trailing stick. A flap's angle turns each spar's rest direction at its root end about the crease. The glue at the root then pulls the strip to its angle, and the ties keep their lengths. The lattice needs no change, because its panels stand on the joints.
- **The table** (`proc/frame.js`'s `make`, `St.flap` and `St.flapOf`): each spar's stick, its root end (0 or 1), its root and tip joints, the crease's unit axis (square to the spar, the mean over the strips that share it) and its group. The groups (`FBF.FLAP.groups`): 0 the wing left of the frame's balance point, 1 the wing right of it, 2 the tail, 3 the fins, 4 the wing's one spar on the balance point's line, which takes the mean of the wing's two angles. From build 134 each stick has a flap word (`St.flapWord`): 0, or for a spar its root end at bit 0 and its row in the table, plus 1, from bit 1. The link's kind word stays plain. (Builds 132 and 133 kept the bits in the kind word, under a mask of 15: see build 134's section.)
- **The step's inputs** (`LAYOUT.step` is 40 words): words 28 to 37 hold, for each group, cos a - 1 and sin a (`FBF.FLAP.words` in `shared/consts.js`, used by the keeper, the draw and the CPU step). Words of 0 leave every strip flat, so every test that fills a slot with zeros keeps its numbers.
- **On the CPU step** (`test/cpu_step.js`): `setFlap(O, a)` fills `O.er`, each stick end's rest direction for the slot (6 numbers a stick). `bends` and `glueRest` take it. `step` reads `inp.flap`, the four surfaces' angles in rad, or none.
- **On the GPU** (`particle/frame.wgsl`): `flapEnds(w, e0)` gives the two ends' rest directions. `glue0` and `marks` call it, and `bendsOf` takes its result. The flaps sit in `sqr` after the squares (`SQ * nQ()` on), because `glue0` and `marks` bind 8 buffers already: first a flap word for each stick, 4 a vec4, then a vec4 a spar (the axis's bits and the group). `Step` has three more vec4s: `fa`, `fb`, `fm`.
- **The summary** (`LAYOUT.sum` is 24 words): words 20 to 23 carry the body frame's turn at the slot's start while the air acts (`airB` keeps it in `adn[9]`, `sum2` copies it), and zeros with no air. A snapshot is version 13: the keeper's 20 numbers and the longer summary.
- **The keeper** (`proc/keeper.js`): K[11..14] each surface's angle as the steps take it, K[15..18] each finger's pull, K[19] the held surfaces. `flaps(K, c, live)` takes the step's controls (`I.c` from `proc/inputs.js`), gives a wing side with no finger the other side's pull mirrored, and moves each angle toward its target at `FLAP.rate`. A pull counts only while the air acts. A throw, a glide's start and home set the strips flat.
- **The input log** (`proc/inputs.js`): kind 3 is a control (the surface, the pull, held or released). `forStep` puts the step's controls into `I.c`. `place` makes room in step order, and a full log drops the older half of what the steps have read. `pushFrom` takes its number from a typed array: on the frame path no number crosses a call (the allocation test showed 16 bytes a frame when one did).
- **The touch** (`proc/touch.js`, new): `make(St)` keeps a handle at the middle of each spar. `down` finds each surface's nearest handle on the screen from the newest summary and the newest view (`F.nav.vp`, `F.nav.eye`), takes the nearest free surface in reach, and sets the pull's way on the screen (flipped when the view is from the front). `move` turns the travel into the pull, by its square. `up` releases. `flush` runs once a frame before the steps and sends each changed pull. `proc/main.js` wires the pointer events: in a glide a touch first tries to take a surface, and only a touch that takes none goes to the logic.
- **The draw** (`render/draw.wgsl`, `render/render.js`): `Cam` is 144 bytes now (the blend and the break bend, where the flaps start in `sqr` and the vec4s of the sticks' flap words, the flaps' angles as the step takes them, the eye). `flapEnds` there gives a spar its true rest direction, so a bent flap keeps its ink color, and only a true bend warms it. The ground's lines are a line list (`vsL`, `fsL`), drawn after the ground's two triangles and before the tree, with no depth test. The world's vertices are 9 floats again.
- **The meter** (`proc/perf.js`): `P.dr` holds the draw's own pass from each answer (`FN.ansDraw`), and the overlay shows it beside the GPU's time.
- **The accept test** (`test/accept.js`):
  - `airCheck` bends the flaps in its 4 slots (0.5, -0.3, 0.4 and -0.5 degrees a slot), so the places and the objective check the rest directions. One slot more jumps every flap to 20 degrees and compares only the objective at the start's points.
  - The throws' part flies a fifth item, the flown glide: a glide again, with the wing's left edge pulled 6 degrees down from slot 120 to slot 360 as controls in the input log. It reads the body frame's roll and heading at slots 360 and 720 from the summaries and compares them with `EXPECT.flown` (the CPU step's flight: `node tools/cpu_glide.js 'big daddy' 6 slot=360 pull=0:6:1:3`, about a minute). `checks.flown` fails the test when they part.
  - The pace line gives the draw's own pass. The profile gives each of the air's kernels alone.
- **The play-feel numbers** (`FBF.FLAP`, Claude's until Tony flies them): the limit 20 degrees, the rate 60 degrees a second of game time, the full angle at a travel of 25% of the screen's short side with the angle as the square of the travel, and the reach 12% of the short side.
- **What the CPU step showed** (spec 6 has the numbers): a flap may move 240 degrees a second before its glue is near its break, and it breaks at 480. The tail's strips are strong: 3 degrees hold the big daddy at its stall. A wing pull of 6 degrees banks it 9 degrees and turns it 28 degrees in 5 s.
- **The flown glide through the page's own loop** (a scratch driver on the software GPU, 19 minutes): the left strips reached 6.00 degrees and the right strips -6.00. At 3 s the plane was banked 5.90 degrees and its nose 12.37 degrees to the right (the CPU step: 5.89 and 12.37), and at 6 s 0.86 and 27.65 (0.85 and 27.64). The catch held it after 1555 slots: 12.91 s of game time, 39.55 m ahead, 17.07 m to the side, nothing broken.
- **A real pointer in the page** (a scratch driver on the software GPU): a pointer down on the wing's left strips took surface 0, a travel of 40 px down gave a pull of 3.00 degrees, the keeper moved the strips to 3.00 and -3.00, and the release took them back to 0. A picture of that frame showed the ground's lines as lines, and no warm color on the bent spars.
- **On the phone:** "Where the work stands" above has build 132's results. The mechanism, the table, the inputs, the keeper, the touch and the draw stay as this section says. Build 133 took back only `airOf`.

## Build 131: the air on the GPU, and the first glide

`fold-build-fly_b131.html` is build 130 with the air's kernels in the step and a glide as the fourth touch (Tony's call A). The three throws stay, with no air in them.

- **The glide:** after the three throws, a touch at home sets the big daddy at its rigid trim, its balance point 10 m over the ground above home. It flies with gravity, the air and no input until the catch holds it, and a touch then brings it home.
  - The keeper (`proc/keeper.js`): `K[1]` runs 0 to 3 (barely, solid, fast, the glide) when the world's numbers hold a glide (`Wn.glide`, from `proc/air.js`'s `start`). The glide's touch writes a set into the step's inputs: kind 4 at word 11, the trim's velocity at words 8 to 10, and the pose at words 20 to 26. Word 1 is 1 while the air acts: from the set until the keeper sees the stop.
  - `particle/frame.wgsl`'s `pre` takes the set: every joint at the pose (the turn `S.pq`, the shift `S.pc`) and at the velocity, its history as if it had always moved so, its turn the pose's.
  - The big daddy's rigid trim: 6.40 degrees of attack, 3.515 m/s, sink 0.760 m/s, 1 in 4.51. `world.js`'s `glide` (10 m) is the scene's number.
- **The air's tables** (`proc/air.js`'s `make(B, St)`, made once at the page's start, about 0.3 s on a desktop):
  - `ast`: each panel in 10 vec4s (its square's four joints, its control point's weights on them, its bound vortex's middle's, its design points and vectors, its numbers and flags), each joint's list (its panels' corners, its sticks, its covering squares), and each covering square.
  - `mx`: for each pair of panels, the wash of one's horseshoe at the other's bound vortex (xyz) and the solved form (w). The solved form is the inverse of the lattice's matrix, a solve for each unit vector.
- **The air's kernels** (`particle/frame.wgsl`, the last section; `test/cpu_air.js` is their reference):
  1. `airA`, `airB`: the body frame and the rigid motion, from sums about joint 0's place and velocity (Horn's fit, as the step's own).
  2. `airP`: each panel's normal, own speed, right side and attached share.
  3. `airG`: the circulations, the solved form's row times the right sides.
  4. `airK`: the Kutta-Joukowski force with every panel's wash.
  5. `airF`: each panel's force and its damping.
  6. `airJ`: each joint's force and damping block, into `yb` (3 vec4s a joint after the coarse correction's contacts: `yair`).
  - `adn` holds the slot's numbers: the frame in 10 vec4s, then 8 vec4s a panel. A kernel reads the other panels only in the vec4s that a kernel before it wrote.
  - The engine (`particle/engine.js`) keeps the seven dispatches in `E.airList`, apart from the step's list. `recordSteps` puts them after `pre` in each step whose input word 1 is 1. A step without the air records none of them.
  - The constants ride in every dispatch's numbers: the air's density (`D.c.w`), its viscosity (`D.e.z`) and the flat plate's coefficient (`D.e.w`).
- **The air in the step:** `slotMove` (the contacts' search) and `predict` add the force over the joint's mass to the pull. `predict` then writes, for the solve, the move from y to xh (the place where the joint keeps its speed) beside the block. `sweep`, `grad`, `startG` and `lineG` add the damping: `airC`, `airD` and `airE` near the slot's header helpers. A held plane and a step without the air get zero blocks.
- **The shader's own arctangent** (`atanA`, `atanP`): two halvings of the angle and a series, from sums, products, quotients and square roots. The shader language lets a GPU's own atan miss by 4096 units in the last place, and the stall blend takes the angle.
- **The camera** (`proc/nav.js`, a stand-in until M3's): in a glide (`fn[FN.follow]`) the view follows the plane from 4 m off and 1.9 m up, its target led by the plane's move over the smoothing's 0.4 s. A move of the plane of more than 2 m between two frames is a set, and the view cuts. The stand-in ground (`render/render.js`, `render/draw.wgsl`) reaches 80 m ahead and carries lines a meter apart.
- **The accept test** (`test/accept.js`):
  - `airCheck` (in the short run and the whole test): the glide's set against the CPU's pose. Then 4 slots from the CPU step's state at the glide's start with a spin: the air's chain against `cpuAir.forces` (the frame, the rigid motion, each joint's force and block), the slot's objective against the CPU step's (at the start's points and along the first coarse correction), the places against the CPU step with the GPU's own forces (all but 1% of the joints within 5 µm, the contact check's rule), and the GPU twice.
  - The throws' part runs the glide as its fourth item and prints its path from the summaries: the time in the air, the way ahead, to the side and down, the speed, the sink and the glide after its first 2 s, beside the rigid trim.
  - The step's profile times the air's chain (the test engine carries the air's tables).
- **A finding: a light joint's step in f32.** With the air's push, the GPU ends up to 2.0 µm from the CPU step on the same path with the same forces (0.08 µm with no air). The air pushes the strips' light joints millimeters in a slot across their sticks, and a joint's own Newton step in f32 rounds such a move by micrometers. Spec 5.7 holds the measurements.
- **Its tests:** the parse check (32 of 32 scripts, 45 source files), the unit tests (36 of 36: two new, the air's tables and the keeper's glide), and the short test on the software GPU (PASS in 45 s). The air's check there: each joint's force within 0.064 µN of the CPU's (3.3e-6 of the largest), the objective within 1.4e-6, the farthest joint 2.043 µm, no joint past 5 µm, the same path in 4 of 4 slots.
- **The big daddy's glide on the CPU step** (`node tools/cpu_glide.js 'big daddy' 13`, 2.5 minutes): it settles within 4 s at 3.411 m/s, sink 0.717 m/s and 6.44 degrees of attack, 1 in 4.65. It flies straight, bends 9.3 mm from its design shape, and breaks nothing. A roll kick of 0.5 rad/s is gone in about 5 s (heading 1.4 degrees off). A yaw kick swings the heading 21 degrees, the roll follows by about 6 degrees and returns, and every rate is gone in about 8 s.
- **The glide through the page's own loop** (scratch drivers on the software GPU): the set and 275 slots from 10 m (after 2.25 s: 3.397 m/s, sink 0.725 m/s and 1.590 m down, against the CPU step's 3.398, 0.725 and 1.584, with 1 mm to the side), and from a start 0.6 m up the catch, the stop, the accept test's glide line and the way home. The whole glide from 10 m (1600 slots) is for Tony's phone: the software GPU takes 0.7 s a slot.
- **On the phone:** "Where the work stands" above has build 131's results.

## The air: what is not built yet

- **A mended panel's way back.** Lost paper leaves the lattice from build 136. A mended or grown panel's way back into the solved form comes with the repairs: it needs the panel's row and column of the lattice's own matrix (`model.A` on the CPU).
- **The pieces.** A panel on a part that left the plane still counts as the plane's (the next build).
- **A loose square's own air.** Its flutter (spec 5.4).
- **The air in the throws.** The keeper turns the air on only in the glide.
- **The wind.** The step's inputs carry a wind (words 16 to 18), zero for now. Section 4's wind field is not ported.
- **The props** and their wash.
- **The trims.** The flaps bend from build 132, and no trim moves them yet (spec 9.4).

## M1's leftovers: Tony's notes at build 129

These wait until after the flight (Tony's call 1A). `docs/record/FBF_handoff_b129.md` has the same text.

### The whip

Tony: "That whip should spin the first stick after contact breaking both ends."

- **The reading at build 129 (Claude's):** the arm stops the wing at one point, and the wing beyond swings around the arm. Within a few milliseconds, the joints near the arm bend past the break bend (0.029 rad, 1.64 degrees), so many glued ends break there. Claude placed the cure in the break tuning, after flight.
- **What Tony's note changes:** it sets the target. The stick at the contact spins, both of its glued ends break, and that cut frees the wing beyond in one piece. So the whip decides where the wing breaks, and only the stick at the contact breaks there. This is 5.3 test 1, and it also starts test 3.
- **The reading to confirm:** "the first stick after contact" is the stick that the arm meets, on the leading edge.
- **The little box today** (build 129, the CPU step, `node tools/wing_breaks.js 'little box' 10`, 13 s):
  - 638 glued ends break, 487 of them in the wings.
  - Of the wings' breaks, 225 come within 2 ms of the first contact, 188 more within 5 ms, and 46 more within 10 ms.
  - 453 come while their joint still holds to the body by whole sticks.
  - The median break lies 7.2 cm along the span from the arm, and 90% lie within 22.8 cm. The half span is 56.6 cm, and the arms meet the wings at 41.4 and 32.4 cm from the middle.
- **A rough scale:** at 10 m/s, a point of the wing 20 cm past the arm moves 2 cm in 2 ms. If that point kept its speed, the wing beyond would turn about 0.1 rad about the arm in that time, more than three times the break bend. So unless one joint breaks first and frees the rest, the turn spreads over several joints.
- **The cause of the spread is not yet measured.** Four candidates, none tested:
  1. The breaks come at the end of each slot (5.2). Within a slot, a joint past its break bend still holds, so its neighbors take load in the same slot, and several ends break together.
  2. A cracked stick still pushes (5.2, Tony's call 2A at build 112). So the stop still reaches the wing beyond through cracked sticks.
  3. The glue stiffens at the hit's rates (the four relaxations of build 124). At the same break bend, the glue holds up to 2.48 times its slow moment in the shortest slots. So a joint passes a harder stop to its neighbors before it breaks.
  4. The break bend is small: 0.029 rad, from the glue's strength of 2 MPa, a play-feel number (Tony at build 120). With a larger break bend, fewer joints take the turn.
- **The study comes first, on the little box:**
  1. Measure the order of the first breaks at each arm, and whether the load on the wing beyond drops when the first ends break.
  2. Test each candidate in a scratch copy of the CPU step, one at a time, against the counts above. `node tools/cpu_throw.js 'little box' 10 900 STRENGTH` already varies the glue's strength (candidate 4).
  3. Bring the findings to Tony as a call before any build changes the breaks.


### The pieces

Tony: "The pieces need tracking, especially squares we can put a flutter on. But to clarify: pieces could mean both loose sticks or a wing and engine cut off. The slice of the boss sword destroys an engine and the ranks beside it, and we have a progression based amount of recovery chance built on this physics engine later. So large segments that aren't recovered can fall out of the sim as they fall out of view, and we can replace them with a static item to fall to the terrain or omit that, the game isn't about picking up the pieces, that's a stretch goal."

The spec now records these notes (5.4, 10.2, 12 and Appendix A):

- A piece is any part that a break frees: a loose stick, a loose square, or a large segment, such as a wing or an engine cut off. Each piece is tracked, and a loose square is tracked so the air can make it flutter.
- A large piece that is not recovered leaves the simulation when it leaves the view. A static item may replace it and fall to the terrain, or nothing replaces it. Before this note, it fell as one rigid chunk and stopped, and when the player landed by it, the spider dismantled it into bundles for the stock.
- Collecting the pieces is a stretch goal, so the spider's bundles wait (10.2).
- The final boss's sword (12) destroys an engine and the ranks beside it in one slice.
- Later, a chance to recover a piece sits on this engine, and the chance grows with progression. Today the ways back are the spider's catch and reel (10.2) and the grapple (11.6).

Tony's call 2A (2026-12-11) settles the loose bits: a loose stick or square stays in the GPU engine as a small live piece (spec 5.4).

## The calls

No design question is open. Tony answered the order at build 135: "A", "B. The hamster moving.", "Both" (see "Where the work stands").

Stand-ins that the next builds must name in their reports: which piece is the plane while there are no props, and what flies a part that left ("The pieces: notes for the next build").

Two readings still wait for Tony's word (spec Appendix B). Do not build on them before he confirms them:

1. The parts' pace: each change of the structure is one part, lost or added one at a time (5.4).
2. The spider's transfer: she moves a part from the good wing's tip only when the stock cannot mend the break (9.1).

A call for M9, noted in spec 9.3: which number of the air the edge stripe's ripple reads (a panel's stalled share, its load, or its change from slot to slot).

## How a build ships

1. Set the new build in `FBF.BUILD` in `shared/build.js` (its id, title and date), and the build number in the headers of `build.py` and `test/browser.js`.
2. `python3 -I build.py bNNN` writes `build/fold-build-fly_bNNN.html` and parse-checks it.
3. `node tools/parse_check.js build/fold-build-fly_bNNN.html .` checks the tree's own comments too.
4. `node test/unit.js`, then `node test/browser.js build/fold-build-fly_bNNN.html short` (about 70 s). The half-hour `quick` run is not for each build (Tony at build 125).
5. When the frame changes: `node tools/export_live.js live.json`, then `python3 -I tools/frame_lab.py live.json ngs=2 refs=test/ref`, then the frame's numbers in `test/unit.js` and `EXPECT` in `test/accept.js` (the unit tests measure the ring and the spin again).
6. Update the spec: the build's lines in their section, and the plan's line in 16. Write `docs/FBF_handoff_bNNN.md`, and move the old handoff to `docs/record/`.
7. Copy the HTML out of the tree. Zip the sources as `fbf_sources_bNNN.zip`: `build.py`, `docs`, `particle`, `port`, `proc`, `render`, `shared`, `shell.html`, `test` and `tools`, with no `build/` folder.
8. Send both files as downloads, never as a published page. Put the report in the final reply, after the files.
9. Tony runs each build's accept test twice without closing the page, and he pastes both reports. When they come, add the build's phone line to 5.7, after build 131's lines.

## Tony's calls so far on the new code

- The engine (2026-12-08): "a physics webgpu and a renderer, intermediated by an input and processing layer that deals with the overworld, input, and navigation." And: "This isn't a shooter, a little delay is fine."
- **1A:** one GPU device for the particle engine and the renderer. The renderer reads the particle engine's buffers directly, and only small summaries go to the CPU.
- **2A:** the processing layer and the GPU device live on the page's thread, with no worker.
- The target stays Chrome on his Galaxy S20 Ultra (he opens the downloaded file in Chrome: a `content:` page, and lately in the Claude app's own page: `about:`), and desktop Chrome.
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
- **The catch (at build 119):** "We should catch the plane before it hits the ground, the tail hits and falling are adding noise in our impact break test." Then "A": catch and hold. In a throw, the first slot whose move reaches the ground holds the plane where it is, still, until the next touch takes it home (build 120).
- **The glue's strength (at build 120):** "Hold up. You're finding like glue specs. They're listing best case. For our purposes assume the glue was a little cold and didn't bond well. Glue strength will end up a feel tuning. continue as you were, but this one will need adjusting for final feel once we have more of the game done." So the strength is a play-feel number below a datasheet's best case (2 MPa).
- **The order and the glue (at build 121):** "1. A. 2. A. 3. A." 1A: the solve's convergence in a hit comes next (build 122), before hot glue's two ways to break. 2A: hot glue's loss spread over four relaxations, one a decade from 1 Hz to 1 kHz. 3A: the bend test, so a glued end breaks at the same bend at any rate (build 124).
- **The prototyping (at build 121):** "We can do the prototyping on the smaller planes and save the big sim for me on the actual gpu." So the studies run on the smaller stages of the grow generator ('one prop', 'little box'), and the big daddy's full throws run on his phone.
- **The margin (at build 122):** "1. A." One margin (2 mm) a slot stays, as built.
- **The phone's two failures (at build 122):** on the contact check's bound, "What are we even talking about here? Is this something that matters?" It changes nothing in the game, so the fix is a test detail (a count of far joints). On the pacer: "A." The faster rate is judged by its own load, and the headroom goes from 0.4 to 0.8.
- **The logic's lag (at build 123):** "1. A." The lag comes from the pacer's slowest rate: two frames of steps at 24 fps, so 6.
- **The tests (at build 125):** "You need shorter tests dude." Claude's check on the software GPU is the short run (about 90 s): the GPU against the CPU step only. The phone runs the whole test.
- **The speed work (at build 125):** "A." It stays after the pieces. Until then the pace check may fail on a warm phone, and Claude reads it against the GPU's time a step.
- **The ladder's slower rate (at build 126):** "A." It slows only the draw: the steps go on every refresh.
- **The paper's grip (at build 128):** "A. A" (read as A). A paper edge lets go at the glue's grip, 30 J/m^2 from its strength, thickness and stiffness (strength^2 t / 2E), the same on the stick and on the paper, so it follows the glue's feel strength. The paper's own splitting (20 J/m^2) goes. Build 129.
- **The wing's carnage (at build 127):** "it looks like the whole disconnected wing blows to pieces. It's meant to just crack off with only local carnage." Then: "don't get too excited yet. I can't rotate it to see what's up really. We can tune the flavors later after we are flying around." The study is in the spec (5.7, where the wing breaks).
- **The wing's shattering (at build 128):** "I think the sticks/joints break when they move relative to their last position rather than with their neighbors." The bend test already compares each end with its own joint (its neighbors). The study points at the wing's whip around the arm (the spec's finding). Tony also asked where the plan stands, to fly sooner. Claude asked at build 129: close M1 there and go to the air, or finish M1 first.
- **The phone, the whip and the pieces (at build 129):** build 129 passed both runs. On the whip: "That whip should spin the first stick after contact breaking both ends." On the pieces: "The pieces need tracking, especially squares we can put a flutter on." The full quote sits above and in 5.4. Then: "Offload us for fresh context." `docs/record/FBF_handoff_b129.md` is that offload.
- **After build 129 (2026-12-11), the order and the loose bits:** "1. A. 2. A." 1A: M1 closes for now, and the air (M2) comes next with M3's controls and camera, so Tony can fly. The whip, the pieces and the speed return later. 2A: a loose stick or square stays in the GPU engine as a small live piece, so the plane's own air makes a loose square flutter.
- **The parts and the flaps (the same message):** "The parts stay simulating cleanly and are lost the same rate they are added. One at a time. We are meant to grow from the small plane to the big plane and heal damage o e stick and square at a time to expand from small to big, to refill the large structure. The parts will be transfered from good wingtip to broken wing to stabilize the craft while the player reaches in and tugs the edge of the paper, such that any edge is a flap pulled by the plater swipe, which is meant to lay one square past the primary frame with spars as needed. This needs to be smooth and asymmetry accounted by a visible trim effect. Ask clarifying questions about the control design, it should be in the spec."
- **The control design (2026-12-11):** "1.Stretch trailing squares a half length of control surface, Ling and mirror them across current center of gravity. 2. Trailing edges. 3.B. In the final graphics the crease and deflection will be visually amplified. The wing will look like a unit until it breaks into squares. Stress will be apparent on wings as the pull against the frame darkens the ink strike of the frame through the paper." So a flap is a strip of paper half a stick long past each trailing stick, on trailing edges only. 3B: the air comes first, on the little box, before the camera. The spec holds the readings (4.1, 8.3, 9.3).
- **The lattice's mesh and the small stages (2026-12-11):** "1. A 2. A". 1A: the mesh with one panel a square. 2A: the two small stages take a tailplane 2 squares wider a side, the little box a nose 1 bay longer in its rule's reach, and the one prop a keel 2 squares longer.
- **The first glide (2026-12-11):** "A". In build 131 a fourth touch starts a glide: the big daddy starts 10 m up at its trim and glides with no input until the catch, and the camera follows it. The three throws stay.
- **Slower time (at build 130):** "Even slower time is fine. We will have camera zooms later." He answered the report's line on the step's time (past about 13.9 ms a step, the game runs slow at 30 fps). So game time may fall under its target for now, and the speed work keeps its place after the air. The reading: the camera's zooms will later frame the slow moments.
- **The link and the final lines (at build 131):** "1. A. Link. Sorry. Yes." The flaps are linked, and linked flaps mirror each other across the current balance point: one finger on a wing's trailing edge rolls the plane. "2. The final lines will have a jitter amplitude reading thing to ripple large control surface edge stripe draws under aero turbulence." So the visible trim effect is a part of the final look: the drawn stripe along a large control surface's edge ripples, and the ripple's amplitude reads the air's turbulence there (spec 9.3, for M9).
- **The red sticks and the touch cycle (at build 132):** "A. These are turning all red. That doesn't appear to be the desired effect." A: after a glide, home offers the glide again, and the three throws stay in the accept test. The red sticks were breaks: build 132's sweep went wrong on the phone in slots with contacts (spec 5.7).
- **The tuning flights (at build 132):** "So a double tap on the plane should cut that cell rank through the chord. I want to tune the baked in trim and breakage reaction and repairs and spider repairs mechanics some while we cruise with no ground to hit. Basically don't forget the passive trims for flyability."
- **The cut (at build 133):** "A." Every stick that crosses the chordwise plane through the tapped place snaps, and its paper lets go. The part beyond the cut comes off as one piece.
- **Build 134's reports (2026-12-11):** two reports and no words. The agreed order then led to build 135, the cruise.
- **The order (at build 135):** "A", then "B. The hamster moving.", then "Both". A: the pieces and the double tap's cut come next. B: the auto trim against a weight, and the weight is the hamster as he moves. Both: the auto trim works against the damage and against that weight.

## The record

`docs/record/` holds each build's handoff since build 80, and `FBF_history_b70_b79.md`. The ones for the new code:

- `FBF_handoff_b99.md`: the step (spec 5.7) and its GPU form.
- `FBF_handoff_b100.md`: the one compute pass a frame. `FBF_handoff_b101.md`: the cycle's workgroups. `FBF_handoff_b102.md`: the sweep's lanes.
- `FBF_handoff_b103.md`: the glue's loss. `FBF_handoff_b104.md`: the contacts, the world and the three throws. `FBF_handoff_b105.md`: the step's speed with contacts (the kernel pairs and the cycle's batch). `FBF_handoff_b106.md`: the resting plane's fix (the fit from the joints' moves).
- `FBF_handoff_b107.md`: the breaks as build 107 shipped them. `FBF_handoff_b108.md`: the breaks with build 108's fix and the proofs' numbers. `FBF_handoff_b109.md`: the contact check bounded by the GPU's own corrections (call 2A) and why the phone's slot 3 parted.
- `FBF_handoff_b110.md`: the paper's tear and the phone's runs at build 109. `FBF_handoff_b111.md`: the paper's peel (its energy, the pull across an edge, the angle, the ties' shares, the squares' table) and the CPU step's throws with it. `FBF_handoff_b112.md`: the paper's outside (how each square finds it), the end of the tear, and the pull in the sticks before the glue's grip.
- `FBF_handoff_b113.md`: the glue's grip and the push-only cracked ends. `FBF_handoff_b114.md`: the friction in the rigid stop (why build 113's plane slid) and the levels after a crash. `FBF_handoff_b115.md`: the coarse levels of each slot's own step and the proofs with them. `FBF_handoff_b116.md`: the slack stick's drawing and its check on the GPU. `FBF_handoff_b117.md`: the frame's numbers (the frame logic allocates nothing).
- `FBF_handoff_b118.md`: the paper's pull only, and the study of the hit's solve at build 117. `FBF_handoff_b119.md`: BDF2 in every slot (the levels' weights, the pressed points' stop, the restart after substeps, the glue's own history, the kick, the GPU's exact fit). `FBF_handoff_b120.md`: the catch before the ground.
- `FBF_handoff_b121.md`: hot glue as a standard solid (its sources, the findings on the throws, the loss at an impact's rates and the break test). `FBF_handoff_b122.md`: the impact's slots that follow the hit (the rule, the restarts, the levels' 8 kinds). `FBF_handoff_b123.md`: the pacer's way back and the contact check's places (with the measurements behind the count of far joints).
- `FBF_handoff_b124.md`: hot glue's four relaxations and the bend test (the formulas, the GPU's layout, the numbers on the CPU step and the software GPU). `FBF_handoff_b125.md`: the logic's lag from the pacer's slowest rate (the gate's model and its unit check). `FBF_handoff_b126.md`: the glue's springs once a slot and the short test (with the phone's build 124 report). `FBF_handoff_b127.md`: the steps on every refresh. `FBF_handoff_b128.md`: a broken end's tack and the sever.
- `FBF_handoff_b129.md`: the paper's grip from the glue's, Tony's notes on the whip and the pieces, the offload, and the state after it (the calls, the lattice's finding, the new files).
- `FBF_handoff_b130.md`: the frames with the flaps' strips in the page (a square's free edge on the CPU and the GPU, the ties' shares at rest, the references again), and the plan for build 131 as it stood.
- `FBF_handoff_b131.md`: the air on the GPU as build 131 shipped it, with the calls that waited then.
- `FBF_handoff_b132.md`: the flaps' bend and the touch as build 132 shipped them, with `airOf` still in the step and the question on the touch cycle.
- `FBF_handoff_b133.md`: build 133 as it shipped, with the first reading of the phone's fault (the air's block in the sweep) before the phone refuted it.
- `FBF_handoff_b134.md`: build 134 as it shipped, before its phone runs, with the plan for the cruise as it stood.
- `FBF_handoff_b135.md`: build 135 as it shipped, with the question on the order (A or B) before Tony's answer.
- `docs/FBF_handoff_restart.md`: the brief for the restart after build 94 (the port map and the lessons of the old code).

## The lab tools (node and Python, not game code)

- `python3 -I tools/frame_lab.py live.json [checks]`: the step with large turns, hot glue's standard solid and the contacts. ngs=K picks the game's solve with K rounds, and its slots (BDF2 in every slot, an impact's slots h / 2^j, the restart, the pressed points, the glue's flow). Without it the lab runs the reference, where int=bdf2|euler,NEWTON[,ls] picks the integrator, the Newton steps and the line search, and solve=exact|mg:K the linear solve. loss=T:F sets the glue's loss tangent at its peak and the peak's frequency (Hz), and cap=K the coarse correction's contacts. Checks: spin, spin:RATE, ring:MM, hit:SPEED, and in the world throw:SPEED, drop:H and slide:SPEED. refs=DIR writes the CPU step's references (`ngs=2 refs=DIR` for test/ref).
- `python3 -I tools/frame_lab.py live.json ngs=2 refs=test/ref`: also prints the levels' lambdas for `test/unit.js` (build 124).
- `python3 -I tools/solver_lab.py live.json [ways]`: the frame model with turns and the ways to solve its linear system.
- `node tools/export_live.js live.json`: the big daddy's frame (`plane('big daddy')` from build 130, each tie at its share with no break) and M1's world out to JSON for the Python labs.
- `node tools/b94_ref.js out.json`: build 94's big daddy from `port/b94/`.
- `node tools/b94_places.js`: each grown stage's place in build 94, for `test/b94_frames.js`'s PLACED.
- `node tools/cpu_throw.js ['little box'] [SPEED] [SLOTS] [STRENGTH]`: the CPU step's throw of one stage as the game's loop runs it, with the breaks by part and the pieces. The studies run on the smaller stages (Tony at build 121).
- `node tools/wing_breaks.js ['little box'] [SPEED]`: where and when a throw's glued ends break, on the CPU step: each break's game time after the first contact, its distance along the span from the arm it met, and whether its joint still held to the body. Build 128's carnage study, kept for the whip's study (13 s on the little box).
- `node test/browser.js build/fold-build-fly_bNNN.html short`: the short run on the software GPU (build 126), about 90 s: Claude's check before a build ships. `quick` runs the whole test but the throws (about half an hour).
- `node tools/air_balance.js ['little box' ...] [nose=N] [keel=N] [tail=+N]`: each stage's lift and static margin on build 94's mesh and on the squares' mesh, bare and with the strips, and the place that the generator's rule picks. The study behind `plane()`.
- `node tools/solved_form.js ['big daddy']`: f32 against f64 as 1 to 250 panels leave the lattice's solved form the GPU's way (build 136).
- `node tools/cpu_glide.js ['little box'] [SECONDS] [kick=roll|pitch|yaw] [dv=M/S] [slot=N] [old] [pull=SURFACE:DEGREES:FROM:TO,...]`: a stage's glide on the CPU step with the air, from its rigid trim (`proc/air.js`'s `trim`). `old` flies build 94's frame (`test/b94_frames.js`). `pull` (build 132) pulls a surface through the keeper's own control: 0 the wing's left, 1 its right, 2 the tail, 3 the fins. The big daddy takes 90 ms a slot.

## Working agreements (Tony's rules)

- Tony makes every design call. Ask explicit A/B questions with one recommendation, and keep them few.
- Ask before adding any setting or knob. Physical constants come from sources. Play-feel numbers are Claude's to choose, and the report lists them. The glue's strength (2 MPa) is a feel number.
- Fix the mechanism, with no crutches. Derive behavior from the physics. Keep one path per behavior.
- When a new instruction does not fit the current reading, show how the reading drifted before rebuilding anything. Report a measurement that conflicts with the plan as a point to discuss, not as a reason to rewrite the plan.
- One change, one test, one report, unless changes depend on each other and support each other.
- Prototype and study on the small stages ('one prop', 'little box'). The big daddy's full runs (the throws, long flights) are for Tony's phone (Tony at build 121).
- Keep Claude's own checks short: the short run, about 90 s, before a build ships (Tony at build 125).
- Deliver each build as two downloads: the HTML and the zip of the sources. Never a published page.
- Put the report in the final reply, after the files. The writing: short literal words, simple tenses, active voice, no semicolons, no contractions, American spelling, no "-ing" verb forms except as nouns or before a noun, no phrasal verbs, layered explanations, and lists.
- Comments sit at the ends of lines only. The parse check flags a `//` comment that ends in `;`, `{` or `}`. Parse-check every build.
- Do not invent characters, and do not get ahead of Tony on the crew phase.
- Do not suggest a new session. Tony asks for one when he wants it, as at build 129.
- File names use only letters, digits, spaces and `. _ -`.
- Tony works from the Claude mobile app. He tests on his Galaxy S20 Ultra, in Chrome or in the Claude app's own page.
