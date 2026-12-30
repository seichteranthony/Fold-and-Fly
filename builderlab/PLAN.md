# The plane builder: the plan

Written on 2026-12-26. Tony took all four picks on the same day: "Go with all four picks". The builder has its first test page since 2026-12-29: [build a plane and fly it](maker/). The game itself has no builder yet.

## What the builder is

The player sets the layout of the plane with a few handles. The spider then changes the plane to that layout, one part at a time, in flight or on the ground.

> "Basically instead of an explicit plane of pieces, the player defines the wing sweep, prop spacing and location." (Tony, build 71)

> "the default plane has to be good enough that people think they can do it cooler. And give them the tools to make it their very own." (Tony, build 71)

> "It's not meant to be a binary choice. We are meant to make a flexible builder that allows the player to tweak the base plane into plane a or similar and give them feedback on the performance tradeoffs. This is, in its roots, a game where kids learn about flight." (Tony, 2026-12-29)

So today's plane stays the base. The player changes it with the handles, and shape A is one plane that the handles reach. Each change shows what the plane gains, what it pays, and why.

## The builder page

The [builder](maker/) has the plane with orange dots on it, for 1 to 5 engines. A drag changes the real plane, stick by stick.

| Dot | What it changes | From | To |
| --- | --- | --- | --- |
| Wing | the bays from the last engine to the wing's end. With 1 engine that is half of the wing | 4 | 12, and 10 on the base plane |
| Wing | how far the ends go back | 0° | 45° |
| Bend | the bays of each end that bend up | 2 | 8 |
| Bend | how far the whole wing goes back from the middle on. Below 0° it points ahead | -15° | 35° |
| Lean | how far the ends bend up | 0° | 40° |
| Engine | the bays from one engine to the next | 4 | 9 |
| Body | the bays between wing and tail | 1 | 9 |
| Tail | the bays from its front to its back | 1 | 4 |
| Nose | the bays ahead of the wing | 5 | 13 |
| Cabin | the bays of cabin ahead of the wing, from 2 engines on | 3 | 9 |

- **The eight numbers:** speed, glide, tight turns, quick roll, steady nose, steady wings, strong, and the load that the wings carry. Each has a bar, and a line on the bar shows the base plane.
- **They are measured, not looked up.** The page makes the plane with the game's own generator, and it measures it with the game's own air, weights and trim. The strength comes from the bend of each stick in level flight. In the check it fits the game's own step to 98% or better.
- **The gold on the bars** for speed and glide is what the best feathers add. It is measured too: the game's own trim flies the same plane all in the golden eagle's feathers. A tap on the word says how much the shape gives, how much the feathers give, and both together.
- **The blue flag on a bar** is the player's best so far: the best that any of the player's planes reached with that count of engines (Tony, 2026-12-30: "Add the mark"). Only a plane that flies in all sizes counts, and the page measures each such plane in all five. The flag shows once a plane beats the base plane. When the game itself changes how the base plane flies, that best starts anew. A bar never runs full: past one and a half times the base plane its steps get smaller, so there is always room for a better plane.
- **The reason:** after a drag the page says the largest gain and the largest cost, each with one short reason. The measurement picks the line. A script checks that each line fits a change that the planes show (`maker/lessons_check.js`).
- **The balance:** the builder puts clay in the nose and in the hubs, so the plane balances with each count of engines. Clay in the nose helps the plane with one engine. When a hub needs more than 7 g, the engines on the wing stand farther ahead instead. With the base layout this rule gives the game's own numbers.
- **The arrows** show where a dot can go. An arrow goes away at the end of its number, and where the page tried the next step and that plane did not fly (Tony, 2026-12-29: "Hide invalid travel arrows when at extents.").
- **A dot stops** where the plane cannot fly level in one of its sizes: the tail is too heavy for 9 g of clay, or the nose is too heavy for the tail, in paper or in the best feathers, or the long wing twists in the fast air of the best feathers. A wing that points back holds better there, so it can be longer. The page says which one, and what to change first. When a drag goes past that place, the dot steps back until the plane flies, and it stays there (Tony, 2026-12-29, on that question: "Let it stay"). The page then also says what the plane gained and paid on the way.
- **Fly it** takes the plane to the [flying page](fly/): the whole game with that plane. Its saved flights stay apart from the game's.
- **The views:** all, top, front and side. The camera turns smoothly from one to the next, a tap on a dot goes to the best view for it, and a finger on the background turns the plane.
- **The cabin:** it has 2 to 10 windows, and 6 on the base plane. The page tells the count, because a longer cabin changes the flight only a little: 2 bays more cost 2% of the glide.
- **Not there yet:** a bend for each engine.

