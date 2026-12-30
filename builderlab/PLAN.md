# The plane builder: the plan

Written on 2026-12-26. Tony took all four picks on the same day: "Go with all four picks". The builder has its first test page since 2026-12-29: [build a plane and fly it](maker/). The game itself has no builder yet.

## What the builder is

The player sets the layout of the plane with a few handles. The spider then changes the plane to that layout, one part at a time, in flight or on the ground.

> "Basically instead of an explicit plane of pieces, the player defines the wing sweep, prop spacing and location." (Tony, build 71)

> "the default plane has to be good enough that people think they can do it cooler. And give them the tools to make it their very own." (Tony, build 71)

> "It's not meant to be a binary choice. We are meant to make a flexible builder that allows the player to tweak the base plane into plane a or similar and give them feedback on the performance tradeoffs. This is, in its roots, a game where kids learn about flight." (Tony, 2026-12-29)

So today's plane stays the base. The player changes it with the handles, and shape A is one plane that the handles reach. Each change shows what the plane gains, what it pays, and why.

## The builder page

The [builder](maker/) has the plane with orange dots on it, for 1 to 9 engines. A drag changes the real plane, stick by stick.

| Dot | What it changes | From | To |
| --- | --- | --- | --- |
| Wing | the bays of wing to each engine, so the wing's length | 5 | 7 |
| Wing | how far the ends go back | 0° | 35° |
| Bend | the bays of each end that bend up | 2 | 5 |
| Bend | how far the whole wing goes back from the middle on | 0° | 25° |
| Lean | how far the ends bend up | 0° | 30° |
| Engine | the same bays as the wing's length | 5 | 7 |
| Body | the bays between wing and tail | 2 | 7 |
| Tail | the bays from its front to its back | 1 | 3 |
| Nose | the bays ahead of the wing | 6 | 11 |
| Cabin | the bays of cabin ahead of the wing, from 2 engines on | 3 | 7 |
| Second wing | how high it stands over the first one, in bays | none, or 2 | 4 |
| Second wing | how many bays it stands ahead or behind | 2 behind | 1 ahead |
| Its end | how many bays it is shorter or longer than the first wing | 3 shorter | 1 longer |
| Engine, with a second wing | the engines stand on one floor or on two | one | two |

- **The eight numbers:** speed, glide, tight turns, quick roll, steady nose, steady wings, strong, and the load that the wings carry. Each has a bar, and a line on the bar shows the base plane.
- **They are measured, not looked up.** The page makes the plane with the game's own generator, and it measures it with the game's own air, weights and trim. The strength comes from the bend of each stick in level flight. In the check it fits the game's own step to 98% or better.
- **The reason:** after a drag the page says the largest gain and the largest cost, each with one short reason. The measurement picks the line. A script checks that each line fits a change that the planes show (`maker/lessons_check.js`).
- **The balance:** the builder puts clay in the nose and in the hubs, so the plane balances with each count of engines. Clay in the nose helps the plane with one engine. When a hub needs more than 7 g, the engines on the wing stand farther ahead instead. With the base layout this rule gives the game's own numbers.
- **The arrows** show where a dot can go. An arrow goes away at the end of its number, and where the page tried the next step and that plane did not fly (Tony, 2026-12-29: "Hide invalid travel arrows when at extents.").
- **A dot stops** where a plane with 1 to 5 engines cannot fly level: the tail is too heavy for 9 g of clay, or the nose is too heavy for the tail. The page says which one, and what to change first. When a drag goes past that place, the dot steps back until the plane flies, and it stays there (Tony, 2026-12-29, on that question: "Let it stay"). The page then also says what the plane gained and paid on the way.
- **Fly it** takes the plane to the [flying page](fly/): the whole game with that plane. Its saved flights stay apart from the game's.
- **The views:** all, top, front and side. The camera turns smoothly from one to the next, a tap on a dot goes to the best view for it, and a finger on the background turns the plane.
- **The cabin:** it has 2 to 10 windows, and 6 on the base plane. The page tells the count, because a longer cabin changes the flight only a little: 2 bays more cost 2% of the glide.
- **Not there yet:** a bend for each engine.

## The second wing and the engines on two floors

Tony, 2026-12-29: "Also I want to support like biplane and stacked engines and stuff but that is hard to make intuitive. This is a very hard design problem."

