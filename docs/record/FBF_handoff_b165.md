# FOLD → BUILD → FLY: handoff after build 165

Written 2026-12-15 by Claude, for the next session. Read this first, then `docs/FBF_spec.md` (the whole spec: sections 9.1, 9.2, 9.6, 14.4 and 16 hold build 165, the landing gear and the folded blades; 4.1, 9.2, 9.3, 9.4, 14.4 and 16 hold build 164, the engine, Tony's calls on the UI and the final look; 9.1, 9.3, 9.4, 10.2, 14.4, 16 and 17 hold build 163 and Tony's message of 18:58 on the new UI; 9.1, 9.4, 14.4 and 16 hold build 162; 9.4, 14.4 and 16 hold build 161; 9.1, 9.4, 14.4 and 16 hold build 160; 9.1, 14.4 and 16 hold build 159; 5.4, 9.1, 14.4 and 16 hold build 158; 9.1 and 14.4 hold build 157; 5.4, 6 and 9.1 hold build 156).

## What this is

- Tony's browser game: a paper dart and a matchstick plane, and under it a crash simulator. Tony is the sole developer and creative director. He makes every design call. Claude writes the code.
- The new code (from build 95) is one HTML page: a particle engine on WebGPU, a renderer on the same device, and a processing layer on the page's thread.
- The targets: Tony's Galaxy S20 Ultra (Chrome, and the Claude app's own page) and desktop Chrome.
- Build 94 (`port/b94/`) is the old playable game. Its behaviors come over one at a time.

## Tony's rules (spec 17 holds them all)

- Tony makes every design call. Ask explicit A/B questions with one recommendation, and ask few.
- Ask before you add any setting. Play-feel numbers are Claude's to choose, and the report lists them.
- Mend the mechanism. No floor, no fallback and no workaround on top of a broken one.
- Derive behavior from physics. One path for each behavior.
- When an instruction does not fit the current reading, show how the reading drifted before you rebuild.
- One change, one test, one report, unless changes need each other. A build may hold more since 2026-12-13 ("Move it along").
- Prototype on the small planes or on the CPU step. The big plane's long runs are for the phone.
- Keep Claude's own checks short: the short run before a build ships.
- Deliver each build as two downloads: the HTML and a sources zip. Never a published page.
- The report goes in the final reply after the files, with the sections Checks here, On your phone, Next.
- Comments stand at the ends of lines. The parse check flags a `//` comment that ends in `;`, `{` or `}`.
- Do not invent characters. Do not get ahead on the crew phase. Do not suggest a new session.
- File names use letters, digits, spaces and `. _ -` only. Tony works from the Claude mobile app.
- **It is a crashing and building-back game.** Tony, 2026-12-15: "Don't overthink it ... It's not about stable half planes. It's about excitement." Do not spend builds on a broken plane's steady flight.
- **Take his pictures as pictures, and answer calmly** ("Ok calm down man."). At a turn's start, send the reading in a few lines, so he can correct it. Then do one step, and report it. He answers in the middle of a turn.

## The word "stage"

**There is one matchstick plane. It has no stages of its own.** Tony, 2026-12-15: "There is one matchstick plane stage, that grows smoothly from one prop to two props with an oddly big wing on one side, and then two props ... And it grows on to 5 props and more, in one smooth grow."