## One wing, on one floor

Tony, 2026-12-30: "Biplane and vertical stacking changes too much about the game I think. Let's walk that back."

- **What went out:** the second wing over the first one, and the engines on two floors. The builder had both from 2026-12-29 to 2026-12-30, up to build 345, and their code is in the history of the repository.
- **What stays:** one wing with its bend, its length and its ends, the tail, the nose, the cabin, and up to 5 engines side by side.
- **A plane from that time** that the page still has comes back with one wing and with its other numbers.
- **The rule for a new part:** it comes out of a part that is there, along the way that the finger pulls. So there is no menu.

## One design for all sizes

Tony, 2026-12-30, after his first try on his phone: "I made a plane but it said only 2 engines but I made it with 3..." and "Also it should always be designing an all sizes plane."

- **Each design is one plane in five sizes,** from 1 engine to 5. A dot goes only as far as the plane still flies level in all of them, opens from one engine to two in flight, and fits the game's 8,192 parts. Else it stops, and the page says why. No plane keeps one count of engines any more.
- **The number on top of the page picks the size that you see.** The numbers and the reasons are for that size. The clay fits all sizes.
- **Your flight begins with that count.** Up to 2026-12-30 the Fly button did not pass it on, so each new flight began with 1 engine. A flight that goes on keeps its plane, and then grows or shrinks to that count with the game's own slides. The parts for that come with the design. The builder opens again with the count that the flight has.
- **The start:** a plane starts on the road by the farm. A wing of more than 2.7 m touches the bank and the trees there, and a plane whose balance point stands over its wheels tips onto its nose. Such a plane starts in the air over the valley.
- **Home:** on this page the plane stands at home whole, in its own size. In the main game the spider builds it back part by part. With a swept wing and 2 or 4 engines that broke the plane, because its wing stands at other places than the small plane's.
- **The phone's limit:** the game's self test still says how far the wing's button goes. The player's own count from the builder goes first. When the phone does not keep up with it in flight, the game takes an engine off, as in the main game.

## How a swept wing grows in flight

Each part of a swept plane is one part of the straight plane, moved ahead or back. So the straight plane's slide leads it, and so does the order in which the spider builds. The engines stand in a line across the sweep. With an odd count the wing's peak is at the middle engine, and with an even count it is between the two middle ones. So one half of the wing swings ahead or back while the plane opens or closes. In the slow copy of the game swept planes went from 1 engine to 5 and back to 1 with no crack.

## Five engines, and wider limits

Tony, 2026-12-30: "I think we should just cool it at 5 and stretch the limits of what we can do with that, and have it feel fun to experiment. Like faster with faster feathers should be a compounding gain."

- **Five engines is the most again,** as in the main game. The builder's flying page went to 9 from 2026-12-29 to 2026-12-30, up to build 354, and that code is in the history of the repository.
- **The wing's end and the space between the engines are two numbers now.** Up to then one number set both. So a plane can have its engines close together with long ends, or far apart with short ends. A plane that the page still has from before keeps its shape.
- **Each number goes farther** (the table is above). The limits are where the base plane still flies in all sizes with that number alone. Two numbers together can stop earlier, and then the page says why.
- **Shape and feathers multiply.** The speed at the throttle's center, in m/s:

