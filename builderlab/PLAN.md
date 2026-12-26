# The plane builder: the plan

Draft of 2026-12-26. This is only a plan. The builder is not built, and no file of the game changed.

## What the builder is

The player sets the layout of the plane with a few handles. The spider then changes the plane to that layout, one part at a time, in flight or on the ground.

> "Basically instead of an explicit plane of pieces, the player defines the wing sweep, prop spacing and location." (Tony, build 71)

> "the default plane has to be good enough that people think they can do it cooler. And give them the tools to make it their very own." (Tony, build 71)

So the plan has two parts: a better default shape, and then the handles.

## The calls for Tony

1. **Which shape comes first?**
   - A: the outer wing sweeps.
   - B: the whole wing sweeps from the cabin out.
   - Claude's pick: A. It fits the frame that the game has today. B then becomes the first layout that the builder makes.
2. **What does one layout cover?**
   - A: every size, from 1 to 5 engines.
   - B: one count of engines, so the player makes five layouts.
   - Claude's pick: A. "There is only the one matchstick plane, that smoothly grows larger."
3. **What happens when a layout does not balance?**
   - A: the builder moves the weight in the nose, and a handle stops where the plane can not fly.
   - B: the page shows a warning, and the player can build it.
   - Claude's pick: A.
4. **Are the six handles below right?**
   - A: yes, these six and no more.
   - B: a different list.
   - Claude's pick: A. New controls need Tony's yes.

Who changes the shape is clear. Tony, 2026-12-25, in the build chat: "Ill have a different tobot redesign the plane." Claude's reading: this channel does it.

## The shape

