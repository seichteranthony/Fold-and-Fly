# The brush in the game

From build 256 on the game is drawn in brush, with the forest's trees. Tony, 2026-12-26, with his numbers of test 11: "Push it up." Up to then the brush had a page of its own (`brushgame/`, tests 1 to 11). That address now leads to the game.

## What is in it

| File | What it does |
|---|---|
| `hook.js` | Stands between the game's modules: where the game draws its picture, the brush draws it. It also gives the painter its time, and it keeps the setting and the numbers to copy |
| `grove.js` | The trees, as a part that plugs in. It is the only file here that knows the forest's files. Without it the hook flies with no trees |
| `chest.js` | The birds' chests (build 262): the drawn chest with its count, what was in it, and the flight of a new one. It draws with the pen of `dials.js` |
| `fishview.js` | Go fish at the campfire (build 411, spec 13.12): the button "Play Cards", the critters' cards, the sets and the player's hand, as the page's own elements over the picture. The rules are in `proc/fish.js` |
| `page.js` | The page's buttons and panels (build 312): their paper, the ink round it, the pull of ink under what is chosen, and the matches that are the sliders. `shell.html` has their style |
| `marks.js` | The small signs (build 316): the gear, the coil and the prop on the buttons, the corners of the full screen, the spider's mark, a pickup's blades, the tick on the big throttle and the arrow to a bird. An element with `data-mark` gets its sign as the page loads |
| `lives.js` | The birds' health (build 283): a small bar with the bird's head for each one, on the altimeter. It draws with the pen of `dials.js`, which calls it |
| `dials.js` | The instruments: the round piece with the map, the compass, the bands and the engines, the altitude's line, the two lines of the right margin and the pie. HTML and SVG alone, from the newest step's numbers |
| `gilt.js` | The shine on the instruments: the gold ring, the glass, the leaf, the paints of the page and the stars |
| `hand.js` | The page's font, made at the start from the letters of `quill.js` |
| `match.js` | The throttles' matches: their pictures, and how a match stands that leans |
| `quill.js` | The page's own brush: strokes, digits and letters as filled SVG shapes, for the instruments |
| `bubble.js` | The speech bubble (build 275): one brush line from the speaker's mouth round the words and back, as SVG over the picture. `proc/talk.js` opens and closes it |
| `globe.js` | The map in the compass, a ball with the valley on it |
| `coil.js` | The altitude's scale as one line, with its coils and the loop round the number |
| `beads.js` | The knots of the wound rubber band round the instruments (build 421): one row up to 100% charge, a second one up to 200% |
| `small.js`, `small.wgsl` | The small viewport in brush, simpler than the big picture |
| `brush.js`, `brush.wgsl` | The brush: its strokes, the plane, the props and the shadow (`brushlab/README.md`) |
| `flex.js`, `flex.wgsl` | The wings' bend, larger than it is, for the feel of the flight (build 310), and the bend of a trailing edge's outer tenth under a finger's pull (builds 318 and 321; `proc/grip.js` says how far): a copy of the joints that the brush draws |
| `glow.js`, `glow.wgsl` | The plane's skeleton as a shadow on its paper, in a flame's light at night (build 322) |
| `burst.js`, `burst.wgsl` | The ink burst of a hit that breaks something, on what the plane hit (build 324) |
| `slide.js`, `slide.wgsl` | The picture of a plane that opens at its center body, or closes (build 292, anew in 293), and of the wing's ends that the crank turns (294), and of the cabin's half and the long nose that comes down to size (296 and 298: two copies and two drawings at one time). It fills copies of the plane's places, turns, marks and flags, and the brush draws those while the slide lasts. The steps never read them. `proc/slide.js` says where each part stands |
| `land.js`, `land.wgsl`, `rocks.js`, `rocks.wgsl` | The painted land, its sky, its light, its stipple and its rocks (`brushlab/README.md`). From build 362 on the step takes its rocks from `rocks.js` too (`near`, `solid`), so the plane hits what the picture shows |
| `yard.js`, `yard.wgsl` | The farmyard at the start: its washes and its lines, made once from the list in `proc/farm.js` |
| `steps.js` | The painter's steps, by Tony's order (`brushlab/README.md`, `forestlab/README.md`) |
| `render.js`, `draw.wgsl`, `bird.js` | The game's drawing before build 256. It still paints what the brush does not have yet, and the accept test |

