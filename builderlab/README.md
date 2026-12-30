# The builder lab

The place for the plane builder, where the player sets the layout of the plane and the spider builds it. Tony, 2026-12-26: "Create a subfolder and a plan for the builder."

- The builder: `builderlab/maker/index.html`, live at https://seichteranthony.github.io/Fold-and-Fly/builderlab/maker/. The player drags the wing, the body, the tail, the nose and the cabin, and sees what the plane gains, what it pays and why.
- The builder's plane in flight: `builderlab/fly/index.html`, live at https://seichteranthony.github.io/Fold-and-Fly/builderlab/fly/. It is the whole game with the plane that the builder's Fly button sends. With no such plane it flies shape A. It keeps its saved flights apart from the game's.
- The plan as a page: `builderlab/index.html`, live at https://seichteranthony.github.io/Fold-and-Fly/builderlab/.
- One move for the wing ends and the body: `builderlab/moves/index.html`, live at https://seichteranthony.github.io/Fold-and-Fly/builderlab/moves/. Recorded flights of a small plane that changes with one pull. `moves/README.md` says how they are made.
- Both moves to fly: `builderlab/moves/game/index.html`, live at https://seichteranthony.github.io/Fold-and-Fly/builderlab/moves/game/. It is the whole game with two more buttons. `moves/game/README.md` says how it works.
- The plan: `PLAN.md`. Change the plan there, and nowhere else.
- Nothing here is part of the game yet, and nothing here changes the game's files. `fly/patch.py` holds shape A, and what the player's plane needs, as changes to them.

## Files

| File | What it does |
| --- | --- |
| `PLAN.md` | The plan: the calls for Tony, the shape, the handles, the steps, and what must survive |
| `build.py` | `python3 -I builderlab/build.py` writes `index.html` from `PLAN.md` and `pictures/` |
| `index.html` | The plan as one page for a phone |
| `maker/layout.js` | The player's plane as nine numbers and the clay, and the game's own design that follows from them |
| `maker/plane.js` | The plane maker: a plane of one size from a layout, and the frame of all sizes for the game |
| `maker/measure.js`, `maker/strength.js` | What a plane can do, from the game's own air, weights and trim. No table |
| `maker/lessons.js` | The words: what each number means, and why a handle changes it |
| `maker/worker.js` | The page's helpers: they make and measure planes on the phone's other cores |
| `maker/draw.js`, `maker/page.js`, `maker/shell.html` | The picture, the handles and the page |
| `maker/build.py` | `python3 -I builderlab/maker/build.py` writes `maker/index.html` from these files and the game's own |
| `maker/reshape.js`, `maker/refit.js` | A new shape in flight: the bend of the wing, and the slide of the wing's length, the tail, the nose and the cabin |
| `maker/begin.js` | The size of the player's plane on the flying page: a new flight begins with the builder's count of engines, a flight that goes on grows or shrinks to it, and at home the plane stands whole in that size |
| `maker/check.js`, `maker/lessons_check.js`, `maker/reshape_check.js`, `maker/refit_check.js`, `maker/plane_check.js` | The builder's tests, on a tree from `fly/build.py --tree`. The last one needs no tree. It compares the plane maker with the game's own generator |
| `fly/patch.py` | Shape A: each change to the game's files, as the old text and the new text, with its reason |
| `fly/build.py` | `python3 -I builderlab/fly/build.py` writes `fly/index.html` from the game's own files and `patch.py`. With `--tree DIR` it writes the changed game into a new folder, for the unit tests and the tools |
| `fly/index.html` | The game with the player's plane, or shape A |
| `moves/` | The lab for one move: the plane that folds and opens, its flights, and the page that shows them |
| `moves/game/` | The game with both moves, as `moves.js` and `patch.py` |
| `pictures/` | The planes from above, drawn from the generator's own joints and sticks |

## The numbers in the plan

Shape A comes from the game's own generator with the changes of `fly/patch.py`, so these commands give its results again:

```
python3 -I builderlab/fly/build.py --tree /tmp/shapeA
cd /tmp/shapeA
node test/unit.js
node tools/dive_out.js 1.67 0 0,1,2,3,4,5,6,7,8 12
node tools/expect_study.js
```

The unit tests print the margins of the nine planes at 0 degrees of attack, as the spec asks (9.1). The nosedive in the plan is the unit tests' own, at five speeds: 9.4, 9.7, 10, 10.3 and 10.6 m/s. One speed alone misleads, since a crash falls out differently each time. When a newer game moves a place that `patch.py` changes, `fly/build.py` stops and names it.

Shape B comes from the plan's first study. In the builder a wing that sweeps from the middle is the bend dot, dragged back.
