# FOLD → BUILD → FLY: handoff at build 79

## Start here

- **Files:** `fold-build-fly_b79.html` is the game. `fbf_sources_b79.zip` holds the sources and this handoff.
- **Build:** unzip, then `cd src` and run `python3 build.py b80`. It writes `build/fold-build-fly_b80.html`. Change `BUILD { id, title, date }` at the top of `engine.js` by hand for each build.
- **Tests:** `node run_tests.js` runs the fold suite (17 tests) and the flight suite (81 tests). At build 70, 80 pass; "Birds by role" fails on the eagle (see build 70 below). With `FBF_TRACE=1` set, each flight test prints as it finishes.
- **Delivery:** every build goes out as a downloadable HTML file plus a sources zip, with `build/` left out. Never as a published page.
- **Next job:** Tony flies the box family (build 76) and says what feels wrong in the throttles. Then the body math (beam lines per structure, break dice weighted by load over strength).

## What build 79 changed

- **The spider is a quiet hand, not a pilot** (Tony: build 78 made her the player; she should catch small growing errors early, from the rates, with the least pull). She aims at the far end of the valley (at least 60 m, or 30 s of flight, ahead), so the plane centres over about half a minute; she turns the track onto that aim over 5 s with at most 3° of bank, quicker than the centring so it does not swoop. She acts only on an error that will swing the track more than her wits (1.5°) over the next few seconds, judged from the bank and its rate (predictive), and then pulls the least that stops the growth, from the live roll power and the measured roll. Otherwise she eases off and rests. Strength: at most 4% of an edge's travel (3° on a wing tab, 2.4° on the rudder); 10% at full strength later.
- **The middle pylon's fin is one cell tall** (Tony: the big middle tail looked odd beside the booms).
- **Measured in the river (spider's reins only, no hamster):** the twin gliding stays within 2.8 m of the middle and ends 1 m off (23 m alone); at 80% levers within 11 m (44 m alone). Open: the middle box at 60% levers drifts left and with only 3° of pull she cannot hold it, so it turns right round (67 m off; 27 m alone, still heading down the valley); with the hamster, the manager and the trim through the bends, the twin swings slowly ±75 m (16 m alone).

## Tony's calls at build 79

- The spider aims at the end of the valley so the plane centres gradually instead of swooping across the middle.
- Her pull caps at 3 to 5% of a surface's travel now, 10% at full strength in the endgame.
- She watches the rates and corrects early with the least control (will the nose drift right? counter it early); the time a correction takes is secondary. Her focus is errors still under 1.5 that are growing, caught before they run away.
- The middle tail on the planes was too big beside the booms.

## What build 78 changed

- **Every trim works from the plane as it flies** (Tony: no spider retuning after this; the plane is continuously dynamic). Every fifth of a second the lattice works out how hard each control turns the plane now (`liveDerivs`: its speed, rates, air and bends as they are). The reactive trim solves for the rudder and wing edges that cancel uneven pull and the hamster's weight from these, the throttle trim's cap uses the rudder's live power, and nothing scales with speed any more. The trim-time gains (`reactGains`) are gone.
- **The spider flies from the plane's own response:** from her seat at the tail she holds reins of web to the wing's edges and the rudder (drawn as silk), so she no longer runs about. She aims the plane's track over the ground at the valley's middle a few seconds ahead (so in a crosswind she lets the nose crab), asks for the bank that turns it there, and changes her pull by what closes the gap between the bank's quickening she wants and the one the plane has now, divided by the live roll power of her pull; her rudder cancels her pull's yaw. Wits: she lets 1.5° be, brings the wings to her bank in about 1.2 s, and feels a roll 0.08 s late. Strength: 5° of bend at most, 30°/s at most. When the plane flies true for 2 s she rests. Measured in the river: the twin stays 2.5 m from the middle (23 m alone); at 80% levers 8 m (44 m alone), and 2 s after a hard roll kick its bank is 0.4° (27° alone); with the hamster, manager and trim on, through the bends, 9 m at most in 60 s (55 m with her old steering).
- **The box family is twin-boom** (Tony: the single tail over-constrained it): a forward critter box between two booms. Each boom is a wing prop's band spar run back to the tail and trussed below; a tailplane spans the booms' ends with a fin on each; the big daddy adds a third pylon from the box's back to the tailplane's middle, with its own fin. The little box (81 g, span 1.19 m, glide 4.9, margin 17%), the middle box (100 g, 1.56 m, 5.1, 20%) and the big daddy (143 g, 2.15 m, 5.4, 17%) all recover from a roll kick gliding, at half and at 80% levers. The little and middle boxes have 18° of outer dihedral, the big daddy 13°.
- **The fleet test flies with the spider off:** it tests a plane's own hands-off flight, and the spider now follows the valley's bends (at the test's start the valley's middle lies 16 m to the side).
- **Tests at build 78: 77 of 79 flight tests pass.** The spider's steering test passes again; the B-52 and "Birds by role" still fail.

## Tony's calls at build 78

- The paper dart's falcon comes after a minute above the treetops (A): chaining thermals puts you up there, and the falcon forces you low.
- The spider gets smarter next (B); she and every trim must work from the plane as it flies, with no retuning.
- The box family becomes twin-boom: two tails, one on either side of the forward critter box; three tail pylons at five engines.

## What build 77 changed

- **The props are drawn again.** Build 76 drew no props: a code comment cut off the line that turns the drawn props, so their angle was undefined. Now they turn their true way, from 0.6 turns a second at idle to 7 at full pull.
- **The hamster's weight in a climb:** the reactive trim held the roll of his weight, but not its yaw. In a climb his weight leans back along the flight path where he stands, so with him at one side's wheel the twin yawed toward him (177° of turn in 15 s at half levers). Now the reactive trim holds both: the same test turns 22°.
- **More dihedral under power:** after a roll kick at half or 80% levers, the twin and the boxes stayed banked and kept turning (the power-on spiral; gliding they recovered). The twin's outer dihedral is now 22° (was 13°), the box family's 13° (was 8°). At half levers all recover; at 80% levers the boxes recover and the twin settles at about 13°.
- **Tests at build 77: 76 of 79 flight tests pass.** The wave test passes again. New fail: "Between jobs the spider ... damps a roll": with 22° of dihedral the twin rights itself faster (6.1° of bank 2 s after a kick), and the spider's damping, tuned for the old twin, now leaves 8.5°; her steering still keeps it 7.1 m from the middle (18.7 m alone). Still failing: the B-52 and "Birds by role".
- **What Tony saw ("every plane willows right"):** the planes answer wind and kicks the same way on both sides (checked with a mirrored wind); the steady turn came from the hamster sitting at one side to wind (the build 76 manager keeps him winding), his yaw in a climb, and the power-on spiral.

## What build 76 changed

- **The box family** (Tony: a smooth progression with the same design between three planes): one builder (`sampleBoss`), three planes, each the least plane that carries its share of the box comfortably. All have a box fuselage pointed at both ends with papered sides and windows (platforms inside), a high wing braced by struts from the fuselage floor (8° dihedral outboard), wing props on band spars slung 24 mm under the wing from three bays ahead of it to two bays behind it, and a tailplane with a fin at each tip.
  - **The little box** (`sampleBox2`): a third of the box, one window a side, two props, its nose a point with no prop. 833 sticks, 86 g, span 1.24 m. Trim 4.1 m/s, glide 3.9, margin 17%.
  - **The middle box** (`sampleBox3`): two-thirds of the box, two windows a side, three props. 976 sticks, 104 g, span 1.62 m. Trim 3.9 m/s, glide 4.3, margin 17%.
  - **The big daddy** (`sampleBoss`): longer than at build 75 (17 bays straight, was 14), three windows a side, five props, fins three cells tall. 1325 sticks, 143 g, span 2.19 m. Trim 3.75 m/s, glide 4.7, margin 25%.
  - Measured (spider off): all three glide hands off with a roll kick dying. At half levers with assists off they hold their wings level and turn slowly (5° to 45° in 20 s). With one outer prop idle and the trim on, the rudder uses 47% (middle box), 58% (big daddy) and 84% (little box) of its reach, and each turns slowly.
- **The manager keeps the hamster winding** (Tony: with 2 bands a prop it never idled a prop, which felt broken): one prop at a time, the emptiest that is 10% down, goes to idle until it is wound. When the levers ask for full power, every prop runs. This replaces build 72's rule (idle only while the others can hold the levers' pull), which never let it idle a prop when the bands were weak or the levers high.
- **The paper dart draws its falcon:** the bird timer ran only for matchstick planes, so the falcon written for the paper run never came. Now a dart that flies above the treetops for a minute draws it, as a matchstick plane draws its next wave.
- **Props show their pull:** they turn their true way at a speed from 0.6 turns a second at idle to 7 at full pull. At build 74 they all turned at one speed, which hid the levers' effect.
- **Tests at build 76: 76 of 79 flight tests pass**, the same three failing as at build 75 (the B-52, the wave test, "Birds by role"). The manager test now checks the new rule.
- **Test hook:** `match(k, bands)`: 0 twin, 1 quint, 2 big daddy, 3 middle box, 4 little box.

**The throttles (Tony: they feel weird):** in the sim the brakes follow the levers smoothly; the trim's hold and the manager move them only as designed. Likely causes: the props pull twice as hard since build 74 (the raised cap), so part levers do much more than before; the props all looked the same at any lever in builds 74 and 75 (fixed above); and the autopilot, when on, moves the levers itself. Asked Tony what exactly feels wrong.

## Tony's calls at build 76

- The big daddy's design is close to right: a little longer against the wide wing, and some length on the engines' band spars.
- Two smaller planes in the same design: two-thirds of the box (four windows, three props) and a third (two windows, two props), each the least plane that carries it comfortably, in a smooth progression.
- The manager felt broken with 2 bands a prop: it should try to keep the props wound.
- The paper plane never drew the falcon.

## What build 75 changed

- **The big daddy, again** (Tony: the checkerboard biplane flew badly): one wing, 2.2 m across and four cells deep, on the roof of a box fuselage, flat over it and 5° up outboard, braced by three struts a side from the fuselage's floor. The fuselage tapers to a point at both ends: a nose cone with the middle prop, and a tail cone that rises to the tailplane, a fin at each tailplane tip. Its sides are papered, with three windows a side (one cell tall, three bays long) and a platform at each pair's sill, all clear of the wing; under the wing its sides are trussed, so the struts' pull reaches the wing through sticks. Four props sit on short hulls at the wing's front edge, so the five make a line. 1179 sticks, 131 g. Trim: 3.5 m/s, glide 5.3 (the biplane: 3.1), margin 18%. With 1000 bands a prop: 6 strands, 231 mm props.
- **Measured (spider off, 1000 bands a prop):** hands off, a roll kick dies in a glide; at half levers it flies calm and nearly level (the biplane looped); one outer prop idle with the trim on: the rudder at 97% of its reach and a slow turn; a held 15° pull peaks at 41° of attack and recovers. Its worst cut takes 24% of its strength at 1 g, so it breaks near 4 g.
- **The air is sampled as an even field across the plane:** the valley's wind at the balance point and half a span out along each body axis (4 samples a step), not at every panel. A bird's wing-beat is still worked out at each part. The steps in a full valley flight (trees, birds, spider, hamster, flex): the big daddy 7.0 to 1.6 ms, the quint 6.2 to 1.0 ms, the twin 1.7 to 0.5 ms. The noise behind the wind had cost about a third of each step.
- **Retired:** the test of a loose part's trailing edges as their own zone (call 3B at build 74), until the new break model replaces loose parts.
- **Tests at build 75: 76 of 79 flight tests pass.** The three that fail are the old ones: the B-52, the wave test, and "Birds by role". The suite runs about twice as fast with the even wind field.
- **Options in the big daddy's builder:** `camber` (mm; at 8 the plane found no trim) and `spar` (a faired Warren under the wing; it did not change the flex readout). Both are off.