The rule for each new part: **it comes out of a part that is there, along the way that the finger pulls.** So there is no menu and no button for it.

- **A second wing:** in the front view the player pulls the wing's middle up, and a second wing comes out of the first one. The player pushes it down again, and it goes back in. It has its own dot for its length.
- **Engines on two floors:** with a second wing, the player pulls an engine up, and the engines share the two wings: 2 and 1, 3 and 1, 3 and 2. The bodies with the tails stay on the lower wing. The wings get shorter then, so the plane rolls quicker.
- **What a second wing gives:** with 1 engine a wing 3 bays up carries 102 g on top of the plane at 4 m/s, and the base plane carries 43 g. It costs strength (3.9 times its weight and not 8.9) and tight turns (1.7 m and not 1.3 m).
- **What two floors give:** with 5 engines the plane rolls with 37° per second, and the base plane with 21° (with one floor and two wings: 22°). It costs load, glide and steady wings.
- **Its limit:** high engines push the nose down. Two floors with the same count above and below did not balance, so the upper floor always has fewer engines.
- **How it grows in flight:** the spider builds a plane with a second wing bigger, as she does today. Each new body slides out. From 1 engine to 2 the plane is heavy at its tail for a while, since the second engine and the cabin come after the slide. So the clay in the nose stays until the second engine is on and the cabin stands, and the builder adds as much of it as keeps the tail's strips under 22° there (they reach 30°) and lets the nose come back by itself. On the way back from 2 engines to 1 the clay is there from the first step. When no clay is enough, she lays no plate, and she builds the second body stick by stick.
- **How two floors grow in flight:** each new body slides out on the lower wing, as on the base plane, and the engine count goes up in the same order. The third engine stands on the upper wing. When the plane goes from 3 engines to 4, or from 4 to 3, Chris or the spider winds that engine along its wing to its next place, with the crank. The fifth engine comes on the other side of the upper wing. In the slow copy of the game such planes went from 1 engine to 5 and back to 3 with no crack.
- **How a swept wing grows in flight:** each part of a swept plane is one part of the straight plane, moved ahead or back. So the straight plane's slide leads it, and so does the order in which the spider builds. The engines stand in a line across the sweep. With an odd count the wing's peak is at the middle engine, and with an even count it is between the two middle ones. So one half of the wing swings ahead or back while the plane opens or closes. In the slow copy of the game swept planes went from 1 engine to 5 and back to 1 with no crack, with one wing, with two, and with engines on two floors.
- **What does not grow:** a few swept planes with a second wing. Right after the slide from 1 engine to 2 their tail is too heavy for any clay in the nose, and the spider cannot change a swept wing by hand. Such a plane keeps the count of engines that the page shows. The page says why, and the Fly button names the count.
- **More than five engines:** see the next part.

## More than five engines

Tony, 2026-12-29: "We are headed toward growth to the device performance cap." Then, on the question whether the plane may grow past 5 engines next: "Grow past 5".

- **The plane can do it.** The base plane flies level with 13 engines. Each engine brings its own piece of the wing and of the tail, so the strength stays: with 5 engines the plane holds 4.5 times its weight, and with 13 it holds 4.8 times. It glides 5.9 m for each meter that it sinks, and 4.8 m with 5 engines. It rolls more slowly: 7° per second with 13 engines, 10° with 9 and 21° with 5.
- **How many now:** up to 9 engines, on the builder's flying page alone. The main game stays at 5.
- **One set of parts:** the game's step takes 8,192 sticks and squares there. All nine sizes of the base plane are 4,796 of them, and a small plane costs the phone no more than before. A swept plane with a second wing has more parts of its own for each size, so it can end at 6 engines. The builder counts the parts, and its page shows only the counts of engines that the plane can reach.
- **The same slides:** the plane opens in the middle, the cabin moves over, and two engines go on or come off in one move, as with fewer engines. In the slow copy of the game the base plane went from 5 to 7 and from 7 to 9 one by one, and from 9 to 7 and to 5 two at a time, with no crack.
- **The balance:** each pair of outer engines moves the balance point back a little. The clay in their hubs holds it: 3 g more in each of them on the base plane. On a swept wing the outer engines stand too far back for that. Such a plane goes as far as its balance does.
- **The levers:** each engine keeps its own lever and its own band, for up to 12 engines. On a phone the levers get smaller, so all of them fit beside the big one.
- **The cap of the device is not in here.** The game's self test finds how many engines a device can run, and another conversation works on it. This part only gives that test larger planes.
- **On two floors too:** Tony, 2026-12-29, on that question: "Go past 5". The plane is a pyramid: 4 + 2, 4 + 3, 5 + 3 and 5 + 4 engines. Each high engine stands over the space between two bodies, so it goes with its half of the plane when the plane opens. With 4 and with 8 engines one of them stands over the middle body, and Chris winds it there. Such a plane has 4,157 parts for all nine sizes, and it needs no more clay, since the high engines hold its nose down.
- **Two at a time, where the air allows it:** right after a slide of two such a plane must fly level with at most three quarters of its strips' travel. From 2 engines to 4 on two floors it takes more, and four sticks cracked there. So the spider adds one engine at a time on that step.

