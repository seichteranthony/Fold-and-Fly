> Record, kept on 2026-12-24. This is the last version of the Doc "Mice vs birds: weapons and progression" (Dec 19 and 20). Spec section 13 is the one home of the weapon rules now, merged from this doc and Tony's later calls. Where they differ, section 13 holds his newer word.

# Mice vs birds: weapons and progression

Dec 19, 2026 · @TONY

## Summary

The crew phase of FOLD → BUILD → FLY is a deck-builder tower defense, and the deck is all deployables: guns, passives and tools that the spider builds onto the plane. Five ideas carry it:

1. **A nonsense deck race.** You play cards from a hand onto ten frame slots, and the game is to thin the weak cards out of your deck.
2. **Rubbish of humanity.** Nothing natural. Every gun is human junk, from a paw-held spitball straw to a pipe cannon of 22 bullets whose casings blow out the back.
3. **Parts, not numbers.** A card rolls real parts, and the shot’s speed, mass, rate and drift come out of those parts. Only the shots join the physics. A gun is a model on its slot that counts as weight, and some cost lift.
4. **Own bands, power ammo.** Each gun winds its own bands, except the crossbow, which reloads from engine charge. Plain shots never run out, and each type carries a small stock of its own power ammo.
5. **Burn cards.** Higher tiers lean toward flaming cards that burn up when they leave the plane. Every legendary is one, and the legendaries are nods to other games built from junk.

The decided calls are written in. The calls still open are at the end.

## Rules and tone

The weapons use the game’s own systems, so they add no new model and no new knobs.

- **Only shots join the physics.** A shot is a small body in the same air and contact solve as a loose stick or a flapping square. Its range, drop and drift come from its launch speed, mass and drag.
- **Guns are models, not physics.** A gun is drawn as a model placed on its slot. A few can be drawn from sticks, but most need a custom model of their own. To the physics, a gun is only weight on its slot, and on the wing it also costs the lift of the paper it covers. A gun has no recoil and no joints.
- **Parts set the shot.** A gun’s rolled parts set what its shots do: launch speed from the bands and draw, mass and sharpness from the shot, spread from the guide, rate from the feed. Upgrades change parts, not multipliers.
- **Damage from the hit.** A hit is a force on the bird’s joints and feathers, the same way a bird strike is a force on the plane’s joints. A blunt shot pushes. A sharp shot cuts. No damage table.
- **The spider mounts it.** The spider places each card on its slot, and for a gun that reaches above and below the wing she cuts and reframes a hole in the frame.
- **No natural things.** Every gun, shot, effect and deployable is the rubbish of humanity. A roll that would make something natural, like a seed, a burr or a feather, is rerolled.
- **Your crew, your story.** This spec names gear, not characters. Who mans the guns, their perks and their chatter stay in your crew spec.

**Tone.** The mice are small and the world is big, so every gun is a found object put to a new use, and it should look a little silly. The edge comes from what the objects are and what they do. Birds of prey hunt mice, and the hits are real: feathers torn out, a bird that drops limp. The crew fire real bullets, a mousetrap spring and fishhooks, and those parts can hurt the plane as easily as a bird.

## The plane’s slots and mounts

The base frame has ten slots: four small, four large and two special. The cards menu lays them out.

| Slot | Count | Takes | Where it sits |
| --- | --- | --- | --- |
| Small | 4 | Compact guns and paw guns | Window posts in the crew box |
| Large | 4 | Grande guns | Side spines, wing slots, the through-wing mount or the deck turret |
| Special | 2 | Anything that deals no damage with base ammo: passives, tools, the grappling gun | Where the card needs it |

### Mounts

1. **Window post.** A crew window that opens to the top.
2. **Side spine.** Over the long side frames of the crew box, which carry a big gun’s weight.
3. **Wing slot.** Out on the wing. The gun’s weight sits off center, so the trims carry it like a hamster that never moves, and the paper under it gives no lift.
4. **Through-wing mount.** For a gun that reaches above and below the wing, like a ball turret. The spider cuts a hole and reframes the sticks around it, the same kind of modify step as pushing out the crew box walls.
5. **Deck turret.** One turret on top of the crew box, over the keel, for the single biggest gun, with its weight on the keel.

