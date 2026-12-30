# The forest lab

One page with a forest in the game's own valley. You fly the 5-prop plane through it on the game's own step, and the trees are solid. Three more scenes show the trees along a recorded flight. So the trees, the crashes and their GPU cost can be settled apart from the game. The game has these trees since build 256 (`render/README.md`).

Live: `forestlab/` on the game's site. It replaces the first forest page, a copy of the whole game, which missed the flight rules, the generation plan, the performance guide and the art style (Tony, 2026-12-25).

## Tony's calls, 2026-12-25

- **The kinds:** Japanese cherry, elm, birch and oak.
- **The trees:** "The spec trees. It's a whole pass based thing that build them from simple lines to close up trees as we get close enough to need that detail and only builds up what we're flying toward." (spec 5.4)
- **The color:** ink low down, more color as the plane climbs. "yeah like the game. The stipple grasses, the shaded sands."
- **The room:** "Enough space to struggle through the lanes with the 5 prop plane and a little room to maneuver.  Branches/deadfalls do cross randomly but mostly its the trunks once you're through the outer covering of the forest."
- **The hits:** "Trees next. Continue.", then "Hit the trees next*" (23:48Z).
- **The speed**, 2026-12-26: "Performance metrics pass. Sample everything trim expensive first. Looks pretty good." Then: "The generation is the part meant to be on cpu, this should join the world renderer."
- **The season:** "The dart phase will start in cherry blossoms then whatever time we land on rolls." Every scene starts in blossom, and the page's season button goes on to the next season. In the game each season lasts one day ("The seasons").

## The parts

| File | What it does |
|---|---|
| `woods.js` | Which tree stands where in the game's own valley, the lanes between them, and how much sky each one sees |
| `tree.js` | A tree's lines, pass by pass, from its seed |
| `store.js` | The growth on the CPU: the queue of what gets built, the store, and the lists of what to draw |
| `paint.js`, `paint.wgsl` | The painter: the pipelines, the bind groups and the draws. It reads the growth's tables and changes nothing in them |
| `limbs.js` | The wood that the plane may hit, for the step |
| `sample.js` | The Measure button |
| `fly.js` | The live plane: a small flight loop on the game's own modules |
| `lab.js`, `page.js`, `shell.html` | The scenes, the GPU timing, the page |
| `build.py` | Writes `index.html` |

The brush, the land, the sky, the camera and the tape are the brush lab's (`brushlab/`, lab 8, commit 6fb3f30). The step, the controls and the sign of a finger on the plane are build 246's.

## How a tree builds up

| Pass | What comes | From (m, for a tree ahead) |
|---|---|---|
| 0 | a blob and a strike, one sprite | as far as the eye sees |
| 1 | the trunk and its limbs, in lines of 1/3 m | 46 |
| 2 | the branches | 25 |
| 3 | the twigs with their leaves | 11.5 |
| 4 | the roots and the grass at the foot. The bark comes with the trunk's width on the screen | 40 |

- Each pass starts from the lines of the one before and changes none of them, so a tree never changes its shape. Its strokes draw themselves from root to tip as it comes nearer.
- A tree on the plane's way counts by its distance. One off the way counts as up to 1.9 times as far, the more the farther it is off the way, and one behind as 3 times. So the work goes to what the plane flies toward.
- **What is built stays** (lab 20): a pass goes only at 1.3 times its distance, or behind the eye (`STAY` in `store.js`). See "What comes in stays".
- The woods stand 420 m ahead and 420 m behind (`REACH` in `render/grove.js`; 120 m behind up to build 380).
- One job is one pass of one tree. A frame does jobs for up to 0.5 ms. The store has a fixed number of blocks, and nothing is allocated in a frame.
- A limb is one stroke through all its lines, a smooth curve (`vsLm`). The step takes the same points as capsules: each holds its place and its radius.

**The roots.** Tony, 2026-12-26, on brush game 10: "The trees dont join the ground properly. It should have some strokes that make a root v." Each trunk has four root Vs in ink: eight legs that start on the bark and end on the ground (`fourth` in `tree.js`). The trunk itself starts 0.3 m under the ground, grows wider at its foot and ends in dry streaks. The strike of a farther trunk has a foot that spreads, with one V of bare paper in it. The roots are ink alone: the plane does not hit them (`limbs.js` takes passes 1 and 2).

