# The forest lab

One page with a forest in the game's own valley. You fly the 5-prop plane through it on the game's own step, and the trees are solid. Three more scenes show the trees along a recorded flight. So the trees, the crashes and their GPU cost are settled before they go into the main build. The game's own `index.html` has no trees.

Live: `forestlab/` on the game's site. It replaces the first forest page, a copy of the whole game, which missed the flight rules, the generation plan, the performance guide and the art style (Tony, 2026-12-25).

## Tony's calls, 2026-12-25

- **The kinds:** Japanese cherry, elm, birch and oak.
- **The trees:** "The spec trees. It's a whole pass based thing that build them from simple lines to close up trees as we get close enough to need that detail and only builds up what we're flying toward." (spec 5.4)
- **The color:** ink low down, more color as the plane climbs. "yeah like the game. The stipple grasses, the shaded sands."
- **The room:** "Enough space to struggle through the lanes with the 5 prop plane and a little room to maneuver.  Branches/deadfalls do cross randomly but mostly its the trunks once you're through the outer covering of the forest."
- **The hits:** "Trees next. Continue.", then "Hit the trees next*" (23:48Z).
- **The speed**, 2026-12-26: "Performance metrics pass. Sample everything trim expensive first. Looks pretty good." Then: "The generation is the part meant to be on cpu, this should join the world renderer."
- **The season:** "The dart phase will start in cherry blossoms then whatever time we land on rolls." Every scene starts in blossom, and the page's season button goes on to the next season. In the game the flight has to roll it.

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

The brush, the land, the sky, the camera and the tape are the brush lab's (`brushlab/`, lab 8, commit 6fb3f30). The step and the controls are build 243's.

## How a tree builds up

| Pass | What comes | From (m, for a tree ahead) |
|---|---|---|
| 0 | a blob and a strike, one sprite | as far as the eye sees |
| 1 | the trunk and its limbs, in lines of 1/3 m | 46 |
| 2 | the branches | 25 |
| 3 | the twigs with their leaves | 11.5 |
| 4 | the roots and the grass at the foot. The bark comes with the trunk's width on the screen | 8 |

- Each pass starts from the lines of the one before and changes none of them, so a tree never changes its shape. Its strokes draw themselves from root to tip as it comes nearer.
- A tree on the plane's way counts by its distance. One off the way counts as 1.9 times as far, one behind as 3 times. So the work goes to what the plane flies toward.
- One job is one pass of one tree. A frame does jobs for up to 0.5 ms. The store has a fixed number of blocks, and nothing is allocated in a frame.
- A limb is one stroke through all its lines, a smooth curve (`vsLm`). The step takes the same points as capsules: each holds its place and its radius.

## The hand-over from the growth to the painter

`FBF.store.create` gives back one object, and nothing else goes across.

| What | Where |
|---|---|
| `tables[61]` | The points of the lines. Two vec4s a point: its place and its radius (m), then its way along its stroke (m), the stroke's length (under 0 at its last point, 0: no line), 8 times what it is and its kind, its seed |
| `tables[62]` | The pages of lines to draw, far ones first: the first of 32 lines, how far their pass has grown (0 to 1), how much of it the next pass has taken over, the bark's detail |
| `tables[63]` | The trees. Three vec4s a tree: its foot and its height, then its crown's radius, its trunk's radius, its kind, its seed, then its lean, where its crown begins, how open it stands |
| `tables[64]` | The far trees to draw, far ones first: the tree, and how much of it shows |
| `tables[65]` | The dabs. Two vec4s a dab: its place and its size (m), then its seed, how high it sits in the crown, its kind, 0 |
| `tables.dabs` | The pages of dabs to draw, 16 dabs each, as in 62. The fourth number is the pass. They take binding 62 in the dabs' draw |
| `tables[60]`, `[67]`, `[68]` | The crowns' map from above (red the shade, green the fallen blossom): its place, the picture and its sampler. The land reads them too (`wooded`) |
| `n`, `np`, `nd` | How many far trees, pages of lines and pages of dabs this frame draws |

The frame's order: `FBF.store.update` on the CPU, then in the encoder the strips of the land's washes, the far crowns' own picture, then in the main pass the land, the far crowns, the far trunks and the lines, then the plane, then `FBF.paint.over` (the dabs). `FBF.land` calls the trees' painter by itself (`L.woods`), so `lab.js` has no stand-in for the encoder any more. The crowns' picture draws the land into its own depth first.

**The painter's steps** (`brushlab/steps.js`, by Tony's order): how much of the trees a picture gets depends on the time that is left. `plan` in `paint.js` sorts the store's pages into four lists: trunks, limbs and branches come with the flight path, the far trees and the crowns' large washes with the large paint, and twigs, roots, clumps, petals and leaves with the fine detail. The near ones of each list come first. For that it reads three more things of the hand-over: `pg` and `dg` (the pages as the store lists them) and `n0` (where each pass's points begin). The nearest 40 pages of trunks and limbs show in every picture, because the plane can hit them. The time is 10 ms a picture on this page (`TIME` in `lab.js`, Claude's number). `FBF.forest.pass` paints with no limit, so Measure's ladder shows every part.

## The seasons

The painter does all of it, and the growth knows nothing of it (`season` in the numbers for the picture, `seasons` in `brushlab/land.wgsl`): 0 is blossom, 1 summer, 2 autumn, 3 winter, and every part of a number goes over from one into the next. A crown's color comes from `tint`, and `leaves` says how many of its leaves are there. The dabs that fell are not drawn, and a far crown without leaves is a haze of twigs. Under the trees lie petals in spring and leaves in autumn. In winter the shade is lighter. The land's own green goes to gold, and in winter to bare paper.