| Plane | Paper, 1, 3 and 5 engines | Golden eagle's feathers | The feathers alone |
| --- | --- | --- | --- |
| The base plane | 3.37, 3.76, 3.67 | 5.78, 6.75, 6.70 | × 1.72 to 1.82 |
| A racer: ends 4, engines 4 apart, nose 7 | 3.79, 4.05, 4.02 | 6.15, 7.05, 7.15 | × 1.62 to 1.78 |
| A glider: ends 9, engines 9 apart | 3.18, 3.43, 3.32 | 5.67, 6.30, 6.19 | × 1.78 to 1.87 |

- **Where that comes from:** builds 358 and 359 of the main game let the pitch of the props go with the feathers, and the feathers rub less. So a plane with less drag flies faster on the same power. With 3 engines the racer's shape gives × 1.08 and the feathers × 1.74, so together it flies × 1.88 as fast as the base plane in paper.
- **What the shapes trade, with 3 engines:** the racer rolls 59° per second, and the glider 22°. The glider goes 5.2 m for each meter that it sinks, and the racer 3.7 m. The glider can carry 103 g more, and the racer 16 g.
- **Long wings twist.** In the fast air of the best feathers the ends of a long wing point down, the nose goes down after them, and the plane dives until it breaks. In the game's own step that happened to a plane with ends of 12 bays. So the builder measures it (`bent` in `maker/measure.js`): the loads of that flight, the bend of each stick, and the air over the bent squares. That gives the angle that the tail has to add. A plane that glides well gets faster from the same drop of its nose, so the angle counts times the glide. About 45 flights in the game's own step set the limit: up to 6.8 each plane flew on, and of the 17 planes above it 10 dived until they broke. With the base plane's other numbers the ends go to 10 bays. Some planes that point back a little hold 12.
- **The ends of the dots** (Tony, 2026-12-30: "your funny wings are pretty buggy at their extents."). Three faults stood behind that:
  - From 45° of lean on, the game takes the wing ends for walls, in its picture and in its air. They turned gray, and the sticks showed through the paper. So the lean ends at 40°.
  - The strips at the wing's trailing edge turned about the line square to their sticks. On an edge that points back that stretches their paper, and with 45° back each full roll broke a stick. Now they turn about the edge itself, as a hinge does (`crease` in `maker/plane.js`).
  - The first rule for the twist of long wings also stopped planes that fly well, so the dots of the body and of the bend jumped back too early. The rule above replaces it.
- **The auto trim, on the flying page alone** (`fly/patch.py`): its search for the fast flight of the best feathers takes about half as many steps now. On the longest wings it did not get there, and it flew the plane at 10 m/s. And a plane with a long nose gets a trim in good feathers too.
- **To feel it at once:** the flying page with `?feathers` at the end of its address starts your plane all in the golden eagle's feathers, in the size that you picked. That page saves nothing.
- **The limits of the step:** the game's step takes 8,192 sticks and squares on the flying page. The largest plane that the dots can make has 7,522 in all sizes.

## A new bend in flight

Tony, 2026-12-29, on the question whether a plane may change its shape in flight: "Yep. I think we start at the wingtips and adjust a rank at a time with a funny lever the spider carries our and sticks through the wing fancy like the slide, and when damaged it repairs it as though bent, from the wingtip in, tail as needed to maintain stability."