**What comes in stays** (lab 20). Tony, 2026-12-26: "There is a lot of pop and jank. Smoothly and gradually make real the closest tree geometry in front of the plane. Once it's generated keep drawing it, there is a lot of pop-out."

- **The causes:** each picture drew as many pages of trunks, branches and leaves as its time allowed, so they came and went with the time. The growth took a tree's limbs away when the plane turned, and built them again. And a near crown gave up its wash before its leaves had time, so near trees stood bare.
- **A tree has four pieces:** the trunk with its limbs and roots, the branches, the clumps, and the twigs with their leaves. Each piece has a share from 0 to 1, and it comes and goes by that share alone, over 1.2 s (`COME` in `paint.js`, Claude's number), or over as long as its tree has been in the picture, if that is less (from build @BUILD@ on). So a tree that a turn brings into the picture is there as it is, and one before the eye still comes in smoothly. Tony, 2026-12-30: "so that the fade in after fast rotation is minimized."
- **The time decides only what begins** (`keep` in `render/steps.js`): near pieces first, up to 0.9 of the time. What has begun stays, also when a picture has less time. Only past 1.3 times the time and 0.4 ms more do the farthest pieces go, as slowly as they came. The trunks and branches within 14 m of the eye are sure.
- **No branch before its limb, and no twig before its branch** (`borne`).
- **A near crown is a thin, loose wash** with a torn edge and light places, and its clumps and leaves come on top of it. Nearer than six times the crown's radius it gets thinner, down to 35% (Claude's number), so the paper stays white near the ground. It fades out where the eye comes nearer than about twice the crown's own radius. The large dabs of pass 1 are not drawn any more.
- **Checked** on a software GPU with a phone's time: on three flights through the woods, of 280 pictures each, 21 pieces came in. One went while it was in view, over 1.2 s, and no share changed by more than 0.014 from one picture to the next.

**What a crown hides.** Tony, 2026-12-26: "No stipple on river or road. Road detail strokes should be fixed, and road/ruver strokes should not draw where tge treeshide it.  It's fine if a little color of the stream winds under the trees, but no/few hard lines through tree cover."

- A stroke of the river or the road ends where 1.8 m of crowns in leaf lie between it and the eye, and it starts to fade at 0.4 m (Claude's numbers). `hides` in `paint.js` hands the GPU the 64 nearest crowns in the picture, each as an ellipsoid from its first limb to its top, as `cover` in `woods.js` has it. `crowned` in `paint.wgsl` asks them for each corner of a stroke and for each rock.
- It asks the trees and not their paint, because on Tony's phone the time is out before the crowns nearby get theirs.
- Farther trees are washes in the far crowns' picture, and their paint says how much they hide (`thin` in `land.wgsl`).
- Bare crowns hide nothing, as in Tony's rule for the birds: "Keep the no cover in winter." So in winter the lines show between the twigs (Claude's pick).

