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
6. **Birds** (lab 5, Tony, 2026-12-25: "We need a bunch of birdcalls."): one button for each bird of the game (spec 12.1). A tap plays its first call and shows the name, and the next tap plays its other call. "A wave" lets the attackers call by turns.
7. **Fire** ("And we need fire noise."): one sound from a campfire of matches to one wing on fire and a whole plane on fire.
8. **Night** ("crickets.and frogs"): the crickets and the frogs, each with a switch to hear it alone. It is calm since lab 6. Tony, 2026-12-25: "The night has way too much going on. The not battle guns blazing part is peaceful zen flying."

The Everything panel has "Birds attack" (with the battle theme), "Fire" and "Night", and a volume for each of the three. **The game has these three since build 236** (Tony, 2026-12-25: "Quietly though. Barely below the music, blended witht the props. Birds are a little louder."). The crickets and the frogs sing at night. The calls and the fire wait for the birds and the fires. The starts are his numbers of 2026-12-25, except "How busy" and the three whole volumes, which are Claude's for his words.

## Files

- `harvest_crash.js`: runs the nose drop one time on the CPU step with the air, and keeps each slot's places and breaks. 3 s of game time took 180 s (small) and 295 s (large) on Claude's machine.
- `harvest_flight.js`: runs the glide the same way, 18 s of game time in 391 s and 360 s.
- `pack.js`: makes `data/lab.bin` (1 MB) of the raw runs, with the motor's own numbers for 1 to 5 engines.
- `../proc/sound.js`: the generator. This page, `check.js` and the game run the same text. Its host gives it each frame's clock and state as one row of numbers (`pack`, `read`), and the breaks (`events`). Its `GROUPS` is the list of sliders for this page and for the game's options.
- `../proc/speaker.js`: the sound thread, at 32000 samples a second, with the measure of its CPU time.
- `../proc/wild.js`: the birds, the fire and the night. It is a part of the generator, and `proc/sound.js` makes it where a page holds the file. With the three off, the samples are the same as without it, bit for bit.
- `scene.js`: the clock with its slow motion, and what each panel tells the sound. `view.js`: the picture (WebGL2). `page.js`: the controls and the perf monitor.
- `check.js`: renders each panel in node, writes WAV files and prints levels and CPU times.
- `check_wild.js`: renders each bird, the fire and the night in node, measures the sound that comes out, holds it against the published figures below, checks that the calm night stays calm, and prints CPU times.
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

## The birds, the fire and the night

`node soundlab/check_wild.js` measures the rendered sound. Nobody has compared it with a recording: the figures are published ones.