**A point on the flex readout:** on the big daddy the lowest frame shapes are the long struts wobbling (2.7 Hz), so the sag readout (55 mm at 1 g) and the glue load (68%) come from the wrong shapes, not from the wing's real bending. The body-math rework (a few beam lines per structure) fixes this at the root.

**A point on the spider:** in the valley with the autopilot and the spider, the big daddy drifted 36 m to the side in 30 s and hit the valley's side. The spider does not yet fly a big plane down the river (Tony's note at build 71).

## Tony's calls at build 75

- Break spots: the dice weigh each segment by its load against its strength, so the most loaded usually breaks, but not always (1A).
- Keep the raised thrust cap; the autopilot and the trim tame the big daddy at part levers (2A).
- Retire the loose-part test until the new break model replaces loose parts (3B).
- The checkerboard biplane flew badly: one wing that flies better, and a fuselage a little pointed at the front and back.

## What build 74 changed

- **The quint is five props in a line** (Tony: he did not like the X). Seen from the front they make a W: a middle pod (its prop the middle peak), the twin's booms (their props the low points), and an outer prop on each side (high again). The wing slopes down 4° from the pod to the booms and climbs 18° outboard. The pattern tiles outward: more props add more of the W. 343 sticks, 42.2 g. Trim: 3.77 m/s, glide 6.2, margin 19%. With 30 bands a prop: 3 strands, 119 mm props, 143 to 186 mm apart.
- **The big daddy** (`sampleBoss`, third in the Sample list): the final boss, a beauty spend. A biplane, its wings 192 mm apart, 2.1 m across and four cells deep, their paper a double checkerboard (a cell papered on the upper wing is open on the lower, mirrored across the middle so it flies straight), held apart by N struts with wires both ways. A box fuselage two cells wide and four tall, its sides papered, three windows a side (one cell tall, three bays long) with a platform inside at each pair's sill, and a pointed nose. Five props in a line between the wings: the nose and two on each side on hulls to the middle of the front posts, each pair a bay behind the one inside it so their blades turn in different planes. A tailplane on the fuselage's roof with a fin at each end. 1575 sticks, 172 g. Trim: 4.3 m/s, glide 3.1, margin 21%. With 1000 bands a prop (5000 in all): 21 strands, 267 mm props; level flight takes about 2.4 W, the hamster winds 6.1 W.
- **The thrust cap rose** (Tony: the cap came before counter-rotating props and the throttle trim): a motor now gets the strands to pull twice its glide's drag at full power (`PHYS.motor.liftOff` 2, was 1.25). The twin with 26 bands now has 3 strands, the quint with 30 has 3.
- **Paper in a checkerboard lifts as one surface, at its share:** cells in one plane that meet only at a corner now merge, and each lattice panel carries only the paper under it (`fill`): its push and what its circulation induces scale with that share. A whole sheet keeps a share of 1, so the other planes did not change.
- **Cuts carry the air on the panels beyond them:** each cut's bending now comes from the lattice panels beyond it, where they are (it was the plane's whole air force spread by area, which gave a tail far behind a share of the wing's lift). The quint's wing root went from 41% of its strength at 1 g to 17% at its worst cut.
- **The reactive trim holds the hamster's weight** (call 1A at build 73): the wing tabs, with the rudder, take the roll of his weight where he stands.
- **Props no longer seem to stop or run backwards:** they are drawn turning their true way at their true speed up to 6 turns a second. At tens of turns a second the drawing strobed against the screen's frame rate.
- **A lattice panel budget** (`PHYS.lattice.budget` 320): a matchstick plane with more panels than that gets coarser panels (the step costs as the panels squared). The big daddy drops from 588 panels to 364 with the same trim (glide 3.07, margin 22%); its step went from 3.6 to 2.2 ms. The twin (112), the quint (310), the flat twin (100) and the dart are under it and did not change.
- **The trim scan stops past the stall:** after three angles in a row where the plane trims but its flow comes off, it stops (every higher angle counts for nothing). Same trims; the big daddy's trim went from 5.9 s to 0.9 s, the quint's from 1.9 to 0.6 s.
- **The build page works its numbers out less often** (Tony at build 71): at once for a new build, a slot or a view change, and otherwise at most once in 20 s while building. Opening the wind view refreshes them first. Its heavy frame readout still runs on the page's own thread: about 2 s on the big daddy now.
- **Test hook:** `match(k, bands)` takes 2 for the big daddy.

**Measured on the big daddy (spider off, 1000 bands a prop):** hands off, a roll kick dies in a glide. At half levers with assists off it loops and rolls: its props pull far more than level flight needs. One outer prop idle with the trim on: the rudder linkage at its stop, a slow turn. A held 15° pull peaks at 19° of attack and recovers. The frame bends 9 mm in level flight with its glue at 54% of its strength, so a hard pull can break it. Before the budget below, a sim step took 3.6 ms (588 lattice panels), its trim 5.9 s, and the build page's frame readout 8.4 s, all on the page's own thread.