**The bark.** Tony, 2026-12-26: "The tree bark detail has a lot more lines than really needed." Up to then each kind had two or three layers of marks, some 60 on a meter of trunk (Claude's count), and far trunks had a cross hatching. Now a trunk has 2 to 8 pulls of the brush on a meter: short level cuts on a cherry, long cracks on an elm, dark patches and thin cuts on a birch, broad cracks on an oak, and long thin ones on dead wood. Only trunks have them, never limbs, and the bristles of a far trunk run along it.

## The hand-over from the growth to the painter

`FBF.trees.create` gives back one object, and nothing else goes across.

| What | Where |
|---|---|
| `tables[61]` | The points of the lines. Two vec4s a point: its place and its radius (m), then its way along its stroke (m), the stroke's length (under 0 at its last point, 0: no line), 8 times what it is and its kind, its seed |
| `tables[62]` | The pages of lines to draw, far ones first: the first of 32 lines, how far their pass has grown (0 to 1), how much of it the next pass has taken over, the bark's detail |
| `tables[63]` | The trees. Three vec4s a tree: its foot and its height, then its crown's radius, its trunk's radius, its kind, its seed, then its lean, where its crown begins, how open it stands |
| `tables[64]` | The trees with a crown or a strike to draw, far ones first: the tree, and how much of it shows. From lab 20 on near trees are in it too, because their crown is this wash |
| `tables[65]` | The dabs. Two vec4s a dab: its place and its size (m), then its seed, how high it sits in the crown, its kind, 0 |
| `tables.dabs` | The pages of dabs to draw, 16 dabs each, as in 62. The fourth number is the pass. They take binding 62 in the dabs' draw |
| `tables[60]`, `[67]`, `[68]` | The crowns' map from above (red the shade, green the fallen blossom): its place, the picture and its sampler. The land reads them too (`wooded`) |
| `n`, `np`, `nd` | How many far trees, pages of lines and pages of dabs this frame draws |

The frame's order: `FBF.trees.update` on the CPU, then in the encoder the strips of the land's washes, the far crowns' own picture, the land's own picture with the far crowns and the large washes of the crowns behind the plane, then in the main pass that picture as it is, the land's lines, the far trunks and the trees' lines, then the plane, then `FBF.paint.over` (the dabs). `FBF.land` calls the trees' painter by itself (`L.woods`), so `lab.js` has no stand-in for the encoder any more. The crowns' picture draws the land into its own depth first.

**The painter's steps** (`render/steps.js`, by Tony's order): how much of the trees a picture gets depends on the time that is left. `plan` in `paint.js` sorts the store's pages into four lists: trunks and then limbs and branches come with the flight path, the far trees and the crowns' large washes with the large paint, and twigs, roots, clumps, petals and leaves with the fine detail. The near ones of each list come first. For that it reads three more things of the hand-over: `pg` and `dg` (the pages as the store lists them) and `n0` (where each pass's points begin). From lab 20 on each list is one of trees and not of pages, and it follows "What comes in stays". The time is 10 ms a picture on this page (`TIME` in `lab.js`, Claude's number). `FBF.forest.pass` paints with no limit, so Measure's ladder shows every part.

**The time is a hard limit** (lab 11). Tony, 2026-12-26, on brush game 1: "Feels choppy near trees." His phone took 16.9 ms for a picture that had 3.

- **The cause, as counted on a software GPU:** each page of dabs had the same price, near or far. Beside one tree 20 pages of leaves cover the screen about 8 times, and most of it showed nothing: dabs that finer ones had taken over, or that had not grown yet.
- **The price is the screen that a page covers** (`prices` in `paint.js`, `COVER` in `render/steps.js`), so a page near the plane costs what it costs.
- **What does not show is not drawn** (`vsDb` in `paint.wgsl`). Up to lab 19 the faint haze under finer dabs was a list of its own.
- **Every second dab is drawn** from build 362 on (Tony, 2026-12-30: "Fuck half the leaves."; `THIN` in `paint.js`). The growth still makes all of them. A dab's colors come from its corners (`dabPaint`), so an empty pixel ends at once: 148 instructions a pixel in place of 384.
- **Only the near trunks and branches are sure of their place.** The rest gets what is left, the near ones first. A quarter of the far trees and half of the branches showed whatever the time before.
- **The far crowns' picture stays** for 30 pictures at the most, and each crown moves along by its own distance (`laid`, and `oldAt` in `paint.wgsl`). Up to lab 12 all of them moved as if they stood 70 m off, so near ones slid off their trunks and jumped back. A new one comes when the view has moved by 10% of the picture, or by 3% where there is time to spare, and it goes over the old one within 8 pictures (lab 14). Up to lab 13 it came at once: then the change from picture to picture was 2.5 times the usual one, and now it stays even. It is laid only over the part of the screen that holds crowns (`part`).
- **Near branches are sure** (from lab 13 on): those within 14 m of the eye show in every picture (`CLOSE`), as the nearest trunks do. In brush game 3 on Tony's phone the time was out before any branch.

**What stands before what** (lab 12). Tony, 2026-12-26, on brush game 2: "Trees are rendering over/through the plane".

- The plane's paper is painted first, so the GPU leaves out the land that it hides. The far crowns' picture went over all of the picture with no look at the depth, so far trees showed on the wings. Now it lies at a depth just behind the plane (`deep` in `paint.js`).
- Ink leaves no depth, so leaves behind the plane went over its outlines, its open sticks and its props. Before the leaves, `solid` in `render/brush.js` now puts down the depth of the plane's strokes, with no color. Leaves in front of the plane still hide it.

## The seasons

