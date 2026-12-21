# SKY RATS — Bird Enemies & Mobile Combat Design

**Status:** Working combat-design document.

> **Design principle: Every bird should make the player solve a different problem with their aircraft.**

This is a mobile tower-defense looter-shooter built around a moving aircraft. Birds should attack different components, interfere with movement, threaten crew, disrupt weapons, or create competing priorities. They should not simply be different health bars.

## 1. Core combat principles

A strong enemy has four ingredients:

1. **Recognizable silhouette and personality.** Players should recognize the threat.
2. **Readable tell.** Animation, sound, shadow, flight path, or HUD marker communicates the attack.
3. **Distinct problem.** The player makes a particular decision or uses a weapon, movement, or defense.
4. **Satisfying counter.** Dodging, shooting, blocking, or surviving feels earned.

Mobile readability:
- Use distinct silhouettes and clear attack indicators.
- Telegraph attacks near the threatened aircraft part.
- Avoid tiny precision taps and long input sequences.
- Make dodge windows forgiving enough for touch controls.
- Never rely on sound alone.
- Avoid unavoidable off-screen damage.
- Limit simultaneous threats so difficulty comes from decisions, not visual clutter.

## 2. Core bird archetypes

### 1. The Tail Nipper
**Role:** Pursuit and tail harassment  
**Target:** Tail and rudder  
**Personality:** Petty, persistent, vindictive.

A small, fast bird gets behind the aircraft and repeatedly pecks at the tail.

**Attack:** Enters from behind, locks onto the tail, makes a quick pecking pass, breaks away, and loops around.

**Counter:** Maneuver to disrupt its approach, use rear-facing weapons, escorts, or defensive systems.

**Damage:** Sluggish steering or reduced rudder response.

**Why it's fun:** Makes rear coverage and aircraft orientation matter.

Possible taunts:
- “Still here!”
- “You missed a spot!”
- “Nice tail. Shame if something happened to it.”

### 2. The Wingtip Harrier
**Role:** Flanker and component harassment  
**Target:** Left or right wingtip  
**Personality:** Smug aerial bully.

Flies alongside the aircraft, just outside comfortable firing range, then darts in to strike a wingtip.

**Attack:** Appears on one side, shadows the wing, gives a recognizable feint, attacks, and repositions — possibly switching sides.

**Counter:** Shift position, prioritize it, use side-facing weapons or escorts, or upgrade wing armor.

**Damage:** Roll bias, reduced maneuverability, or weakened wing-mounted weapons.

**Why it's fun:** Side threats make positioning meaningful.

### 3. The Stone Dropper
**Role:** Area denial and movement test  
**Target:** Aircraft position  
**Personality:** A smug little bomber who thinks gravity is a personality.

Carries stones, nuts, or human debris and drops them from above.

**Attack:** Climbs, visibly lines up a drop, displays a shadow or impact marker, then releases one heavy object or a short sequence.

**Counter:** Move out of the marked area, time the dodge, shoot the bird before release, or mitigate with armor.

**Damage:** Hull damage and possible component damage.

**Why it's fun:** A clean, satisfying dodge test. The player sees the threat and feels clever for avoiding it.

**Mobile requirement:** The impact marker must be large and clear. Do not demand pixel-perfect trajectory estimation.

### 4. The Head-On Butcher
**Role:** Heavy frontal assault and component breaker  
**Target:** Wing, engine, or forward structure  
**Personality:** A zealot who believes subtlety is cowardice.

A larger armored bird commits to a straight-line charge, attempting to shear off a wing or smash a critical component.

**Attack:** Squares up at a distance, telegraphs a charge lane, accelerates, strikes, then overshoots or becomes briefly vulnerable.

**Counter:** Dodge the lane, break the charge with focused fire, use a decoy or defensive ability, or build a tougher aircraft.

**Damage:** Heavy component damage; a wing may be disabled or partially torn away.

**Why it's fun:** A high-stakes attack with a satisfying counter window.

**Fairness:** The charge must be telegraphed early enough for a phone player to react. No surprise wing deletion.

### 5. The Snatcher
**Role:** Crew threat and disruption  
**Target:** Individual crew member  
**Personality:** A vicious opportunist with a taste for kidnapping.

Dives toward the aircraft, grabs a crew member, and attempts to carry them away.

**Attack:** Circles the cockpit or exposed section, marks a target, dives and grabs, then tries to escape.

**Counter:** Shoot or stun it during escape, intercept before it leaves the screen, or use protective crew abilities.

**Damage:** Temporarily removes a crew member's benefit. If the bird escapes, the crew member may be lost for the rest of the run or until recovered.

**Why it's fun:** The threat is personal: the bird is taking someone from the crew, not merely damaging a machine.

**Design caution:** Crew loss should be dramatic, rare enough to matter, and clearly preventable. Consider a rescue window or recovery opportunity.