The trees themselves stand in `forestlab/` (`woods.js`, `tree.js`, `store.js`, `limbs.js`, `paint.js`, `paint.wgsl`), because the forest lab's work goes on there. `build.py` takes them from there. The two labs' pages take the brush from here, so there is one copy of each module.

## When the brush cannot start

If the GPU refuses the brush, the game shows its older drawing, with no trees, and none is hit. The status line says it, with the reason (`N.err`), in one line that Tony can send.

## Flights that were saved before

- **A flight of build 255 opens in build 256** where it was, with the same plane. The save's format did not change (version 51), so a flight of build 256 opens in build 255 too. Checked on a software GPU both ways: the plane goes on step for step as in build 255, at stations 312, 460 and 5212.
- **The trees are new around it.** Such a plane may stand where a trunk would. So no tree grows whose crown reaches over it (`closed` in `forestlab/woods.js`, `Wn.wood.open`), until it goes home. The save's header names the build that wrote it from build 256 on (`by` in `proc/store.js`), so only older saves get this.
- **A save that does not fit** starts the plane in the air over the trees at its old place (`proc/place.js`).
- The test page's own saves (`fbf2.flight.brush` in the browser's storage) stay there, and nothing reads them. They take about a third of what the browser gives this site.

## How to go back

Revert build 256's commit and push. The page is build 255's again a minute later, and the flights go on in it.

## Where the brush hooks in