- Claude's drift in builds 158 and 159: "the first stage" for the one hull, and "the second stage" for the plane with two props. Do not use these words with Tony.
- The code still says `GROW.stages` (build 94's name). Those are separate designs for the lab and the accept test: the one hull, and build 94's five planes. One design that grows takes their place on the road below.

## Where things are

- `build.py`: `python3 -I build.py b165` makes `build/fold-build-fly_b165.html` from the 39 modules and runs the parse check. `shared/build.js` names the build.
- `shell.html`: the page around the scripts (its buttons, the spider's marker, the speed build's gear button, the throttle, the landing gear's two wheels).
- `shared/`: the build's name, the constants, the layouts, the physical numbers, the vectors.
- `particle/`: `frame.wgsl` (the step's kernels) and `engine.js`.
- `render/`: `draw.wgsl` and `render.js`.
- `proc/`: the page's logic. `grow.js` makes the designs: the one hull (the game's plane) and build 94's five planes. `grown.js` holds the start plane's image and the growth's order. `spider.js` is the spider. `motor.js` is the engine (build 164: build 94's rubber motor, its governor and the wind). `trim.js` is the auto trim (build 161; build 163: its search for the attack, and a cruise's start), and `keeper.js` holds each surface's trim angle, the wing's lean against the bank (build 162) and the engine's lever, off switch and band (build 164). `main.js` holds `plant`, which makes a design the page's plane.
- `test/`: `cpu_step.js` and `cpu_air.js` (the CPU reference of the step and the air), `accept.js` (the page's own test), `unit.js` (node), `browser.js` (the page's tests in headless Chrome).
- `tools/`: `parse_check.js`, `page_play.js` (the game's own loop in headless Chrome, with pictures), `page_take.js` (parts that come off, and Home), `page_flight.js` (one of the accept test's flights alone), and the lab's studies: `lab_load.js`, `fly_spider.js`, `stab_study.js`, `asym_study.js`, `stage_scan.js`, `stage_study.js` and `fly_stage.js` (a design as a rigid plane at each span of its growth, and its flights on the CPU step with a disturbance or a pull on the controls), and build 161's `fly_trim.js` (a whole or lopsided plane on the CPU step with the keeper's flaps and the auto trim) and `strip_posed.js` (the live air on a plane posed with bent strips, against the rigid lattice), and build 163's `small_planes.js` (small one-hull planes as designs of their own, with the trim).
- `docs/`: the spec, this handoff, the perf spec, Tony's bird doc, and `docs/record/` (the older handoffs).

## How to check a build

1. `python3 -I build.py b165`: the page and the parse check (40 scripts, 0 comments that may hide code). Give the build's own name: `shared/build.js` names the build inside the page, and the argument names the file.
2. `node test/unit.js`: 63 tests of the logic of builds 156 to 165 on the CPU, 7 s.
3. `node test/browser.js build/fold-build-fly_b165.html short`: the GPU against the CPU step on the software GPU, 3 to 5 minutes. It plants the big daddy, runs its checks, plants the game's plane, and runs the growth's check and the auto trim's solve on it. It must end with PASS.
4. `node tools/page_play.js build/fold-build-fly_b165.html OUTDIR 30,220,420,620 -1`: a cruise of the game's plane in the page's own loop with the spider at her own pace, a picture and the numbers at each stop (from build 161 with the bank, the strips' angles and the trim's, from build 162 with the wing's lean, from build 163 with the pitch, the trim's attack and path, the gear's state and a picture of the top buttons, from build 164 with the engine's lever, band and pull), 3 minutes. With `30,150,190,420,700 0 0.1`: a speed build after the first stop and a cut at 0.1 m after the second. With `30,150,190,300,420,560 0 -0.24 hold`: the left wing's outer bay is cut off, and the spider builds nothing after it, so the stops show the auto trim and the wing's lean alone.
5. `node tools/page_take.js build/fold-build-fly_b165.html OUTDIR 60`: the game's own loop with parts that come off (the last 60 parts of a whole plane, one a step), then Home and the way back to the last size, 4 minutes. It ends with RIGHT.
6. `node tools/page_flight.js build/fold-build-fly_b165.html part`: the accept test's part flight alone on the big daddy, 20 to 25 minutes. Run it when the spider's order, the join, the take or Home changes.
- Headless Chrome needs these flags for WebGPU on the software GPU (they are in `test/browser.js`): `--enable-unsafe-webgpu --enable-features=Vulkan --use-angle=swiftshader --use-webgpu-adapter=swiftshader --disable-vulkan-surface --no-sandbox`. Chrome and Playwright's places are two constants at its top.
- The software GPU takes about a second for a step of the big daddy, 0.4 s for a step of the one prop and 0.2 s for a step of the one hull. The CPU step takes 0.11 s for a slot of the big daddy with the air, and 0.02 s for a slot of the one hull.
- A design's study on the CPU, each in a minute or less:
  - `node tools/stage_study.js 'one hull'`: the frame, the start plane, the rings, and the rigid plane's numbers at each ring.
  - `node tools/stage_scan.js '{"half":6,"flat":1,"dih":[6,7,8],"fin":[1],"inc":[4],"T1":[3],"tc":2,"arm":[3],"K":[11],"path":[[4,1],[5,1],[6,1]],"extra":{"sweep":14}}'`: a scan (`extra` goes into the design as it is).
  - `STAGE='one hull' node tools/fly_spider.js 3000`: the growth at the spider's pace. With `1500 2`: a super build from slot 2.
  - `WHOLE=1 NOSPIDER=1 KICK=1.67 STAGE='one hull' node tools/fly_stage.js 1500`: the whole plane with a speed 67% over its trim.
  - `WHOLE=1 NOSPIDER=1 FLAP='20,-20,0,0,1,2' STAGE='one hull' node tools/fly_stage.js 1200`: a pull on the controls (the wing's left and right strips, the tail's, the fins', from second 1 to second 2). Leave `WHOLE` out for the start plane.
  - `LEFT=0.20 node tools/fly_trim.js 2400`: a plane whose left wing ends at 0.20 m, from home, with the auto trim. `TRIM=0`: with flat strips. `CUT='-0.24,240' LAG=36`: the whole plane, cut there after slot 240, with the trim 36 slots after each read. `PULL='0,20,1,2'`: a finger on the wing's left strips, 20 degrees from second 1 to second 2. `START=1`: the start plane. `LEVEL=0`: no lean against the bank. `STAGE` takes a design's numbers as JSON. `HOLD=1` and `COVER=1` are studies, not the game's. Build 163: `START=1 GROW=1 node tools/fly_trim.js 3120` flies the growth at the spider's pace with the trim and the lean (`LAG=40`: the trim 40 slots after each read, as the phone's solve may be); `FLAT=1` starts at the rigid flight with flat strips, as before build 163. Build 164: the lab flight has the engine (`ENGINE=0`: the steady pull of builds 156 to 163). `LEVER='8,0;40,1;48,0.58'` sets the throttle at those seconds, `OFF='20,1;30,0'` the off switch, `CHARGE=0.5` the band at the start, and `SOLVES=1` prints the solves that follow the pull.
  - `node tools/small_planes.js '[{"half":4,"tailHalf":2,"keel":9,"keelMin":9}]'`: small one-hull planes as designs of their own, with the trim: weight, margin, the least pull that holds the height, speed, glide.
  - `node tools/strip_posed.js`: the live air's moments on a plane posed with bent strips against the rigid lattice's.
- The 83 unit tests up to build 155 and the older lab tools were lost with build 155's source archive, unless Tony still has `fbf_sources_b155.zip` (he did not say).

## Build 165

**The wire and wheel gear, and blades that fold.**

Tony, 2026-12-15, 20:20, to build 164's two questions: "1. B  props: blades: each prop has one pair of counter rotating blades (4 surfaces) these increase to 8(16) but for now we will just deal with 2 blade props. More blades is an efficiency gain, more thrust per rotation spent. 2. B". So: (1 B) a prop that is off folds its blades back and drags only a little; (2 B) a wire and wheel gear first, and then the ground.

- **The folded blades**: `PHYS.motor.prop.stopDrag` is 0.003 (build 94: 0.036). The one hull's prop drags 5 to 6 mN when it is off (build 164: 52 to 74 mN). The prop is not drawn yet, so the fold shows only in the drag.
- **The blade rule** (spec 9.2): a prop is one pair of blades that turn against each other, so a prop gives the plane no torque. The motor's `blades: 2` is this prop. More blades come later, and they must give more pull for each turn spent. Build 94's law does not do that yet.
- **The gear** (`gear` in the one hull's stage in `proc/grow.js`; `PHYS.build.gear`; spec 9.6): two wheels on wire one bay ahead of the wing's leading edge, 192 mm apart, 100 mm under the hull, each on three wires; a wire pin under the tail on three wires from the hull's last frame. Wire: steel of 0.6 mm, 2.22 g a meter, its own width in the air, a stick's stiffness and strength. A wheel: 24 mm across, 4 mm wide, 0.3 g at its joint. The gear weighs 2.8 g and stands in the start plane.
  - `stick(a, b, { wire: true })` makes a wire link. `proc/frame.js` gives it its mass, adds the generator's `lumps` (the wheels) to their joints' masses, and returns `wheels`, `pin` and `wheelR`. `proc/lattice.js` gives a wire its own width in the air.
  - **No wire holds on a flap.** The pin's first form held the tail flap's trailing joint and cracked the flap's stick when the trim turned the flap. `low` in the gear's code skips a flap's sticks.
- **The nose is one bay shorter** (`keel: 10`, from 11): it balances the gear's weight. The whole plane: 205 joints, 404 sticks, 46.0 g, margin 0.17, level at 3.48 m/s with the keel at 5.0 degrees on 103.9 mN. The start plane: 173 joints, 40.5 g; on the level pull it flies at the front side's edge (keel 8.2 degrees, 3.88 m/s) with a sink of 0.11 m/s.
- **The motor's match is new**: 13 strands, a prop of 353 mm at up to 16.4 rev/s. Level flight: the lever at 0.60, 6% of the band a second. A cruise starts with the lever at 0.69.
- **On the ground** (from the frame's shape; no ground acts yet): the wheels 140 mm ahead of the balance point, 28% of the weight on the pin, the keel at 6.1 degrees, the prop 23 mm over the ground.
- **The wheels in the page** (`wheelShow` in `proc/main.js`; `.wheel` in `shell.html`): an ink disc with a light hub at each wheel's joint, as the outline of a short cylinder. The renderer draws the wires as sticks.

**Checks here** (the software GPU and the CPU step), on the final page:

- `python3 -I build.py b165`: 40 of 40 scripts parse, 55 source files, 0 comments that may hide code.
- `node test/unit.js`: 63 of 63. Two are new: the gear (9 wires, 2 wheels, the pin, all in the start plane, the prop's clearance), and the off prop's slight drag. Five took new numbers for the new plane (the nose, the stick count, the start plane's path, and the two tests of a plane a ring short of its whole size, which now take 110% of the level pull).
- The short test: PASS. The game's plane: 173 of 205 joints and 40.5 of 46.0 g, set at 3.88 m/s with 103.9 mN, each slot within 1.07 um.
- `tools/fly_trim.js` with `START=1 GROW=1 WHO=1`: the growth's 84 parts in 21 s, no cracked end and no snap, about level while the band lasts. With `LEVER='8,0;30,1' OFF='16,1;24,0'`: level at 3.46 m/s on the lever at 0.60, standby with a sink of 0.65 to 0.68 m/s, off with a sink of 0.73 m/s, full lever level at 4.2 m/s.
- `tools/page_play.js` with `30,220,420,620,860 -1`: the cruise sinks 0.14 m/s at 3.9 m/s at its start, flies level from about step 600 and climbs a little by step 867 as the wing grows, the bank within 1.9 degrees, 29 parts built, the band from 98.4% down to 51.9%, no damage, no page error.
- `tools/page_take.js` with 60 parts: RIGHT (whole again 78 steps after Home).
- A picture of the page with the frame under the HTML marks (a scratch tool): each wheel's disc stands where its three wires meet.

**Build 164 on the phone**: no run came. Tony answered its two questions without one.

**What the phone decides at build 165**: no kernel changed. The game's plane is another frame (the gear's long thin wires, a shorter nose), so the accept test's line on the game's plane has new numbers and must pass as before. The big daddy's lines must read as build 163's. A saved flight of build 164 does not fit, so a new flight starts. In play: the gear and its wheels, the start's light sink, the prop off.

## Build 164, the engine (no phone run yet)

- **`proc/motor.js`** is build 94's motor (`port/b94/flight.js`): `make` (the strands for twice the glide's drag, the matched prop, the governor's full speed), `torque`, `energy`, `charge`, `turnsAt`, `run` (a prop in a step: its pull, its band's spend), `wind` (the hamster's wind, by the band's energy), `leverFor`.
- **The keeper** (`engine` in `proc/keeper.js`): `K[28]` the lever that the player set, `K[29]` off, `K[30]` the band's turns, `K[31]` the lever as it acts (0.67 a second up, 4 a second down), `K[32]` the pull of the step (N), `K[33]` the prop's speed, `K[34]` the plane's speed along its nose from the summary of step s - lag, `K[35]` 1 while an engine acts. `step` writes the pull to word 19. No kernel changed.
- **Inputs of kind 10** (`proc/inputs.js`): x 0 the lever (y: 0 to 1), x 1 the off switch (y: 1 or 0). `I.c` has 28 numbers (`c[18]` the bits, `c[24]`, `c[25]` the values).
- **The snapshot**: the keeper's 36 numbers, 40 words of CPU state, version 27.
- **The plant** (`proc/main.js`): `fly.motor` (matched to the whole design's glide with flat strips, with the design's bands) and `fly.lever0` (the lever at which a full band pulls the level pull at the start plane's speed). A cruise starts there with a full band.
- **The trim** takes the engine's pull as the newest step took it, and solves again when it moved 2% of a prop's full pull (`PULL_STEP`). `ref` is the design's level flight now, one flight for the design.
- **The throttle** (`shell.html`; `leverShow`, `leverTouch` and `LEVER` in `proc/main.js`): a matchstick poked into the paper, seen from above, in HTML and CSS. A drag moves the lever (the whole screen for a slow finger, times 1 + (speed / 300 px/s) squared, 20 at the most). A tap at standby clicks the prop off, and a tap clicks it on.
- **The one hull's motor before the gear** (build 165's numbers stand above): 26 bands in 13 strands, a prop of 346 mm, a full band of 7.9 J. Full lever: 208 mN at 3.56 m/s. Level flight: the lever at 0.58, 6% of the band a second, 13 s on a full band. The wind: 2% a second at standby or off. So 26 bands do not hold the plane up, as Tony's early game wants.

## Tony's calls on the new UI (spec 9.3 holds his words whole)

- **1 A: the big matchstick commands the path** (climb, level or sink), and the trim sets the engines' pull to hold that path. It is straight, as build 94's lever, left of the throttles, with a full detent (it overrides the hamster's manager and the throttles that are off) and an off detent.
- **2 B: the endless flight has a ground, and the plane crashes on it.** He hopes to rebuild there, to charge his bands and to take off again.
- **The look**: black brush on white paper for the plane and for every UI element, with brown ink and some watercolor earths and greens.
- Throttles: a matchstick poked into the paper, seen from above, its origin in the middle (built for one engine at build 164). Speed scaling. A tap for off and on at idle.
- Dark mode with white and black inverted "for all graphical features". A sun and moon icon at the top center, with a compass around it.
- Left margin: the altitude as a calligraphic line that loops around the number; the coils run like a barber pole with the climb and the sink. Right margin: the parts on a log scale from 0 to 10000, with two such marks (installed, with the perf max of the boot as its most; and the total).
- On cuts and trims: "Don't overthink it, this is a crashing and building back up game ... It's not about stable half planes. It's about excitement."

## Open points for Tony

Build 165 passed on the phone (2026-12-16T02:58Z): only the pace failed, at 99.2% (spec 14.4).

Tony, 2026-12-15, 21:06, as Claude began the ground: "I feel like we are forgetting the plane growing up." Claude showed him the drift (spec 16): the growth is 84 parts on the one hull and then ends, the hull that grows was parked at build 163, and builds 163 to 165 worked on the small plane. **Asked of Tony: which comes next.** A (Claude's pick): the plane grows up, first to the second prop, and the ground comes after it. B: the ground first, and the growth right after it. Do not go on with the ground before he answers.

Notes from the read of the contacts' code, for the ground build when it comes: `tterm` in `particle/frame.wgsl` and `test/cpu_step.js` holds a contact's push and its friction (one friction for every contact); `touchJ` finds a joint's planes and leaves free numbers in a joint's count word and in each plane's second word; build 94 had a wheel that rolls along its heading (`PHYS.course.wheel`, 0.08) and grips across it (0.5), a pin at half the frame's friction, and the fast wind within `PHYS.hamster.groundH` (0.25 m) of the ground; the keeper's stop rule and its catch would end a cruise that stands on the strip, so a cruise of the game needs neither; a part that broke off stays in the step until it is off the screen, so on the ground the spider cannot build it again while it lies in view (a call for Tony).

## Tony's calls that wait for their build

1. **The ground under the cruise** (2 B): the plane on its gear, a crash, the rebuild, the wind on the ground (10% a second), a take-off. Next. The gear is on the plane since build 165.
2. **The big matchstick** (1 A), the margins' two bars, the dark mode, the icon with its compass.
3. **The hull that grows with the wing waits** (Claude's proposal at build 163: the trim does what the hull was for; Tony did not object). Spec 9.1 has the list of small planes.
4. **One smooth growth from one prop to five props and more**, lopsided on the way: "two props with an oddly big wing on one side, and then two props".
5. **The spider equalizes first after a loss**, and then builds the plane that the parts at hand allow.
6. **The windows are open to the top.** "Frame as needed for strength otherwise open." Built when the hull grows into the box (rule 14.4: it changes the big daddy's frame).
7. **Turrets on the windows**, "when we get there": the crew phase. Build nothing of it before Tony calls for it.

## Next

1. **The ground under the cruise.**
   - Today a cruise starts 3000 m up, and the catch holds a plane before the ground (`P[3]`, the keeper's hold). The step has contacts with the ground and a tree's arms for the throws (spec 5.5). A slot with contacts costs more (the big daddy: 31 ms against 13 ms on the phone).
   - The gear's joints are `St.wheels` (two) and `St.pin`, with `St.wheelR`. To settle first: how a wheel rolls in the contacts (free along its plane, held across it) and how the pin drags; the wire's own bend and strength under a hard landing (today a wire is as stiff and as strong as a stick); where the cruise starts (spec 9.6: at rest on the strip); and what ends a flight.
   - On the ground the keel stands at 6.1 degrees, and the whole plane lifts its weight at 5.0 degrees at 3.48 m/s, so it leaves the ground a little under that speed.
   - The wind on the ground is `engine`'s fourth argument (`ground`), which is false today.
2. **The big matchstick** (1 A). The trim's solve takes a pull and finds the attack for a level path. For a path that the player names it must find the pull too: the least pull for that path on the plane's front side is one natural rule. Then the lever of each engine follows it.
3. **The rest of the UI**: the margins' bars (the altitude from the summary's words 1 to 3; the parts from the spider's counts; the perf max of the boot is not measured in the new code yet), the dark mode (the page's styles, and the renderer's colors in `render/draw.wgsl`), the icon with its compass.
4. **Props as parts, with the second prop on one side.** The props' table in `ast` lists every place where a prop can stand, and a prop pulls only where its joint is built (`airJ` and `forces` do not look at that today: rule 14.4). A pull for each prop is data that `airJ` reads too. It also needs the spider's takes in her order, an order that goes one side first, and a joint's mass that follows its built sticks.
5. **The spider equalizes first after a loss.**
6. **A trim that knows the spider's next part**, so the nose does not bob when paper lands (spec 9.4).
7. **Tuning that waits**: the rear spar under the trailing stick; a hold on the turn with the fins; the lean's numbers; `LIFT` and `FREE`; the throttle's feel (`LEVER`); the gear's numbers (`gear` in the stage); a law in which more blades give more pull for each turn.
8. One generator with a size. The frame that grows in flight. The woods. The bands that a player owns, and the hamster's arrival and picture. Paper that still flies when its square is mended. The levels' matrices with the growth's newest parts.

## Known limits of build 165

- No ground: a flight with an empty band glides down from 3000 m at 0.7 m/s, and the wind gives about 16 s of level flight for each 50 s of glide. The gear only hangs there: no ground acts on it.
- A cruise sinks about 0.1 m/s at its start, until the wing grows or the lever goes up.
- A wire has a stick's stiffness and strength. A wheel's own drag is not in the air. The prop is not drawn.
- Under the trim more throttle gives a faster level flight, not a climb (the big matchstick will command the path). To climb, the player pulls the tail up.
- One pull for every prop (word 19). The game's plane has one prop.
- The hamster is not drawn, and his walk and his weight are not in the step. He winds from the start (spec 10.1 says that nothing winds before his arrival).
- The nose bobs twice in the growth, when paper lands: the trim learns of a part after it stands.
- The trim's solve takes 30 to 180 calls of the lattice's air, in slices of 1 ms a refresh: a trim can act half a second after its read, or after the pull moved.
- A plane whose tail cannot hold the design's attack gets no trim.
- The lean holds the wings level, not the heading. Against a large loss the plane turns and sinks. Tony: that is the game.
- At a cruise's start the strips stand flat and move to home's trim at their rate.
- The growth ends at the whole one hull (0.57 m of span, 84 parts). Nothing in play sends a take.
- A joint's mass is the design's from the step in which it comes.
- The spider's state (place, load, charge, the last size) is not in the snapshot. The trim's solve that runs is not in it either.
- The renderer compiles its pipelines again at each plant.
- Only a plane with one hull takes a sweep.