A gun’s weight and size decide which mount it can take. A card too heavy for any mount on the plane waits in the inventory until the spider frames one for it.

## The crew: seats and aiming

Each crew member equips two positions and changes seats between them.

- **Two seats.** A crew member holds a small-slot gun at a window, and a large-slot gun if they have one.
- **Portrait cluster.** The crew’s portraits sit in one corner of the screen. A tap on a portrait sends that crew member to their large gun.
- **No large gun.** The tap loads their small gun with its power ammo instead.
- **Power ammo first.** A large gun with power ammo in stock fires it first, then falls back to plain shots.

### Aiming

- **Plain shots aim themselves.** Each crew fires at the nearest bird in its gun’s arc. The arc is the line of sight past the wings, tails and props, so a crew never fires through its own plane.
- **Tap to focus.** A tap on a bird makes every gun that can reach it focus it.
- **Some power ammo is aimed by hand.** You drag it onto the target. The power ammo table marks which.
- **Crew perks.** Perks that the crew unlock through the story make some of them hold one target until it is disabled or out of range.

## The nine gun types

Each type is a piece of human junk, named for what it is, and each maps to a weapon class a player knows. The type fixes how the gun works. The rolled parts fix how well.

| Type | Class | Plain shot | What it does to birds | Drawback |
| --- | --- | --- | --- | --- |
| Seed-packet slingshot | Pistol | BBs, beads, buttons | Blunt push: scares, knocks a dive off its line | Slow, dropping shot that small fast birds slip |
| Straw blowgun | Sniper | Sewing-pin darts | Sharp and long: cuts feather shafts, picks off fast birds | Slow reload, one bird per dart |
| Thimble shot catapult | Shotgun | A thimble of BBs and tacks | Many hits in a short cone, good against a swarm | Little reach |
| Clothespin crossbow | Heavy bow | Matchstick bolts with paper fletching | Heavy hit: strips flight feathers, drops small birds | Heavy, and it reloads from engine charge, so each reload costs thrust |
| Ratchet-wheel gatling | Machine gun | Bent paper-clip bits | A steady stream of small hits that keeps birds scared off | Its crew winds it nonstop |
| Match rocket launcher | Rocket | A match-head rocket | Hardest hit, with fire, and it clears limbs and trees | A misfire can light your own frame |
| Pen-spring mortar | Grenade | A gel capsule packed with BBs | Lobs over the wing and bursts among birds above or below | High arc, poor against a fast diver |
| Hot glue gun | Slow | A glob of hot glue | Mats feathers, so the bird flies slow and heavy | Almost no hit of its own |
| Magnifying glass | Beam | Sunlight, focused to a burning spot | Scorches feathers while the spot holds on a bird | Weak under the trees, and it fades as the run heads into the sunset |

### How the birds answer

- **Slingshot.** A merlin slips its slow shot, and a raven shrugs off a push. It is the steady first gun, not a killer.
- **Blowgun.** A falcon’s dive is fast and straight, which suits one long, sharp shot. A swarm overwhelms it.
- **Thimble catapult.** Starlings come up beside the plane in a line, so a cone of BBs catches several. Past a short range the BBs spread out and do little.
- **Crossbow.** Strong enough to strip an eagle’s flight feathers, but a long fight drains the engines.
- **Gatling.** It holds birds off while their cooldowns shrink late in a fight, but it rarely kills.
- **Rocket launcher.** It ignores feathers and hits the body. A misfire puts fire on your own matchsticks, so the spider must cut it out fast.
- **Mortar.** Birds that circle above or nibble from below are out of a straight gun’s arc, and the mortar reaches them.
- **Glue gun.** It turns a fast bird into an easy target for the other guns, so it pays off only with a partner.
- **Magnifying glass.** Strong in open sky at midday, so it rewards a climb out of the trees, where the birds wait.