### 6. The Swarm
**Role:** Mass pressure and component saturation  
**Target:** Vertical stabilizer and exposed surfaces  
**Personality:** A screaming mob with the confidence of a thousand idiots.

A huge formation of small birds dive-bombs in numbers. Individually weak, collectively dangerous.

**Attack:** Appears as a distant mass, gathers into formation, telegraphs a threatened section, dives across the aircraft, then regroups.

**Counter:** Area-of-effect weapons, flak, decoys, escorts, or moving through a safe gap.

**Damage:** Many small hits; repeated attacks can damage or remove the vertical stabilizer, reducing directional stability.

**Why it's fun:** Makes crowd-control builds valuable and creates a dramatic spectacle.

**Mobile readability:** Show a coherent flock and clear attack lanes, not hundreds of individually simulated birds and projectiles.

## 3. Two additional archetypes

### 7. The Screecher
**Role:** Support and disruption  
**Target:** Crew coordination and weapon systems  
**Personality:** A self-appointed air-raid siren with an enormous ego.

Circles at a distance and emits a piercing call. It deals little direct damage but makes other birds more dangerous.

**Attack:** Finds a position, visibly winds up, calls, disrupts a system, and repositions.

Possible effects:
- Temporarily slows weapon reload.
- Interrupts a crew ability.
- Marks the aircraft for other birds.
- Helps nearby birds coordinate a stronger attack.

**Counter:** Prioritize it, interrupt the call, use crew-focus upgrades, or break line of sight if supported.

**Why it's fun:** A low-damage support enemy changes target priority.

### 8. The Pickpocket Magpie
**Role:** Loot denial and greed check  
**Target:** Cargo and collected resources  
**Personality:** A kleptomaniac with no respect for personal property.

Targets loose salvage, cargo, or valuable pickups instead of the aircraft itself.

**Attack:** Spots loot, swoops in, grabs it, and tries to escape. If hit or intercepted, it drops the stolen item.

**Counter:** Shoot it before it escapes, protect cargo, use a decoy stash, or decide whether chasing the loot is worth diverting attention.

**Damage:** Steals loose loot or a specific pickup.

**Why it's fun:** Creates a choice between protecting the aircraft and protecting the reward. It also connects naturally to the Crow merchant's black-market world.

## 4. Enemy combinations

Archetypes become more interesting when they create competing priorities.

| Combination | Player's problem |
|---|---|
| Tail Nipper + Stone Dropper | Dodge falling objects while something attacks from behind |
| Wingtip Harrier + Head-On Butcher | Side pressure while a heavy bird lines up a charge |
| Snatcher + Swarm | Crowd pressure while a bird tries to grab a crew member |
| Screecher + heavy attacker | Support bird makes a dangerous attack harder to interrupt |
| Pickpocket + Stone Dropper | Choose between preserving loot and avoiding damage |
| Two Tail Nippers + Wingtip Harrier | Rear and side defenses become valuable |

Do not throw every threat at the player at once. Start with one primary threat and one secondary complication. Difficulty should come from readable choices, not chaos.

## 5. Aircraft component damage

Component damage is a strong differentiator, but it must be meaningful without turning every run into a repair chore.

| Component | Enemy pressure | Possible consequence |
|---|---|---|
| Tail / rudder | Tail Nipper | Sluggish steering |
| Left or right wingtip | Wingtip Harrier | Roll bias or reduced maneuverability |
| Wing structure | Head-On Butcher | Reduced lift or disabled wing weapon |
| Hull | Stone Dropper and general attacks | Direct health loss |
| Crew stations | Snatcher | Temporary or run-long loss of crew benefit |
| Vertical stabilizer | Swarm | Reduced directional stability |
| Engine | Future specialist enemies | Reduced speed or propulsion |
| Weapon mounts | Future specialist enemies | Disabled or weakened weapon slot |

Possible damage states:
- **Scuffed:** Cosmetic warning, no mechanical penalty.
- **Damaged:** Small penalty, repairable during the run.
- **Critical:** Strong penalty or disabled function.
- **Destroyed:** Component unavailable until repaired or replaced.

Limit the number of simultaneously critical components. A damaged part should change how the player plays, not make the run feel doomed.

Repair sources:
- Spider repairs with webbing.
- Repair pickups during a run.
- Consumable repair kits.
- Emergency crew abilities.
- Between-run repairs and upgrades through Auntie Scraps.

A meaningful choice: repair a damaged wing now, or save resources for a weapon upgrade?

## 6. Mobile combat: what makes it fun?

### Clear warnings
- Tail Nipper: lock-on cue behind the plane.
- Wingtip Harrier: marker on the threatened side.
- Stone Dropper: shadow or impact zone.
- Head-On Butcher: visible charge lane.
- Snatcher: target marker on the crew member.
- Swarm: broad warning shape and dive lane.
- Screecher: visible wind-up and pulse.
- Pickpocket: stolen-item indicator.