![Today's plane, shape A and shape B from above, with 1, 3 and 5 engines](pictures/shapes.png)

A bay is one matchstick, 48 mm. The table shows the plane with 5 engines.

| | Today | A | B |
| --- | --- | --- | --- |
| Sweep | 3 bays, 20° | 5 bays, 25° | all, 20° |
| Lean of the wing ends | 15° | 15° | 20° |
| Tail behind the wing | 3 bays | 5 bays | 5 bays |
| Nose ahead of the wing | 8 bays | 9 bays | 8 bays |
| Length | 0.84 m | 0.98 m | 1.17 m |
| Span | 1.70 m | 1.71 m | 1.60 m |
| Weight | 227 g | 236 g | 234 g |
| Balance margin | 0.07 | 0.10 | 0.15 |

- **Balance:** both shapes fly level with 1 to 5 engines, and both come out of a dive at 1.67 times their speed. Each keeps a margin over 0.06, the limit in the game's own test.
- **The nose of shape A:** with today's nose, a plane with 5 engines and no cabin went under that limit. One more bay of nose fixes it. That bay also gives a longer band spar.
- **Engine out:** the fins need less travel than today, 10 degrees at most. Today they need up to 11.
- **Roll:** with still strips, a plane with two engines or more still rolls slowly into a turn. The wing's own hold stops that, as it does today. Both shapes roll more slowly than today's plane.
- **Strength:** shape A breaks more than today's plane. After a straight nosedive at about 10 m/s with 1 engine, 43 to 52% of its joints still stand together, and today 85%. The game's test asks for 45%. So step 1 must also make the longer body stronger.
- **The limit of the study:** the balance and the dives used a stiff plane on the CPU. Shape B has no crash test yet, and its study left out the planes with no cabin. No shape flew on Tony's phone yet.

## The handles

![The six handles on a plane with three engines](pictures/handles.png)

1. **Wing tip:** the sweep, the lean and the length of the outer wing.
2. **Wing bend:** a place where the wing takes a new angle, for a wing that leans up more at each bend.
3. **Engine:** its place along the wing. The promote and demote buttons keep the count.
4. **Tail:** how far back it stands, and how wide it is.
5. **Nose:** the length of the band spar.
6. **Cabin:** its length, and one body or two.

Both sides change together. The picture follows the finger at once. The page calculates the flight when the finger lifts, not all the time.

Later: the crew's posts, the gun places, and the slider that holds a size.

## The steps

Each step is small and has its own test. The tests here use the small planes. Tony's phone runs the accept test.

1. **The new default shape**
   - Work: new numbers for the plane, a stronger body, and a small change to the long wing.
   - Test: the balance and dive study at each size, the nosedive, and the unit tests.
   - Phone: the accept test, then a flight with 1, 3 and 5 engines.
2. **The plane maker** (in this folder)
   - Work: one file that makes a plane of one size from a layout.
   - Test: with today's numbers it gives today's planes, stick by stick.
   - Phone: nothing.
3. **The builder page** (in this folder)
   - Work: the plane from above with its handles, its weight, its parts and its balance.
   - Test: 200 random layouts. Each one flies level, or its handle stops.
   - Phone: how the handles feel, and how long the answer takes.
4. **Fly your layout** (in this folder)
   - Work: a Fly button. The spider builds the layout from the start plane.
   - Test: three layouts with 1 and 2 engines. No part cracks in level flight.
   - Phone: the same layouts with 5 engines.
5. **Change the plane at rest, then in flight**
   - Work: a frame that holds the plane that stands and the next piece of the new layout.
   - Test: a new sweep and a new tail place with 1 engine. No part cracks.
   - Phone: the same changes in flight with 3 engines, and the frame rate.
6. **The builder in the game**
   - Work: the button, the page, and the layout in the save. The old plane maker goes out, so one way stays.
   - Test: all unit tests, and a saved flight that comes back with its layout.
   - Phone: the full accept test.
7. **Later:** the crew's posts, the gun places, the shot plane that shrinks to a stable layout, storage and materials.

## What the code can do today

- **Ready:** the engine spacing, the wing ends, the tail's distance, the fins, the nose and the cabin's length are numbers today.
- **Fixed:** the wing between the engines is straight. One frame holds all nine planes (each count of engines, with and without the cabin), and they share parts. A sweep from the cabin out makes the plane with two engines lopsided.
- **Fixed:** five engines is the most.
- **Missing:** the game can not go from one layout to another in the air. A new layout starts a new flight.

So the one large change is a plane maker that makes one size at a time. A trial of it gave the same count of joints, sticks and squares as the game's planes at 1 to 5 engines. It also made shape B.

## How the spider changes the plane

![Three engines, from today's plane to shape A: 495 sticks come off, 552 go on, 763 stay](pictures/change.png)

A stick that has the same place in both layouts stays. The spider changes only the red and the green sticks, with the rules that she has today.

The GPU pays for each part in the frame, also for a part that is not built. With 5 engines, today's plane and shape B together need about 3,330 sticks. The game's frame has 2,246. So a large change goes in pieces: one pair of engines or wing ends at a time.

## What must survive

**Works with any layout, because it reads the plane as it stands:**

- The sticks, the glue and the paper that bend, crack, tear and wear
- The air, the auto trim, the nose hold and the wing hold
- The strips and the player's touch on them
- The bands, the engines and the hamster
- The breaks, the loose pieces, the crane and the slow motion
- The inventory, the pickups and the birds

**Knows today's nine planes, so it must read the layout instead:**

- The growth from 1 to 5 engines, promote and demote
- The spider's order, both sides at once, and her balance rule
- The cabin, its windows and its two halves
- Which part goes first when parts run short
- The band limit for the next engine
- The wheels, the pins, the float and the webs

**Needs a new rule:**

- **The super build's long wing:** it becomes the same layout with a longer outer wing.
- **Home, the saved flight and the replay:** each keeps the layout with the plane.
- **The guns and the crew:** their places come from the layout.
- **The phone's budget:** a layout has a largest size. The page shows it before the spider starts.

## Tony's calls so far

Where two calls differ, the later one holds.

- **2026-12-02:** the builder works in flight or on the ground, one part at a time. The page calculates once per 20 s or on a change of view.
- **2026-12-15:** one plane that grows smoothly. This replaced a design for each count of engines (build 80).
- **2026-12-15:** "A little bit of wing sweep angle is desirable. Lower dihedral is desirable. Stable flight is desirable." This replaced the call of builds 68 to 70 for no swept wings.
- **2026-12-22:** two and four engines have two bodies with half a cabin each. "I liked the pushed back tail with a little sweep on the wing."
- **2026-12-23:** the player promotes and demotes the plane. This replaced growth that started by itself.
- **2026-12-24:** the player's plane stays the target after a loss, and both sides change equally.
- **2026-12-25:** "Redesign the plane some. I think we lost our wing sweep entirely, and the tail goes way back." Claude's reading: more sweep, and a tail farther back.
- **2026-12-25, later:** "we might upgrade to a plane builder. Ill have a different tobot redesign the plane."
- **2026-12-26:** "Create a subfolder and a plan for the builder."

## How it comes into the game

Steps 2 to 4 stay in this folder and read the game's files as they are. Steps 1, 5 and 6 change files that other conversations work on. Each goes in as one small patch on the newest build.

| Files | Conversation | Steps |
| --- | --- | --- |
| `grow.js`, `grown.js`, `spider.js` | build chat | 1, 5, 6 |
| `main.js`, `snapshot.js`, `shell.html` | build chat | 5, 6 |
| `float.js`, `webs.js`, `motor.js` | build chat | 6 |
| Spec, section 9.1 | spec | 1, 6 |
| Gun places | weapons | 7 |

The other labs that show the plane need a new copy of it after step 1.