## Paw guns: the junk tier

Paw guns are held in a crew member’s paws at a window. They need no mount, so they cost almost nothing to deploy, and they take a small slot. They are always Scrap grade. Most are bad, and a few are dumb on purpose. They earn their place through zombie buffs (see The deck).

| Paw gun | What it is | What it does |
| --- | --- | --- |
| Spitball straw | A drinking straw and chewed paper wads | A wad sticks to a bird and does nothing else |
| Finger band | A rubber band snapped off a paw | A sting at short range |
| Soap dropper | An eyedropper of dish soap | Soap strips a feather’s oils, so a soaked bird flies a little heavier |
| Thumbtack stars | Tacks thrown by paw | A sting, and sometimes a tack sticks in a feather |
| Bottle-cap toss | Bottle caps flicked by paw | A knock on the head that can break a bird’s lock |
| Cap-gun roll | A strip of toy caps slapped with a stick | A bang that scares small birds, and a spark risk |
| Party popper | One pull: confetti and a bang | Scares a swarm once, then the card burns up |
| Clicky pen | A pen that clicks | Nothing at all. It is the dumbest card in the game, and its zombie buff is the biggest |

## Sizes: compact to grande

The scale runs from a flick of a band to a pipe cannon of 22 bullets on the deck turret. Some types grow until they outgrow a small slot, and others keep one size.

| Type | Compact | Grande | Grande mount | Whimsy, and the dark edge |
| --- | --- | --- | --- | --- |
| Seed-packet slingshot | A matchstick fork and one band | A full slingshot with a fat pack of bands | Window post | A schoolyard toy. Its pouch is the seed packet, and its shot is what a kid’s pocket holds. |
| Straw blowgun | Keeps one size | Better parts only | Window post | A craft-drawer blowgun. The pins come out of a hem, and they go through a feather like it was not there. |
| Thimble shot catapult | A thimble on a band arm | The pipe cannon: 22 bullets loaded in a pipe and struck to fire, so the casings blow out the back | Deck turret | A sewing-basket toy that grows up wrong. Its brass blows back past the crew. |
| Clothespin crossbow | A clothespin crossbow | A ballista sprung by a mousetrap | Wing slot | A craft-kit toy at first. At grande the crew build their gun from the trap that was set for them. |
| Ratchet-wheel gatling | A wheel that clicks like a card in bicycle spokes | A ball turret of four wheels | Through-wing mount | It ticks like a toy. At grande it hangs below the wing like a bomber’s belly gun. |
| Match rocket launcher | One match rocket in a paper straw | A rack of match rockets | Wing slot | Birthday-candle cheer. Every shot is a lit match on a plane made of matches. |
| Pen-spring mortar | Keeps one size | Better parts only | Window post | Click, click, boom. The spring came out of a pen someone chewed. |
| Hot glue gun | A mini glue stick in a paper sleeve | A full-size glue gun | Side spine | The same glue that holds the plane together, aimed at a bird’s face. |
| Magnifying glass | Keeps one size | Better glass only | Window post | A sunny-day toy, and the oldest cruelty a child knows: what a lens does to an ant, it does to a bird. |

**Story card: the sawed-off shotgun.** It stands outside the types. When it fires, a story event rips its wing off, and the card is lost.

## Power and ammo

- **Own bands.** Each band gun carries its own bands in its Power slot, and its crew winds them between shots. A bigger pack hits harder and takes longer to wind.
- **The crossbow’s drawback.** Its pack is too big for a crew to wind in a fight, so it reloads from the nearest engine’s charge. Each reload costs thrust, and the hamster and the manager see that draw like an idle prop.
- **No Power slot.** The match rocket launcher carries its own charge in each rocket, and the magnifying glass uses sunlight.
- **Plain shots never run out.** Only power ammo runs low.

### Power ammo

