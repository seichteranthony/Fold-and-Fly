# The sound lab

A test page of its own for the sounds of Fold & Fly. Tony, 2026-12-24: "Make a contained test page that harvests a single nose drop run from the test. One each small and large plane." The game has these sounds since build 226, with Tony's final numbers and the same sliders in its options. This page plays the game's own sound code (`proc/sound.js`, `proc/speaker.js`), so a number that Tony tunes here is right for the game too. It also reads `shared/consts.js` and `proc/perf.js` as they are, and it changes nothing in the main build.

- The page: `soundlab/index.html`, live at `https://seichteranthony.github.io/Fold-and-Fly/soundlab/`. It is one file, so it also works from a download.
- Every sound is made in code. There are no recordings of sound in it.

## The panels

1. **Crash**: the nose drop of the small plane (form 0, one engine) or of the large one (form 8, five engines and the cabin). It falls nose first at 10 m/s, as the accept test's splat does.
2. **Flight**: a glide with no prop, through build 94's gusts.
3. **Props**: 1 to 5 engines, at the speeds of level flight.
4. **Everything**: the layers together, with the values of the other panels, and a crash on a button. Tony's music plays behind them (`../proc/music.js`, from build 228 on), with a button for it and one for a bird attack, which brings the battle theme.
5. **River**: a water generator, from a brook to a river.

## Files

- `harvest_crash.js`: runs the nose drop one time on the CPU step with the air, and keeps each slot's places and breaks. 3 s of game time took 180 s (small) and 295 s (large) on Claude's machine.
- `harvest_flight.js`: runs the glide the same way, 18 s of game time in 391 s and 360 s.
- `pack.js`: makes `data/lab.bin` (1 MB) of the raw runs, with the motor's own numbers for 1 to 5 engines.
- `../proc/sound.js`: the generator. This page, `check.js` and the game run the same text. Its host gives it each frame's clock and state as one row of numbers (`pack`, `read`), and the breaks (`events`). Its `GROUPS` is the list of sliders for this page and for the game's options.
- `../proc/speaker.js`: the sound thread, at 32000 samples a second, with the measure of its CPU time.
- `scene.js`: the clock with its slow motion, and what each panel tells the sound. `view.js`: the picture (WebGL2). `page.js`: the controls and the perf monitor.
- `check.js`: renders each panel in node, writes WAV files and prints levels and CPU times.
- `build.py`: `python3 -I soundlab/build.py` writes `index.html`.

To harvest again after the plane or the step changes, from the repository's folder: `OUT=/tmp node soundlab/harvest_crash.js 0:0 small 3`, the same with `8 large 3`, `OUT=/tmp node soundlab/harvest_flight.js 0 small 18`, the same with `8 large 18`, then `node soundlab/pack.js /tmp` and the build.

## What drives each sound

- **Breaks**: each stick or glued end that breaks in the run, at its own time and place, as loud as the energy it held. Each break has its own dice, so it plays the same way each time.
- **Paper**: each seam that lets go, each loose square that turns over or lands, and the air's work on the sheets that fly.
- **The hit**: the floor's push in the run. Its pitch comes from the plane's mass on the ground's stiffness: 132 Hz small, 61 Hz large.
- **Wind**: the airspeed of the glide. A stick sheds eddies at 0.2 V / 2.1 mm, 380 Hz at 4 m/s.
- **Paper rustle and frame creak**: the strain that moves in the paper and in the sticks of the glide.
- **Props**: `proc/motor.js`'s speed, pull, blades and band turns, 11 to 16 rev/s.
- **Water**: bubbles that ring at 3.26 / radius Hz, and the rush between the stones.

## What each linked slider moves

- **Breaks, clean snap to slow crunch**: the percent chance that a break is a crunch. A clean break is one sharp crack with the stick's own ring. A crunch splinters into 5 to 44 small cracks, spread over 22 ms (glue) or 75 ms (a stick) of game time, lower and in bursts.
- **Paper, clean snap to slow rip**: the percent chance that a seam rips. A rip is about 60 clicks over 130 ms of game time.
- **Air, calm to gusty**: how far the wind's loudness and pitch swing, and how much the paper comes in breaths.
- **Paper, soft to crisp**: many faint clicks and a dull flutter, or fewer loud clicks and a bright one.
- **Blades, soft hum to hard chop**: how sharp each blade's push is, how loud it is against the rush of the air, and how deep the rush pulses.
- **Engines, in step to apart**: how far the engines' speeds part and wander, so how they beat.
- **Rubber and frame, quiet to rattle**: the band's knots, and how much the hull hums.
- **Size, brook to river**: the bubbles' size and number, the rush, the low rumble, and the stream's width in the picture.
- **Water, rush to babble**: the bubbles against the rush.
- **Time** and **Pitch** have two ends each: at the slowest time and at normal time. The pitch follows the clock between them. **Tone** moves one panel's pitch.

## Known limits

- The slow motion here holds for 3 s of real time after the hit's burst. The game holds it for its impact time (20 s to start).
- The recorded flight's flex draws 3 times as large as it is.
- In the small plane's run one flap (square 247) spins on its hinge without end after the plane lies still. It is a fault of the step, not of the crash. `pack.js` holds such a flap still.
- The sound follows a recorded run. In the game the breaks come live from the GPU's answers (`proc/hear.js`), so the first sound comes some two frames later than here.
