# The brush lab

One page that draws a recording of the game in the final look, so the brush and its GPU cost can be settled apart from the game. The game itself is drawn with this brush since build 256 (`render/README.md`).

Live: `brushlab/` on the game's site. Tony, 2026-12-25: "Let's actually just bake a frame/recording from the game and start drawing it for now. [...] We will donit Inna subfolder and then apply to the main build later."

## What is in it

| File | What it does |
|---|---|
| `record.js` | Runs the game's own CPU step with the air over the game's own valley, and keeps what the renderer reads: each joint's place and turn, each stick's and square's marks, the loose paper |
| `pack.js` | Packs the raw takes into `data/tape.bin` |
| `tape.js` | Stands in for the particle engine: it fills the engine's buffers (`pos`, `old`, `trn`, `mrk`, `pap` and the fixed tables) for any moment of a take |
| `render/brush.wgsl`, `render/brush.js` | **The brush.** The game's own since build 256, as the three rows below |
| `render/steps.js` | **The painter's steps**: their order, their prices, and what a picture has time for |
| `render/land.wgsl`, `render/land.js` | **The painted land, its sky, its light and its stipple** |
| `render/rocks.js`, `render/rocks.wgsl` | The rocks in the stream, on its banks and along the road, in groups from the valley's own seed. They are paint alone: the step knows none, so the plane flies through them |
| `view.js`, `lab.js`, `page.js`, `shell.html` | The camera, the run with its GPU timing, the buttons, the page |
| `build.py` | Writes `index.html` |

## The painter's steps

Tony, 2026-12-25: "Remember we are sposed to do a bunch of steps and see ham uch we get drawn, not bog down. Then it's all priorities." So the painter works in small steps, by priority, and stops when the picture's time is up. What it painted stays, and the next picture adds more. A busy moment shows less detail, and it never slows the game. That is the spec's own rule (`docs/FBF_spec.md` 5.4): "the world flow is simple gen (far) then details passes as resources are available".

Tony's order, 2026-12-25 ("Yes, that order"):

1. **The plane:** its strokes, props and shadow, in every picture.
2. **The flight path:** the trunks, limbs and ground that the plane can hit.
3. **The land's lines:** cliffs, river and road.
4. **The large paint:** the washes and the far trees.
5. **The fine detail:** stipple, twigs, leaves and sky.

- **What must not come and go** takes `keep` in `steps.js` (the trees, `forestlab/README.md`, "What comes in stays"): the time decides what begins, and what has begun stays.
- `ORDER` in `steps.js` is that list. Each step has a price: the ms that it took on Tony's phone. The prices are Claude's reading of his runs.
- `ready` in `land.js` asks for the steps in that order. `must` is for what every picture has, whatever its time: the plane, the ground that is there with the land's lines, the far trees' strokes, and the nearest trunks. `take` gives as many as the time still allows. `some` is for what each picture needs again (lines, trees, leaves): the near ones come first. Their share goes up slowly, so nothing flickers, and it comes down to what the time allows within 4 pictures. Nothing else is sure of its place, so the time is a hard limit (Tony, 2026-12-26, on brush game 1: "Feels choppy near trees.").
- A line or a dab costs what it covers of the screen (`COVER`), not only what it is. A leaf beside the plane covers a thousand times what one far off covers.
- The GPU's own clock says what a picture really took, and that sets what a price is worth on this phone at this moment (`saw`). A price goes up only while pictures come late, because a phone slows its GPU's clock down when there is little to do.
- **No step waits for good.** On Tony's phone lab 9 never completed the painting with 3 or 5 ms a picture: the first steps come back in every picture, and they took all of the time. So each picture puts a little time aside (`TURN`), and that goes to the paint that has waited longest: the strips of the washes, then the stipple, then the sky. Crowns, twigs and leaves need new work in every picture, so they wait until there is time for them. With little time the painting is complete later, and it is always complete.
- The time for a picture is 5 ms here and 10 ms on the forest page. Both are Claude's numbers until the physics' own share is known.
- **What stays:** the washes and the sky (next section) and the stipple's points. At a new place nothing is there yet, so the painting starts from white paper: the plane, the lines, the washes from near to far with a wet edge, the stipple, the sky. By the prices above it is complete after 3 pictures with 8 ms, 5 or 6 with 5 ms, and 34 to 39 with 3 ms. That is quick, so the lab's Time slider slows the painting of a new place down too: at 5% it takes about 1.5 seconds at 60 pictures a second.