Each type has a small stock of a power ammo that is unique to it. The power ammo is where the dark edge shows most: real steel, real hooks, real powder.

| Type | Power ammo | What it does | Where more comes from | Aim |
| --- | --- | --- | --- | --- |
| Seed-packet slingshot | A steel ball bearing | Heavy and fast: a push that can knock a bird out of the air | Loot drops | Auto |
| Straw blowgun | A fishhook dart | Sets in a feather and tears it out when the bird pulls away | Loot drops | By hand |
| Thimble shot catapult | A pinch of real birdshot, and at grande a fresh load of 22 rounds | Many hard pellets in a wide cone | Crow trades | By hand |
| Clothespin crossbow | A nail bolt | Goes through flight feathers and into the body | Loot drops | Auto |
| Ratchet-wheel gatling | A strip of staples | A fast run of small steel hits | Loot drops | Auto |
| Match rocket launcher | A firecracker rocket | A big blast and a big fire risk | Crow trades | By hand |
| Pen-spring mortar | A ball of Velcro scraps | Bursts into hooks that cling to every bird nearby | Loot drops | By hand |
| Hot glue gun | A drop of superglue | Sets in a second, so a hit wing stops working | Slow refill | Auto |
| Magnifying glass | A polished lens | A hotter spot for a short time, hot enough to light feathers | Slow refill | By hand |

## Passives and tools

Passives and tools go in the special slots, because they deal no damage with base ammo.

### Passives against one kind of bird

A passive needs no crew and no aim. Each one works on one kind of bird, the way real bird deterrents do.

| Passive | What it is | Works on | What it does |
| --- | --- | --- | --- |
| Paper owl | An owl cut from paper, on the tail | Starlings, ravens | Starlings keep away. Ravens mob it, as real crows mob owls, so they attack the decoy and not the plane. |
| Hawk kite | A hawk shape on a thread, flown behind | Starlings | The swarm scatters out of its line, so its bites come one at a time. |
| Scare tape | A strip of shiny foil | Falcon, merlin | A diving bird is dazzled, and its locked dive line wobbles. |
| Pin spikes | A row of sewing pins, points out, on the tail | Eagle | A tail grab lands on the pins, and the eagle lets go early. |
| Glue board | A square of sticky trap on a wing tip | Circling nibblers | A bird that bites the tip sticks there as dead weight until the spider cuts it loose. |
| Gear hook | A fishhook on the landing gear | The gear thief | The thief hooks itself when it grabs the gear, and the plane drags it. |

### Tools

| Tool | What it is | What it does |
| --- | --- | --- |
| Lamp | A tea light in a paper lantern | Lights the dusk, so dive lines and tells stay visible after sunset. It is an open flame on a matchstick plane. |
| Stirling engine | A tiny heat engine | Turns heat into slow winding for the bands. It runs best on the lamp’s flame, so the two cards pay off together. |
| Grappling gun | A pin hook on thread, on a band winch | Tugs a fleeing bird toward the valley’s exit and stops its power attacks for a moment. A bird that dies on the line hangs as dead weight until you cut the line or it breaks. It also reaches a cut half for the spider. |
| Napkin parachute | A paper napkin on threads | A piece that falls off drifts down slowly, so its cards have a better chance to come back. |
| Windsock | A paper sleeve on a stick | Shows the gusts ahead, so you can trim before they hit. |

## Rolls: parts, grades and bullet effects

Each gun card rolls a type, then one part for each slot from that type’s pool, then a grade that sets how many bullet effects it carries. The gun’s numbers come out of its parts.

### Part slots

| Slot | Rolled from | What it sets |
| --- | --- | --- |
| Frame | Fork, tube or bow sizes, one to several matchsticks long | Draw length, and the gun’s weight on its slot |
| Power | Band packs: how many bands, how long | Launch energy, and how long the crew takes to wind it |
| Feed | Single, clip of three, hopper, wheel | Rate of fire and reload time |
| Shot | Twist tie, bead, BB, pin, matchstick bolt, match head | Mass and sharpness: push or cut |
| Guide | None, paper fletching, cellophane fletching, spiral paper tube | Spread and drag over range |

