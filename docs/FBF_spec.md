# Fold & Fly: the game spec, version 2

Written 2026-12-20 at build 202, and brought to build 214 on 2026-12-23. The crew phase's weapons (13) and the crew of eight (11.4) came in on 2026-12-21. Five crew rules (11.4, 13.3, 13.9, 13.12) and the story's premise (13.1) came in on 2026-12-24, and the spider's two scenes and the starts (4.2) on 2026-12-25. Fold & Fly is the game's name. Its former name was FOLD → BUILD → FLY. Version 2 replaces version 1, which was written on 2026-12-02 after build 94 and amended at each build to build 202.

Tony, 2026-12-19: "The spec keeps the current and future dev." So for each system this spec says how it works now at build 214, in short, and then what is still to build. The record of each build left this spec. `FBF_history.md` holds it word for word, with version 1's amendment notes and its list of the calls that later calls replaced. From build 203 on, each build adds its own record there.

## 0. How to read this spec

- Tony makes every design call. Each line here is his call, or a reading of his calls that he can correct. His own words stand in quotes, with the date.
- Read section 1 (his rules) and section 2 (where we stand, and what comes next) first. Then read the sections that the next step names.
- Tags on a heading or a line:
  - **[built]**: the new code has it at build 214.
  - **[b94]**: build 94 has it (`port/b94/`), and the new code does not have it yet. Port the behavior, its tests and its tuned numbers.
  - **[new]**: Tony called it, and no build has it yet.
  - **[later]**: Tony called it for a time after the core.
  - **[Tony's spec]**: it waits for Tony's own spec. Do not invent it.
  - **[Claude]**: Claude's number, order or reading, for Tony to judge.
- The numbers come from Tony's calls, from build 94's tables (now `shared/phys.js` and `shared/consts.js`), or from Claude as play-feel numbers. Each report lists Claude's new numbers.
- The documents:
  - This spec wins over every older document.
  - `FBF_history.md` holds spec version 1 whole, in its own order: its amendment notes, each build's record, the phone's runs, and its Appendix A, the calls that later calls replaced. Its Part 3 holds the record of each build from build 203 on. Read it to trace a call, not to plan.
  - The newest handoff (`FBF_handoff_b214.md` today) holds the code's side of a build: where things are, how to check a build, and the build's known limits. `docs/record/` holds the older handoffs.
  - Tony's two side documents stay as he wrote them: the SKY RATS doc (`sky_rats_bird_enemies_combat.md`) for the birds and the crew phase's combat, and his perf spec (`Airship_Perf_Spec_v1_0.md`). Sections 12 and 15 hold the parts still in force, each with its source.
  - Section 13 is the one home of the crew phase's weapons (Tony, 2026-12-24: "Merge em and put them where they won't be lost."). The weapons doc (the Doc "Mice vs birds: weapons and progression" in the main channel, 2026-12-19 and 2026-12-20) is merged into it and kept as a record in `docs/record/weapons_doc_2026-12-20.md`.
  - The crew file (`FBF_characters.md`) holds the crew's characters and lore, and `crew_cards/` holds a card for each character. This spec holds what the crew do in the game (11, 13).
- Words that this spec uses in one sense:
  - The **matchstick plane** is the one plane of the matchstick phase. It grows from one prop to five props, with its cabin. It has no stages of its own (2.1). A **form** is its shape at one count of engines, with its cabin or without it (9.1). The word is for the code and this spec, not for the player.
  - The **start plane** is the matchstick plane at its smallest, where each flight of the game begins today.
  - The **big daddy** is build 94's five-prop plane. It stays as a lab design.
  - A **slot** is one solve of the step: a step of game time (h, 1/120 s), or a shorter substep in a hit.
  - The **CPU step** (`test/cpu_step.js`) is the step in f64 on the CPU, the reference that the GPU's step stands against.
  - The **accept test** is the page's own test on the phone (15.6).
  - The rest of the game's words: 4.1.

## 1. Tony's rules

These are Tony's working agreements, in one place. The handoffs point here.

**How the work goes**

1. Tony makes every design call. Put each call to him as an explicit A/B question with one recommendation, and ask few. A call goes to him as a question, never as an item in a list of open points.
2. Ask before you add any new setting or knob. Play-feel numbers are Claude's to choose, and the report lists them.
3. Fix the mechanism, with no crutches: no floor, fallback or workaround on top of a broken mechanism. Derive behavior from the physics, not from tables. Keep one path for each behavior.
4. When a new instruction does not fit the current reading, show how the reading drifted before you rebuild anything. A measurement that conflicts with the plan is a point to discuss, not a reason to rewrite the plan.
5. Take his pictures as pictures (his frog, 2026-12-15: "that was what is referred to as a metaphor"). Answer calmly ("Ok calm down man."): at a turn's start, send the reading in a few lines, so he can correct it. Then do one step, and report it. He answers in the middle of a turn.
6. Know the next step from the plan (2026-12-18, 08:32: "If you dont know next steps, it's time to consult the specs and notes against where we stand"). A phone run with no words means: continue with the last report's Next.
7. A note for later is recorded, not built (2026-12-18, after build 198's run: "It might already do this. I'll forget later.").
8. Do not invent characters. Do not get ahead of Tony on the crew phase.
9. Do not suggest a new session. When Tony asks to offload for a clean context, write the handoff and the sources zip (his practice at builds 26, 45, 69, 80, 129, 146 and 197).
10. Keep the analysis lean (build 9: "You're thinking way too hard about this. It was 99% perfect already.").

**The game**

11. It is a crashing and building-back game (2026-12-15: "Don't overthink it, this is a crashing and building back up game ... It's not about stable half planes. It's about excitement."). Do not spend builds on a broken plane's steady flight.
12. A feature that costs GPU time goes in early, so the phone's numbers hold it (2026-12-18, 11:56, on the bird camera's window: "We should do it now, so that it's in for performance metrics").

**Builds and tests**

13. One change, one test, one report, unless changes need each other. Since 2026-12-13 ("Move it along") a build may hold more.
14. Prototype on the small planes or on the CPU step. The big plane's long runs are for the phone.
15. No long GPU test in Claude's workspace [Tony, 2026-12-24, 00:37: "Those gpu tests take you a hundred years. They take me 2 minutes. You're meant to have me return what you need for those tests instead of taking 3 hours. I'm on the clock dude, quit goldbricking."]. Claude runs the unit tests, a few short flights in the lab, the page's start, and pictures of the screen. The phone runs the accept test. The report says what to send back.
16. The accept test is where Tony sees the physics (2026-12-16, 23:00 to 23:14): every check shows on the screen, a slow check as a slideshow ("If a cpu test is super slow, just show me the slideshow"), its flights run at real time with no time dilation (the game keeps its own), live and never recorded, and the test flies the game's current plane, never an outdated one. "We're not here to polish the tests to perfection btw. I just gotta see the crashes."
17. Parse-check every build, each script in the built page. Comments stand at the ends of lines only: twice a `//` in the middle of a line hid the code after it. The parse check flags a `//` comment that ends in `;`, `{` or `}`.
18. Deliver each build as two downloads: the HTML and a sources zip with no `build/` folder. Never a published Claude page. Also push each build to the repository's `main` branch, with the built page as `index.html` at its root, so that Tony's tester opens it on github.io (Tony, 2026-12-22, 08:22: "we're meant to start using that repo and deploying the build as index.html so my tester can get it off github.io easy").
19. File names use letters, digits, spaces and `. _ -` only. Tony works from the Claude mobile app.

**Reports and words**

20. The report goes in the final reply, after the files, with the sections Checks here, On your phone, Next.
21. Plain words and short sentences: simple tenses, active voice, no verbs in -ing (a modifier before a noun is fine), no contractions, no semicolons, no phrasal verbs, no perfect tenses, lists for several items, one term for one thing, American spelling.

## 2. Where we stand, and what comes next

### 2.1 Build 239 against the game

The minimum playable game (Tony, 2026-12-13): "small to big growing plane flies through medium dense woods". The growing plane is there. The woods are not.

**Built** (the new code, builds 95 to 239):
- The live structure (6): joints, sticks, paper and glue, breaks, snaps and overspeed, pieces, the leave off the screen, the join, contacts, and the solver on the GPU.
- The air (7): the vortex lattice on the paper squares, the flaps, each body on its own lattice with the flow between the bodies, and the props' pull.
- Time (8): the game clock at the options' scale, and the hit's eased slow motion.
- The matchstick plane that grows (9.1): from one prop to five props with its cabin, at the spider's pace, with Home, the super build, the takes, the mends, and new dice for each build. The player promotes and demotes it, from one engine to five, as far as the bands and the parts on board allow (b224), and the cabin goes on at the player's rank alone (b219). She goes straight from one size to another, with both sides at once (b220). Its parts come from the player's inventory, and each engine goes up whole once its parts are there (b204). With two and with four engines it is the same on both sides, with half of the cabin on each of two fuselages, and the cabin comes down for each new engine and goes up after it (b205). One or two fuselages in the middle carry the wheels, the other engines hang on the wing, and the tail hangs from pylons (b209). A repair takes the parts that it lacks from the cabin and the wing's ends, and when they are not enough an engine comes down (b207). A plane that is short of paper flies lean: the parts that it needs least give theirs, down to the limit of level flight (b222). A super build mends with free parts, and then the wing and the tail grow at both ends past the plane's own size, until they are lost (b223).
- Power, in part (9.2): build 94's rubber motor with a throttle, a switch and a charge for each engine (b215), the big throttle's target and the engines' blades (b216), build 94's manager and its hamster's queue (b216), the plane's bands as a pool that its engines share, pickups of bands, sticks, paper and blades with the magnet, the super wind, and the hamster's fast wind under 1 m with his gray wheels.
- Controls, in part (9.3): the strips by touch, the double tap's cut, the throttle for all engines and one for each engine, with their thrust, their time and their charge rings (b216), with the pill that hides the small ones (b215), the tap on a pickup, on the small viewport too (b215), the bands' circle, and the inventory's counters beside it.
- Trims, in part (9.4): the auto trim, which holds one attack, so more thrust climbs and less sinks (b216), the wing's lean against the bank, the props' differential, the split of the wing's two halves at the middle of the wing that stands (b205), the throttle's target and the manager (b216).
- The cameras (9.5): the following cam, the crash camera, and the small viewport (the bird camera's window), which orbits the plane while no bird exists and looks at the spider after a double tap (b215). The GPU holds the view on the plane that the frame draws (b208). The eye keeps a free line over the ground to the plane (b224).
- The ground (9.6): the gear on its springy legs (b212), the float that carries a plane at rest on the ghosts of its missing legs (b213), the spider's crane that winches a plane over which lies on its back or its side (b214), wheels that roll, the floor's contacts, the rest as a part of the flight, the take-off, and Home.
- The world, in part (5): the endless valley from its equation, the gravel road with its bridges, a house, the start's tree, the start at rest on the road, and the pickups along the road. Its picture is Claude's stand-in: tiles colored by kind, and a fog. The sun and the moon cross the sky, and the paper casts the outline of its shadow (b216).
- The sound (14): the wind, the paper's rustle, the frame's creak, each engine's prop, the stream, and a crash's breaks, live from the step (b226), and Tony's general theme behind them (b228). The crickets and the frogs sing at night (b236). His battle theme plays while a merlin fights (b237). The merlin and the crow call (b238). The other birds' calls wait for those birds, and the fire's sound waits for a fire.
- The first birds (12.9): the merlin that bites paper and sticks off the plane, and the crow that trades (11.3), as cut paper outside our drawing and brush strokes inside it (b237).
- The options (4.5), the save of a flight (16), smooth frames (15), and the accept test on the phone (15.6).

**In build 94, not yet in the new code** [b94]:
- The paper phase (10): the fold round, the dart, its controls and its camera, and the falcon.
- The engines: the hamster himself (his picture, his weight, his walk). The auto manager is in since b216. Tony, 2026-12-18, 15:25: "There are engine examples that are good prototypes with some issues to smooth out in build 94, and a working auto manager."
- The other birds and the waves (12), and the spider's pilot and her feathers (11.2). Her catch is in since b231 (6.4).
- The other trims (9.4): the reactive trim, the rudder linkage, the loose-part trim, and the throttle trim's cap.
- The view that the player turns (one finger, a pinch, the globe), the instruments, and the trim boxes (9.3, 9.5).
- The run's loop: the waiting plane, the stock, the game over, and the save of the stock (4, 16).

**In no build yet** [new]:

- The woods and the painting's build-up, the road's tunnels and the rim wind (5).
- The final look (5.1).
- The live dart (10.2).
- The growth's design page, shrinkage and materials (9.1).
- The spider's two scenes, the rule of the starts and the paper start button (4.2), and the campfire nights (13.12).

**Waits for Tony's specs**: 2.5.

**The word "stage"** (Tony, 2026-12-15): "There is one matchstick plane stage, that grows smoothly from one prop to two props with an oddly big wing on one side, and then two props ... And it grows on to 5 props and more, in one smooth grow." So the matchstick plane has no stages of its own, and its sizes are not stages. Claude called the one hull "the first stage" at builds 158 and 159: do not use those words with Tony. The code's `GROW.stages` (build 94's name) holds the game's design, `matchstick plane`, and lab designs beside it: the one hull and build 94's five planes, the big daddy among them.

### 2.2 Next, in order

Tony's order after build 200 (2026-12-18, 15:56): "A(with reset) CB". Build 201 was A with the restart. Build 202 was C without its tunnels. Build 203 was B, the band pickups. Build 204 is his answer on the growth (2026-12-22, 08:22 and 08:31): the inventory, the stronger bands, and each engine put up whole. Build 205 is his answer on the two-prop plane's shape (11:40): the plane's forms. After he flew it (16:07: "You about nailed pace and band power. Good job."), build 206 is the part limits' setting (16:10), and build 207 the repairs with what is on board (16:07).

Build 208 is the view in a crash (18:57), with the solve's mends that build 207 found. Builds 209 and 210 are the new fuselages, the booms and the tail (21:04 to 22:33: 9.1 holds his words and the plane as built). Build 211 mends the balance of its wide forms, which his phone run of build 210 showed (9.1). Build 212 is the springy legs (9.6), build 213 the float with its pale ghosts (9.6), and build 214 the crane (9.6). Build 215 is his answer to the crane's question (2026-12-23, 22:38): a throttle for each engine, which turns the plane (9.2, 9.3), with the small viewport's touches (22:49: 9.5) and the buttons below it (22:46: 4.5). It went before the repair because it was the smaller work. Build 216 is his answer to it (2026-12-24, 00:37 to 01:15): the thrust in numbers, the target, the blades, the manager, the screen's new order (9.2, 9.3, 4.5), the shadow with the sun and the moon (5.1), and the wheels in the picture's depth (9.6). Build 217 makes the values of his own options the starts (4.5). Build 218 is the repair in place (6.4, 9.6, 11.2), from his messages of 2026-12-23, 19:54, 21:30 and 21:37. Build 219 is the rest of the message of 21:30, after he played build 213: promote and demote (9.1; the history's record of build 214 has the message whole). Build 220 is the first part of his answer to it (2026-12-24, 09:57; the history's record of build 220 has it whole): the straight way between two counts of engines (9.1). Build 221 is the second part: the paper of a square that bends comes loose, and a stick can hold a bare square (6.2). Build 222 is the third part, the lean plane (9.1). Build 223 is the super build of his message of 2026-12-22, 21:04, with the long wing in place of more engines (2026-12-24, 15:03: 9.1), and the shadow on the plane's heading (15:01: 5.1). Build 224 is his answer to it (17:12): the trim that acts in time, which his phone's log asked for (9.4), the limits of the player's count (9.1), the counters in words (9.3), the paper that slides to its place (6.2), the camera over the ground (9.5) and the buttons' place (4.5). Build 225 is his answer to the bands that the second engine now needs (17:55): generous pickups at first (5.6). The steps 1 to 3 come from his messages of 2026-12-22, 18:57 to 22:26 (the history's record of build 208).

Build 226 is the sound (14), which Tony tuned on a test page of its own (`soundlab/`) in his sound conversation: "final numbers ship it with the builder and expose em in the ui" (17:45). Build 227 is the coarse correction on the GPU (6.7), in the scope that Tony agreed to on 2026-12-22, 21:04: the CPU's job for it is gone. Build 228 is the music (14), and build 229 the options' tabs with the two volumes (4.5), both from his sound conversation. Build 230 is the clean break (6.2), his answer to build 227's crashes (22:01 and 22:23). Build 231 is the spider's webs in flight, on one chunk at a time (6.4, 9.6). Build 232 is the monitor in the options (4.5), and build 233 the same sound with less work (15.3), both from his sound conversation. Build 234 is the hard crash (6.2) and the spider's earlier catch (6.4), his answer to build 231 (2026-12-25, 06:54). Build 235 is the repair on the ground (6.4, 9.6), his answer to build 234 (10:23), of which he said at 10:55: "Idk man this is almost so close to perfect already I almost told you to stop work." Build 236 is the sounds of the night, the birds and the fire (14), from his sound conversation. Build 237 is the first birds (12.9, 11.3), from his birds conversation (17:23 to 18:29). Build 238 gives those two birds their calls (14), from his sound conversation. Build 239 is his answer to build 235's two questions (12:59): the repair goes from the fuselage out, one segment after the other, and the crane comes after the mend (6.4, 9.6).