The painter does all of it, and the growth knows nothing of it (`season` in the numbers for the picture, `seasons` in `render/land.wgsl`): 0 is blossom, 1 summer, 2 autumn, 3 winter, and every part of a number goes over from one into the next. A crown's color comes from `tint`, and `leaves` says how many of its leaves are there. The dabs that fell are not drawn, and a far crown without leaves is a haze of twigs. Under the trees lie petals in spring and leaves in autumn. In winter the shade is lighter. The land's own green goes to gold, and in winter to bare paper.

The colors after blossom time are Claude's pick: green in summer, red cherries, golden elms and birches and rust oaks in autumn, and in winter bare twigs, with a few dry leaves on the oaks.

## The speed

Tony's phone (Galaxy S20 Ultra, 1080 x 2033) on lab 4, 2026-12-26: 28.8 ms a picture at the edge, 25.7 among the trunks and 17.6 over the crowns. The far trees took 18.2, 16.4 and 10.7 ms of it, all the lines 0.1 to 2.9 and all the dabs 0.1 to 1.4. The CPU took 8.6 to 9.0 ms a frame for the trees.

- **The far trees** (lab 5): each tree was one box round its crown and its trunk. Together the boxes covered the screen about four times, and more than half of that was empty. Now the crown is eight corners and the trunk a strip. The crowns paint at half the size, as the land's washes do. The trunks stay at the full size, because they are ink. So they paint about a fifth of the pixels, and one cheap copy lays the crowns over the land. The phone has not timed it yet.
- **The growth on the CPU** (lab 6): each frame asked 3,000 trees twice, each an object of its own in memory. Now what a frame asks of a tree lies in one row of numbers (`store.js`'s `at`, `woods.js`'s `B` and `G`). On the machine that built this page the trees' work fell from 0.30 to 0.36 ms a frame to 0.09 to 0.12, and a look for wood from 0.13 to 0.06. The tables that go to the painter are the same to the last bit over 1,200 frames. A part of the phone's 9 ms may be code that the browser had not made fast yet: lab 4's Measure ran it about 60 times, and here the first 60 frames cost up to 15 times the later ones. The live flight in Measure runs long enough to show the true number.

## Measure

The button samples every part of a frame and lists the parts by cost. First the picture: three scenes as a ladder, from empty pictures to all of it, one part more on each step, at the full size and at a quarter of the pixels (in brackets). Then the live flight: the plane flies on with no hand on it until it hits a tree, on the screen and in real time. It gives the GPU's time a step in free flight (one round of the solve, build 244), near the wood or the ground (all rounds) and in contact, where a step near the wood goes, the CPU's time for each part of a frame, and the late frames.

Lab 21: Measure stopped on Tony's phone ("Enc.copy texture to texture is not a function error"). It counts draws through a stand-in for the GPU's encoder, and the stand-in knew only the calls to open a pass, where the painter had learned to copy a texture. Now a stand-in (`through`) names only what it counts or times, and every other call goes to the real encoder. A part of Measure that fails says so on the sheet, and the numbers of the other parts stay.

## The lanes

Tony, 2026-12-26, after he flew lab 8: "Forest too thick to fly inside. After the border the trees should get bigger and older and more spread out."

- **The border** is 4.5 m deep, from the open ground inward. The plane is 1.72 m wide (measured from its last form), and here the planting keeps the span and 0.9 m between the bark of any two trunks.
- **The age** grows from the border to 10 m in (`deep` in `woods.js`), and all the rest follows from it. An old tree is 1.35 (birch) to 1.6 times (elm, oak) as tall. Its trunk is thicker by the 3/2 power of that, as stiff against its own weight, and its crown is wider by as much as its trunk is thicker. No low limbs: they died in the shade long ago.
- **The room** follows from the crown: an old tree keeps the ground under its own crown, so two old crowns meet and do not cross. Inside, one tree stands on 55 m2, where one stood on 14. The middle gap between a trunk and its nearest one is 5.8 m, where it was 3.0. A straight flight inside goes 17 m to a trunk in the middle, where it went 5 (4,000 random starts).
- The trees inside are 10 to 18 m tall with trunks 30 to 86 cm across. In the border they are 7 to 11 m tall.
- The outer covering is not a special tree. A limb lives where it sees the sky, so a tree at the edge keeps low limbs on its open side, and one inside has a clear trunk of about 6.4 m under its crown.
- By chance: a deadfall beside 5% of the trees, and a bare limb across the lane on 7%. An old tree has twice that chance.
- The flight through the forest is planned so that the wing's tips stay clear of each trunk, deadfall and bare limb. It passes through leafy limbs at the edge where it must.