## A new bend in flight

Tony, 2026-12-29, on the question whether a plane may change its shape in flight: "Yep. I think we start at the wingtips and adjust a rank at a time with a funny lever the spider carries our and sticks through the wing fancy like the slide, and when damaged it repairs it as though bent, from the wingtip in, tail as needed to maintain stability."

- **How to see it:** fly the plane once on the [flying page](fly/). Then go back to the [builder](maker/), and change only how the wing bends: the dots Bend and Lean, and how far the ends go back. The button then says "Bend it in flight". The flight that was on goes on in the old shape, and the spider bends the plane to the new one.
- **A rank** is one bay of the wing on each side. The spider starts at the two tips and goes in, one rank after the other. All that hangs on a rank goes along with it as it stands. When the wing inside an engine goes back, the engine and its body go back too.
- **It is real:** the design of that one rank goes slowly from its old shape to its new one, and the game's own step carries the plane through each shape between the two. The sticks get their new lengths and ways, and the air gets the new wing after each rank. In the slow copy of the game no stick cracks on the way.
- **The lever** is a long match. She carries it out on her back, throws it, and it turns once in the air. It goes through the paper beside a rib, and it swings for a moment. She leans on it, and the rank bends. A thread takes a second match on the other wing along. Then both of them flip to the next hole. One rank takes 1.4 s. On a wide wing it goes faster, so that the whole wing takes about 18 s.
- **The tail goes along with the wing.** The maker sets it for each shape, as on the builder's page. 115 random changes, from 1 to 5 engines, with one and with two wings: each plane on the way flies level.
- **A hit on the way:** she lets the lever go, and she pulls home what still hangs on the plane. When a part is lost on a rank that has its old shape, that rank and all ranks outside it bend at once, and she builds the part in the new shape. Then she takes the lever again.
- **A tap on bigger or smaller on the way** bends the rest of the wing at once, and then the plane grows or shrinks.
- **What starts a new flight:** no change of the plane does so now. All other numbers slide in flight (the next part).

## The wing's length, the tail, the nose, the cabin and the second wing slide in flight

Tony, 2026-12-29, on the question whether the wing's length, the tail and the nose change in flight next: "Change them too" and "The tail needs a slide out tool too." 2026-12-30, on the second wing and the cabin: "Yes, change them too".

