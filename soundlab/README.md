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

The Everything panel has "Birds attack" (with the battle theme), "Fire" and "Night", and a volume for each of the three. **The game has these three since build 236** (Tony, 2026-12-25: "Quietly though. Barely below the music, blended witht the props. Birds are a little louder."). The crickets and the frogs sing at night. The merlin and the crow of the game call since build 238. The other calls and the fire wait for those birds and for fires. The starts are his numbers of 2026-12-25, except "How busy" and the three whole volumes, which are Claude's for his words.

9. **Weapons** (lab 8, Tony, 2026-12-25: "Next up is weapons."): the nine guns of the spec (13.6). A tap on a gun plays its load, its shot and its hit, and the next tap plays its next size: the slingshot has four, and the guns that grow have two. "Load", "Shot" and "Hit" play one of the three alone, and "Hit" goes from a bird to wood to the ground. "All nine" plays them in turn.

The Everything panel has "Guns": the crew winds, fires and hits, on two posts of the small plane or five of the large one, and all nine guns come by turns. With "Birds attack" it is a fight under the battle theme. **The game has these sounds since build 241** (Tony, 2026-12-25: "Put them in"), and they wait there for its first gun. Every start is Claude's.

## Files

- `harvest_crash.js`: runs the nose drop one time on the CPU step with the air, and keeps each slot's places and breaks. 3 s of game time took 180 s (small) and 295 s (large) on Claude's machine.
- `harvest_flight.js`: runs the glide the same way, 18 s of game time in 391 s and 360 s.
- `pack.js`: makes `data/lab.bin` (1 MB) of the raw runs, with the motor's own numbers for 1 to 5 engines.
- `../proc/sound.js`: the generator. This page, `check.js` and the game run the same text. Its host gives it each frame's clock and state as one row of numbers (`pack`, `read`), and the breaks (`events`). Its `GROUPS` is the list of sliders for this page and for the game's options.
- `../proc/speaker.js`: the sound thread, at 32000 samples a second, with the measure of its CPU time.
- `../proc/wild.js`: the birds, the fire and the night. It is a part of the generator, and `proc/sound.js` makes it where a page holds the file. With the three off, the samples are the same as without it, bit for bit.
- `../proc/arms.js`: the weapons. It is a part of the generator in the same way. With no gun at work, or without the file, the samples are the same, bit for bit.
- `guns.js`: the pictures of the nine guns, in some strokes each.
- `check_arms.js`: measures the pitches of the guns' parts, holds each size against the one before, measures the fight's loudness, and prints CPU times.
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

**How the game starts a call**: an event of five numbers goes to the sound thread: the game time, the call's number, the bird's place (0 to 7), its loudness and a dice from 0 to 1. `FBF.wild.CALL.merlin[0]` is the merlin's attack chatter, `[1]` its chips, and `raven`, `falcon`, `starlings`, `eagle` and `crow` work the same way. Each frame's row (`FBF.wild.pack`) gives where each place is, left to right and in meters, so a call moves with its bird, and it opens the birds, the fire (with its size from 0 to 1) and the night. `soundlab/scene.js` (`cry` and `wild`) shows both, and `FBF.speaker.send` takes them as its last two arguments. In the game `proc/hear.js` does this: its `call`, `move` and `burn` take a place in the world. The call number 0 ends the call of the bird at that place.

**CPU**, in node on Claude's computer, ms for a 16.7 ms frame: one bird 0.01 to 0.03, a wave of six birds 0.05, a campfire 0.02, a plane on fire 0.02, the night 0.015. Flight, five props and the river take 0.08 without them, and 0.15 with a wave, a burning plane and the night at once. A part that is off costs nothing. On Tony's phone, with lab 5 and Measure: a wave of birds 0.05, a plane on fire 0.06, the night 0.06, everything in the large crash 0.29 without the three and 0.36 with them. The live sound thread showed 1.42 there.

## The weapons

Every gun is junk, so each sound is built from what its junk does. `node soundlab/check_arms.js` measures the pitches that come out. **No published measurement of any of these guns was found, and nobody has compared them with a recording.** The table names the formula or the figure that a pitch comes from.