## The hits

The spec (5.4): "Only stuff we might hit enters the gpu physics sim, and only the part we will hit."

- Every 6 steps `limbs.js` takes the plane's newest place, its speed and how its course turns, and lays out its path for 1.5 s of game time. Each painted line of wood that comes within the plane's own reach of that path (its farthest joint, and 0.31 m for how far it can bend off the path until the next look) goes to the step.
- The lines are the painter's own points (`D.A`), so the plane hits what the page shows. The step holds 512. On the planned way through the forest it held 7 in the middle look and 110 at the most (770 looks), and each line that the plane could reach in the next 0.25 s was there (1,093 of 1,093).
- One look costs 0.06 ms in the middle and 0.23 ms at 99% on the machine that built this page.
- **The search in the step** (lab 10): 64 joints or sticks go through the lines together, and each has other lines near it, so all 64 waited while one took a line through the whole test. Now each looks through 32 lines at a time for those within its reach (`woodNear`), with its own way to the line and not a ball round it, and only those take the whole test. The contacts are the same to the last bit. With 88 lines near, the wood's part of the search takes about a quarter to a third less time on a software GPU. The phone has not timed it.
- In the shared files: `particle/frame.wgsl` (`touchJ` and `touchS` loop over the scene's capsules and then these lines), `particle/engine.js` (`setWood`), `test/cpu_step.js`, `proc/keeper.js` (`calm`) and `proc/main.js` (`touchSoon`).
- **Which steps do all of the crash work** (after brush game test 4, where a step took 10.5 ms near a tree and 5.5 in the open): only those with wood on the plane's way (`meets`). Up to then all wood within a ball round the plane counted, about 2 m to each side, also beside, over and under it. Now the plane is its own box (`proc/world.js`'s `boxOf`), and the box goes on for 0.1 s with the plane's speed, its turn and the bend of its path, and has 0.15 m of room on each side. 0.1 s is twice as long as the steps wait for the GPU's answer. A plane with a break counts as large as its farthest joint on every side, since it may stand in any shape. The ground and the scene's own capsules keep build 244's rule.
- The page asks the same before it sends a refresh's steps: it sends few at once when a hit may come, and beside a tree it held the game back for hits that never came.
- Counted in the woods (random poses, 5-prop plane): with all rounds 13% of the steps at 3 m up, where it was 32%. At 5 m 19% (47%), in the crowns at 8 m 36% (72%). No hit was missed in 558.

## The wood that holds

Tony, 2026-12-26: "We don't need breakable trees. We dont need falling trees. We're starting to run out of resources.", and on the branches that broke when the plane hit them: "Take them out". Up to forest lab 18 thin wood bent and broke in the step (`bend.js`, his pick of weak wood).

- **What the plane hits:** trunks, deadfalls and branches from 25 mm on (`HOLDS` in `limbs.js`). The roots are ink from lab 20 on ("The roots"). They stand still. The plane used to break a branch 20 mm thick, and one of 28 mm held.
- **What it flies through:** all that is thinner, and the leaves. The picture shows them as before, and nothing moves or falls.
- **The rocks** (build 362; Tony, 2026-12-30: "And rocks will need collision.") stand in the same list for the step, after all wood, from `L.ri` on (`look` in `limbs.js`, `near` in `render/rocks.js`).
- **What it saves:** counted with the same 2,120 trees and the same places, 5-prop plane. The lines of wood in the step are those at 90% of the looks (and the most), and the full crash work is the share of the steps that have wood on the way (`meets`).

| place | lines before | now | full crash work before | now |
|---|---|---|---|---|
| planned ways, 2.3 to 3.4 m up | 13 (121) | 7 (31) | 5.6% | 3.8% |
| in the woods, 3 m up | 41 (162) | 20 (82) | 17.9% | 16.4% |
| in the woods, 5 m up | 79 (229) | 30 (83) | 23.0% | 18.7% |
| in the crowns, 8 m up | 121 (264) | 38 (94) | 42.0% | 24.2% |
| in a tree at the edge, 4 m up | 109 (216) | 52 (85) | 69.6% | 64.1% |