- **How to see it:** fly the plane once on the [flying page](fly/). Then go back to the [builder](maker/), and change only how the wing bends: the dots Bend and Lean, and how far the ends go back. The button then says "Bend it in flight". The flight that was on goes on in the old shape, and the spider bends the plane to the new one.
- **A rank** is one bay of the wing on each side. The spider starts at the two tips and goes in, one rank after the other. All that hangs on a rank goes along with it as it stands. When the wing inside an engine goes back, the engine and its body go back too.
- **It is real:** the design of that one rank goes slowly from its old shape to its new one, and the game's own step carries the plane through each shape between the two. The sticks get their new lengths and ways, and the air gets the new wing after each rank. In the slow copy of the game no stick cracks on the way.
- **The lever** is a long match. She carries it out on her back, throws it, and it turns once in the air. It goes through the paper beside a rib, and it swings for a moment. She leans on it, and the rank bends. A thread takes a second match on the other wing along. Then both of them flip to the next hole. One rank takes 1.4 s. On a wide wing it goes faster, so that the whole wing takes about 18 s.
- **The tail goes along with the wing.** The maker sets it for each shape, as on the builder's page. In random changes, from 1 to 5 engines, each plane on the way flies level.
- **A hit on the way:** she lets the lever go, and she pulls home what still hangs on the plane. When a part is lost on a rank that has its old shape, that rank and all ranks outside it bend at once, and she builds the part in the new shape. Then she takes the lever again.
- **A tap on bigger or smaller on the way** bends the rest of the wing at once, and then the plane grows or shrinks.
- **What starts a new flight:** no change of the plane does so now. All other numbers slide in flight (the next part).

## The wing's length, the tail, the nose and the cabin slide in flight

Tony, 2026-12-29, on the question whether the wing's length, the tail and the nose change in flight next: "Change them too" and "The tail needs a slide out tool too." 2026-12-30, on the cabin: "Yes, change them too".

- **How to see it:** as with a bend, but change any other dot: the wing's length, the tail, the nose or the cabin. The button then says "Change it in flight".
- **The tool** is a pair of rails: long matches with red heads, in paper sleeves, one on each side of each body. The body opens in front of the tail, and the whole tail runs out on them as one piece. The nose goes the same way, and its engine and the cone of the cabin go along.
- **The wing:** it opens on the outer side of each body, on both sides of a body that stands in the middle, and between the two middle bodies of an even count. A piece of new wing comes out at each of these places. The bodies move apart with their engines, on the same matches. The tail is one wing across all bodies, and its bays get wider, so it goes along in one piece. Two threads hold the outer parts of the wing while the spider winds them in.
- **The cabin:** it gets longer and shorter on its body, and its cone goes along. A plane with 1 engine has no cabin yet, so it does not feel this change, and its flight goes on at once.
- **Out and in:** what grows springs out in half a second, as the engines' slide does. What shrinks is winched in by the spider, slowly, in 6 seconds.
- **It is real:** the frame of the game's step holds the parts of the old plane and of the new one side by side. While the picture slides, one step of the flight takes the parts of the new plane in place of the old ones. Most parts are in both planes, so they stay as they are, with their cracks and their charge. The clay changes in the same step.
- **All at once:** all these numbers change in one slide. One after the other does not work: in about 30 of 160 random changes the plane between the two was too heavy at the tail.
- **With a bend too:** the wing bends first, rank by rank, and then the rest slides. In about 3 of 100 such changes the new wing cannot fly level with the old tail. Then the flight goes on in the new plane at once.
- **A hit:** the slide goes only on a plane that is whole. She mends the plane first. A plane that is hit while she winches it in flies on, and she mends it.
- **A very large plane:** the frame has room for 8,192 parts. When both planes do not fit, the frame holds fewer sizes until the change is over. When that is not enough, the flight goes on in the new plane at once.
- **Checked** (`maker/refit_check.js`): in 31 changes, with 1 to 5 engines, the new plane has each part, its weight and its speed exactly as it has them in a frame of its own.

## The four calls

Tony took Claude's pick in each one (2026-12-26).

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
| Nose ahead of the wing | 8 bays | 8 bays | 8 bays |
| Cone from the body to the tail | none | 3 bays | none |
| Clay in each wing engine's hub | 3 g | 5 g | 3 g |
| Length | 0.84 m | 0.94 m | 1.17 m |
| Span | 1.70 m | 1.71 m | 1.60 m |
| Weight | 227 g | 242 g | 234 g |
| Balance margin | 0.07 | 0.12 | 0.15 |

