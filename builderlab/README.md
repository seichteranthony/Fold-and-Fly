# The builder lab

The place for the plane builder, where the player sets the layout of the plane and the spider builds it. Tony, 2026-12-26: "Create a subfolder and a plan for the builder."

- The page: `builderlab/index.html`, live at https://seichteranthony.github.io/Fold-and-Fly/builderlab/. For now it shows the plan. The builder's test page takes its place in step 3 of the plan.
- The plan: `PLAN.md`. Change the plan there, and nowhere else.
- Nothing here is part of the game yet, and nothing here changes the game's files.

## Files

| File | What it does |
| --- | --- |
| `PLAN.md` | The plan: the calls for Tony, the shape, the handles, the steps, and what must survive |
| `build.py` | `python3 -I builderlab/build.py` writes `index.html` from `PLAN.md` and `pictures/` |
| `index.html` | The plan as one page for a phone |
| `pictures/` | The planes from above, drawn from the generator's own joints and sticks |

## The numbers in the plan

Shape A comes from the game's own generator with new numbers, so these commands give its results again:

```
A='{"tips":{"bays":5,"rise":15,"sweep":25},"tailArm":5,"keelAhead":9,"keel":9,"keelMin":9}'
node tools/forms_study.js 0,1,2,3,4,5,6,7,8 "$A"
node tools/dive_out.js 1.67 0 0,1,2,3,4,5,6,7,8 12 "$A"
```

`forms_study.js` prints a margin at the slow flight's attack. The plan gives the margin at 0 degrees, as the spec asks (9.1).

Shape B comes from a trial of the new plane maker, one count of engines at a time. The trial is not in this folder. Step 2 of the plan builds the plane maker, and then B gets its numbers again.