- Two crashes into trunks (0.33 and 0.68 m thick) come out the same to the last bit as before, on a software GPU: 260 steps each. The phone has not timed anything of this.
- A look for wood takes 0.04 to 0.08 ms, where it took 0.04 to 0.11, on the machine that built this page. The CPU does not read the limbs back any more, moves no points in the painter's tables, and the growth writes no list of what hangs on what.
- **The game** has the same since build 256. `bend.js` is gone.
- **Still in the shared step:** the code for wood that gives (`wst`, `limbOf`, `woodF` and `woodV` in `particle/frame.wgsl`, `setLimb` and `sendLimbs` in `particle/engine.js`, `limbOf`, `limbHit` and `limbsMove` in `test/cpu_step.js`). No line asks for it any more. It comes out in a change of its own, once build 255's solve runs right on Tony's phone: that build found that the phone reads some texts of the shader wrong, so a change of the text now would hide what is being looked for.

## The seasons

Tony, 2026-12-25: "The dart phase will start in cherry blossoms then whatever time we land on rolls." 2026-12-26: "It moves on as you fly", and on how long: "Let's do one day of each."

- **The rule** (`seasonAt` and `season` in `woods.js`): one day of the game's own sky a season, which is 10 minutes of sun and 2 of moon (`SKY` in `render/render.js`; "day" as the game's day is Claude's reading). The season stands while the sun is up, and goes over into the next one in the night, with no jump. So a year takes 48 minutes.
- **The clock** is the sky's own (`FBF.main.internals.sky.t`), and nothing else keeps the season. The page opens in blossom, a fifth into its day. What moves or holds the sky moves or holds the season: it goes on while the plane rests, and a page that opens again starts in blossom, as its sky starts in the morning.
- **The painter** takes one season for the whole picture (`season` in `X.hi`). `render/hook.js` has to pass it on.
- **The cover from the birds goes with the leaves:** bare winter woods do not hide the plane (Tony, 2026-12-26: "Keep the no cover in winter."). The leaves are the painter's own numbers (`leaves` in `paint.wgsl`), and a test compares the two.
- This page keeps its season button.

## The cover from the birds

Tony, 2026-12-26: "Cover from the birds". The rule is spec 12.3's: a wave comes after a minute above the treetops, and below them the minute starts again. A bird needs line of sight. Under the trees it circles where it last saw the plane, shadows it and waits, lower and closer over time.

- **What the woods say** (`cover` in `woods.js`): nine straight ways go from the plane to the sky, one up and eight at 45 degrees. A crown is an ellipsoid from its first limb to its top. A way through 3 m of crown is closed: with the leaves that the painter draws, a line meets one after about that far. More than half of the ways closed: the woods hide the plane.
- **Where that is so,** at 3 m over the ground on 360 m of the valley: 2% of the open ground, 35% of the road, 81% of the woods. At 12 m over the ground: none of the road, and 1% of the woods' border.
- **What a hunter does** (`hide` and `seek` in `proc/birds.js`): after half a second under the trees the plane is out of its sight. The bird breaks off its circle, its approach or its warning. Only a dash with its line locked, a bite and a carry go on. It climbs over the treetops and circles there, at first where it last saw the plane. With the time it comes lower and nearer. Once the plane was a second in the open the bird comes back. After 28 s, as long as a bird waits for a plane that rests, it gives up and leaves. The crow trades, so it needs no line of sight.
- **The minute:** no bird comes by itself while the trees hide the plane, and then its minute starts again. On the road at 3 m the first bird came after 138 s in the test, where it came after 60 s without the woods. Over the treetops it comes after 60 s.
- **Where it acts:** in each page that has the woods and the birds. The world's wood (`limbs.js`'s `make`) carries `cover` and `top`, and `proc/main.js` hands it to the birds. In a world with no woods nothing changes: six birds flew the same way as before to the last bit. This page has no birds, so the cover shows in the game.
- Tests: `test/unit_cover.js`. One look at the sky takes 7 us with 1,000 trees on the machine that built this.
- Not built: a trunk hides nothing, and a bird that flies low beside the woods can touch a crown's edge. The countdown to the next bird (12.3) waits for the waves.

## The pickups in the trees

Tony, 2026-12-26: "Pickups next". The rule is spec 5.6's: pickups sit around the trees, most of them in the branch holes, and some on open ground.