## How the brush works

`brush.js` groups the plane once per shape: which squares make one surface, where its outline runs, which sticks lie in one line. Then three kernels run before each picture: `loadC` reads each stick's bends (its load as a share of what breaks it, by the step's own limits, and its shake), `paperB` each square's corners, and `strokeC` writes the strokes. One draw call paints them. The points come from `render/draw.wgsl`'s own `stickEnds` and `paperOf`, so the brush and the plain drawing stand on the same places.

- An outline runs where a surface ends, where a square is gone, and where the surface turns away from the eye. Tony, 2026-12-25: "The plane major solids should look more like they're drawn as a continuous line around, starting and ending at a corner or broad side where the brushwork blends." So the largest surface takes its whole border as one stroke, a smaller one takes what is left of its own, and a stroke that comes round to its start runs on past that corner and lifts off there. The slit beside a flap and a fin's foot inside its hull get no line. Each line stands just outside its edge, so its own paper hides none of it.
- **The stroke** (`brush` in `brush.wgsl`) is the same for the plane, the props and the land: the tip goes down at a slant and presses, the line runs thinner between the corners, and at the end it thins to one side while the bristles part. A line across the picture is thinner than one down it.
- **The props:** an S in its circle while they turn. At rest each half of the S is a blade, filled, in tan wood (`fsR`). Tony, 2026-12-25: "The prop should be a little less twisted and more round with red tips." and then "The blade needs to straighten some more.  Just make it straight." So a blade at rest is a straight round paddle, and its last fifth is red. A prop that turns keeps its S, whose halves bend over 2.1 rad (`W.bow` in `brush.js`), and as it slows down they straighten into the blades. Tony, 2026-12-25: "Black prop outline, a hint of red just inside it. Transparent 40% prop draws when running." So its circle is a stroke of ink with a thin soft red line inside it, and 40% of what is behind the S shows through (`SEE`). That the 40% is for the S and not for the ring is Claude's reading. `vsR` draws a prop on its joint, with each blade whole or broken off, or one loose blade at any place and turn that it is told.
- A rib under paper shows only by its load: nothing in calm flight, then black, then red.
- A stick in the open is brown with a colored head, then orange, then red.
- **A force line fades in.** Tony, 2026-12-25: "The force lines on wings and stuff need a half second fade on, so that chatter doesn't appear." `loadC` keeps a slow load for each end of a stick (`slowly`): it takes half a second of the player's time (`W.fade`) to come up to the real load, and a fifth of that to fall. The line follows it softly. In the recorded flight no line's ink jumps by more than 15% from one picture to the next, where 46,000 a second did before. A broken stick shows at once.
- The shake parts a line into shorter strokes at fixed places, so no cut slides along it.
- **What counts as shake** (`SPAN` in `brush.js`, `loadC`): how fast a stick's glue bends, read over the time of the steps that bent it and over a sixtieth of a second of the game at the least. Up to lab 13 it was the bend of a whole step over the game time of one picture. On Tony's phone near a tree a step comes only in every few pictures, and in a hit's slow motion too, so a hit read as several times its shake and every line of the plane fell to pieces. Tony, 2026-12-26: "Our lines are dropping to wierd particle stuff on impact."
- **A short piece is still a stroke** (`shaken` in `brush.wgsl`): it presses at its start and lifts off at its end, and none is shorter than 15 cm. Up to lab 13 they went down to 4 cm, with square ends. The 15 cm are Claude's number.
- Each stroke has its own place in the buffer, so their order never changes and nothing flickers.

## The high flight

Tony, 2026-12-25: "give us a high up flight render over the valley like this", with an ink wash picture (a river between dark cliffs, mist, a red sun). Then, on the first version, with a blue sketch over it: "As you go higher more color fades in. The screenshot should be a habdfull of fades and colors blotched between the lines I've shown in blue. They are very rough sketch lines highlighting the major lines of the world. The fill of those is more traditional watercolor wash look." and "Make it look like a brush drawn landscape in few strokes."