- **The small viewport:** `FBF.render.window`. `render.js` hands out `birdPics` for it, because the viewport has its own small pictures of the birds.
- **The picture:** `FBF.render.draw`. `render/render.js` gives its first half as `stage` (the camera's numbers, the plane's shadow picture, the birds' pictures), and the brush takes it from there. `birdPaint` draws the birds over the brush.
- **The trees:** `world` puts the forest's wood into the world's numbers before the step's engine is made. `look` hands the step the wood on the plane's way before the steps of each refresh, and `show` grows the trees and gives the painter its lists before each picture.
- **The painter's time:** what the physics leaves. The GPU may fill the pacer's own share of the time between two pictures (75 to 95% from build 247 on), less 3%. The steps that the game needs in that time and the small viewport go off first, and the painter gets the rest: 3 ms at the least for each refresh that the picture stands, and 8 ms at the most (Claude's numbers). This is a hard limit from test 2 on (`forestlab/README.md`, "The painter's steps"). `render/steps.js` spends it in Tony's order: the plane, the flight path, the land's lines, the large paint, the fine detail.
- **The light:** the sun goes round the valley's end by day, and the moon by night, on the game's own sky clock. At night one sees about a quarter as far, and the trees are darker (`night` in `land.js`, `nightly` in `land.wgsl`). The page's address with `?night` opens a minute before the moon comes.
- **The setting:** Options, Graphics, "Brush strokes": Still strokes (at the start) or On the ground. Tony, 2026-12-25: "Keep both as a setting".
- **Copy numbers** (the same tab) copies what the GPU and the CPU took since the page opened or since the last copy, in two columns: nearer than 12 m to a tree, and farther. It says how fast the game's time ran, the steps a second, the GPU's load, the time of each part of a picture, and how much of each part was painted. "Two frames at once" is the share of the time in which the GPU still painted one frame while the next one's steps ran. Those times count twice in the rows, and once in the load.
- **The step's time** comes from the steps' own pass. Test 1 showed the whole frame's time as a step, picture and all, so its 16.2 ms was no step.

## What the brush does not draw yet

- The birds, their stones and the sticks across bare squares: the game's own drawing, on top of the brush. The birds' look is complete: cut paper, then strokes.
- The accept test: the game's own drawing.

Most pickups hang in the trees. The birds lose the plane under them (`forestlab/README.md`, "The cover from the birds"), but they fly through trunks.

## What is left to clean up

- The hook wraps functions of the game's modules (`FBF.render.draw`, `ready`, `destroy`, `window`, `wheels`, `FBF.touch.flush`, `FBF.engine.create` and `recordSteps`, `FBF.perf.answer` and `frame`, and the options' own `attach`). These can become plain calls once the older drawing has nothing left to paint.

## The instruments

Tony, 2026-12-26: "all into one beautiful drawn look" (all of his words: `docs/FBF_spec.md`, 9.3, "The drawn instrument"). Before build 260 the compass of test 4 stood under the small viewport, and the bands, the counters and the rank's buttons stood each on its own.

- **The brush of the page** (`quill.js`): a stroke is as wide as a flat brush leaves it that is held at one angle, so a curve swells and thins by itself, and a ring, a digit and a chevron have the same hand. A stroke ends in hairs, and light streaks run in it. Each picture is made once.
- **What moves** goes by a transform alone, so the page's thread draws nothing for it. What is drawn anew: the map 8 times a second at the most, the horizon's ring when the pitch goes 3 degrees on, digits and the pie when they change. In a flight the page writes 4.5 times a picture, from 4.8 in build 258.
- **The altitude's line** is one stroke on a canvas of its own (`coil.js`), drawn anew when something of it moved by a third of a px. The coils are the line itself.
- **The right margin's lines** stand still while their level moves: each lies in a window that moves, and the picture in it moves back by as much.
- **The map** goes with the view: a finger that turns the view turns the ball and the compass under it, and the red plane on the ball stands across. The acorn is Claude's reading of "we are meant to follow the acorn": it stands on the ring on the way down the valley. When it is behind the plane it beats, and a line says so.
- **For a look without a browser** walk the divs of `FBF.dials.parts()` with their places and transforms into one SVG.

## The small viewport

Tony, 2026-12-26, 00:51: "The second viewport is on the old style. Bring it up to date. It can draw a little simpler. How expensive is it?" In test 4 it took 0.72 ms a picture near trees and 0.52 farther off on his phone, and 90 of the 102 plain draws of a picture were its ground tiles.

- The plane is the big picture's, stroke for stroke: the same kernels write its strokes once more for this eye. So are the birds and the gunner.
- The land and the sky are washes at half of the viewport's size, anew in each picture. Its major lines are ink. No stipple, rocks, outlines of hills or clouds' lines. The farmyard stands there whole.
- A tree is a trunk in one pull and a crown in one wash, for the nearest 96 within 130 m. The colors go with the season. The nearest 64 hide the strokes of the river and the road, as in the big picture (`forestlab/README.md`, "What a crown hides"). Up to test 9 those strokes ran over the crowns.
- The land gets coarser with the height: each row up to 8 m over the ground, each second one up to 40 m, each fourth one from there. It ends in haze after 130 to 260 m, or five times the height.
- The big picture paints nothing where the viewport lies on it.
- All plain draws of a picture: 24, from 102.
- On his phone it took 1.05 and 0.85 ms in test 7, so more than the old one: so small, its three passes and its kernels cost more than their paint. From test 8 on it is drawn anew in every second picture, and the one between shows it once more.

## What a millisecond means

The phone lowers its GPU's clock until the work fills most of the time (the build chat's scan of the main game says so: 13.9 ms a frame, whatever a step cost, `docs/FBF_handoff_b251.md`, "The pace"). So less work does not show as fewer ms, and the ms of two flights do not compare. Tony's numbers show it: from test 4 to test 7 the physics' step in the open went from 5.5 to 7.3 ms, and nobody had changed it.

- **The phone's pace** is a row of Copy numbers from test 8 on: a fixed job for the GPU and one for the CPU, once in 60 pictures (`pace` in `hook.js`). The ms of a flight, divided by the GPU's number, compare with those of another flight from test 8 on.
- **The steps a second** and what got painted are the other honest numbers.