The player should think, “I know what that bird is about to do,” not “What the hell just happened?”

### Keep decisions simple
At a given moment, the player may need to aim, move, activate a defense, choose a card, or protect a component or crew member. Avoid requiring all these actions simultaneously.

### Let builds solve problems differently
- Rear turret handles Tail Nippers.
- Side guns punish Wingtip Harriers.
- Flak and explosive weapons break up Swarms.
- Heavy single-target weapons interrupt Head-On Butchers.
- Shields protect against Stone Droppers.
- Decoys distract Snatchers.
- Crew bonuses improve repairs or rescue.
- Area weapons clear formations but may be inefficient against armored elites.

No single build should be best at everything. Builds should have strengths, weaknesses, and interesting trade-offs.

### Reward successful counters
When an attack is countered, show it clearly:
- The attack visibly fails.
- The bird reacts with a distinct animation.
- The aircraft or crew responds.
- The player gets clear damage, loot, or combo feedback.

A bird that misses a dive and flies into a spinning propeller is more satisfying than a generic damage number.

## 7. Wave and encounter rhythm

A possible encounter rhythm:

1. **Opening pressure:** A few simple attackers introduce the wave.
2. **Specialist threat:** A bird targets a particular component or crew member.
3. **Complication:** A second archetype forces a competing decision.
4. **Escalation:** More enemies or a support bird increases pressure.
5. **Payoff:** A heavy attacker, elite formation, or mini-boss arrives.
6. **Breathing room:** Loot, repair, card choice, or merchant opportunity.

Not every wave needs all six beats. Vary the pacing. Alternate hectic defense with moments where players can enjoy their build and collect rewards.

## 8. Bird personalities and faction flavor

Birds should have personalities, not just attack labels.

- **Tail Nipper:** Petty, taunting, persistent.
- **Wingtip Harrier:** Smug bully; likes humiliating prey.
- **Stone Dropper:** Lazy and smug; thinks dropping things is sophisticated military strategy.
- **Head-On Butcher:** Zealous and theatrical; proud of brute force.
- **Snatcher:** Opportunistic predator; treats crew members as trophies.
- **Swarm:** A mob that thinks numbers are the same thing as courage.
- **Screecher:** Loud and self-important; convinced it is the brains of the operation.
- **Pickpocket Magpie:** Greedy thief, interested in shiny things more than the war.

Birds can have ranks, rivalries, regional styles, and competing political interests. Not every bird needs to hate rodents for the same reason.

## 9. Boss and elite possibilities

Bosses should combine familiar mechanics in new ways rather than introduce unreadable attacks.

- **The Hawk Marshal:** Coordinates other birds and makes the battlefield feel organized.
- **The Old Crow Baron:** Wealthy bird arms dealer who may have business dealings with Mr. Blackfeather.
- **The Nest Queen:** Territorial leader who sends waves of defenders and protects a massive nesting structure.
- **The Kite Ace:** Highly maneuverable duelist who attacks from changing angles.
- **The Owl:** Night hunter using darkness, silence, and surprise — while still telegraphing attacks fairly.

These are placeholders, not established canon.

## 10. Prototype priorities

Do not build eight enemies at once. Prototype the smallest set that proves combat is fun.

Recommended first six:
1. Tail Nipper — tests rear threats and component damage.
2. Stone Dropper — tests movement and readable dodge telegraphs.
3. Wingtip Harrier — tests side threats and aircraft positioning.
4. Head-On Butcher — tests high-stakes charge avoidance.
5. Swarm — tests area weapons and crowd control.
6. Snatcher — tests crew protection and emotional stakes.

Add the Screecher and Pickpocket Magpie after the core loop works.

Prototype questions:
- Can a player understand an attack without reading a tutorial?
- Is the dodge window generous enough on a phone?
- Does component damage change play in an interesting way?
- Can players recover from a bad hit?
- Are different weapon builds useful against different enemy types?
- Can the player identify the most urgent threat in a crowded wave?
- Is it satisfying to shoot down a bird just before it completes its attack?
- Does the game remain fun when the screen gets busy?

## 11. Design rules to preserve

1. Every enemy has a distinct tactical purpose.
2. Every dangerous attack is telegraphed.
3. The player has a meaningful response.
4. Component damage changes play; it does not simply subtract health.
5. Enemy combinations create choices, not visual chaos.
6. Mobile controls favor clear, forgiving actions.
7. Different builds answer different threats.
8. Crew loss is dramatic and understandable, not arbitrary.
9. Enemy personality is visible in behavior and animation.
10. Birds feel like a society with a military, not interchangeable targets.

**The combat fantasy:** The player starts with a fragile paper plane and a handful of frightened, furious woodland creatures. Through clever building, scavenging, and increasingly absurd firepower, they turn a ridiculous little aircraft into a genuine threat to the birds who own the sky.