- **The amounts stay** as Tony set them ("You about nailed pace and band power"): one pickup in each 4.2 m of the way, the same kinds and sizes. Only the places change.
- **Which ones** (`hang` in `woods.js`): three of four look for a tree within 15 m of the road, in their own piece of the way or in the one before or after it. The fourth hangs over the road, as before, and so does one that finds no tree. In three valleys 56 to 61% hang in a tree.
- **A trail:** each takes the tree nearest to a line that swings slowly from one side of the road to the other. So neighbors hang near each other, and a plane can follow them into the woods and out again (Claude's design). The middle way to the next one is 7 m.
- **The hole** (`hole` in `tree.js`) is build 94's: of 28 places in the lower half of the crown the one farthest from all trunks, limbs and branches, the neighbors' too. In the middle old tree the nearest wood is 2.3 m away, in the middle border tree 1.4 m. They hang 3 to 11 m over the ground, 5 m in the middle.
- **Can a plane get there:** in three stretches of 220 m all 93 pickups in trees lie on a way free of wood from the road, for a flat disc of 2 m (the 5-prop plane spans 1.72 m). For a disc of 4.4 m it was 21 of 35.
- **Where it acts:** in each page that has the woods. The valley carries the woods' answer (`V.hang`), and `proc/pickups.js`'s `at` asks for it. A valley with no woods keeps its places. A place comes from the seed alone, so it is the same whatever way the woods were planted. A pickup shows once its trees stand.
- **The cost:** 0.4 ms on the machine that built this, once for each new pickup, about one a second in flight.
- Tests: `test/unit_cover.js`.
- Not built: band pickups that move farther from wood as the plane grows.

## The live plane

- The 5-prop plane, whole, with the bands of endless flight, in level flight 16 m before the first trees. The controls are the game's: drag the trailing edge of a wing, the tail or a fin. The auto trim, the slow motion in a hit and the following cam are the game's too.
- The page has none of the game's other parts: no spider, no repairs, no pickups, no birds, no sound. The game has them all.
- The valley's origin moves to the forest's middle by whole meters. Far from the origin the 5-prop plane comes unglued in still air (found 2026-12-26 on build 240's own step: 0 broken ends near the origin, 30 in 2 s at 857 m). That is a fault of the step and not of the forest.

## The view past the trunks

Tony, 2026-12-26: "1. Then 3." (the camera first, then the trees that fall). Before this the view passed through a trunk that stood between the eye and the plane.

- The eye goes round such a trunk, on the side with the shorter way, and comes back once the line is clear. It does not come nearer to the plane, and the steps of the physics do not wait for it. The rule is `aside` in `proc/rig.js`. It asks `woods.trunks` for the trunks near the line, and it looks a quarter of a second ahead.
- Only the trunks count. The view still passes through branches, crowns and deadfalls.
- A world with no woods (`Wn.wood` null) has none of this.
- The game takes `forestlab/woods.js` and `forestlab/limbs.js` as they stand here.
- What still hides the plane: when the eye must change to the other side, it goes across the trunk once, and quickly.
- How long a trunk hid the plane, in made-up flights through these woods (`test/unit_cover.js` has the short forms):

| case | before | now |
|---|---|---|
| planned ways through the lanes | 0% | 0% |
| the plane lies near trunks | 3.3% | 0% |
| hard turns, up to 109 degrees a second, 656 s | 2.5%, at most 1.3 s | 1.6%, at most 0.6 s |
| a crash into a trunk and the 40 s after it | 4.7%, once for 3.8 s | 0.9%, at most 0.6 s |

(Counted again with forest lab 19. The numbers up to then, 5.7% to 1.0% in a crash, came from trees of twice the page's size.)

## Claude's numbers, not Tony's

The 1.5 s, where the live plane starts, and the 25 mm from which on wood holds the plane.

The view: 0.4 m past a trunk's bark, the quarter of a second ahead, and how fast the eye goes round.

The 0.9 m, the border's 4.5 m, the 10 m to the old trees, how much taller an old tree is, the distances of the passes, 5% and 7%, how much color a crown keeps near the ground (20%, blossom 34%), each kind's habit in `tree.js`, and the heights where the color comes in. Those are the brush lab's 22 m and 92 m times the world's scale, so 11 m and 46 m here.

## Not in it yet

- Bark panels, and the splat into a crack.
- Wind.
- The far trees draw to 420 m. Past that none stand.

## To make it again

`python3 -I forestlab/build.py`