The plane is the recorded flight, played over and over (its end blends into its start) and carried down the game's own valley from station 5120 m to 6900 m. It starts about 27 m over the river and climbs for 300 m of the way to a little over the rim.

- `land.js` draws the ground's own rows (`proc/ground.js`, from build 409 on; before, it laid rows of its own): the floor, each wall at 49 heights, and the desert behind the rim. The step's mesh, the trees and the rocks stand on the same triangles. A row stands each 4 m, 2.4 km ahead and as far behind, in a ring on the GPU (up to build 380 the land ended 208 m behind; Tony, 2026-12-30: "right now the nothing chases us. That is undesirable, we will fly back up the valley maybe, and planes turn a lot."). The valley's first row is `FIRST` in `land.js`. Near rows draw each 4 m, far ones each 8 and 16 m. At 8 m/s two new rows a second join, so the endless valley costs the CPU next to nothing. Each row is evened out with the rows round it, so the edges flow. Before a coarser part begins, the points that will not draw there go over to where it lies, and take their paint along (`ptAt`). The pieces that lie behind a canyon's walls do not draw (`veil`, `hidden`; build 409).
- **The major lines** (`vsLn`) are twelve smooth curves: on each side the inner gorge's rim, two cliffs' tops and the valley's rim, then the stream's banks and the road's sides. A line is as strong as its edge is sharp, so it goes where a cliff ends. One stroke after the other runs along it, each over the dry end of the last.
- **The river's water** (`waterOn`). Tony, 2026-12-26: "The river needs some love." Up to then it was a grey band near the ground, and its blue came only with the height. Now it is one blue wash from bank to bank at every height, a quarter strong near the ground and half strong high up (Claude's numbers). It is darker along the banks, with a dried rim, soft streaks down the stream, and bare paper where the light lies on it. Under crowns it goes a little green, and it has no edge and no rim there: only some color winds on. The banks' strokes are 21 m long and leave off in places. The waves are deep blue or white, and one or two shorter ones run beside each.
- **The river's wiggles** (`vsWv`). Tony, 2026-12-25: "Add some wiggles to the river that follow the stroke rule and the river." and then "The river marks should wiggle." Their waves go along with the water and change their shape slowly on the way. They are short wavy strokes of thin ink between the banks. Each follows the stream through its bends and is drawn by the same brush as every line. They lie on the water, also with the still strokes, and drift down the valley at 0.3 m/s, which is Claude's pick. Up to build 407 they drifted at 0.7 m/s, their waves ran down them eight times as fast, and the still strokes took them along with the camera (Tony, 2026-12-31: "It's a lazy stream, not racing worms on a track."). There are seven sizes, each twice the last, and a size shows where its strokes are 70 to 600 px long. `wiggles` in `land.js` picks the ones that the picture shows, so the GPU draws no others. They end under a bridge.
- **The outlines** (`vsHu`) stand where the land turns away from the eye: the land's far side draws once more in ink, pushed out by a stroke's width.
- **The river's water** (`waterOn`, `streamAt`, `flowAt`; build 409). Tony, 2026-12-31: "close up its like a bowl but near it looks flat. Give it some water flowing shape to it". Up to build 408 both banks had the same broad dark rim, as a bowl has, and from farther off it was under a px wide. Now the deep blue lies under the outer bank of each bend, the inside is pale, and long pulls run with the current, close together at the outer bank. The large pulls hang on the station and the share of the stream's width alone, so they are the same from any distance, and finer ones come in between near the eye. The stream's middle comes from four rows round the place, so its banks are smooth far off too.
- **The washes** (`fsVl`) are thin layers of paint over white paper (`mixPaint`: each paint takes its part of the light). A dark one starts under each line and fades out below it. Between the lines lie one soft wash and one with a wet edge. Along a line the paper stays bare. Each wash's place comes from the station and the way along the ground (the way across plus the way up, so it hangs on the place alone), so the paint holds to the land, and its size follows the distance in steps that blend.
- **Color comes with the height** (`RISE` in `land.js`): grey ink up to 22 m over the floor, then the green and the ochre, and last the warm reds, all there at 92 m. **Blue is the river's.** Tony, 2026-12-25: "Too much blue off the river." So the land's shadows and the dark under its lines are grey ink with green, ochre and rust in it. Only the far haze keeps a little blue. The two heights are Claude's numbers.
- **The washes have a picture of their own**, half as wide and half as high as the screen (`WASH` in `land.js`). Soft paint loses nothing by it. The outlines, the lines, the stipple, the lines under the clouds and the plane stay at full size. From lab 13 on they are also laid on the land at that size (`wash` in `land.js`): one pass paints the land and the sky as the picture shows them, with the plane's shadow and the far crowns, and the picture itself takes that as it is (`fsBk`) and then draws the land's depth alone. Up to lab 12 each px of the picture looked its paint up by itself, four times as many. That picture's alpha says how much of the land's ink shows through the crowns (`laidAt`).
- **That picture stays** (`keys` in `land.js`, `keyAt` in `land.wgsl`). Up to lab 8 all of it was painted anew for each picture. But the washes lie on the ground. So now it is eight strips, a strip is a step, and they get painted for the place where the eye is about to be. When the eight are done they show, until the next eight are. Each point of the land looks up its own paint there, so the paint moves with the land to the px. The plane's shadow moves by itself, so it is laid on in each picture (`fsLa`).
- **One set goes over into the next** (from lab 12 on). There are three sets: one goes out, one comes in, and the third is painted. Up to lab 11 the new set took the place of the old one at once, some 7 times a second. Tony, 2026-12-25, 23:44: "The washes are out of step funny. They jank along." On a steady flight the change from picture to picture was 4 times as large as usual right there. Now it stays even, also in a turn.
- **A set stays as long as the ground can carry it** (`span`, from lab 13 on). Tony, 2026-12-26, 00:09: "Can't you just move and scale those washes kinda? They attach to the ground the washes." Up to lab 12 a picture painted a strip or two all the time. Now the next set comes only when the nearest ground has grown by 0.4 of its painted size, when the view is about to leave it, when the light or the colors have moved on, or after 90 pictures. At 4 m and 7 m/s that is some 25 pictures, at 10 m 44, and from 30 m up 78. A new set goes over the old one within 12 pictures. The sun's disc moves on all the time, so it is no part of the paint that stays (`sunOn`).
- **A set looks to where the turn goes** (`later`, `room` and `lasts` in `land.js`, from build @BUILD@ on). Tony, 2026-12-30: "We need predictive draw for the world renderer when hard turning is initiated, so that the fade in after fast rotation is minimized." The camera comes after the plane's course by about a second, so the page knows where it will look: `ahead` in `proc/rig.js` gives how far it goes round in the next t seconds, from the spring, the plane's own turn, a crash's move and the finger, and `ahead` in `proc/nav.js` gives the eye's place too. In a hard turn it is right within 2 degrees half a second on. Up to build 380 a set reached 1.4 times as far as the picture at the most and showed for as long as the view turned by 0.3 of its width: 4 to 8 pictures in a hard turn, less than eight strips take. So the border's paint ran on, and white paper came in at the side that the plane turned to. Now a set looks to the middle of the way that the eye turns while it shows, and it reaches as far to the sides as that needs, for 20 pictures at the least (`SHORT`) or as many as fit into 3 times the picture's width (`MOST`). It has the same px, so it costs the same, and it is coarser only while the view turns. A set under way that will not hold what the eye sees when it comes in begins again at once (`K.bad`).
- When the view turns fast, the next picture reaches farther past the screen's sides. Where the paint does not reach yet, the border's paint runs on, and farther out the paper is white.
- **Only the land in view is drawn.** Each row is cut into pieces with their own bounds (`L.B`), and `pieces` leaves out those outside the picture. All pieces draw as instances of three patterns, so the land takes 3 draw calls and not 20 to 30, and a whole picture 23 to 26 and not 91. From 190 m on every second column draws and from 990 m on every fourth (`pieceAt` in `land.wgsl`), but the edges always do.
- The mist is bare paper. It lies on the floor and thins upward, in banks.
- The far hills are painted on the sky. Nothing in the world stands there.
- The view is the lab's: 21 degrees over the plane, 2.5 times the following cam's distance, looking 300 m down the valley.