## What the page's thread spends

From test 9 on Copy numbers splits the CPU's time of a picture: the steps' orders, the picture, the small viewport, the birds and the wood on the way. The rest is the difference to the whole number, which ends before the marks on the page move.

- **From test 4 to test 7** his phone went from 3.7 to 5 to 7 ms. In a desktop profile of the same flight without birds the picture costs the same in tests 4, 7 and 8 (1.4 to 2.0 ms). With six starlings on the screen test 7 spends 0.9 ms more, all of it on the birds of builds 248 to 250. Build 251 makes them for a third of that (spec 12.15), and test 8 has it. That his flights had birds on the screen is likely and not proven.
- **The size of the picture** was asked of the browser right after a mark moved, 3.3 times in a picture, and each time the browser works out the page anew. Now it is kept until it changes (`sizes` in `hook.js`): none in the same flight. The main game has the same fault in `proc/main.js`.

## What was checked

The buttons and the options by the brush, on build 312. Tony, 2026-12-29, 14:53 UTC, to the offer to draw the buttons and the options like the HUD, as a picture first: "Draw the picture", and 15:17 to the picture: "Build it". Here: the game's state after 119 steps from the start on the road is the same as on the build before, to the last bit. The page's real controls, from its own code, laid out by a layout program (WeasyPrint, no browser) with the sizes that it gave: the four tabs, the status line, both faces of the crow's sheet that a trade begins with, and the strip of the combat test, in light and in dark mode, at 412 x 836 px and at 915 x 412 px. The pictures of one tab take some 10 ms to make here, once. 541 of 541 unit tests, 6 of them new (`test/unit_page.js`). No browser and no phone has run it at its commit.

The wings' larger bend, on build 310. Tony, 2026-12-29, 14:26 UTC: "Draw the bend larger", and 14:28: "Careful, this is overrepresentation is flight feel stuff not destruction look stuff." On the software GPU: the game's state after 119 steps from the start on the road is the same as on the build before, to the last bit. A picture takes the same time (55 ms here, on both). The start plane's real wing tips move by less than half a millimeter in the air. Drawn, they stand some 7% of the half's length up in a calm flight, 2 to 3% in a dive, and 9 to 11% in a pull out of it. In a dive into the ground the bend is gone within a tenth of a second from the first contact. The loads on the ribs and the sticks read as before. Looked at: the start plane and the one with two engines, in a dive, a pull, a turn and a crash, and the small window. 527 of 527 unit tests, 6 of them new (`test/unit_flex.js`). No phone has run it at its commit.

The loose paper, on build 308. Tony, 2026-12-29, 13:52 UTC: "Curl the loose paper". On the software GPU: the game's state after 119 steps from the start on the road is the same as on the build before, to the last bit. A picture takes the same time as on the build before, in a calm flight and with torn paper in the air. Looked at from close up: sheets that fly, turn over and lie on the ground, flaps on one edge, squares that hang by a corner fold, all of them in dark mode and in the small window too, and two engines. 516 of 516 unit tests, 3 of them new (`test/unit_loose.js`). No phone has run it at its commit.

The creases in the paper, on build 305. Tony, 2026-12-29, 12:49 UTC: "Draw the creases". On the software GPU: the game's state after 119 steps from the start on the road is the same as on the build before, to the last bit. In a calm cruise at 3.9 m/s the wing's middle strips carry up to 1.7 times the plane's weight on their area, so the creases stay out of sight. In a pull out of a dive at 5.8 m/s they carry 2.8 times, and the crease is black there. Looked at: the start plane upright and on its side, with two engines, in dark mode, in a turn, in a pull. 494 of 494 unit tests, 5 of them new (`test/unit_fold.js`). No phone has run it at its commit.