- **Balance:** both shapes fly level with 1 to 5 engines, and both come out of a dive at 1.67 times their speed. Each keeps a margin over 0.06, the limit in the game's own test.
- **The clay of shape A:** with 3 g of clay in each wing engine's hub, a plane with 5 engines and no cabin went under that limit. With 5 g its margin is 0.08, and today's plane has 0.06.
- **Engine out:** the fins need less travel than today, 10 degrees at most. Today they need up to 11.
- **Roll:** with still strips, a plane with two engines or more still rolls slowly into a turn. The wing's own hold stops that, as it does today. Both shapes roll more slowly than today's plane.
- **Strength:** the first shape A lost its tail in each nosedive, because the swept wing stayed whole and the thin tail pole behind it broke. Now the body runs on behind the wing and closes on the tail pole. That is the cone. In five straight nosedives at 9.4 to 10.6 m/s with 1 engine, 86% of its joints still stand together on average (84 to 87%). Today's plane keeps 72% (48 to 90%). Both numbers are from build 288.
- **The cost of shape A:** the frame that holds all sizes has 2,441 sticks, and today's has 2,246. So the phone has about 9% more to calculate. The spider needs about as long as today to finish the plane with one engine. After a landing, the plane rocks a little longer on its legs.
- **A change of the engine count:** one engine at a time, the strips hold shape A level nearly all the way, as they do today. From 4 engines straight to 1, or back, shape A loses its balance for a part of the way. Today's plane comes to the edge there too, but not so far past it. Step 5 needs a better order for that.
- **The limit of the study:** the balance and the dives used a stiff plane on the CPU. Shape A also flew with bending on the CPU, with 1 to 3 engines. Shape B has no crash test yet, and its study left out the planes with no cabin. No shape flew on Tony's phone yet.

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

1. **A second shape to aim at** (done: shape A. It is one setting of the builder, and not a new default)
   - Work: new numbers for the plane, a stronger body, and a small change to the spider's order.
   - Test: the balance and dive study at each size, five nosedives, and the unit tests. All of them pass.
2. **The plane maker** (done: `maker/plane.js`)
   - Work: one file that makes a plane of one size from a layout, and the frame of all sizes.
   - Test: with today's numbers it gives today's planes and today's frame, stick by stick (`maker/plane_check.js`: 36 of 36).
   - Phone: nothing.
3. **The builder page** (on its [test page](maker/) now)
   - Work: the plane with its handles, its numbers beside the base plane's, and the reasons.
   - Test: random layouts. Each one flies in all five sizes, or its handle stops (`maker/check.js`).
   - Phone: how the handles feel, and how long the answer takes.
4. **Fly your layout** (on the test page now)
   - Work: a Fly button. The spider builds the layout from the start plane.
   - Test: eight layouts in the slow copy of the game, from 1 engine to 3 and with 5. No part cracks in level flight.
   - Phone: the same layouts with 5 engines.
5. **Change the plane in flight** (done, on the flying page: see the two parts above)
   - Work: done. Each number of the plane changes in flight.
   - Test: a new sweep with 1, 2, 3 and 5 engines, and a hit on the way. No part cracks in level flight.
   - Phone: the same changes in flight with 3 engines, and the frame rate.
6. **The builder in the game**
   - Work: the button, the page, and the layout in the save. The old plane maker goes out, so one way stays.
   - Test: all unit tests, and a saved flight that comes back with its layout.
   - Phone: the full accept test.
7. **Later:** the crew's posts, the gun places, the shot plane that shrinks to a stable layout, storage and materials.

## What the code can do today

- **Ready:** the engine spacing, the wing ends, the tail's distance, the fins, the nose and the cabin's length are numbers today.
- **Fixed:** one frame holds all nine planes (each count of engines, with and without the cabin), and they share parts. The main game's step takes 4,096 sticks and squares at most, and today's frame has 3,016. With a wing that sweeps from the middle the sizes share fewer parts, and the largest layout with five engines has 5,639. So the step of the flying page takes 8,192.
- **Fixed:** five engines is the most, in the main game and in the builder.
- **Missing:** the main game has none of this.