**Tests at build 74: 76 of 80 flight tests pass.** Fails: the B-52, the wave test and "Birds by role" (as at build 73), and "A loose part's trailing edges are their own zone" (the quint's new tip is light and braced, so after two blows it hardly loads its joint either way; the test needs a bigger part to mean anything). "More bands add turns at one band's torque" now compares the strands a plane needs with twice as many bands (the raised cap gives the small glider two strands).

## Tony's notes at build 74

- Calls on build 73: the reactive trim holds the hamster's roll (1A); the hamster's strength skill, not a higher base rate, carries big planes later (2B).
- The final boss: "the biggest most wingity" plane, fierce, cooked through, flying on 5000 bands; a beauty spend (raise the thrust caps to pay for it): multilayered wings, a fuselage with covered sides and six windows one cell by three with platforms inside, and a castle-cobble, uneven, double checkerboard wing surface, symmetric so it flies right.
- Five props in a line, or an M or W, not the X (it tiles out wider and feels better to build out); walking the X out to seven would not fix the feel.
- Next: how to break up this behemoth so the frame rate holds. Tony's idea: keep each structure's outside as polygons with a compression and stretch limit; roll dice for the break point and work out how it spreads; about eight lines per structure with a flexing joint in the middle, opened up only past a threshold to pick a spot and spread the break; birds cut lines in flight, and one pass may split a couple of parts (this broke, so the next takes more load and breaks); each split is one of three: it bends and holds, it shears off, or it hangs by a thread. Too fast should break the wings off.

## What build 73 changed

- **The autopilot** (`setAutopilot`, `autopilotStep`; Tony's call 1B at build 72): a fourth toggle, "auto", holds the height it was switched on at with the throttle alone. It sets the levers of every prop that is on to the pull that gives the climb it wants: the drag of level flight plus the plane's weight times that climb over the airspeed. It learns the drag from the climb it gets, never more than the props can pull, so it settles on the least throttle that holds the height. With the trim on, the trim spreads that pull over the props; the manager still picks which prop winds. A finger on a lever switches it off. Each flight starts with it off. Measured with 200 bands and no manager: the twin stayed within 1.6 m of its height at about 38 mN (glide drag 35), the quint within 1.4 m at about 62 mN (glide drag 60).
- **Every surface stops at its range:** the trim, the reactive trim, the spider and the pilot add up, but the total stops at the surface's range (past it the paper would stall), and the sim marks the surface (`sim.atLimit`).
- **Trim boxes, always shown** (Tony, builds 71 and 73): every surface has a small box at its trailing edge (the rudder's under the tail). Its bends stack from zero in colors: the trim (graphite), the reactive trim (green), the spider (orange), the pilot (blue). A surface at its range turns red and blinks. While a finger holds a surface, its bigger gauge shows the same stack. The spider's separate orange gauge is gone (one box per surface).
- **The toggles sit in a row above the levers at the left** (auto, assist, trim, mgr), clear of the levers however many props there are.
- **Test hook:** `#test` adds `match(k, bands)`: a matchstick flight in the twin (0) or the quint (1).
- **The B-52 stays** until a replacement exists (Tony, call 3B at build 72).

**The band balance, measured with the autopilot** (no ground, so drift cannot end the run; trim, manager and hamster on; spider off; 5 minutes):
- The quint held its height for the full 5 minutes with 80 and 100 bands a prop (41 and 46 windings), and with 55 for 3 minutes. But its mean charge still fell: from 100% to 62% with 100 bands (about 13% each 100 s). So endless level flight needs more than 100 bands a prop at today's hamster rate.
- The twin came down with 26, 40 and 60 bands, after only one winding each. Its spiral: while the hamster winds, his weight sits on one side and rolls the plane (no spider to level it), it sinks, the autopilot asks for more pull than one prop can give, so the manager stops idling props and the bands drain. With the spider on, in the valley, the twin drifted 30 to 47 m aside and hit the valley's side. So the twin's band goal waits on a spider that flies the river well (Tony's note at build 71).

**Tests at build 73: 77 of 80 flight tests pass.** New: the autopilot holds its height (the twin stayed within 1 cm after 30 s, at 34 mN against 35 mN of glide drag) and a surface stops at its range. Fails: the B-52, the wave test, "Birds by role", as at build 72.

## Tony's calls at build 73

- The manager only picks which prop winds; the altitude hold is the autopilot button's job (1B).
- Fly the quint first, then rework the body math (2B).
- Keep the B-52 until a replacement exists (3B); Tony will think about how to phrase the change.

## What build 72 changed

- **The quint** (`sampleQuint`, second in the Sample list): the twin grown into a five-prop plane. Seen from the front its props make an X with one in the middle: a prop at the nose of a middle pod, and at each boom a pair, one 64 mm above the wing and one 64 mm below, 144 mm ahead of it. Each pair's two hulls slope back to the boom (the upper to the wing's front edge, the lower to the truss's foot behind it), held apart by a post and one long brace. The wing is 943 mm across and three cells deep (1383 cm²), flat between the booms (288 mm apart) and 13° up outboard, braced by a strut a side and a tie through the pod. Twin booms carry a tailplane two cells deep and a fin two cells by two on each boom end. 331 sticks, 41.4 g. Trim: 4.5° attack, 3.48 m/s, glide 6.8, margin 19%.
- **Deleted:** the truss quint. Its tests now fly the quint.
- **Faired braces (call 1B):** a stick marked `brace` takes the drag of a paper edge (an arcade cheat). The twin's struts and tie, and the quint's struts, tie, posts and pair braces, are braces. The twin's glide went from 4.7 to 5.6.
- **Wire-and-wheel gear on the middle engine:** a plane with a middle prop gets two wheels on wires from its nose, spread half the way to the nearest other prop, low enough that every prop clears the ground by 20 mm. Each wheel brakes with the lowest engine on its side. Planes with no middle prop keep a wheel under each engine.
- **The manager (call 2A):** it idles a prop that is 10% down only while the props still running can hold the levers' pull at full lever, and gives it back when it is wound or when the others can no longer hold that pull.
- **The reactive trim covers roll and pitch:** the rudder still holds the yaw of uneven pull; the wing tabs now take the roll that the rudder's side force makes (a tall fin rolls the plane), and the elevator takes the pitch of uneven pull above and below the balance point (against the same pull spread evenly, so full power still lifts the nose and loops). All from the lattice at the glide trim (`reactGains`), with assists on.
- **Stalled paper induces only its attached share** (built planes only; the dart keeps its model): a panel's circulation now acts on the other panels in proportion to its attached share. Before, a wing falling flat drove huge forces on the fins through an attached-flow circulation it did not have, and a held 15° pull flipped the quint over backwards and then broke the sim. Now the same pull peaks at 37° of attack.
- **The glue gives at stick ends:** in the frame model each stick pulls through half a blob of glue at each end as well as its wood (about four times softer along a stick). See the measured point on frame stiffness below.
- **Fixes:** a comment in build 71's hamster test swallowed a declaration, so the b71 suite stopped at "He stays put..." (the game was not affected). The pull estimates no longer set an untouched lever, so tests that set brakes directly keep them.

**Measured on the quint (spider off, 10 bands a prop, one strand, 85 mm props):**
- Hands off, assists off: a roll kick dies within a few seconds in a glide and at half levers; half levers hold it nearly level.
- One corner prop idle, the rest full, assists on: the rudder uses 26 to 27% of its reach; the plane holds its pitch and turns slowly (about 55° in 12 s, bank 5°). Before the roll and pitch parts, an idle upper prop made it circle.
- Take-off on the middle engine's wheels: it sits 8.5° nose up and level, lifts off after 2.3 s and 4.5 m at 3.7 m/s, and climbs.
- Load: a held 15° pull peaks at about 2 g and 37° of attack and recovers; nothing breaks.

**Measured on the twin:** with the trim on and bands that do not run down, the levers hold level flight at about 45% open (50% climbs about 1 m in 16 s). At 70% open the twin climbs 0.5 m/s, and the hamster cannot keep up even with 90 bands: the manager idles a prop only while the other can hold that larger pull, so he gets little winding time.

**A point on frame stiffness (Tony: "it should be a bit wibbly"):** the frame bends only in its lowest few shapes (6 for the readout, 8 in flight). With the glue's give added, the quint's sag rose from 0.43 to 0.73 mm, but the twin's fell from 0.24 to 0.09 mm, because its softer local shapes (struts, fins) took the lowest slots and pushed the whole wing's bending out of them. So a big plane looks rigid because its global bending is not in the shapes the flight uses. This is likely the rigidity Tony sees, and the body-math rework (squares with their four sticks, recomputing only the changed parts) should fix it at the root.

**Tests at build 72: 76 of 79 flight tests pass** (with the hamster test's fix). Fails: the B-52 (the attached-flow trim finds no glide: its balance point sits too far back), the wave test (two attacks at once for 0.7 s, since the twin flies it), and "Birds by role" (since build 70). The truss quint's tests now fly the quint and pass.

## Tony's notes at build 72

- The twin is solid for the starter plane.
- Call 1B: braces count as faired in paper. Call 2A: the manager idles a prop only while the others can hold the pull; it should also work out over time the least throttle that keeps the plane balanced at the right power (asked: is that the altitude-hold autopilot, or the manager lowering the levers itself?).
- Call 3: a square with its four sticks is one piece for the body math only. Repairs still build the frame first, then cover it.
- The craft should be wiggly and jiggly, a bit wibbly, and able to break when the pilot pulls the trim tabs too hard: it is only 20 g of glue and matchsticks.

## What build 71 changed

- **The twin** (`sampleTwin`, first in the Sample list): two booms and no middle nose. Each boom is a band hull with a 12 mm Warren truss under it, its prop 192 mm ahead of the wing, and a fin two cells tall at its end. The wing is 566 mm across, flat between the booms (192 mm apart), 13° dihedral outboard, 2° incidence. The tailplane (192 x 48 mm) sits between the booms' ends, about 300 mm behind the wing, at 1° (a 1° V to the wing). One strut a side runs from the boom's foot to the middle of the outer wing, and a tie joins the two feet (a twin has no fuselage, so without the tie the struts only twist the booms). 181 sticks, 20.0 g. Trim: 4.6° attack, 3.88 m/s, glide 4.7, margin 28%, elevator +1.6°.
- **Deleted:** the truss twin, the P-38 and the F-82. Their tests now fly the twin. The flat twin, the small glider and the odd and four-prop truss planes stay for now.
- **The trim uses the elevator too** (Tony: the auto trims use whatever tabs are needed). The pitch trim spreads over the wing tabs and the elevator in proportion to how hard each pitches the plane (`pitchShare`). The dart is unchanged (it has no elevator).
- **The trim keeps the flow attached:** a trim must keep every lifting panel at least 85% attached (`PHYS.trim.attached`). With the elevator free, the best glide sat near the soft stall at about 7°, where the planes slowly spiraled ("fly backwards in circles"). At 4.6° the twin holds wings level with no hands.
- **The throttle trim holds the pull** (the trim toggle, call 1A): the levers set a pull level, and the trim opens the running props together when a band weakens, a band runs empty, or the manager idles a prop. The knobs rise on screen; the finger mark stays. The rudder cap still applies after it, and with assists off it still assumes no rudder.
- **A twin-boom tail rests on two pins**, one under each boom (it sat rolled on one).
- **The hamster tops up a prop the manager holds** until it comes back (one stuck at 97% at idle for good).

**Measured on the twin (spider off):**
- Take-off from the flat floor, full levers: 2 bands a prop: off after 2.0 s and 5 m at 4.3 m/s, then the bands run out in about 4 s. 10 bands a prop: off after 1.9 s and 5 m at 4.9 m/s, a steep climb.
- Hands off, assists off: a roll or yaw kick dies within a few seconds in a glide and at half levers. A stall from 30° nose up at 2 m/s recovers in about 4 s, also with a dropped wing.
- One prop full, the other idle, assists on: banks to 16°, then settles; it asks 27% of the rudder linkage at trim speed and 43% at 0.8 of it.
- Drag: 41.9 mN at trim. Sticks 23.3 mN (wing edges 9.1, struts and tie 7.9, tail 4.0, boom truss 2.4), paper and lift 18.5. Without the struts and tie the glide is 5.8 instead of 4.7.
- The level-flight run (trim, manager and hamster on, levers at the level pull): with 26 and 40 bands it still came down. A prop left alone below half its charge cannot pull the level pull (its torque falls with charge), so the real band goal is higher than the energy sums (about 41 bands a prop with the struts, 31 without).

**Tests at build 71: 73 of 79 flight tests pass.** Fails: the truss quint and the B-52 (the attached-flow trim shows their balance point sits too far back: the quint trims at a glide of 0.85, the B-52 not at all; their replacements fix this); the strands test (its quint part, the same cause); the wave test (two attacks at once for 0.7 s, new since the twin flies it); "Birds by role" (failing since build 70). The hamster test's full mark is now 85% (he keeps each prop within 10% of full).

## Tony's notes at build 71 (to execute later, unless marked)

**The order:** finish the twin; then the five-prop plane it grows into (an X: two props above the wing, two below, one in the nose); then the growth generator and the new build mechanism.

**Trim and controls**
- The engine (throttle) trim and the reactive tail trim are their own things. The reactive trim grows to cover the wing and tail surfaces where roll is affected. All trims stack, each in its own color, so the spider's small tweaks stand out while she steers down the valley.
- The auto trim always shows a UI. Control surface unity: one box per surface, everything visible in one place. A surface at its limit turns red, stops taking more pull (it would stall), and blinks, so the pilot grabs another surface, pulls the other way, or cuts an engine. If the spider trims a surface and the pilot grabs it, the spider's box stays in use, floating above the touch point (expose a setting; where they live now is fine). If the spider grabs a surface the pilot holds, the pilot's box stays, and the spider's input clearly adds to or opposes his; she fine-tunes where they land and shows when the rates reverse and how much is enough.
- Full open throttle making a loop is wanted: it circles birds wide, dodges, and gives a target throttle to judge climb rates against.
- An autopilot button: it holds altitude with the throttle, within the throttle trim if set. Total thrust always falls with charge; this is intended, and a design input for band spar length.
- Flight instruments around the globe map: speed, sink rate, gyro (bank and pitch), as small symbols.

**Bands and the hamster**
- 26 bands a prop is an acceptable goal for the twin; the five-prop plane may need up to 100 a prop.
- The hamster gets strength (winds more each second) and stamina (how long at full speed). Out of stamina he naps in his nest for 60 s, or works at 75% for 180 s if two props are below 25% and the plane is within 1.5 treeline heights of the ground. Tune for feel in a last pass.
- A single-prop plane at idle charges while it runs, within his ability and its band multiplier, so with enough bands it can hold level flight on its own.

**Structure, damage and the spider**
- Frames grew more rigid than intended (performance work during crashes). A square includes the 4 sticks it touches. Find a way to recompute only the changed parts of the body (pieces that pop apart and are worked out by difference), cheap math every frame.
- Flat planes should break easily, as they did, a little less: rocks shatter a flat plane because it folds up.
- A wing tip that nips a tree should snap at the weak point, pass only part of its momentum to the rest, and give the spider a chance to reel in the hanging part; she pulls trim on the wing near the break to steady the plane while she tries. (Today the contact stops the tip with the whole plane's inertia, so the plane spins. Plan: cap what the rest feels at what the weak cut holds, as the bird strikes do, and remove the struck part at once.)
- The spider: repairs first, steering second; no more jumping around; much smarter on the river, able to take breaks. Later skills: strength (big moves, a drunken sky pirate) and wits (small corrections held just long enough).
- Deconstruction priority to keep control authority: evenly from the wing tips down to a stable two-prop core (asymmetry is fine if it flies).

**The build mechanism (after the twin and the five-prop plane)**
- The build page computes far too often; work out its numbers once per 20 s or on a view change. The build plan can change in flight, and the spider makes the changes one piece at a time (sweeps a wing slowly, splits into long split hulls, uses the space).
- A growth generator: big ships carry more parts; total ship health grows with the collection. Repairs aim at the nearest stable layout with the parts on hand; new props come at wing area thresholds.
- Setup becomes placing props, wing vectors and a tail: anchor points cast rays at chosen angles and the builder fills between (for example three vectors and a distance for a wing segment; then the next part in the chain: a hull square for a prop and bands, built empty until a prop and bands arrive, or more wing at new angles, such as a dihedral that steps up and narrows at each bend). Wing sweep, prop spacing and place, spar length, a few driving numbers, body features, and where the crew sits.
- The crew: turret points manned by rodents (Tony's spec is coming; do not invent them). They appear when there is room for their post, pack together when space is tight, and complain when cramped. A part-count slider runs from the current count to a predicted maximum from frame times; past the frozen count, parts go to storage. Frame time is sampled to cap complexity.
- When shot up, the plane shrinks; big parts not caught are a big loss. Landing near a lost wing sends the spider out to take it apart into bundles and carry them back. In a pinch she builds a basic two-engine plane of grass; with 500 bands it trims and holds level easily.
- Landing gear: classic wire and wheels on the center engine, spread a little wide (lighter than five wheels, four of which never touch).
- A flying wing with no proper tail: a later challenge.
- Fire later: one weapon type can fail and burn. Fun weapons are a game of trades.

**Other runs**
- Paper run: tap pickups as in the matchstick run; flying through one gives 25 times.
- Paper run: thermals lift the dart off the floor, forgiving, when the pilot levels it with the flaps.
- A city level: subway vents and rooftop asphalt as thermals.

## Working agreements (Tony's rules)

- Tony makes the design calls. Ask them as explicit A/B questions with one recommendation. Keep the questions few.
- Ask before adding any new setting or knob. Play-feel numbers are yours to pick, but list them in the report.
- Fix the mechanism. No crutches: no floors, fallbacks or patches over a broken machine.
- Derive behavior from the physics, not from lookup tables. Fun wins over simulation for the critters and the bands.
- Keep one path per behavior. Remove duplicates rather than reconcile them.
- When an instruction does not fit your reading, say how your reading drifted before you rebuild anything. Report a measurement that conflicts with the plan as a point to discuss.
- Put the report in the final reply text, short and plain, after all the tool steps.
- Writing: short literal words, simple tenses, active voice, no semicolons, lists for several items, one term for one thing, American spelling.
- Do not invent characters. Tony writes the character spec.
- Leave the paper dart stage as it is.

## What build 46 changed

**The critters (`ui.html`, "THE CRITTERS")**
- The critters draw 2.5 times life size, as soft ellipsoids with a pencil outline. Their weight and their spots stay as the sim has them.
- **Captain Chris P. Hamster:** a body with a cream belly, cheeks, ears, eyes, a nose, whiskers and paws. He trots when he runs, runs in place in a wheel when he winds, sits when he camps, and stands when he waits.
- **The wheels:** each faces the camera behind the plane, with two rims, ten rungs, spokes on the prop side and a stand on the hull top. A wheel turns only while he runs in it, at his running speed. The sim no longer keeps a wheel angle.
- **The spider:** the sim moves it (`sim.spider.at`, build coordinates). Between jobs it rides at the plane's middle, on top. It shoots webs at a loose part, walks to each job, and draws its work in pencil until the sim builds it in. Through one layer of paper its shadow shows.
- **The overlay:** in a matchstick flight, the flashes sit under the critter lines. The rudder gauge's label sits on its bar (it drew at CSS px before).
- **The drawn plane follows the sim's plane after every change.** At build 45 it followed breaks only, so mends never showed.

**Loose parts (`flight.js`, "A loose part hangs on its one intact member")**
- A shear keeps the most compressed member as the hinge. The part stays where it was built and swings about the hinge's line, one angle per part (`sim.folds[i].th`).
- The hinge member's glued end bends like the frame's joints: stiffness E·w⁴/12/t, strength σ·w³/6 (4.6 mN·m). Past its strength it gives way and keeps the bend.
- The part closes as far as its place, where the broken ends meet. It opens as far as 25° at a wing cut or 15° at the back.
- **The air:** the lattice keeps the plane as built. In the swing, each of the part's panels turns its lattice force with it, and its push changes with its angle to the air (thin-wing lift slope, a flat plate past the stall). The swing's air damping runs inside the hinge's small steps.
- **The plane feels a loose part as if built in place** until the part hangs still on the webs. Then the sim builds it in where it hangs, so the trim and the lattice see it there. Tony's call 3B asks for more (see below).
- A cut through a loose part leaves no second hinge: the piece beyond falls away.
- The air does not bend a loose part's cuts. Its load goes into its swing.

**The catch and the mend**
- The spider's webs catch a loose part a moment after it breaks: 0.9 s for the starting spider, down to 0.2 s for the fully upgraded one. Reeling speeds up the same way, from 10 to 45 mm/s. The level is the sim input `spiderLevel` (0 to 1). The game passes 0.
- A web runs along each broken member. Fresh webs give a 4 Hz swing. The spider reels each web to 2% short of its stick and doubles the silk's stiffness every 0.4 s while the part stays out of place. A part within 1° of its place for 0.3 s is held. The sim builds it in place, and the spider puts the broken sticks back.
- The spider walks to each job at 0.45 m/s.
- **Repair order:** the tail (everything behind the wing) first, then the wing's trailing edges, then the rest. In each, a loose part first, then sticks that join the frame, then paper.
- **Enough plane to fly:** the plane trims, has every control it was built with, and each loose part is caught and still, or held.

**Measured (test 11x):** the quint, a knock from below on the right wing tip, a test pilot that holds the wings level.

| Webs catch after | Caught at | Fell at most | In place at | Worst bank |
|---|---|---|---|---|
| 0.9 s | 19.3° | 21.7° | 3.7 s | 9° |
| 0.5 s | 8.3° | 9.8° | 2.1 s | 5° |
| 0.2 s | 4.1° | 5.8° | 2.0 s | 7° |

## What build 47 changed

- **The plane feels a loose part only through its joint (call 3B).** Each of the part's panels turns its lattice force with it. Its push changes with its angle to the air, using the lattice's own lift slope for that panel (two small lattice solves when the part's plane is built). The plane carries the part's air where the part hangs. The part's own turn stays with the part: the plane takes back the swing's angular momentum change, so it feels only what the joint and the webs pass on.
- **The joint tears.** The glued end gives way past its strength and keeps the bend. All the giving way adds up, back and forth. Once it reaches 25° at a wing cut or 15° at the back, the joint tears and the part falls away. The old hard stop at those angles is gone.
- **Why the build-46 runaway came back, and the fix:** a fixed strip lift slope (2π·AR/(AR+2)) was larger than the lattice's own slope for a tail's panels. A held part then took away more pitch stability than the lattice gave, and the plane diverged. The lattice's own slope fixes it.
- **One member stays as the hinge,** the most pressed, as before. I tried keeping every member pressed together (a line hinge through two or more points). Then the quint's tip held on three glued ends, moved 1.4° at trim speed and 2.5° at 1.6 times it, and the catch time stopped to matter. Tony has the call.

**Measured (test 11x):** the quint, a knock from below at the right tip's trailing corner, a test pilot that holds the wings level.

| Speed | Webs catch after | Result |
|---|---|---|
| trim | 0.9 s | tore away first |
| trim | 0.5 s | caught 11.2° out, 13.2° at most, in place at 2.4 s |
| trim | 0.2 s | caught 5.1° out, 6.2° at most, in place at 1.7 s |
| 1.6x trim | 0.9 s | tore away first |
| 1.6x trim | 0.2 s | caught 11.5° out, 13.5° at most, in place at 2.2 s |

## What build 48 changed

- **The levers are matchsticks.** Each head is the knob, and more stick shows from its box the higher it goes. Each flight picks every head at random: blue, white, green, red, or red with a white tip.
- **A lever at the far right moves every prop's lever at once** (planes with two props or more). Its knob sits at the levers' average. It writes "all" where the others write their charge.
- **More rudder.** A matchstick plane's rudder bends as far as a tab, 30° either way (it shared the paper dart's 6° before). A full swipe reaches it. The paper dart keeps its 6°.
- **Repairs are ten times faster.** A stick takes 0.2 s, a patch 0.1 s, and the spider walks at 4.5 m/s. The catch and the reel keep their level numbers. Its drawn legs step at most 14 times a second.
- **Test fix:** "Sticks that break within a quarter second come off together" now runs without the spider, because the faster spider mended the sticks inside the test's window.

## What build 49 changed (touch only; the sim is build 48's)

- **A wing's whole trailing edge takes a touch** (`ctrlGeo.full` for every control). The paper still bends along the outer half of each wing. See the measurement below.
- **One finger on a wing edge rolls,** both tabs flipped at the middle. **A second finger on the other wing's edge takes that side,** and each side then follows its own finger (`takeEdge`).
- **On a matchstick plane, a touch waits for its first stroke** (`id: 'pending'`). Sideways takes the rudder. Up or down takes the edge the finger came down on, by the old stack. Levers grab at once. Tested in the browser with synthetic touches.
- **Measured, not built:** bending the whole trailing edge (every column's trailing loop) changed every plane's trim. The sample's glide went from 3.77 to 4.82, the big twin's from 5.29 to 3.06, and the B-52's from 3.06 to 2.51. Three tests failed: the river canyon, the big twin, and the flat twin's flex (6.3 mm). Tony has the call.
- **Not built yet from call 1:** a broken-off part as its own zone, and a stroke that takes the first edge it crosses.

## What build 50 changed

- **Call 2B: a break hinges on every member its cut pressed together** (`shearCut`). The members pulled apart break. Two points of contact or more make a hinge line through the two farthest apart. One point keeps the old axis. In the samples, every knock left two to twenty members, so the one-link worst case now takes a second blow.
- **Measured (test 11x):** the quint, a knock from below at the right tip's trailing corner, a test pilot that holds the wings level. On the three members the cut pressed, at 1.6x trim speed, the tip moved 2.5° at most and was in place by 1.4 s (starting spider) or 0.7 s (best spider). On one link: at trim speed the starting spider lost it, the 0.5 s spider caught it 7.1° out, and the 0.2 s spider 1.1° out. At 1.6x trim speed the starting spider caught it 13.8° out. A loose part's steady load comes from the plane's weight, not its speed; speed adds load in gusts and pull-ups.

## What build 51 changed: the spider's pilot (calls 3C, 1A, 2A at build 50)

- **It never sets the trim.** A tab's angle is its trim, or the pilot's finger, plus the spider's nudge (`tab.nudge`), which springs back over 0.3 s once the spider lets go (`letGo`).
- **Its weight counts,** 0.25 g, on one path with the hamster's (`riders`).
- **It rests at the tail** (`tailSpot`), the rearmost point on the middle line, so its weight keeps the nose up a hair.
- **It reads rates, a moment ahead** (`spiderPilot`): the bank and the roll rate, and the heading against a point 12 m down the valley's middle and how fast the heading swings, each looked at 0.5 s ahead. It wants at most 6° of bank.
- **What it does:** if the plane rolls or yaws faster than 0.15 rad/s, it damps with its weight: it walks out onto the rising wing, on top, level with the balance point. If the plane flies steady but off course, it nudges it back from whichever spot is closer: a trailing edge, bent up to 2° while it needs it, or a wing tip for its weight. If a bank heads past 25° fast and walking there takes longer than the time left, it shoots a web to the trailing edge that stops it (the web takes its level's catch time) and pulls from where it stands.
- A held edge is left alone. At a job, the edges it bent spring back.
- **Measured (test 11y):** the twin under power with no hands, 40 s in the river valley: 142 m down it and up to 22.6 m off the middle alone, 151 m and 5.4 m with the spider. Two seconds after a sudden roll, the bank was 8.2° alone and 5.0° with the spider. The trims did not move.
- **The B-52 now passes** its no-hands gust test: 40 m on and 3.8 m aside in 10 s, worst bank 4° (it went 4 m on and 13.4 m aside before). The spider steers it. Alone it still drifts.
- **Signs:** a positive elevator bend lowers the nose; a positive rudder bend yaws right; a positive right-tab bend rolls right.

## What build 52 changed: a loose part's own zone (calls 1 and 3B, the rest)

- **A loose part's trailing edges become their own zone** (`foldMap`): its tab panels in the lattice follow the zone (`loose1`, `loose2`, ...) instead of the wing's tab, with a tab of its own in `sim.tabs` and a control in `P.controls`. The zone lasts until the next rebuild ends the loose part.
- **Its trim tries to fly the part in place:** while no finger holds the zone, its trim bends toward the angle where the part's air holds it against its weight, so the joint carries nothing (`foldStep`, up to 20°/s). The lattice gives how much one degree of the zone turns the part (two small solves).
- **Flicked the wrong way, it loads the joint.** Test 11z: the quint's tip on one link. With its trim free (it bent 34.5°), the tip swung 8.8° at most and held. Held still, it tore away. Held 25° the wrong way, it tore away.
- **The touch:** a loose zone gets its own grab line (`ctrlGeoFor`) the first time a finger comes near. It moves only when its own zone is flicked. **The drawing:** a loose part's faces bend with its zone (`zoneOf`).
- **Test 11x now reads:** on one link, the starting spider catches the tip 7.7° out at trim speed and 9.0° out at 1.6 times it; the best spider 0.9° and 1.4°. The zone's trim keeps the slow spider from losing it.

## What build 53 changed: birds

- **The roster** (`PHYS.birds.kinds`, life-size numbers, drawn and flown 1.5 times life size): crow (trader), raven (rocks, a wing tip), red-tailed hawk (beak, an engine), peregrine falcon (beak, the tail), osprey (rocks, an engine), golden eagle (wing-beat blast, the tail). Every attacker also dives with its talons.
- **How they come:** birds are a sim option (`birds: true`); the game's matchstick flights pass it, tests do not unless they test birds. Since build 54, see below.
- **How they attack** (`birdsStep`): a bird takes station near its part (an engine: 14 m ahead and 7 m up; a wing tip: 10 m to its side and 5 m up; the tail: 12 m behind and 4 m up), keeps pace with the plane for 2.5 s, then attacks: talons (60%) or its second attack. A dive commits to where the part will be; a turn in time makes it miss. Talons strike with 10 of the bird's weights, a beak with 3. A rock (30 g) is let go over the plane's path and hits with its own momentum. A wing-beat pushes the air down 4 m/s, as far as 0.8 of its span, for 0.6 s. After three attacks it leaves.
- **Damage:** a strike goes through the plane's own damage path (a snapped blade, a shear at a cut, or a broken stick). The plane itself feels the strike only as hard as a stick holds before it gives (`birdStrike`).
- **The crow:** it lands on the plane (or beside it on the ground) and waits 8 s with a ware for 1 to 5 shiny coins. Its weight does not count. There are no coins and the wares do nothing yet.
- **For the turrets to come:** `birdScare` (it flees, beating its wings hard) and `birdKill` (it falls limp and tumbles, wings and legs loose).
- **Drawing** (`critBird`): body, head, beak, eyes, tail, two-part wings that flap, glide, fold, and talons. Its line sits above the critters' lines.
- **Also fixed:** a flight whose numbers run past 1e6 now ends as an error, instead of a hang in the tree lookup.
- **Measured, not built:** call 1B (the spider nudges the elevator toward treetop height while steady). Under full power, 2° of elevator could not hold the treetops, and the time it took cost steering: the quad strayed 40 m from the middle instead of 13 m.
- **Known:** stalking birds sit above or behind the plane, out of the chase camera's view.

## What build 54 changed: when birds come, and their tells (calls 2A, and Tony's notes at build 53)

- **When they come:** a bird comes once the plane has flown 60 s in a row above twice the treetops (`PHYS.birds.high`, `wait`; `sim.birdHigh`). Below that, the clock starts over. Each new bird needs another minute up there. The kind is random, the crow included; a progression comes later.
- **The peregrine falcon clips a wing** now, not the tail.
- **Tells (call 2A, and the SKY RATS doc's "clear warnings"):** a red pencil ring marks the part a bird goes for while it stalks, and tightens toward the dive; a dashed red lane shows a dive's line; a large ring on the plane's height marks where a stone dropper's rock would fall, and where a falling rock will pass. An arrow at the screen's edge points to a bird out of view: amber while it stalks or circles, red while it attacks, blue-gray for the crow.
- **Calls:** the crow's coins and wares wait for Tony's spec (1B). The height stays with the throttles (3A).
- **The SKY RATS doc** (`sky_rats_bird_enemies_combat.md`, Tony's) is the design reference for birds. The roster is still species with a claw dive and one more attack each; mapping it onto the doc's roles waits for Tony's call.

## What build 55 changed: birds by role (Tony's call 1A on the SKY RATS doc)

- **One role each** (`PHYS.birds.kinds[k].role`, `birdsStep`): merlin = Tail Nipper (locks on behind the tail for 1.5 s, nips with its beak, loops round, taunts with the doc's lines, four passes); peregrine falcon = Wingtip Harrier (shadows one wing for 2 s, feints, then strikes the tip with its talons a second after its lane shows, may swing sides, three passes); raven = Stone Dropper (holds station 6 m right above the plane, shows its landing ring 1.5 s, lets one to three rocks fall 0.3 s apart, three passes); golden eagle = Head-On Butcher (squares up 35 m ahead for 2.2 s with its lane shown, charges at 26 m/s, smashes the nearest part or charges past, overshoots, reels 1.5 s, two passes); starlings = Swarm (a 24-bird flock, one body with member offsets, gathers off one side, dives across the fin, at most six pecks a pass, regroups, three passes). The crow stays the trader. The hawk and the osprey left; the Snatcher waits for the new critters (Tony's call 2).
- **Fair dashes:** the merlin and the falcon fix their lane when their tell begins and go 1.5 s and 1 s later. Once committed, a bird can bend its line only 2 rad/s, enough for small misses, not a real turn. Birds predict a part from the plane's speed, its speeding up, and its turning.
- **Rocks hit what they pass through:** the plane's paper, or a joint within 2 cm. The raven counts the plane's speeding up when it lines up.
- **Tells:** each bird sets `mark` (a part to ring) and `lane` (a world point); the drawing rings and dashes them. Each role has its own line, and the merlin's taunts show after each pass.
- **Drawing:** one bird body for all (`birdBody`); the starlings draw light, wheeling about the flock's middle.
- **Test 12a** now checks every role: the harrier's shadow, feint and strike, and a turn after its lane shows makes it miss (0.85 m); the nipper locks on and taunts; the dropper lines up 1.5 s before its rocks fall; the butcher shows its lane 2.2 s ahead, and a turn dodges its charge; the starlings sweep the fin; the crow lands; a scared bird flees; a killed one falls.

## THE NEXT CONTEXT: the plane design brief (Tony, build 69)

Tony asked to move plane design to a new context. Start here.

**Why:** the planes became hard to fly once the engines got their weight (a prop and a hamster wheel, about 2 g at each nose) and nobody redesigned them. They do not climb, the tail has little authority "mashed against the wing", and the spider's active trim hides the slop. Tony survived 30 minutes in "the flat 2 prop plane" and found it satisfying, so that is the feel to aim for.

**What he wants:**
- Five fresh sample planes, a progression from one engine to five, examples a player builds over (the tutorial comes later). Make one good single-engine plane and tile it wide, or design the five-engine plane and reduce it; whichever is intuitive. The results should land similar.
- The wide style is the Flying Fortress: one fuselage with a long tail, the engines out on the wing. No swept wings on the design planes (players can do their own fighters).
- Stable and self-correcting with no hands, judged with the spider and assists off (the new assist toggle). A stable "V" in pitch: the tail set at a lower angle than the wing (some current planes have it inverted). Dihedral for roll.
- Skeletal: the fewest sticks and paper panels that will do. Paper only on lifting surfaces and the fin, never on a truss's upright faces (they only add drag and weight).
- A long enough tail arm for real authority.
- Diagonal paper: tails (and wings) made of triangles along their edges to cut edge drag, with no control surface at the leading edge that could lie over the trailing edge's. Diagonal edges also give a player's swept wings a reason to exist.
- With enough bands, the hamster should wind more energy than the plane spends to stay up.

**What was measured (build 69, spider off, 6 s full power, no hands):**
- truss plane: 249 sticks, 113 panels (37 upright), 1302 cm2, 20.8 g; trim 4.82 m/s, L/D 2.5, margin 39%; lost 10.7 m
- truss twin: 387 sticks, 172 panels (60 upright), 33 g; L/D 3.6, margin 56%; lost 6.3 m
- truss triple: 552 sticks, 256 panels (77 upright), 48 g; L/D 3.5, margin 43%; lost 6.6 m
- truss quad: 573 sticks, 260 panels (80 upright), 51 g; L/D 3.9, margin 32%; lost 5.3 m
- truss quint: 737 sticks, 343 panels (99 upright), 66 g; L/D 3.8, margin 53%; lost 5.4 m
- B-52: 625 sticks, 292 panels (75 upright), 56 g; L/D 3.1, margin 320%; lost 7.7 m
So: heavy, very nose-heavy (margins far above a healthy 10 to 20%), poor glide, and none climbs at full power. Hands-off roll was small (4 to 10 deg in 6 s), so Tony's sideways roll likely came from elsewhere (see the near-edge controls below).

**A first try, kept as a starting point:** `fleetPlane(n, opt)` in flight.js (exported), over `modernPlane` with a new `bare` option (trusses with sticks only, no paper on their faces). With a long tail and engines on the wing it came out at 280 to 620 sticks (more, not fewer) and four of five found no trim: the tail was too big for so long an arm, so the balance point sat far ahead of the neutral point. A sweep of the single-engine plane (tools/probe_sweep.js: tail arm, tail size, tail setting, nose length, wing size) found only 5 of 144 trimming stable with an 8 to 25% margin, best L/D 1.86. The structure is the weight: the triangle-truss wing spars alone cost about 250 sticks on the quad. Ideas not yet tried: a planar (Warren) spar under the wing's middle line, about 2 sticks a bay instead of about 9; a lighter fuselage; a small tailplane on a long arm (a tail volume about 0.4 to 0.6); shorter nacelles; main wheels far enough ahead of the balance point that a plane cannot nose over.

**Tools:** `src/tools/probe_fleet.js` (parts, upright panels, area, mass, trim, margin, and a powered no-hands flight per plane) and `src/tools/probe_sweep.js` (a parameter sweep for trim and margin). Run from `src/` with node.

**THE TAIL PROBLEM (Tony, build 70): the heart of the design job.** The manager worked as intended. The fault is tail size: a tail cannot hold the pull of one side while the other side's prop is idle being wound, so a two-engine plane cannot keep its speed while one prop charges. The fix is bigger tails, designed with the rest of the plane:
- Measured on the truss twin, one prop idle and the other at full (assists on, 3 s; `src/tools/probe_fin.js`): with its fin of 2 bays by 1 row, the pull asks 149% of the rudder's reach and the plane turns 71 deg. A fin of 3 by 2 asks only 36%; 3 by 3 and 4 by 3 ask 22%. So fin area cures the rudder's reach.
- But the planes then turn more, not less: 149 deg in 3 s with the 3 by 2 fin, and 94 and 161 deg the other way with the larger ones. A big fin on a wing with this little dihedral spirals. So the fin and the dihedral (and the rudder linkage's gain, which scales with the fin) must be designed together. Bigger fins alone were NOT shipped.
- The trim's static margin also jumped with fin size (56% to 85%, 140%, 149%), and a 4 by 4 fin found no trim. Check how the neutral point is worked out with tall fins before trusting margins.
- Size the fin for one engine at full while its mirror idles, at the slowest flying speed (the rudder's reach falls with airspeed squared), with the rudder linkage's 0.35 rad limit. Then size the dihedral so that fin does not spiral, judged hands-off with assists off.

**Before tuning, check the controls:** the near-edge rule (build 60) chooses an edge per touch. In the follow view, a touch should always take the trailing edge. If a high or side view ever picks a front edge, the controls flip; that may be part of "they roll sideways". Verify in the follow view across every control.

## What build 70 changed (Tony's fixes)

- **The manager is one prop at a time again** (Tony: it worked as intended; the fault is tail size, see the tail problem above). The mirror pairs of build 69 are gone.
- **Wheel brakes per engine:** each main wheel knows the engine above it (`g.eng`, the prop's key; a leg's wheel takes the nearest engine). While that engine runs, the wheel rolls at 0.03; when it is off, it brakes at 0.4. A pilot steers on the ground by stopping an engine.
- **Repairs at a quarter speed in a fight:** while any attacking bird is about (not a trader, not leaving, fleeing or dead), each spider job takes four times as long (Tony: "we may go lower").
- **Spare blades:** a blade pickup no longer goes straight onto a prop; it joins the stock. The spider fits a spare to a prop that lost a blade (`bladeJob`: three stick-times at the prop), taking it from this flight's finds or the save's stock (`spareBlades` passed in at the start; the flight's count can go negative, and the save follows it live). The screen says "The spider fitted a spare blade".
- **More pickups in the river:** every 10 m cell holds one (was 75%), each broadleaf tree up to three in its widest gaps (was one), and 40% are blades (was 25%), 40% bands, 20% winds.
- **Pickups pop:** each pickup up to 60 m ahead gets a bright disc with a letter on screen, 7 to 16 px by distance: P orange (blade), B red (band), W blue (winding), M brown (matchstick). Not seen in a screenshot.
- **Tests:** the manager test is back to one at a time; the swarm's outside-in check allows 2 mm of balance-point drift (the plane's balance point moves as sticks come off); the bird runs fly up to 120 s, and the eagle gets up to four passes. **"Birds by role" still fails on the eagle**: it no longer rakes the tail within the test (its first pass missed by 0.94 m). The likely cause is the slower repairs in a fight, which change the plane's path. Also suspected, not proven: a nibble's pending repair (`S.pend`) copies the build; if the swarm bites sticks off while it waits, the later rebuild may put them back.
- **Tools:** `src/tools/probe_fin.js` (the fin sizes above).

## What build 69 changed

- **Assists toggle** (`sim.assist`, the third small matchstick, labelled "assist", on by default): off, the spider mends but does not fly, the rudder linkage does not lean against uneven pull, and max trim assumes the rudder holds nothing. For testing planes as they are, and for flying them as they are.
- **The manager idles mirror pairs** (`manage`): a prop and its mirror go to idle together, so the tail never holds one-sided pull, and come back when the low one is full and its mirror at least 90%. On a twin the pair is both props, so it glides while they wind (76 s in the test).
- **Rolling:** the tail pin skids at 0.25 (was the frame's 0.5), and a wheel under an engine now clears its prop by 20 mm (was 8). The landing test rolls out 4.5 m (was 4.2).
- **The spider's bends show** on the trim gauge, in orange with "Spider:", while no finger holds that edge (`spiderGauges`).
- **The builder's view** no longer refits on two quick taps; it was eating a tap and moving the view. The Fit button stays.
- **Not done yet (the spider):** trim past the auto trim's limit (her bend is capped at 2 deg), preferring the rudder and tail with a model of how the tail affects roll, and repairs one paper square and one stick at a time.
- **Later (the build UI):** grab and drag whole structures (the tail, a wing by its tip to set its lean), instead of one node at a time.

## What build 68 changed (Tony: the landing gear, and how it rides the ground)

- **The gear** (`P.gear` from planeFromBuild): a wheel under each engine (`r` its bottom, 8 mm below the prop's lowest tip; `top` the hull's nose its strut hangs from); a build's own legs carry the wheels instead. A bent pin under the rear point that would touch first as the nose rises about the wheels (so the plane sits on wheels and pin, not on its hull trusses' ends).
- **Riding the ground** (`gearContacts`): each gear point is a spring, 4 mm sag under its share of the weight, damped at 0.7 of critical. A wheel rolls along its heading (friction 0.08) and grips across it (0.5); the pin drags (0.5); friction never more than stops a point in one step. Past 15 mm of travel (`GEAR_TRAVEL`) the gear bottoms out and takes the frame's hard contact, and the blow passes to the stick it hangs from (`mount`), so hard landings still knock and shear. The frame keeps its hard contact; a leg's foot is left to the gear.
- **Measured on a flat strip:** the twin rolling at 2 m/s settled on both wheels and the pin (2 to 6 mm sag), nothing else within 10 mm, 9 deg nose up and level, stopped in about 1.5 s; the quad the same; the B-52 (one wheel and the pin) leans onto its left wing's edge at ground level. Landing test (11k): the twin glided onto the strip, touched down at 0.70 s, stopped 4.2 m on at 2.9 s, 9.1 deg nose up, nothing sank in.
- **The shear test** (11u) now drops the P-38 wing tip first: the gear takes a tail-first blow on its pin. It sheared at the back, 2.2 times what the cut holds, hinged, 7 sticks and 9 panels lost.
- **Drawing** (ui.html `critGear`): a 12 mm wheel on a thin strut under each engine, and the bent wire pin. Parsed and ran in a browser without errors; not seen in a screenshot.
- **Next, from Tony (asked at build 68):** five fresh planes with long tails, flying well on their own with the spider off; the near-edge controls checked for flips in the follow view; the manager to allow for the torque a band loses as it unwinds, toward steady managed flight; the hamster wheels behind the props with the first rank of paper gone (the plane keeps the full build for the spider).

## What build 67 changed (Tony's bird camera window)

- **The window** (ui.html `flyPip`, `pipFrame`, `pipBird`, `PIP`): a small window, 120 by 90 CSS px, top right under the buttons. Each frame, after the main view, the scene is drawn again into that corner (scissor and viewport, its depth cleared), reusing the terrain, marks, trees and plane buffers: the plane, its critters and the birds as the main view drew them. No ink lines in the window.
- **Its camera:** with a bird (the nearest that shows a tell, else the nearest), it sits behind the bird and a little above, looking past it at the plane, so the approach and the talons show against the plane; the distance grows with the bird's size. With no bird, it orbits the plane slowly (0.25 rad/s, 2.2 spans out). It eases between the two over about 0.6 s, anchored to the plane: only its place about the plane eases, so it never trails behind a moving plane. A tap on it steps its zoom (1, 0.6, 1.7 times).
- **Its frame:** a rounded border; while the bird shows a tell, the border flashes red with a "!" (the warning, for now; crew portraits come later). A speech-bubble tail on its edge points the bird's way as the main view sees it, the way the threat arrows point round the screen (a bird behind the main view is mirrored, as the arrows are).
- **Checked** in a real browser: with no bird, the window showed the twin in its middle from above; with a merlin, the merlin's wing in front and the plane beyond; the tail pointed the bird's way; a tap stepped the zoom; no page errors. My first version eased the camera in world positions and trailed far behind the moving plane (it showed only terrain); now it eases its offset from the plane.
- **Not checked:** the frame rate on a phone with the scene drawn twice. The status lines cross the window (the UI pass can move them).
- **Test hook:** `pip`.

## What build 66 changed (Tony: the toggles, and max trim from each prop's pull)

- **Max trim** (`trimCaps` in flight.js, `sim.maxTrim`): each step it predicts each prop's pull the way the motor step works it out: blades, band torque, lever and airspeed. A braked (off) prop counts as its drag. It sums the yaw of that uneven pull. If the yaw is more than the rudder linkage can hold (0.35 over its gain and the airspeed factor), the running props on the side that pulls more get a governor-speed cap (`mo.nCap`), solved from the pull formula, until the rest is the rudder's to hold. The weaker side keeps its levers. If a braked prop's drag alone is more than the rudder can hold, the other side goes to idle.
- **Fewer blades:** a prop pulls in proportion to its blades at a governed speed, so at part lever fewer blades pull less (one blade 0.0030 N against three at 0.0075 N on the twin). At full lever the band's torque sets the power, so fewer blades spin faster and can pull more. Max trim works from the predicted pull, so it covers both.
- **Measured, 3 s at full levers, without and with max trim:** twin with the left off: 194% then 100% of the rudder's reach, turning -110 then -19 deg. Quad, outer left band at 30%: 414% then 101%, -48 then 0 deg. Quad, outer left off: 561% then 130%, -97 then -1 deg. Quint, outer left off: 434% then 100%, -75 then -2 deg. The strong side was capped to 57% to 72% of full speed.
- **The manager** (`manage`, `sim.manager`, `mo.managed`): when a running prop's band drops below half its charge, it goes to idle, and the hamster winds it (he winds an idle prop that is 10% down); it goes back to its lever at 98%. One prop at a time. Measured: idled at 35% at once, given back wound at 52.9 s.
- **A balance point, not a fault:** a full band lasts about 6 s at full lever (the twin's other prop ran from 75% to empty in 5 s), and the hamster refills about 1.3% a second in the air (2% nominal, less his walking). So the manager cannot keep a twin under full power.
- **The toggles** (ui.html `toggleGeom`, `drawToggles`, `flipToggle`): two small matchsticks left of the throttles, trim and mgr, heads up when on (green) and down when off (white). A tap flips one, and a pop line says what it now does. The settings carry into each new flight (`FL.maxTrim`, `FL.manager`). Checked in a real browser: taps flip both, the pop lines show, no page errors. The pop line overlaps the levers' percent labels a little.
- **Tests:** 11j checks max trim on the quad with its outer left band at 30% (414% of the rudder's reach without, 101% with, the weak side uncapped), and the manager winding a prop and giving it back. Test hook: `toggles`.

## What build 65 changed (a fix Tony found)

- **The bug:** in the paper run, a touch on the dart's tab edges before the throw (the ready mode) threw "Cannot read properties of null (reading 'q')". The dart's flight has no state until the throw, and `edgeSide` (build 60) read the plane's attitude from it.
- **The fix:** `edgeSide` returns the trailing edge when the flight has no state yet, as touches always took before the throw.
- **Checked** in a real browser: the same touch on build 64 threw the error; on build 65 it took the tab's trailing edge, and the page showed no error. Other code added since build 60 that reads the flight's state is guarded, or runs only in flight.

## What build 64 changed (Tony's valley, the river's part)

- **Stairs** (makeCourse `riverFall`): the river keeps its start strip and 50 m canyon wall, then runs flat (the floor no longer falls 16% down the valley). Every 5400 m after the start comes a garage: a flat 25 m strip with a hangar beside it, then a 50 m cliff over the next 25 m, then flat again. The strips and cliffs stay clear of bumps, trees and thermals. `course.runwaysIn` lists the river's start strip and its garages; landing on one ends nothing yet (Tony: puzzles at points of interest, not decided).
- **Measured:** the floor at 60, 1500, 3000 and 5000 m: -50.1, -49.9, -50.2, -50.0 m; the cliff after the strip at 5400 m drops 50.0 m; strips at -26, 5400 and 10800 m.
- **What the flats change:** a matchstick plane now needs power or thermals to stay up; the floor no longer drops away under a glide. The sample still clears the canyon wall with no hands and glides 124 m in 25 s over the flat (118 m with 320 turns).
- **Tests:** 11i now checks the flight over the flat (its old claim, a floor a little gentler than the glide, is gone by design). A new test checks the stairs. The bird role test and the wave test start their planes 40 m higher over the flat, because the birds are what they test and the fights outlast the bands; the wave test also lifts its plane to 25 m when it comes out of the trees.
- **Not seen:** a river garage's strip, hangar and cliff in a screenshot.

## What build 63 changed (Tony's valley, the paper run's part)

- **Garages** (`PHYS.course.garage`: first 1800 m, every 5400 m, drop 50 m; makeCourse `paperFall`, `nearGarage`): the paper run has fixed garages, the first at 1800 m (Tony: 3:00 at 10 m/s) and one every 5400 m after. Each is a flat 25 m strip, then a cliff over the next 25 m, then the same slope below. The cliff drops 50 m plus the slope the strip skipped: 68 m at the first garage, where the floor falls 34%. The strips and cliffs stay clean of bumps, trees and thermals.
- **The run's end** (the ground-contact rule in `step`): the time mark is gone, and so are `runTime` and `openRunway`. Ground contact on a garage's plateau, or just short of it (10 m before its strip, 8 m beside it), ends the run as 'runway': "Down on the runway" or "Down by the runway", and the build follows. Elsewhere the dart bounces on, as before the time mark. A dart that flies past a garage goes on to the next.
- **Strips** (`course.runwaysIn`, `nextRunway`, `runwayNear`, `onRunway`): every strip in a stretch, the river's start strip included. The terrain draws stripes on each and a small timber hangar beside its start (`hangar` in ui.html); the globe marks each.
- **The screen:** the clock reads the elapsed time and "garage in N m"; within 120 m: "A garage ahead: come down on its runway."; the end card: "You came down at a garage."
- **Pickups:** three times as many on the paper run. A cell holds an open-ground pickup 90% of the time (was 30%), and a broadleaf tree holds up to three in its widest gaps, taken from the same 28 sampled spots, at least 1 m apart (was one). Measured: 512 pickups in the first 2 km (about 310 matchsticks), 65% among the branches. Pickup ids are now unique per cell (cell times 100).
- **Tests:** the time-mark test is now a garage landing test (down on the first garage's strip, 9.4 m along it), and a new test checks the floor: flat strip, cliff, same slope below (33.9% above, 34.4% below), next garage at 7200 m.
- **Not seen:** the hangar and the cliff in a screenshot (the strip's stripes were).
- **Open, asked:** 1800 m shows 5:00 on the clock at 10 m/s, because the flight runs at 60% of real time (3:00 would be 1080 m). Paper is not a counted material yet, so only matchsticks and bands come as pickups.

## What build 62 changed (Tony: the twist, the throttles, call A for any airship)

- **The pinch twists:** two fingers on open sky zoom and turn the view: a twist of the fingers turns the orbit's yaw by the same angle. Measured: a 30 degree twist turned it 0.52 rad.
- **The idle stop** (the lever drag in ui.html): a drag holds at idle. Off lies past a firm pull, 18% of the slot beyond idle; from off, a pull up by the same brings the prop back to idle. A quick tap (under 6 px and 350 ms) on a lever at idle switches its props off, and on a lever that is off brings them back to idle (`leverTap`). So a slap never cuts a prop and its sudden drag.
- **Brothers in line:** a single lever dragged within 5% of the slot of its brothers' average setting snaps to it.
- **Measured** (a real browser, synthetic touches): 10% past idle held at idle; a firm pull went off; a tap on off came back to idle, and a tap at idle went off; lever 0 dragged near its brother snapped to the same setting.
- **The rake on any airship** (`rake`, Tony's call A with "everyone has a custom airship"): of the cuts that hold the stick the talons closed on, it takes the tail's if there are any, else the rest, and breaks the one halfway from the innermost to the strike, across the talons' reach (4% of the eagle's span each way). Members beyond the reach hold as the hinge. With no cut that holds the stick, the talons break every stick within reach. Run on all ten sample planes: the eagle took the tail off each (24 sticks on the small truss to 145 on the B-52); on the two planes with no holding cut it broke what it reached (the plain sample broke apart); the falcon's root shear left a loose wing on all ten; six bites took the outermost tip sticks on all ten.
- **The twin's tail:** the talons close on the middle of its tailplane, so both booms (0.10 m out) are within reach and the tail comes off: 41 sticks and 18 panels in flight.
- **Test hook:** `#test` adds `levers`; `_internal` adds `birdStrike`, `birdPart` and `biteAt`.

## What build 61 changed (Tony: the globe, then the strikes)

- **The globe** (`miniMap` in ui.html): the minimap is a shaded ball, 100 px across. The valley wraps over its face: the plane in the middle, 60 m from the middle at a quarter turn round the ball, turned with the view's orbit and tilted with its pitch. It shows the channel's edges, thermals, pickups, the runway, the birds (red once they show a tell) and the plane's heading. A finger held on it orbits the view like a joystick: past a 15% dead zone, up to 1.6 rad/s round and 1 rad/s up or down, by how far the finger sits from the middle; a knob shows where. It works even while another finger holds a control. Measured in a real browser: held right and down for 1.2 s, the view turned 1.88 rad round and 0.55 rad down, and the map turned with it. The long status lines now cross its right edge; the UI pass can move them.
- **Strikes have kinds** (`birdStrike` with `how`): every strike gives the plane its push (as hard as a stick holds), then the bird's own damage. The rest keep the old knock (`damage`).
- **The eagle rakes the tail** (`rake`): the back cut nearest the tail's middle breaks across the reach of its talons, 4% of its span each way of where it struck (0.13 m at game size). A tail pole beyond that reach holds as the hinge, a recovery moment for the spider; with none, the tail comes right off. The shear takes the members kept (`shearCut`'s new `keep`). Measured on the twin: 11 sticks and 10 paper panels lost, the rest of that half hanging on 10 members of the far boom.
- **The falcon shears a wing root** (`rootShear`, `rootCut`, `birdPart` 'root'): it now goes for the innermost cut that holds the outer wing on its side, and that cut shears on what its bend presses together, so the wing hangs loose for the spider to save. Measured: it struck the left wing root, the frame sheared hinged on 2 members, and a loose part formed.
- **The swarm bites** (`biteAt`, role swarm): the flock flies up beside the plane, and each bird bites once in turn, every 0.08 s, sides in turn: the outermost stick ahead of the tail, skipping one already on its way off. A bite pulls just that stick, so the frame's inertia keeps the pull from reaching a weaker point. Then the flock leaves (passes 1). A biting bird darts to its bite and back in about 0.3 s. Measured on the twin: 24 bites, from the tips at 0.34 m inward to 0.31 m, the tail untouched.
- **Tests:** the role test checks the falcon's root shear and loose wing, the eagle's rake, and the swarm's 24 bites from the outside in and its leaving.

## What build 60 changed (Tony's notes on the view and the controls)

- **The view** (`flyView` in ui.html): one finger orbits the view about the plane's center of gravity, riding with the chase view (yaw about the vertical, pitch up to 1.3 rad). A pinch, or the mouse wheel, zooms from 0.2 to 4 times the chase distance. These work only while no finger is on the plane (its outline on screen, 20 px wide margin) or on a control, and a held control freezes them.
- **Recall hooks** (`viewRecall`, a list other features can push to): off trim (banked past 10 degrees, or turning faster than 0.4 rad/s) and off course (heading more than 25 degrees off the valley's line, from `course.center`, now exposed). Once a hook fires, the view eases all the way back (0.6 s time constant), unless a finger moves it again.
- **The carry:** the frozen camera from build 59 is gone (Tony: just zoom out). While a falcon carries the dart off, the same view zooms out to 3 times and the orbit eases back.
- **The near edge** (`edgeSide`, `grabEdge`): when a finger lands, each surface allows an edge by where the view stands along the plane's axis. Clearly behind it, the trailing edge. Clearly in front, the front line (the trailing edge moved forward by the hinge-to-edge offset), with the sense flipped: pulling the front edge down lifts the trailing edge. Beside it, either: the nearer on screen, but the trailing edge when the two lie within 24 px under the finger. The choice holds until the finger lifts, so the controls never reverse in the middle of a move. The rudder needs no flip: from the front, the screen's mirror and the far edge cancel.
- **The ghost:** a held edge glows amber, and a dashed copy follows the finger up to 60 px.
- **Sign note, corrected:** a negative elevator bend lowers the nose. A drag down gives a negative bend, so the trailing edge follows the finger. (Earlier notes said the opposite.)
- **Measured** (a real browser, synthetic touches): a pinch on open sky zoomed to 0.56; a drag orbited 0.64 rad; with a finger on a control, a drag on the sky left the view alone; from the front, a touch on the tail took its front edge, and a drag down moved the tail from 0.0 to +0.9 degrees, nose up; after a yaw kick off trim, the view eased back.
- **Test hook:** `#test` adds `proj`, `grab` and `side`.

## What build 59 changed (Tony's calls at build 58: 1A with the eagle at tier 5, 2B, 3 both)

- **Tiers:** lv 1 merlin and raven, lv 2 falcon and starlings, lv 5 golden eagle. Tiers 3 and 4 are empty until Tony adds more birds. A tier opens only if it has birds, so empty tiers are skipped. The eagle's tier opens at wave 21 (pool 30, twice its cost of 15).
- **Each wave rolls its own taste ("both"):** its chance of a higher-tier pick falls anywhere from 15% to 35%. On average, birds (points) a wave: wave 1: 1.0 (1.0), 5: 3.8 (6.5), 9: 7.8 (12.5), 14: 12.7 (20.0), 21: 10.2 (30.5), 24: 11.4 (35.0). The count dips when the eagle opens, because it costs 15 points, as Tony's own list dips at wave 9.
- **The falcon takes the dart (call 2B):** a hit no longer knocks the dart. The falcon catches it in its beak and flies off up the valley; the dart hangs 0.3 to 0.5 m ahead of its body (`sim.carried`). After 4 s the run ends: "A peregrine falcon flew off with your dart." (`done.kind` 'taken'; the end card shows "The flight ended", and the build button stays hidden). The camera stops where it was at the catch and watches the falcon go. Measured: on seed 5 it missed by 0.43, 1.40 and 0.33 m, then caught the dart on its fourth dive and carried it 50 m up the valley.
- **Tests:** the pool test checks that the points grow (not the count), lv 2 opens at wave 5 and the eagle at wave 21, and tiers 3 and 4 never come. The dart test checks the catch, the carry up the valley, and the end of the run, and that a turn as the lane locks makes it miss.

## What build 58 changed (Tony's answers at build 57)

- **Tiers (call 3B):** a level is a tier of bird. lv 1: merlin and raven. lv 2: falcon and starlings. lv 3: golden eagle. The crow trades and has no tier. (`PHYS.birds.kinds[k].tier`; my pick of which bird sits in which tier, to confirm.)
- **Waves roll against a points pool** (`waveRoll`): the pool is 1.5 a wave less 0.5, times 0.85 to 1.15 at random. A tier-k bird costs k(k+1)/2 (1, 3, 6). A tier opens once the pool reaches twice its cost: lv 2 at wave 5, lv 3 at wave 9. Each wave buys its top open tier first, then mostly lv 1, with a 35% chance of a higher open tier on each buy. Birds a wave on average: 1.0 at wave 1, 3.6 at wave 5, 5.1 at wave 9, 8.2 at wave 14. That is fewer than Tony's own list (6 at wave 5, 9 at wave 8), because his list is mostly lv 1 escorts. `waveOf` is gone.
- **The countdown is a chase time (call 2A):** under the trees, birds circle where they last saw the plane (`sim.seen`), and that spot drifts on at half the plane's last speed. Back in the open they chase at their dash speed until 20 m off. The countdown (`sim.lockIn`) is the nearest bird's distance, less its circle, over its closing speed. The fixed 3 s and 0.1 s a metre are gone. Measured: after 6 s in the trees it read 1.3 s; the first bird caught up after 2.5 s.
- **Cooldowns fall (Tony):** each falls toward half over the waves met (a 4-wave scale) and toward half over the fight's length (a 45 s scale), so a quarter at most. This covers the circling before each attack, the nibble interval, and the eagle's overshoot and reel. Tells do not change.
- **The paper dart's falcon (call 1):** the dart flight has birds (`birds: 'dart'`). After a minute above the treetops, one peregrine falcon comes (role `diver`, endless passes). It climbs 15 m over the dart, locks its lane once it holds its place and moves with the dart, waits 1 s, and stoops on a straight line. A hit knocks the dart 3 m/s off its line with a tumble of up to 6 rad/s; the dart has no parts to break. Over three seeds it hit 3 of 10 stoops on a hands-off dart; a turn as its lane locked made it miss by 4.2 m.
- **Overlay on both runs:** the bird lines, the edge arrows and the countdown now show in the dart flight too. The arrows turn red for the current attack modes; they used names from build 53 before, so they never turned red. The crow's arrow is blue again.
- **Test hook:** `#test` adds `dart()` and `throwDart()`, to fly the dart in a headless browser.
- **Tests:** the pool (lv 2 first at wave 5, lv 3 at wave 9, sizes grow); the wave chases after 6 s in the trees, and the countdown matches the catch-up within 1.5 s; the dart's falcon stoops four times without leaving, hits a dart that holds its line, and misses a dart that turns.

## What build 57 changed (Tony's calls at build 56: 1B, 2B, and his notes)

- **Each bird on its own cycle and timing (call 1B):** the turns are gone. The overlay describes the nearest bird that shows a tell.
- **Tony's progression** (`waveOf`): waves 1 to 4 bring one to four lv 1 birds. Then each new level comes in four steps with a lv 1 escort: one of the new level with the escort, two with it, three alone, then three with the escort and one more. The escort is 3 plus the level (5 for lv 2, 6 for lv 3). This gives his list exactly, then 10: 6 lv 1 and 2 lv 3, 11: 3 lv 3, 12: 7 lv 1 and 3 lv 3, 13: 7 lv 1 and 1 lv 4. A wave is at most 40 m wide. The wave line counts its birds by level until they arrive. **A bird's level does not change how it flies yet:** that waits for Tony's call.
- **Birds wait, they do not leave:** under the treetops no bird can see the plane (`sim.hid`). The birds wait above the trees over the plane, lower and closer over 10 s. A dip starts a countdown (`sim.lockIn`) at 3 s, and each metre under cover adds 0.1 s. In the open it runs down, and at zero each bird locks on in its own time (0.3 to 1.8 s). The countdown flashes on screen. This is my reading of Tony's countdown, to confirm.
- **The paper run's wind above the trees:** fickle, now 2 m/s (was a steady 4 m/s headwind). Its direction swings back and forth past a full turn (periods 61 s and 37 s, phase from the seed). The canopy keeps its 0.8 m/s headwind, which sets the valley's slope, so the slope did not change. Gusts did not change (peaks 1.2 to 2.4 m/s by design). The river valley still has no steady wind.
- **Props stay where they were built** (`keepProps`): a band spar's key is its side position and height, so both pieces of a broken spar shared one key and one motor, and the rear piece grew a prop at the break. Now a prop stays only at its original front. Measured: the twin's left spar cut across all 9 of its sticks gave 3 props by the old rule, 2 by the new.
- **The hamster on the ground:** within 0.25 m of the ground he winds 10% of a full band each second (`PHYS.hamster.ground`, `groundH`).
- **Tests:** the role test's bird waits when the plane drops into the trees, and the eagle leaves the prop count alone. The wave test flies three birds that attack on their own timing, wait in the trees, and lock on only after the countdown. A new test checks the wave rule against Tony's list. Another checks that the paper run's top wind blows from ahead and from behind at about 2 m/s. Test 7c now measures a gust against the wind along 56 m of valley at the same moment.

## Tony's list at build 57 (design notes, not built unless marked)

- **Wind:** fickle and weaker above the trees (built for the paper run). Going down to safety should take a deliberate struggle, not happen by itself.
- **Line of sight:** birds need it to lock on. Built now with the treetop line only. The forest comes later with an open-to-sky test.
- **Forest:** thick upper branches, with space below for small birds like the crow. The outermost branches of a tree cluster get leaves, and inner branches are thinned. The valley sides get distinct forest cover: a safe cruising area with points of interest, even tree houses with runways.
- **Bird focus camera:** a small window with an offset chase view of the bird. It moves smoothly between an orbit of the plane and the bird, for dramatic views of the approach and the talons. With no bird it orbits the plane gently, and a tap changes its zoom. Later it shows crew portraits for dialog shown below it; for now it flashes a warning. One corner points like a speech bubble toward the threat, relative to the main camera, and moves round the window's edge as the threat arrows move round the screen. A UI pass will tidy it later.
- **Valley:** the paper plane valley's first garage, strip and cliff at 1800 m (3:00 at 10 m/s). After that, a cliff with a hangar and a runway every 5400 m. The paper plane may fly past the first garage. If it does not land, the valley's ground slope does not change. The cliffs force bird attacks as the plane crosses them (the minute timer covers this). Far more matchstick and paper pickups in the paper plane phase, enough to build with at the second garage. The matchstick valley is stairs: long flats and cliffs, with landings near points of interest (puzzles not decided).
- **Landing gear:** wheels under the engines, with real physics, and a bent metal pin as the tail-drag gear. The hamster wheels sit inset behind the props, in place of the first rank of paper triangles. A plastic boat bottom, a rare collectible, for river boating later. Water without the boat breaks the plane (later).
- **A gear thief:** a bird that pulls off the landing gear unless driven off. It is heavy while on the plane.
- **Spider:** the auto-trim UI shows its adjustments. It may trim past the auto trim's maximum. It prefers the rudder and tail and corrects roll where needed. It needs a model of how the tail affects roll to decide when to go to a wing tip. Repairs go one paper square and one stick at a time, with cheap updates; the full recalculation can follow a couple of seconds later.
- **Props:** adding a prop must be a deliberate construction decision. Breaks no longer add props (built).
- **Band spars:** a break loses half the spar's bands. On repair, wound bands move across engines to even them out within one band, with their charge. Charge is lost by the disconnected share: a ten-length spar split at the third rank from the engine keeps 20% (Tony's figure) and loses torque efficiency.
- **Eagle:** the biggest hit of the game, the big bad boss. The tail comes right off, at least half of it even with several tail spars. Secondary tail poles are recovery moments for the spider.
- **Falcon:** it hits the wing root, the spider's wing recovery hero moment.
- **Swarm (Tony says magpies):** they fly up beside the plane, and each takes one bite in turn, a smooth coordinated attack. They nibble from the outside in and leave a little tail authority. One bite each, then done. A bite pulls its part off hard and fast, so the structure's inertia keeps it from pulling down a bigger weak point. Turrets will need to drive them off.
- **Birds later:** tail and flight feathers with their own health and geometry, which can be shot off. Late weapons stop aiming at feathers. A bird's flight depends on its feathers, so a shot-up bird struggles to escape.
- **Hamster:** winds at 10% a second on or within 0.25 m of the ground (built).
- **Two toggles** left of the throttles, as small matchsticks with pop text: max trim (limits the throttle to what the rudder can trim) and manager (idles one engine at a time to charge when it drops below 50%, and returns it when charged).
- **Materials:** grass when supply runs short (75% effective), replaced as materials come. Feathers replace paper (125%), and 3 feathers make a paper panel; they come off birds. Materials spread evenly to keep the attitude: paper and matchsticks build the central frame, and grass the extents.
- **Emergency feathers:** after a failed recovery of a large part, within 3 s the spider jams a big tail feather into the nearest spar at an angle that covers the lost control (a large control limit). The feathers auto-trim, act as airfoils, and rattle off after 2 minutes. The spider also pulls surfaces to point the nose down the valley before the ground. With charge and a tail feather, any damage stays flyable, and the spider has 2 minutes to replace what is missing.
- **Waves:** at lower levels a wave waits for repairs. Event locations will lower the bird threat level later.
- **Grapple:** after Tony plays the waves (call 2B at build 56).

## What build 56 changed: waves, circling, and Tony's calls at build 55

- **Waves** (`birdWave`): after a minute above the treetops, a wave flies in side by side from 100 m ahead, low enough for the camera to show it. Wave 1 brings one attacker, wave 2 two, and wave 3 and later three. One time in six the crow visits alone instead. While the wave flies in, the overlay names it and counts its attackers.
- **One attacker at a time** (`sim.attacker`): the bird with the turn runs its role's attack, and the rest circle and nibble. The turn frees when its holder goes back to circling, leaves, flees, or dies.
- **Circling and nibbles** (the `circle` mode, `nibble`): between attacks, a bird circles the plane 1 m above it. The circle's radius is 1.5 m plus the bird's drawn span. Every 3.5 to 5.5 s, near a wing tip, it takes that tip's outermost paper panel. The spider patches the panel.
- **The treetops** (`PHYS.birds.high` 1): one line for both rules. A minute above the treetops brings the next wave. A plane below the treetops makes every bird break off.
- **From ahead, back ahead:** birds come from ahead and leave or flee up the valley ahead of the plane, for the grapple to come.
- **The eagle goes for the tail:** it still charges head-on. Its body passes 0.3 m over the plane, and its talons strike the tail. Its lane follows the plane while it squares up, then locks 1 s before the charge. A turn after the lock makes it miss.
- **The crow:** span 0.2 m (drawn 0.3 m). It perches on top of a wing at 35% of the span, so the camera still sees the plane. Its kind may change.
- **One cycle for every role:** approach, circle, the role's set-up and attack, then circle again. The old recover, loop, reposition and regroup phases are gone.
- **Tests:** 12a checks nibbles and their patches, the break-off in the trees, the eagle's tail strike with no blade lost, the dodge after the lane locks, and that birds come from ahead and retreat ahead. 12b checks the treetop line: at 12 m the first bird came at 60.0 s, and at 8 m none came in 70 s. A new test flies a wave of three: it comes from 100 m ahead, its birds attack one at a time, and all break off in the trees.

## Calls from Tony at build 56 (design notes, not built)

- **The grapple:** a hook on a bird gives the plane a tug toward the valley's exit as the bird turns and runs. A hook also stops the bird's power attacks for a moment and interrupts it. If the bird dies on the line, it hangs off the winch. Then the plane must carry a big sudden weight, tugged in a less useful direction, until the line is cut or breaks.
- **Boss fights:** each wave should feel like a little boss fight.
- **Turrets:** Tony has the full spec. They come after a stretch of bird dodging and repairs.

## Calls not built yet (Tony, end of build 46)

- **Load-bearing parts:** parts that bear loads, like the rudder, must flap and break away at high speed. At low speed the spider may catch them in time.
- **1. Controls:** any trailing edge is a control surface. One touch on a wing edge rolls, flipped at the middle, unless both sides are pulled. A broken-off part is its own zone and moves only when its own zone is flicked. A touch takes the first surface it crosses, but left-to-right swipes grab the rudder, and the old three-point stack applies.
- **2. The spider as active trim and damping:** it moves to counter toward stable flight, with a tiny autopilot influence toward stable, forward and level flight over time. Once trimmed, the plane follows the valley at treetop level.
- **3B. The joint:** built at build 47, except two parts. The trim tries to fly the loose part in place (this needs the loose part's own control zone, call 1). A break could hinge on two points of contact (see the build-47 note above).

## Open items

1. **B-52 drift:** alone it still drifts; with the spider aboard it flies straight (see build 51).
2. **Stretched bands:** one motor per hull, sized by its length. Not built.
3. **The twin's back cannot split:** unchanged.
4. **Take-off:** a ground take-off needs more bands than the samples carry.
5. **Hitches:** a rebuild takes about 0.3 s on big planes. A loose part now adds up to two rebuilds: where it hangs, and in place.
6. **Hand testing:** nobody tested on a phone yet.
7. **Nibbles and patches rebuild the plane:** a rebuild takes 64 to 77 ms here (the twin and the B-52), and a nibble costs two (the bite and its patch). A big wave nibbles often. Tony's piecemeal repairs (see his list) are the fix.

## Test changes at build 46

- Changed: "A hard knock shears the frame at its weak cut, and the part beyond hangs on by a hinge; a second knock on the loose part tears it away" (the P-38 tail drop now loses its tail on the second bounce, by call 2A).
- Changed: "A part sheared loose hangs on its hinge until the spider's webs catch it; the spider reels it into place, puts back its sticks and paper, and the plane is trimmed again".
- New: "The spider mends the tail first, then the wing's trailing edges, then the rest".
- New: "The spider's webs catch a loose part a moment after it breaks, so it falls only part way; a faster spider catches it sooner".