## The rocks and the road

Tony, 2026-12-25, 23:30: "Rocks for the stream and edge and road edge.  Road details." The rocks stand on the land as its rows paint it (`floor` in `land.js`). Every picture has all rocks of its list, whatever its time (lab 17): up to then the far ones came and went. The last quarter of a full list gets smaller toward its end, so none jumps in. Water lines go round those in the stream. The road has two edges and two wheel tracks.

Tony, 2026-12-26: "No stipple on river or road. Road detail strokes should be fixed, and road/ruver strokes should not draw where tge treeshide it.  It's fine if a little color of the stream winds under the trees, but no/few hard lines through tree cover."

- **No stipple** lies on the stream or on the road, nor within 12 cm of them (`stipC` in `land.wgsl`). The plane's soft shadow still falls on both. Up to lab 15 the road had grass and gravel in points.
- **The road's strokes lie on the road.** With the still strokes they hung on the camera, so the breaks in the wheel tracks slid along the road. Its edges lie still too, or the two would slide past each other (Claude's reading). The river's waves and its banks still hang on the camera.
- **They end at a crown** (`crowned` in `forestlab/paint.wgsl`): the strokes of the river and the road, their rocks and the water's lines. The brush lab has no trees, so nothing hides there.

## The light

Tony, 2026-12-25: "that was a pretty good dark to light transition sunrise kinda. Let's make that intentional and do like a shadow line as the sun rolls around the valley end every 10 minutes."