The match rocket launcher and the magnifying glass have no Power slot.

### Grades

The grade picks from deeper part pools and adds effect slots. It never multiplies a number.

| Rank | Grade | Part pools | Effect slots |
| --- | --- | --- | --- |
| 0 | Scrap | Smallest parts | 0 |
| 1 | Fine | Mid parts | 1 |
| 2 | Prized | Large parts | 2 |
| 3 | Heirloom | Largest parts | 2, plus one signature effect only it carries |
| 4 | Legendary | One of a kind | Its own effect, and it is always a burn card |

### Bullet effects

A bullet effect is a small piece of junk added to the shot. Each one has a few material traits (sticky, slick, burns, scares, cuts, adds mass, adds drag), so effects combine by their traits, with no combo table.

| Effect | On the shot | What it does | Fits best on |
| --- | --- | --- | --- |
| Glue dab | A bead of hot glue | Mats feathers, so the bird loses lift and carries more weight | Slingshot, crossbow |
| Velcro patch | A scrap of hook tape | Clings to a wing and adds drag; more patches, more drag | Thimble catapult, mortar |
| Thread tail | A trailing thread | Tangles wing beats, and can tie two birds together | Thimble catapult, blowgun |
| Barb | A bent barb on a pin | Stays in a feather and works it loose over a few wing beats | Blowgun |
| Gel capsule | An empty pill capsule full of BBs | Splits in flight into a spread of BBs | Slingshot, gatling |
| Bounce | A scrap of band | Rebounds off one bird toward the next | Gatling |
| Ink | A bead of brown ink | Splashes the eyes, so the bird loses its lock and must find the plane again | Blowgun, slingshot |
| Pepper spray | A mist from a dented can | Leaves a cloud that scares any bird that flies through it | Thimble catapult, mortar |
| Whistle | A paper whistle | Shrieks along its path and scares birds near it | Slingshot |
| Chalk | A dusting of chalk | Marks a bird, and every gun focuses and leads it | Blowgun |
| Sinker | A lead fishing sinker | More mass: more push on the bird, less reach | Crossbow |
| Spiral fin | A twist of paper | Spins the shot, so it drifts less in gusts | Blowgun, crossbow |
| Splinter | A split stick | Breaks into shards on a hit and cuts more feathers | Crossbow |
| Wax coat | A film of candle wax | Less drag, longer reach; it also stops glue from sticking | Any band gun |
| Reel hook | A hook on a thread back to the gun | Snags a cut feather or a dropped chest and reels it in | Blowgun |
| Spark | A match head | Can light a bird’s feathers, and can light your own mount | Rare, any type |

- **Rolls fit the shot.** An effect rolls only onto a shot that can carry it. A bead cannot hold a barb, and a rocket needs no wax.
- **The pool widens by tier.** Early chests roll from the push and scare effects. Cutting, clinging and loot effects join at tiers 2 and 3. Spark joins at tier 4.
- **Stacks follow the traits.** Glue and Velcro both add mass and drag, so together they ground a bird faster. Whistle and pepper spray both scare, so the scare grows. Wax is slick, so it cancels glue on the same shot. Spark burns, so it lights glue and wax, which burn hotter.

## Legendaries: nods and burn gear

Legendaries are weird. Each one is a nod to an iconic item from another game or from culture, built from junk under its own name. Every legendary is a burn card, so it burns up when it leaves the plane.