- **How to see it:** as with a bend, but change any other dot: the wing's length, the tail, the nose, the cabin, the second wing or the engines' floors. The button then says "Change it in flight".
- **The tool** is a pair of rails: long matches with red heads, in paper sleeves, one on each side of each body. The body opens in front of the tail, and the whole tail runs out on them as one piece. The nose goes the same way, and its engine and the cone of the cabin go along.
- **The wing:** it opens on the outer side of each body, on both sides of a body that stands in the middle, and between the two middle bodies of an even count. A piece of new wing comes out at each of these places. The bodies move apart with their engines, on the same matches. The tail is one wing across all bodies, and its bays get wider, so it goes along in one piece. Two threads hold the outer parts of the wing while the spider winds them in.
- **The second wing:** it lies on the first wing at the start, and it rises on matches that stand at each body. Its struts get longer with it. When it goes away, the spider winds it down onto the first wing. It also changes its height, its place and its ends in this way. A new end comes out of the old one on matches of its own.
- **The cabin:** it gets longer and shorter on its body, and its cone goes along. A plane with 1 engine has no cabin yet, so it does not feel this change, and its flight goes on at once.
- **Engines on two floors** (Tony, 2026-12-30: "First finish the two floors"): with 3 or more engines, each engine that changes its floor goes up from its body to the second wing, with its hamster, and it takes 1.2 s. The bodies that it left are empty then, and the spider winds them in with the ends of the wings and the tail. On the way back the empty bodies spring out first, and she lets the engines down onto them. Each engine keeps its band charge and its throttle.
- **The cabin then:** with 3, 4, 7 and 8 engines the count of bodies changes between odd and even. So the right half of the cabin goes across from the middle body to the body beside it, or back, in the slow part. The second body changes with it: a long nose slides out of its short one, and it goes back in later. The landing gear changes too.
- **Two floors with 1 or 2 engines:** nothing moves, and the flight goes on. The third engine then goes up to the second wing.
- **Out and in:** what grows springs out in half a second, as the engines' slide does. What shrinks is winched in by the spider, slowly, in 6 seconds.
- **It is real:** the frame of the game's step holds the parts of the old plane and of the new one side by side. While the picture slides, one step of the flight takes the parts of the new plane in place of the old ones. Most parts are in both planes, so they stay as they are, with their cracks and their charge. The clay changes in the same step.
- **All at once:** all these numbers change in one slide. One after the other does not work: in about 30 of 160 random changes the plane between the two was too heavy at the tail.
- **With a bend too:** the wing bends first, rank by rank, and then the rest slides. In about 3 of 100 such changes the new wing cannot fly level with the old tail. Then the flight goes on in the new plane at once.
- **A hit:** the slide goes only on a plane that is whole. She mends the plane first. A plane that is hit while she winches it in flies on, and she mends it.
- **A very large plane:** the frame has room for 8,192 parts. When both planes do not fit, the frame holds fewer sizes until the change is over. When that is not enough, the flight goes on in the new plane at once.
- **Checked** (`maker/refit_check.js`): in 48 changes, with 1 to 9 engines, the new plane has each part, its weight and its speed exactly as it has them in a frame of its own.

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
   - Test: random layouts. Each one flies level with 1 to 5 engines, or its handle stops (`maker/check.js`).
   - Phone: how the handles feel, and how long the answer takes.
4. **Fly your layout** (on the test page now)
   - Work: a Fly button. The spider builds the layout from the start plane.
   - Test: eight layouts in the slow copy of the game, from 1 engine to 3 and with 5. No part cracks in level flight.
   - Phone: the same layouts with 5 engines.
5. **Change the plane in flight** (done, on the flying page: see the two parts above)
   - Work: done. Each number of the plane changes in flight, and so do the engines' floors.
   - Test: a new sweep with 1, 2, 3 and 5 engines, and a hit on the way. No part cracks in level flight.
   - Phone: the same changes in flight with 3 engines, and the frame rate.
6. **The builder in the game**
   - Work: the button, the page, and the layout in the save. The old plane maker goes out, so one way stays.
   - Test: all unit tests, and a saved flight that comes back with its layout.
   - Phone: the full accept test.
7. **Later:** the crew's posts, the gun places, the shot plane that shrinks to a stable layout, storage and materials.

## What the code can do today

- **Ready:** the engine spacing, the wing ends, the tail's distance, the fins, the nose and the cabin's length are numbers today.
- **Fixed:** one frame holds all nine planes (each count of engines, with and without the cabin), and they share parts. The main game's step takes 4,096 sticks and squares at most, and today's frame has 3,016. With a second wing, 3 bays up, it has 4,020. With engines on two floors it has 2,867. With a wing that sweeps from the middle the sizes share fewer parts, and the largest layout has 7,583. So the step of the flying page takes 8,192.
- **Fixed:** five engines is the most in the main game. The builder's flying page goes to nine.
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
- **2026-12-29, on the builder's first page:** "This is good. Continue to develop it. We need a smooth switching views around to move that various properties of the plane." Then: "Also I want to support like biplane and stacked engines and stuff but that is hard to make intuitive."
- **2026-12-29, on planes that do not grow in flight yet:** "Let them grow." Then: "We are headed toward growth to the device performance cap." Both kinds grow since then.
- **2026-12-29, on a change of shape in flight:** "Yep." Rank by rank from the tips in, with a funny lever (the full words are under "A new bend in flight").
- **2026-12-29, on the wing's length, the tail and the nose in flight:** "Change them too. The tail needs a slide out tool too."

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