- **The sun** (`SUN` in `lab.js`) rolls from one side of the valley's end to the other in 10 minutes: 40 degrees to each side, from 4.5 degrees under the horizon up to 6 degrees and down again. The angles are Claude's numbers. It turns with the look down the valley, so it stays at the valley's end in every bend.
- **The seasons** (`seasons`): the grass and the sands go from blossom time to summer, gold and rust in autumn, and mostly bare paper in winter. The season button in both labs shows them. Tony, 2026-12-25: "The dart phase will start in cherry blossoms then whatever time we land on rolls." The colors after spring are Claude's pick, and `H.season` takes the number.
- **The shadow line** (`litAt`): each row of the valley casts the shadow of its own four edges on the sun's side. So the line comes down the far wall, crosses the floor and goes up the other wall, as on a sundial. The bends of the valley move it too. In the shadow lies a thin wash of grey ink, darkest along the line. Just outside it the light is warm.
- **The plane's own shadow** has a light of its own that stands still (`LAMP` in `render/render.js`, so the game has it too, from build 237 on). Tony, 2026-12-25: "Take away the sky travel moving light point for the plane shadow strokes, so it's a cleaner height indicator. Put it behind the camera." and, on the sun in front: "Keep it ahead". It stands behind the plane's heading, 5 degrees to its left as the following cam does, and 45 degrees up. So the shadow lies straight under the plane on the screen, as far ahead of it on the ground as the plane is high. It hangs on the heading, so a crash's swing of the camera does not move it (Tony, 2026-12-24: "it's wierd on the camera"). The high flight's view stands lower, so the light stands 29 degrees up there.
- In the game the sun and the moon still cross the sky as at build 216. The painted sun at the valley's end replaces them when the brush goes in.

## Close to the ground

Tony, 2026-12-25: "Close to the ground, to preserve the white primary, it should be more stipple point with the close geometry on strokes."

- Within about 35 m the paper stays white, and the washes come in with the distance. The road, the stream and the plane are strokes.
- **The stipple** (`stipC`, `vsDt`) is up to 24,000 points and blades of grass. Each belongs to a cell of a grid on the ground, so it holds to the ground and never slides. There is a grid for each size of cell, each twice the last. A point shows where the ground is dark enough for its own number and where its grid's cells come out at the right size on the screen. So points come and go one by one. A quarter of the tiles is worked out anew when the nearest ground has grown by 8% or the view has turned by 6% (`NEWER`, `ASIDE`), and not in each picture. In a turn a quarter reaches farther on the side that the view turns to, by as much as it turns until the quarter's next time, so it holds for 8 pictures (`WAIT`, from build @BUILD@ on). And when the ground's mesh moves on under the plane, each 4 m, all four quarters are worked out at once: the mesh's heights are not the rows' to the hair, so it covered the points that lay on the rows, and the stipple there was gone for up to 10 pictures. The darkness comes from slow blotches, the foot of a wall, the banks, the road's sides, the valley's shadow, its line, and the plane's own shadow.
- The stipple's grids are cut into tiles of 8 x 8 cells, and `grids` sends the GPU only the tiles that lie in view. They go in four sets, and a set is a step (`L.sets`). A picture works out one or two of them. The points stand on the ground, so the others stay right.
- Under the plane the game's own ground mesh draws, with the triangles that the wheels touch. `ground` in `land.js` gives it each point once, where the game's drawing has six. It looks up its paint as the rest of the land does.