The farmyard, on build 301. Tony, 2026-12-29, 03:22 UTC: "Draw the house. Sure, give me a proper modern farm yard. Do some research about a typical family farm scale homestead layout appropriate for the geography." On the software GPU: the game's state after 119 steps from the start on the road is the same as on the build before, to the last bit. A plane that flies into the barn's end at 4 m/s breaks on its wall and falls, and one that flies into the field's fence stops on its rails. The takeoff on the road jerks by 0.9 px at the most in the view. The ground mesh takes 0.3 to 0.4 ms by a building and 0.2 ms elsewhere. In software the yard adds 3 ms to a picture of 37 ms at the start and 6 ms to one of 34 ms with the whole yard in view. Live flights with one and with two engines went without an error. 482 of 482 unit tests, 7 of them new (`test/unit_farm.js`). No phone has run it at its commit.

Build 292, a body that snaps out: `slide.wgsl` is new, and the brush and the small viewport draw its copies while the spider's slide lasts (`X.look`). Pictures of the lay, the snap and the winch on the software GPU at 360 by 640 and 900 by 520. No kernel of the step changed, and all 452 unit tests pass. No phone has run it at its commit.

Build 291, Remy's kitchen: Remy's poses and the set of his show join the crew's strokes, and the small viewport's view may have an up of its own. No kernel changed, and all 439 unit tests pass. No phone has run it at its commit.

Build 290, a load without an engine: nothing drawn changed, and all 435 unit tests pass. No phone has run it at its commit.

Build 286, the lemmings' jump: the lemmings' new poses and the rays round Gerald join the crew's strokes. No kernel changed, and all 428 unit tests pass. No phone has run it at its commit.

Build 283, the night: by day the picture is that of build 282 but for differences of 3 of 255 at the most, the same 119 steps end in the same state, and all 418 unit tests pass. No phone has run it at its commit.

Build 282, Sister at work: her new poses, the sheet, the Chopper and a cut foot join the crew's strokes. No kernel changed, and all 417 unit tests pass. No phone has run it at its commit.

Build 280, dark mode (`render/tone.js`): the light picture is the same as in build 278 to the pixel, the same 119 steps end in the same state, and all 410 unit tests pass. No phone has run it at its commit.

Build 278, the crew comes aboard: four more figures join the crew's strokes. No kernel and no input changed, and all 406 unit tests pass. No phone has run it at its commit.

Build 277, the hamster's new wheels: the crew's strokes draw them (`proc/crewlook.js`), so `wheels` gets the legs' wheels alone and the hamster's kind in `vsH`, `fsH` and `hook.js` gets none. No kernel and no input changed, and all 405 unit tests pass on build 275 with this change. No phone has run it at its commit.

Build 276, the altitude on its side: the same 119 steps end in the same state as in build 275, and all 404 unit tests pass. No phone has run it at its commit.

Build 274, the stress in the paper: the same 119 steps end in the same state as in build 273, and all 396 unit tests pass. No phone has run it at its commit.

Build 273, the black creases: the same 119 steps end in the same state as in build 272, and all 396 unit tests pass. No phone has run it at its commit.

Build 272, Charlotte in place of her dot: no kernel and no input changed, and all 396 unit tests pass. No phone has run it at its commit.

Build 271, the charge in the creases: the same 119 steps end in the same state as in build 270, and all 395 unit tests pass. No phone has run it at its commit.

Build 270, gold leaf and real matches: the same 119 steps end in the same state as in build 269, and all 394 unit tests pass. No phone has run it at its commit.

Build 268, Chris in his wheels: no kernel and no input changed, and all 391 unit tests pass. No phone has run it at its commit.

Build 266, matches to count by: the same 119 steps end in the same state as in build 265, and all 383 unit tests pass. No phone has run it at its commit.

Build 264, the instruments at the sides: 119 steps with a cut end in the same state as in build 263, and all 381 unit tests pass. No phone has run it at its commit.

Build 261, the altitude as one line: the same 118 steps end in the same state as in build 260, and all 375 unit tests pass. No phone has run it at its commit.

Build 260, the drawn instrument: 118 steps with a cut end in the same state as on build 259's page, and all 374 unit tests pass. No phone has run it at its commit.