| Sound | Made here | Published | Source |
|---|---|---|---|
| Merlin, attack chatter | top of the pitch 2.19 kHz, climbs 12 kHz/s, 2.3 s | 2.23 kHz, 11 kHz/s, up to 4 s | [falcon calls, Sci Rep 2023](https://www.nature.com/articles/s41598-023-27716-y), [All About Birds](https://allaboutbirds.org/guide/Merlin/sounds) |
| Falcon, attack kaks | 1.23 kHz, climbs 3.4 kHz/s | 1.23 kHz, 4.0 kHz/s | the same study |
| Raven, croak | 0.30 s, 0.30 s apart, 448 Hz | 0.32 s, 0.3 s apart, 448 Hz (defensive), about 600 Hz (food calls) | [long calls](https://pmc.ncbi.nlm.nih.gov/articles/PMC4907634), [defensive calls](https://link.springer.com/article/10.1186/s12983-017-0244-7), [food calls](https://link.springer.com/article/10.1186/s12983-018-0255-z) |
| Crow, caws | about 600 Hz in the mean, loudest near 1.6 kHz, 0.26 s, 4 in a row | 604 Hz, 1.4 to 1.6 kHz, 0.19 to 0.36 s, 2 to 5 | [caw study](https://pmc.ncbi.nlm.nih.gov/articles/PMC4237024) |
| Starlings, flock | loudest at 2.5 kHz, single notes and pairs 70 ms apart | 2.2 to 4.1 kHz, pairs 70 ms apart | [The calls of the starling, 1968](https://pub.dof.dk/artikler/1113/download/doft-62-1968-205-230-the-calls-of-the-starling-sturnus-vulgaris) |
| Eagle, film scream | 2.3 s, hoarse, falls to 0.7 of its first pitch | the red-tailed hawk's: 2 to 3 s, hoarse, high and then falling | [red-tailed hawk](https://en.wikipedia.org/wiki/Red-tailed_hawk), [what films use](https://centerofthewest.org/2022/12/14/calls-eagles-sounds-descriptions/) |
| Snowy tree cricket, 25 C | 2.85 kHz, 2.85 chirps/s, 8 pulses at 52/s | 2.7 to 2.9 kHz, 2.8 to 3.1, 8 or 5 at 52/s | [Singing Insects of North America](https://orthsoc.org/sina/585a.htm) |
| Field cricket | 4.8 kHz, 4 pulses 39 ms apart | 4.9 kHz, 4 pulses, 23 ms on and 16 ms off | [cricket song study](https://pmc.ncbi.nlm.nih.gov/articles/PMC3971149) |
| Pacific tree frog, "ribbit" | 225 ms, 91 pulses/s, 2.27 kHz | 232 ms, 86 to 91 pulses/s, 2.26 kHz | [tree frog calls](https://pmc.ncbi.nlm.nih.gov/articles/PMC8259394/) |
| Spring peeper | 2.85 kHz | 2.9 kHz, about 155 ms | [Hanna 2014](https://www.cs.mun.ca/~dwilson/download/hanna-et-al-2014.pdf) |
| Bullfrog | loudest harmonic at 220 Hz, 0.77 s | the second of 90 to 135 Hz, 0.7 s | [Bee 2004](https://www.esf.edu/biology/faculty/documents/Bee2004territorialbullfrogsacousticsignals.pdf) |
| Flames | fall with the pitch to the power -2.2, puff 6 times a second at 6 cm and 1.5 at 1.2 m | -2.1 to -3.4, 1.5 / root of the width in m | [fire sound, Cornell 2011](https://research.cs.cornell.edu/Sound/fire/FireSound2011.pdf), [flame puffing](https://arxiv.org/pdf/1803.10400) |

Claude's own numbers, with no published figure found: the golden eagle's real yelps, the merlin's chips, the falcon's wail, the raven's knocking, the crow's rattle, how many notes a second the falcons make, how many crackles a second a fire makes, and every volume.

**The calm night.** The animals take turns: one cricket sings for 4 to 8 s, softly at first and softly at the end, or one frog calls a few times from the far bank. Then nobody sings for some seconds. At the start value nobody sings for 44% of the time, and a quiet spell lasts 4.4 s in the middle case. With lab 5 at Tony's numbers there was no quiet at all: the crickets sang for 99% of the time and the frogs for 93%, even with "How many" at its lowest. The whole night is 14 dB softer in the mean. Each single animal still keeps its published pitch and rhythm.

**How the game starts a call**: an event of five numbers goes to the sound thread: the game time, the call's number, the bird's place (0 to 7), its loudness and a dice from 0 to 1. `FBF.wild.CALL.merlin[0]` is the merlin's attack chatter, `[1]` its chips, and `raven`, `falcon`, `starlings`, `eagle` and `crow` work the same way. Each frame's row (`FBF.wild.pack`) gives where each place is, left to right and in meters, so a call moves with its bird, and it opens the birds, the fire (with its size from 0 to 1) and the night. `soundlab/scene.js` (`cry` and `wild`) shows both, and `FBF.speaker.send` takes them as its last two arguments. In the game `proc/hear.js` does this: its `call`, `move` and `burn` take a place in the world.

**CPU**, in node on Claude's computer, ms for a 16.7 ms frame: one bird 0.01 to 0.03, a wave of six birds 0.05, a campfire 0.02, a plane on fire 0.02, the night 0.015. Flight, five props and the river take 0.08 without them, and 0.15 with a wave, a burning plane and the night at once. A part that is off costs nothing. On Tony's phone, with lab 5 and Measure: a wave of birds 0.05, a plane on fire 0.06, the night 0.06, everything in the large crash 0.29 without the three and 0.36 with them. The live sound thread showed 1.42 there.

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
- **Voice, clear to hoarse** (birds): how unsteady the pitch is, how deep it beats, and the share of noise in it.
- **Mood, calm to frantic** (birds): how fast the notes follow, how many there are, and a little pitch and hoarseness.
- **Distance, near to far down the valley** (birds): the loudness, the high part that the air and the leaves take away, and the echo from the valley's sides.
- **Crackle, small ticks to loud pops** (fire): how loud the rare pops are against the many ticks.
- **Wood, dry to wet** (fire): fewer and duller crackles, and more hiss.
- **Flames, steady to lapping** (fire): how deep the flames puff.
- **Night, cool and slow to warm and fast**: the air's temperature, from 10 to 30 C. The crickets' chirps follow Dolbear's law, and their pulses and the tree crickets' pitch go with them.
- **How busy, nearly silent to a chorus** (night): how long the quiet lasts between two singers, how many may sing at the same time, how long a phrase is, how far away they sit, and how loud the far ones are. Up to 36% only one animal sings at a time.
- **Frogs, high peepers to low bullfrogs** (night): which frogs sit at the stream, with the ribbit in the middle.
- **Time** and **Pitch** have two ends each: at the slowest time and at normal time. The pitch follows the clock between them. **Tone** moves one panel's pitch.

## Known limits

- The slow motion here holds for 3 s of real time after the hit's burst. The game holds it for its impact time (20 s to start).
- The recorded flight's flex draws 3 times as large as it is.
- In the small plane's run one flap (square 247) spins on its hinge without end after the plane lies still. It is a fault of the step, not of the crash. `pack.js` holds such a flap still.
- The sound follows a recorded run. In the game the breaks come live from the GPU's answers (`proc/hear.js`), so the first sound comes some two frames later than here.