## The paper and the still strokes

- **No grain on the screen.** Tony, 2026-12-25: "The paper grain feels like a dirty screen kinda." Up to lab 4 one grain lay still over the whole picture while the world moved under it. Now white paper is clean, a stroke's grain is its own bristles, and a wash's pigment (`grainOn`) lies on the ground with the wash. `grainAt` gives a flat 0.5 and stays only for the forest's paint, which still asks for it.
- **Still strokes**, a button. Tony, 2026-12-25: "Make a setting, I wanna try brush stokes that anchor with the camera instead of the ground, so it's more of a static painting of a scene morphing than flying through a painted landscape." With it on, a brush stroke of the land keeps its place before the eye: where it starts and lifts off, and its bristles (`hang` in `land.wgsl`, `H.still` in `land.js`). Everything else stays on the ground in both ways. Tony, 2026-12-25: "The stipple, still strokes means strokes, the stipple stays still with the ground. Same for washes when high." Tony, 2026-12-25: "Keep both as a setting", and after lab 9: "Use still stokes mode, the other will go in options when we deploy to main." So it is on at the start, here and on the forest page. Strokes on the ground is the other choice, in the game's options, as the one setting that the brush brings.

## The broken blades

Tony, 2026-12-25: "The props when off will go in the physics engine and stop against the ground break off, ect, and we will shoot that piece out when a prop breaks for the prop blade visual to draw on. A single prop blade is a curve of the S as now. Just filled and made from tan woor." The physics is not here. `blades` in `lab.js` stands in for it: a stopped blade whose tip is in the ground breaks off there, flies, falls and comes to lie. In the game the particle engine gives those places, and `X.prop` takes them: 16 numbers a prop or a loose blade.

## The wheels, the crane and the webs