| Legendary | Built from | What it does | The nod |
| --- | --- | --- | --- |
| Gold Foil Overclock | A pen-spring pistol wrapped in gold candy foil, with a calculator taped on | A hit “hacks” a bird, and it turns on the nearest bird for a few seconds | The golden gun of spy stories, crossed with cyberhacking games |
| Steel Wool Lightning | A 9-volt battery and a pad of steel wool, cast from a recipe card | A crackling arc that jumps from bird to bird, and burning steel wool that can light the plane | Lightning spells |
| Trick Candle Fireball | Trick birthday candles fired from a spoon | A fireball that keeps relighting after it hits | Fireball spells |
| Glow Stick Saber | A cracked glow stick on a pencil, with a kazoo for the hum | Swung from a window at a bird that grabs the plane, and it cuts feathers | Laser swords |
| Fridge Magnet Grabber | A fridge magnet on a bent spoon | Pulls back spent BBs and staples, grabs chests and loose metal parts, and yanks any bird with steel in it | Gravity guns |
| Six-Marble Mitten | A kid’s mitten with six glass marbles glued on | One snap, and half the wave flees | The snapping gauntlet |
| Big Fizzy Gun | A two-liter soda bottle and a roll of mints | One huge foaming blast | The big gun of old shooters |
| Holy Snow Globe | A snow globe with a pull tab | Count to three, then throw: glass, glitter and water. Not two, not four. | The holy hand grenade |

### Heavy legendaries

Some legendaries are impractically heavy, like the Big Fizzy Gun. You climb really high and deploy one mid battle, and even the biggest plane at full throttle sinks a little under it. A large disturbance to the flight pulls it off the plane. These cards have caution borders.

## The deck: cards menu, flow, combining and the crow

It is a nonsense deck race. The deck-building game is to thin the weak guns out of your deck. Keep the inventory clean, and you will have plenty of big stuff, so the real choice is which good cards to keep.

### The cards menu

- **Open it.** A cards symbol opens the menu with the ten slots laid out.
- **Play.** You play a card from your hand onto a slot, and the spider builds it there. Its deploy cost is the sticks, paper and bands in its mount.
- **Draw and discard.** You draw from your deck and discard from your hand when you like.
- **Discard pile.** It is shuffled back into the deck after a while.
- **Combine panel.** Same cards merge here.

### How a card leaves the plane

- **Back to your hand.** The deploy cost comes back.
- **Lost in combat.** The card and its material are gone.
- **Falls off.** A fixed extra chance to recover the card to the inventory.
- **Spare life.** A weapon perk that saves a card from loss.
- **Discard only.** Some cards can go only from the plane to the discard pile.
- **Burn cards.** Flaming cards burn up when they leave the plane, in place of a discard. A burn card discarded from your hand is safe and kept for later.

More layers can go on these later, each one a rule about where a card goes.

### Zombie buffs

Many of the weakest cards carry a buff with a degrade percentage. The buff fires when you store the gun back to your hand, or by itself when the gun is lost, and it degrades each time it fires. So a weak card still pays for one more trip through the deck. Examples, as a draft:

- **Clicky pen.** The next card you play costs nothing to deploy. Degrades 20% a fire.
- **Spitball straw.** The next wind of any gun is faster. Degrades 25% a fire.
- **Party popper.** The next chest rolls one rank of effects higher. It burns, so it fires once.

### Combining and trading

- **Merge.** Same cards merge into a random card of a higher tier. The higher the tier, the more likely it is a burn card.
- **Rank trades.** Cards trade up one rank at these rates, usually with rare perks on the new card:

| From | To | Cards it takes |
| --- | --- | --- |
| Scrap | Fine | 4 |
| Fine | Prized | 8 |
| Prized | Heirloom | 16 |
| Heirloom | Legendary | 32 |

### The crow

- **What it trades.** Cards and parts. A card is worth a lot of parts, so you can sell cards for parts or trade cards for cards.
- **The trade screen.** You pull from the crow’s pile, then play from yours until the trade is acceptable. Then the Buy button turns on. You get a chance to review, and a large overspend asks you to confirm.
- **Its offer.** Three cards of the grade you hold the most of, and one of your highest grade below legendary.

## Chests, waves and the boss rush

### Where new cards come from

- **Wave chests.** A cleared wave pays a chest, drawn as a matchbox. Its roll budget is what the wave spent from its points pool, so a harder wave pays a better chest.
- **Events and story.** Landings and story beats give cards of their own.
- **The crow.** It trades, as The crow says.