Build 256: 118 steps with a cut end in the same state as on build 255's page. The way home, a lost GPU and a brush that cannot start give no errors. Flights go from build 255 to 256 and back. Both lab pages run. The unit tests pass. No phone has run it at its commit. Its parts ran on Tony's phone as test 11, on build 255: near trees 60 pictures a second with none late, 98 of 120 steps a second, so the game at 76% of real time, and farther off 114, so 95%.

Test 11, on build 255. Tony, 2026-12-26, on test 10: "The trees dont join the ground properly. It should have some strokes that make a root v." and "There is a lot of pop and jank. Smoothly and gradually make real the closest tree geometry in front of the plane. Once it's generated keep drawing it, there is a lot of pop-out." (`forestlab/README.md`, "The roots" and "What comes in stays"). The rocks no longer come and go with the time either (`brushlab/README.md`). The page takes the build's mended solve, the view that goes round the trunks and forest lab 19's wood that holds: no branch bends or breaks any more. All 362 unit tests pass. 118 steps with a cut end in the same state as on the main page. By the painter's count a picture low in the woods costs 6 to 21% more than in test 10 where it has 3 ms, and 6 to 9% less where it has more time. The way home and a lost GPU give no errors, and both lab pages run. The woods were looked at in blossom time, autumn and winter, from 3 to 14 m. No phone has timed it.

Test 10, on build 252 as test 9. Tony, 2026-12-26: "No stipple on river or road. Road detail strokes should be fixed, and road/ruver strokes should not draw where tge treeshide it.  It's fine if a little color of the stream winds under the trees, but no/few hard lines through tree cover." (`brushlab/README.md`, "The rocks and the road", and `forestlab/README.md`, "What a crown hides"). 114 steps with a cut end in the same state as on build 252's page. The way home and a lost GPU give no errors, and both lab pages run. The river and the road were looked at from 10 to 28 m, in blossom time, autumn and winter, with and without time for the crowns. Build 254 mends the cut of build 253: 118 steps with it end in the same state on both pages. The page moves there once a phone has started build 254, because build 253 did not start on Tony's phone. No phone has timed it.

Test 9 stands on build 252, not on the newest one: on build 253 the main page itself loses the plane two steps after a double tap's cut (the state is no number any more, on a software GPU), and the page then stops in the valley's height. Without a cut build 253 flies there as it should. 114 steps with a cut end in the same state as on build 252's page. A lost GPU gives no errors, and a new size of the picture is taken up. No phone has timed it.

Test 8, on build 251 with the golden eagle and the waves of birds. Tony, 2026-12-26, on test 7: "The tree bark detail has a lot more lines than really needed." and "The river needs some love." (`forestlab/README.md`, "The bark", and `brushlab/README.md`, "The river's water"). All 353 unit tests pass. 144 steps with a cut and a crash end in the same state as on the main page. The way home and a lost GPU give no errors. The river was looked at from 1 to 28 m, by day and by night, in blossom time, autumn and winter, and in the small viewport. A wave with the eagle flies in both pictures. A picture near trees makes 288 calls to the GPU, from 326 in test 4, and on a desktop CPU the drawing takes no more of the page's thread than test 4's. No phone has timed it.

Test 7, on build 250, keeps the plane's lines whole in a hit (`brushlab/README.md`, "What counts as shake"). Tony, 2026-12-26: "Our lines are dropping to wierd particle stuff on impact." Test 6 did that at his phone's rate of steps alone: with a step in every fourth picture, 283 of 403 sticks came close to the full shake as the plane flew into a tree, and all 397 as it slid on the ground. Now it is 11 and none. 144 steps with a cut and a crash end in the same state as on the main page.

Test 6, on build 249 and the trees of 7d3fb66: 110 steps end in the same state as on the main page. The viewport was looked at in flight at 1, 16, 30 and 70 m, in blossom time, autumn and winter, on the birds, and after a crash. The way home, the other world scale and a lost GPU give no errors.

