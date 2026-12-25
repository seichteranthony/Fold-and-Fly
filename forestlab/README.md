# The forest lab

One page that draws the recorded flight of the 5-prop plane through a forest, so the trees, their look and their GPU cost are settled before they go into the main build. The game's own files are not changed by it.

Live: `forestlab/` on the game's site. It replaces the first forest page, a copy of the whole game, which missed the flight rules, the generation plan, the performance guide and the art style (Tony, 2026-12-25).

## Tony's calls, 2026-12-25

- **The kinds:** Japanese cherry, elm, birch and oak.
- **The trees:** "The spec trees. It's a whole pass based thing that build them from simple lines to close up trees as we get close enough to need that detail and only builds up what we're flying toward." (spec 5.4)
- **The color:** ink low down, more color as the plane climbs. "yeah like the game. The stipple grasses, the shaded sands."
- **The room:** "Enough space to struggle through the lanes with the 5 prop plane and a little room to maneuver.  Branches/deadfalls do cross randomly but mostly its the trunks once you're through the outer covering of the forest."
- **The season:** "The dart phase will start in cherry blossoms then whatever time we land on rolls." The page shows cherry blossom time only.

## The parts

| File | What it does |
|---|---|
| `woods.js` | Which tree stands where in the game's own valley, the lanes between them, and how much sky each one sees |
| `tree.js` | A tree's lines, pass by pass, from its seed |
| `paint.js`, `paint.wgsl` | The queue of what gets built, the store, and the three draws |
| `lab.js`, `page.js`, `shell.html` | The three scenes, the GPU timing, the page |
| `build.py` | Writes `index.html` |

The brush, the land, the sky, the camera and the tape are the brush lab's (`brushlab/`, lab 6).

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
- A limb is one stroke through all its lines, a smooth curve (`vsLm`). The physics can take the same points as capsules: each holds its place and its radius.

## The lanes

- The plane is 1.72 m wide (measured from its last form). The planting keeps the span and 0.9 m between the bark of any two trunks. Trunks lean, so at the plane's height the gaps are 2.3 m or more, and the middle one is 3.1 m (7,800 trees measured).
- The outer covering is not a special tree. A limb lives where it sees the sky, so a tree at the edge keeps low limbs on its open side, and one inside has a clear trunk of about 4.7 m under its crown.
- By chance: a deadfall beside 5% of the trees inside, and a bare limb across the lane on 7%.
- The flight through the forest is planned so that the wing's tips stay clear of each trunk, deadfall and bare limb. It passes through leafy limbs at the edge where it must.

## Claude's numbers, not Tony's

The 0.9 m, the distances of the passes, 5% and 7%, how much color a crown keeps near the ground (20%, blossom 34%), each kind's habit in `tree.js`, and the heights where the color comes in. Those are the brush lab's 22 m and 92 m times the world's scale, so 11 m and 46 m here.

## Not in it yet

- The physics: the plane hits nothing on this page. The limbs that the plane may meet in the next 1 to 2 s go to the step next.
- Bark panels, breaking limbs, and the splat into a crack.
- The other seasons, and wind.
- The far trees draw to 420 m. Past that none stand.

## The scale fix

`whereAt` in `brushlab/land.wgsl` mixes the world's meters with the valley's own, so at the world's scale of 0.5 the stipple goes missing past the ground mesh. `build.py` puts the two-line fix into this page alone (`FIX`). It leaves `build.py` when the brush lab has it.

## To make it again

`python3 -I forestlab/build.py`