A chest falls through the same air as loose paper. The crew collect it with a tap in range, like any pickup, and its cards go to the inventory.

### Drops by bird tier

| Tier | Birds | Plane by then | New types that can drop | Best grade in a chest |
| --- | --- | --- | --- | --- |
| 1 | Merlin, raven | 1 to 2 props, seats and first windows | Paw guns, slingshot, blowgun, glue gun | Scrap |
| 2 | Falcon, starlings | 2 to 3 props | Thimble shot catapult, pen-spring mortar | Fine |
| 3 | Birds to come | 3 to 4 props, two-row crew box | Crossbow, magnifying glass | Prized |
| 4 | Birds to come | 4 to 5 props, three-row crew box | Ratchet-wheel gatling | Prized |
| 5 | Eagle | 5 props and more, the big box | Match rocket launcher | Heirloom |

The loot keeps pace with the birds by itself. The points pool grows with each encounter, so chests get better. The plane grows with distance, so mounts get stronger.

### Boss rush

After a landing, when you start a new bird battle run by flying high, you fight the bosses of all the previous waves at once. Each compressed wave gives a new chest, and a boss-rush chest has a rare chance to hold a legendary.

## How weapons tie into the game

- **Weight and lost lift.** A gun is weight on its slot, and a wing gun also takes the lift of the paper it covers. The trims carry both like any other load.
- **Structure breaks.** A broken part drops the guns on it, and the card rules decide whether the cards come back. A gun on a cut half goes with that half, and comes back if the half is winched in.
- **Feathers as loot.** A cut feather falls through the same air as loose paper. The crew tap it in, and it goes to the stock as building material (three to a paper panel). Feathers are never gun parts.
- **Late guns and feathers.** Early shots that cut are best aimed at flight feathers. Heavy late shots, the crossbow at the top grades, the match rocket launcher and the pipe cannon, hit the body.
- **Trees.** Shots use the same contact rules on tree segments as on birds. Mid grades cut limbs to open a way to a pickup. Rocket launchers, top crossbows and the pipe cannon can clear a tree from the path.
- **Slow motion.** Attacks already slow time. That slow window is when you have time to tap a portrait, focus a bird or aim power ammo by hand.
- **Fire.** The match rocket launcher, the spark effect, the cap gun, the lamp and the burn legendaries all bring fire onto a matchstick plane.

## Open calls for Tony

### Decided

| Call | Decision |
| --- | --- |
| What a loot roll picks | Real parts that set what the shots do. Guns are models, and to the physics only weight and, for some, lost lift |
| Where a gun’s power comes from | Its own bands, with the crossbow reloading from engine charge as its drawback |
| Ammo | Plain shots never run out, plus a small stock of power ammo per type, refilled by loot, a slow refill or the crow |
| Aiming | Nearest threat plus tap to focus, some power ammo by hand, and story perks that hold a target |
| Types | Nine types named for what they are, all human rubbish (names and classes are my draft) |
| How the deck plays | Draw and discard when you like, and play from your hand onto ten slots |
| Grades | Four grades under legendary, with trade steps of 4, 8, 16 and 32 |
| Legendaries and physics | Legendaries alone may bend physics for the joke |
| Where legendaries come from | Rank trades, merges, the story, and rarely a boss-rush chest |

### Still open

1. **Who writes the heirloom signature effects?**
   - A. You write each one, since they are the stars of the loot. (my pick)
   - B. I draft a set for you to cut and rename.
2. **Where on the plane does the grappling gun’s special slot sit?**
   - A. At the keel, near the center of gravity, so a dead bird’s weight pulls with the least roll. (my pick)
   - B. Wherever you put it.
   - C. At the tail.
3. **What can fire burn?**
   - A. Fire from a misfire, a spark, a burn card or the lamp can light your own frame, and the spider cuts the burning sticks out. (my pick)
   - B. Fire burns only birds and trees.