Test 5 paints the same look for less. Tony, 2026-12-26, 00:09: "Can't you just move and scale those washes kinda? They attach to the ground the washes. Or other stuff." and "Yeah we need to optimize some shit up or use cheaper things to achieve the effects." His numbers of test 4 near trees and farther: 5.77 and 4.59 ms a picture where 3 were allowed, and 3.7 ms of the CPU.

| Part | Test 4 | Test 5 |
|---|---|---|
| The plane | 7,610 strokes and 1,540 paper squares through the GPU | 1,325 and 260 |
| The land's paint, laid | each px of the picture looks its paint up | a quarter of them, and the picture takes that |
| The washes | a strip or two in each picture | eight strips, and then none until the ground has moved enough: 8 in 25 pictures at 4 m, in 78 from 30 m up |
| The stipple | up to half of its tiles worked out in each picture | only as the ground moves |
| The far crowns | anew after 10 pictures at the most, at once | after 30, and it goes over in 8 |
| Large washes of near crowns | at the full size | at a quarter of the px, under the ink |
| The compass and the instruments | 14 writes to the page in each picture | only what moved |
| The rocks | picked in each picture | in every fourth |

The prices of the plane (1.3, from 2.0) and of the ground (0.75, from 1.3) in `render/steps.js` are estimates until his phone has timed them. Copy numbers has a row for the land's paint now.

Test 5, on build 249: 206 steps with a cut, and 148 steps of a larger plane whose gunner shoots, end in the same state as on the main page. All unit tests pass. The first gun's critter, his shots and their hits are the game's own strokes. The pictures of tests 4 and 5 look the same, with one small difference: the ink of a near trunk now lies over the soft washes of its crown, so it shows a little stronger.

Test 4, on build 247: 322 steps with a cut end in the same state as on the main page. All 313 unit tests pass. The accept test's short pass gives the same answers as the main page's on a software GPU. The season follows the sky's clock (`forestlab/README.md`, "The seasons"). No phone has timed the rocks, the blend of the washes or the crowns' own distances.

On a software GPU, build 246: the same touches on this page and on the main page give the same flight. 713 steps with a crash end in the same state to the last bit. That holds while no wood is on the way. Near a tree the step does its second round of the solve, and the wood pushes back.

Test 3 repairs the trees that showed over the plane in test 2 (`forestlab/README.md`, "What stands before what"). Test 2, the same way: 376 steps with a cut and a crash in the open end in the same state as on the main page. A branch that broke counts as one in "Limbs broken", and the step's own marks say the same. Low in the woods, with the time and the rate of Tony's flight, a picture took 23 ms on a software GPU where test 1's painter took 50 for the same woods. Beside one single tree there was no difference (33 and 31 ms). The phone has not timed test 2 yet, so whether it is smooth near trees is open.

Build 293, the plane opens in the middle: `slide.wgsl` has three kernels now, so a part of the picture can stand where another part of the steps' plane stands, plus a way. The crew that sits on the half that rides goes with it (`X.own`). Pictures of the main view on the software GPU, one after the other at 60 Hz, at 300 by 533 and 720 by 1280: no part lies in the surface of another, and nothing flickers. No kernel of the step changed, and all 457 unit tests pass. No phone has run it at its commit.

Build 294, the crank for the wing's ends: `slide.js` draws them as parts that ride, each with its own way, and it keeps the old tables of the next body until the new ones are ready, so nothing goes out while paper comes loose. No kernel of the step changed. No phone has run it at its commit.

Build 296, the cabin across the wing: `slide.js` can keep a second copy, and `brush.js` a second drawing beside the first (`pair`, `X.two`), for parts whose joints are taken in the first copy. The small viewport draws both. While the old nose hangs under the plane the brush's table follows the plane that she builds. No kernel of the step changed. No phone has run it at its commit.

Build 298, the long nose: its engine goes back to the short nose in the picture, and `brush.js`'s `level` turns the blades of a prop that stands still level while it waits. No kernel changed. No phone has run it at its commit.