| Gun | What sounds | Pitch from | Made here |
|---|---|---|---|
| Slingshot | the seed packet crinkles, the band creaks back; it cracks, slaps the fork, and swings | the root of stress / density, over twice the length: 330 Hz for the game's own band | 344 Hz small, 51 Hz across the wing |
| Blowgun | the pin slides in, a breath; a puff, and the straw's note as the dart leaves | a tube closed at one end, c / 4 (L + 0.6 r): 936 Hz for 90 mm. [A bubble's burst in a gel](https://arxiv.org/pdf/0807.0094) follows the same kind of rule: wavelength 1.6 cm + 2.8 L | 938 Hz |
| Thimble catapult, pipe cannon | BBs pour in; the arm stops dead and the thimble rings. The cannon: 22 rounds go off in the pipe, and their brass rains down | the same tube rule for the pipe: 283 Hz for 300 mm | 281 Hz |
| Clothespin crossbow, mousetrap ballista | the engine winds the string, the jaws bite; they clap shut. The trap's bar cracks on its board | a free bar, 1.03 h / L^2 sqrt(E / rho): 3.6 kHz for half a clothespin | 3.75 kHz |
| Ratchet-wheel gatling, ball turret | a pawl falls from tooth to tooth; the wheel flicks a clip at each tooth, like a card in bicycle spokes | [one click for each of 32 spokes](https://physicsforums.com/threads/calculating-clicks-spoke-card-oscillations-and-rotational-motion.932914/post-5894567): 16 a second at half a turn | 17 a second |
| Match rocket, a rack | the match slides into its straw; the head scratches, flares, and leaves with a hiss; it bursts and crackles | [a jet is loudest at 0.2 speed / width](https://core.ac.uk/download/76995843.pdf): 3 kHz for 30 m/s out of 2 mm | the hiss starts at 3.3 kHz |
| Pen-spring mortar | the spring goes down coil by coil, the pen clicks; a boing and the barrel's pop; the capsule splits and its BBs rain | the root of stiffness / mass, over 2: 450 Hz | 445 Hz |
| Hot glue gun | the trigger, the soft stick; blup; splat, and strings | a drop that closes over its air climbs in pitch | climbs |
| Magnifying glass | a cloth squeaks, a click; a thin note and a sizzle; the feather crackles and catches | light makes no sound, so its shot is invented | |

Claude's own numbers, with no figure behind them: every loudness, how long each part lasts, the stiffness and the mass of the spring and the stress left in the band, how much lower a bigger gun is, and the hits on feathers, bark and turf.

A bigger size is lower and louder in every gun: 2 to 10 dB for each step. The fight on the large plane, the guns alone, measures -18.6 LUFS, and the battle theme about -21. The crew's fight leaves out the band across the wing, since the player fires that one.

**How the game starts a gun's sound**: `FBF.arms.say(list, t, gun, act, o)` puts one event of 11 numbers at the end of a list, and `FBF.speaker.send` takes the list as its last argument. `gun`: `FBF.arms.GUN.sling` and so on. `act`: `FBF.arms.ACT.load`, `.shot`, `.hit` or `.stop`. `o`: `size` (0 the smallest), `post` (the gun's own number on the plane), `pan` (-1 to 1), `dist` (m from the eye), `len` (s of game time: how long the winding takes, or how long a gatling or the lens holds), `on` (`FBF.arms.ON.bird`, `.wood` or `.ground`, for a hit) and `dice` (0 to 1). For the light slingshot that is one load as the critter starts to draw (`len: 1.2`), one shot as the BB leaves, and one hit where it lands. A shot ends its own gun's load, and a stop silences a gun that was lost. A page also lists `proc/arms.js` between `proc/sound.js` and `proc/speaker.js`. In the game `proc/hear.js` does all this: its `gun(name, act, post, x, y, z, o)` takes a place in the world, and it works out the side and the distance.

**CPU**, in node on Claude's computer, ms for a 16.7 ms frame: one gun 0.015 to 0.055 while it loads, fires and hits, the most for the rack of rockets. The large plane's cruise takes 0.085, with a wave of birds 0.14, and with the fight too 0.18. With birds, fire and night it takes 0.16, and with the fight too 0.21. With no gun at work it costs nothing. Measure on the page gives a phone's own times.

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
- **Bands, soft thwap to sharp snap** (weapons): the crack of a band that comes back, against its swing and the air that it pushes.
- **Wood and metal, dull knock to bright clack** (weapons): the pitch, the ring and the crack of every blow, the ratchets and the wheels.
- **Fire and air, thin fizz to big whoosh** (weapons): the low part and the length of the rockets' flare, their burst, and the pipe cannon's boom.
- **Hits, soft thud to hard crack** (weapons): the body under the feathers against the shot on the quill.
- **Time** and **Pitch** have two ends each: at the slowest time and at normal time. The pitch follows the clock between them. **Tone** moves one panel's pitch.

## Known limits

- The slow motion here holds for 3 s of real time after the hit's burst. The game holds it for its impact time (20 s to start).
- The recorded flight's flex draws 3 times as large as it is.
- In the small plane's run one flap (square 247) spins on its hinge without end after the plane lies still. It is a fault of the step, not of the crash. `pack.js` holds such a flap still.
- The sound follows a recorded run. In the game the breaks come live from the GPU's answers (`proc/hear.js`), so the first sound comes some two frames later than here.