They come from the buffers that the game fills for its own drawing (`render.js`'s `wheels`, `crane` and `ghosts`), so in the main build nothing new has to be sent.

- **A leg's wheel** is a ring of ink round a hub, on clean paper that hides what lies behind it. Its wire is a thin line of ink, and no longer a brown stick with a colored head.
- **A hamster's wheel** is open and in greys (Tony, 2026-12-18: "in grey hues"): a rim, a fine ring, eight spokes, a hub, and rungs across. It turns while he winds that band. While he winds fast it shakes, and its strokes part as every shaken line's do. The last number of a wheel's third vec4 (`x.w` in `vsWh`) says how much it shakes: the lab gives 0.32. `proc/main.js`'s `wheelPut` has to write it when the brush goes in.
- **Only what is on the plane goes through the GPU** (`shape` in `brush.js`, `its` in `brush.wgsl`, from lab 13 on). The start plane has 393 sticks and 130 paper squares. The engine keeps room for 2,246 and 770, and up to lab 12 the kernels and the strokes went through all of them: 7,610 strokes, of which 276 showed. Now it is 1,325.
- **The crane** is brown, one stroke a stick, and the newest one grows. Its string and **the webs** are a fine line of ink in a strip of clean paper, so they show on the white and over the sticks. A strand comes in loose, flows in the wind and draws tight as its strength grows (Tony's spec of Nov 27: they flow until they are tight).
- **The legs that are not there yet**, while the float carries the plane, are pale dry strokes with a pale ring for each wheel.
- `ribbon` in `brush.wgsl` paints all of these lines and the plane's own. The kinds have their numbers at the top of that file. The wheels stand on `draw.wgsl`'s own places (`wheelAt`).

**Repair**, the fifth scene, shows them. The crane is the game's own (`proc/crane.js`), beside the wreck of the recorded crash. The moves are a stand-in (`mend` in `lab.js`): the crane grows, its string takes hold, the plane comes up into its shape, and it sets down where the float holds it, with a web along each damaged stick. In the game the physics and the spider do that.

## Not in it yet

The birds, the sticks that the spider lays across bare squares (build 221), the one crease that travels over the plane, the house by the start, the moon.

## Measure

The button draws three scenes into a hidden picture and times them on the GPU. Nine ways of drawing come round 12 times, each time in a new order, with two pictures to warm up and eight timed ones a turn. A row is the middle of its turns, and the number in brackets is how far the middle half of them lies apart. The parts are a ladder: empty pictures first, then one part more on each step, so the steps add up to the whole brush. There the painter has no limit.

Then the painter starts from white paper with 3, 5 and 8 ms a picture. The rows say after how many pictures the painting is complete (it looks at up to 400), how many steps a picture has then, and what it takes.

Tony's phone (Galaxy S20 Ultra, 1080 x 2033), GPU ms a picture:

| | The game today | Lab 6 | Lab 7 | Lab 8 | Lab 9 | Lab 10 | Lab 10, the painter in 5 ms |
|---|---|---|---|---|---|---|---|
| High over the valley | 1.9 | 9.5 | 7.4 | 6.5 | 5.3 | 5.2 | 3.3 |
| In flight | 2.2 | 9.5 | 6.9 | 7.2 | 6.0 | 5.5 | 3.9 |
| After the crash | 2.5 | 7.9 | 5.9 | 6.7 | 5.6 | 5.8 | 3.5 |

The columns by lab are the ladder's last row: every step in each picture. The last column is the painter as the game would run it. From white paper it is complete after 5, 5 and 7 pictures with 5 ms, and after 39, 34 and 36 with 3 ms. A picture then takes 2.9 to 3.0 ms with 3 ms.

In lab 8 the washes and the sky were still the largest part (2.5, 2.3 and 2.2 ms), and the CPU took 1.8, 2.9 and 1.9 ms to give the GPU its orders. The river's wiggles and the stipple's grids took most of that. In lab 9 the CPU took 1.0 ms. The parts of lab 9 (high, flight, crash): the empty picture 0.75, 0.74 and 0.67 ms, the paint laid on the land 1.5, 1.6 and 1.5 ms, the strips 0.85, 0.7 and 0.7 ms, the stipple 0.6, 1.2 and 1.0 ms, the land's lines 0.6, 0.5 and 0.4 ms, the plane about 1 ms. So the largest part is the paint laid on the land. In lab 10 only the few pieces under the plane's shadow look for that shadow, and the paint laid on the land takes 1.4, 1.2 and 1.3 ms.

## In the main build

Since build 256 `render/hook.js` does this. `FBF.brush.draw` calls `FBF.render.draw` with a stand-in for the command encoder to get the camera's numbers. In the game that becomes a hook in `render/render.js`: its `draw` writes the camera, then paints plain or in brush. The small viewport needs its own bind groups. `brush.shape` runs again when the plane's form changes. The stick's count of builds goes into `glueShare2`. `loadC` takes a stick's length from the high and the low parts of its joints' places (`pgap`): at 5 km the high part alone is off by up to 0.25 mm, which reads as a broken joint. `FBF.land` needs the ground mesh and its heights each time it moves (`ready`'s `mesh`), and the camera's `vp` for what lies in view. `FBF.land.wash` runs before the main pass, in the same encoder. `FBF.steps` needs the time for the picture (what the physics leaves of the refresh) and the GPU's ms of a picture (`saw`). The world's scale goes in as `L.V.S`: `whereAt` turns the world's meters into the valley's own (the forest page found that fault).

## To make it again

From the repository's folder, about two minutes on four cores:

```
OUT=/tmp/raw node brushlab/record.js fly 8 fly8 8 &
OUT=/tmp/raw V=9 DIVE=42 HIGH=1.2 node brushlab/record.js crash 8 crash8 3 &
OUT=/tmp/raw node brushlab/record.js fly 0 fly0 8 & wait
node brushlab/pack.js /tmp/raw fly8 crash8 fly0
python3 -I brushlab/build.py
```