1. **The air's lattice on the GPU** (7; the next build) [told to Tony on 2026-12-24, after the coarse correction (6.7)]. The CPU makes the lattice's solved form after each change of the paper, and it acts 48 steps after its read, 0.6 to 1 s after the change while the spider builds. So new wing squares give no wing lift for that long, but the auto trim counts on it: the long wing of a super build banks and dives (the accept test's line "the long wing", which fails on the phone since build 223). With a lattice that acts at once the same flight keeps its height in the lab. A square that comes on joins the solved form in the next step, as one that comes off leaves it today.
2. **Two checks in the lab** [Tony, 21:04]: the auto trim at speed while the body flexes ("I bet the body is flexing"), and the damping in a crash ("In crashes the damping is probably still too high, there is no wiggle and come to rest."). Torn glue drags since b234 (6.2), so look at how a wreck comes to rest with that.
3. **The engine step** [Claude's order, told to Tony on 2026-12-22] (9.2), the two-prop plane's polish in flight. Tony, 2026-12-22, 08:22: "The pulsing growth and flyability management interactions are a bit tricky.  The two prop plane will be a long stage, so it needs polish."
   - Built at b215 and b216: a throttle, a switch, a charge and blades for each engine, the target of the big throttle, and build 94's manager, which chooses the engine that the hamster winds while the others hold the target (9.2, 9.4).
   - The throttle's part of the growth, to see again in the lab with the target and the manager. Up to build 215, with the lever at the least pull that holds the plane level, the plane grew from one engine to two in 91 s with its wings within 9 degrees of level and a loss of height of about 2 m, half of it in the second in which the new prop goes on (build 211). In a super build with the target's center (b216, the lab): 10 s, within 10 degrees of level, 1.4 m of height lost.
   - The cap of the throttle trim (9.4): one engine alone at full pull is past what the fins can hold.
   - The collective throttle [built at b216; Tony, 2026-12-22, 21:04: "The current visible throttle is the collective throttle. It's center detent, yes. It's meant to hold enough thrust/speed for stable level flight. Higher trends us up. Lower trends us down.  It should work together with the auto trim, not against."].
   - The hamster himself (his picture, his weight, his run up the wing, across it and down to the cabin), and the counter-rotating props drawn. The hamster joins as 11.1 says (Tony, 2026-12-21).
   - The props' size, when they are drawn: the engines stand 0.29 m apart, and the motor's matched two-blade prop is 0.33 to 0.41 m wide (b211). More blades make a smaller prop for the same pull.
4. **The tunnels** (the rest of C, 5.3): where the floor has no room, the road runs in a tunnel beside the stream, in place of build 202's shelf. A plane can fly through a tunnel, so the step needs the inside of a tube as a shape (a capsule that holds the plane inside it), on the GPU and on the CPU step, and the mesh needs a hole or the tube's floor. The road's plan (`lay` in `proc/valley.js`) marks the stretches: where the road's edge stands past the floor's edge (about a quarter of the valley's length today: the canyons and the crevasses).
5. **The rim wind** (5.2): above the valley's edge, more than 5 m over the ground, the wind blows a plane back to the valley.
6. **The woods** (5.4), the minimum playable game's last piece, as Tony's painting: far trees as standard sprites, near trees as their own skeletons of 1/3 m lines that the brush paints, and in the flight's path only the limbs that the plane may meet in the next 1 to 2 s go to the GPU, as lines and diameters. The world holds 8 capsules today, so the woods need the scene near the plane in a window that moves with the plane, as the ground mesh does.
7. **The UI workover** (9.3): the big matchstick (Tony's call 1 A), the margins' two bars, dark mode, and the sun and moon icon with its compass. The big matchstick replaces the autopilot's button, and the globe stays under the icon (Tony, 2026-12-21).
8. Then [Claude's order]: the prop drawn as a part of its own (9.2), the spider equalizes first after a loss, with a trim that knows her next part (11.2), the birds (12, and the bird camera's window then follows its bird), a rollback (Tony offered it beside the restart, 2026-12-18, 15:56: "I need a way to restart. Or a way to roll back."), and the tuning that waits (9.4).
9. Later [Claude's order]: one generator with a size (9.1), the frame that grows in flight, the stock across runs, with the blade pickups and the bands that a player owns (4.3, 5.6), paper that still flies after its square is mended, paper's glue strings (6.2), the final look (5.1 and 5.4), and the phases that wait for Tony's specs.
10. After that, the rest of the game [the milestones of spec version 1, where they still stand]:
   - the live dart and the paper phase (10), with the spider's two scenes and the starts (4.2)
   - the growth's design page, shrinkage, storage and materials (9.1)
   - the run: the waiting plane, the stock, the crow's trades, the save of the stock, and the game over (4)
   - the look (5.1)
   - then, in Tony's order: the grapple (12.6), the story scenes at the landing places, and the crew phase (13) with its campfire nights (13.12)

### 2.3 Tony's calls that wait for their build

1. **The spider equalizes first after a loss**, and then builds the plane that the parts at hand allow (11.2). Tony, 2026-12-15: "That's why the spider has to equalize first though, later we will have limited pieces so losing a wing, we have to make the plane we can make right now, quickly." The second half is built at b207 (9.1): the plane shrinks to what the parts on board make whole. Still to build: she equalizes first, before the repair.
2. **The UI workover** (9.3): the big matchstick that commands the path (1 A) and replaces the autopilot's button, the margins' two bars, dark mode, and the icon with its compass, with the globe under it (2026-12-21).
3. **The engine step's parts** (9.2): the hamster's run, and the counter-rotating props drawn, with the blades that each engine has (their count, their power and their pickups are built at b216).
4. **The peel-down** (9.1, 2026-12-16, 11:12) is built: for a new engine at b205 and for a repair at b207.
5. **The big daddy's windows** open to the top ("Frame as needed for strength otherwise open"). The matchstick plane's crew box has its windows since build 169. The big daddy is a lab design now.
6. **Turrets on the windows**, "when we get there": the crew phase, whose weapons Tony called on 2026-12-19 and 2026-12-21 (13). Build nothing of it before Tony calls for its build. On 2026-12-25 he called the first part: one small slingshot that shoots (13.2).
7. **The pins** stay as they are (his A of 2026-12-16, 16:10): three wires each. Since b212 they stand on springs and hang 20 mm lower (9.6).
8. **Paper's glue strings** (6.2, Tony after build 198): "The sticky glue breaks that string out are meant to be on the paper that falls off. So it can dangle speed lost squares a bit before breaking away."
9. **The row's shunt and the spider's catch** (6.4, 2026-12-13): only a whole chord-deep cut "can be one stepped shut and shifted", and "The spider can catch loose parts as a skill progression later, saving materials at leas. So we plan to elegantly shunt the row."
10. **The split plane flies itself together** (6.4, build 137): "Why not recognize continuous control surfaces on split bodies and attempt trim across the gap, so that a plane might fly itself together and be rejoined with a shorter thing and continue".
11. **The crash camera in combat** (9.5, after build 145): "The camera will go slightly wider during combat but zoom smoothly in on damage starting from the first break and panning across distributed carnage fading over 10-15 seconds back to the full view after damage stops occurring. The full sequence can never be greater than 40 seconds."
12. **Trees that weapons and shots can clear** (5.4, 2026-12-18), and the painting's build-up of the world.
13. **The final look** (5.1): black brush on white paper.
14. **The hamster's rest place** (11.1, 2026-12-18, 16:27): a kitchen and dining place at the back of the cabin, "The kitchen is later."
15. **The pool's odd band** (9.2, 2026-12-18, 19:56): "Bands are distributed evenly between engines alternating sides". Since b215 each engine has a charge of its own, but still an even share of the pool, with a fraction of a band in it. His odd bands on one side and then the other are not built.
16. **The props' strokes** (9.2, 2026-12-18, 19:45): an S in a circle for a prop that spins, and a swept stroke across the hub for each pair of blades of a stopped prop. With the engine step and the brush.
17. **The blade pickups** (5.6, 2026-12-18, 19:56) are built at b216.
18. **The sections** (9.6, 2026-12-23, 19:13: "As needed the spider takes the plane into sections"): for a plane that the crane cannot bring over in one piece. No size and no pose needed them in the lab at b214, so none are built.
19. **"We are losing height!"** (11.3, 11.4, 2026-12-24, 09:57: "A dialog note for later"): "We are losing height!" / "Throw something overboard." / "There I'd nothing left to throw" / "The camera cycles somber character faces and the last face looks shocked and scared. Then resigned. He jumps and returns with the crow and 50 paper if you stay up, or 100/100 paper,sticks if you're on the ground. This is an event not a falling penalty." It needs the crew's faces and the crow's visits.

### 2.4 Questions for Tony

**The crane and an upright plane** [asked with build 214: must the crane also turn a plane that stands upright with its nose up the valley?]: answered on 2026-12-23, 22:38, and built at b215: "C. Expose all engine props individually to the user as build 94. Throttle to a side prop will turn the plane as desired by the player. They have a little hide throttled pill that hides and shows them. It's left of accept test button and shaped like the power buttons with a prop symbol." So the crane leaves an upright plane alone, and the player turns it with the engines (9.2, 9.3, 9.6).

Tony answered the six questions of this rewrite on 2026-12-21, at 07:56 and 08:01, and which way birds leave at 08:03. The sections that they name hold his answers.

**Growth against bands** [asked with build 203]: answered on 2026-12-22, 08:22, and built at b204 (9.1): "She builds beyond 2 engines when there is enough capacity for continuous flight with the hamster charging one. She builds the second engine right away, but never leaves it half finished, she waits till the parts are in inventory to put it up smoothly." And at 08:31, on the counts of bands that this rule gave (680 for three engines, 1760 for five): "We need to make the bands stronger individually. That's ridiculous numbers." (9.2)

**The two-prop plane's shape** [asked with build 204]: answered on 2026-12-22, 11:40, and built at b205 (9.1): "If go one step further and split half the crew cab, so two props is an equal balanced plane, which is then modified back down when more engines are added.  This patern can return for 4 props as well. The cabin is meant to go on and off between each engine upgrade. Generally the cab is on, except when it's been taken down to build a new engine."

**The new fuselages** [asked on 2026-12-22, 21:56]: answered at 22:24: the rudder part hangs down to the tail keel and also stands above the pylon ("A. Basically turn the tail upside down."). He did not answer what comes first after build 208, so Claude's order stands. The new fuselages are built at b209 (9.1), and the springy legs at b212 (9.6).

The crew phase's weapons (13). Tony answered eleven weapon questions on 2026-12-21 at 07:17, the lamp at 07:21 and Sister's frying pan at 07:24. Section 13 holds his answers, and no weapon question is open.

**The crew rules' numbers** [open, for the crew phase's build: none of them stops a step of 2.2]. Tony called the rules on 2026-12-24 (11.4, 13.3, 13.12) and set none of these:
- how full Sister's Box must be before it opens
- how fast Sister tires, what a tired hit does, and what rests her [Claude's pick: a campfire night rests her]
- how long the Hundred Ants' answer takes [Claude's pick: three of the game's days, which is 36 minutes at b216's day of 12 minutes]

**The paper start button's place** [open since 2026-12-25, for the run's build] (4.2). [Claude's pick: beside Home, in the options' Game tab.]

### 2.5 Tony's specs still to come

Build nothing that depends on these until Tony sends them:

- any character past the eight aboard, whom he named on 2026-12-21 (11.4). The eight are in the crew file, with every call on them settled on 2026-12-24.
- the rest of the crew phase. Tony has now called its weapons' rules, the crew's slots and the toggle, the six heavy slots and their pylon effects (promote on hold), the specials and melee, sticks as fuel, the slam-fire gun, the power ammo, the rolls and grades, the legendaries, the deck, the crow, the chests, the boss rush and the campfire nights (13.2 to 13.12). Still to come: his cut of Claude's drafts in 13 (the names, the rows, the effects and the legendaries), the bosses, and the crew's chatter.
- Auntie Scraps and Mr. Blackfeather (named in the SKY RATS doc and in the crew file)
- the events that take the planes in trees' places in the matchstick phase
- the dialog and story scenes at the landing places
- the castle's look ahead of the plane (the game never reaches it: 13.1)
- the birds of tiers 3 and 4

## 3. The game

### 3.1 The pitch

Fold & Fly is a comfy flight game for phones.

- The first dart is a spider's house, and the wind takes it (4.2). After that, you fold each paper dart yourself. You fly it down a valley toward a pastel sunset. Among the trees, the dart collects matchsticks, paper and rubber bands.
- The parts build a matchstick plane, which the dart finds in a tree beside the valley. When the dart lands near that tree, the player starts in the plane on the road below it, and the plane continues to grow as it flies. Wound bands drive its props, a hamster winds them, and a spider mends the frame.
- The game is also a crash simulator. Frames bend, crack, shear and hang from one link. Time slows for the big breaks, so the player has time for a save.
- Birds hunt above the trees, and they attack planes that fly high.
- The game hides a twist [Tony's spec]. A plane big enough, after a long enough distance, gets a crew of turret gunners, and the game becomes tower defense. The crew act as if they had been on the mission all along. In truth they found a plane that is nobody's, and they took the chance (13.1).

### 3.2 The goals

Every system serves these goals.

1. **Comfy.** Comfy means the look, the sound, the feel and the pace. The flight is calm and wonderful: rippling paper and rattling frames in a hypnotic, sleepy rhythm. The rules of failure stay.
2. **Breaks are play.** The game is secretly a crash simulator, so a plane that breaks is normal play, not a failure. The rhythm: calm flight, then a big moment (a break, a strike, a save), then calm flight. Tony's perf spec calls these the "slow burn" and the "wow moment".
3. **Strategy over reflexes.** The player wins with the design, the trim, the power and the choice of where to fly. The game asks for no fast aim.
4. **Physics decides the plane.** One live model of each plane gives its flex, its breaks and its flight. The game scripts nothing that the physics can give. Every trim and helper computes from the forces on the plane as it flies, so no plane needs its own tune.
5. **Fun decides the rest.** Fun beats simulation for the critters, the bands, the pickups and the birds. A small cheat is fine when it keeps the game fun, and the spec lists each one. Two examples: the bands weigh nothing, and a brace counts as paper for drag.
6. **Smooth frames.** Smooth frame delivery matters most, because the player notices every hitch. The big moments must be the smoothest frames, not the worst.
7. **Any plane works.** Each player grows a plane of their own. Every mechanic works on any layout: the strikes, the trims, the critters and the repairs.
8. **Fair.** Every attack shows a tell before it lands. The player can see every loss come, and can answer it. Damage changes how the plane flies, and never just subtracts a number.
9. **Live.** Nothing in flight waits on a long calculation. A break, a repair or a grown part changes the plane at once.

## 4. The shape of play

The run's loop is not built. The new code has the matchstick plane's flight alone: it starts at rest on the road (5.3), and Home ends it.

### 4.1 Words

- **Run:** from a start (4.2) to a game over. A dart that stops, or that a falcon takes, ends only its own flight, and a new dart continues the run.
- **Paper start:** a start with the dart. The other start is in the matchstick plane (4.2).
- **Flight:** one stretch from a launch or a take-off to a stop or a landing. In the valley today the rest is a part of the flight (9.6).
- **Paper phase:** the dart's part of a run.
- **Matchstick phase:** the matchstick plane's part of a run.
- **Crew phase:** the tower defense after the twist.
- **Stock:** the parts in storage, which the save keeps: matchsticks, paper, bands and prop blades. Later also grass and feathers.
- **Waiting plane:** the matchstick plane, made of the parts collected so far, that waits in a tree beside the valley while the dart flies. The dart passes such a tree every 750 m (5.2). It is nobody's plane: a lost toy (Tony's B, 2026-12-24, 22:42).

### 4.2 A run [b94 and new]

1. The very first start is a paper start. It opens on the spider's home scene (below), and the wind takes her house: that is the first flight. The first dart is ready-made, and no fold round comes before it (Tony, 2026-12-20: his call 11 in the crew file). [new]
2. The player folds every later dart (10.1). At a paper start the spider then packs it (the second scene, below). Then the wind takes it (10.3). [new, with build 94's fold round] [Claude's reading: this starts with the second dart, also when that dart continues the first run.]
3. The dart flies down the valley. It collects pickups, rides thermals and dodges the falcon. [b94]
4. Each part that the dart collects goes into the waiting plane, so the plane grows while the dart flies. [new]
5. Every 750 m the dart passes a plane in a tree. A dart that passes it continues to the next one, and the waiting plane keeps its growth as the dart collects parts. [new: Tony, 2026-12-21, in place of build 94's garages] [Claude's reading: the same plane, with the parts collected so far, waits in each tree.]
6. A landing or a crash within 50 m of the tree ends the dart's flight, and the player starts in that plane on the road below the tree. The camera glides from the dart to the plane, and the plane's controls appear as the camera settles into the chase view (Tony, 2026-12-02). The plane is the parts collected so far, built to the player's design. [new]
7. The plane starts at rest on the road below the tree and takes off down the same valley, as each flight starts today (5.3). [built: the start on the road]
8. In flight, the spider grows the plane toward its design, one part at a time, from the stock. Birds attack a plane that flies high. The player lands to wind and mend, then leaves the ground again. [built: the growth with free parts, the rest and the take-off. b94: the birds]
9. The run ends in a game over (4.4).

**The spider's two scenes** [new: Tony, 2026-12-25, 10:00, on his call of 2026-12-20: "Replacing the slinghot start of 94 we have a wee cute spider home scene cut short by what becomes the players first flight."]:
- **The first time**: "The spider first run watches the spider a moment in a spider house below the upside down plane, in the tunnel of the crack of the spine .  Web bed. Web kitchen. Web rocking chair. The wind blows and the spider goes with the plane ." So the dart lies upside down on the ground, and her house is in the tunnel that the crack of its center fold makes below it. [Claude's reading: the wind turns the dart right side up as it takes it, so the player's flight starts upright.]
- **Every later time**: "The next time, the spider is excitedly packing a tightly folded upright dart, right side up thos time, like she's loading the car. "It's time, it's time! I must find them."" So now she wants to go. [Claude's readings: this plays at each paper start after the first, the dart is the one that the player just folded, and she packs her web furniture.] Whom she must find stays a mystery, and the game never explains her line (Tony, 2026-12-25, 10:31: "Keep it a mystery").

**Which start** [new: Tony, 2026-12-25, 10:00]: "If the play is away more than a week it's the paper start, else it holds your place with the match plane to resume, unless you have too little plane: too few parts to build the first plane on home restart, then you go to the paper plane. There will be a paper start button."
- **Away for a week or less**: the game resumes the matchstick plane where it was (4.3).
- **Away for more than a week**: a paper start.
- **Home**: the player starts again in the start plane (9.1), when the parts at hand can build it. With too few parts, Home leads to a paper start. [Claude's reading: a game over goes by the same test. Today Home makes the start plane for free (9.1), so with the stock it takes its parts from there.]
- **The paper start button**: the player can choose a paper start. [Claude's readings: it takes the place of build 94's Fold button. A paper start loses nothing: the standing plane's parts go into the stock, and the waiting plane is built from them.] Its place on the screen is open (2.4).

Tony's calls on the run (2026-12-02):
- A dart that stops ends its own flight, and so does a falcon that catches it. The waiting plane keeps every part, and it waits in the next tree (in place of build 94's first garage, 2026-12-21). A new dart continues the run.
- After a paper start, the dart is the only way to the plane. No button launches the waiting plane, and the skip button of build 26 goes. (Until 2026-12-25 this held for every start.)
- Nothing on the screen tells the player about the waiting plane. The player discovers it.
- The waiting plane never grows larger than its bands can keep in flight (9.1).

Today each flight of the matchstick plane starts at rest on the road under a tree near a house (Tony's call A, 2026-12-18: 5.3). After a paper start, the plane's first flight starts on the road below the tree where the dart found the plane (Tony, 2026-12-21).

### 4.3 What carries across runs (Tony, 2026-12-02) [new]

- Every pickup goes into the stock. The waiting plane, the growth in flight and the repairs all build from the stock.
- A game over loses the plane, but a share of its parts returns to the stock. So each run is likely to start with more plane. The share is a play-feel number.
- After a game over, the next start goes by the rule of 4.2. The next plane grows from the stock at once: the start plane at home, or the waiting plane after a paper start.
- The critters keep their levels and skills.
- A closed app keeps the run. The save holds the whole flight, and the run resumes where it stopped, paused until the player touches the screen. [built: the flight's save, 16] After more than a week away, the game opens on a paper start instead (4.2). [new]

### 4.4 The game over [b94]

- The rule: not enough plane to fly, every prop on and at or below 5% charge, and the plane at rest.
- Enough plane to fly: the plane trims, it has every control surface, and each loose part is caught and still, or held.
- The game over is a prestige restart (Tony, build 44): the next run keeps the stock, the critters' levels and a share of the crashed plane (4.3).
- The game helps the player avoid a game over: emergency landings (9.6), the hamster's fast wind on the ground (11.1), the spider's feathers (11.2), and the spider's grass plane (9.1).
- With too few parts for the start plane, the next start is on paper (4.2). [new]
- Today no flight ends by itself in the valley: the plane rests, and Home ends the flight (9.6).

### 4.5 The options [built]

Tony, 2026-12-17, 02:07: "The game runs at 60% real time. Make that able to smoothly scale to an arbitrary number. Make an options menu and put a double pip slider in there. Max is 120%, min is 3% the two pips define the bounds. Also add fixed 30 and 60fps options." And 2026-12-18, 07:45: "Add a slider for impact time", "Both. It's separate ends of a double slider.", and "Add a min max silder for the camera in out travel extents".

**The starts** [b217, Tony, 2026-12-24, 02:31, with a picture of his panel: "These are optimal values btw. These should be defaults but not free parts."]: game speed 3% and 102%, impact time 20 s and 40 s, camera 0.35 and 0.96, world scale 0.5, the part limits on, and a fixed 60 fps. A browser that holds options of its own keeps them. [b226, Tony, 2026-12-24, 17:45, the time in his final sound numbers] The game speed starts at 13% and 100% now, and options that an older build saved take these two one time. (The starts before: 15% and 60%, 0.8 s and 14 s, 0.45 and 2, 1, and Auto.)

- **The top right corner** [Tony, 2026-12-23, 21:34: "make that 2nd viewport larger enough for 3 buttons on the left. Basically 1/3rd again the size it is now. Hard in the top right corner."]: the small viewport (the bird camera's window, 9.5) is 160 by 120 px and stands in the corner with no margin. Left of it stand three buttons, one over the other: Options, the super build (9.1) and the super wind (9.2). From b215 to b223 they stood in a row below it (22:46: "Move the top right buttons below the port. They're obscuring forward."). At b224 they went back [2026-12-24, 17:12: "Move options and the powers around the corner again but make them and the  bands part a little transparent."]: these three buttons, the bands' circle and the counters let the game show through (their ground is half clear [Claude's number]). The options' panel opens under them.
- The Options button opens a small panel (`proc/opts.js`).
- **Its tabs** [b229, Tony, 2026-12-24, 22:20: "Volume and effects sliders, sound gets a tab. Graphics will get a tab. Terrain will get a tab, etc", "And all tge sound shit."]: Game, Sound, Graphics and Terrain. Game holds Home, Hide status, Accept test, the graph of the monitor, the game speed, the impact time and the part limits. Sound holds everything of the sound. Graphics holds Skeleton, the frame rate, the camera and the monitor's list. Terrain holds the world's scale [where the older settings went: Claude]. The panel opens at the tab that was open last. A new setting goes in the tab that it belongs to.
- **Full screen** [b232, Tony, 2026-12-25, 07:33: "Put full screen on the top bar nest to game, rather than in the settings."]: a picture button on the panel's top bar, left of the Game tab. It stays in place at every tab. A press acts and closes the panel.
- **The monitor** [b232, Tony, 2026-12-25, 07:33: "Graphics settings should also show the rendering details, resolution, and most of the perf monitor stuff. Game shows the graph and frame rate.", and 07:34, when Claude had put the graph on the game's screen: "No game options gets the perf visual and a legend."]: it lies in the options, and nothing of it is on the game any more.
  - **Game**: the frame rate, the build's name, the graph of the last 240 frames, and its legend with a number at each color: the frame time, the CPU time, the late frames, and the aim (the time that a frame has).
  - **Graphics**: a list in three groups. The picture: the resolution, the pixel scale, the small viewport, the screen's rate, the GPU's name, the color format, the samples, the shadow, and what the plane and the world draw. The time: the frame, the late frames, the CPU, the GPU (whole, the picture, the small viewport), the waits and the GPU's answers. The simulation: the game time, the steps, the joints, the GPU jobs, the snapshot, the save and the GPU's resets.
  - **Sound**: what the sound costs, and where the music stands [Claude, by "And all tge sound shit."].
  - It is worked out four times a second, for the open tab alone, and never while the options are shut.
- **Its buttons** [b214, Tony, 2026-12-23, 21:30: "Move accept test, full screen, skeleton and restart into options.", and at b216, 2026-12-24, 00:37: "Show panels and home can go in options, panels don't block options anymore."]: Home, Hide panels (Hide status from b232 on: the status line is the one panel left), Skeleton, Full screen (on the top bar from b232 on) and Accept test stand in the panel's first rows. A press acts and closes the panel. Home acts in a flight only. (Restart did the same as Home, so b216 keeps the one button.)
- **The rest of the screen** [b216, Tony, 2026-12-24, 00:37: "Rearrange the pill and move that suff bottom right or top left might be good too. If top left, don't move that pill. The throttles cram in that space above the buttons."]: the bands' circle and the counters stand at the top left. The pill stays at the bottom left, and the throttles stand right over it. The rank's two buttons stand at the bottom right (9.3) [b219].
- **Game speed:** one track from 3% to 120% of real time, with two pips. The top pip ("Normal") is the speed of normal play. The bottom pip ("Slowest") is the deepest slow motion that a hit eases to (8.2).
- **Impact time:** one track from 0.1 s to 40 s of real time (Tony after build 145: "The full sequence can never be greater than 40 seconds"). The low pip ("Slow motion") is how long the slow motion holds its depth after a hit's last impact or break (8.2). The high pip ("Fly-by") is how long the crash camera's orbit takes (9.5).
- **Camera in and out:** one track from 0.2 to 4 times the following cam's distance. The low pip ("Nearest") is how near a crash's zoom brings the camera at full depth. The high pip ("Farthest") is the farthest that the view of the debris takes it once the plane has stopped.
- **World scale:** one slider from 0.5 to 4 (5.2).
- **Part limits** [b206, Tony, 2026-12-22, 16:10: "Put a setting in to toggle part count limits. It's a pain to actually collect them for testing."]: on at the start. Off, for tests: sticks and paper are free (the counters show ∞), and the pool holds at the least the bands that endless flight takes at its count of engines (54 bands on one engine, then 108, 168, 280 and 353) [Claude's reading, told to Tony the same day]. With the limits on again the player's own sticks and paper count as before, and the bands stay. The accept test runs with the limits on.
- **Frame rate:** Auto (the ladder, 15.2), a fixed 30 fps, or a fixed 60 fps.
- **Sound** [b226, Tony, 2026-12-24, 17:45: "expose em in the ui"]: on or off (the music with it, b228), the volume of the music and of all effects, each from off to +6 dB [b229], the pitch with two pips (at the slowest time and at normal time), and the sliders of the sound test page in groups that open and close: Crash, Flight, Props and River, and from b236 on Birds, Fire and Night (14). "Copy numbers" copies them as text, and "Reset sound" sets them back to Tony's own.
- Each track runs evenly in its logarithm [Claude], and its pips never cross. The starts live in the modules (`shared/consts.js`, `proc/slowmo.js`, `proc/rig.js`), so the game holds them with no options too. The world's scale and the frame rate start in `proc/opts.js`. The options live in the browser's storage (`fbf2.opts`).

## 5. The world

### 5.1 Everywhere, and the look

- Real scale. A matchstick is 48 mm, and the game draws each plane at its true size. [built]
- Game time runs at the options' scale, 102% of real time to start (4.5). Slow motion runs slower still (8). [built]
- The valley falls toward a pastel sunset, and every flight heads into the sunset. [b94] Since b216 the sun and the moon cross the sky, and both set ahead of the plane (below).
- The critters draw at 2.5 times life size, and the birds at 1.5 times. [b94]
- Phone first, in portrait. One HTML file. [built]
- The target devices: Tony's Galaxy S20 Ultra (Chrome on Android 13, and the Claude app's own page) and desktop Chrome. No other device needs support. [Tony, 2026-12-02]
- The flight view fills the screen with no outer frame, and it has a full-screen button. [built]

**The final look** [later]. Tony's calls, newest first:

- 2026-12-18, on the brush: "The brush doesn't draw tiles or paper squares (strokes on broken seams till the square flies free.) The wing seen from above hides the sticks and looks clean and flat unless the paper is stressed or damaged, then those lines fade or snap in as appropriate and proportionately to their physics values. The tail booms similarly are clean cut look unless you're looking at a side being pulled (the stretched side shows the rib strokes color and flourish width - like wide at the middle of the stroke) from white to black at 90% break strain and to red at 99%. Smoothly, representative of the links that will fail. The renderer is 2d3d brushed flat strokes and painted on shapes and states gathered from the physics 3d." And: "the wings overall, the outlines, are one stroke around the rectangle (parallelogram). The spars are one stroke around the rectangle. Holes are windows to what's behind them. Visible sticks are dark ish brown vector brustrokes with grain texture (if large enough in the viewport to warrant)".
- 2026-12-15, with build 163's phone run and five ink wash landscapes (mountains that fade into mist, pines and rock in black brush, a temple on a cliff, a bridge, boats on still water, blossom, and a red sun): "To be clear: the final visual of this game is stylized caligraphy black brush on white paper forms the plane and all UI elements. There is brown ink and some watercolor earths and greens in the pallette."
- During build 146: "We are gonna export the final edge and matchsticks lines each frame to the renderer as vectors with an energy value so the renderer flaps the edge faster under turbulence and darkens the ribs touching the wing to indicate loads and stuff. Basically simplify the current view. But also leave a switch so we can see full skeleton xray. The renderer basically embellished and calligraphy styles the lines, and then we are gonna add in some vector characters animated on top coming out the windows."
- After build 145: "We stroke the wing outlines, the ribs touching fade to invisible below typical riding pull. All borders are unlined in a wavering calicraphy. Sticks are brown single strokes fading to flashing orange past 90% and red at 99. Only draw what is exposed, no exray though the clean flat wing. When we go real fast/ are damaged the squares are meant to break away, and become see through (the sticks behond get strokes to the hole edge) while the paper flaps away. Right now it looks like a lab simulation." And: "clean flat wing description fits any flat papered surface. Under casual loads it's a clean white flat is supported from below or covering fuselage. We are chasing a wierd Japanese classic look with painted flowing lines." And: "Exposed matchsticks get a color head with a separate tail from the dark brown line and bled light side edge." And: "Adding abscuring layers and paper texture grain and a little 3d shadowing as ink bleeds will make it pip."
- 2026-12-11: "In the final graphics the crease and deflection will be visually amplified. The wing will look like a unit until it breaks into squares. Stress will be apparent on wings as the pull against the frame darkens the ink strike of the frame through the paper." At build 131: "The final lines will have a jitter amplitude reading thing to ripple large control surface edge stripe draws under aero turbulence."

[Claude's reading] Every flat papered surface draws as clean white paper with one wavering brush line around its outline, and a spar is one stroke around its rectangle. A stick under the paper draws only as its pull rises past a calm glide's: from white through black at 90% of its break strain to red at 99%, wide at the middle of the stroke. An exposed stick is a dark brown brush stroke with grain, a colored head apart from its tail, and a light, bled edge on its lit side. A hole is a window to what lies behind it. Each frame the GPU gives the renderer each line with an energy value, so an edge ripples faster under turbulence. The Skeleton button stays as the x-ray. "Unlined" reads as "outlined". The palette beside the black is brown ink with some watercolor earths and greens, and every UI element is brush work on the paper too (9.3).

**Built toward the look**:
- The paper's picture [b147 to b153]: each paper square draws as two triangles on its joints, clean white, shaded by the world's light, and it hides what lies behind it. A square shows while one of its edges is glued. A flap and a loose square draw on their own sheets (6.4). A square or a part that left the step draws nothing, and its hole stays until home. A depth bias keeps the paper in front of the sticks in its own plane (15.5).
- The Skeleton button draws the sticks alone: Tony's switch for the x-ray.
- Claude's stand-ins until the brush: the valley's tiles colored by kind with a fog (5.4), and the colors of the road, a bridge and the house.
- **The shadow's outline** [b216, Tony, 2026-12-24, 00:54]: "We need a shadow boundary vector from a high noon sun or just off so that we cast a shadow just behind us, generally, for depth feeling. Not filled just the outline for now, respecting the current wing coverage and stuff but no stick shadows. Paper." Each frame the renderer draws the paper once as the light sees it, into a small picture of its own (`vsS`), and each place on the ground looks up whether it lies on an edge of that picture (`shadowLine`). So the outline follows the ground, it keeps the holes, and it has no line where one paper lies over another.
- **The sun and the moon** [b216, Tony, 2026-12-24, 01:04]: "I'm wrong on the angle. It's gotta be  chasing light so we can see it when moving. That counters the anestheticof flying into sunset. We will compromise, and we're gonna add day/night  just do it quick and fake 10 on 2 off and a sun and moon fly across the sky over those spans." And 01:08: "It's just the shadow and a thing on a big orbit in the sky that is occluded by the horizon plus a little". The numbers are Claude's (`SKY` in `render/render.js`):
  - 10 minutes of sun, then 2 of moon, in real time. The page opens with the sun behind the plane. A night with the plane stopped lasts longer [new: 13.12].
  - Both rise behind the plane and set ahead of it, and the ground hides them (the orbit goes 9 degrees under the horizon, since the valley falls ahead). So their light chases the plane and the shadow lies ahead, where the following camera sees it, and at the end of each span the plane flies into the disc.
  - For half of each span the disc stands 32 to 50 degrees up behind the plane. There the camera sees the shadow under the tail. Lower, the plane itself hides it. Higher, it lies under the picture's lower edge.
  - **The light hangs on the plane's heading** [b223, Tony, 2026-12-24, 15:01: "The shadow should anchor on plane heading, it's wierd on the camera."] (`nose` in `proc/nav.js`, `shade` in `render/render.js`): the light that casts the shadow turns with the way of the nose over the ground, within 0.25 s. So the shadow keeps its place beside the plane, and no turn of the camera moves it. While the nose stands more than 60 degrees up or down, or the plane lies on its side or its back, the light keeps its way. The disc turns after the same heading: within 1.5 s while it is behind the plane, and within 15 s while it is ahead, where the player sees it [Claude's numbers]. Builds 216 to 222 turned both after the camera.
  - **The shadow has a still light of its own** [built at b236; Tony, 2026-12-25, 15:05: "Take away the sky travel moving light point for the plane shadow strokes, so it's a cleaner height indicator. Put it behind the camera."; before, 15:03, on the sun in front: "Keep it ahead"] (`LAMP` and `lamp` in `render/render.js`): it stands behind the plane's heading, 5 degrees to its left as the following cam does, and 45 degrees up [Claude's number]. So the shadow lies straight under the plane on the screen, as far ahead of it on the ground as the plane is high, by day and by night alike, and it always shows. The sun and the moon cross the sky as before, and cast no shadow. This replaces the lines above on their light and on where the shadow lies. Builds 216 to 235: the moon's shadow was half as strong, and the outline faded while the light stood under 12 degrees.
  - The light changes no color [Tony, 01:09: "No shading this game has a visual spec that is not yet implemented. It's a brush drawn art piece each frame."].

**Not built**: the brush, the load colors, the paper's grain, the curl and the ripple of a sheet, the amplified crease, the edge stripe's ripple, and the vector characters.

### 5.2 One valley

Tony, 2026-12-18: "The valley was prototypical, it's meant to be like the grand canyon, a great valley carved down with travel able desert flats around the forest valley. Occasionally stuff is up on the edges in the desert."

- **One great valley** [built: the valley and its rims. new: the forest], carved down through a desert, with flats on both sides that a plane can travel. The forest lies in the valley. No trees stand on the desert.
- **An infinite valley** [built]: "It's an infinite valley, we just keep going." It slowly grows broader with distance.
- **The rim wind** [new: 2.2, item 5]: "Wind above the valley edge blows you back to the valley beyond 5m above the ground."
- **Places that change the wall** [built: four kinds of place]: "there will be locations that change how the generator generates the wall. Things like a narrow crevasse might shrink to just the straight narrow river, while some areas have wide river deltas carving a whole canyon over the aeons and a winding stream." And: "Sometimes the valley should ve terraced on one side, like believable hill terrace farm. We will put farmhouse locations there."
- **The equation** [built at b199, `proc/valley.js`, Tony: "We don't need to sim geology I just want an equation with bits that express geologically believable river valley."]. The valley is a row of slices across its axis, one every 2 m, made 128 at a time (256 m) as a flight needs them, from a seed. Each slice has a floor, a stream on it, and a wall on each side. The bits come from the geology that Claude read:
  - The wall is a stack of layers. A hard layer stands as a cliff, and a soft layer lies as a slope or a bench, as in the Grand Canyon's walls.
  - The floor's width grows slowly down the valley, as the drainage area to the power 0.3.
  - The axis winds. The wall on a bend's outside stands steeper, and the wall on its inside lies gentler, with terraces on the gentle side.
  - The stream winds on a sine-generated curve, its bends about 11 stream widths long. Where the floor leaves the stream a narrower belt, its bends turn less, so they fit the belt [b202]. Where the floor narrows, the stream keeps 0.6 of its width from each wall.
  - A farm's side has bench terraces, each riser 1.5 m high.
  - The bed falls about 1.5 m a kilometer.
  - Four kinds of place set the numbers: a crevasse (a deep cut a few meters wide), a farm valley (a floor of about 110 m and terraces on one side), a canyon (a stepped wall about 96 m deep over a narrow floor), and a wide valley (a floor of about 230 m with two terraces).
  - [Claude] The seed starts with a farm (room for the road and the house). Then come crevasses, farms, canyons and wide valleys in shares of 15%, 30%, 30% and 25%, each 150 m to 1200 m long, blended over 160 m. Tony saw the prototype's cross sections and plan view. Ask about these numbers only if his flights raise them.
- **The floor's height** [built for the matchstick phase, Tony's "A, ish", 2026-12-18]: the ground stays fixed. In the matchstick phase the floor is mostly flat, or it falls as real terrain falls. In the paper phase the floor falls at the glide rate (Tony, 2026-12-21: "The dart valley is the same valley,  but in the dart, it falls away at the darts glide ratio as 94.").
- **The world's scale** [built, Tony, 2026-12-18: "A. Yeah but put a scaler in the setting, we might 2x everything later when I test fly if it feels cramped."]: one slider in the options, 0.5 to 4, multiplies every size of the world. The plane keeps its own size. A new scale acts at home, since it moves the valley under a flight.
- **The look of the world** (Tony, 2026-12-18, 14:55): "So right now the world is a big square grid. When we are done it will be nice flowing brush lines for a perspective river and road and trees on white, yes?" Yes: the tiles are stand-ins (5.4).
- **The plane in a tree** [new: Tony, 2026-12-21, in place of build 94's garages and their cliffs]: "Instead of a garage you see a plane in a tree. If you land/crash within 50 meters you start in that plane on the road below the tree. The plane is made of the parts collected so far as specced.  This event recurs every 750 meters in the dart."
  - It comes only while the dart flies. In the matchstick phase other events take its places [Tony's spec]. Tony's call of 2026-12-02 that a garage can come there as one of those events, a safe strip with an easy take-off over a cliff, waits for that spec.
- The dart flies the valley from its top. The matchstick plane continues down the same valley from the road below the tree where the dart found it.
- Later, random places to land trigger dialog and story scenes [Tony's spec].

### 5.3 The road and the start [built at b202]

Tony, 2026-12-18: "a gravel road next to near but not locked to the river bottom. It will tunnel through where the canyon goes too narrow. Like the crevasse portion with have the crevasse and a road tunnel." And his call A at 11:49: "We will put a location near like a house or something and the plane is under a tree overhanging the road."

How it works now [Claude's numbers: `ROAD`, `SITE` and `TREE`]:
- **Its line.** `proc/valley.js` lays the road a chunk behind the stream, so its plan sees the stream's bends 256 m ahead. Each side of the stream has a line: the channel's bank, plus a gap of 1.5 m and the road's half width (1.75 m), softened over 12 m, with up to 4 m of its own wander. The road keeps 2 m inside the floor's edge where the floor has room, and never nearer the channel than the gap. So it runs past each bend's outside and does not follow each bend.
- **Where the floor has no room** (the canyons and the crevasses, about a quarter of the valley's length) the road cuts a shelf into the wall's foot, about 2 m deep and at most 4 m, until the tunnels come.
- **Its side** of the stream follows a slow wave (2.5 km). It keeps a side for 600 m or more, and it changes side only where the floor is steady. A change of side is an S of two 15 m turns and a straight, over a bridge where it meets the channel: 3 to 6 crossings in 20 km.
- **Its height**: the floor's, plus 0.15 m of gravel. The gravel is 3.5 m wide (one lane), flat across, and its shoulders blend into the ground over 1.2 m. A bridge is a deck at the road's height over the channel. In the game's first 6 km the grade stays under 6% and the sharpest turn is 9.7 m. Where the valley narrows or opens fast, a turn can be as sharp as 5 m.
- **The house** [Claude's stand-in]: a gable 8 m along the road and 6 m deep, 5 m from the road's edge on the side away from the stream. It is a block in the heights, with no inside.
- **The start's tree**: three capsules in the step: a trunk beside the road (0.18 m in radius, 4.2 m tall), a limb to 3.4 m over the road's middle, and its tip. With the fork's 5 at home, the world holds 8 capsules, the most that its uniform holds. They follow the world's scale.
- **The start.** A flight of the game starts at rest on the road under the limb, its nose down the road, on its gear, with its band full and its throttle at standby (`roadStart`). The player pushes the throttle up to roll along the road and take off (9.6). On the software GPU the start plane rolled 19.1 m and left the ground 3.9 s after the throttle, at 4.1 m/s.

Still to build: the tunnels (2.2, item 4). The road is a stand-in in the picture until the brush.

### 5.4 The world appears as a painting [new, with its first parts built]

Tony, 2026-12-18:
- "The ground and the world and trees build up like a Bob Ross painting, details layer on. Trees go from a fading in blob and a strike and enlarge as we approach, further brustrokes adding detail as they become more prominent features in the rendered painting frames. A smudge becomes defined moss on a crack that becomes a cleft as we fly and smash into it. The final model in the physics is some bark panels followed by some roots and the ground when we splat and fall. Only stuff we might hit enters the gpu physics sim, and only the part we will hit."
- "the world flow is simple gen (far) then details passes as resources are available on trees close to the current flight path."
- "simple segmented lines in 1/3rd meter segments with a curve function on the renderer that's matched by the 3d shapes. The world handler feeds trees to the physics as lines and diameters, and the ground similarly is a simple mesh." Trees can be destroyed: weapons can clear a path, and a player shoots limbs off to reach a pickup. Build 94's tree shapes (complex branches) are good.
- "The world, things we fly right past, might just be sprites growing and moving past the frame with a little transform to fake like branches rotating as we pass. But ones we are close enough to hit are 3d realized at that point. We do the opposite of a perspective trick, the branches and stuff pick a depth eventually, so things close enough have enough detail to transform their branches with."

[Claude's reading, given to Tony in the chat on 2026-12-18] The world's bound is a far line at the straight line's visible limit. As the plane advances, the canyon's slice lines make the valley, and the world links them into a ground mesh. Far away, each kind of tree is one standard sprite, scaled and tinted by the tree's own seed. Nearer, the tree's seed grows its own skeleton of 1/3 m lines, and the brush paints over it in flat strokes with a small false turn. Close, each branch picks its depth. In the flight's path, only the limbs that the plane may meet in the next 1 to 2 s go to the GPU, as lines and diameters, then bark panels, roots and the ground. Detail grows gradually as a tree comes near, so no hitch comes at contact. Brush strokes take the place of voxels.

**Built**:
- **The ground's mesh in the step** [b198, Tony's call 2A: "The contact and draw rules have to match the physics (test a plane rolling slowly on an uneven bumpy surface.)"]. The ground near the plane is a mesh of heights on a square grid: 64 cells of 0.25 m a side (16 m). Each cell splits on one diagonal. The step's contacts and the renderer take the same triangles, so the picture is the physics. A joint under the ground takes the face under it. A joint over the ground takes the plane square to the way from the nearest point of the triangles in the 3 by 3 cells around it, so a ridge turns the plane as a wheel rolls over it. The heights sit in the world's uniform (1057 vec4s).
- **The mesh follows the plane** [b199]. In the valley its middle stays within 4 m of the plane's middle, and its corner moves in steps of 4 m. Each move is an input in the log, so a replay moves it at the same steps, and a snapshot holds it. Its heights come from the valley every meter. In the valley no ground lies outside the mesh in the step: a part flung more than about 5 m from the plane falls through and leaves the screen.
- **The picture's stand-in** [b199]: tiles of 64 m at 4 m a cell around the eye (576 m), at most 2 new tiles a frame, colored by the valley's kind and lit by their faces, with a fog from 180 m to 290 m. The mesh draws the step's own ground over its square.

**Still to build**: the far line and the slice lines out to the visible limit, the detail passes near the flight path, the trees as lines of 1/3 m segments (far sprites, near skeletons, limbs in the path to the GPU), bark panels and roots in the step, trees that break, and the brush (5.1). The woods are the next big step after the engine step (2.2, item 6).

### 5.5 The forest, the wind and the air [b94 and new]

- The forest [b94]: a canopy with branch holes, meadows, boulders and a creek.
- [new] Thick upper branches with space below for small birds. Each cluster's outer branches carry leaves (a test for open sky), and the inner branches are sparse.
- [new] Forest cover on the valley's sides is a safe area to cruise, with points of interest, even tree houses with runways.
- A big plane has less room in the clear channel, but the wind tosses it far less than the dart.
- **The wind** [b94, the new code has none yet: the step's wind is zero]: a gentle headwind in the canopy, which sets the floor's slope while the dart flies. Above the trees, the wind is fickle and weaker, with occasional gusts. A descent to safety takes a deliberate struggle.
- **Thermals** [b94]: big ground zones of rising air. An orange ring on the ground marks each one, heat haze rises above it, and the minimap shows it. When the plane is too high, the thermals become obstacles, and their avoidance forces the plane nearer the trees. A thermal lifts a dart from the floor, with forgiveness, when the player levels the dart with the tabs [new: b71].
- **Slope lift** rises along the valley's sides. [b94]
- **The rim wind**: 5.2.
- **The floor's slope while the dart flies** [b94]: it falls 5% steeper than the reference dart's glide over the ground in the canopy headwind. The thermals carry the run, because the moves to collect parts cost speed and height. Steeper runs and flat meadows with thermals take turns. The floor never rises. (Tony's "A, ish": in the paper phase the floor falls at the glide rate.)

### 5.6 Pickups [bands built at b203, sticks and paper at b204, blades at b216, the rest b94 and new]

- Pickups sit around the trees, most of them in the branch holes, and some on open ground. In build 94 there were plenty to build with by the second garage, at 7200 m.
- The plane can do little about its height, so a tap collects a pickup in range, and its symbol pops. A pickup that the dart flies through counts 25 times [b71].
- Band pickups sit farther from wood as the plane grows. There are enough prop blades for a stock.
- Blades collected in flight go onto the props first, then into the stock (9.2).
- **Their sizes** [Tony, 2026-12-18, 19:56]: "Pickup sizes may vary up to 10. Stick pickups go up to 50. Paper pickups go up to 75.  Prop pickups go up to 16, one full prop." So a band pickup holds up to 10 bands, a stick pickup up to 50 matchsticks, a paper pickup up to 75 squares, and a prop pickup up to 16 blades (8 on each rotor).
- **Their icons** [Tony, 2026-12-18, 20:10, with his sheet of 16 brush icons]: "2,2 rubber bands 3,1 matchsticks 4,3 paper squares". By row and column of his sheet: a gold band in a figure eight, a match with a red head, and a square with a torn edge. Claude cut the three from the sheet and made its paper clear: `assets/icons/`.
- **The magnet** [built, Tony, 2026-12-18, 20:10]: "And let's have a little magnet power on by default, coming near they will chase you accelerating." A pickup within 3 m of the plane's middle chases it from rest at 8 m/s2, and the plane takes it when it arrives [Claude's numbers]. So a flight catches a pickup in one way, in place of build 94's grab (a joint of the plane within 0.35 m).

**How they work now** [built at b203 and b204, `proc/pickups.js`, the numbers are Claude's where his words give none]:
- One sits in each 8.3 m of the valley's way [10 m before b216], from 40 m past the start. It hangs up to 6 m to either side of the road's middle and 1 to 4 m over the ground. These sizes follow the world's scale.
- In each 50 m, one of the six holds bands, one holds paper, one holds blades [b216], and three hold sticks. So the other kinds stand as close as before b216. The seed and the place decide, so a valley always has the same pickups.
- A band pickup holds 1 to 10 bands, a stick pickup 5 to 50 sticks, a paper pickup 5 to 75 squares, and a blade pickup 2 to 16 blades. Sticks and paper come in fives and blades in pairs, each count as likely.
- **Generous at first** [b225, Tony, 2026-12-24, 17:55: "be generous at first with the drips."] (`gift` in `proc/pickups.js`): while the player's count is one engine and something is missing for the second one (9.1: its bands and its parts), each pickup that comes into view is a big one: 6 to 10 bands, 30 to 50 sticks or 40 to 75 squares, in the mix of the pickups that are missing of each, and no blades. The page decides it when the pickup first shows, and it counts on half of those that hang ahead [Claude's numbers]. After that the pickups are the valley's own again. So the second engine can go up after some 40 s of flight when the player takes every pickup, and after 70 s when he takes half (115 s and 234 s without the gifts). A crash that leaves one engine and few parts brings the gifts back.
- A tap takes one that lies within 60 m of the plane, up to 44 px from its mark (build 94's reach). The magnet takes one that the plane comes near.
- Its mark is Tony's band, his match or his paper square, with its count beside it. It shows within 60 m and grows as it nears. A take pops it, and it stays gone for that flight.
- Bands join the pool (9.2). Sticks and paper join the inventory (9.1). Blades go onto the engines (9.2).

Still to build: the pickups in the trees with the woods (5.4), and the dart's.

### 5.7 Later [later]

- A city level with subway vents and rooftop asphalt as thermals.
- Water, which breaks a plane that lacks the boat bottom: a rare collectible for boat trips down the river.
- A castle that never gets closer [Tony's spec].

## 6. The live structure [built]

Tony's call A at build 94 is the premise of the new code: the frame is one live structure, every joint a point mass and every stick and paper square a breakable link.

Tony's target at build 117: "Let's take it to the target design: The plane is meant to model a home made plane built of matchsticks, paper squares, and hot glue. The hot glue is what breaks. It breaks slightly sticky, sometimes pulling apart elastic before failing - often just losing surface adhesion and popping clean. So we are meant to be making a representation of this toy model plane. The plane should break cinematically, with real feeling collisions that break the plane apart and break parts off. ... I think euller is right out, we want a nice springy crunch around the poles and the fast throw should split both wings off while the fuselage carries on." And: "The structure must come to rest unless the aero is adding energy. The structure must stay together unless it's overloaded."

### 6.1 One model for every plane

- The dart and the matchstick plane are both live structures (Tony, 2026-12-02). No plane in play has a second, rigid model. The whole plane's motion comes from its joints. [built for the matchstick plane. new: the dart, 10.2]
- **Joint:** a point mass with a turn (Tony, 2026-12-08: call A at build 96). The turn carries no mass. A joint's mass is its own weights (a prop and its hamster wheel, a gear's wheel), half of each built stick on it, and a quarter of the paper of each square on it that is there [b170]. So a part's mass comes with its build and goes with its take or its leave.
- **Stick:** a stiff link between two joints. It stretches and compresses a little, and it snaps past its strength.
- **Glue joint:** the glue holds the angles between the sticks that meet at a joint. Each stick end bends against its joint's turn, and each stick twists between the turns of its two joints (call A at build 96). It bends a little, and it breaks past its strength.
- **Paper square:** paper on four joints. Its two diagonal ties carry shear in pull only. The square is also a lift surface (7).
- **Wire:** steel of 0.6 mm in the gear (9.6). [b212, Tony, 2026-12-22, 20:11 and 21:04: "Those legs are made of springy wire. So is the tail pin. It's meant to have that little bounce.", "And the wire is glued with all the segments through the line it's connected."] Along its length a wire holds as a stick does. Its bend sits between the wheel's or the pin's joint and the ground: a spring of 80 N/m under each (6.5). A wire's glued ends do not crack, and a push of 60 N along it snaps it. A wire is a stick with a wheel or a pin at one end.
- **Crease:** on the dart, a hinge in the folded sheet (10.2).
- **Piece:** a set of joints still linked together. The plane is one piece until a break cuts it.
- **Cell:** a group of joints and links, such as one bay of a wing. Cells nest in a tree. The solver's blocks come from the tree (6.7).

How the frame feels (Tony, builds 30, 31 and 72):
- Between flexible and rigid: a little flex across a span, damped so the frame does not ring.
- A flat or single-line frame flops as built. A linked triangle is the stiff base, and planes grow in 3D.
- "Wiggly and a bit wibbly": a tab pulled too hard can break the frame, because the plane is 20 g of glue and matchsticks.
- A well-designed plane feels robust, and it survives the loss of a wing tip.

### 6.2 Strength and breaks [built]

Each break comes at a slot's end, so its load moves to the links nearby in the next slot, and a crack spreads with no script. A break removes links, and a repair or a grown part adds links: the next step runs on the changed structure, with no rebuild, no swap and no job.

- **A glued end breaks** when it bends past its break bend: 0.0286 rad from build 94's glue (2 MPa, Tony's feel number: "Glue strength will end up a feel tuning"), times the end's own share. The share is Tony's break dice (build 75) on the live structure: a seeded scatter of up to 25% either way, from a hash of the stick, its end and its count of builds. So the most loaded end usually breaks first, but not always.
- **The glue at a joint is one lump** [b230; Tony, 2026-12-24, 22:01: "It's gotta be a little stronger", "Let's try 2/3rds back to 226, though the damage spreads to everything right now, and I want it to shatter clean kinda without breaking the bulk so much in a light crash.", and 22:23: "some splintering was desirable to keep the carnage feel and blow some panels around"]. While every end at a joint holds, each of them holds 1.5 times its strength, in bend and in pull. Once one lets go, each end that is left holds 0.8 times. Once all of a joint's ends let go [b234; 60% of them at b230 to b233, which took the plane's strength away with its paper in a hard crash], it holds no paper: each square there lets go of it with the two edges that meet there, and takes no new paper until sticks hold it again. So a sound joint takes more, a joint that starts to go goes whole, and the load leaves its neighbors. [Claude's numbers, from a ladder of crashes: at 6 m/s and 45 degrees 18 ends at 9 joints in place of 75 at 43.]
- **The glue's grip in pull** [Tony's call 1B at build 112]: the glue wraps each stick's end one stick width deep and grips its four sides, so a pull lets go of the weaker glued end at 37.9 N times its share.
- **A cracked end** [Tony's call 2A at build 112, and his 2B at build 117]: cracked glue cannot pull, so the stick holds push only, plus a tack. Each cracked end's glue string pulls with 0.05 N, which fades to nothing at 6 cm of stretch (Tony: "just fade over stretch so that 6cm has no holding force left, the link severs, and the part falls away"). At the fade the stick severs: it holds nothing, its paper lets go, and the page draws it from its glued end.
- **Torn glue drags** [b234; Tony at build 117 on the hot glue: "sometimes pulling apart elastic before failing"]: a cracked end does not turn freely. It holds against its turn with the glue's own stiffness up to its break bend, and past that with the moment at which it broke, and it stays where it stops. So the torn parts of a plane slow down on their cracks and keep near their places. Up to b233 they swung on until the plane lay folded up. Under one of the spider's webs the web turns the end (9.6).
- **A stick snaps** when a contact between its joints bends it past the wood's strength, or when its push along its length passes 60 N (Tony's "A. 60N", 2026-12-16). The snap has no dice. A snapped stick holds no pull and no paper, and its halves stay on their joints. While they fold they push on each other [b234]: the splinters at the break hold half of the wood's strength [Claude's number], so the push is twice that moment over the root of L^2 - l^2, 16 N at the break and 2 to 4 N from there on, and a whole fold takes 0.13 J. They push as long as something else holds their two parts together. A pull snaps no wood: it tests the glue.
- **A hard crash** [b234; Tony, 2026-12-25, 06:54: "These are still smashing down to little lumps in a hard crash. The whole plane is gone after a hard hit, still.  I thought I said 2/3rds of the way back to the lesser destruction we had before.   The old nose crashes were almost perfect."]: the nose crumples, some panels fly, the tail bends, and the plane stays a plane. In the lab's four hard crashes of the start plane (8 and 10 m/s, straight down and at 45 and 60 degrees) 77% of the plane still stands in its shape: 74% at b226, 64% at b227, 48% at b231. 82% of its squares stay whole: 84%, 74% and 50%. Build 226's solve had lost a crash's speed by its own error, with no load in the frame. Since b227 it loses none, so what breaks must take the speed, as in his target of build 117: in a collision the sticks take their break energy from the plane's motion. In a straight dive at 10 m/s the whole plane's wings come off at their roots in large pieces, and that stays [Tony's A, 2026-12-25, 10:23].
- **The paper never tears** [Tony at build 111]: "The desired effect is that squares flex and fly away, rather than modeling surface crinkles or tears. We will assume the paper never tears. This leaves the glue the weak link of the plane." A tie pulls along its diagonal and never pushes (Tony at build 117: "Paper should not hold force under compression. (Diagonals till glue failure count.").
- **The peel** [Tony at build 110: "In real life it's the outermost layer of the paper that peels generally."]. Each edge of a square is glued along its stick and peels by Kendall's peel: a pull P per width at the angle a peels the edge when P (1 - cos a) reaches the glue's grip as a peel energy, 30 J/m^2. A paper edge lets go where the glue's grip is weaker, on the stick or on the paper (Tony at build 117). The paper covers the outside of the faces it is pasted on (Tony at build 111), so an edge peels only outward. A strip with an edge that lets go holds nothing.
- **The band's peel** [b148]: a square that holds by two edges that face each other (a cut crosses it) peels by the paper's own stretch, at about 2.9% to 4.8%, on its weaker glue line by the dice [Claude: told to Tony with build 148, "Tell me if the plane must keep all of them", with no answer since].
- **A square that bends** [b221; Tony, 2026-12-24, 09:57: "when a square deforms, at least two sides of the paper must have come loose. Paper is a lot of our strength."]: paper does not take a new shape. A corner that stands off its angle by more than the glue of its two sticks can bend (twice the break bend, 3.3 degrees) lets the weaker of its two seams go. A side whose length is off by the break bend lets its own seam go, because its stick came off a joint. A strip whose two spars are twisted against each other lets the weaker of their seams go. When one side alone is loose after that, the weaker of its two neighbors goes too. All of it by the seams' dice. So a square that lost its shape has two loose sides or more, and it holds nothing across them. [Claude: the law and its limit, from the glue's own numbers.] Up to b220 a crushed square kept all four sides glued at 64 degrees. A landing at 1.5 m/s of sink costs no paper (the lab).
- **A stick across a bare square** [b221; Tony, 2026-12-24, 09:57: "Put sticks across the diagonal as needed for the depapering process. We might be about to add a ton of structure that only exists when paper is short and is taken down when papered. This needs to not calc while it's dead. Let's actually just add a state to the existing paper calcs and draw the stick."]: a square with no paper can hold a stick across one of its diagonals, the shorter one. It is a state of the square's mark, and the paper's own two ties hold as that stick does: each pulls with a stick's stiffness, so the square is as stiff to either side as with one stick that pulls and pushes. It lets go at the grip of its weaker glued end, and then it shows in red. It weighs 127 mg, as a stick of its length (the paper of the same square: 52 mg), and it lifts nothing. With paper on the square nothing of it is computed.
- **The seams' dice** [Tony, 2026-12-16, 21:37: "put critical fails down near 5", and "Both" at build 181]: each paper seam rolls its own dice, and one seam in 20 is a critical fail at 5/7 of the glue's strength [Claude: the d20].
- **Overspeed** [Tony, 2026-12-16, 21:25 and 21:37: "Oh, when speed is over 7ish, we should start losing squares to overspeed", and "A. but it should be very gradual if we're scaling by glue dice, put critical fails down near 5. And calc each seam so all have to fail for it to fly away. Very spread out, maybe a global proc cap, like a few per second"]. A seam's limit is 7 m/s times its dice, at the square's own airspeed. One seam lets go at a time, the most past its limit first, at most 3 a second [Claude's number from "a few per second"]. **The zip** [Tony, 2026-12-17: "A." and "Like a whole square"]: a seam's limit falls with the square root of its square's seams that still hold, so a whole square, a whole strip too, holds to 7 m/s times its dice, and a square with fewer seams lets go sooner.
- **The paper's flag** [Tony, 2026-12-17, 22:08: "Skip paper that would peel"]: a square that would peel again at once, if the spider patched it now, carries a flag. The spider leaves it until the plane slows. Since b221 the flag has two more meanings. A square that stands out of its shape gets no paper, because new paper would let go at once. And a bare square once a corner of it stood off its shape by 0.35 of what paper takes needs a stick across [Claude's number, 0.5 up to b221: in the lab an end of the start plane's bare nose cracked while its squares stood off by 0.4 of it].
- **New dice for each build** [Tony, 2026-12-16, 21:41: "When the spider repairs stuff it should get new dice"]: each part counts its builds, and the dice's hash reads the count.

Still to build:
- **Paper's glue strings** [Tony after build 198]: "The sticky glue breaks that string out are meant to be on the paper that falls off. So it can dangle speed lost squares a bit before breaking away." Today only a stick's cracked end has a string.

### 6.3 What the structure must do

Each line is a test of the matchstick plane at its sizes, unless it names a plane. [new: no build runs them as a set yet. The throws, the nosedive and the double tap's cut test parts of them]

1. A hit crumples the frame at the hit, and the far frame stays as stiff as its material. (The build 94 prototype failed both halves of this test.)
2. A tree nip snaps a wing tip at its weak point. The rest of the plane feels only part of the tip's momentum, and the spider has a chance to reel the tip to the plane. (b71)
3. A tree fork severs both wings and the outer engines, and the middle continues. The spider catches one part, and time slows for the impact. (b87)
4. Too much speed breaks the wings free. A long wing folds back first. (b44, b74)
5. A hard bounce splits the back, and parts droop. (b44)
6. A crack shears a major segment cleanly, with one or more points still connected. The plane loses a wing and continues with a stumble. (b44)
7. A part can hang from one link. A second break on a loose part tears it free. (b46)
8. The plane feels a loose part only as weight at its joint. A very flexible joint can still fly. A break can hinge on two points. (b46, b49)
9. A load-bearing part, like the rudder, flaps and breaks free at high speed. At low speed the spider may catch it in time. (b46)
10. Speed tears a loose part free only in gusts and pull-ups. The physics decides. (b50)
11. A full control stroke at 80% levers breaks nothing. At full levers a few single sticks may crack, and the spider replaces them. (b90)

M1's proofs on a tree [Tony at build 103]: a flat ground and one tree with a low Y fork, a thick left arm (a limb) and a thin right arm (a branch). A throw from home hits both arms at once, each at the middle of a wing's span: barely (it crumples the first bit of the wing), solid (half to three quarters of the wing) and fast (it blows the wings off). [built: the throws at home, in the accept test]

### 6.4 Pieces, leaves and joins [built]

Tony at build 129: "pieces could mean both loose sticks or a wing and engine cut off. The slice of the boss sword destroys an engine and the ranks beside it, and we have a progression based amount of recovery chance built on this physics engine later. So large segments that aren't recovered can fall out of the sim as they fall out of view, and we can replace them with a static item to fall to the terrain or omit that, the game isn't about picking up the pieces, that's a stretch goal."

- **The pieces' search** runs on the GPU when the summary's counts of breaks change. A joint's piece is the least joint that it still holds to through live links. Each piece takes its own rigid move in the step, its own length of each correction (6.7) and its own lattice (7).
- **The plane** is the heaviest piece that a cut made from the plane (Tony at build 142: "The heaviest part, naturally. A."). The summary follows the plane, so the view, the trims and the status line follow it.
- **A loose stick or square stays in the GPU engine** [Tony's call 2A, 2026-12-11, and again at build 146: "A. Till its offscreen then it disappears. The visual representation will curl and ripple smoothly."]. The same air flies it.
- **Paper that flaps** [b148, Tony, 2026-12-12: "they can flap with one stuck edge or more"]. A corner of a square is loose when both edges that meet at it are loose. So a square is whole, a flap (one glued edge: a rigid sheet on a hinge, with its weight and the flat plate's air), a fold (two glued edges that meet: the loose half turns on the diagonal), or a loose square. A flap does not push its frame back [a limit]. **When the glue of a hanging sheet holds again** (she patched it, or she mended a stick under it), it is glued in the structure at once, and the sheet turns on its hinge to its place in up to 0.5 s of game time, with no jump [b224, Tony, 2026-12-24, 17:12: "I'm noticing paper hanging that pops into place instead of smoothly sliding.", the time is Claude's] (`papS` in `particle/frame.wgsl`, `paper` in `test/cpu_step.js`). A sheet that gets a second edge does so too, and then hangs by the two.
- **A loose square flies** [b149]: a free flat sheet with the paper's own mass (22.5 g/m^2), the flat plate's air at its center of pressure, and a thin plate's spin. It sinks flat at about 0.55 m/s in still air, sways, and the sway dies (Tony's "1. A." at build 149). On the ground it lies flat and rests.
- **The leave off the screen** [b150 to b153]. The draw's kernels note what showed in each frame. A loose square or a cut part that did not show for 1 s of game time leaves the step, by an input in the log, at least half a second of game time after the leave before it [Claude's numbers]. No part leaves while the plane rests on the ground or the spider's webs pull [b219]. A part that left holds still and draws nothing, and the air lets it go.
- **A change each half second** [Tony, 2026-12-12: "No it's to force the sim to smoothly accept changes a half second apart all the time."]. One part joins or leaves at a time, with no stall and no jolt. Growth, repairs and damage all come as such changes.
- **What is missing is repaired in place** [Tony, 2026-12-13: "What is missing of a wing will most often be a patchwork repaired in place."]. The engine holds the biggest plane at all times. A part that is not built yet and a part that was lost are the same state: a gone joint, or a stick with the mark 64. **The join** [b154, b155]: an input names one part, a stick or a square, and the step builds it in its place. A square's repair takes its place in the engine back, so paper of that square that still flies goes then.
- **The plane that is not whole at home** [b156]: the start plane is the whole design with its outer parts gone (home's image), so the growth and a repair are one mechanism.
- **The mend of a damaged stick** [b156, Tony, 2026-12-14: "the structure gets covered over emergency like then tweaked and fixed later on the damaged but holding spars"]: a cracked stick that still stands on the plane gets its glue back.
- **A take** [b158, Tony, 2026-12-15: "reconfigured one piece at a time after its been broken, then built again"]: an input takes one part off, the paper on a stick first. A joint with no stick left goes with its last stick, in the same step [b205; before that it waited for the end of the pieces' search, and in a super build no search ended].
- **A part that bent** [b218, the repair in place; Tony, 2026-12-23, 21:30: "I think, when repairing a big mangled mess, that it's just cutting it off and it's timing out. It's meant to smooth the red sticks into shape repairing broken sticks in place. I think this needs to be a gradual walk of adjustments till the plane is back into shape. I think the first fix breaks the further parts off."]. A damaged stick that stands too far off its design to glue has the mark 128, and a build of it does nothing [b189].
  - **A chunk** [b231; Tony, 2026-12-24, 22:01: "You bounce fairly light, crack a wing middle and it gets fused at a crazy angle and the only way to fix it was crash and float.", 22:11: "Rather than webbing the whole plane, the spider webs and fixes the largest near chunk. There was a prototype with spec in build 94.", and 23:44: "She webs right quick as the joints go below a critical amount."]: a part of the plane that fewer than five joints hold [b234; Tony, 2026-12-25, 06:54, asked for fewer than three (A) or fewer than five (B): "A. But she should start catching at B"; fewer than three at b231], or a knot of sticks that stand too far off to glue. She finds it in each read of the breaks and webs it at once, in the air and on the ground. One chunk at a time: first those out of their place, then those of three joints or more that fewer than three joints hold [b234, his A: three joints fix a part, and with two it swings as on a hinge], then the largest. While her webs pull she does her other work. As soon as a stick of the chunk fits she glues it, before all other work: the sticks between the chunk and the plane first, then the chunk's other cracks, then its paper, 0.05 s each [Claude]. In the lab a wing that cracks through in a cruise is whole again after 0.74 s, and it never stands more than 2.4 mm off its place [b234; 1.2 s and 11 mm at b231].
  - **In the air** a web lies along each of its damaged sticks (9.6). A part that broke off whole is caught only in its first 0.4 s, and only while it is within 0.25 m [Claude]. In the lab a wing's end that was cut clean off came back in 0.8 s and was glued on 1.8 s after the cut, in flight.
  - **At rest on the ground a bent wing unrolls from the fuselage out** [b239]. Tony, 2026-12-25, 10:23: "But the repair/straightening step should be more successful.  As it is, it is still kinda building everything twice instead of 3/4 and done, building parts that break a minute later. The wing should be worked flay outside in. And the motion should propagatethrough the structure as er go such that a "curled up/rolled up" wing unwinds from the root without breaking off or losing all its paper twice." And at 12:59, on how fast (asked: about 1 s, or 2 to 3 s) and on "outside in": "1. C 20 seconds would be fine even. It should come by adjusting the inner edge pont and smoothing the damage out the end.  You might get it mostly into shape and then crane it over. 2. I was thinking of it rolled outside in. So to correct it you start at the famage closest to the fuselage and each segment pulls the outer in without breaking cause it's rigged with webs.  Starting at the tip would be impossible to clear given the constraints, the inside flat would exceed the diameter.  To unroll we go fuselage out."
    - She works on one segment at a time: the damage between the sound part of the plane and one part that hangs on it. The first segment is the one closest to the fuselage.
    - Her webs hold every other damaged stick as it stands, so all that hangs beyond the segment is rigged as one body. It goes home as one, its inner edge first, and nothing in it bends (9.6).
    - Once the sticks of the segment fit she glues them, and then their paper. The next segment is the one behind it, out to the tip, and then comes the next limb. What still holds keeps its glue and its paper.
    - At b235 all the folds opened at the same time. At b218 to b234 a damaged stick held nothing while the webs pulled, so a wing that hung on its cracks fell apart at that moment, and she built it twice.
  - **A chunk that does not come home** in 1.5 s (4 s on the ground) is left alone for 4 s [Claude], and then she tries it again.
  - **The other bent sticks** wait for the webs. A small part on them (up to 4 joints [Claude's number]) she changes as before: the stick comes off when the stick for its place is at hand, and that one goes in before the next bent one comes off, so a bay keeps its other sticks [b189, Tony's A of 2026-12-17, 16:39, and b207]. The bent sticks of an engine's hull stay on in the air [b222]: the engine stops with the first one that comes off. A plane that is bent gets no next engine, and her line says how many sticks are bent.
  - **A super build** webs the whole plane at once [b231, Claude, for Tony's "As it is even super build is useless."]. In the lab a crashed start plane with 94 cracked ends had 7 left after 0.9 s, still in the air.
  - **What a mend costs**: her glue alone for a cracked end, and for a stick whose link let go, since its wood is whole. A new stick only for a snapped one.
  - **A mend at a joint with other cracks** [b230] must fit within 0.8 times the glue's break bend (1.3 degrees), since it holds no more there (6.2).
- **A new stick between two joints that stand** [b205]: the plane bends as it flies, so the two joints stand a little off the stick's length and angle. She pulls them to the stick: a new stick is glued up to 1.5 times the glue's break bend and 1 mm off its place [Claude's numbers, from flights of the growth], and the frame gives. A damaged stick keeps build 189's rule, 0.2 mm. Under that rule for both, the two-engine plane kept holes that nothing closed, one of them in the right engine's keel, so that engine never pulled.
- **She looks again** [b212]: a new stick that stands too far off at the read waits, and a stick that comes to fit starts no read of its own. So while she rests and such a stick waits, she looks at the marks again each quarter second [Claude's number]. Before, the last 10 parts of a new engine's tail could wait for good, and no further engine came.

Still to build:
- **The split plane flies itself together** [Tony at build 137: 2.3, item 10], and the spider's join of a piece [Tony, with build 137's reports: "The [mechanism] will collapse the dead cells and pull the points connecting across the split together."]. Another piece stays live while it can return [b84, b85]: while it is in view, its elevators stay touchable and the auto trim trims it as its own body. A lucky flip can bring it near enough for the grapple and the spider to winch it back.
- **The row's shunt** (2.3, item 9): only a whole chord-deep cut, the sword's or the double tap's, may be stepped shut, so the wing closes at the cut and its empty row lies at its end.
- A chance to recover a piece, which grows with progression, and the spider's bundles of a lost piece on the ground (a stretch goal).
- **A lost part in view never vanishes** [b218; Tony, 2026-12-23, 21:37: "Stuff inside the camera view isn't meant to vanish. The main camera, second little one don't count. If we can see it we try to retrieve it.", after 19:54, on a nose that broke off at its root: "instead of pulling the near pieces to position, the entire nose vanished right there in front of my face."]. At rest on the ground the webs bring it back (9.6). In the air, and while something holds it where the webs cannot move it (a tree), its place waits until the part is off the screen. Then it leaves as above, and she builds the place again. Builds 207 to 217 let such a part leave in view, 5 s after it broke off. Since b219 no part leaves at all while the plane rests on the ground or the webs pull, in the view or out of it: on the phone's narrow screen the camera flies round the plane, the cut end of the tailplane was out of the view for a second, and it left from her webs a hand's width from its place.

### 6.5 Contacts [built]

- **The ground** is the mesh in the step (5.4). A wheel touches at its rim, a radius out from its joint [b198].
- **A leg's spring** [b212]: the ground pushes a wheel's or a pin's joint with the leg's stiffness, 80 N/m, in place of its own. The joint sinks under the ground by the wire's bend, and the draw lifts the wheel or the pin by that bend, so it stands on the ground. A leg gives back less the faster it springs out: its stiffness times 1 - v / (1 m/s), down to a twentieth, with v the joint's speed off the ground at the slot's start. Without this a slam throws the plane. [Claude's numbers]
- **A lost part** touches the ground and the trees with its own speed, and it sets a short step only by that speed [b208]. A part that left the step touches nothing.
- **Under the ground**: the ground lets a joint that the spider built under it pass, until the plane has carried it out [b208; before, it was thrown out at 16 m/s]. A new leg takes the weight slowly, from none to its whole share in 1.5 s, so it lifts the plane onto it [b212, Claude's number].
- **Trees** are capsules: the fork's 5 at home and the start's tree's 3. A tree can hit a stick between its joints.
- **A contact** is a stiff spring on one side of a surface. Each joint keeps its 3 nearest surfaces, and each stick keeps one point between its joints. The stiffness comes from the materials with no new number: wood on bark 827 kN/m (a matchstick along its length), the ground 33 kN/m. No restitution sets the bounce: the bounce comes from the springs and the frame (Tony's call 2A at build 104).
- **Friction**: Coulomb's, at build 94's 0.5. A wheel rolls along its hull at 0.08 and grips across it at 0.5, and the tail's pin drags at half the frame's friction [b176]. No wheel brakes (Tony's A, 2026-12-16, 20:26).
- **Where contacts come from**: each slot finds them on its free move, with a margin of 2 mm, and searches again after each round of the solve [b180]. The contacts' solver numbers stay as Tony took them at build 104: the margin 2 mm, 3 surfaces a joint, a slide of 0.01 m/s, and every contact counts in the coarse correction [b227].
- **Heights** come from a place's high and low parts, so a contact's push matches the CPU step's [b183, b184].
- **A crash comes to rest** [b183 to b188, Tony's "A" of 2026-12-17, 07:55: "every crash comes to rest"]: the end's rigid correction for each piece (6.7) puts the crumpled plane's whole weight on its springs, so its friction holds. The ground stops a frame's joint at the slot's end, and a leg's joint not [b212].

Still to build: the woods' trees (5.4), the birds' talons, beaks, rocks and bites as pushes and pulls on the joints they touch (12.5), and water [later].

### 6.6 The body frame [built]

- The game reads the plane's place, attitude and rates from its body frame: the rigid frame that best fits the piece's joints to their designed places, weighted by mass. The balance point is the piece's mass center.
- The air's first kernels fit it on the GPU in each slot with the air, over the plane's own joints. The camera, the trims, the spider and later the birds read it.
- When the balance point moves, the camera's anchor glides to the new middle.

### 6.7 The solver [built]

- **One fixed step** in game time: h = 1/120 s. On one device the same inputs give the same flight, bit for bit. Two GPUs round numbers differently, so a flight on another device comes out close, not bit for bit (Tony, 2026-12-08).
- **The effort follows the slow motion alone**, never the device's speed, so every device flies the same plane.
- **The objective**: each slot lowers the step's objective, the energy plus the inertia's pull toward the predicted places. The start takes the point of least objective on the line from the shape carried rigidly toward the predicted places to the predicted places, so a solve adds no strain.
- **The solve**: two rounds of a sweep (each joint's own Newton step on its place and its turn, by colors, and each step lowers the objective) and a coarse correction (fixed blocks of joints, solved together exactly), then a final sweep, then the end's rigid correction (each piece of two joints or more moved as one rigid body to its least objective, with its contacts and friction). Each piece takes its own length on each line.
- **The coarse correction** [b227; Tony, 2026-12-22, 18:57: "The problem is those long bits on the cpu. That's meant to be figured on gpu."; `proc/blocks.js`, `blkR` to `blkZ` in `particle/frame.wgsl`, `coarse` in `test/cpu_step.js`]. The design gives fixed blocks, 266 on the matchstick plane: the hulls' joints by their ranks along the hull, every other joint by its cell of the tree, and each wheel and pin alone. A block moves as a rigid body. In each round the GPU adds up what holds the blocks from the sticks, the glue, the paper, the contacts and the air as they stand in that moment, and then it solves all blocks together exactly, in an order that the design fixes (27 levels, each block's matrix once). So a load reaches the far end of the plane in one step, whatever broke or grew in the step before. No job runs on the CPU for it.
- **After a break** each piece still takes its own length of the correction. A block that a break cut through belongs to the plane if it holds one of the plane's joints, so every joint of the plane takes part. The other piece's joints in it move by their sweeps, and they hold their neighbors as fixed points.
- **The contacts** are in the same matrix, all of them, each friction with its stiffness at that moment.
- **The time step**: variable-step BDF2 in every slot (Tony's call B at build 118), but a slot of h whose move touches the ground runs by implicit Euler (Tony's "A. But consider takeoff." at build 175), so a plane that sits, rolls or lands slowly comes to rest. A hit's substeps keep BDF2 and their crunch (Tony at build 117: "I think euller is right out").
- **A hit's substeps** [Tony's call 1A at build 121 and "1. A." at build 122]: a slot near a contact is h / 2^j, the longest in which each approaching contact moves at most one margin (2 mm), to h / 128. After a hit a slot's time regrows at most twofold a slot. A leg on the ground is no hit: its slots stay whole, by implicit Euler [b212].
- **Hot glue as a standard solid** [b121, b124, Tony's target at build 117]: the glue's own spring stands beside four relaxations at 1, 10, 100 and 1000 Hz, set so the loss tangent at 1 Hz is EVA hot melt's 0.2. A glued end breaks when its bend passes its break bend.

The handoff's known limits list the solver's open faults (the contact's change as two f32 totals, a toppling piece's f32 spread, the first slot of a tree hit on the phone).

## 7. The air [built]

- **A vortex lattice on the paper squares** (build 94's own code): Kutta-Joukowski lift, vortex lift at the leading-edge row, a stall blend to flat-plate drag, and laminar skin friction (Blasius).
- **One panel for each lifting paper square** [Tony's call 1A at build 130]. A panel's corners are its square's joints, so its normal, its speed and its force come from them and go to them. Flex, crumple and control bends change the lift where they happen. Covering paper on a truss gives skin friction only.
- **Lost paper leaves the lattice** [b136]: a panel's fill follows the share of its square's field that still holds, and a panel with no paper leaves the solved form by an exact correction, one panel a step, the lowest first.
- **Each body on its own lattice** [Tony's call C after build 144, and at build 146: "We're in the middle of aero. Finish."]. Each body flies on its own lattice, and the flow between the bodies comes from their true places in each step. A part that left its group flies as flat plates until its lattice acts, 48 steps after the read (6.7).
- **The flaps bend** [b132]: a strip's angle turns its spars' rest direction at their roots, so the glue pulls the strip to its angle, and the lattice meets the bent strip at its true place (9.3).
- **The props' pull** [b156, Tony's "B" at build 154: the props pull with a steady force]: each prop pulls its hull's front joint along that joint's own nose, so a prop on a broken-off part pulls that part. Each prop takes its share of the lever's pull by the trim's differential (Tony's "B" at build 166) [b167]. A prop pulls once its band spar is built [b166].
- **A stick feels drag along its length.** A brace counts as paper for drag (an arcade cheat, build 72). A stick at the edge of paper takes the same faired drag while a square on it has paper, and four times as much, a bare stick's, once none has [b222; Tony, 2026-12-24, 09:57, on lean coverings: "likely higher drag"]. Up to b221 a plane that lost its coverings flew with less drag than before.
- **The stall onset of the plane as it stands** [b205]: all the flat paper of a body stalls as one wing, at an angle that comes from its own span and area. A plane that grows, and one that lost a part, stalls as the plane that it is. Builds 166 to 204 gave each panel the onset of the smallest plane that has it, so the older half of a two-engine plane's wing stalled 3 degrees later than the newer half, and the plane flew with one wing's strips down.

Still to build:
- **The wind** (5.5): the canopy wind, the top wind, gusts, thermals and slope lift.
- **Control derivatives** from the live lattice, for the spider's pilot and the b94 trims (9.4). The auto trim reads the rigid lattice today.
- A flap's own wash in the lattice: a flap's air is the wind and its own motion alone today.

## 8. Time and the big moments

### 8.1 The clocks [built]

- Game time runs at the options' scale: the top pip in normal play, 60% of real time to start (4.5). The accept test's flights take 100% as their top.
- Slow motion eases the scale from the top pip toward the bottom pip, and the sim takes shorter slots as it falls (8.2).
- The clock counts each slot that went to the GPU at its own time, and at most twice the slot before it [b181]. When the GPU's answers come late, game time slows, and the frames never wait (15.2). [Tony, 2026-12-02. The GPU: 2026-12-08]
- The camera, the controls, the hit-stop and the overlay run in real time. So the player has real time to act in a slow crash.
- **The hit-stop** [b94: 60 ms, not built]: it holds game time still for 40 to 70 ms of real time at a big break. The new clock has its hold, and nothing sets it yet.

### 8.2 Slow motion [built]

Tony, 2026-12-17, 01:40: "Bring back cinematic eased slomo for the impact. On first contact, calculate if 10 sticks will break. If yes, reduce the timestep of the sim to slow time during impact. Ease the timestep smoothly in and out, as the plane crashes through the gap." At 01:57: "Do a fast approx solve of the one rank and decide the slowmo factor down to 15% time if we may lose 15 parts." At 02:00: "this time we are doing the slowmo by changing the timestep". And after build 145: "Extra time dilation is encouraged to show all the bits flying off."

- **The trigger**: a hit's first slot, where the fastest contact of the plane's own comes in faster than the stop speed (0.4 m/s), after slots with no hit. A lost part's hits start no slow motion and turn no camera [b208], and neither does a landing on the legs [b212].
- **The cut's guess** [Tony's "B." at build 181]. A spring of the wood's or the ground's stiffness in series with a stick's gives the hit's peak force. The cut lies on the rank's side toward the middle on a wing, or one stick length in on the middle line (a nose or a tail). When the peak passes the hold of the sticks across the cut (37.9 N a glued end in pull), the depth is the parts beyond the cut over 15 (Tony's number), at most 1. Short of it, the hit is a crumple, and its depth is that share times the hit's energy over the energy that the spring holds at the cut's force, so a crumple is always lighter than a cut.
- **The scale**: depth 1 is the bottom pip, and the scale is top x (bottom / top)^depth, even in its logarithm.
- **The ease**: the depth rides a critically damped spring in real time, 12 rad/s into a hit and 3 rad/s out of it [Claude].
- **The hold**: the depth holds while the plane's own hits and breaks go on, and for the impact time's low pip after the last of them (4.5: 0.8 s of real time to start).
- **The time step**: the slots take the least kind of slot for the scale (a step of h / 2^j), so a frame keeps about the slots of normal play, and the slow motion costs the GPU no more than normal play. A hit's own substeps still come where its contacts need them (6.7). A slot of h that rests on a contact with no impact stays at h [b182].

Still to build:
- Several enemy attacks also slow time [new: b87], with the birds.
- A part that hangs by a thread counts as breakage, for a dramatic rescue and time to act (Tony, builds 88 to 90). It comes with the spider's catch (11.2). Build 94's count of lost sticks did that, and the cut's guess replaced the count in the new code.

### 8.3 The big moments [b94 and new]

- A hit gets its first response on its own frame: hit-stop, flash, debris, sound and a camera nudge. [b94 in part. built: the slow motion and the crash camera]
- A tell before a break: a stick bows and shifts its tint as it nears its limit, and the creak reads the same strain. [new: perf spec. The load colors of 5.1]
- A tell on the wings: the frame's ink stroke through the paper darkens where the paper pulls against its stick [later, Tony, 2026-12-11: "Stress will be apparent on wings as the pull against the frame darkens the ink strike of the frame through the paper."].
- In slow motion, the structure's ripple shows exaggerated. [new: b87]
- Hero shots on impacts. [new: b87. The crash camera (9.5) is their first form]
- Slow-motion sound deepens and crunches as time slows. [built at b226: 14]
- The paper ripple [b94 in part]: rippling false folds travel over the plane, each a crease with a high center and a small shadow inside it. They show airspeed and the paper's fragility: angular, like wings that shake, a little chaotic, and driven by the forces on each wing part. A traveling "pond ripple" came closer than random creases on each face. On the live structure, the ripple reads each panel's load and bend.

## 9. The matchstick plane

### 9.1 The plane and its growth

**Tony's calls on the one plane**:
- 2026-12-15, after he flew build 156: "We should start from a wee one prop plane. The game is about smoothly growing the plane bigger and bigger by collecting bits. For now the bits are free and we're tuning the feel of it."
- 2026-12-15, after build 157's report: "Small to big. The minimal 1 prop plane, to beyond the big daddy, smoothly grown as it's flown, reconfigured one piece at a time after its been broken, then built again. There is only the one matchstick plane, that smoothly grows larger. This is a detailed game system, the procedurally growing and shifting plane." And: "I'm expecting at least one plane design phase during the proceduralize the plane phase."
- 2026-12-15, 13:02 to 13:17: "You can start with 1 tail but dual and more tail/fuselage is desirable, else one hit takes the whole tail authority out. Thin[k] of the plane growing more like an animal maturing. The plane is the players baby. They want to grow it big and collect more parts and fly higher and farther and bigger. They start with too few bands to continuously fly a small plane and hoard them till a huge plane always has plenty of extra thrust stored. They start with a handful of sticks and paper and collect and grow. ... The plane should start small, and grow bigger until it's silly looking. There will be a performance based max size eventually." And: "The stages should start easy to take off/land and the big plane can be hardest to take off. Early game will have a pulse and glide phase where the player has to land and wait for the hamster, and struggles along till they have enough rubber bands collected to stay going. Rubber bands are generally not lost, though half the band count in that one engine is cut with a fully lost engine. The small plane should be nimble where the later plane will need planning ahead. We're growing up from write brothers to AC 130. We are not frog or bird planes, that was what is referred to as a metaphor." And: "We grow up to planes with at least three tails. Cause the birds attack the tail so you need resilience via some redundancy."
- 2026-12-15, 15:12 and 15:19: "There is one matchstick plane stage, that grows smoothly from one prop to two props with an oddly big wing on one side, and then two props, and the trim accounts off-balance configuration so the plane remains mostly stable as it goes. And it grows on to 5 props and more, in one smooth grow. A little bit of wing sweep angle is desirable. Lower dihedral is desirable. Stable flight is desirable." On the windows: "The windows open to the top (remove 6 paper) squares and support per window)", and "Frame as needed for strength otherwise open. There will be weapon turrets put on the windows when we get there."
- 2026-12-16, 10:42 and 11:12, on the big fuselage: "The small fuselage is meant to build smoothly into the large fuselage, as though the small fuselage were incomplete, the charachter seats sit exposed, and as the plane builds up the main fuselage should be extended and modified to become a proper crew compartment with windows. It's one plane constantly modified small to big, not one plane that becomes each next plane." And: "A. You've got it, but while building the outer part, credit the sticks and paper, so that the spider doesn't have to run for parts while shifting out walls. I had figured to add a one step pop to speed modification over repairs. It doesn't need a motion, it's more like 5 repairs really fast. ... We stay growing the one frame, we just need a modified state for the crew hull completion level. It's meant to be peeled down when needed for repairs or to extend a wing. The covering of the crew box is the lowest priority parts, they are removed first to repair a wing, before the other wing is shortened."
- 2026-12-16, 12:09 and 13:16, on its look: "The whole should be more contiguous, it feels like a plane on a plane on a plane with a camper van strapped on. The tails should at least look connected." Then "A.": one fuselage with the cabin in it, four booms from short noses at the wing, and one tailplane.
- 2026-12-16, 16:10: "Double wheels is only necessary with a single engine. After that they should be single wheels below each engine rather than to the side." (9.6)
- 2026-12-22, 11:40, on the two-prop plane's shape: "If go one step further and split half the crew cab, so two props is an equal balanced plane, which is then modified back down when more engines are added.  This patern can return for 4 props as well. The cabin is meant to go on and off between each engine upgrade. Generally the cab is on, except when it's been taken down to build a new engine."

- 2026-12-22, 21:04, on a new engine and the super build: "Also. When the engine is ready, it should be a player decision to build it unless super build is activated, then it builds to extents it activates till lost. That makes the repair a super heal that grows us larger and forces the spider to work the plane back smoothly because the spider doesn't get new parts from inventory when oversize. It must scavenge the plane down as bits go, and stow sticks that can't be papered."
- 2026-12-24, 09:57, on the way between two counts of engines: "The target plane build stays." And: "It's still building the intermediate stages. Like long 4 props when going to 3 from 5.  Mark the correct bits and let the spider bring it down equally."
- 2026-12-22, 21:04 to 22:33, on the fuselages and the tail: "Is there a good reason the plane needs this whole split fuselage? Can't the tail pylons come out of the back of the wing? Then we can put wheels on just the fuselages, two split on one fuselage." Then: "the two and four split fuselages are fuselages with wheels. The other parts move the tail up. The actual tail rudder part carry the tail elevators to their current heigth and the gear pins to those tail keels." On Claude's picture of it: "A. Basically turn the tail upside down. The rear elevator stays tge same size and position. The rudder will need to shore up sticks to brace out the load.", "Yeah the illustration is coresct. I liked the pushed back tail with a little sweep on the wing.", and "The props tucked against the wing was desirable. The prop boom extends through the wing and back to the rudder." And: "Oh lose the seats or whatever. The characters will sit in tge lower covered fuselage squares. The bits inside tge middle breaking the inside line there are not needed." (The colors of that picture were the drawing's own: "No don't take the colors up. We have a whole spec about the look at this point.")

**The plane as built** [its forms b205; its fuselages, booms and tail b209; its balance b211; the design `matchstick plane` in `proc/grow.js`, its growth in `proc/grown.js`, the numbers are Claude's; the picture `docs/pictures/plane_forms_b211.png`, whose legs are 20 mm shorter than b212's]:
- **The forms.** A form is a count of engines, without the cabin or with it. With one engine the plane has no cabin. Since b220 the spider goes straight from the plane that stands to the one of the player's count, with its cabin. A form with no cabin is a stop on the way only when the parts for the whole plane are not on board. Each form is the same on both sides, part by part (a unit test holds that), but two: with the third and the fifth engine up and the cabin still down, the second fuselage still stands, and the plane is heavier on its right until the whole cabin stands.

| Form | Engines | Cabin | Weight | Joints, sticks, squares | Span | Level flight | Fins with an outer engine down |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 1 | none | 55 g | 224, 457, 150 | 0.57 m | 120 mN at 3.38 m/s | - |
| 1 | 2 | down | 97 g | 386, 808, 270 | 0.85 m | 215 mN at 3.57 m/s | 10 of 20 degrees |
| 2 | 2 | a half on each fuselage | 118 g | 478, 1048, 372 | 0.85 m | 320 mN at 4.04 m/s | 11 |
| 3 | 3 | down | 135 g | 520, 1096, 363 | 1.14 m | 283 mN at 3.58 m/s | 11 |
| 4 | 3 | whole, on the one fuselage | 151 g | 577, 1258, 418 | 1.14 m | 340 mN at 3.76 m/s | 10 |
| 5 | 4 | down | 173 g | 654, 1384, 456 | 1.43 m | 372 mN at 3.80 m/s | 9 |
| 6 | 4 | a half on each fuselage | 195 g | 746, 1624, 558 | 1.43 m | 449 mN at 3.88 m/s | 9 |
| 7 | 5 | down | 211 g | 788, 1672, 549 | 1.72 m | 465 mN at 3.94 m/s | 10 |
| 8 | 5 | whole, on the one fuselage | 227 g | 845, 1834, 604 | 1.72 m | 465 mN at 3.68 m/s | 9 |

- **The fuselages and the engines on the wing** [b209]. The plane has five places for an engine, 0.29 m apart, and she fills them in this order: the middle, the right, the left, the outer right, the outer left. With one, three and five engines the middle place is a fuselage. With two and with four engines the middle and the right place are two fuselages, and the plane's middle lies between them. A fuselage is a triangle truss keel, from its prop 8 bays ahead of the wing to the wing's back edge [b211; 10 bays at b209]. At every other place the engine hangs on the wing: its prop turns on a hub 2.5 bays ahead of the wing, and its boom is one straight line from there, through the wing's two spars and back to the rudder.
- **The right place changes with the forms** [b209]: it is a fuselage with two and with four engines, and an engine on the wing with three and with five. What takes a part's place stands before that part comes off, on the way up and on the way down. So the whole cabin and the engine's nose on the wing stand before the second fuselage goes, and the second fuselage stands before the whole cabin goes. The plane keeps its balance and two wheels or more, and no engine stops: the place's one engine goes over from one prop to the other with the first stick that comes off.
- **The cabin** is split along the middle: each half has its own floor, wall, window (open to the side and to the top) and roof, and half a cone at each end: ahead onto the fuselage's nose, and behind up onto the tail's pylon. With an even count of engines each fuselage carries one half, on its outer side, closed by a wall over its keel. With an odd count both halves stand on the one fuselage. The open seats beside the keel are gone: the crew will sit in the covered squares.
- **The wing** is straight and level over its middle, and its last 3 bays on each side rise 15 degrees and sweep back 20. A tip moves out by 6 bays when an engine comes: the straight wing grows under it first, and then she takes the old tip down (Tony, 2026-12-15: "A little bit of wing sweep angle is desirable. Lower dihedral is desirable."). Its inner part must be straight, because the plane's middle moves by half a place's way with each engine and each form is the same on both sides. The wing stands at 3 degrees to the keels.
- **The tail** [b209]. Behind the wing every place has its boom alone, a pylon at the wing's height, 3 bays long. The rudder part hangs from it to a tail keel, and it stands two rows over it. The tail keel carries the elevators, at the size and the height that they had, and the pin. Braces run from the pylon out to the elevators' spars. One flat straight tailplane joins all the tails (b171), its paper on top of its spars, as on the wing [b210]. With an engine down the fins hold the nose with half of their travel.
- **The balance** [b211, Claude's numbers]. Each wing engine has a tail that weighs more than its short nose, so every engine on the wing draws the balance point back. A ball of clay of 3 g in its hub balances the tail, as on a model plane. A prop weighs 5 g with its shaft, and the hamster's wheel 1.5 g. So the margin of each form at 0 degrees of attack lies between 0.06 and 0.35 of the chord: 0.08, 0.19, 0.35, 0.12, 0.13, 0.09, 0.20, 0.06 and 0.08 for forms 0 to 8 (0.07 to 0.44 on build 208's plane). In level flight the tail's strips stand 6 degrees up on the two-engine plane with its cabin and 4 degrees down at the most on the wide ones.
- **The rule for a design's balance** [b211]: its margin is read at 0 degrees of attack, where the air holds to the wing, and each form must fly out of a speed two thirds over its trim by itself (`tools/dive_out.js`, the rule of build 159). At the slow flight's attack of 7 degrees the wing is near its stall, so its lift grows less than the tail's, and the margin there reads too well. Builds 209 and 210 were read there alone (0.05 to 0.33). Their forms of four and five engines had margins of -0.12 to -0.07 at 0 degrees: in a dive the tail's strips pushed the nose farther down, and the plane did not come out.
- **The gear** (9.6): two wheels in every form, out to the sides under one fuselage, or one under each of two. A pin at every tail. Every size of the plane stands on all of them.
- **The frame** holds the parts of all nine forms: 1030 joints, 2246 sticks and 770 squares. Each part has the forms that hold it, and a part of another form is not built. An image (Home, a snapshot, a test) is the plane in one form.
- **Its growth** (`zones`): the start plane (192 joints, 48 g) is form 0 without its two tips. They take 2 rings, each further engine with its wing and its tail 9 rings (right, left, right, left), and the cabin the last ring. Since b220 two engines as far from the plane's middle on its two sides are a pair and share their 9 rings. A single engine makes one side grow ahead of the other, and the trim holds the lopsided plane (9.4). A prop pulls once its band spar is built: its whole fuselage, or its boom to the wing's back.
- **A modification** is a part that some later form takes off again: a tip, the second fuselage, the right engine's nose on the wing, a half of the cabin, the wheels, the web of paper under the whole cabin. She puts these up in pops of 5 parts with no walks for loads (Tony's 11:12 of 2026-12-16), and takes them off in pops, the paper first and then from the outside in. What comes off whole goes back into the inventory.
- **The lab's designs** stay beside it in `GROW.stages`: the one hull (builds 159 to 165) and build 94's five planes, with the big daddy. `whole matchstick plane` is the last form alone, in a frame of its own: the accept test's plane for the checks of a whole plane.

**The growth's rules** [new: the rules for the design phase to come, Tony at build 146: "glance through" the free flight society's technical library]. Each size keeps: a tail volume Vh = Sh lh / (S c) of 0.30 to 0.60, a fin volume Vv = Sv lv / (S b) of 0.02 to 0.05, a static margin of 0.05 to 0.15 (read at 0 degrees of attack, b211), the spiral parameter B = (lv / b)(dihedral / CL) above 5, and a decalage of 0 to 3 degrees. Built the same way, a plane twice as big weighs eight times as much while its lift grows four times, so a growing wing's spars must grow deeper or doubled. From the one hull's study (build 159): a tailplane of 28% of the wing or more, the wing 5 degrees or more below its stall at the trim, and each size tested with a speed two thirds over its trim. The default family of build 94 had to pass these tests [b94]: a straight line with no input in a glide and under power at half and 80% levers, a roll kick that dies out with no spiral under power, flight with one prop down while it charges, sustained flight from 50% charge, a take-off from rest at full levers and a landing, and a full control stroke (6.3, test 11).

**The spider's growth** [built, 11.2 holds the rest of her]:
- **Her pace** (Tony, 2026-12-11: "Fast as the spider can build. You just test snapshots."): she walks from her place to the part's middle at 4.5 m/s and works 0.2 s on a stick and 0.1 s on a square (build 94's numbers). Each part joins the step as an input. On the ground she works and walks 3 times as fast [b214, Tony, 2026-12-23, 21:30: "Stopped onbthe ground engines off, the spider should repair 3x as fast."], while the float carries the plane (9.6): at rest, with the throttle at its center or under it.
- **Her load** (Tony, 2026-12-13: "The spider can carry 20 sticks and 20 paper and prioritizes patching small holes as she passes them"): 20 sticks and 20 paper squares. For more, she goes to the nearest engine (Tony, 2026-12-11: "Spider goes to nearest engine to resupply then continues building."). Her glue is the plane's own glue ("don't even code it").
- **Her order**: the lowest ring with a part that she can build. In a ring: the paper, then the damaged sticks, then the new sticks (Tony, 2026-12-15: "Papering damaged spars before straightening them is good gameplay. Building crooked is not."). Of the new sticks, first a stick between two joints of the plane, then one from a joint that two glued sticks hold, then one from a joint that one stick holds [b168]. She skips flagged paper (6.2) and removes a stick that stands too far off its design (6.4).
- **The super build** [Tony, 2026-12-14 and 15: "I need a slow charging super heal power that cuts the fix times to 0.01s and gives the spider infinite parts for a bit", "Super heal should be super build", 'For super build the spider "teleports" with an extreme travel speed', and "Make speed build a gear that spins when it's ready. And start it full."]. A gear button that spins when its charge is full, and fast while its run lasts. In its run a part takes 0.01 s (Tony's number), and she travels at 4500 m/s, so she builds a part a step. The parts are free: nothing comes out of the inventory [b223; b204 to b222 took them out of it]. A part's twin on the other side follows it at once [b223]. After a stick snaps or severs she leaves 8 steps free, so that the pieces' search can end [b205, Claude's number]. Its charge takes 60 s of cruise. Its run lasts 8 s of game time, or as long as the parts to the player's plane and its longest wing need at a part a step, with a tenth more: up to 19 s from one engine to three [b223, Claude]. A new spider starts with a full charge.
- **The long wing** [b223; Tony, 2026-12-22, 21:04: "it should be a player decision to build it unless super build is activated, then it builds to extents it activates till lost. That makes the repair a super heal that grows us larger and forces the spider to work the plane back smoothly because the spider doesn't get new parts from inventory when oversize. It must scavenge the plane down as bits go, and stow sticks that can't be papered.", and 2026-12-24, 15:03: "We should actually just grow more wing  on the super build overage. Rather than dropping engines in that aren't scheduled." and "And tail duh."] (`isLong` in `proc/grow.js`, `gates` and `shorter` in `proc/spider.js`):
  - **In the run** she mends the plane first, and she builds the engines that the player asked for. Then the wing and the tail grow at both ends past the size of that rank. No engine comes that the player did not ask for.
  - **Six steps** for each count of engines from one to three. The first takes the plane's own two tips off and brings the straight wing to 4 bays past its own (a tip took 3), and each further step reaches a bay of wing (48 mm) and a bay of tail farther on each side. The last three steps are the new tips. At the end the plane has the wing and the tail of a plane with two engines more: 1.14 m of span in place of 0.57 with one engine, 1.43 in place of 0.85 with two, 1.72 in place of 1.14 with three. That takes 560 builds and 128 takes, 5.6 s.
  - **Four and five engines have no longer wing**: every part of a long wing is a part of a larger plane, so the frame and the GPU's tables stay as they are. A longer wing for those two would put some 126 squares more on the air's lattice in every flight, and its matrix would grow by 70%. There the super build mends alone. [Claude's choice, told to Tony with build 223]
  - **What it brings** (rigid trims): the plane flies slower and sinks a third less without pull. One engine: 3.4 to 2.8 m/s, 55 to 88 g, a sink of 0.76 to 0.47 m/s. Two: 4.0 to 3.4 m/s, 119 to 152 g, 1.12 to 0.72. Three: 3.8 to 3.3 m/s, 151 to 184 g, 0.87 to 0.61. Level flight takes about the same pull (one engine 122 to 145 mN).
  - **The tail grows bay for bay with the wing** [a finding]: so the pitch margin grows with each step. With a tail at half that pace the margin falls under that of the plane's own size, and the elevators of the longest one-engine plane would need 1.2 times their free travel. With the whole tail they stand 8.6 of 10.5 degrees down in level flight, because the tail's weight draws the balance back. So little is left there to push the nose down.
  - **It stays until it is lost.** While the wing is long the inventory gives nothing, and new pickups wait in it. A repair takes what she took off the plane since the run (`S.scrap`). When that does not make the plane whole for half a second [Claude's number], she works toward the longest wing that the parts on board make whole, and the bays past it come off at both ends: a step frees 56 sticks and 16 squares. The paper goes into the holes, and what is left goes into the inventory. So a long wing that comes down brings the player up to 336 sticks and 96 squares.
  - Once the plane has its rank's own size again, its own tips go back on, and the inventory is open again.
  - Promoted, she goes straight on to the next engine, and what both planes have stays. Demoted likewise. Home ends the long wing, and the plane of the rank comes back for free. A long wing never counts as too lean, and the player's count does not go down with it.
  - **In the lab** (the CPU step): with one and with two engines in the air the long wing stood after 5.6 s with no crack, with a bank of up to 4 degrees on the way. With the left end of the longest wing cut off in flight (3.7 bays of wing and one of tail) the plane banked 14 degrees and lost 0.8 m of height. She took the other end's bays down and closed the cut with their parts, and 11 s later the wing was even again and the plane flew level. On the ground the float holds the plane level through the whole run.
- **Home** (Tony, 2026-12-15: "oh, so like quit to menu and restart? A but fast build speed back to last size."): Home makes the start plane again, and in the next cruise the spider rebuilds at a part a step to the plane's last size. The plane's bands stay too (9.2) [b203]. Once the stock exists, the start plane takes its parts from it, and with too few parts Home leads to a paper start (4.2) [new: Tony, 2026-12-25].
- **The inventory** [b204, Tony, 2026-12-22, 08:22: "she waits till the parts are in inventory"]: the sticks and the squares that the player owns and that are not on the plane, her load among them. Pickups fill it (5.6). A part that joins takes a stick or a square out of it, for the growth and for a mend alike. A cracked end takes her glue alone. A whole part that she takes off goes back in. A flight starts with a handful at least: 20 sticks and 20 squares, one load of hers (Tony, 2026-12-15: "They start with a handful of sticks and paper"). Home keeps it.
- **The ranks** [b219, Tony, 2026-12-23, 21:30: "The plane should pause building, fully built, cab on, with with each stage,  The player chooses to promote the plane or demote the plane. The cabin is only built at the selected rank. So a player can go straight for 3 or 5 engines at start, and not build/remove intermediate cabins on the way.", and 2026-12-22, 21:04, above: "it should be a player decision to build it"] (`gates` and `way` in `proc/spider.js`). The rank is the count of engines that the player wants, 1 to 5. A flight starts at one engine. Two buttons promote and demote the plane by one engine (9.3): in the air, at rest, and at home before the start.
  - The spider builds the plane to the rank's own form, with its cabin, and stops there. (With one engine the plane has no cabin.) What the next rank takes shows at the counters, and the button up opens and bobs once it is on board.
  - **The limits** [b224, Tony, 2026-12-24, 17:12: "You can't set engines higher than the stable band requirement -25%,  similarly the lean and weak thresholds prevent higher settings and reduce the setting."] (`may` and `promote` in `proc/spider.js`): one engine more needs three quarters of the bands with which that plane flies on without end (9.2: 87 bands for two engines, 122 for three, 219 for four, 258 for five), and the sticks and the paper for it, lean as she builds it (its coverings do not count). The button up stays shut until both are on board, in a super build's run too, so a super build gives no engine for free. The count goes down by itself in two ways: with an engine that comes down for want of paper or sticks (b222), and to the engines that stand when the parts and the bands do not reach the count for 2 s [Claude's number], as after an engine that broke off with its parts. With the part limits off nothing holds it. One engine is always there. The band rule holds for the second engine too, with generous pickups on the way to it [Tony, 17:55: "A. But be generous at first with the drips.": 5.6].
  - **The straight way** [b220, Tony, 2026-12-24, 09:57, above] (`gates` in `proc/spider.js`): she marks the parts of the plane of the player's count, and every other part comes off. What both planes have stays, the cabin too. Up to b219 she went over the forms between: from five engines to three with a second fuselage up and down again and the whole cabin off and on, 1391 takes and 629 builds. Now 890 takes and 128 builds (the wing's two ends in their new places), in 15 s at her own pace.
  - **On the way up** she goes straight to the player's plane when the parts for all of it are on board, and the cabin goes on last. When they are not, she builds as many engines as they make, with no cabin, or she waits for the next engine's parts.
  - **On the way down** the engines that the plane shall not have come off from the outside in, a cabin that it shall not have goes with them, and its own wing ends go on as soon as their place is free. Every part goes back into the inventory.
  - **Both sides at once** [b220]: two hulls as far from the plane's middle on its two sides are a pair, about the middle of the plane that she works toward (`even` in `proc/grown.js`). On the way up she builds five parts on one side and then their five twins on the other, because she walks up to 1.2 m from one to the other. On the way down she takes one side after the other, part by part.
  - **The balance on the way** [b220, Claude's rule and numbers] (`lean` and `tilt` in `proc/spider.js`, `lift` in `proc/grown.js`): she knows the balance point of the plane as it stands and the center of lift of its paper. (The wing lifts at a quarter of its chord, and a tailplane lifts a third as much as a wing of its size: from 110 rigid trims of half-built planes, within 7 mm.) An engine stands at the front of its nose and weighs more than the rest of it. So when it goes on or off, the balance point jumps by 15 to 45 mm in one step, and no trim follows that at once. With both engines of a pair off together, on a plane that was already light, the plane pitched 27 degrees up in the lab, stalled and lost 9 m of height. So:
    - The two engines of a pair change one after the other, one or two seconds apart, while the plane is still heavy. Everything else goes on both sides at once.
    - An engine goes when its jump leads from one side of the center of lift to the other. A heavy tail counts twice, because there the tail has to lift.
    - Right after an engine she works a part a step at the other end of the plane, until the balance point is back.
    - Between the engines she works on the noses or on the tails, whichever is too heavy.
    - An engine that goes up or comes off alone on its side goes in step with the wing's bays there, and it does not wait once the plane without it flies askew.
    - As rigid planes (`tools/way_trim.js`): on 14 of the 20 ways the strips hold the plane within their reach. From one engine to two or four, from two or three to one, and from four to one they need 1.2 to 1.4 times their reach for about a second after an engine (from one to three 1.01).
  - **A rank that the player takes back at once** costs little: a form that still stands whole on the plane is its form again at once.
  - After a loss the rank stays [Tony, 2026-12-24, 09:57: "The target plane build stays."]. She goes back up to it by herself once the parts are there. A player who wants the smaller plane whole, with its cabin, demotes it. An engine that comes down for want of parts takes the count down with it [b222; Tony, 2026-12-24, 10:21: "Below that surface lean threshold the plane sizes down and needs manual promotion again."]. (Since b222 above the lean limit alone, below.)
  - At her own pace: from five engines to three 15 s, from four to two 14 s, from three to two 12 s, from two to one 14 s, from three to one 15 s, from five to one 26 s. Up: from one to two 40 s, from two to three 59 s, from one to three 132 s, from one to five 316 s. In a super build a part a step.
  - In the lab (the CPU step, in the air): no part cracked on the way from two engines to one and from three to one at her own pace, and from one to three and from five to three in a super build. When an engine leaves a light plane, the nose swings by up to 22 degrees up and down for about two seconds, and the plane loses up to 1.4 m of height.
- **What each engine waits for** [b204 and b205; Tony, 2026-12-22, 08:22: "She builds beyond 2 engines when there is enough capacity for continuous flight with the hamster charging one. She builds the second engine right away, but never leaves it half finished, she waits till the parts are in inventory to put it up smoothly.", and 11:40, above]:
  - The start plane's two tips (64 sticks, 20 squares): she builds them as the parts come.
  - The second engine (351 sticks and 90 squares past what comes off [b222; 120 squares up to b221]): she adds no part of it until the inventory holds them all and the plane under it stands whole. Then she puts it up in one go: 70 s of game time at her own pace, a few seconds in a super build. Its cabin (240 sticks, 102 squares) comes next, once its own parts are there.
  - From the third engine on, the rank's last engine waits for its own parts and those of its cabin together, so a cabin comes down only when it can go up again. She counts the most that is out of the inventory at one time, because a part comes off only once the new part stands [b209]: the third engine with its cabin takes 306 sticks, the fourth 366, the fifth 306, and no paper past what the cabin and the hulls' level faces of the plane before give (up to b221 92, 140 and 92 squares more). A level face or a cabin's covering holds no engine up: they get their paper later [b222; Tony, 2026-12-24, 09:57: "when the next engine is marked valid, all noncritical coverings including the cabin are utilized as needed."]. The third engine gives 96 sticks and 46 squares back at its end, with the second fuselage. An engine on the way to a higher rank waits for its own parts alone [b219].
  - **The bands hold no engine up any more** [b219]: the player decides. From b204 to b218 the third engine and each after it waited until the pool could carry the plane in continuous flight (9.2). The counter names those bands now.
  - She works toward one form at a time. The form and the rank are in the input log and in the snapshots.
- **The order of need** [b222; Tony, 2026-12-24, 09:57: "The paper/sticks needs a debuild priority, so that when I'm low on paper, selective targeted coverings are moved where they're needed for flight and authority. ... The plane will lose some strength when flying lean. ... Paper is always shifted to maintain control authority, then lift.", 09:59: "Non structural", "Coverings I mean.  You're meant to basically see how low you can go and stay reasonably flyable.", and 10:21: "We are gonna do the same thing for all the sticks, so we get generally weaker and at risk in the opposite condition of plentiful paper before the plane sizes down rather than becoming unflyable."] (`needs` in `proc/grown.js`, `moves` in `proc/spider.js`). On board are the inventory and the parts that stand on the plane. When a place that the plane needs lacks a part and the inventory is empty, the part that the plane needs least gives its own. New parts go back the other way.
  - **Paper gives in this order**: the cabin's coverings (Tony, 2026-12-16, 11:12: "The covering of the crew box is the lowest priority parts, they are removed first to repair a wing"). The level faces of the hulls and the pylons. The faces that stand, each for a stick across (below). The wing's rows, the back one first, each from the wing's two ends inward. The wing's control strips. The tail and the fins never give.
  - **Sticks give in this order**: the cabin's, the tail's braces, and the wing's two ends (the last 3 bays on each side), the same on both sides. They go to the core alone, so no brace leaves the tail to make the wing longer. The braces stay on a plane whose balance point lies more than 50 mm ahead of its lift [Claude's number: there the elevators stand at 8.5 of their 10.5 degrees].
  - **Why the wing gives rows** [a finding]: with its back rows bare a wing keeps its span. As rigid planes, one engine flies level at 75% charge with 26 of its 48 wing squares gone that way, and with 17 when both ends go bare. Two engines: 34 against 22 of 72. Three: 42 against 27 of 96.
  - **A hull's strength is its paper** [a finding]: its bays have no sticks across. In the lab the start plane with no paper on its hull cracked its nose in level flight. The faces that stand carry the hull's weight and the engine's, and a level face only holds it sideways. So a face that stands gives its paper only when a stick across takes its place, in one step (6.2). With no stick on board it keeps its paper, and the wing gives first. A bare one with no paper for it gets its stick at once. With these sticks the lean planes with one and two engines flew at their limit in the lab with no crack.
  - A paper square waits for no stick and no square that is not on board, and paper does not wait for a square that overspeed would peel again.
  - What she takes off goes back into the inventory: a stick unless it snapped, a square unless it came off. She carries up to a load at a time.
- **The limits** [b207 and b222]:
  - **Too few sticks** [b207, Tony, 2026-12-22, 16:07: "I've just got damaged under the 2 engine threshold.  There is nothing to repair the tail with. Take the engine down when it can't be repaired fully with what's on board."]: when the core lacks sticks and nothing on board gives them for 2 s [Claude's number], she works toward the largest plane whose core the parts on board make whole. The engine comes off as it grew, from the outside in.
  - **Too little paper** [b222; Tony, 2026-12-24, 09:57: "A lean plane can barely maintain level flight at full power (all engines full power, 75% charge.)."]: the auto trim solves the plane as it stands and names the thrust that holds it level (9.4). All engines at full throttle with their bands at 75% give a thrust at that speed (`uses` in `proc/keeper.js`). When level flight takes more, and she has moved all that she can, the plane is too lean. After 2 s the cabin comes off first, for its weight: in the lab that took the plane with two engines from 1.13 of that thrust to 0.59. When that is not enough, an engine comes down.
  - **The count goes down with the engine**, and only a promotion brings it back. The cabin comes back by itself with new paper.
  - **How low it goes** (rigid trims, the bands of continuous flight, four blades), in squares of paper on the plane: one engine 71 of 150, two with the cabin 128 of 372 and without it 112 of 270, three 182 of 418, four 236 of 558, five 278 of 604. These are not in the code: the flight decides.
- **After a loss**: near the ground she builds the wheels that the smaller plane needs before the others leave, and in the air after the engine is off. A lost part that still lies in view holds the places of its joints. On the ground her webs bring it back, and it never leaves in view (6.4) [b218].

Still to build:
- **One generator with a size** [new, Tony: "procedurally growing and shifting plane", "at least one plane design phase"]: a plane from one prop to past the big daddy, in place of the one fixed design, with its size limited by the phone's speed ("a performance based max size").
- **The frame that grows in flight**: the plane as it stands, together with the next size's parts, made in the background and taken at a step.
- **The waiting plane never grows larger than its bands can keep in flight**: level flight from 50% charge, build 82's rule. Parts past that size wait in the stock. [Tony, 2026-12-02. The matchstick phase had it from b204 to b218. Since b219 the player decides, and the counter names the bands]
- **The design page** [new: Tony, 2026-12-02, builds 71 and 80]: a button that appears once the player has found the matchstick plane. It works in flight or on the ground, and the spider then grows the plane toward the new design, one part at a time. Anchor points cast rays at chosen angles, and the builder fills between them. The player sets the wing sweep, the prop spacing and place, the band spar's length, a few driving numbers, body features and the crew's posts. The page computes its numbers once per 20 s, or on a change of view. Later [later]: it drags whole structures (the tail, or a wing by its tip to set its lean).
- **A new engine as a level up** [Tony, 2026-12-02]: a prop goes on when the body can support it. It plays out in view: the spider builds the new engine's hull and wing stub from the decoration (railings, antennas, a flag, hull paper the frame does not need, the crew box), attaches a prop, and the hamster winds it.
- **Shrinkage** [new: build 71]: a shot-up plane shrinks. Repairs aim at the nearest stable layout that the parts on hand allow. Parts leave evenly from the wing tips down to a stable two-prop core, so control authority stays. Asymmetry is fine if the plane flies. Tony, 2026-12-11: "The parts will be transfered from good wingtip to broken wing to stabilize the craft while the player reaches in and tugs the edge of the paper". [Claude's reading, to confirm when it is built: she moves a part only when the stock cannot mend the break]
- **Storage and materials** [new: builds 57 and 71]: a part-count slider from the current count to a predicted maximum from the step's times, with parts past it in storage. Paper and matchsticks build the central frame. Grass serves at 75% when they are short, at the extents. Feathers from birds replace paper at 125% (three feathers to a square). Materials spread evenly to keep the balance. In an emergency the spider builds a basic two-engine plane of grass.
- [later] A flying wing with no proper tail, as a challenge. Soup cans skin a fuselage past a count of bands, to show a beefy ball of bands.

### 9.2 Power

**The rules** [b94 unless tagged]:
- Bands weigh nothing and stack without limit (Tony, build 43: more bands must not make the plane heavier, "it's not fun").
- A motor is strands side by side, each a chain of bands. A plane gets as many strands as it needs to leave the ground at full power. Bands past that add length: a longer run, not more pull.
- A governor holds each prop at its matched speed, through a gear that slows the band. A prop's top speed has a cap, so the winds last.
- The band goal: the fewest bands that let the hamster's wind keep the thrust in the range of level flight. With too few, the plane glides and must land to wind. No count is too many, because the outputs have caps. A plane needs the bands to sustain flight from 50% charge.
- [Tony, 2026-12-22, 16:07, after he flew build 205] "You about nailed pace and band power. Good job." So the growth's pace, the pickups' amounts and the bands' strength stay as they are.
- **A strong band** [b204, Tony, 2026-12-22, 08:31]: "We need to make the bands stronger individually. That's ridiculous numbers." Each band holds 6.5 times what an office band of 0.5 g held (3.25 J), so build 204's two-prop plane flew on without end with about 26 bands an engine, his goal of build 71 ("about 26 bands a prop" for the twin, and up to 100 for a five-prop plane) [the factor is Claude's].
- **The pool** [built at b203, Tony, 2026-12-18, 19:56]: "Bands are distributed evenly between engines alternating sides and recalculated on new engine or engine lost or bands gained.  losing the charge energy of the lost engine. Band pickups arrive with full energy and 10% of total capacity per pickup." It takes the place of 10% of a full band to every prop (build 38).
- Prop blades: each prop shows its count. Collected blades go onto the props first, then into the stock.
- A longer hull section gives its motor more torque from nearly empty bands, and needs fewer winds to fill. [new: b39]
- A lost engine loses its charge, and its bands stay in the pool [built at b203: Claude's reading of Tony's words of 2026-12-18, told to him the same day]. His older rule cut half of a lost engine's bands (build 57, and 2026-12-15: "Rubber bands are generally not lost, though half the band count in that one engine is cut with a fully lost engine.").
- **Blades** [Tony, 2026-12-15, 20:20, and 2026-12-18, 16:36]: "each prop has one pair of counter rotating blades (4 surfaces) these increase to 8(16) but for now we will just deal with 2 blade props. More blades is an efficiency gain, more thrust per rotation spent." And: "we need the counter rotating props visualizer, with support for up to double 8 per prop, added as pairs are collected. The higher prop count is an efficiency gain, we're already governing total thrust I think." So a prop is two rotors that turn against each other, it gives no torque about its nose, and more blades give the same governed pull for less band.
- **The props' strokes** [new, Tony, 2026-12-18, 19:45]: "When spinning the props are simplest with a slowly rotating S inscribed in a circle as one smooth brushstroke. When stooped the prop should be swept across brushstrokes per prop pair". Claude's reading, told to Tony the same day: a prop that spins is one smooth brush stroke, an S inside a circle, that turns slowly. A stopped prop is one swept stroke across its hub for each pair of blades.
- **The blades** [built at b216, Tony, 2026-12-24, 00:37]: "Each engine gets a blade count with its charge. More blades burns charge slower for the same thrust and makes more peak thrust." How they work (`power` and `top` in `proc/motor.js`):
  - Every engine starts with 4 blades, two on each of its two rotors, and holds up to 16.
  - The power for a thrust is the least that the prop's disc allows (momentum theory), and what the blades lose. With more blades the loss falls: 4 / blades of it is left [Claude's law].
  - The governor gives each engine the power that 4 blades take at full speed. So more blades make more thrust at the peak.
  - Against 4 blades, 8 make 9 to 23% more peak thrust, and 16 make 23 to 40% more (at 4 m/s, and at rest). For the same thrust 8 blades take 11 to 26% less power, and 16 take 17 to 40% less.
  - The player's blades go onto the working engines in pairs, evenly, from the middle engine out (`fit` in `proc/keeper.js`). What the engines cannot hold waits in the counters. Home and a lost engine keep them [Claude's pick, told to Tony with build 216].

**The engine as built** [b164 to b201, `proc/motor.js`, the keeper's engine in `proc/keeper.js`]:
- Build 94's rubber motor, with the numbers of `PHYS.motor` and `PHYS.hamster`: strands for the plane's need at full power (below), a prop matched to the band's torque at the speed of the plane's level flight with that count of engines (b209; the whole plane's glide before), a governor that holds the speed that the lever sets, from standby (1% of the full pull) to full.
- **The pool, how it works now** [b203, `pool` in `proc/keeper.js`]:
  - The engines that pull (the band spar whole, the prop on the plane) share the plane's bands evenly. A new engine, a lost engine or a pickup splits the pool again in the same step.
  - Each engine has a charge of its own [b215]. A new engine takes its share of the bands and starts with the mean charge, and the others keep theirs, so the pool holds the same energy. A lost engine takes its charge with it: its bands come back unwound, so they thin out the charge of the others.
  - A band pickup's bands join wound, and the pickup winds each engine's band by 10% of its capacity, up to full. A pool past full takes the new bands wound, and no 10%.
  - The first flight starts with the design's 4 bands for the start plane's one engine (26 before b204's stronger bands: the same energy). Home keeps the bands and the blades that the player collected, as they keep the plane's last size (Tony, 2026-12-15: "Rubber bands are generally not lost"). A page that loads with no saved flight starts at 4 again, until the stock (4.3).
  - The bands' circle shows the pool (9.3).
- **The big throttle's target** [b216, Tony, 2026-12-24, 00:37: "The big throttle is meant to hit a target. The individual throttles are explicit 100-0% thrust, tap off."; the center is his of 2026-12-22, 21:04]:
  - It sets the thrust of all engines together. Its center is the thrust that holds the plane level, its top everything that the engines have, its bottom none, and between them the target moves evenly.
  - The auto trim gives the level flight's thrust with each solve (9.4). In the air the target also learns from the climb: at the center a plane that still sinks gets slowly more, within about 4 s [Claude's]. The climb that it takes is that of the height with the speed in it (`rise`), so it does not feed the slow swing of the nose.
  - The engines that follow share the target. They open together as a band weakens, as an engine stops, and as the hamster takes one. This is build 94's throttle trim.
  - The top turns every prop on (Tony, 2026-12-15, 18:58), and overrides the manager.
  - An engine's own throttle is its thrust, from 0 to 100% of the most that it gives at this speed with a full band. It holds until the big one moves, or until the player brings it in line with the others. A tap turns that prop off, and on again.
  - When a band cannot give what its throttle asks, its thrust falls: from about 50% charge at full throttle, and from about 25% at half.
- **A throttle for each engine** [b215, Tony, 2026-12-23, 22:38: "Expose all engine props individually to the user as build 94. Throttle to a side prop will turn the plane as desired by the player."]: each engine has a throttle, a switch, a charge and a pull of its own.
  - **On the ground** two engines turn the plane where it stands: with the left one at full it comes half round in about 2.3 s, in a circle of about 1.5 m, and nothing cracks [b215, the lab]. With three engines the outer ones turn it faster. A side throttle past its center lets the float and the crane go, as the big one does (9.6).
  - **In the air** the plane banks into the turn: with one engine at full and the other at standby it banks to 30 degrees and flies a full circle in about 5 s, 9 m wide, at 1 m/s of sink. The wings' leveling waits while the levers differ (9.4). Even levers bring the wings level again within a second [b215, the lab].
  - The trim's differential lowers the pull of the props on one side (9.4). The spend of a band follows its own lever, not the differential.
- The lever acts slowly up (0.67 of its travel a second) and fast down (4 a second). A tap at standby turns the prop off.
- **A prop that is off** folds its blades back, so it drags only a little (Tony's "1. B" at build 164), and the hamster winds its band past full to 200% at three quarters of his pace.
- **The hamster's wind** [b201]: 2% of a full band a second in the air, and 10% while the plane's middle stands under 1 m over the ground (Tony, 2026-12-18, 16:03: "Whole the plane is under 1m the hamster winds at 10/s. There is a good prototype on build 94 but it's height was a little too low. It needs like a shaking hamster wheel when it's active. But just enough to grab attention not like breaking the plane."), on a prop that is off or at standby. His gray wheel at each prop shakes while the fast wind acts (Tony, 16:27: "Each prop will get a permanent wheel slightly larger than the fuselage rank it replaces (visual only), in grey hues."). Near the ground he winds all those bands at once (Tony, 16:28: "Fast charge charges all props."). In the air he winds one at a time, the emptiest, and fills it before he moves on [b216; Tony, 2026-12-24, 00:37: "One prop is passively charged by the hamster at a time, there was good hamster charging logic in build 94."]. A prop that is off gets its band past full only while no other band under 90% waits for him. His wheel turns at the engine that he winds. The hamster himself is not drawn, and he has no weight in the step yet.
- **The super wind** [b200, Tony, 2026-12-18, 15:17: "D. A super wind button that gives 20% charge a second every 60 seconds", and 15:22: "No it goes to 200%"]: a coil button beside the super build's gear. A press winds the band of every engine at 20% of a full band a second, whatever the lever, up to 200%, and the button is ready again 60 s of game time after the press. Each cruise starts with it ready.
- **The numbers it gives**: in level flight the start plane spends about 9% of its band a second, so a full band gives some 11 s, and one press of the super wind a minute gives some 22 s more. That is Tony's early game ("to begin we don't have enough bands for safe flight").
- **Each engine's size** [b205, `needOf` in `proc/motor.js`]: an engine has as many strands as the plane that stands needs. At full power all engines pull twice the level drag, and with one engine idle to be wound the others hold the plane level with 10% to spare, at half charge (build 82's rule; the 10% is Claude's). So one engine alone can hold the two-engine plane with its cabin, on up to 6 strands (up to 5 for the start plane, 4 from three engines on) [b211]. The plant reads each count's level flight as the auto trim flies it: the tail's strips hold the pitch, at the front side's edge (`cruise` in `proc/air.js`), within 2% of the trims [b211]. An engine with fewer bands than strands pulls less.
- **A motor change does not jolt the plane** [b205, Claude's]: when a pickup or an engine changes the motors, the lever moves to where the new motors pull as the old ones did, and a new engine shares the pull of the engines before it. At standby and at full the lever stays.
- **A bigger plane needs more bands** [b211, `tools/pool_study.js`, on the CPU]. How long a full pool holds the plane level, with its cabin and every engine at work:

| Bands | 1 engine (55 g) | 2 (118 g) | 3 (150 g) | 4 (194 g) | 5 (226 g) |
| --- | --- | --- | --- | --- | --- |
| 4 | 12 s | - | - | - | - |
| 8 | 26 s | 6 s | 6 s | 3 s | 3 s |
| 20 | 64 s | 20 s | 19 s | 14 s | 16 s |
| 57 | 182 s | 56 s | 55 s | 41 s | 45 s |
| 115 | 368 s | 113 s | 112 s | 82 s | 90 s |

- **The bands of continuous flight** [`carry` in `proc/motor.js`, build 82's rule]: the least pool with which the plane holds level while the hamster winds one engine and the others pull. At half charge the engines that run can pull the level drag, and he winds what they spend with a margin of 1.2. With their cabins, two engines take 115 bands, three 162, four 291 and five 343 [b212; 108, 168, 280 and 353 when Tony said "You about nailed pace and band power"]. Three quarters of them are what the player's count needs since b224 (9.1). Up to b218 the spider waited for all of them from the third engine on. Since b216 the manager flies so by itself (9.4).

Still to build (the engine step, 2.2, item 3):
- The hamster himself: his picture, his weight, and his run up the wing, across it and down to the cabin (11.1).
- The props drawn as two rotors each, with the blades that each engine has (their count is built at b216).
- The bands that a player owns, kept between flights with the stock (4.3).

### 9.3 Controls

**The flaps** [built, Tony, 2026-12-11]: "The parts will be transfered from good wingtip to broken wing to stabilize the craft while the player reaches in and tugs the edge of the paper, such that any edge is a flap pulled by the plater swipe, which is meant to lay one square past the primary frame with spars as needed. This needs to be smooth and asymmetry accounted by a visible trim effect." His answers: "1.Stretch trailing squares a half length of control surface, Ling and mirror them across current center of gravity. 2. Trailing edges." And at build 131: "A. Link. Sorry. Yes."
- **A flap** is real paper: the paper of each trailing square runs half a stick's length (24 mm) past its trailing stick, creased along that stick and held by short spars. Only trailing edges bend: the wing's, the tailplane's and the fins'. The player is a god who reaches into the scene and bends the paper.
- **The link**: one finger on a wing's trailing edge rolls the plane. The strips on its side bend with the finger, and the strips across the balance point bend the other way. Two fingers, one on each side, give each side its own pull.
- **The surfaces**: the wing's left half, its right half, the tail, and the fins. The halves part at the middle of the wing that stands [b205; builds 132 to 204: at the design's middle line, so on two engines the right half was twice the left one]. The place moves at 3 bays a second as the plane grows [Claude], and the one spar on it takes an angle between the two. A finger that lands near a strip takes that strip's surface. The finger's travel along the edge's way on the screen is the pull, set when the finger lands, so a control never reverses under a held finger. Seen from the front, the finger has the leading edge.
- [Claude's play-feel numbers, `FLAP`] The largest angle is 20 degrees either way. The angles move 60 degrees a second of game time. The full angle takes a travel of 25% of the screen's short side, and the angle grows with the square of the travel. A touch must land within 12% of the short side of a strip.
- A released surface goes back to its trim (9.4).
- **The double tap** [built, Tony, 2026-12-11: "So a double tap on the plane should cut that cell rank through the chord", and his "A" at builds 133 and 141]: two quick taps cut the plane where the finger lands. Every stick that crosses the chordwise plane through the tapped place snaps, through the wing, the body and the tail alike, so the part beyond separates as one piece. It is a tool of the tuning flights: "I want to tune the baked in trim and breakage reaction and repairs and spider repairs mechanics some while we cruise with no ground to hit."

**The throttle** [built, b164]: a matchstick poked into the paper, seen from above, in HTML and CSS. Its base is the origin, a dark dot in the middle of its way. The head stands low on the screen at standby, over the base at half, and high on the screen at full. A drag of the whole screen's height is the full travel for a slow finger, and the travel grows with the finger's speed, so a flick sends it to an end [Claude's numbers, `LEVER`]. A tap at standby clicks the prop off, and a tap clicks it on again. It is the collective throttle: its center holds level flight, higher climbs, and lower sinks (9.2) [b216].

**No engine left** [b222, Tony, 2026-12-24, 13:45: "If all engines are knocked off, all tge throttles should be off too, so you naturally float and start frame repairs after a bad crash."] (`spent` in `proc/keeper.js`): when the last engine comes off the plane, in the air too, the big throttle goes to its bottom and every prop goes off. The same when the plane rests, no engine on it works, and a throttle past its center would keep the float away. So the float comes (9.6), and the spider mends the frame. An engine that she puts back stays off, and the hamster winds it. A tap on the throttle turns it on, and her line says so [Claude].

**The numbers at the throttles** [b216, Tony, 2026-12-24, 00:37: "Add thrust values so I can understand the throttling and rubber runout."]:
- Under the big one: the thrust of all engines now, in grams, the target ("of 47 g"), and how long the bands last at this thrust.
- Under each small one: its thrust, its time (or "waits" for the hamster, or his turn with the charge while he winds it), and its blades.
- A thrust turns red when the band no longer gives what its throttle asks. A blue tick at the big one shows how far the engines reach when that is short of the target.
- **The charge ring** [Tony, 00:45: "Oh the charge out of 100 can be represented by the sweep of the match head outline. Like it's only a quarter circle at empty, maybe some gentle color fade green to yellow orange to red. Anything in orange (under half) will be hamster queued."]: the ring round a match head is a whole circle at 100% and a quarter circle at empty. Its color goes from green over yellow to orange at half, and then to red. Past 100% it is whole and blue-green. An engine in orange is in the hamster's queue, and its ring turns while he winds it.

**The engines' own throttles** [b215, Tony, 2026-12-23, 22:38, on build 94's: "They have a little hide throttled pill that hides and shows them. It's left of accept test button and shaped like the power buttons with a prop symbol."]: from two engines on, a small matchstick for each engine stands right of the big one, in the order of the props from left to right. A drag sets that engine's thrust, from 0 to 100%. A tap turns its prop off, and a tap turns it on again [b216]. Let go near the others (within 5%), it falls in line with them (build 94's rule) and follows the big one again. The pill stands first in the bottom row (Accept test stands in the options since b214): the same shape as the power buttons, with an S in a circle. It shows from two engines on, and the page remembers its choice. Since b216 the counters stand at the top left (4.5).

**The rank's buttons** [b219; the words are Tony's, 9.1, the look and the place are Claude's]: at the bottom right a button down (demote), the count of engines that the player wants, and a button up (promote). Under the count stands "engines", or "2 built" while the plane stands at another count. The button up bobs once the parts for the next engine are on board.

**The bands' circle** [built at b203, Tony, 2026-12-18, 19:56]: "Rubber bands is a major ui element. Make a nice wobbly tan circle and put a total number inside /  built engines engines. Show both figures. Html/css." A tan rubber band at the top left [b216; beside the throttle before] wobbles slowly in a cruise. Inside it stand the pool's bands and "/ N engines". It stretches and springs back when bands join.

**The inventory's counters** [b204, Claude's stand-in until the UI workover]: beside the circle, Tony's match and his paper square, each with the count on board, and the blades that no engine holds yet [b216]. With the part limits off, both counts show ∞ (b206). Up to b223 a count stood over what the next set takes ("57 / 294"), and that set changed from the next engine to the cabin or to a repair [Tony, 2026-12-24, 17:12: "The parts counters are kind of confusing wor what the fraction means sometimes."]. Now one line of words stands under them [b224] (`words` in `proc/spider.js`): what she does ("Engine 2 goes up", "The cabin gives parts", "Engines 4 and 5 come down"), or what is still missing and for what ("The plane needs 44 sticks", "The cabin needs 12 sticks and 8 paper", "Engine 2 needs 395 sticks, 90 paper and 83 bands"), or "Engine 2 is ready".

**The new UI** [new: the UI workover, 2.2 item 8]. Tony, 2026-12-15, 18:58, whole:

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

His calls on it, 19:26: "Calls: 1. A. 2. B". So the big matchstick commands the path (climb, level or sink), and the trim sets the engines' pull to hold that path (1 A). And the endless flight has a ground, on which the plane crashes (2 B: built, 9.6).

[Claude's reading, told to Tony with build 163] A throttle's base is its origin, in the middle of its travel, and its head tilts up the screen for more pull. The big matchstick stands left of the throttles, straight as build 94's lever, for all engines, with a full detent (it overrides the hamster's manager and the throttles that are off) and an off detent. Dark mode swaps white and black in every picture, the canvas's too, and the sun and moon icon at the top center switches it, with a compass ring that shows the heading. The left margin's line loops around the altitude's number at the plane's height on its scale (the flight's cap at the top), and its coils run like a barber pole with the climb and the sink. The right margin's log scale from 0 to 10000 holds two marks: the parts on the plane (its most is the count that the phone can run, measured at boot) and all the parts at hand. Every UI element is brush work on the paper (5.1).

**Build 94's controls** [b94, the new UI replaces their layout]:
- Three touches fly the whole plane: a wing's trailing edge (both wing tabs as ailerons), any tail edge (one elevator across every tail surface), and any fin top (every rudder, a swipe from side to side takes the rudder, and a finger on the rudder also takes the elevators when it moves far enough up or down). A touch takes the first surface it crosses. A further touch on the plane takes the nearest free control.
- A tap off the plane collects a pickup in range. A drag off the plane turns the view (9.5).
- A broken part is its own control zone, and it moves only when the player flicks its zone.
- A touch pulls the near edge of a surface: from behind the trailing edge, from the front the leading edge, in a side view the near edge. A control never reverses in a moment of disaster. A drawn bend shows the pull.
- Each surface has one box on the screen. Every trim and input stacks in it, each in its own color, so the spider's small tweaks are easy to see. A surface at its limit turns red, blinks and takes no more pull.
- Each prop has a lever with a scribbled charge in %. Idle gives 1% of forward pull and no drag. Idle to off takes a firm pull or a tap, so a slap never cuts a prop into sudden drag. A lever opens in 1.5 s and closes in 0.25 s.
- Match heads take standard match colors: green, red, white, yellow and blue. Matchsticks vary 3% in length and 30% in head size, in the picture only.
- Two small matchstick toggles with pop text: max trim and manager (9.4). The manager's toggle appears with the hamster.
- An assists switch, for tests, stops the spider's pilot and the rudder linkage.

Still to build: the big matchstick, the margins' two bars, dark mode, the icon with its compass, the trim boxes, a broken part's own zone, the drawn bend, the fin's finger that takes the elevators too, and the side-to-side swipe for the rudder. The big matchstick replaces the autopilot's button (9.4), and the globe stays under the icon (9.5) (Tony, 2026-12-21, 07:56).

### 9.4 Trims, the autopilot and the manager

Every trim computes from the forces on the plane as it flies, so no plane needs its own tune. The trims stack, each in its own color. (b78)

Tony's calls on the trims:
- 2026-12-11: "Basically don't forget the passive trims for flyability." And as build 138 shipped: "keeping trim compensated best and soonest it can be".
- 2026-12-13: "The auto trims are meant to 95% cover the deflections of things like hamster traversal weight, damage trim, and engine management but leave a taste so the planes activities matter and the player needs to help correct large losses while the spider move bits of wing wing over to the other side an handfull at a time."
- 2026-12-15, after build 159: "the trim accounts off-balance configuration so the plane remains mostly stable as it goes." With build 161's run: "A. We will surely have more plane tuning later on, but straighter is better. Consider adding a little bracing for rigidity where appropriate."
- 2026-12-15, 18:58: "It's not about stable half planes. It's about excitement." So no further build goes into a half plane's steady flight. What mends a lopsided plane is the spider: she equalizes first (11.2).

**The auto trim as built** [b161 to b172, `proc/trim.js`]:
- **What it solves**: for the plane as it stands (its joints, mass, balance point and marks, from the newest read of the structure), on the rigid lattice, the strips' angles at which that plane flies straight with no slip, on its props' pull. Six numbers balance the three forces and the three moments: the speed, the bank, the pitch, and three strip angles (the wing's two sides against each other, the tail's, and the yaw).
- **The attack** [b216, Claude's, for Tony's collective throttle: "Higher trends us up. Lower trends us down.  It should work together with the auto trim, not against."]: the trim holds one attack, whatever the engines pull. So more thrust climbs and less sinks, at about the same speed. (Builds 163 to 215 looked for the attack at which the plane flew level on its pull, so more thrust made it fly faster, and it did not climb.) The attack is the front side's edge, where a degree more lifts the path by less than 0.3 degrees, with half of the strips' travel kept free [Claude's numbers: 0.3 and 0.5]. A lopsided plane goes over the attack of the whole plane's own flight at that edge (7 degrees) only as far as the free half of its strips allows, so it flies faster and its strips have power. With each solve the trim names the thrust that holds this plane level, for the big throttle's center: 136 mN (14 g) for the start plane, 322 mN (33 g) for the plane with two engines, and 464 mN (47 g) for the one with five. At twice that thrust they climb at 12 to 18 degrees.
- **The yaw as one number** [b168]: the fins take the yaw up to the end of their free travel, and past it the props' differential takes the rest, on the side that turns the nose the same way (Tony's "B" at build 166: the engines help the trim. The order is his A of 2026-12-21, 07:56: the fins first, as built).
- **How it acts**: the strips take 95% of the angles (Tony's "95% cover ... but leave a taste"), within the flaps' 20 degrees, and move there at the flaps' rate, 60 degrees a second (Tony's "best and soonest it can be"). A finger's pull adds to the trim. The page asks for a solve after each read of the structure and when the pull moves 2% of a prop's full pull. A solve also goes to the log when the level flight's thrust moves by half a percent [b216]. The solve runs in slices of 2 ms a refresh [1 ms up to b223], and its angles join the input log, so a replay takes them at the same steps. A cruise starts at the trim's own flight.
- **The solve in time** [b224; a finding from Tony's log of b223]: a plane that grew its long wing fell 13.8 m on his phone, because each trim acted 80 to 140 steps after its read. A solve took about 110 calls of the lattice's air at 4.3 ms, one a refresh. Now it takes about 33: it starts at the last solve's balance, goes along the slopes that it has and corrects them by what each step did (Broyden's rule), and its first step in the attack goes by how fast the path's slope fell in the last solve. The slopes for the bank and the pitch take no call, since the air does not change with them. And a call counts only the panels that stand: when they are fewer than half, their own block of the lattice's matrix is solved alone (`deadPanels` in `proc/lattice.js`). It takes 0.3 to 1.5 ms here in place of 3.4, with the same forces to a part in 10^10. The angles are the same as before within 0.02 degrees.
- **The wing's two halves** [b205]: the strips work against each other about the middle of the wing that stands, so on an even plane they stand flat.
- **The engines' own throttles** [b215, Claude's]: the trim takes the mean pull of the props that turn, as if they all pulled alike, so it never fights a turn that the player sets with a side throttle. A prop that is off is no turn: the trim leaves it out and flies straight on the others, with the fins against them (8.6 degrees on two engines with one off).
- **The manager** [b216, build 94's; Tony, 2026-12-24, 00:37: "One prop is passively charged by the hamster at a time, there was good hamster charging logic in build 94."]: one engine at a time goes to standby for the hamster. It is the emptiest: once its charge falls under 50%, or under 75% while all charges are within 10% of each other, so that they fall out of step. It goes only while the others can hold the target with 5% to spare. It comes back at 98%, at full throttle, or when the others cannot hold the target any more. It opens and closes at 0.67 of its travel a second, and the others take over its share at the same pace. The trim leaves the engine that waits out, as it leaves out a prop that is off. An engine that the player set by hand is not the manager's.
- **The wing's lean against the bank** [b162, Tony's call A at build 161]: in a cruise the wing's strips lean against the bank, 0.5 degrees of strip for a degree of bank past the bank that the trim holds [Claude's numbers]. A finger on the wing makes the lean wait, and so does a turn by the throttles, while the player holds one of them by hand and it differs from the others by more than 2% [b215 and b216, Claude's: with the lean at work such a turn stopped after 30 degrees]. The part of the lean that walks follows the air: under 3.4 m/s its rate goes with the square of the speed, and on a plane that stands on its wheels it goes back to 0 in about a second [b205, Claude's numbers], so a plane that grew on the ground takes off with flat strips. The lean holds the wings at the trim's bank, not the heading: against a large loss the plane turns and sinks, and Tony says that is the game.

**Build 94's trims** [b94, not yet in the new code]:
- **Reactive trim**: it holds the roll and the yaw that the hamster's weight and the critters' moves cause, with the wing and tail surfaces that affect roll.
- **Throttle trim** [its core built at b216 (9.2)]: when the player sets a thrust level, it raises the levers to hold it as bands or engines lose charge. Still to build: its cap, which keeps the strong props within the rudder's reach (the max trim toggle). The player uses this setting most. The final limit comes from what the structure holds [new].
- **Rudder linkage**: it leans the rudder against uneven thrust, up to 20 degrees. The rudder's gauge fills from its middle toward the side that pulls less.
- **Loose-part trim**: it flies a loose part in place, with the part's own zone, while the spider grabs it.
- **Correct trim**: the dart's (10.4).
- **Autopilot** [new: b81. Build 94 held height with the throttle]: it holds the angle of attack with the elevator, and opens each prop's lever as that prop's band weakens. The throttle trim keeps only its cap. Full levers give a slight rise, and any lever past the trim's and short of full gives level flight. The player may turn it off. With it off, full levers can loop the plane: to circle birds wide, to dodge, and as a reference for climb rates. The big matchstick takes its place (Tony's A, 2026-12-21, 07:56): its full detent and its off detent replace the autopilot's button, and the autopilot's rules become how the trim holds the path.
- **Manager** [built at b216, above]: it picks which prop the hamster winds. It idles a prop for him at 50% charge. While the charges are even, it idles the emptiest from 75%, so the charges stay uneven. It idles a prop only while the others can hold the levers' pull, and full levers run every prop. It tries again when it cannot match the spend (Tony, build 76: with 2 bands a prop it idled none, "which felt broken rather than smart").

Still to build: the rest of build 94's trims (with the engine step), the trim against the hamster's weight as he moves (Tony at build 135: "B. The hamster moving." and "Both"), a trim for each body after a split (6.4), and a trim that knows the spider's next part. Noted for the tuning to come [Claude]: the two bobs of the nose while paper lands in the growth, a hold on the turn with the fins, and the lean's numbers.

### 9.5 The cameras

**The following cam** [built, Tony, 2026-12-11: "The camera should ride with 5% width sky on each side of the wingtips in following cam.", and "Behind and like 5 degrees turned but also looking forward and down slightly. Off center just enough to see the rudders.", 2026-12-18, 07:45: "The camera plane overall needs to rotate about the COG slightly higher", and "Both, and use 22.5 degrees"]:
- The eye stands behind the plane's course and 5 degrees to its left, and looks down 22.5 degrees at a pivot over the balance point (0.05 of the following cam's distance up [Claude]).
- Its distance keeps 5% of the screen's width free on each side of the plane as it stands, so it follows the plane's shape and the screen's shape.
- The point that it looks at and its heading follow their goals on critically damped springs, so the anchors never shake (Tony, 2026-12-17, 00:19: "The camera anchors should be eased so they can never do that."). The GPU puts the view on the plane that the frame draws [b208, Tony, 2026-12-22, 18:57: "like the viewport moves on then the plane catches up or similar judder"]: the balance point of the two steps that the frame blends, on a spring of 24 rad/s of game time [Claude]. So after a sudden stop at 5 m/s the view runs 0.08 m past the plane at the most, and it comes back with no swing. The page's own guess serves the touches and the marks on the page.

**The ground and the eye** [b224, Tony, 2026-12-24, 17:12: "The camera must take better care to not go behind the ground."] (`over` in `proc/rig.js`), for both cameras and the crane's view: the rig takes the ground's height at 16 points of the line from the plane to the eye, and the eye climbs until that line lies free. A spring lifts it early: it holds a fifth of the pole's length over the ground, for the place where the plane is and for those 0.4 and 0.8 s ahead. 8 cm stay the hard limit [Claude's numbers]. Up to b223 the rig knew the ground's height under the plane alone. Of 400 random places and courses in the valley at Tony's world scale its eye stood under the ground at 1 to 5%, by up to 7 m, and now at none. At up to 1% a steep edge right beside the plane still covers a part of the line.

**The crash camera** [built, Tony, 2026-12-17, 01:40: "Zoom across points of damage anchored around the center of gravity, but never pass through the plane, extend the rod so the camera passes wide past surfaces", 03:34: "It should smoothly swoop and look toward action as it passes. It went below the ground. It went too far back ... The rota triggers too easy. Cinematic like a game trailer. A smooth spline with camera turns looking where the damage will be"]. A drone path that each crash plans (`proc/rig.js`):
- **The trigger**: a new crash from the slow motion's guess, or the props' cut from near the flight's highest pull (Tony: "Shutting off all props at the same time from full should do it too").
- **An orbit** (a deep crash, and the props' cut): it wobbles toward the hit's side first ("hit left start left"), then sweeps once round the way the plane turns, and ends behind the motion. It takes the impact time's high pip (4.5): 14 s at the start.
- **A swoop** (a light crash): the eye swings toward the hit's side and returns.
- **The zoom and the dip**: the pole shortens toward the near pip at full depth, and the eye dips toward a level look over a ground hit, under level at a wood hit. The look eases toward where the damage will be, and it leaves the hit's place as the plane flies on from it [b208].
- It never goes under or behind the ground (below), never inside the plane's reach, and keeps the debris in view, out to the far pip, only once the plane has stopped.

**The bird camera's window** [built at b198, Tony, 2026-12-18: "We want that second view window from 94 too", and "We should do it now, so that it's in for performance metrics"]. Build 94's window (Tony, build 67): a small window at the top right that follows the bird the pilot should know about, from behind it and a little above. With no bird it orbits the plane slowly. Its frame flashes a warning while the bird shows a tell, and a tail on its edge points the bird's way. **Its touches** [b215, Tony, 2026-12-23, 22:49: "Also the pickups floating on the little viewport should be clickable. Long press on it to change zoom. Double tap to focus characters."]: a tap takes a pickup whose mark floats over it, a long press (0.45 s) changes its zoom, and a double tap goes from the plane to the characters and back. The spider is the one character with a place today: it glides to her, 0.35 m away [Claude], and shows her mark, and at her crane while she works it. The others join as they are drawn. Today it orbits the plane, with its own pass and its own GPU timestamps. The bird's parts come with the birds.

**Build 94's view** [b94, not yet in the new code]:
- The view sits farther out than the dart's. The whole plane stays in frame, so its controls stay in reach.
- One finger rotates the view, and a pinch zooms and twists it, about the balance point, only when no finger is on the plane or a control. The minimap is a globe, and a drag on it rotates the view too. The globe stays in the new UI, under the sun and moon icon (Tony's B, 2026-12-21, 07:56).
- When the plane comes more than slightly off its trim or course, the view glides back.
- The first view: when the dart lands near the plane in a tree, the camera glides from the dart to the plane and settles into the chase view, and the plane's controls appear [new: Tony, 2026-12-02, with the tree of 2026-12-21].
- Instruments as small symbols: speed, sink rate, bank and pitch [new: b71].

**The crane's view** [b214, Claude]: while the spider has a crane by the plane (9.6), the eye steps back until both are in the view. It stands on the far side of the plane from the mast, up the valley of it, and it keeps that side. Where the ground hides the plane from there (a wall beside it), it takes the nearest side with a free view. The plane stands a little under the middle of the screen. The view goes back to the following cam 8 s after the crane's last move, so a long repair does not hold it, or earlier when she packed the crane or the plane flew off.

Still to build: the crash camera in combat (2.3, item 11), the window's bird, the view that the player turns, and the first view.

### 9.6 The ground

- **The gear** [built, Tony's "2. B" at build 164: a wire and wheel gear first, then the ground, his calls of 2026-12-16 and 2026-12-22]: wheels on springy steel wires of 0.6 mm (6.1) and a bent wire pin under each tail. The wheels stand on the fuselages alone (Tony, 2026-12-22, 21:04: "we can put wheels on just the fuselages, two split on one fuselage"): two out to the sides under one fuselage, or one under each of two, in line with its prop [b209]. The wheels that a new form needs stand before the old ones leave. The pin hangs 30 mm under the tail keel [b212; 10 mm before] on three wires: two to the keel's lower corners, and one up to the elevators' back spar. The stance is 8.5 degrees on the gear (Tony's "A." of 19:25: the legs longer so the plane can leave the ground), and all the gear reaches one floor. With the plane's weight on its legs the props' tips clear the floor by 37 to 46 mm in every form [b212]. Wheels are HTML discs on the picture, and they stand on the ground while the plane sinks onto its legs.
- **The springy legs** [b212, Tony's words in 6.1]: a spring of 80 N/m under each wheel and each pin, which gives back less the faster it springs out (6.5). At rest the legs are bent by 2 mm (the start plane) to 7 mm (five engines). A landing at 1.4 m/s bends them by 17 to 31 mm, the plane with one engine springs back 9 mm over its first touch, and after about a second it rests. A landing on the legs is no hit: no short steps, and no slow motion. Set down sideways or on one wheel first, the plane rocks on its legs and comes to rest.
- **The sit test** [Tony, 2026-12-16, 15:02: "All planes should bear their own weight when landed gently. I expect the tail pins will need to connect to more sticks."]: at every size the plane bears its weight on its gear and comes to rest. The pins held as they were (his A at 16:10), and so do those of the tail that hangs [b209].
- **The wheels' picture** [b216, Tony, 2026-12-24, 01:15: "All kinds of wheels are drawn out of order and pop through."]: the legs' wheels and the hamster's wheels are short cylinders in the world, drawn by the renderer (`vsH`, `wheelsDraw` in `proc/main.js`), so the paper and the sticks hide them. Builds 165 to 215 laid them over the picture as elements of the page. Each hangs on its own joint, so a wheel that a crash takes off flies and lies with its joint, and the small viewport shows the wheels too. The spider's black dot is still an element over the picture, so it shows through the plane [Claude].
- **Wheels roll** at 0.08 and grip across at 0.5, with no brakes (Tony's A at 20:26: every wheel rolls at 0.08, whatever its engine does).
- **The take-off**: at full lever with the trim's strips the start plane rolls and leaves the ground. The plane with two engines and its cabin leaves it 2.5 s after the throttle, level to 0.1 degree [b205 and b209, the lab]. Then it flies on at 5 m/s just over the floor and does not climb, because the auto trim turns more pull into more speed (9.4): the player pulls the tail up to climb. Build 94's rule, full levers give a slight rise, comes with the engine step (2.2).
- **She builds on the ground too** [b213, the lab]: in a super build at rest, from one engine to two with the cabin and from three to four, the float holds the plane level all the way (6 degrees of lean without it at b212, 24 at b211), every new stick fits, nothing cracks, and at the end every wheel and pin carries its share. With the throttle over its center there is no float: then a new leg lifts the plane onto it by itself (6.5). A new engine's wheel comes once its keel is whole from the wing to the wheel's wires.
- **A landing** [b212, the lab]: set down at 1 m/s, no form cracks. At 1.4 m/s (a drop of 0.1 m) the planes with one to four engines crack nothing, and the one with five cracks 19 glued ends in its front spar beside the fuselage, because the wing itself takes 4 to 5 g (1, 4, 26 and 41 ends with one, two, three and five engines on b211's stiff legs). Nose first at 4 m/s and 30 degrees down, 1 end cracks on the start plane and with one engine, 8 with two and 29 with three (9 on the start plane and 28 with two at b211). On one wheel first, with speed and at 1 m/s of sink, 4 and 6 ends crack with one and two engines. No part comes off, and the spider's glue mends them.
- **The nosedive** [Tony, 2026-12-16, 08:48: "For now do ground contact physics including a nosedive test on a flat floor"]: the nose crushes (a stick snaps past 60 N of push), debris comes to rest, and a lone joint slows on the floor at its friction.
- **The rest is a part of the flight** [b201, Tony, 2026-12-18, 15:56: "I need a way to restart. Or a way to roll back. The problem is many crashes leave you kinda stuck. After time stopped on the ground, put a restart button at the top left."]. In a cruise in the valley the plane's stop no longer ends the flight: the air, the engine, the spider and the super wind continue at rest, the hamster winds fast (9.2), and the plane can take off from where it rests. Home (in the options since b216, which has no Restart beside it) does this: the start plane again, with the last size and the bands to come back to (9.1, 9.2). It stands in the options and acts in any flight [b214, Tony, 2026-12-23, 21:30; at the top left up to b213].
- **The start on the road** [b202]: each flight of the game starts at rest on the road (5.3), so the take-off from the rest begins it.

**The float** [b213, Tony, 2026-12-22, 20:11: "I think the correct solve for the ground is to "float" the plane when it's mostly stopped and engines below takeoff threshold. Those legs are made of springy wire. So is the tail pin. It's meant to have that little bounce. Just float me up on the landing gear ghosts when they're missing so things can build clean from stopped. Moving, the air does it naturally.", and 21:04: "The plane on its belly will lift when you turn all the engines off."]:
- **When it begins**: the plane rests in a cruise (slower than 0.4 m/s for 0.6 s), the throttle stands at its center or under it, or the props are off, and the spider has work, a leg is missing, or the plane does not stand as its design does (15 mm or 3 degrees off).
- **What it does**: it carries every part of the plane (his "2.A."). Each gram gets the same push, gravity's opposite, and the plane moves and turns as one to its stance, so nothing bends or cracks while the spider works. It rises at 0.08 m/s and turns at 20 degrees a second at the most, and it slows near the stance. From its belly the start plane stands level after 2 s. A plane that lies tilted comes level a few centimeters over its stance, and then down to it, so no leg grips the ground on the way (from 27 degrees: 2.5 s). It keeps its place and its heading.
- **The stance** comes from the ground under every wheel and pin of the form that she works toward, the missing ones too: on a slope the plane leans with the ground. The wheels and the pins clear the ground by half a millimeter, so no leg takes weight while she works.
- **The ghosts**: each leg's wire that does not stand whole shows as a pale line, and each missing wheel as a pale disc. The wheels stay on the ground while the plane comes up over them.
- **When she is done** and every leg stands, the weight comes onto the springy legs in 1.5 s. While a leg is missing and no stick is there for it, the ghosts carry the plane on.
- **The throttle**: past its center the float lets the plane go in half a second, and the ghosts go with it. Under its center the props pull no plane that floats.
- **Too far over**: a plane that leans more than 45 degrees gets no float [b214, Claude's number; 75 degrees at b213, so the float turned a plane from its side by itself. Tony, 2026-12-23, 19:13: "No spooky rotates."]. That is the crane's work.
- **She waits for it** [b214, his order of 2026-12-22, 21:04: "then it floats after settling and repairs begin"]: near the ground, slower than 1 m/s [Claude] and with the throttle at its center or under it, she builds and takes parts only while the float holds the plane at its stance. The parts of a chunk on her webs do not wait for it [b231]: a mend of what stands puts no new leg under the plane. At b213 she could set a new leg under a plane on its belly before the float came: the leg pushed that side up, and the plane fell on its other side.
- The numbers (`PHYS.float` in `shared/phys.js`) are Claude's.

**The spider's webs, the repair in place** [b218, Tony, 2026-12-23, 19:54: "It should have put some webs on and pulled the nearby hull back to its spot with constrictor thread stuff.", 21:30 and 21:37 (6.4)]:
- **The webs** [b231 in the air, b235 on the ground too]: build 94's webs, one along each damaged stick of the chunk that she works on (6.4), and on the ground along each damaged stick of the plane, inside the solve (`glue0` and the link's law in `particle/frame.wgsl`). In a step a web holds its two joints at a length that is a sixth nearer to the stick's own than before, at 1.5 m/s at the most, and it turns each cracked end back to its angle at 4 rad/s. While the float carries the plane, a web whose stick stands more than 3 mm off its length or more than 0.2 rad off its angle holds it as it stands, until its segment's turn comes. A nearer one pulls as in the air [b239]. It pulls on both joints alike, so it neither pushes the plane nor turns it, and the air's load does not stretch it. It pulls with 6 N at the most along a stick that stands at its angle, and with less when the stick does not, so that no more than 0.2 N goes across the joints: glue bears 0.06 N at the end of a stick. On a stick that folded more than 40 degrees it is a string: it pulls, and it hardly pushes, so the part swings back the right way around. A bare square at the crack has a web along each diagonal [all Claude's numbers].
- **On the ground** they lie on the whole plane at once, while the float carries it, so at rest with the throttle at its center or under it. The throttle past its center lets the webs go with the float.
- **A segment** (6.4) [b239]: its sticks are free. They hold nothing meanwhile, and no paper at them does, so what lies beyond them is a piece of its own in the physics. She frees them by a list in the log, so a replay does the same. In the lab a fold takes about 1 s, and a small segment 0.05 to 0.4 s. When some of its sticks do not come to fit within half a second after the last one did, or none within 2 s, the webs hold it where it stands and pull in the last millimeters. The sticks that lead farther out stay free until their own segment's turn, so nothing pulls on what still stands out of its place.
- **The float's first half second** [b239]: while the float takes the weight, the webs pull with 0.4 of their strength at the most, and they let go of that by the float's share [Claude's number]. Only then do they hold, and she begins with the first segment. With all of their pull at once, or none, the frame beside a folded wing broke.
- **The way home** (`haulW`, `haulF` and `airL` in `particle/frame.wgsl`): on the ground each part that is not the plane's own, one that broke off or the body beyond her segment, goes home as one rigid body [b239]. The middle of its inner edge goes straight to its place beside the plane's own joints there, as they stand now, and the part turns to that place's own turn. It goes at 8 times the way left a second, at 1.5 m/s and 1.5 rad/s at the most, so it slows as it comes near, and it hangs on the webs with its weight. At b218 to b235 each joint went to its place by itself. No web along a stick ties a part that broke off to the plane before she glues it there [b235: such webs caught a cut wing's end 13 cm off and broke 136 glued ends]. The joints of the plane itself feel no haul [b235].
- **The bent sticks hold on** [b235]. At b218 to b234 their links let go while the webs pulled, since a haul on every joint could not open a crushed nose with its links on. The webs inside the solve can: they shorten or lengthen the sticks themselves.
- **The loose joints** (`webT`): a joint with no glued end, or on a straight rod that hangs on no firm joint, has a turn that no glue gives it. The webs set its turn as the plane stands. Without that its sticks never come to fit.
- **She mends while they pull**: from the lowest ring outward, each stick as it comes to fit, three times as fast as in the air [Tony, 21:30]. While a stick of a lower ring still waits, she adds nothing new farther out.
- **The strips stand flat** while the float carries the plane, so the webs and her new spars find them at their places in the design. After it they take the trim again.
- **The picture**: up to 120 white strands [b235; 48 before], one where each web lies, those of her segment first [b239]. On the ground up to 30 of them go from the plane's sound part to the joints of what broke off, 12 cm long in the design [Claude's numbers].
- **The same wrecks on two builds** [b235, the lab, the plane with two engines]: of 290 broken parts build 234 still had 119 left 5.9 s after the float took the plane, and it had built 21 parts twice. Build 235 builds each part once, and the plane is whole after 5.3 s. Build 239 builds each part of the same wreck once too, breaks nothing, and the plane is whole after 5.3 s. A wing that is rolled up under the plane by four folds of 60 degrees is whole 5.2 s after the float took the plane: 126 parts, each built once, and nothing broke. (Build 235 opened all of its folds at once in 4.3 s, built 3 parts twice and broke 4.)
- **What the lab showed** (the CPU step, the start plane, b218): after a dive at 9 m/s, 50 degrees nose down (71 cracked ends, 3 snapped sticks, 38 too far off to glue) the plane was whole 7 s after the float took it. Not one joint was lost, and 3 sticks were spent.
- **A wreck**: after a dive at 11 m/s, 60 degrees nose down (187 cracked ends, 10 snapped sticks, 153 too far off to glue, and a part that lay 2.2 m away), every part was back in its place 4 s after the float took the plane, and the plane was whole after 21 s, with no joint lost. The rest of the time is her glue: some ten parts a second. In a like crash the rules of builds 189 to 217 took 78 parts off in 20 s, and the repair itself broke 12 g off the plane.
- **The plane with two engines** after 8 m/s, 45 degrees nose down (316 cracked ends, 225 sticks too far off to glue): every part was back in its place 2.5 s after the float took it.
- The numbers (`PHYS.reel` in `shared/phys.js`) are Claude's.

**The crane** [b214, Tony, 2026-12-22, 21:04: "The spider builds a crane nearby, lifts and winches it over, then it floats after settling and repairs begin.", and 2026-12-23, 19:13: "The crane is free and packing it up before flying off gives some extra sticks. It's generally built such that it pulls the plane per to face generally down the valley.  No spooky rotates. As needed the spider takes the plane into sections I'm not sure we have a contractor in the physics for the reeling situation.  The spider web string connects to lots of joints at its connection."]:
- **When**: the plane rests, the throttle stands at its center or under it, and the plane leans more than 45 degrees: on its back, on its side, or on its tail's end. An upright plane with its nose up the valley gets no crane: the player turns it with the side throttles (Tony's C, 2026-12-23, 22:38: 2.4, 9.2).
- **The web string** is the contractor in the physics (`webJ` in `particle/frame.wgsl`): one string from the crane's trolley to every joint of the plane within 13 cm of its place there, 15 to 53 joints, each with its share of the pull. It pulls and never pushes. Its winch pulls less the faster the string comes in, and it holds back more the faster the string runs out. So nothing jerks, and the plane never falls. At the most it pulls 1.4 times the plane's weight.
- **She mends first** [b239; Tony, 2026-12-25, 12:59: "You might get it mostly into shape and then crane it over.", after 2026-12-24, 22:01: "The crane was pissed turning us over. Took 20 tries. It's not smart enough."]: a crushed plane is no body that a string can turn, since the string lifts the loose end and the rest stays down. So she webs and glues the plane as it lies first, one part after the other as in the air, three times as fast. The crane comes once the damage goes down by less than a tenth in 1.5 s, or after 20 s [Claude's numbers]. In the lab a plane with two engines lay crushed on its back after a hit at 10 m/s, with 273 cracked sticks, 204 of them too far off to glue. After 7 s it had 95 cracked and 58 too far off. Then the crane brought it over with one lift and one walk of its nose, the float took it at 23 s, and the frame was whole 27.5 s after the hit. (Build 235's crane started at 2.7 s, with 259 cracked. It took the same lift and the same walk.)
- **No magic turn**: only the string, the weight, the ground and the air turn the plane. The float has no part in it.
- **The moves**: the string takes the plane at its nose, its tail or a wing's end, lifts that end, and pulls it over the plane's other end. A narrow plane comes over its wing. A plane of 0.7 m and more of span comes over its nose, which is its strong end. Once the plane would fall by itself, the winch lets it down. A try that brings the plane no further ends, and the next one goes another way, up to 12 tries.
- **The nose down the valley**: when the nose ends more than 60 degrees off the way down the valley, the string lifts it a little and walks it round the short way, with the tail on the ground, to within 20 degrees. When something stops the nose there (a wall beside the plane), the next walk goes round the other way.
- **Then** the plane settles, the float takes it, and the repairs begin (above).
- **The crane** is free. The spider builds it in 2.5 s beside the plane, where the ground stands near the plane's own, and up the valley of it when she can, out of the take-off's way: a tower of sticks with a jib that turns, and a trolley that she works from. The view steps back until the plane and the crane are in it.
- **She packs it** a second after her last repair, in 1.5 s, and 12 sticks go into the inventory. When the player flies off first, the crane stays behind and gives none. The throttle past its center lets the string go at any time. While a plane that needs the crane rests with the throttle past its center, her line says to pull the throttle back.
- **The study** (`tools/crane_study.js`): as rigid planes, every size came over in one piece from 10 poses at rest each: 100 of 100 on level ground, 110 of 110 on slopes of 18% and 30%, 180 of 180 at the foot of a steep wall, 100 of 100 with the tail or the nose gone, and 48 of 50 with a wing's end gone. On the full CPU step the start plane and the planes with two, three and five engines came over with no glued end broken. On the GPU the start plane came over with one, which she mended. So no plane needs sections today (2.3, item 18).
- The numbers (`PHYS.crane` in `shared/phys.js`) are Claude's.

Build 94's rules on the ground [b94]:
- Landing is hard but possible. Hop-and-recharge is a strategy: land, wind, and leave the ground again.
- An emergency landing is a valid strategy after damage. A sign says when there is enough plane to fly again.
- A stopped plane is alive while any band holds turns.
- The big planes with several hulls exist for this: enough plane is left to wind and leave the ground while the spider still rebuilds, so the player does not wait about 5 minutes for the full rebuild (b44).

Still to build: the sign of enough plane to fly, a rollback, and a way out for a plane that lies wedged or in the stream (today Home in the options; the crane takes a plane that lies over, wherever it rests).

## 10. The paper phase [b94 and new]

The dart is "a strategic burn of height to collect parts" (Tony, build 37). Tony after build 145: "Paper plane folded 8.5\"x11\" paper, matchsticks plane matchsticks glue and paper squares of matchsticks size." So the paper plane is the folded letter sheet of this section, and the spider rides it too (11.2). Tony at builds 30 and 31: the paper plane is pretty right, so leave it alone. The new code has none of this phase yet: it ports from build 94 (`port/b94/engine.js` and `flight.js`).

### 10.1 The fold round [b94]

- The fold list is the classic dart: two nose folds a side, the center fold, the wing folds, two trim tabs and a paperclip (0.45 g).
- The player drags along each shown fold line. The angle between press and release moves where the fold lands. So each dart is unique, trimmable and imperfect, and kids make their own plane.
- A press shorter than about 1 s folds right on the line. Only a held drag counts its error. This rewards diligence with difficulty ("one of the secret engagement recipes").
- The second fold of each mirror pair shows the mirror of the first fold as committed. So the second fold copies a committed mistake, toward a symmetric, stable plane.
- The wing fold's angle chooses the keel's depth, from a slow floater to a fast dart, across the whole range that flies.
- The paperclip's place, front to back, is a fold step, kept within a flyable trim.
- A correct trim keeps at least a 5% static margin.

### 10.2 The live dart [new: Tony, 2026-12-02]

- The folded sheet is a live structure: a mesh of the sheet, with stiff paper links.
- Each crease of the fold is a hinge at its fold angle, with the crease's stiffness. A crease's sharpness sets how well a bend holds. A soft crease slowly loses a held bend.
- Every other edge of the mesh can bend, and it sets as a new crease when a load passes the paper's limit. So a hard hit creases or crumples the dart where it hits.
- The layers that the fold presses together stay joined.
- The test: an unhurt dart flies like the build 94 dart. Its trim speed, glide, static margin and its flight with no input match within a small tolerance.

### 10.3 The launch

- **The wind launches every dart** [new: Tony, 2026-12-25, 10:30: "Wind"]. The first time it takes the spider's house (4.2). Later it lifts the dart that the player folded.
- Build 94's slingshot does not come over, and neither do the progression layers planned for it.
- [Claude's reading: a gust lifts the dart off the ground and up to its flying speed, and then the player has the controls. Its strength is a play-feel number.]

### 10.4 The controls: flick to fold [b94]

- A swipe bends one of the two trim tabs on the wings' trailing edges. A swipe from side to side at the tail works the rudder.
- A bend toward the correct trim stays, up to it. Any other bend is steering, and the tab springs back when the finger lifts. There is no automatic glide hold.
- The controls show only while touched. Their reach eases with speed: a faster plane takes smaller bends.
- On the live dart, a tab is a crease on the trailing edge. The finger sets its angle, and the crease's rest angle is the trim.

### 10.5 The camera: "we are the plane" [b94]

- The camera rides at the tail and fills the screen. Dizzy is fine if it is smooth.
- Its roll follow never reverses.
- When the player pulls opposite tabs, the camera bobbles a little and does not roll with the plane, then settles. So wild moves feel like the plane could escape the player's grasp.
- The camera does not follow a dart that flies stably upside down. A phone shake or the space bar flips the view.
- On the live dart, the camera rides the body frame (6.6).

### 10.6 The flight's rules [b94]

- A ground touch bounces, and the dart continues with less speed. The physics sets the cost, and a hard touch can stop the dart.
- The flight ends when the dart stops, or when it lands or crashes within 50 m of a plane in a tree (4.2).
- A tap collects a pickup in range. A pickup that the dart flies through counts 25 times. [new: b71]
- The floor falls at the glide rate (Tony's "A, ish", 2026-12-18: 5.2).

### 10.7 The falcon [b94]

- After a minute above the treetops, one peregrine falcon comes. It dives at the dart again and again, to force the player low.
- Its lane locks before each dive. A turn as the lane locks makes it miss.
- A hit: the falcon catches the dart in its beak and flies away down the river path, ahead of the plane (Tony, 2026-12-21, 08:03, in place of build 94's up the valley). The camera watches it go, and the flight ends 4 s later.

## 11. The critters

Tony makes every call on the characters, and the crew file holds them (`docs/FBF_characters.md`, in the repo since 2026-12-24). This section holds only what the critters do in the game. Invent no character, no name and no line of dialog here.

### 11.1 Captain Chris P. Hamster [b94 unless tagged]

- He weighs 1.5 g.
- **His arrival** [new: Tony, 2026-12-21, 08:01, in place of his 2026-12-02 rule of a 500 m flight that lands by a tree]: "The hamster joins and charges you up after the first time you run out of bands and land whole enough to fly." Later, a cutscene shows it (2026-12-02). Until then, paper covers each wheel's spot, and nothing winds the bands: the plane flies on the charge it starts with and on band pickups. When he appears, the spider removes that paper and puts a hamster wheel at each prop. [Today he winds from the start.]
- He runs along decks on the wing between the hulls, so his weight shifts the balance. The reactive trim holds it.
- He winds the props that are off or at idle. He fills each prop before he moves to the next, the emptiest first. If every prop runs, he stays where he is. When all are full, he camps at the middle hull.
- He winds 10% of a full band a second while the plane's middle is under 1 m over the ground [built at b201]. Higher, 2% [built].
- While every running prop is in good order, he winds an off prop past full, to 200%, at 75% of his pace [built].
- When the player sets a prop to off, he moves to it, so the balance shifts to that side: extra authority in tight spots.
- **His wheels** [built at b201, Tony, 2026-12-18, 16:27]: "Each prop will get a permanent wheel slightly larger than the fuselage rank it replaces (visual only), in grey hues." Each wheel shakes a little while the fast wind acts, "just enough to grab attention not like breaking the plane".
- **His run and his rest** [new, Tony, 16:27]: "The hamster runs and climbs up the wing and runs across the wing and down to rest in the back of the cabin where there will be a like kitchen dining zone they rest at when resting for character portrait stuff while he's chillin. The kitchen is later. We need charging."
- **Skills** [new: b71]: strength (his wind rate) and stamina (his time at full pace). Out of stamina, he naps 60 s in his nest. If two props are below 25% and the plane is within 1.5 treetop heights of the ground, he works at 75% for 180 s instead. Big planes reach endless flight through his strength skill, not a higher base rate (b74).

### 11.2 The spider [b94 unless tagged]

- She weighs a quarter gram. She works where her job is, even out of view, and her shadow shows through one layer of paper.
- Her house hangs in the crack of the first dart's spine, and she packs each later dart herself (4.2). So she rides from the first flight on.
- Her name is Charlotte (Tony, 2026-12-24). A new Charlotte takes over at each restart ("Yeah per restart."): a story beat, with no number on her name and no count in the game (the crew file).
- **Built**: she grows and mends the plane from the player's inventory (9.1: her pace, her load, her order, the sets, the super build and Home), she takes parts off (6.4), she builds a crane and works it (9.6), and a dot on the screen marks her place. Her look, her catch and her pilot are not built.
- **Her place in the game** (Tony, after build 145): "Both but largest corrections should be attended by a small spider climbing around the plane and web swinging occasionally. This is the busy focus darting about the plane at quick but not too fast speed, guiding the eye to building actions and damage and trimming flight. Damage emergency catch repairs and physically building balance, then large trim actions then non critical repairs, then building up, then small trims. That's the priority chain for the spider." And: "When damaged it should equalize taking parts off before building back up."
- **She equalizes first** [new: 2.3, item 1]. After a loss her order follows Tony's chain: emergency catches and repairs, with the control surfaces first and the tail above all (b46, since his plane lost its tail again and again), and the balance by parts taken off. Then large trims. Then repairs that are not critical. Then the growth. Then small trims. Today she builds by rings (9.1). A gun that she is building comes before a mend: she finishes it first (13.3).
- **Repairs**: one part at a time, from her load. During a fight she works at a quarter of her pace.
- **Sticks across** [built at b221; Tony: "as needed"]: a bare square with no paper for it gets a stick across (6.2) when it lost some of its shape under its load, and a face of a hull that stands gets it at once [b222: 9.1]. When paper comes, the paper goes on in one act, and the stick goes back into the inventory.
- **The catch** [b94]:
  - Her webs catch a breaking part fast, so it falls only part way. The webs are flexible links that truly pull the part to its place, and they flow in the wind until tightened. Then she climbs to the part and places sticks.
  - **On the ground** [built at b218: 9.6; Tony, 2026-12-23, 19:54, after he played build 213: "I bent my nose right proper crooked, landed, and the nose was lower than the wheels. The nose broke off at the root. All good so far. Then the spider began to repair it, and instead of pulling the near pieces to position, the entire nose vanished right there in front of my face. It should have put some webs on and pulled the nearby hull back to its spot with constrictor thread stuff."]. Her webs pull the bent and the broken parts back to their places, and she glues them there. Only the snapped sticks cost new ones. The catch in flight is in since b231 (6.4).
  - Tony, with build 137's reports: "The [mechanism] will collapse the dead cells and pull the points connecting across the split together." So her webs run between the points that the break's sticks joined, and they pull those points together. The dead cells collapse, and the part joins the plane one rank shorter. Her sticks then put the rank back.
  - A single intact link is the worst injury she can recover.
  - Her catch takes 0.9 s at the start, about 0.5 s at a typical level, and 0.2 s at the top. Her reel gets faster the same way.
  - With good inputs and a stable trim on that wing, a rescue can work. It need not work every time, and it takes fine control.
- **The pilot**: a quiet hand. She corrects small errors with small pulls, and the player stays the pilot.
  - She aims at the end of the valley, so the plane centers slowly, with no swoop across the middle.
  - She reads the rates and corrects early with the least control. Her focus: errors still under 1.5 degrees that grow, caught before they grow large.
  - Her pull caps at 3 to 5% of a surface's travel now, and at 10% at full strength in the endgame.
  - She rests at the tail, where her weight keeps the nose up a little. She nudges only in steady flight, and she damps with her weight between nudges.
  - She uses the nearer of two tools: a nudge on a trailing edge, or a shift of her weight. She prefers the rudder and the tail, and she corrects roll where needed.
  - When she cannot reach a fast-growing error in time, she shoots a web to pull.
  - She never sets trims, and she leaves the height to the levers. Her pulls may pass the auto trim's maximum, and they show in the trim boxes.
- **Emergency feathers** [new: b57]: after a failed rescue of a large part, within 3 s she jams a big tail feather into the nearest spar, at an angle that covers the lost control. The feather acts as an airfoil, trims itself, and falls loose after 2 minutes. She also pulls surfaces to point the nose down the valley, clear of the ground. With charge and a feather, any damage stays flyable, and she has 2 minutes to replace what was lost.
- In an emergency she builds a grass plane (9.1). [new]
- A stretch goal (Tony at build 129): she dismantles lost parts on the ground into bundles.
- **Skills** [new: b71]: strength, for big moves, and wits, for small corrections held just long enough. Her catch of loose parts grows as a skill too (Tony, 2026-12-13).

### 11.3 The crow [b94: its visits; built at b237, 12.9]

- A trader. It lands on the plane, or beside it on the ground, and waits with a trade.
- It trades one material for another: matchsticks for rubber bands or paper, and the reverse. [new: Tony, 2026-12-02]
- The rates of trade are play-feel numbers, and the report lists them.
- It is smaller than the attackers, and its kind may change.
- It comes back with the one who jumped, in the event "We are losing height!" (2.3, call 19) [later].

### 11.4 The crew [Tony's calls]

- **Eight aboard** [Tony, 2026-12-21]: the workers Captain Chris P. Hamster (winds the bands) and the spider (builds, mends, mounts every gun), the fighters Gerald (then Lenny), Harold, Professor Pip and Hundred Ants (who also help catch a wing that the plane loses in a break), and the non-combat Sister and Remy. Their characters and lore live in the crew file, `docs/FBF_characters.md`. Their weapons: 13.3. A card for each of the nine characters, with its layers, its voices and its views of the others, stands in `docs/crew_cards/` [2026-12-24, from another conversation of Tony's]: the reference for the crew phase's writing.
- Hidden until the twist (13).
- **Remy's portrait** (Tony, 2026-12-24, 18:49): "He's back there with a cooking show on half the time.  It's the camera view his portrait look sees inside his spot back of the cabin area under the wing." So his portrait is the view of the show's camera, not a drawn face like the others [Claude's reading of the difference]. His spot is the kitchen at the back of the cabin where the hamster rests (11.1) [Claude's reading].
- **The Hundred Ants' slow answer** (Tony, 2026-12-24, 18:40): "we just put a big wait on a reply from the comitte." A question to the ants gets no reply at first. The right answer comes days later, with no lead-in. The length of the wait is open (2.4).
- **When Remy boards** [Claude's reading, told to Tony on 2026-12-24, from his "Remy joins when he appears."]: with the first Lenny, so Gerald and Remy never meet. The campfire's games depend on it (13.12).
- Their posts: the crew box's windows and platforms, with turret posts that project from the windows.
- The crew appear when a post has room. They pack together and complain when cramped. At a split, they jump to the piece with the most engines. (b71, b84)

## 12. The birds [b94 and new]

The SKY RATS doc is the design reference. Its principle (SKY RATS): "Every bird should make the player solve a different problem with their aircraft." Every dangerous attack shows its tell. Damage changes play.

### 12.1 The roster [b94 unless tagged]

| Bird | Tier | Role in SKY RATS | Its attack |
|---|---|---|---|
| merlin | 1 | Tail Nipper | takes station behind the tail, nips, loops, taunts |
| raven | 1 | Stone Dropper | holds station above, shows a ring, drops rocks |
| peregrine falcon | 2 | Wingtip Harrier | shadows a wing, feints, strikes the wing root [new: the root, b57] |
| starlings | 2 | Swarm | one bite each, in turn (below) [new: b57] |
| golden eagle | 5 | Head-On Butcher | charges and strikes the tail |
| crow | none | trader | 11.3 |

- The falcon's strike at the wing root is the spider's hero moment: her wing rescue.
- The swarm flies up beside the plane. Each bird takes one bite in turn, a smooth attack in concert, from the outside in. A bite tears its part free hard and fast, so the structure's inertia spares the bigger weak points nearby. The swarm leaves a little tail authority. The swarm stays starlings, and the magpie stays the Pickpocket (Tony, 2026-12-02).
- The eagle is the big bad boss of the waves, with the biggest hit of the game. It tears the tail free: at least half of it, even with several tail spars. The secondary tail poles are the spider's recovery moments. The final boss is a different bird (13). [Tony, 2026-12-02]
- Tiers 3 and 4 wait for Tony's birds [Tony's spec].
- A gear thief pulls the landing gear free unless the player repels it, and it is heavy while it pulls. [new: b57]
- The Snatcher waits for the new critters (Tony, build 55: "hold off on the Snatcher because more critters are coming"). [Claude's reading: since 2026-12-21 a bird takes a crew member only in a scripted event (12.5), so the Snatcher's grab is scripted only.] The Screecher and the Pickpocket come after the core loop works (SKY RATS 10).
- Later: tail and flight feathers with their own health and shape, which shots can remove. A bird's flight depends on its feathers, so a shot-up bird struggles to escape. Late weapons no longer aim at feathers. [later]

### 12.2 Waves [b94 unless tagged]

- Birds come in waves from ahead, up the valley. An ominous fly-in shows how many attackers the wave holds. The birds retreat down the river path, ahead of the plane (Tony's 1, 2026-12-21, 08:03: "That way they pull you forward.").
- A wave rolls against a points pool that grows each wave, loosely and at random, in the style of Tony's list. A tier opens once the pool reaches twice its cost, and the eagle's tier opens at wave 21. Each wave rolls its own share of higher-tier picks, from 15% to 35%.
- Each bird keeps its own cycle and timing.
- Each wave feels like a little boss fight.
- Cooldowns fall toward half over the waves met, and toward half over a fight's length: to a quarter at most.
- At lower levels, a wave waits for repairs. [new: b57]
- The rhythm of an encounter (SKY RATS 7): opening pressure, a specialist threat, a complication, an escalation, a payoff (a heavy attacker or a mini-boss), then breathing room (loot, repair, a trade). Not every wave needs all six beats.
- Combinations (SKY RATS 4): start with one primary threat and one secondary complication. Difficulty comes from readable choices, not chaos.

### 12.3 When birds come, and cover [b94 unless tagged]

- A wave comes after a minute above the treetops. Below them, the minute restarts.
- A bird needs line of sight for a lock-on. Under the trees, birds circle where they last saw the plane. They shadow it and wait, lower and closer over time.
- A flashing countdown shows how long until the nearest bird is close enough to attack. Distance flown under cover adds time, so the birds chase the plane.
- Between attacks, birds circle close and nibble the wing tips.
- Event locations will lower the threat [Tony's spec].

### 12.4 Tells and fairness [b94]

- A red ring marks the part a bird targets, and the ring tightens toward the dive. A dashed lane shows a dive's line. A ring marks where a rock will fall.
- An arrow at the screen's edge points to a bird out of view. The arrow is amber while the bird stalks or circles, and red while it attacks. The crow's arrow is blue-gray.
- A dash fixes its lane when its tell begins. Once committed, a bird can bend its line only a little, so a turn after the lane locks makes it miss.
- The tells come early enough for a phone player, and the windows to dodge are generous.
- From the SKY RATS doc (1 and 6), in force: a recognizable silhouette and personality, a readable tell, a distinct problem, and a satisfying counter. Telegraph an attack near the part it threatens. Avoid tiny precision taps and long input sequences. Never rely on sound alone. Avoid unavoidable damage from off the screen. Limit the threats at once, so difficulty comes from decisions, not clutter. When an attack is countered, show it: the attack visibly fails, and the bird reacts.

### 12.5 Strikes on the live structure [new]

- **Birds attack the plane, never the crew** (Tony, 2026-12-21, 07:36): "So birds bite if wing paper and sticks, and they drop rocks, and they dive and attack tge plane e structure. Weapons can be lost. The cute crew animals always make the jump and never end up in bird talons unless it's scripted."
- A strike is a force on the joints the bird touches. Talons and beaks push, bites grip and pull, and rocks hit with their own momentum. What breaks is what the physics gives.
- So the SKY RATS doc's damage table and its damage states give way to the live structure. Its rule stays (SKY RATS 5): limit the number of critical parts at once, so a damaged part changes how the player plays, and the run does not feel doomed. Its repair sources: the spider's webbing, repair pickups, kits and crew abilities, and the repairs between runs with Auntie Scraps [Tony's spec].
- Each called outcome is a test on the matchstick plane: the eagle takes at least half the tail. The falcon's strike at the wing root gives the spider her rescue. The swarm leaves a little tail authority.

### 12.6 The grapple [new: after Tony plays the waves]

- A hook on a fleeing bird gives the plane a tug toward the valley's exit. The hook interrupts the bird and blocks its power attacks for a moment.
- A bird that dies on the line is reeled in like a live one: it drops its loot at the hull and falls away (Tony's 1, 2026-12-21, 07:30, in place of build 94's hang from the winch until the line is cut or breaks).
- The grapple can also reach a cut half, so the spider can winch it back (6.4).
- Sister the mantis shoots it (Tony, 2026-12-21: "The nun shoots rhe grapple. She's saving things."). Its launcher is more a ballista than a hand bow (13.5).
- The grapples sit on the wing middle, so a grabbed bird pulls at the center of gravity (Tony, 2026-12-21, 07:17: "You're meant to put tge grapples on the wing middle so birds you grab pull the COG.").

### 12.7 Scare and kill [b94]

- A scared bird flees with hard wing beats.
- Birds leave a fight down the river path, ahead of the plane (Tony, 2026-12-21, 07:27: "the birds always fly away down the river path.", and 08:03: "That way they pull you forward."). Only a bird that is reeled in or beaten flies away. A bird that a melee hit knocks off circles back to bite again (Tony's 1, 07:29).
- A killed bird falls limp, with its wings and legs loose: a boneless ragdoll flop.
- These serve the turrets later.

### 12.8 The SKY RATS doc's design rules, in force (SKY RATS 11)

1. Every enemy has a distinct tactical purpose.
2. Every dangerous attack is telegraphed.
3. The player has a meaningful response.
4. Component damage changes play. It does not simply subtract health.
5. Enemy combinations create choices, not visual chaos.
6. Mobile controls favor clear, forgiving actions.
7. Different builds answer different threats.
8. Crew loss is dramatic and understandable, not arbitrary.
9. Enemy personality is visible in behavior and animation.
10. Birds feel like a society with a military, not interchangeable targets.

[Claude's reading] Rule 8 applies only to a scripted loss, since the crew always make the jump (12.5). The doc's first six birds to prototype (SKY RATS 10) are the roster above, with the Snatcher held by Tony. Its prototype questions stand as the tests of the birds' build.

### 12.9 The first birds, as built [b237]

- **The look** (Tony, 2026-12-25, 17:53): birds "will change from like cartoon paper cutouts that they are drawn on, to the standard line art of our drawing." "Inside our drawing, the birds are made of strokes. They enter our drawing at first physical contact with the plane." The cutout has "a harder border", "a distinct paper color border beyond, and a contact shadow like paper close above over paper". On the drawings of both he said "Solid" (18:29).
- **One part at a time** (Tony, 17:56): "Piecemeal is best, so just the individual feather, etc." A shot that hits a feather turns that feather alone, before any contact with the plane. A bite starts at the beak and runs over the whole bird in a quarter of a second.
- **Back again** (Tony, 17:56): "It turns back into cutouts if you land or get really far away. It doesn't heal." A lost feather stays lost. Far away is 40 m [Claude's number].
- **Strong and weak** (Tony, 17:53): "whatever they have the most of makes them strong Inna way, and what they have the least of makes them weak in a way. Birds will need variation and inside a type as well." A merlin has 9 strokes and a crow 10, and each bird shares them out by its own dice: the wings (speed), the tail (its turn), the body (its weight) and the legs (its hold). A merlin has 15 mixes. A lost stroke is lost strength, so a merlin with too little wing flees. The cutout does not show the mix.
- **Slower inside** (Tony, 17:56: "They're a little slower in our drawing."): 15% with all of it strokes, by the drag of the strokes.
- **The merlin** (tier 1): 0.9 m wide. It comes up the valley from ahead, circles in the pilot's view, takes a place ahead of the nose, warns for 1.5 s and dashes. It holds on for 0.75 s and tugs, and then it yanks the part off and flies ahead with it for 3 s. Four passes, then it leaves down the river. A pass takes the outermost part: the paper of a wing's tip, the stick once that is bare, and the tail from the third pass on.
- **The way out**: a turn, a climb or a brake after the line is locked, or a hard stroke of the controls while it holds on, which tears the part out of its beak.
- **The line locks for the last half second of the warning** [Claude's change of 12.4, open for Tony]. Up to build 94 it locked when the warning began. In the lab a plane that the spider was building then drifted 1.7 m in that time, and every bite missed. While it still follows the plane the line is dashed and amber, and locked it is whole and red.
- **The crow**: 0.3 m wide. It flies beside the plane ahead of its nose, and lands beside the nose of a plane that rests. A tap on it opens the trade, and the game waits. The player pulls from its pile and plays from his own, and Buy lights up when the trade is fair. Then he looks it over, and a trade that costs him more than twice the price says so (Tony, 2026-12-19). It keeps the player at one band at the least.
- **The prices** [Claude's numbers]: a band is worth 35, a stick 7, a square 5, by an average pickup of each kind. The crow asks a quarter more than it gives.
- **When** [Claude's pick]: the first bird after a minute in the air at any height, then one 50 s after the last one left. Every third is a crow, from the second on. The rule of the treetops (12.3) waits for the woods.
- **The button "Send a bird"** in the options (Tony, 18:29: "Sure send a bird button."): for tests.
- **Claude's picks that wait for Tony**: the wing's tip first and the tail later, the bird flies off with the part and drops it when it is hit, the crow beside the plane, and birds after a minute at any height.

## 13. The crew phase: the hidden twist [new: Tony's calls of 2026-12-02 to 2026-12-25]

Tony makes this phase's calls. This section holds the calls he made, and 2.4 asks the ones still open. Do not get ahead of him. The crew's characters and lore live in the crew file (11.4), not here.

### 13.1 The twist [new]

- The triggers stay secret: a plane big enough, after a long enough distance. Both must hold.
- The crew appear, and they talk as if they had been on the mission all along.
- **The premise** [Tony, 2026-12-24, 22:42]: "It's a wierd premise the crew acts because they have the opportunity. It's a "What would you do with a million dollars?" Well these critters didn't get a million dollars but they're bucking the birds anyway." So the plane is nobody's (4.1), no one sent the crew, and the game never explains how they came aboard. Each critter does with the plane what they always would have done with such a chance. [Claude's reading: the mission is their own idea, and the crew file's wants are their answers to that question.]
- Turrets manned by the crew sit on valid spots on the plane, on the crew box's windows ("There will be weapon turrets put on the windows when we get there"). The plane is the tower, and the crew shoot birds in range.
- The plane flies toward a castle that never gets closer: a Star Fox or air-fortress feel. The game never reaches it (Tony, 2026-12-21: "I didn't intend to ever make it to the castle.").
- Turret upgrades. Fun weapons are a game of trades. One kind of weapon can fail and burn: fire is the last big moment.
- The final loop, in Tony's words: "lazily floating a big plane after a swooping eagle, barely rolling to dodge its strikes, shooting off feathers until only a naked chicken falls from the sky." The final boss is an eagle with a samurai sword, a different bird from the golden eagle of the waves (Tony, 2026-12-02). The slice of its sword destroys an engine and the ranks beside it (Tony at build 129). A player who loses to it gets a quest for the slam-fire gun and a second fight (13.6).
- In-character chatter from a language model is a maybe.
- The SKY RATS doc covers this phase's combat. Its first line, "a mobile tower-defense looter-shooter built around a moving aircraft", describes this phase, not the whole game. Its parts that wait for this phase: the builds that answer different threats (SKY RATS 6), the birds' personalities and taunts (SKY RATS 8), the bosses and elites (SKY RATS 9: placeholders, not canon), the Snatcher's threat to the crew (scripted only, 12.5), and the combat fantasy: "The player starts with a fragile paper plane and a handful of frightened, furious woodland creatures. Through clever building, scavenging, and increasingly absurd firepower, they turn a ridiculous little aircraft into a genuine threat to the birds who own the sky."

### 13.2 The weapons' rules [new: Tony, 2026-12-19]

Sources: Tony's calls of 2026-12-19 and 2026-12-21, and the weapons doc (the Doc "Mice vs birds: weapons and progression" in the main channel), merged here on 2026-12-24 and kept as a record in `docs/record/weapons_doc_2026-12-20.md`. Sections 13.2 to 13.11 are the one home of the weapon rules. The merge keeps both specs' ideas wherever they can work together (Tony, 2026-12-24: "Don't just throw out the old open conflicts where the previous might shine."). So a gun is weight, lost lift and a real kick at once (13.2, 13.11), the doc's ten slots hold the critters' guns on the pylons' positions (13.3, 13.4), and the doc's mounts stay as the places those slots sit (13.4). Where they truly clash, Tony's answers of 2026-12-24 settle them, and a clash still open is marked [Open]. **[Claude's draft]** marks the doc's names, rows and numbers that are Claude's, for Tony to cut or rename.

- **A deck-builder tower defense.** The deck is all deployables: guns, passives and tools that the spider builds onto the plane. "A nonsense deck race": the deck game is to thin the weak cards out of the deck.
- **"No natural bs."** Every gun, shot, effect and deployable is the rubbish of humanity. A roll that would make something natural, like a seed, a burr or a feather, is rerolled.
- **Only shots join the physics.** A shot is a small body in the same air and contact solve as a loose stick. Its range, drop and drift come from its launch speed, mass and drag. A gun is a model placed on its slot. Some can be drawn from sticks, and most need a model of their own. To the physics a gun is weight on its slot, and on the wing it also costs the lift of the paper it covers (the doc), and its kick is real too (Tony, 2026-12-24: "Kick is real"). A gun has no joints. Its kick is real: every gun pushes back on its mount with its shot's momentum, and the glue decides what tears (Tony's A, 2026-12-21, 07:17), in place of the doc's no recoil.
- **No friendly fire.** Shots never hit the plane itself (Tony, 2026-12-21, 07:17: "I was gonna ignore the ability to shoot our own plane and avoid that problem."). A gun that fires past a prop has a sync or a plate by its design: "Depends on the gun whether it has a prop synch or a guard plate." Fire is another matter (13.11).
- **Parts set the shot.** A card rolls real parts, not stat ranges: launch speed from the bands and the draw, mass and sharpness from the shot, spread from the guide, rate from the feed. Upgrades change parts, not multipliers.
- **Damage from the hit.** A hit is a force on the bird's joints and feathers, as a bird strike is a force on the plane's joints. A blunt shot pushes. A sharp shot cuts. No damage table.
- **Five classes** (Tony, 2026-12-24, 21:54, with medium added at 22:32): "Not all weapons are huge enough to require strapping in. Maybe we have [four] classes. Hand/light/heavy/structural. Structural weapons generally have recoil that at least effects the plane. Some can be player triggered with an aim box. The possibilities are endless."
  - **Hand**: held in the paws, with no mount. These are 13.6's paw guns.
  - **Light**: a small gun on a small turret at a crew pod (13.3). It takes no mount.
  - **Medium** (Tony, 2026-12-24, 22:32: "Make and populate medium guns/ categories."): half a mount, so two fit on one mount where a heavy would go (13.4). These are the "two light" of the general rule: one on the mount, and one on the wing between it and the next mount (Tony's A, 2026-12-25, 10:31).
  - **Heavy**: strapped onto a mount, one to a mount (13.4).
  - **The sizes in real life** (Tony, 2026-12-24, 23:05): "Medium is like shoulder shit up to man portable lmg thing. Heavy is stuff that has wheels or bolts to the ground."
  - **Structural**: the largest size (Tony, 2026-12-25, 11:18): "It's size. All structural weapons are unique premise. They are huge to the critters. Throwing arms with saucepans on and you know...  shit that would be legendary Inna rodent vs birds craft plane war.  Usually larger versions of others to help with conceptual." It takes an engine slot, and the player aims and fires it. Tony calls each one himself, later: "Badically they come later when I say "Make a huge special one of these that takes an engine slot and is fired by the player with a aim and add projectile flight time to both"  or similar." So build none before he calls it.
  - **One gun through every size, first** (Tony, 2026-12-25, 11:18): "For now we are going small to medium to large to structural in one gun. A large slingshot band across the whole wing shoots stuff in a forward arc. Start small. Start shooting." So the slingshot is the first gun in the game, and its small size comes first. His small is this section's light, and his large is its heavy.
  - **The kick by class**: every gun kicks ("Kick is real", 2026-12-24), a mounted gun pushes back on its mount (his A, 2026-12-21, 07:17), and a structural gun's kick moves the plane ("generally have recoil that at least effects the plane"). A hand gun has no mount, so its kick stays in the critter's paws.
- **Legendaries alone may bend the physics**, for the joke.
- **The tone** (Tony): a little whimsy, with a dark and real edge for contrast. Every gun is a found object put to a new use, and it looks a little silly. The hits are real: feathers torn out, a bird that drops limp. Real bullets, a mousetrap spring and fishhooks can hurt the plane as easily as a bird.

### 13.3 The crew and their slots [new: Tony, 2026-12-21]

- **Who fights.** "Chris is too busy to fight. Same for spider." The hamster winds the bands, and the spider builds, mends and mounts every gun. The four fighters hold one heavy weapon each. The two non-combat critters hold two specials each. 11.4 names them. The hamster's one exception is the extra medium of 13.4 (below).
- **Equip, place, build.** "The weapons get equipped to a character, then placed in the plane overview. Then the spider puts it up." When a joint breaks while she builds a gun, she finishes the gun first and then mends (Tony's 2, 2026-12-21, 07:33): "If you deploy a gun in battle that's mit typical, that's a big player choice that ties stuff up a moment." Birds ignore the spider while she builds on a wing (Tony's 2, 07:33).
- **Ten slots** (Tony, 2026-12-24, the doc's count: "2."). The plane has 4 small slots, 4 large slots and 2 special spots. The special spots sit behind the wing and take things that do not stick up, like the Stirling engine and other weird stuff: "I kinda want a special spots for the Stirling engine and wierd stuff. It's behind the wing and don't generally stick up kind." The 4 small slots are the crew pods, and the 4 large slots are the fighters' 4 heavies: "characters are effectively equipping two turret positions to the plane and then changing seats" (Tony, 2026-12-19), and "There are 4 heavy weapons to place, one per fighter critter" (2026-12-21). The heavies stand on the mounts of 13.4. Today's 5-prop plane has 5 mounts, so the 4 heavies fit beside the grapple.
- **Two slots a critter.** The sizes are "Normal and large", and "Two size categories, equip one of each or any special, per character." So each critter has one normal slot and one large slot, and a special can take the place of a gun in either.
- **Only heavies are placed** (now heavies and a critter's medium, below). "You only place heavy weapons, small weapons don't have that choice." A normal gun fires from a small turret in the crew cabin, a crew pod at the crew box's windows (9.1). There are 4 crew pods, the 4 small slots that Tony picked on 2026-12-24. A pod takes light guns only (Tony's B, 2026-12-25, 10:31), so a medium like the crossbow fires from the wing. Each pod fires to its own side ("The crew pod only shoots to one side", 2026-12-25), so two stand on the left and two on the right.
- **The toggle.** "When ready the player chooses position, tapping the critters to toggle between crew cabin shooting from the small turrets, or their heavy weapons on the wing." The doc's portrait cluster in one corner of the screen takes these taps. The trip takes time: the critter runs along the wing to its heavy, as the hamster runs his decks, and is exposed on the way (Tony's A, 2026-12-21, 07:17). Tony, 2026-12-21, 07:39: "Exposed, at time of writing, meant more visible, they're kinda tucked into the crew cab. Your reading is fine." So a critter at a heavy is more visible than one tucked into the crew cab, its mount can break or be lost under it, and the critter always jumps back to safety. No bird attacks the crew (12.5). A heavy gun with power ammo in stock fires that first, then plain shots (Tony, 2026-12-19).
- **Mediums on a mount** (Tony, 2026-12-24, 22:32: "Fine.", to Claude's pick). A critter's own light gun fires from a crew pod, so "only heavies are placed" (2026-12-21) holds for the crew. A mount's two medium spots are for Lenny's clones and for the light cards still to come (below), and since 22:54 also for a critter's own medium and the hamster's (next line).
- **A critter's medium** (Tony, 2026-12-24, 22:54): "When a medium is equipped on the large wing back slot, an additional medium may be placed on the wing between the next. The hamster mans one when idle and under attack." So a critter can equip a medium in its large slot and place it on a mount. The second medium has a spot of its own on the wing, between that mount and the next (Tony's A, 2026-12-25, 10:31). The hamster mans that extra medium when his bands are wound and the plane is under attack, and Lenny's clones can man it too. Some mediums fire on their own, so they need no crew (Tony, 2026-12-24, 22:54: "Some stuff auto fires so they don't have to crew it."). They aim as every plain shot does, at the nearest bird in their arc (Tony's aim call of 2026-12-19, below).
- **Lenny's clones** (Tony, 2026-12-24, 21:54): "There is meant to be an ability where Lenny splits into clones and you can do wierd strats with light cards we haven't invented yet too."
- **The pod's side** (Tony, 2026-12-25, 05:19): "The crew pod only shoots to one side so the wing slots usually have better field of fire." So a critter goes out to sit on the wing for a better field of fire (05:16).
- **Non-combat critters with guns.** "If you give em normal guns they use em from open crew pod positions when others are deployed to heavy weapons."
- **Skills.** "The critters have type affinities and skill modifiers like reload speed and accuracy that stack with the weapon modifiers." Perks that the crew unlock through the story make some of them hold one target until it is disabled or out of range (Tony, 2026-12-19). The skills are physical (Tony, 2026-12-25, 11:20: A), to fit "parts set the shot". Reload is how fast that critter winds the gun's bands, accuracy is the scatter of its aim, and an affinity improves both for one type.
- **Aim** (Tony, 2026-12-19). Plain shots aim themselves at the nearest bird in the gun's arc. A tap on a bird makes every gun that can reach it focus it. Some power ammo is aimed by hand: the player drags it onto the target. "Weapons have limited targeting and firing arcs" (2026-12-21). A gun's arc comes from its turret's design (13.4), and its shots pass the plane's own parts (13.2).
- **Sister's base kit** (2026-12-21): "The mantis base is frying pan and improvised fishing bow. The frying pan is a melee weapon, she flies around and hits birds biting the plane." And "The nun shoots rhe grapple. She's saving things. She randomly collects nearby loot." Then, at 07:17: "The only free thing is the basic grappling gun hook is just crafted by the mantis. Else is found with random on." The grapple's launcher "is more a balista than a hand bow. It goes where it's placed of the weapon slots. It's best places on the center wing." So Remy's slots start empty, and every other item is a random find. Her frying pan is a find too (07:24: "Its loot."), so she starts with only the crafted grapple hook, and the pan in her base is a melee find (13.5).
- **Sister's fatigue** (Tony, 2026-12-24, 18:16): "this nun is unstable energy under a fight. We will track fatigue and more tired is more fatal one  on one." So the game keeps a count of how tired she is. [Claude's reading, told in the characters channel: a fight tires her, and the more tired she is, the deadlier she is to the bird. One on one is her melee against a bird that bites the plane (13.5).] Her fatigue is the one thing that lifts a melee hit well over "just a little more damage" [Claude's reading]. The numbers are open (2.4).
- **Sister's Box** (Tony, 2026-12-24, 18:16): "C. Treasurer. At a threshold she provides a legendary weapon card random." His C, in Claude's words of 18:01: she keeps her own Box, and one piece of all loot goes in. When the Box is full enough, she opens it and gives one random legendary card (13.9). The threshold is open (2.4).

### 13.4 The heavy slots and the pylons [new: Tony, 2026-12-21]

- **Six slots, four heavies** (now five mounts, since the tail slot is dropped, below). "There are 4 heavy weapons to place, one per fighter critter. There are up to 6 heavy slots. 2 on the main fuselage and 4 wing engine pylons." "The mounts are meant to go on the engines". "The slots just take what gets put in em."
- **The plane that the counts fit** is today's 5-prop plane (9.1): "We may need to cool our jets on the extra engines" (Tony, 2026-12-21). Its main fuselage is the crew hull, and its 4 booms are the "4 wing engine pylons". The crew hull's slots (Tony, 2026-12-21, 07:17): "The engine slot for tge nose should have been apparent as a standard engine slot. There is one on the wing and one on the tail. You're meant to put tge grapples on the wing middle so birds you grab pull the COG." So the crew hull's nose keeps its engine and takes no gun. The slot on the wing stays, and Tony dropped the one on the tail on 2026-12-24 (below).
- **What a placed heavy does to its pylon.** "Not all large weapons promote the structure." Tony's effects, as Claude listed them for him:
  - **Hang**: the gun hangs on the pylon, and the pylon stays as it is.
  - **Push**: "Some do unique structures like fancy turret ball stuff, moving the Engine out one place instead of a full promote."
  - **Displace**: the card "displaces engines onto the wing placing the weapon at the tail pylon nose." The engine keeps its band: "We will put a gear over to the prop. It can be like side mount from its normal spot with a brace to the wing". So the bands stay in the boom's keel, and the prop keeps its full torque.
  - **Promote** [on hold]: "Some heavy weapons, when placed. Promote the engine and tail to a fuselage (smaller than the crew Fuselage, larger than engine and tail) and the plane should then grow two further engines and wings." With 4 heavy cards the most is 5 fuselages with engines between them, spread, or the fuselages stacked together in the middle, "Or any blend as desired by the player or forced by the weapon cards. Weapon power ups may modify this effect." On hold: "We may need to cool our jets on the extra engines and focus on cool hull integrations of wierd found weapons then. It's less physics pieces that way."
- **Every fuselage keeps an engine.** "The fuselages are all meant to have engines. Thrust is already low for pulling our big craft around. Plus we can mix the throttles into the rudder to assure control authority in a pinch." This fits his A on the yaw's order (9.4).
- **The doc's mounts, kept as places** (Tony, 2026-12-19, with Claude's draft of the list). The window posts are the crew pods of the small slots. The side spines are the long side frames of the crew hull ("Large weapons mount over the side spines"). The wing slots are the wing engine pylons. The through-wing mount is the spider's hole for a ball turret (below). The deck turret on top of the crew hull is dropped (the general rule, below).
- **The pipe cannon goes off the hull** (Tony, 2026-12-24: "The pipe cannon knocks the hull", then "Off the hull"). Its kick would knock the crew hull, so it goes on a wing engine pylon.
- **The general rule** (Tony, 2026-12-24, 21:54, his answer on the deck turret): "Two light or one heavy per engine pylon or fuselage at the wing, and special heavy grapple at the middle as now, taking one heavy hull slot." So the mounts are the 4 wing engine pylons and the fuselage where it meets the wing. Each takes two mediums or one heavy (13.2). The grapple takes the crew hull's heavy slot at the middle. No gun sits on top of the cabin (Tony, 2026-12-25, 10:31: "none, the chars shoot light guns out the cabin windows."), so the deck turret of 2026-12-19 is gone. The crew hull's mount at the wing stands over its side spines ("Large weapons mount over the side spines", 2026-12-19).
- **No tail slot** (Tony, 2026-12-24, 22:43: "Drop it"). The crew hull's tail takes no gun, in place of the second fuselage slot of 2026-12-21. So the crew hull's one mount is at the wing, and the grapple takes it once the plane has one. While no grapple stands there, the mount takes a heavy or two mediums, as the general rule says for a "fuselage at the wing".
- **The through-wing step** (Tony, 2026-12-19): for a gun that reaches above and below the wing, like a ball turret, the spider cuts a hole and reframes the sticks around it.
- **A card too heavy** for any slot on the plane waits in the inventory until the spider frames a place for it [doc].
- **The effect follows from the gun's design** (Tony, 2026-12-21, 07:17): "I was thinking that stuff would fall out of the actual weapon designs. Like a turret that can sweep the whole forward 90 and whole top 90.  So the turret combine progression is top only, top/bottom, top and forward, and finally a ball on the ring so the ball can go top or bottom of the wing, full coverage of fire.  There will be different turret types but mostly its a rate of fire thing from here.  So if it needs the nose open it moves the prop over. Another might be a ring turret in tge pylon." So a card's effect on its pylon is neither fixed by its type nor rolled. It follows from the turret that the gun needs and the arc that the turret covers. A merge of the same gun (13.10) climbs that ladder of coverage, and past the ball on its ring it is mostly a rate of fire thing. A gun that grows (13.6) gets bigger on the same merges: "some weapons evolve larger till you have to equip them on a wing slot instead" (Tony, 2026-12-19).

### 13.5 Specials, melee and fuel [new: Tony, 2026-12-19 and 2026-12-21]

- **Four specials.** "Up to 4 special items can be placed, the nun and the other non combat character each equip 2." The 2 special spots of 13.3 do not hold them all: "The most of the specials can go on normal heavy gun slots too." (Tony, 2026-12-24). So a third and a fourth special, or one that does not fit behind the wing, takes a large slot.
- **What a special is.** Anything that deals no damage with its base ammo: passives, tools and the grappling gun (Tony, 2026-12-19). More to come (Tony, 2026-12-24, 21:54): "I'm thinking wierd shit like shield bubbles and bigger magnet radius stuff for specials." The magnet is the pickup magnet of 5.6, so loot chases the plane from farther off. The shield bubble is the soap bubble maker below. And "Melee weapons are special weapons.", so the Glow Stick Saber (13.9) is a special too.
- **The soap bubble maker** (Tony, 2026-12-25, 11:44): "it makes soap bubble circles that covers the wing, but soggy paper sucks so it takes full power for a minute after you run it if you mount one to each side they cover the wing. They barely make us too heavy for takeoff for 30 seconds after toggled on. They grey splatter the wings and make the paper break easier too.  Instead of hitting though, birds slip past the plane barely disturbing it, if they hit a covered region. 3 on at a time is too heavy for level flight, just barely."
  - One covers one side of the wing, and one on each side covers the whole wing. The player toggles it.
  - A bird that hits a covered part slips past, and the plane barely moves.
  - The cost is wet paper: more weight, gray splatter on the wings, and paper that breaks easier. The plane needs full power for a minute after a run, and it is just too heavy to take off for the first 30 seconds. With three on at once it is just too heavy for level flight.
  - [Claude's reading: the paper itself never tears (6.2), so wet paper breaks easier because its glue lets go sooner. The weight is water, which dries off.]
- **Melee** (Tony, 2026-12-21, 07:24): "There are a bunch of melee weapons and they're all pretty much the same and can combine together but it's just a little more damage and chance to interrupt." Sister's frying pan is one of them, and it is loot. A melee hit's interrupt knocks the bird off: the bird lets go of the plane and has to fly back in to bite again (Tony's 1, 2026-12-21, 07:25). The knocked-off bird circles back to bite again, and only a bird that is reeled in or beaten flies away down the river path (Tony's 1, 2026-12-21, 07:29, and 12.7).
- **Sticks as fuel.** "Does the Stirling engine cost sticks? It should." Then "A. The lamp burns sticks too." So the Stirling engine costs its frame's sticks to build, and it and the lamp both burn sticks from the stock as fuel.
- **Passives** [Claude's draft]. A passive needs no aim. Each works on one kind of bird, the way real bird deterrents do. A placed passive works on its own (Tony, 2026-12-21, 07:17: "On It's own. Some get toggles for the player to manage like the Stirling engine.").

| Passive | What it is | Works on | What it does |
|---|---|---|---|
| Paper owl | an owl cut from paper, on the tail | starlings, ravens | Starlings stay away. Ravens mob it, as real crows mob owls, so they attack the decoy. |
| Hawk kite | a hawk shape on a thread, flown behind | starlings | The swarm scatters out of its line, so its bites come one at a time. |
| Scare tape | a strip of shiny foil | falcon, merlin | A diving bird is dazzled, and its locked dive line wobbles. |
| Pin spikes | sewing pins, points outward, on the tail | eagle | A tail grab lands on the pins, and the eagle lets go early. |
| Glue board | sticky trap on a wing tip | circling nibblers | A bird that bites the tip sticks there as dead weight until the spider cuts it loose. |
| Gear hook | a fishhook on the landing gear | the gear thief | The thief hooks itself when it grabs the gear, and the plane drags it. |

- **Tools** [Tony named the lamp, the Stirling engine and the grappling gun on 2026-12-19, the rest is Claude's draft]:
  - **Lamp** (Tony, 2026-12-21, 07:21): "The lamp is like a camping lantern meant to light a darkness. It's big. If it gets broken ots gonna be a bad time. That one hangs below the wings." It lights the dusk, so dive lines and tells stay visible after sunset, and it burns stock sticks. That was his answer to "is the lamp safe too, or can it light the frame?": it is safe while whole, and a break spills its fire, which can light the plane's own frame (13.11).
  - **Stirling engine**: a tiny heat engine that turns heat into a slow wind of the bands. It runs best on the lamp's flame, so the two cards pay off together, and it burns stock sticks.
  - **Grappling gun**: the one free item, since Sister crafts its basic hook (13.3). Its launcher is a ballista. Grapples sit at the plane's center, between the middle props on the 2-prop and 4-prop planes (Tony, 2026-12-24: "Grapples should be plane center, between on 2 and 4 props."), so a grabbed bird pulls at the center of gravity. The grapple is not meant for a very small plane (Tony, 2026-12-24, 21:54). The 2-prop plane is the first with a place for it ("between on 2 and 4 props"), so it comes with that plane.
  - **The grapple moves the plane** (Tony, 2026-12-24, 21:54): "The grapple can be manually aimed and fired to maneuver the plane. Like lift it up a tree straight up like the crane would do or swing so be careful how you reel." So a hook in a branch can lift the plane straight up, like the crane, or swing it like a pendulum.
  - **The reel** (Tony, 2026-12-24, 21:54): "There will be like a fishing reel mechanic pops up on successful grapples to pull faster/harder, player spins it." The player spins the reel to pull faster and harder. The line's pull is a real force on the plane, so a hard reel can tear a joint or yank the plane into the branch.
  - A hold ends when Sister reels the bird in: the bird pulls on the plane until it reaches the hull, then drops its loot and falls away (Tony's A, 2026-12-21, 07:27). The grapple can also catch the falling loot of a bird that dies near the plane (13.10), and a falling gun (13.11). The rest works as 12.6 says.
  - **Napkin parachute**: a piece that drops from the plane drifts down slowly, so its cards are more likely to return.
  - **Windsock**: shows the gusts ahead, so the player can trim before they hit.

### 13.6 The guns [new: Tony, 2026-12-19, rows Claude's draft]

Tony asked for nine types, each named for what it is (his example: "Thimble shot catapult", a shotgun type). The type fixes how a gun works, and the rolled parts fix how well. **[Claude's draft]** for every other name, the classes and the rows. The last column names each gun's grande size, and the table below gives the slot that each size takes. Tony on sizes (2026-12-19): from a slingshot up to a shotgun-shell cannon, a most compact and a grande size per weapon, and some weapons grow while others never grow.

| Type | Class | Plain shot | Against birds | Drawback | Grande size |
|---|---|---|---|---|---|
| Seed-packet slingshot | pistol | BBs, beads, buttons | a blunt push that scares and knocks a dive off its line | a slow, dropping shot that small fast birds slip | a band across the whole wing (Tony) |
| Straw blowgun | sniper | sewing-pin darts | cuts feather shafts, hits fast birds one by one | slow reload, one bird a dart | none |
| Thimble shot catapult | shotgun | a thimble of BBs and tacks | many hits in a short cone, good against a swarm | little reach | the pipe cannon |
| Clothespin crossbow | heavy bow | matchstick bolts with paper fletching | strips flight feathers, drops small birds | reloads from engine charge | the mousetrap ballista |
| Ratchet-wheel gatling | machine gun | bent paper-clip bits | a steady stream that keeps birds scared off | its crew winds it nonstop | a ball turret of four wheels |
| Match rocket launcher | rocket | a match-head rocket | the hardest hit, with fire, and it clears limbs and trees | a misfire can light the plane's own frame | a rack of rockets |
| Pen-spring mortar | grenade | a gel capsule packed with BBs | lobs over the wing and bursts among birds above or below | a high arc, poor against a fast diver | none |
| Hot glue gun | slow | a glob of hot glue | mats feathers, so the bird flies slow and heavy | almost no hit of its own | the full-size glue gun |
| Magnifying glass | beam | focused sunlight | scorches feathers while the spot holds on a bird | weak under the trees, and it fades toward sunset | none |

- **The classes as each gun grows** (Tony, 2026-12-24, 22:32: "Make and populate medium guns/ categories.") [Claude's draft]. A gun that grows (below) climbs the classes, so a merge (13.10) can move a card to a bigger slot. A structural entry waits for Tony's own call (13.2).

| Gun | Compact | Grande |
|---|---|---|
| Paw guns | hand | does not grow |
| Seed-packet slingshot | light | structural, through medium and heavy (Tony, 2026-12-25, 11:18) |
| Straw blowgun | light | does not grow |
| Thimble shot catapult | light | structural (the pipe cannon) |
| Clothespin crossbow | medium | heavy (the mousetrap ballista) |
| Ratchet-wheel gatling | medium | structural (the ball turret through the wing) |
| Match rocket launcher | medium: it fires from the shoulder (Tony, 2026-12-25, 11:20) | heavy (the rack) |
| Pen-spring mortar | heavy: it stands on a base (Tony, 2026-12-25, 11:20) | does not grow |
| Hot glue gun | light | heavy (the full-size glue gun) |
| Magnifying glass | medium | does not grow |
| Grappling gun | heavy (a special in the hull's middle slot) | does not grow |

- **Medium-only cards** (Tony, 2026-12-24, 22:32: "Make and populate medium guns/ categories.") [the first four are Claude's draft, names and all]. Cards made for a mount's medium spots, for a critter, the hamster or Lenny's clones to fire (13.3). Each is rubbish, and its shot is a real body.
  - **The thread bolas**: two buttons on a length of thread. It wraps a bird's wings, so the bird drops or flies on hobbled.
  - **The spoon flinger**: a plastic spoon on a band, a bottle cap or a button flung in a high arc over the wing.
  - **The binder-clip launcher**: a binder clip's spring flicks eraser crumbs in a fast, short burst.
  - **The powder puffer**: a squeezed bottle of foot powder, a cloud of dust that a swarm flies into. (It was ground pepper, which "no natural bs" rerolls.)
  - **Old bottle rockets** (Tony, 2026-12-24, 22:54): "Some medium weapons are very long cooldown or otherwise risky weapons, like old bottle rockets that can stick in the tube and blow the wing open top to swing down." A rocket that sticks bursts in its tube, so the wing's top skin blows open and swings down, and the wing loses that lift.
  - **Medium specials** (Tony, 2026-12-24, 22:54): "Other medium specials are solar battery electric fans or other strange devices. Flex is fun." A solar battery fan is one: a small fan run off a garden light's cell, which adds a little thrust in the sun. So a medium spot can take a gun or a special.
- **The pipe cannon** (Tony, 2026-12-19): the final cannon loads 22 bullets in a pipe and strike-fires them, so the casings blow out the back.
- **Sizes and the look** [Claude's draft, from the doc]. Tony's tone (13.2): every gun is a found object, a little silly, with a dark and real edge. Each type at its most compact, and at its grande size where it grows (the grande is its heavy card):
  - Seed-packet slingshot: a matchstick fork and one band, up to a full slingshot with a fat pack of bands, and at last a band across the whole wing that shoots in a forward arc (Tony, 2026-12-25). A schoolyard toy whose pouch is the seed packet.
  - Straw blowgun: one size, better parts only. The pins come out of a hem, and they go through a feather as if it were not there.
  - Thimble shot catapult: a thimble on a band arm, up to the pipe cannon on a pylon (13.4). A sewing-basket toy that grows up wrong, and its brass blows back past the crew.
  - Clothespin crossbow: a clothespin crossbow, up to a ballista sprung by a mousetrap. At its grande size the crew build their gun from the trap that was set for them.
  - Ratchet-wheel gatling: a wheel that clicks like a card in bicycle spokes, up to a ball turret of four wheels that hangs below the wing like a bomber's belly gun.
  - Match rocket launcher: one match rocket in a paper straw, up to a rack of rockets. Birthday-candle cheer, and every shot is a lit match on a plane made of matches.
  - Pen-spring mortar: one size, better parts only. The spring came out of a pen someone chewed.
  - Hot glue gun: a mini glue stick in a paper sleeve, up to a full-size glue gun. The glue that holds the plane together, aimed at a bird's face.
  - Magnifying glass: one size, better glass only. What a lens does to an ant, it does to a bird.
- **How the birds answer** [Claude's draft, from the doc]:
  - Slingshot: a merlin slips its slow shot, and a raven shrugs off a push. The steady first gun, not a killer.
  - Blowgun: a falcon's dive is fast and straight, which suits one long, sharp shot. A swarm overwhelms it.
  - Thimble catapult: starlings come up beside the plane in a line, so a cone of BBs catches several. Past a short range the BBs spread out and do little.
  - Crossbow: strong enough to strip an eagle's flight feathers, but a long fight drains the engines.
  - Gatling: it holds birds off while their cooldowns shrink late in a fight, but it rarely kills.
  - Rocket launcher: it ignores feathers and hits the body, and a misfire puts fire on the plane's own matchsticks.
  - Mortar: it reaches birds that circle above or nibble from below, out of a straight gun's arc.
  - Glue gun: it turns a fast bird into an easy target, so it pays off only with a partner.
  - Magnifying glass: strong in open sky at midday, so it rewards a climb out of the trees, where the birds wait.
- **Paw guns** (Tony, 2026-12-19: a few paw-held guns, bad-tier and dumb junk, names Claude's draft). Held in the paws at a crew pod, with no mount, so they cost almost nothing to deploy. Normal cards, always Scrap grade. They earn their place through zombie buffs (13.10).
  - The spitball straw: a chewed paper wad sticks to a bird and does nothing else.
  - The finger band: a band snapped off a paw, a sting at short range.
  - The soap dropper: an eyedropper of dish soap strips a feather's oils, so a soaked bird flies a little heavier.
  - The thumbtack stars: tacks thrown by paw, a sting, and now and then a tack sticks in a feather.
  - The bottle-cap toss: a knock on the head that can break a bird's lock.
  - The cap-gun roll: a strip of toy caps slapped with a stick, a bang that scares small birds, and a spark risk.
  - The party popper: one pull, confetti and a bang that scares a swarm once, then the card burns up.
  - The clicky pen: it does nothing at all, and its zombie buff is the biggest.
- **No real firearms, only ammo** (Tony, 2026-12-25, 11:27): "No actual firearms appear in the game, just ammo. We make a slam fire gun and shoot the golden eagle before he cuts us as like a quick time event and the plane comes in half anyway." So no shotgun and no flare shotgun is a card or loot, in place of his calls of 2026-12-19 and 2026-12-21. Real rounds stay as ammo: the pipe cannon strikes 22 of them, and power ammo uses some (13.7).
- **The slam-fire gun** (Tony, 2026-12-25, 11:27, the quote above): the crew make it from junk for one story moment, a quick time event. The player shoots the eagle before its sword cuts the plane, and the plane still comes in half. This is the samurai eagle, the final boss (13.1). Tony, 2026-12-25, 11:44: "Yeah if you lose against samurai eagle then you get a quest to get a gun part, put it on, and go back. Then you tap when he's in the circle and blast him." So the gun comes only after a lost fight: the player gets a quest for the gun part, fits it, goes back, and taps when the eagle is in the circle.

### 13.7 Power and ammo [new: Tony, 2026-12-19]

- **Own bands.** Most guns carry their own bands, and their crew winds them between shots. A bigger pack hits harder and takes longer to wind.
- **One type reloads from engine charge** as its drawback. The doc makes it the crossbow: each reload costs thrust, and the hamster and the manager see the draw as an idle prop.
- **No bands.** The match rocket launcher carries its charge in each rocket, and the magnifying glass uses sunlight.
- **Plain shots are never used up.** Each type carries a small stock of power ammo unique to it, refilled by loot drops, a slow refill or crow trades. The power ammo is where the dark edge shows most: real steel, real hooks, real powder.

| Type | Power ammo [Claude's draft] | Refill | Aim |
|---|---|---|---|
| Slingshot | a steel ball bearing: knocks a bird out of the air | loot | auto |
| Blowgun | a fishhook dart: rips away the feather it lodges in | loot | by hand |
| Thimble catapult | real birdshot, and at the pipe cannon a fresh load of 22 rounds | crow | by hand |
| Crossbow | a nail bolt: through the flight feathers into the body | loot | auto |
| Gatling | a strip of staples: a fast run of steel hits | loot | auto |
| Rocket launcher | a firecracker rocket: a big blast and a big fire risk | crow | by hand |
| Mortar | a ball of Velcro scraps: hooks that cling to every bird near the burst | loot | by hand |
| Glue gun | a drop of superglue: a hit wing stops its work | slow refill | auto |
| Magnifying glass | a polished lens: a spot hot enough to light feathers | slow refill | by hand |

### 13.8 Rolls: parts, grades and bullet effects [new: Tony, 2026-12-19, names Claude's draft]

- A gun card rolls a type, then one part for each part slot from that type's pool, then a grade.
- **The part slots**: the frame (a fork, tube or bow of one to several matchsticks: the draw length and the gun's weight), the power (the band pack: launch energy and wind time), the feed (single, clip of three, hopper or wheel: rate and reload), the shot (twist tie, bead, BB, pin, matchstick bolt or match head: mass and sharpness), and the guide (none, paper or cellophane fletching, or a spiral paper tube: spread and drag over range). The rocket launcher and the magnifying glass have no power slot.
- **The grades** (Tony: four grades under the legendary). A grade picks from deeper part pools and adds effect slots, and it never multiplies a number. Scrap (rank 0, the smallest parts, no effect), Fine (1, one effect), Prized (2, two effects), Heirloom (3, two effects plus a signature effect of its own, drafted later: "when we get there we will draft em."), Legendary (4, one of a kind, its own effect, always a burn card).
- **Bullet effects** [Claude's draft]: a small piece of junk on the shot, with a few material traits (sticky, slick, burns, scares, cuts, adds mass, adds drag). Effects combine by their traits, with no combo table. The glue dab (mats feathers), the Velcro patch (drag), the thread tail (tangles wing beats, can tie two birds together), the barb (works a feather loose), the gel capsule (splits into a spread of BBs), the bounce (rebounds to the next bird), the ink (breaks a bird's lock), the pepper spray (a cloud that scares), the whistle (shrieks along its path), the chalk (marks a bird for every gun), the sinker (more mass, less reach), the spiral fin (less drift in gusts), the splinter (shards that cut), the wax coat (less drag, and it stops glue), the reel hook (winds a cut feather or a chest back to the gun), and the spark (lights feathers, and can light its own mount).
- An effect rolls only onto a shot that can carry it. The pool widens by tier: push and scare effects first, cutting, clinging and loot effects at tiers 2 and 3, the spark at tier 4. Stacks follow the traits: glue and Velcro ground a bird faster, wax cancels glue on the same shot, and a spark lights glue and wax.

### 13.9 Legendaries [new: Tony, 2026-12-19, the items Claude's draft]

- Tony: weird legendaries that are nods to other games and culture (spells, a cyberhacking golden gun, other iconic items). Every legendary is a burn card. They come from rank trades, merges, the story and Sister's Box (13.3, Tony, 2026-12-24), and rarely from a boss-rush chest.
- Some are impractically heavy (Tony): the player climbs high and deploys one mid battle, even the biggest plane at full throttle sinks a little under it, a large disturbance to the flight pulls it off, and its card has a caution border.
- [Claude's draft] Each legendary is built from junk under a name of its own, with the nod in brackets:
  - The Gold Foil Overclock: a pen-spring pistol in gold candy foil with a calculator taped on. A hit hacks a bird, which attacks the nearest bird for a few seconds. [the golden gun of spy stories, crossed with cyberhacking games]
  - Steel Wool Lightning: a 9-volt battery and a pad of steel wool, cast from a recipe card. An arc that jumps from bird to bird, and burning steel wool that can light the plane. [lightning spells]
  - The Trick Candle Fireball: trick birthday candles fired from a spoon. A fireball that relights after it hits. [fireball spells]
  - The Glow Stick Saber: a cracked glow stick on a pencil, with a kazoo for the hum. Swung at a bird that grabs the plane, and it cuts feathers: a melee special. [laser swords]
  - The Fridge Magnet Grabber: a fridge magnet on a bent spoon. It recovers spent BBs and staples, grabs chests and loose metal parts, and yanks any bird with steel in it. [gravity guns]
  - The Six-Marble Mitten: a kid's mitten with six glass marbles glued on. One snap, and half the wave flees. [the snapping gauntlet]
  - The Big Fizzy Gun: a two-liter soda bottle and a roll of mints. One huge foaming blast, and a heavy legendary with a caution border. [the big gun of old shooters]
  - The Holy Snow Globe: a snow globe with a pull tab. Count to three, then throw: glass, glitter and water. [the holy hand grenade]

### 13.10 The deck, the crow, chests and the boss rush [new: Tony, 2026-12-19]

- **The cards menu.** A cards symbol opens it. The player draws from the deck and discards from the hand at will, and the discard pile reshuffles into the deck after a while. A combine panel merges cards. The deck stays, and the player equips critters from the hand (Tony's A, 2026-12-21, 07:17). The menu shows the plane's ten slots: "a cards menu with the base frame slots laid out, four small four large, two special" (Tony, 2026-12-19, and his pick of the ten slots on 2026-12-24).
- **The deploy cost** is the sticks, paper and bands in the gun's mount, and it returns when the card returns to the hand. Except: a card lost in combat loses its material, a card that drops from the plane has a fixed extra chance to return to the inventory (Tony, 2026-12-21, 07:44: "I think that's the spider catching it."), and if that fails it is gone for good ("1. Gone."), a spare-life perk saves a card, and more layers can come later. Some cards go only from the plane to the discard pile. A burn card burns up when it leaves the plane, but a burn card discarded from the hand is safe.
- **How a card acts** (Tony, 2026-12-25, 11:44): "Some are timed, or wait to activate once.  Some wait and toggle. Some are passive. Some do wierd stuff." So a card is timed, fires once on the player's word, turns on and off, or works on its own, and a few do something strange.
- **How a card leaves** (Tony, 2026-12-25, 11:44): "Burn cards burn instead of discarding. Some cards have lives, and discard a number of times."
- **Meta cards** (Tony, 2026-12-25, 11:44): "There will be meta cards to modify other cards. The bonuses carry with the merge." So a merged gun keeps the bonuses that its cards had.
- **Zombie buffs.** Many of the weakest cards carry a buff with a degrade percentage. It fires when the gun returns to the hand, or by itself when the gun is lost, and it degrades each time. [Claude's draft: the clicky pen makes the next card free to deploy, the spitball straw speeds the next wind, the party popper rolls the next chest a rank higher.]
- **Merges and trades.** The crew combines any time in flight, in the plane overview, and the spider builds the result in the air (Tony's 1, 2026-12-21, 07:31). "Merge all the same, upgrade. Merge random, get random." (Tony, 2026-12-25, 10:31, in place of his 2026-12-19 rule that same cards merge into a random card.) So cards that are all the same gun merge into that gun's next step up, with random parts, and a mix of cards gives a random card. The higher the tier, the more likely a burn card. The counts are the same for an upgrade and for a rank trade: 4 Scrap for a Fine, 8 Fine for a Prized, 8 Prized for an Heirloom, 16 Heirlooms for a legendary (Tony, 2026-12-25, 11:18: "B. but 8 twice and no 32.", in place of 4, 8, 16 and 32). The new card usually has rare perks.
- **The crow** trades cards and parts: the player sells cards for parts or trades cards for cards. The player pulls from the crow's pile, then plays from their own until the trade is acceptable, and then the Buy button becomes active, with a review, and a large overspend asks to confirm. Its offer: three cards of the grade the player holds most of, and one of their highest grade below legendary. Tony, 2026-12-21, 07:44: "The crow might have non burn items." Some lost cards turn up later in the crow's stock (Tony's 2, 07:46), and the player gets one back with a trade, like any other crow card (Tony's 1, 07:47), but not every one: "Some Cards are single play by design. The crow can't recover those." The single-play cards are the burn cards (Tony, 2026-12-25, 11:44: "Burn cards, yeah.").
- **New cards** come from wave chests, events and the story, and the crow. Tony, 2026-12-21, 07:24: "You get random trash loot to combine, at various points of interest and from chests." The loot of a bird that dies away from the plane falls toward the ground, and Sister's grapple can catch it if it falls near the plane (Tony's 1, 07:30). Loot aboard weighs nothing: it goes into a hold that adds no weight (Tony's 2, 07:31). A gun counts as weight once the spider builds it onto the plane (13.2). One piece of all loot goes into Sister's Box, which gives a legendary card when it is full enough (13.3). [Claude's draft: a chest is a matchbox, its roll budget is what the wave spent from its points pool, it falls through the same air as loose paper, and the crew tap it in like a pickup.]
- **The boss rush.** After a landing, a new bird battle run that starts by a climb pits the plane against the bosses of all the earlier waves at once, with a new chest for each compressed wave.
- [Claude's draft] The drops by bird tier:

| Tier | Birds | Plane by then | New types | Best grade |
|---|---|---|---|---|
| 1 | merlin, raven | 1 to 2 props | paw guns, slingshot, blowgun, glue gun | Scrap |
| 2 | falcon, starlings | 2 to 3 props | thimble catapult, mortar | Fine |
| 3 | to come (2.5) | 3 to 4 props | crossbow, magnifying glass | Prized |
| 4 | to come (2.5) | 4 to 5 props | gatling | Prized |
| 5 | eagle | 5 props | rocket launcher | Heirloom |

### 13.11 What the flight game owes this phase

- Posts with rules for room, the crew's weight on the joints, firing arcs from the posts, the birds' scare and kill (12.7), slow motion on attacks (8.2), and the grapple (12.6).
- **Weight and lost lift.** A gun is weight on its slot, and a wing gun also takes the lift of the paper it covers. The trims carry both like any other load [doc].
- **Breaks.** A broken part drops the guns on it ("Weapons can be lost."), and the card rules decide whether the cards return. The crew on it always make the jump (12.5). Sister's grapple can catch a falling gun, as it catches falling loot (Tony's 1, 2026-12-21, 07:39). Some guns carry their own traits here: "Some guns persist falling, some guns can't be caught, some guns can't be moved." A gun that persists falling goes to the discard pile when its mount is lost, and the player can equip it again (Tony, 2026-12-21, 07:42: "Its a card game in the weapons. Some guns just discard when you drop em and you can equip em again."). A gun with no such trait that nobody catches gets the fixed extra chance of 13.10, the spider's catch, and is gone for good if that fails (Tony, 2026-12-21, 07:44). [Claude's reading: a gun that "can't be moved" stays in the slot where the spider built it.] A gun on a cut half goes with that half, and returns if the spider winches the half back [doc]. Hundred Ants help catch a wing that the plane loses in a break (11.4, 2.3 item 9). There are enough ants to catch the wing and keep their gun firing at the same time (Tony's 2, 2026-12-21, 07:34).
- **Trees.** Shots use the same contact rules on tree segments as on birds. Mid grades cut limbs to open a way to a pickup, and the rocket launcher, the top crossbows and the pipe cannon can clear a tree from the path (2.3 item 12) [doc].
- **Slow motion.** Attacks already slow time. That slow window is when the player taps a critter, focuses a bird or aims power ammo by hand [doc].
- **Fire.** The rocket launcher, the spark, the cap gun, a broken lamp, the Stirling engine and the burn legendaries bring fire onto a matchstick plane. Fire can light the plane's own frame, and the spider cuts the burning sticks out (Tony's A, 2026-12-21, 07:17: "The stove is savmfe but fire o. The plane is a serious hazard, it's made of matchsticks. A. Some weapons are really not worth the risk."). The galley's stove is safe. The lamp, a big camping lantern under the wings, is safe while whole: "If it gets broken ots gonna be a bad time" (13.5), so the fire of a broken lamp falls under this rule.
- **Feathers** [Claude's draft]: a cut feather falls through the same air as loose paper, and the crew tap it in as building stock (three to a paper panel). Feathers are never gun parts. Late heavy shots hit the body, and early cutting shots are best aimed at flight feathers.

### 13.12 Campfire nights [new: Tony, 2026-12-24]

Tony, 18:25: "C may come with a mini game while the spider repairs on the ground.   Something simple like tic tac toe on the ground or like a team up cooking mini game. Maybe you bet on recipes.  We will have real and random recipes and you guess which one remi wrote based on just the portion amounts and ingredients.  Before remi comes, its tic tac toe or other simple flat games.  Campfire cookout feel parked overnight if you don't have the bands to stay above the treetops and don't want to test your luck."

- **When**: night comes, and the bands on board do not keep the plane above the treetops. The player chooses to park, or flies on and tests their luck. The crew do not intend to stop for the night (Tony, 2026-12-21: "They don't stop for the night, or don't intend to anyway."), so a campfire night is the exception.
- **What happens**: the plane rests on the ground (9.6), and the spider repairs it while the crew sit at the fire. The mini game fills that wait.
- **Before Remy boards** (11.4): tic tac toe, or another simple flat game, drawn on the ground.
- **After Remy boards**: the recipe bet. The player sees recipes, some real and some random, with only the ingredients and the portions, and guesses which one Remy wrote. The clue is Remy's tell: he puts one odd thing in every recipe (Tony's pick, 2026-12-24, 18:46).
- Pip the bookmaker takes the bets [Claude's reading: "C" in Tony's words is the bookmaker, one of Pip's layers]. What the player bets and wins is not called yet.
- **How long it lasts** [Tony, 2026-12-24, 22:42]: "Night will drag on if you're stopped. Till the plane is fixed we get a nice cracking fire and sit around the glow doing stuff till throttle on calls em to battle stations."
  - The night drags on while the plane is stopped. [Claude's reading: the moon holds its place in the sky, and it moves on when the plane does. In flight a night is 2 minutes (5.1).]
  - The fire crackles, and the crew sit in its glow, while the spider mends the plane.
  - Throttle on ends the campfire: the crew run to their posts (13.3). [Claude's reading: the player may also leave before the repair is done.]

## 14. Sound [new]

- Tony makes the music: a calm main track, and a high-energy track for the swarms. The game crossfades between them. [built at b228, below]
- The frame's flex rattles and the paper ripples, in a slow, sleepy rhythm.
- A creak reads the frame's strain. A break lands with a pop or a crunch on its own frame. [perf spec]
- Slow-motion sound deepens and crunches as time slows. [built at b226]

**The music** [built at b228: `proc/music.js`, the files in `music/`]. Tony, 2026-12-24, 21:41, with two files: "Drifting beneath is the general theme. The other is the battle theme. Loop em with a few minutes silence between for general. And just loop the battle. The battle theme plays when birds attack."

- **The general theme**, Drifting Beneath (4:26): it starts with the first touch, and after each play come three minutes of silence [Claude's number for his "a few minutes"].
- **The battle theme** (3:10): it loops while birds attack. Its last 3.5 s fade out, so each new play starts 2.5 s before the end of the one before, and the loop has no hole [Claude's way]. Each attack starts it from its beginning. Since b237 it plays while a merlin attacks (12.9): the birds' code gives `FBF.music.birds(true)` at an attack and `false` when it is over.
- **The change**: the battle comes in within 0.3 s while the general theme fades out in 2.5 s. Afterwards the battle fades out in 4 s, and the general theme goes on where it stopped, in its silence too [Claude's numbers].
- **The level** [Claude's numbers, by measured loudness]: the general theme about 3 dB under the sounds of a cruise at the stream's usual distance, the battle about level with them.
- **It keeps its own pace and pitch** in slow motion [Claude's call]. The sound switch, a hidden page and the accept test hold it. A pause of the game does not.
- **The cost**: the browser unpacks it on its own thread, about 0.11 ms of CPU for a 16.7 ms frame here.

**The sound of the game** [built at b226: `proc/sound.js`, `proc/speaker.js`, `proc/hear.js`]. Tony, 2026-12-24, 17:45: "final numbers ship it with the builder and expose em in the ui." His subject for it: "We are making the paper rustle, the wind, the water, the multiple props, and the crackle crunch followed by fluttering paper of a hard crash." Every sound is made in code, with no recording. It runs on the browser's own sound thread, at 32000 samples a second [Claude's number], and it starts with the first touch, as a browser asks.

- **Wind:** the airspeed. A stick sheds eddies at 0.2 V / 2.1 mm: 380 Hz at 4 m/s. Over 5 m/s it grows more slowly [Claude's number], so a dive leaves room for the rest.
- **Paper rustle and frame creak:** the strain that moves through the paper and the sticks, from the airspeed, the plane's mass and the load that changes.
- **Props:** each engine that works, with its own speed, pull, blades, band and place from left to right (9.2).
- **Water:** bubbles that ring at 3.26 / radius Hz, and the rush between the stones. It is as loud as the stream is near to the eye.
- **A crash, live:** each glued end, stick and seam that breaks in a step is one sound, at its own game time. The hit thumps with the speed that the ground takes, at the pitch of the plane's mass. Each square that comes loose turns over about six times a second, falls behind the plane, and lands.
- **Linked sliders** [Tony, 2026-12-24, 15:30: "Groups may emerge that express a feature. If so, link em. So like the way the paper snaps and rustled and tge breaks will have percent chance clean or slow crunch snap breaks etc."]: one slider for each feature that an ear can hear. Breaks go from a clean snap to a slow crunch by percent chance, and paper from a clean snap to a slow rip. The air goes from calm to gusty, and its paper from soft to crisp. Blades go from a soft hum to a hard chop, engines from in step to apart, and the rubber and the frame from quiet to a rattle. The stream goes from a brook to a river, and its water from a rush to a babble.
- **Time and pitch:** the pitch follows the game's time between two ends, 0.39 at the slowest time and 1.00 at normal time.
- **Tony's final numbers** (the starts, `P0`): crash +0.5 dB, breaks 68% slow crunch, paper 36% slow rip, tone -4. Flight -1 dB, air 50% gusty, paper 45% crisp, tone +2. Props -15 dB, blades 73% hard chop, engines 62% apart, 57% rattle, tone +5.5. River -0.5 dB, size 25%, 55% babble, tone 0. From 2026-12-25, 15:00 (b236): birds 46% hoarse, 74% frantic, 6% far. Fire 4% loud pops, 70% wet, 54% lapping, tone +13. Night 8% warm, frogs 59% low, tone -3. How busy the night is (25%) and the three whole volumes are Claude's.
- **The night** [built at b236: `proc/wild.js`; Tony, 2026-12-25, 11:29: "And we need... crickets.and frogs.", and 15:00: "The night has way too much going on. The not battle guns blazing part is peaceful zen flying."]: outside a battle the sound is calm. One animal sings at a time, a cricket for some seconds or a frog a few times, and then nobody does for a while: about 44% of the night is quiet. They come up with the moon and go down with it. The frogs are as loud as the stream is near, and the crickets as the ground is.
- **The birds' calls** [made at b236, and the first two birds (12.9) use them since b238; Tony, 11:29: "We need a bunch of birdcalls."]: two calls for each bird of the roster. The merlin has its attack chatter and its chips, the raven a croak and a knocking, the falcon its kaks and a wail, the starlings the flock with its wings and their snarls, the eagle the films' scream and its real yelps, and the crow its caws and a rattle. A call comes from where its bird is, moves with it, and echoes from the valley's sides.
- **When the first birds call** [b238, Claude's picks]: the merlin chips as it circles, and its attack chatter begins with its warning, 1.5 s before the dash. It falls silent as its beak closes on the plane, and it chatters once more when it flees. The crow caws as it comes beside the plane, gives its rattle as it stands beside the nose, waits in silence, and caws as it leaves with a trade.
- **Fire** [made at b236, waits for the fires of 13.11 and 13.12; Tony, 11:29: "And we need fire noise."]: one sound from a campfire of matches to a whole plane that burns.
- **How loud they are** [Tony, 15:11: "Quietly though. Barely below the music, blended witht the props. Birds are a little louder."]: the night and a plane on fire lie 3 dB under the general theme, between one prop and five props. A bird's call is 3 dB louder than they are: the crow's caws are as loud as the general theme, and the merlin's chatter as the battle theme that plays with it [Claude's numbers for his words, by measured loudness, as a phone's speaker plays it].
- **The level:** a limiter holds the sum at 0.89 of full scale.
- **Silent:** in a pause, on a hidden page, in the accept test, and with the switch off. The thread stops then, so it costs nothing.

## 15. Smooth frames and speed

### 15.1 Three layers on one thread [built, Tony, 2026-12-08, calls 1A and 2A]

- **The particle engine** (WebGPU compute) holds the physics state and steps it: the live structures and their breaks, the air and the props, the contacts, and later the wind at each joint, the riders' weights, the webs, and the effects that start at a break in the same step.
- **The renderer** (WebGPU) draws from the particle engine's own buffers on the same GPU device, so the joints never leave the GPU (call 1A). It blends the two newest steps.
- **The processing layer** runs on the page's thread, with no worker (call 2A): the input and the navigation (the cameras, the instruments, the screens), the overworld (the valley, its trees, pickups and planes in trees, the run's rules and the stock), the game logic (the trims, the critters' and the birds' choices, slow motion), the changes to the structure (pieces, repairs, growth), the overlay, the sound, the fold round and the design page.
- Each frame, the processing layer records the physics steps due, the copy of their summaries and the draw into one command buffer, and submits it once.
- Each step writes a small summary (each piece's mass, balance point, velocity and frame, and the events). The logic for step s reads the summary of step s minus 6 (two frames of steps at the slowest rate), so a flight replays exactly on one device at any frame rate. When that summary is late, game time waits.
- The processing layer sends each step's small inputs: the controls, the levers, the trims, the cut, the leaves, the joins and takes, the mesh's moves.
- The GPU is the authority for the physics (Tony, 2026-12-08). The CPU reads the marks and the pieces after a search ends, at the step that it records, so each run reads at the same steps.

### 15.2 Frame pacing [built]

- The page draws on every N-th refresh of the screen, with N fixed. On a 60 Hz screen that gives 60 or 30 fps, and on a 120 Hz screen 120, 60, 40, 30 or 24 fps. A rate that does not divide the screen's rate judders, so the game never uses one. The floor: 30 fps on a 60 Hz screen, 24 fps on a 120 Hz screen.
- The steps go to the GPU on every refresh, whatever N is, so N slows only the draw (Tony's call A at build 126).
- The drawing never waits for the physics. It draws the newest state, blended between the two newest steps.
- Each refresh sends its slots while a credit lasts, and the credit comes from the GPU's own timestamps, so the slots' and the draw's time fill 85% of a refresh [b182, Claude's number]. When a contact may come, a refresh sends one slot at most.
- The degradation ladder may raise N, and it lowers N again after 5 s with no late frame when the faster rate's load fits. It never reduces the structure, the trims or the breaks.
- The options can fix the rate at 30 or 60 fps (4.5).
- The goal: no hitch (a frame that misses its refresh) in any bench on the Galaxy S20 Ultra.

### 15.3 Budgets on the Galaxy S20 Ultra

- The processing layer: the input, the logic, the overlay and the recording of the frame's commands, within half the frame time at the chosen rate.
- The sound [b226]: 0.5 ms of CPU for a 16.7 ms frame (the perf spec, 2), on its own thread. The options' Sound tab shows it, and the accept test measures it and warns over that line. On the phone it took up to 1.01 ms in a crash and about 0.8 ms otherwise [b232], and Tony lets that stand (2026-12-25, 08:27: "I think it will be fine, it all sounds really good. Unless there are simple optimizations that won't reduce the quality."). b233 has the simple ones: about a fifth less in a crash, and the same sound.
- The GPU: at most about 60% load in steady flight, so the big moments have headroom.
- The particle engine in steady flight (S1): it keeps the game clock at the top pip's speed within its share of the GPU. In a big break (S3, S4) it keeps the slow motion's curve. When it lags, game time slows, and the bench reports how much.
- **The pace warns, and does not fail** (Tony, 2026-12-18, 07:45: "The game feels smooth. Switch our fail to a warn on the gpu time and let's move on."). Late frames and GPU waits still fail the pace line. At build 196 a slot of the whole plane in a cruise cost about 8.5 ms in its pass, where the top pip's 96 slots a second at 60 fps need about 8.3 ms. The handoff holds the pace's numbers and the ideas left for the day it returns.

### 15.4 The perf spec's parts in force

Tony's perf spec ("Airship Perf Spec v1.0: Smooth Damage, Crunchy Breakage") stays in force where the new code did not replace it. Each line names its section in that spec.

- **The goal** (perf 1): every break, from one stick on an edge to a plane cut in half, responds within one frame and drops no frame below budget. The rhythm is slow burn, then a wow moment, then slow burn. Fire is the last wow moment. The wow moments must be the smoothest frames in the game, not the worst.
- **Immediate** (perf 1): the first visual and audio response lands on the same frame as the impact. **Crunchy**: hit-stop, flash, debris and sound all synced to that frame.
- **Headroom** (perf 2 and 12): about 60% GPU load at most in steady flight, so wow moments have about 40% headroom and long battles do not throttle.
- **Draw calls** (perf 2 and 9): 25 at most. The HUD is DOM. One quad per paper square, and the ink's stroke width from the vertex shader.
- **The DOM HUD** (perf 9): update text only when it changes. Move levers with transforms only. Avoid SVG filters and heavy box shadows over the canvas. Pre-render the parchment borders once into a sprite sheet.
- **The warm-up** (perf 9): at load, draw every effect once at zero alpha, so no shader or pipeline compiles during play. The new code's warm-up also runs every code path of the step and the jobs (15.5).
- **Resolution scale** (perf 9): it may fall from 1.0 to 0.75 under load.
- **Jobs** (perf 3 and 10): any work over 0.5 ms runs as a time-sliced job, resumable, with its state made at load and no closures made each frame. The lattice's job (7) follows this.
- **Allocation** (perf 13): no object literals, array spreads, closures, `map` or `forEach` in hot paths. Preallocated scratch arrays, indices instead of objects, pools for every effect. Zero allocations per frame in steady flight, and no GC pause over 4 ms in a damage scenario.
- **Damage classes** (perf 7), for the effects and the sound: micro (1 to 7 sticks), minor (8 to 59), major (60 to 299), catastrophic (300 or more, or a split). Micro also sets the threshold where tiny clips do not slow time (Tony, builds 88 to 90).
- **The micro break** (perf 7) is the crunchy champion: at most 8 debris effects, a 40 ms hit-stop, a pop and a small camera nudge, at almost no cost.
- **The hit-stop** (perf 7): 40 to 70 ms.
- **Effects** (perf 8, 11 and 12): pools for sparks and embers, smoke and flame sprites, made at load and updated on the GPU in one dispatch. Their caps start from the T3 column on desktop and the T2 column on the phone: sparks and embers 20,000 and 4,096, smoke 256 and 64, flames 200 and 40. Match-head pops: a stick's flag, a flash and a spark, at most 24 a frame. Char: a float on each paper square, blended in the shader. Flames: a flipbook at about 10 fps, one instanced draw. No lights for each particle and no heat distortion on the phone.
- **Measurement** (perf 14 and 15): an in-game perf overlay (in the options from b232 on: 4.5; frame times, phase times, GPU timestamps, pools in use) and a bench harness from the start, and the profiling playbook: record a break, find the biggest item, fix it, measure again.
- **The ladder's steps** (perf 16): flame and smoke caps down, ink boil halved, resolution down, outline and grain off, spark caps down, debris caps down. Never reduce the structural sim, the trims or the breaks. Restore one step after 5 s under budget.

What the new code replaced in the perf spec (Tony's calls of 2026-12-02 and 2026-12-08):
- The frame target of 60 fps: the pacer of 15.2. The Galaxy S21: the Galaxy S20 Ultra. Two paths and tiers T0 and T1: WebGPU alone (15.7).
- The CPU as the authority with no read back from the GPU: the GPU is the authority, and the CPU reads the summaries late and never waits (15.1).
- Cells that carry sticks, damage jobs, the tear plan, chunk bodies and debris pools for sticks and paper: the live structure, where a break is local, a crack spreads by itself, and a loose part stays a live piece until it leaves the view (6).
- A fixed time dilation of 0.35 for 350 ms: Tony's eased slow motion (8.2).
- The ladder's last step, physics from 120 Hz to 60 Hz: the step is the same on every device, and game time slows instead.
- The perf spec's open questions are answered: the heaviest piece stays the plane (6.4), the renderer is WebGPU, and the structure is per stick.

### 15.5 Rules of the engine [built]

These rules came from faults that the builds found. Keep them.

- Data in typed arrays, as a struct of arrays. No object for each stick.
- The game makes every pool, buffer and pipeline at load. The frame loop and the physics step allocate nothing.
- A warm-up runs every code path before play (Tony's call 1A at build 87), the lattice's job included.
- Deterministic on one device: a seeded random source, a fixed step, each joint's sums in a fixed order (no float atomics), and the logic at a fixed lag in steps.
- The autosave writes in chunks, never in one big synchronous write.
- A frame's steps run in one compute pass. Each kernel has two bind groups with only its buffers, and the dispatches alternate them, so no two dispatches in a row share a bind group (the phone's GPU read stale data otherwise, build 97).
- A long loop over a joint's links, a row's blocks or a cell's joints goes to many threads, which add their sums in workgroup memory. A workgroup's memory limits how many run at once, so each workgroup keeps its lanes busy.
- No array in a kernel is indexed at run time.
- A joint's place on the GPU is two f32 numbers, a high part and a low part, and every stick vector, move and contact height comes from accurate differences.
- A comparison closer than the arithmetic's rounding is a tie.
- New data for a link, a joint or a square goes into a table of its own, never into spare bits of a word that the solve reads (builds 132 and 133).
- A mark that changes no link takes its own bit, so it moves no count that starts a search.
- A stop's test takes a margin.
- What the view decides reaches the step as an input, and a count of steps is kept where the steps are counted.
- A kernel that takes marks away starts the pieces' search again.
- The view's history is not the flight's state.
- A reference that shares a mechanism cannot test it: test such a mechanism by a law of physics (build 137).
- No change to a step kernel, or to the data that it reads, counts as right until the phone's accept test passes: the software GPU agreed with the CPU step to the last digit on two builds that were wrong on the phone (builds 132 and 133).
- Headless numbers are not phone numbers: in a headless browser the script times mean something, and the frame times do not.

### 15.6 The accept test and the checks [built]

- **The accept test** (`test/accept.js`, the page's Accept test button) runs on Tony's phone. Each check stands the GPU's step against the CPU step on the same state, and each shows on the screen as it runs (Tony's rule 16). It flies the matchstick plane whole, in a frame of its own (the last form alone, 9.1), for the checks of a whole plane. In its glides the strips stand at the auto trim's angles [b209], and the glide with a pull on the wing is right only when the plane still flies 3 s after the pull ends [b211]. Then it plants the game's plane, whose frame holds the parts of every form, for its own frame's time, the growth, the valley, the wind, the start and the pace [b205].
- **Its lines today**: free flight, the contacts at the tree, the three throws, the pieces with their flaps and loose squares, the lattice and the leaves in the game's loop, a cut part's leave, the growth, the wheels, the nosedive, the debris, the splat, overspeed, the bumps, the live landing on the springy legs and the roll after it [b212], the valley (the rest, the wind, the take-off, the restart), the super wind, the start on the road with a pickup of each kind and the inventory's count, the crane that turns the start plane from its back, with the float, the new legs and the packed crane after it [b214; the float alone at b213], the spider's webs that bring the cut ends of the right wing and the tailplane back on the road [b218], the pace in a cruise, the profile, and the rest line. The pace and the rest line's drift warn. Every other line must pass, and since b219 the headline counts them all (up to b218 the wind's, the start's, the crane's and the webs' lines could say WRONG under a PASS). A line's time limit counts only the time that the page shows [b203], since the phone stops a hidden page. [b234] Each throw and each splat says how many joints of the wreck still stand together as in the plane, and the growth's check squeezes a plane with snapped sticks and torn ends. [b239] The growth's check folds the tail on its cracked ends while the float carries the plane: the webs hold it, a list frees its sticks, and it goes home as one. The line of the webs counts her segments, and [b235] what she repaired in the flights before the test: the parts that were broken when the float took the plane, those that she built, and those that broke again meanwhile.
- **The benches** (perf 14, as spec version 1 set them): S1 steady flight of the whole plane with no damage, S2 a micro break (3 to 7 edge sticks), S3 a tree strike at the left engine (about 120 sticks), S4 a tree fork (both wings and the outer engines cut), S5 a battle of 10 minutes, and S6 the live dart through the canopy with a hard hit on a tree. Each passes with no hitch, with the clocks of 15.3, and with the first response on the impact's frame. [new: the benches as a harness]
- **Claude's own checks** before a build ships: the parse check, the unit tests in node, the short browser test on the software GPU, and the tools for the step that changed. The handoff's "How to check a build" lists them with their times.

### 15.7 One renderer: WebGPU [built, Tony, 2026-12-02]

- WebGPU draws everything: the sticks, the paper, the terrain, the trees, the critters, the birds and the particles. The particles run on compute shaders.
- One API, because a WebGL2 scene and WebGPU particles cannot share depth.
- No fallback. When the GPU device is lost, the game creates a new device and makes its buffers and pipelines again, as at load.
- Build 94's shaders need a rewrite in WGSL. Their geometry code ports.

## 16. The save

- **The flight's save** [built]. A snapshot copies the GPU's state and the CPU's state at one step, every 2 s of real time, and the newest snapshot goes to storage every 10 s (Tony, 2026-12-02: a closed app keeps the run). A load, or a lost GPU device, resumes the flight from it, paused until a touch.
- The save lives in localStorage (`fbf2.`), because IndexedDB does not open on Tony's phone page (a `content:` page in Chrome). It writes in chunks of 64 KB, one a frame, into the slot that the newest save does not use. The header goes last, with a checksum, so a save cut short leaves the one before it whole.
- A snapshot has a version (36 at build 205: its header holds the flight's pickups, its pool of bands, its inventory and the plane's form). A snapshot of an older version does not fit, and a new flight starts.
- The options live apart (`fbf2.opts`, 4.5).
- **The run's save** [b94 in part, new with the run's loop]: the date and time of the last play (for the week of 4.2), the stock, the waiting plane, the critters' levels and skills, the player's design and the best distances. One save with a version, and each step of migration lifts an older save one version, so a new part never breaks an old save.