## How the spider changes the plane

![Three engines, from today's plane to shape A: 458 sticks come off, 494 go on, 800 stay](pictures/change.png)

A stick that has the same place in both layouts stays. The spider changes only the red and the green sticks, with the rules that she has today.

The GPU pays for each part in the frame, also for a part that is not built. With 5 engines, today's plane and shape B together need about 3,330 sticks. The game's frame has 2,246. So a large change goes in pieces: one pair of engines or wing ends at a time.

## One move for the wing ends and the body

Tony, 2026-12-26: "The spider needs an elegant way to set and unset the diahedral ends of tfe wings in one go. The same shorten/extend would let her split the fuselage in half and extend it out working with the wing and tail centers." It is on a [test page](moves/), as recorded flights on the slow copy of the game's own physics. Both moves are also in a [flying copy of the game](moves/game/), with its live physics.

**Fold in, then pull.** She lays the new ribs folded into one bay that stands, 8 mm apart. Then one pull opens every folded bay to a matchstick. What stands keeps its place while she lays, and nothing comes off. A wing end turns flat or up with the same kind of pull.

- **Wing ends:** both ends go flat, and up again, in 1 second each. The wing can also grow while its ends stay up, since the ends ride out with it.
- **Body (on the test page):** it splits along its middle into a left and a right half. A first pull of 1 second opens the halves into two bodies. A second pull of 1.5 seconds moves them apart, and four more bays of wing and tail open between them. This is Claude's reading of "in half".
- **The parts:** from one body to two, 349 sticks go on and none comes off. Today 55 come off and 406 go on.
- **The glue:** nothing cracked in any of nine flights. The worst bend in a pull was 44% of the bend that cracks the glue. Faster pulls of 0.3 seconds held too.
- **The weak point:** the second engine can start only when the bodies are apart. Until then one engine carries both, and it is 10 to 20% too weak. The plane sinks slowly and banks up to 9 degrees.

What the move needs:

1. **From the plane maker (step 2):**
   - Each joint has a name, and its place comes from the layout. So a stick stays the same stick while the plane changes.
   - Each bay has a width, and each wing end has a lean.
   - Wing and tail use the same lines across the span, so both open with the body.
   - Two layouts give the list of pulls between them.
2. **From the spider (step 5):**
   - A new job, the pull. It moves both sides together.
   - She lays from the balance point out, front and back by turns. The second engine's weight goes on with its half of the body. Without that the plane gets tail heavy and does not fly.
   - She glues the end of a stick to another joint. In the split that happens to 97 sticks.
   - Her webs hold each stick that moves with 40% of the glue's stiffness, the number that her webs have today. With 2% the split still held, but the wing ends swung and cracked.
3. **From the physics step (step 5):**
   - Rest lengths and rest directions that change while the plane flies.
   - The first guess of each step carries the pull along. Without this one line, 27 glued ends cracked when the wing ends turned.
   - New parts that join the plane in flight without a new start.
   - The air sees folded bays as one sheet. As narrow strips they gave up to 40% too much lift.

What the flying copy adds to this:

Tony, 2026-12-27: "The spider should stick a crank in the wing and spin it to shift the wingtip. The spider has to build around the fuselage so that is all believable kinda. It should have like a roll out effect from one end and snap like it's spring loaded to the extents, and winch shut real slow."

- **The body does not split along its middle.** The fuselage stays whole, and the second body goes on around the outside of it. It lies flat against the side like a second skin. So only 32 parts come off before a split. In the first copy 110 came off.
- **One pull is enough for the body.** The new ribs fold to 4 mm. The pack springs out in half a second, and its bays roll out one after another from the fuselage.
- **The way back is a winch.** It takes 8 seconds, and she takes the second body apart against the fuselage.
- **She turns the wing ends with a crank in the wing.** Its thread runs to both ends, so one crank moves both.
- **The page can move the plane's rest shape for each step.** The engine needs no new kernel, only one more number for each joint: the way that the joint goes in that step.
- **A part that is not built must hold nothing in the solve.** With the first numbers of its rows it counted as whole, and it pushed on the second nose with up to 3 N.
- **The strips' trim changes on the way.** In the winch one engine flies the plane, so the trim needs three places between the two shapes.
- **Full throttle carries both bodies.** At half throttle a split costs about 1.4 m of height, and at full throttle none.

A design page needs the list of parts that cross the gap for each layout, and the side of the fuselage that the second body leans on.

Not checked: the phone's GPU, a hit or a gust during a pull, a landing, the cabin, more than two engines, and the friction of sticks that slide.

**In the game since build 292.** Tony, 2026-12-27: "Put the spider stuff live on the main game then you can update the page." And: "Touch the physics as little as possible. The slide out should just be a ton of sticks and paper flipped on after the effect."

- **The body's move is a picture there.** She lays the new body against the fuselage, the crank lets it go, and it snaps out. Then one step turns all its sticks and paper on. On the way back that step comes first, and then the slow winch.
- **The physics did not change.** That step is the kind that starts each flight. In tests from 1 to 5 engines nothing cracked.
- **So the plane needs no pull in the physics for this.** The three needs from the physics step above fall away for the body. A new layout from the builder can come the same way: a picture first, then one step.
- **The plane opens in the middle since build 293.** The outer half rides out whole, and the new engine and the tail between the bodies come after the slide.
- **The crank turns the wing ends since build 294.** When the wing grows past its raised ends, the spider turns them flat in one move. Tony, 2026-12-27: "It's not a player thing. This is spider plane build stuff."
- **The super build uses the slides since build 295.** It stops at the player's count of engines. The longer wing is gone.
- **The cabin slides across the wing since build 296,** from 2 to 3 and from 4 to 5 engines. Since build 298 the spider first takes the long nose down to the short size, with its prop stopped and level. The prop starts after the cabin's move.
- **Both outside wings come in at once since build 297** when the player takes two engines off: from 5 to 3, from 4 to 2 and from 3 to 1.
- **Two engines more is one move since build 302,** from 2 to 4 and from 3 to 5: one side goes out, then the other, and the cabin stays. From 3 to 2 and from 5 to 4 the crank moves the cabin's half back across the wing.
- **Shape A has all of these moves too.** Its [test page](fly/) holds build 307.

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
- **2026-12-26:** "Create a subfolder and a plan for the builder." Then: "Go with all four picks."
- **2026-12-26, later:** one move that sets and unsets the wing ends, and splits the body. "Idk though make a subfolder and try it first though."
- **2026-12-29:** "It's not meant to be a binary choice." The builder tweaks the base plane, and it shows the tradeoffs of each change (the full words are at the top). This replaced the question whether shape A goes into the game.
- **2026-12-29, on the builder's first page:** "This is good. Continue to develop it. We need a smooth switching views around to move that various properties of the plane." Then: "Also I want to support like biplane and stacked engines and stuff but that is hard to make intuitive." (walked back on 2026-12-30)
- **2026-12-29, on planes that do not grow in flight yet:** "Let them grow." Then: "We are headed toward growth to the device performance cap." Both kinds grow since then.
- **2026-12-29, on a change of shape in flight:** "Yep." Rank by rank from the tips in, with a funny lever (the full words are under "A new bend in flight").
- **2026-12-29, on the wing's length, the tail and the nose in flight:** "Change them too. The tail needs a slide out tool too."
- **2026-12-30:** "Biplane and vertical stacking changes too much about the game I think. Let's walk that back." The builder has one wing on one floor.
- **2026-12-30, later:** "I think we should just cool it at 5 and stretch the limits of what we can do with that" (the full words are under "Five engines, and wider limits"). This replaced "Grow past 5".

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