The colors after blossom time are Claude's pick: green in summer, red cherries, golden elms and birches and rust oaks in autumn, and in winter bare twigs, with a few dry leaves on the oaks.

## The speed

Tony's phone (Galaxy S20 Ultra, 1080 x 2033) on lab 4, 2026-12-26: 28.8 ms a picture at the edge, 25.7 among the trunks and 17.6 over the crowns. The far trees took 18.2, 16.4 and 10.7 ms of it, all the lines 0.1 to 2.9 and all the dabs 0.1 to 1.4. The CPU took 8.6 to 9.0 ms a frame for the trees.

- **The far trees** (lab 5): each tree was one box round its crown and its trunk. Together the boxes covered the screen about four times, and more than half of that was empty. Now the crown is eight corners and the trunk a strip. The crowns paint at half the size, as the land's washes do. The trunks stay at the full size, because they are ink. So they paint about a fifth of the pixels, and one cheap copy lays the crowns over the land. The phone has not timed it yet.
- **The growth on the CPU** (lab 6): each frame asked 3,000 trees twice, each an object of its own in memory. Now what a frame asks of a tree lies in one row of numbers (`store.js`'s `at`, `woods.js`'s `B` and `G`). On the machine that built this page the trees' work fell from 0.30 to 0.36 ms a frame to 0.09 to 0.12, and a look for wood from 0.13 to 0.06. The tables that go to the painter are the same to the last bit over 1,200 frames. A part of the phone's 9 ms may be code that the browser had not made fast yet: lab 4's Measure ran it about 60 times, and here the first 60 frames cost up to 15 times the later ones. The live flight in Measure runs long enough to show the true number.

## Measure

The button samples every part of a frame and lists the parts by cost. First the picture: three scenes as a ladder, from empty pictures to all of it, one part more on each step, at the full size and at a quarter of the pixels (in brackets). Then the live flight: the plane flies on with no hand on it until it hits a tree, on the screen and in real time. It gives the GPU's time a step with no wood near, with wood on the way and in contact, where a step goes, the CPU's time for each part of a frame, and the late frames.

## The lanes

- The plane is 1.72 m wide (measured from its last form). The planting keeps the span and 0.9 m between the bark of any two trunks. Trunks lean, so at the plane's height the gaps are 2.3 m or more, and the middle one is 3.1 m (7,800 trees measured).
- The outer covering is not a special tree. A limb lives where it sees the sky, so a tree at the edge keeps low limbs on its open side, and one inside has a clear trunk of about 4.7 m under its crown.
- By chance: a deadfall beside 5% of the trees inside, and a bare limb across the lane on 7%.
- The flight through the forest is planned so that the wing's tips stay clear of each trunk, deadfall and bare limb. It passes through leafy limbs at the edge where it must.

## The hits

The spec (5.4): "Only stuff we might hit enters the gpu physics sim, and only the part we will hit."

- Every 6 steps `limbs.js` takes the plane's newest place, its speed and how its course turns, and lays out its path for 1.5 s of game time. Each painted line of wood that comes within the plane's own reach of that path (its farthest joint, and 0.31 m for how far it can bend off the path until the next look) goes to the step.
- The lines are the painter's own points (`D.A`), so the plane hits what the page shows. The step holds 512. On the planned way through the forest it held 7 in the middle look and 110 at the most (770 looks), and each line that the plane could reach in the next 0.25 s was there (1,093 of 1,093).
- One look costs 0.06 ms in the middle and 0.23 ms at 99% on the machine that built this page.
- Wood of 7 mm across or more stops the plane. Thinner twigs and the leaves let it through: a twig 0.5 m long and that thin breaks at the force that breaks a stick of the plane, both of the same wood.
- In the shared files: `particle/frame.wgsl` (touchJ and touchS loop over the scene's capsules and then these lines), `particle/engine.js` (`setWood`), `test/cpu_step.js`. With no wood the step gives build 242's result to the last bit, on a software GPU, in the air and in two crashes, and so does the CPU step in a nosedive. No phone has checked it.
- Limbs do not bend or break, and trees do not fall yet.

## The live plane

- The 5-prop plane, whole, with the bands of endless flight, in level flight 16 m before the first trees. The controls are the game's: drag the trailing edge of a wing, the tail or a fin. The auto trim, the slow motion in a hit and the following cam are the game's too.
- The page has none of the game's other parts: no spider, no repairs, no pickups, no birds, no sound.
- The valley's origin moves to the forest's middle by whole meters. Far from the origin the 5-prop plane comes unglued in still air (found 2026-12-26 on build 240's own step: 0 broken ends near the origin, 30 in 2 s at 857 m). That is a fault of the step and not of the forest.

## Claude's numbers, not Tony's

The 1.5 s, the 7 mm (from a twig's length of 0.5 m), and where the live plane starts.

The 0.9 m, the distances of the passes, 5% and 7%, how much color a crown keeps near the ground (20%, blossom 34%), each kind's habit in `tree.js`, and the heights where the color comes in. Those are the brush lab's 22 m and 92 m times the world's scale, so 11 m and 46 m here.

## Not in it yet

- Bark panels, bending and breaking limbs, and the splat into a crack.
- The view passes through a trunk that stands between the eye and the plane.
- Wind. Seasons that roll by themselves with the flight.
- The far trees draw to 420 m. Past that none stand.

## To make it again

`python3 -I forestlab/build.py`
