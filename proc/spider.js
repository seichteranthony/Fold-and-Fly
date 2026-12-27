// The spider (build 156; spec 5.4 and 9.1). She builds the plane and mends it in flight, one part at a time: a stick, or a paper square.
// Tony, 2026-12-11: "Fast as the spider can build." and "Spider goes to nearest engine to resupply then continues building." 2026-12-13: "The spider heals paper as she gets there", and
// "The spider can carry 20 sticks and 20 paper and prioritizes patching small holes as she passes them so the extra paper keeps useful building happening before the spider needs to get
// more sticks." 2026-12-14: "a slow charging super heal power that cuts the fix times to 0.01s and gives the spider infinite parts for a bit."
// 2026-12-15, of build 156: "Super heal should be super build. And as it is, it doesn't add much build speed as the largest wait is spider travel. For super build the spider
// "teleports" with an extreme travel speed." And of her order: "Papering damaged spars before straightening them is good gameplay. Building crooked is not."
// She is page logic, as the leave off the screen is (proc/leave.js): the step knows no spider. She has a place on the frame (a rest place), a load, and the step at which her last part
// was done. For each part she walks from her place to the part's middle at her speed and works its fix time (PHYS.spider: build 94's numbers), and at the step where that ends the part
// joins the input log (kind 7; particle/frame.wgsl's grwA, grwS, grwB build it). So her pace is game time, the log holds every part, and a replay builds the same parts at the same steps.
// She plans from her own copy of the plane as it stands: the newest read (proc/stands.js), with the parts that she sent since that read's step built in (apply), so she does not wait for a
// read between two parts. A read that shows something else (a part that broke, a join that did nothing) corrects the copy.
// The order (pick): the lowest ring of the growth that has a part she can build (proc/grown.js's ranks: the start plane's own parts first, then ring by ring outward); in a ring, paper
// first (Tony, 2026-12-14, of build 155's order: "the structure gets covered over emergency like then tweaked and fixed later on the damaged but holding spars"), then the damaged
// sticks, then the sticks that are not built (build 157: a new stick comes after the mends, so no new part stands on a crooked one, where build 156 built the new sticks first),
// and then the part nearest to her place. Of the new sticks (build 168): first a stick between two joints that stand on the plane, then a stick that brings a joint from a joint that
// two glued sticks hold or more, and last a stick that brings a joint from a joint that one stick holds. Build 167's growth flights showed why (tools/fly_trim.js): with the nearest
// first, she built the third hull's last tail row as a chain from one joint, four bays and a truss on one glued end. Its weight and its air turned that end 1.6 degrees, the chain's
// far end sagged 6 mm, and each stick that then joined the chain to the keel started with a bend of 7 to 9 degrees and cracked (a glued end cracks at 1.6). A joint that two sticks
// hold carries a new stick with little sag, so the next stick that closes a loop fits. A damaged stick that she mended before counts a ring later for each time, so a stick that cracks again under its load does not hold the work up.
// Beyond the start plane she keeps the two sides even: after a part she builds its twin on the other side (proc/grown.js's mirror), so she works left, right, right, left, and crosses
// the plane once for two parts. The start plane's wing is short, so it has little damping in roll: one ring's sticks on one side alone (3 g) roll it at 15 degrees a second, one
// square's lift at 5, and an engine's prop on one side alone turns it with 46 mN m (build 156's studies: tools/asym_study.js, tools/fly_spider.js).
// The forms (build 205; Tony, 2026-12-22, 11:40: "split half the crew cab, so two props is an equal balanced plane, which is then modified back down when more engines are added ... The cabin is meant to go on
// and off between each engine upgrade. Generally the cab is on, except when it's been taken down to build a new engine."). The plane goes from form to form (proc/grow.js): S.form is the form that she works
// toward. She takes off the parts that stand and that this form does not have (toTake), and builds the parts that it has and that do not stand (pick). The forms go in pairs: an engine, and then its cabin.
// So for the next engine she takes the cabin down, puts the engine up, and puts the cabin up in its new form. Each change of S.form goes into the log (an input of kind 15), and a snapshot holds it (Wn.pk.form).
// A modification (proc/grown.js's alt: a half of the cabin, a tip, a long nose, a hub) comes and goes in pops (build 169; Tony, 2026-12-16, on how the spider moves a wall: "A. You've got it, but while
// building the outer part, credit the sticks and paper, so that the spider doesn't have to run for parts while shifting out walls. I had figured to add a one step pop to speed modification over repairs. It
// doesn't need a motion, it's more like 5 repairs really fast."): POP parts each, the first at the end of her walk and the rest at the super build's pace (a part a step), with no walk for a load. What she
// takes off whole goes back into the inventory. A part of a modification that she mends later is a repair, from her load.
// The super build (build 157; build 156's super heal): in its run a part takes its fix time alone (0.01 s), her load has no end, and she goes from part to part at an extreme speed, so
// she builds a part a step. Each part's twin still follows it at once: with no walk to save, build 156's handful of parts before their twins (KH) is gone.
// Home and the last size (build 158; Tony, 2026-12-15, asked which plane starts the cruise after Home: "oh, so like quit to menu and restart? A but fast build speed back to last
// size."). Home makes the start plane again. She keeps each part that was whole on the plane at some time (reach: the plane's last size). After Home she builds those parts back at the
// super build's pace, a part a step, with no end of parts. The first part beyond them comes at her own pace again, from a full load.
// Of the parts that she has no stick or no paper for she takes none: she builds what her load allows, and with nothing left to do she walks to the nearest engine for a new load.
// A part that she can build: a paper square that is not whole, with its four corners on the plane and each of its edges on a stick that holds; a stick that is not built, with both ends on
// the plane or with one end there (it brings its other joint); a stick of the plane with a cracked end, a snap or a severed tack (build 156: mended where its ends stand).
// The inventory and the gates (build 204; Tony, 2026-12-22, 08:22: "She builds beyond 2 engines when there is enough capacity for continuous flight with the hamster charging one. She builds the
// second engine right away, but never leaves it half finished, she waits till the parts are in inventory to put it up smoothly."). In the game the parts are the player's: her load comes out of the
// inventory (S.pk: the flight's pickups, proc/pickups.js), and each part that she builds takes a stick or a square out of it, at the part's step (the input's y). A cracked end takes her glue alone.
// She builds the start plane with the first hull's own wing as the parts come. The next engine waits until the inventory, with what she gets back from the plane, holds every part of it and of its cabin (the
// second engine's parts alone: its cabin comes next, once its own parts are there), and from the third engine on until the bands carry the plane with that engine (S.carry: proc/motor.js's carry). Then she
// puts it up in one go. So the cabin comes down only when it can go up again.
// Damage (build 207; Tony, 2026-12-22, 16:07: "I've just got damaged under the 2 engine threshold.  There is nothing to repair the tail with. Take the engine down when it can't be repaired fully with what's on
// board."). One rule for the whole plane (gates): on board are the inventory and the parts that stand on the plane. The core (proc/grown.js's outer: all but the cabin and the wing's two ends) is repaired first. When the
// inventory has no stick or no square for it, she takes them off the cabin, its paper first (Tony, 2026-12-16), then off the wing's two ends, evenly, and carries them to the repair (gather, nextOff). When
// all of that is not enough, an engine comes down: she works toward the largest form that the parts on board make whole (lower), and takes the engine off as it grew, from the outside in. Builds 204 to 206
// looked at each engine alone: one that stood by half was mended as the parts came.
// The repair in place (build 218; Tony, 2026-12-23, 19:54: "It should have put some webs on and pulled the nearby hull back to its spot with constrictor thread stuff.", 21:30: "It's meant to smooth the red sticks into shape repairing broken sticks in place ... I think the first fix breaks the further parts off.",
// and 21:37: "Stuff inside the camera view isn't meant to vanish."). While the float carries the plane (S.reel; proc/float.js's reels) her webs lie on every damaged stick (proc/webs.js) and haul what broke off back to its place (PHYS.reel; particle/frame.wgsl's airL), and every joint in the step counts as the plane's (sync). A damaged stick that
// stands too far off its design waits, and she glues it once it fits. Nothing comes off first, and no lost part leaves in view. In the air a bent part that hangs on such sticks alone stays on too (stays).
// The ranks (build 219; Tony, 2026-12-23, 21:30: "The plane should pause building, fully built, cab on, with with each stage,  The player chooses to promote the plane or demote the plane. The cabin is only built at the selected rank. So a player can go straight for 3 or 5 engines at start, and not build/remove
// intermediate cabins on the way."): the rank is the count of engines that the player wants (Wn.pk.rank, an input of kind 18). She works toward the rank's own form, with its cabin, and stops there. The bands hold no engine up any more, since the player decides (up to build 218 each further engine waited for the bands of continuous
// flight). What the next rank takes shows while the plane stands whole at its own (S.offer). After a loss the rank stays (Tony, 2026-12-24, 09:57: "The target plane build stays."): she goes back up to it by herself, once the parts are there.
// The limits of the rank (build 224; Tony, 2026-12-24, 17:12: "You can't set engines higher than the stable band requirement -25%,  similarly the lean and weak thresholds prevent higher settings and reduce the setting."): the player can ask for one more engine only while the pool holds three quarters of the bands with
// which a plane of so many engines flies on without end (S.carry), and while the parts on board make that plane, lean as she builds it (may). When the plane of the player's count cannot be built any more, because an engine was lost and its parts too, the count goes down to the engines that stand, after WAIT (promote).
// With the part limits off nothing holds it.
// The straight way (build 220; Tony, the same message: "It's still building the intermediate stages. Like long 4 props when going to 3 from 5.  Mark the correct bits and let the spider bring it down equally."). Build 219 went over the forms between two ranks. Now S.form is the rank's own form at once, when the parts for all of
// it are on board, and else the largest one that they make, with no cabin on the way. What both planes have stays. Of the rest, the engines that the plane shall not have come off from the outside in, on both sides at once (nextOff), and a modification comes off once what takes its place stands (toTake).
// The super build (build 223; Tony, 2026-12-22, 21:04: "it should be a player decision to build it unless super build is activated, then it builds to extents it activates till lost. That makes the repair a super heal that grows us larger and forces the spider to work the plane back smoothly because the spider
// doesn't get new parts from inventory when oversize. It must scavenge the plane down as bits go, and stow sticks that can't be papered.", and 2026-12-24, 15:03: "We should actually just grow more wing  on the super build overage. Rather than dropping engines in that aren't scheduled.", "And tail duh."): in its run
// parts are free again (2026-12-14: "gives the spider infinite parts for a bit"). She mends the plane and builds the player's rank whole. Then she goes on to the longer planes of that rank (proc/grow.js's isLong), a bay of wing and a bay of tail at each end with each step, as far as the frame has them. After the run the
// long wing stays until it is lost. While it stands she gets nothing out of the inventory: a repair takes what she took off the plane before (S.scrap). When that does not make the plane whole, she works toward the longest wing that the parts on board make whole (shorter), and the bays past it come off at both ends, into the
// inventory. Once the plane has its rank's own size again, the inventory is open again.
// The way back to the last size after Home stays free (Tony, 2026-12-15). With no inventory (S.pk null: the lab, the tests) parts are free, every set is open, and the forms go on to the last.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.spider = (function () {
  'use strict';
  const T = FBF.TIME, SP = FBF.PHYS.spider, NONE = 0xFFFFFFFF, OFF = 128; // OFF (build 189): test/cpu_step.js's offs, particle/frame.wgsl's B_OFF
  const AHEAD = 16; // steps past the newest recorded step up to which she sends her parts. Claude's number: the steps of the frames whose answers are still out (kmax a frame, a few frames), so no part waits for a frame
  const LOOK = 40; // build 240: steps past the newest recorded step up to which the auto trim's solve looks at the part that she works on now (ahead, below). A solve takes about 25 steps on Tony's phone and the strips some 20 more to their new place, so the trim comes about when that part does. Claude's number
  const OW = 16; // the twins that she can owe
  const QN = 256; // the parts that she sent and no read shows yet, at the most: in a super build a part a step, over the steps between two reads
  const STRANDS = 120, STRAND = 0.12; // build 218: the strands of her webs that the picture shows at the most (build 235: 48 before, as they were for one chunk), and how long one that hauls is in the design (m). Claude's numbers
  const SMALL = 4; // build 218: joints: in the air she may replace a bent stick when no more than this many hang on it. Claude's number: about a bay
  const SWAP = 120; // build 207: steps after a bent stick came off in which its read must show whether the new stick fits. Claude's number
  const GAP = 8; // build 205: the steps with no part of hers after a stick snaps or severs: the pieces' search ends within them (test/cpu_step.js's searchStep: four rounds a step, and each part starts it again). In a speed build, with a part in every step, a part that broke off would keep the plane's label until the run ends. Claude's number
  const REST = 30, PULLS = 12; // steps between two looks at the marks (looks): while she rests (build 212: a quarter of a second), and while her webs pull (build 231). Claude's numbers
  const POP = 5; // build 169: the parts of a pop (Tony: "it's more like 5 repairs really fast")
  const isLong = FBF.grow.isLong, ownForm = FBF.grow.ownForm; // build 223: is form f one of the longer planes, and the form of its rank
  const inv = (S) => (S.k < S.until || (S.all && !isLong(S.form)) ? null : S.pk); // (build 223: in a super build's run parts are free. With a long wing the limits hold with S.all too) the inventory that her parts come from, or null for free parts: with none (the lab, the tests), or (build 206, Tony, 2026-12-22, 16:10: "Put a setting in to toggle part count limits") with the part limits off (S.all)
  const engines = FBF.grow.engines; // build 205: the engines of form f
  function make(St, rk, built) { // rk: the growth's ranks (proc/grown.js); built: the joints of home's image (or none for the whole plane), for her seat
    const n = St.n, m = St.nS + St.nQ, P = St.pos, eng = []; for (const fr of St.props || []) for (const j of fr) eng.push(j);
    let seat = -1; for (let i = 0; i < n; i++) if ((!built || built[i]) && Math.abs(P[i * 4]) < 0.03 && (seat < 0 || P[i * 4 + 1] < P[seat * 4 + 1])) seat = i; // her seat: the rearmost joint on the plane's middle line (build 94's tailSpot)
    const alts = []; for (let p = 0; p < m; p++) if (rk.alt && rk.alt[p]) alts.push(p); alts.sort((a, b) => rk.away[b] - rk.away[a] || a - b);
    return { slide: null /* build 292: proc/slide.js, in the game's own flight */, held: -1 /* build 237: the part in a bird's beak (proc/birds.js's grip), which she leaves alone, or -1 */, St: St, rk: rk, eng: eng, seat: Math.max(0, seat), fe: new Int32Array(FBF.loot.KINDS.length), vane: new Uint8Array(St.nQ), qv: new Uint8Array(QN), tips: null, tipsForm: -1, gild: false, lastV: 0, at: new Float64Array(3), mid: new Float64Array(3), free: 0, sticks: 0, paper: 0, mrk: new Uint32Array(m), poff: new Uint8Array(St.nQ), gone: new Uint8Array(n), on: new Uint8Array(n), own: new Uint8Array(n), ver: -1,
      qs: new Int32Array(QN), qp: new Int32Array(QN), qn: 0, tries: new Uint8Array(m), cc: new Uint8Array(m), hold: 0, charge: 1, until: -1, built: 0, loads: 0, lack: false, left: 0, owed: new Int32Array(OW), ow: 0, pay: false, now: 0, reach: new Uint8Array(m), back: false, pop: 0, took: 0, nx: 0, pk: null, carry: null, av: [0, 0], open: new Uint8Array(rk.sets || 1), set: 0, up: 0, need: [0, 0, 0], lackS: false, lackP: false,
      form: built ? 0 : St.forms - 1, form0: built ? 0 : St.forms - 1, ask: new Int32Array(3), cost: new Int32Array(3), slack: -1, drop: 0, next: -1, alts: alts, off: false, gap: false, all: false, k: 0, cls: new Uint8Array(m), clsForm: -1, old: new Uint32Array(m), had: 0, wait: new Uint8Array(2), core: new Int32Array(2), short: 0, ends: false, since: -1, down: false, ground: false, haul: false, swap: -1, swapAt: 0, unfit: 0, bent: 0, bad: 0, lies: false, stand: false, swift: 1, reel: false, hung: false, hang: 0, goes: 0, rise: 0, riseForm: -1, lean: 0, tip: 0, unit: 0, still: 0, rush: false, roll: 0, jm: new Float64Array(n), bal: new Float64Array(5), acr: false, ned: FBF.grown.needs(St, built ? 0 : St.forms - 1), top: new Int32Array(2), mv: new Int32Array(2), swaps: 0, ah: new Int32Array(128), spine: Uint8Array.from({ length: St.nS }, (_, k) => ((St.keels || []).some((l) => l.includes(k)) ? 1 : 0)), thin: 0, weak: false, mc: 0, scrap: [0, 0], full: [0, 0], reef: 0, wb: FBF.webs.make(St), twin: -1, leanAt: -1, idle: 0, sized: 0, cause: 0, cap: 0, capAt: 0, heavy: false, tend: false, offer: 0, ready: false, grp: new Int32Array(n), size: new Int32Array(n), grpVer: -1,
      far: new Float32Array(m), farVer: -1, farForm: -1, dR: new Int16Array(n), dD: new Int16Array(n), dU: new Int16Array(n), dB: Array.from({ length: (rk.last || 0) + 3 }, () => []), lastL: false, lastB: false, src: 0, miss: new Int32Array(258) };
  } // free: the step at which her last part was done. qs, qp: the parts that she sent (step, part; build 169: a take as -1 - part), until a read shows them. pop: the parts left in her pop (build 169), and off (build 205) true while that pop takes parts off. took: her takes. hold: no part of hers joins the log before this step (a test's).
  // charge, until: the super build's charge (0 to 1; build 163, Tony: "start it full", so a new spider has 1) and the step at which its run ends. left: the parts that she could build at her newest look. now: 1 a walk for a load, 2 at work, 0 at rest.
  // Build 262: fe: the feathers of each kind on board that no sent part takes. vane: what each square is made of (proc/loot.js's KINDS; 0: paper), in her copy of the plane, and qv the same for the parts that she sent. tips, tipsForm: the squares that she dresses in feathers in her form, in turn (dress), and gild: she does so now. It counts as rest (now 0), so no bird, float or crane waits for it
  // Build 204: pk: the player's inventory (null: free parts). carry: the bands that each set needs (0: none). av: the sticks and the squares in the inventory that no sent part takes, her load among them. open: 1 for each
  // set that she may add joints to now. set: the first set that waits, or 0; need: the sticks, the squares and the bands that open it. up: the set that she puts up, or 0. lackS, lackP: a part waits that her load has no stick, or no square, for
  // reach: 1 for each part that was whole on the plane at some time (build 158: the plane's last size). back: she builds back to that size after Home
  // Build 207: cls: what each part is to the plane in her form (proc/grown.js's outer), for clsForm. core: the sticks and the squares that the core lacks. short, since: how many more than the parts on board can give, and from which step on.
  // wait: 1 for each kind that the repair waits for and the inventory does not have. down: engines come down, goes: a bit for each of their hulls; ground: the plane is near the ground. haul: she gathers parts from the plane. Build 218: reel: her webs
  // pull (proc/float.js's reels), hung: they did when she made her copy, hang: the joints on lost parts in the step, own: 1 for each joint of the plane itself, bent: the damaged sticks that wait for the webs. grp, size: the groups of joints that sound sticks hold together, and their joints, for the read grpVer. swap, swapAt: the bent stick that she took off last and builds again next, and the step of that take. far: how far out each part stands (outward), for the read farVer and the form farForm
  // stand (build 214): on the ground she waits until the float holds the plane (proc/float.js's waits): what she would do counts as work, and no part joins the log. swift (build 214): how many times as fast as in the air she works and walks now (proc/float.js's pace)
  // Build 220: rise: a bit for each hull that she puts up on the way to her form riseForm (its engine), until it stands whole. lean: which end of the hulls that go up or come down is too heavy (lean), tip: the same with the way back to the center, roll: along the span, unit, still, rush: lean's own; jm, bal: tilt's own
  // Build 219: tend: the cabin on the plane is not the rank's own, so she mends it and builds none of it. offer: the set that a promotion would bring (0: none), with its cost in need, and ready: the parts for it are on board
  // Build 223: scrap: the sticks and the squares that she took off the plane since its wing is long, and did not use yet. full: the sticks and the squares in the whole inventory that no sent part takes (av has the scrap alone while the wing is long). reef: 1 while the wing and the tail grow past the rank's own, -1 while they come down again
  // Build 205: form: the form that she works toward, form0 the one that a flight with no inventory starts from, next the form that gates finds she should work toward (-1: this one). alts: the modifications' parts, in the order in which they come off. miss: for each ring, the parts of her form that do not stand (from ring 2 on at ring + 2)
  function reset(S, k, mode) { FBF.webs.reset(S.wb); if (mode === 3) S.back = true; else if (!mode) S.back = false; const P = S.St.pos, j = S.seat, F0 = S.St.forms + S.St.longs; S.until = -1; S.k = k; S.scrap[0] = 0; S.scrap[1] = 0; S.reef = 0; S.twin = -1; if (mode === 3 && isLong(S.form)) for (let p = 0; p < S.reach.length; p++) if ((S.St.fmP[p] >> ownForm(S.form)) & 1 && !fits(S, p)) S.reach[p] = 1; // (build 223: Home ends the long wing, and the rank's own tips are of the last size again) mode (build 158): the step's own (3 home: she builds back to the last size from here; 2 a throw and 4 a set leave that as it is), or none for a new flight and for a flight that went back to a snapshot
    S.form = S.form0 > 0 ? S.form0 : S.pk ? (S.pk.form < F0 ? (mode ? ownForm(S.pk.form) : S.pk.form) : S.St.forms - 1) : mode ? ownForm(S.form) : 0; S.next = -1; S.off = false; S.since = -1; S.down = false; S.goes = 0; S.rise = 0; S.riseForm = -1; S.lean = 0; S.tip = 0; S.unit = 0; S.still = 0; S.rush = false; S.roll = 0; S.haul = false; S.swap = -1; S.farVer = -1; S.tend = false; S.offer = 0; S.ready = false; S.cap = 0; S.slack = -1; S.drop = 0; S.weak = false; S.thin = 0; S.cause = 0; S.leanAt = -1; S.idle = k; // build 205: the form that she worked toward stays through Home
    S.at[0] = P[j * 4]; S.at[1] = P[j * 4 + 1]; S.at[2] = P[j * 4 + 2]; S.free = k; S.open.fill(0); S.set = 0; S.up = 0; S.av[0] = S.pk ? S.pk.sticks : 0; S.av[1] = S.pk ? S.pk.paper : 0; S.full[0] = S.av[0]; S.full[1] = S.av[1]; load(S); S.ver = -1; S.qn = 0; S.tries.fill(0); S.ow = 0; S.pay = false; S.built = 0; S.loads = 0; S.left = 0; S.now = 0; S.pop = 0; S.took = 0; S.nx = 0; S.gild = false; } // a new flight, or a flight that went back to a snapshot: at her seat, with a full load. The charge stays
  function load(S) { S.sticks = inv(S) ? Math.max(0, Math.min(SP.load.sticks, S.av[0])) : SP.load.sticks; S.paper = inv(S) ? Math.max(0, Math.min(SP.load.paper, S.av[1])) : SP.load.paper; } // a full load; build 204: as the inventory allows
  function avail(S, I) { // build 204: what the inventory holds past the parts that she sent and no step has taken yet (the log's entries that the steps have not read; build 205: with the parts that come back to it), and her load within it
    const P = S.pk; let a = P.sticks, b = P.paper; S.fe.set(P.fe); for (let i = I.read; i < I.n; i++) { const kd = I.v[i * 4], y = I.v[i * 4 + 2], d = kd === 7 ? -1 : kd === 8 ? 1 : 0, v = d ? I.v[i * 4 + 3] : 0; if (v > 0) { S.fe[v] += (y === 4 ? 1 : d) * FBF.loot.SQUARE; if (y === 5) b++; else if (y === 3) a++; else if (y === 4) a--; } else if (y === 1) a += d; else if (y === 2) b += d; else if (y === 3) { a -= d; b += d; } else if (y === 4) { a += d; b -= d; } }
    b += FBF.loot.squares(S.fe); // build 262: feathers make squares too, three each
    S.full[0] = a; S.full[1] = b; if (isLong(S.form)) { a = Math.min(a, S.scrap[0]); b = Math.min(b, S.scrap[1]); } S.av[0] = a; S.av[1] = b; if (S.sticks > a) S.sticks = Math.max(0, a); if (S.paper > b) S.paper = Math.max(0, b);
  }
  function put(S, k, d) { S.av[k] += d; S.full[k] += d; if (isLong(S.form)) S.scrap[k] = Math.max(0, S.scrap[k] + d); } // build 223: a part of kind k (0 a stick, 1 a square) that she puts into the inventory (d 1) or takes out of it (-1)
  const fits = (S, p) => ((S.St.fmP[p] >> S.form) & 1) !== 0; // build 205: is part p a part of the form that she works toward
  const offJ = (S, j) => S.on[j] !== 1 || S.gone[j] !== 0; // joint j is not on the plane
  function endJ(S, j) { const St = S.St; for (let e = St.inc[j]; e < St.inc[j + 1]; e++) { const k = St.inc[e] >> 1; if (k < St.nS && fits(S, k) && S.cls[k] === 0) return false; } return true; } // build 220: does no stick of the core hold joint j in her form (a joint of one of the wing's two ends)
  function there(S, p) { const St = S.St, nS = St.nS; if (p < nS) return (S.mrk[p] & 64) === 0 && !offJ(S, St.lnk[p * 4]) && !offJ(S, St.lnk[p * 4 + 1]); if (S.mrk[p] === 255) return false; for (let e = 0; e < 4; e++) if (offJ(S, St.sq[(p - nS) * 8 + e])) return false; return true; } // build 205: is part p on the plane, whole or damaged (build 221: a square with a stick across too)
  const stands = (S, p) => (p < S.St.nS ? (S.mrk[p] & 68) === 0 : S.mrk[p] === 0) && there(S, p); // part p needs no stick and no square (a cracked end takes her glue alone; a part of what broke off is lost, whole or not)
  const bare = (S, p) => (p < S.St.nS ? (S.mrk[p] & 64) !== 0 : S.mrk[p] >= 255); // build 219: part p is not built (build 221: nor is the paper of a square with a stick across)
  const ACROSS = FBF.energy.ACROSS, OTHER = FBF.energy.OTHER, SPLIT = FBF.energy.SPLIT; // build 221: a square's mark with a stick across its bare frame (proc/energy.js)
  const backs = (S, p) => (p < S.St.nS ? ((S.mrk[p] & 68) === 0 ? 1 : 0) : S.mrk[p] >= ACROSS ? (S.mrk[p] & SPLIT ? 0 : 1) : (S.mrk[p] & 15) !== 15 ? 2 : 0); // what goes back into the inventory when she takes part p off: 1 a stick, 2 a square, 0 nothing. Build 207: a stick that did not snap (its glue may be cracked), a square that still holds on. Build 221: the stick across a square
  function framed(S, p) { const St = S.St, s = p - St.nS; for (let e = 0; e < 4; e++) { const k = St.sq[s * 8 + 4 + e]; if (offJ(S, St.sq[s * 8 + e]) || (k !== NONE && (S.mrk[k] & 64) !== 0)) return false; } return true; } // build 222: do the sticks at the edges of the square p stand on the plane, whole or damaged
  const braced = (S, p) => p >= S.St.nS && S.mrk[p] >= ACROSS && (S.mrk[p] & SPLIT) === 0 && S.ned[p] === STIFF; // build 222: a face of a hull or a pylon that a stick across holds in place of its paper
  const need = (S, p) => (braced(S, p) ? HELD : S.ned[p]); // build 222: how much the plane needs part p as it stands (proc/grown.js's needs)
  const returns = (S, p) => backs(S, p) === (p < S.St.nS ? 1 : 2); // does part p itself go back
  const WAIT = 240; // build 207: steps (2 s of game time) that a lack lasts before an engine comes down, so a crash comes to its end first. Claude's number
  const MS = new Int32Array(16), HV = new Int32Array(16); // build 220, gates's own
  const LK = new Int32Array(8); // build 207: the sticks and the squares that her form lacks, for the core, the wing's ends and the cabin. Build 222: and for the spare parts: the coverings of the hulls and the pylons, and the tail's braces
  const LIFT = FBF.grown.LIFT, STIFF = FBF.grown.STIFF, HELD = FBF.grown.HELD, LV = 64, MH = new Int32Array(2 * LV), HH = new Int32Array(2 * LV), NF = new Int32Array(LV); // build 222, gates's own: of her form's sticks, and then of its squares, by their need (proc/grown.js's needs): those that are missing (MH), those that stand whole (HH), and the bare squares whose sticks do not stand (NF)
  const NOSEHEAVY = 0.05; // build 222: m: how far the balance point may lie ahead of the center of lift for one more of the tail's braces to come off. The elevator that a plane needs is 0.17 degrees for each mm of it (test/unit.js), so here it stands at 8.5 of its 10.5 degrees of free travel
  const NOW = FBF.grown.NOW, OWN = FBF.grown.OWN, orderOf = (S, f) => S.rk.even[engines(f) % 2 ? 0 : 1], ord = (S) => orderOf(S, S.form); // build 220: the growth's order about the middle of the plane in form f, or in the form that she works toward (proc/grown.js's even)
  const ranks = (St) => (St.forms + 1) >> 1; // build 219: the ranks: one engine up to all of them
  const rankOf = (S) => { const most = ranks(S.St); return S.pk && S.form0 === 0 ? Math.max(1, Math.min(most, S.pk.rank, S.cap || most)) : most; }; // the player's rank. With no player (the lab, the tests) the last one
  const RN = new Int32Array(512), RB = new Int32Array(512), PR = new Int32Array(4); // build 209, price's own: the sticks and the squares that each ring needs, what comes back once a ring stands, and its answer
  function price(S, f, from) { // build 209: what the change to form f takes out of the inventory, into PR: the most sticks and squares that are out at one time, and what is out at the end. From the plane as it stands (from -1), or
    // from the whole plane of a form. She builds ring by ring, and a part comes back once what takes its place stands (proc/grown.js's after). So on the way she needs more than the change costs in the end:
    // the whole cabin stands before the right hull's fuselage gives its parts back
    const St = S.St, rk = S.rk, nS = St.nS, ring = orderOf(S, f).ring, lv = rk.leave(f), ned = FBF.grown.needs(St, f); RN.fill(0); RB.fill(0); // (build 222: coverings alone hold no engine up: a square that carries nothing is not in the price, and one that stands on the plane gives its paper)
    for (let p = 0; p < S.mrk.length; p++) { const fm = St.fmP[p], k = p < nS ? 0 : 1, was = from < 0 ? stands(S, p) || (ned[p] === STIFF && S.mrk[p] >= ACROSS && !(S.mrk[p] & SPLIT) && there(S, p)) : ((fm >> from) & 1) !== 0;
      if ((fm >> f) & 1) { const cov = k === 1 && ned[p] < LIFT; if (cov) { if (was) RB[NOW * 2 + 1]++; } else if (!was) RN[ring[p] * 2 + k]++; } else if (from < 0 ? there(S, p) && backs(S, p) > 0 : was) RB[(lv[p] === OWN ? NOW : lv[p]) * 2 + (from < 0 ? backs(S, p) - 1 : k)]++; }
    for (let k = 0; k < 2; k++) { let out = -RB[NOW * 2 + k], top = out; for (let r = 0; r <= rk.last; r++) { out += RN[r * 2 + k]; if (out > top) top = out; out -= RB[r * 2 + k]; } PR[k] = Math.max(0, top); PR[2 + k] = out; }
  }
  function cost(S, f) { // build 219: what the change to form f takes, into S.need. Are the parts for it on board?
    price(S, f, -1); S.need[0] = PR[0]; S.need[1] = PR[1]; S.need[2] = S.carry ? S.carry[engines(f) - 1] : 0; return S.all || !inv(S) || (PR[0] <= S.full[0] && PR[1] <= S.full[1]); // (S.all, build 223: with the part limits off a promotion is free, with a long wing too)
  }
  const BANDS = 0.75; // build 224: Tony's "-25%"
  const least = (S, r) => (S.all || !S.pk || S.form0 > 0 || !S.carry || r <= 1 ? 0 : Math.ceil(BANDS * S.carry[r - 1])); // build 224: the bands that the pool must hold for r engines
  function may(S, r) { // build 224: can the player's count be r with what is on board? S.ask: the sticks, the squares and the bands that are missing for it
    const A = S.ask, E = engines(S.form), C = S.cost; A[0] = 0; A[1] = 0; A[2] = 0; C[0] = 0; C[1] = 0; C[2] = 0; if (r > ranks(S.St)) return false; if (S.all || !S.pk || S.form0 > 0 || r <= 1) return true;
    C[2] = least(S, r); A[2] = Math.max(0, C[2] - S.pk.bands); if (r > E) { const o = inv(S) ? S.full : null; price(S, r > E + 1 ? 2 * (r - 1) : nextOf(E, r), -1); A[0] = Math.max(0, PR[0] - (o ? o[0] : S.pk.sticks)); A[1] = Math.max(0, PR[1] - (o ? o[1] : S.pk.paper)); C[0] = PR[0]; C[1] = PR[1]; } // (in a super build's run too: it mends for free, but it gives no engine that the parts on board do not make)
    return A[0] + A[1] + A[2] === 0;
  }
  const nextOf = (E, r) => (E + 1 < r || r === 2 ? 2 * E - 1 : 2 * E); // build 220: the form of one engine more than E on the way to the rank r: with no cabin on the way; the rank's last engine with its cabin, and the second engine alone (its cabin comes next, once its own parts are there; Tony, 2026-12-22, 08:22: "She builds the second engine right away")
  function tilt(S) { // build 220: how far the balance point of the plane as it stands lies ahead of the center of lift of its paper (m), by her copy: more than 0 is nose-heavy. The elevators hold what is left (proc/trim.js). S.bal: its weight (kg), its balance point and that center along the plane, and the two along the span (m)
    const St = S.St, P = St.pos, B = S.bal, L = FBF.grown.lift(St), m = FBF.frame.masses(St, S.mrk, S.jm); let M = 0, c = 0, cx = 0, A = 0, y = 0, x = 0; for (let j = 0; j < St.n; j++) if (S.on[j] === 1 && S.gone[j] === 0) { M += m[j]; c += m[j] * P[j * 4 + 1]; cx += m[j] * P[j * 4]; }
    for (let s = 0; s < St.nQ; s++) if (L.w[s] > 0 && !FBF.energy.bare(S.mrk[St.nS + s])) { A += L.w[s]; y += L.w[s] * L.y[s]; x += L.w[s] * L.x[s]; } B[0] = M; B[1] = M > 0 ? c / M : 0; B[2] = A > 0 ? y / A : B[1]; B[3] = M > 0 ? cx / M : 0; B[4] = A > 0 ? x / A : B[3]; return B[1] - B[2];
  }
  const BAND = 0.05; // build 220: the part of the wing's chord that the balance point may lie off the center of lift before she goes to the other end, or before the hull or the wing's bays wait. Claude's number: about 3 degrees of the elevators, or half a bay along the span
  const TAILHEAVY = 2; // build 220: a balance point behind the center of lift needs about twice the elevator that one as far ahead of it does (tools/way_trim.js's trims): the tail has to lift, and it gets near its stall
  const ARM = 0.085; // build 220: m: how far the balance point may lie beside the line of the engines that pull, before the fins reach their end. From the same trims
  function lean(S) { // build 220: while engines go up or come down she holds the plane's balance. An engine weighs more than the rest of its hull's nose, and it stands at the front of it, so when it goes on or off the balance point jumps by 15 to 45 mm in one step. With a pair of engines at once ("bring it down equally") the plane
    // pitched up 27 degrees, stalled and dived in the lab, since no trim follows such a jump. So the two engines of a pair change one after the other. Each goes when its jump leads from one part behind the center of lift to TAILHEAVY parts ahead of it (or back), and right after it she works a part a step (S.rush) at the other end until the
    // balance point is back. S.unit: the hull whose engine goes on or off now. S.still: bits of the hulls that come down and whose engine still pulls: their noses stay whole. S.lean: the end that is too heavy, 1 the noses, -1 the tails: on the way up its parts wait, on the way down they go first. S.roll: a hull that goes up or comes
    // off alone is too heavy for the wing on its side (1), or too light (-1)
    S.lean = 0; S.roll = 0; S.unit = 0; S.still = 0; if (!(S.rise || S.down)) { S.rush = false; S.tip = 0; return; }
    const t = tilt(S), St = S.St, nS = St.nS, rk = S.rk, W = ord(S), P = St.pos, B = S.bal, w = BAND * FBF.grown.zones(St).chord, d = S.down ? -1 : 1, bits = S.down ? S.goes : S.rise, cab = rk.sets - 1;
    let b = -1, pair = 0, out = 0; for (let h = 1; h < cab; h++) if ((bits >> h) & 1 && (b < 0 || (S.down ? W.base[h] > b : W.base[h] < b))) b = W.base[h]; // b: the pair whose turn it is: the outermost that comes down, the innermost that goes up
    const mine = (h) => h > 0 && h < cab && (bits >> h) & 1 && W.base[h] === b; for (let h = 1; h < cab; h++) if (mine(h)) { pair++; out = St.hullX[h] > B[3] ? 1 : -1; }
    if (!S.down) for (let p = 0; p < S.mrk.length; p++) if (rk.end[p] === 0 && W.ring[p] > b && W.ring[p] <= b + FBF.grown.PACE.from && fits(S, p) && !stands(S, p)) return; // on the way up the wing's bays that carry these hulls come first, with no rule for the balance: else she built the new tail along the tailplane, from the old one outward
    if (pair === 1) { const r = out * (B[3] - B[4]); S.roll = r > w ? 1 : r < -w ? -1 : 0; }
    if (t > w) S.tip = 1; else if (t < -w) S.tip = -1; S.lean = S.tip;
    let next = -1, near = Infinity, run = 0, line = 0, stay = 0; St.props.forEach((fr, i) => { if (!fr.length) return; const J = fr[0], h = rk.own[J], on = !offJ(S, J), pulls = on && FBF.grown.spar(St, i, null, S.mrk); if (pulls) { run++; line += P[J * 4]; } if (on && mine(h)) stay |= 1 << h; // run, line: the engines that pull, and the sum of their places
      if (!mine(h) || (((St.propF[i] >> S.form) & 1) === 1) === S.down || (S.down ? !on : pulls)) return; if (S.down && pulls) S.still |= 1 << h; if (S.down ? !pulls : on) { S.unit = h; return; } const q = Math.abs(P[J * 4] - S.at[0]); if (q < near) { near = q; next = i; } });
    if (S.unit) { S.rush = true; return; } // she began this engine: its last sticks now
    if (next < 0) { if (S.down ? t >= -w : t <= w) S.rush = false; return; }
    let first = true; for (let h = 1; h < cab; h++) if (mine(h) && ((stay >> h) & 1) !== (S.down ? 1 : 0)) first = false; // is the pair's other engine still as it was
    const J = St.props[next][0], h = rk.own[J], m = St.lump[J], M = B[0] + d * m, after = (B[0] * B[1] + d * m * P[J * 4 + 1]) / M - B[2], sum = first ? d * -(Math.max(t, after) + TAILHEAVY * Math.min(t, after)) : d * -(t + Math.min(after, 0)); let go; // sum: 0 or more when the balance is ready for this jump. For the second engine of a pair: when a plane that it leaves tail-heavy is no farther behind the center than it is ahead now, and else at the center, since a plane with one of them flies askew
    if (S.down) { const x = (B[0] * B[3] - m * P[J * 4]) / M; go = sum >= 0 && (pair > 1 || run < 2 || Math.abs((line - P[J * 4]) / (run - 1) - x) <= ARM); if (sum < 0) S.lean = -1; } // the tails first, until the jump ends near enough to the center of lift. An engine alone on its side also waits until the plane without it lies near the line of the others
    else { let left = false; for (let p = 0; p < S.mrk.length && !left; p++) if (rk.end[p] === 1 && rk.hub[p] === 0 && rk.setOf[rk.ring[p]] === h && fits(S, p) && !stands(S, p) && !(p >= nS && [0, 1, 2, 3].some((e) => St.sq[(p - nS) * 8 + e] === J))) left = true; const askew = pair === 1 && run > 0 && Math.abs(line / run - B[3]) > 0.75 * ARM; go = !left && (sum >= 0 || askew); if (!left && !go) S.lean = 1; else if (left && askew) { S.lean = -1; S.roll = 0; } } // the rest of its nose first (but the paper on the engine's own joint), and then the tails until the jump begins far enough behind. An engine alone on its side does not wait for that once the plane without it flies askew
    if (go) { S.unit = h; S.rush = true; }
  }
  function later(S, p) { // build 220: does part p wait for the rest of its hulls, for the plane's balance (lean)? On the way down: does it come off after the rest
    if (!(S.rise || S.down)) return false; const rk = S.rk, h = rk.setOf[rk.ring[p]], e = rk.end[p], d = S.down ? -1 : 1; if (h < 1) return false; if (rk.hub[p]) return rk.hub[p] !== S.unit; if (h === rk.sets - 1) return S.down && S.lean !== 0 && e === -S.lean;
    if (S.down && e === 1 && (S.still >> h) & 1) return true; return e === 0 ? S.roll === -d : (S.lean !== 0 && e === d * S.lean) || S.roll === d;
  }
  function gates(S) { // build 204: what she may put up, and (build 205) the form that she should work toward (S.next), from her copy of the plane and the inventory. Build 207 (Tony, 2026-12-22, 16:07: "There is nothing
    // to repair the tail with. Take the engine down when it can't be repaired fully with what's on board."): one rule for every damage, on the whole plane. On board are the inventory and every part on the plane that
    // comes back whole. The cabin gives its parts to a repair first (Tony, 2026-12-16: "The covering of the crew box is the lowest priority parts, they are removed first to repair a wing"), then the wing's two ends,
    // and when that is not enough for the core (proc/grown.js's outer) for WAIT steps, she works toward the largest form that the parts on board make whole, so an engine comes down
    // Build 219: the player's rank names the plane that she works toward. S.need: what the set S.set waits for, or what the next rank takes (S.offer). Build 220 (Tony, 2026-12-24, 09:57: "It's still building the intermediate stages. Like long 4 props when going to 3 from 5.  Mark the correct bits and let the spider
    // bring it down equally."): straight to that plane, down and up. The parts that it has are marked by its form (St.fmP), and nothing that it does not have is built on the way. What both planes have stays, the cabin too
    const rk = S.rk, St = S.St, nS = St.nS, pk = inv(S), f0 = S.form, m = S.mrk.length, cab = rk.sets - 1; S.set = 0; S.up = 0; S.next = -1; S.sized = 0; S.tend = false; S.offer = 0; S.ready = false; if (!(rk.sets > 1)) return; if (S.cap && S.pk && (S.pk.rank <= S.cap || S.k >= S.capAt)) S.cap = 0; S.drop = 0;
    const r = rankOf(S), R = 2 * (r - 1), eng = engines(f0), here = eng === r; S.tend = !here; if (here) S.slack = -1; if (eng > r) { S.next = R; S.since = -1; S.reef = 0; return; } // demoted: at once
    if (S.clsForm !== f0) { S.cls = FBF.grown.outer(St, f0); S.ned = FBF.grown.needs(St, f0); S.clsForm = f0; } if (S.riseForm !== f0) { S.riseForm = f0; S.rise = 0; } const cl = S.cls, cj = FBF.grown.cabJ(St, f0), ring = ord(S).ring, lv = rk.leave(f0);
    // (build 222) MH counts the bare squares that can take paper now: one that overspeed would peel again, or one out of its shape, keeps no paper on board from the others. t0, t1: the highest need of a stick and of a square that she could build now
    LK.fill(0); MS.fill(0); HV.fill(0); MH.fill(0); HH.fill(0); NF.fill(0); const ned = S.ned; let t0 = 0, t1 = 0, acr = 0, gs = 0, gp = 0, go = 0, own = 0, xs = 0, xp = 0, top = 0, todo = false, todo2 = false, bent = false; // top: the highest ring of the parts of an engine that comes down. gs, gp: what comes back from the parts on the plane that her form does not have (build 209: not from those that wait for the cabin); go: those parts; own: a bit for each hull that her form does not have and that still has parts on the plane. xs, xp: what comes back from the cabin and the wing's ends. todo: a part of her form is not built that she could build now
    // Build 219: todo2, gone2: as todo and gone, of the core's parts and the joints that the player's plane has too. Build 220: MS, HV: of each hull's parts in her form, those that do not stand, and those that do
    for (let p = 0; p < m; p++) { const fm = St.fmP[p], st = stands(S, p), on = st || there(S, p), k = p < nS ? 0 : 1, h = rk.setOf[rk.ring[p]], nd = need(S, p), sp = nd < LIFT && cl[p] === 0; // sp (build 222): a spare part
      if (k === 0 && (S.mrk[p] & (64 | OFF)) === OFF && ((fm >> f0) & 1)) bent = true; // build 218
      if ((fm >> f0) & 1) { if (!st) { const cn = can(S, p); LK[(sp ? 3 : cl[p]) * 2 + k]++; if (k === 0 || cn !== 0) MH[k * LV + nd]++; else if (!framed(S, p)) NF[nd]++; if (!sp && (k === 0 || (nd >= LIFT && (!pk || S.av[1] > 0)))) MS[h]++; if (cn === 5 && pk) { MH[LV - 1]++; if (nd === STIFF) acr++; t0 = LV - 1; } if (nd >= LIFT && cn !== 0 && cn !== 5) { if (k) t1 = Math.max(t1, nd); else t0 = Math.max(t0, bare(S, p) ? nd : LV - 1); const both = cl[p] === 0 && ((fm >> R) & 1) !== 0; if (bare(S, p)) { todo = true; if (both) todo2 = true; } } } else { if (!sp) HV[h]++; HH[k * LV + nd]++; if (cl[p] || sp) { if (k) xp++; else xs++; } } }
      else if (on) { go++; if (lv[p] === OWN) { own |= 1 << h; if (ring[p] > top) top = ring[p]; } if (lv[p] !== rk.crew) { const b = backs(S, p); if (b === 2) gp++; else if (b === 1) gs++; } } }
    let gone = 0, gone2 = 0, gCab = 0, aCab = 0; for (let j = 0; j < St.n; j++) if ((St.fmJ[j] >> f0) & 1) { const c = cj[j]; aCab += c; if (offJ(S, j)) { if (c) gCab++; else gone++; if (c === 0 && ((St.fmJ[j] >> R) & 1) && !endJ(S, j)) gone2++; } }
    S.heavy = pk !== null && LK[0] > S.av[0] && HH[FBF.grown.SPARE] > 0 && tilt(S) > NOSEHEAVY; const spare = S.heavy ? HH[FBF.grown.SPARE] : 0; if (spare) HH[FBF.grown.SPARE] = 0; // build 222: the tail's braces stay on a plane that is nose-heavy already
    if (isLong(f0)) { // build 223: a plane with a long wing. It gives nothing of its own for a repair: S.mv, S.top and S.swaps stay 0, and moves only says what comes first
      const m0 = LK[0] + LK[2] + LK[4] + LK[6], m1 = LK[1] + LK[3] + LK[5] + LK[7], down = own !== 0; S.heavy = false; S.thin = 0; S.leanAt = -1; S.cause = 0; S.rise = 0; S.ends = false; S.open.fill(1); if (pk) moves(S); S.mv[0] = S.mv[1] = 0; S.mc = 0; S.swaps = 0; S.top[0] = S.top[1] = 0; S.down = down; S.goes = own; S.core[0] = down ? m0 : 0; S.core[1] = down ? m1 : 0;
      S.reef = down ? -1 : !pk && (m0 > 0 || m1 > 0 || gone > 0) ? 1 : 0; S.short = pk ? Math.max(0, m0 - S.av[0] - gs, m1 - S.av[1] - gp) : 0; if (S.short === 0) S.since = -1; else if (S.since < 0) S.since = S.k;
      if (S.since >= 0 && S.k - S.since >= WAIT / 4) { S.next = shorter(S); S.reef = -1; S.since = -1; return; }
      if (here && (bent || down || go > 0 || gone > 0 || gCab > 0 || todo)) return; if (here && !pk && f0 < FBF.grow.longest(eng)) { S.next = f0 + 1; return; } // whole: in the run a step longer
      if (here) { offer(S, eng); return; } if (bent || gone2 > 0 || todo2) return; promote(S, eng, r, R); return; }
    if (S.reef && !(own !== 0)) S.reef = 0;
    if (LK[0] + LK[2] <= S.av[0] + gs) for (let n = 0; n < LV; n++) MH[LV + n] += NF[n]; // (build 222) a square whose sticks are gone takes no paper from another one while the sticks for it are not on board
    { const free = Math.max(0, S.av[0] - LK[0]), a = Math.min(acr, free + HH[FBF.grown.SPARE]), w = Math.min(HH[LV + STIFF], Math.max(0, free - acr)); MH[LV + STIFF] -= a; S.swaps = w; HH[LV + STIFF] -= w; HH[LV + HELD] += w; } // the bare faces of the hulls that get a stick across wait for no paper, and the papered ones give theirs for a stick (swaps), as far as the sticks go
    S.core[0] = LK[0]; S.core[1] = LK[1]; S.mv[0] = 0; S.mv[1] = 0; S.mc = 0; if (pk) moves(S); S.down = own !== 0; S.goes = own; let low = 1e9; for (let h = 1; h < cab; h++) if ((own >> h) & 1) low = Math.min(low, ord(S).base[h]); S.ends = S.down && top > low + FBF.grown.PACE.from; // on the way down: parts of an engine stand that her form does not have. ends: more of the innermost of those hulls stands than its bays of wing up to its rib, so her form's own wing ends wait for their place
    if (!S.down && go === 0) S.cause = 0;
    for (let h = 1; h < cab; h++) { const b = 1 << h; if (MS[h] === 0) S.rise &= ~b; else if (MS[h] > HV[h]) S.rise |= b; } // build 220: a hull that has less than half of its parts goes up, until it stands whole
    const a0 = pk ? S.av[0] + gs : Infinity, a1 = pk ? S.av[1] + gp : Infinity; S.open.fill(1);
    // Build 222: with too little paper the plane flies lean. crit: the squares of its control and its lift that are missing; cov: the coverings that stand and can give theirs. thin: the squares that nothing on board makes up for. Sticks that the core lacks bring an engine down after WAIT, as before. Paper does it once the plane as it
    // stands needs more thrust to fly level than all its engines give with their bands at 75% (S.weak, from the auto trim: proc/keeper.js's lean; Tony, 09:57: "A lean plane can barely maintain level flight at full power (all engines full power, 75% charge.)")
    let cov = 0; for (let n = 0; n < LIFT; n++) cov += HH[LV + n]; const crit = LK[1] + LK[3], busy = go > 0 || (t0 > 0 && S.av[0] + S.mv[0] > S.ah[t0]) || (t1 > 0 && (S.av[1] > S.ah[LV + t1] || S.mc > 0)), lk = LK[0] - a0 - (xs - spare); S.thin = pk ? Math.max(0, crit - a1 - cov) : 0; // busy: she still mends what the plane needs, with parts on board or from its coverings, or takes off what leaves, so the verdict waits until she did nothing of that for a quarter of WAIT (a new read shows the plane by then). A plane that flies too fast for its paper loses squares all the time, so WAIT itself (leanAt) runs on while she works
    S.short = Math.max(0, lk); if (S.short === 0 || f0 === 0) S.since = -1; else if (S.since < 0) S.since = S.k; if (busy) S.idle = S.k; if (!(S.thin > 0 && S.weak) || S.down || S.short > 0 || f0 === 0) S.leanAt = -1; else if (S.leanAt < 0) S.leanAt = S.k;
    const lean = S.leanAt >= 0 && S.k - S.leanAt >= WAIT && S.k - S.idle >= WAIT / 4; if (lean || (S.since >= 0 && S.k - S.since >= WAIT)) { const f = lean && f0 % 2 === 0 ? f0 - 1 : lower(S, R); if (f >= 0) { S.next = f; S.sized = lean ? 2 : 1; S.since = -1; S.leanAt = -1; return; } } // (build 222; Tony, 10:21: "Below that surface lean threshold the plane sizes down and needs manual promotion again.": sized: 1 for want of sticks, 2 for want of paper; the player's count goes down with it: plan sends it into the log. A plane that is too lean lets its cabin go first, for the weight and for its sticks)
    if (aCab > 0) { const c0 = LK[4], c1 = LK[5], lack = Math.max(0, LK[0] + LK[2] + LK[6] + c0 - a0, crit - a1 - cov); // (build 222: its coverings hold it up no more: they come when nothing else needs the paper)
       S.open[cab] = 2 * gCab <= aCab || (here && gone === 0 && lack <= (aCab > gCab ? SP.load.sticks : 0)) ? 1 : 0; // a cabin that is not there, or that lost more than half of its joints, waits for all of its parts (one that she began goes on while it lacks a load at the most)
      if (here && c0 + c1 > 0) { if (S.open[cab] && lack === 0 && (c0 > 0 || a1 > 0)) { if (gone === 0) S.up = cab; } else { S.set = cab; S.need[0] = Math.max(0, LK[0] + LK[2] + LK[6] + c0 - gs); S.need[1] = crit + LK[7] + c1 - gp; S.need[2] = 0; } } }
    if (S.set === 0 && (LK[0] + LK[2] + LK[6] > a0 || crit + LK[7] > a1)) { S.set = -1; S.need[0] = LK[0] + LK[2] + LK[6] - gs; S.need[1] = crit + LK[7] - gp; S.need[2] = 0; } // build 207: what the plane itself still waits for
    if (bent || (here ? S.down || gone > 0 || gCab > 0 || todo || go > 0 : gone2 > 0 || todo2)) return; // the plane stands whole in her form (a damaged part does not hold the next form up; build 218: a bent one does, so she adds no engine to a crooked plane). Build 219: promoted from a form that is not whole yet (its cabin, or an engine that comes down),
    // she goes on once the core that both planes have stands
    if (f0 === R) { if (S.k < S.until && S.pk && St.longs && FBF.grow.shortest(eng) >= 0) { S.next = FBF.grow.shortest(eng); S.reef = 1; return; } offer(S, eng); return; } // the player's rank stands whole: she stops here, and this is what the next one takes. Build 223: in a super build's run the wing and the tail go on past it
    if (here) { if (cost(S, R)) S.next = R; else { S.set = cab; S.need[2] = 0; } return; } // the rank's engines stand: now its cabin, once its parts are there
    promote(S, eng, r, R);
  }
  function offer(S, eng) { if (eng < ranks(S.St)) { S.set = 0; S.offer = eng; S.ready = may(S, eng + 1); cost(S, nextOf(eng, eng + 1)); } } // build 219: the plane of the player's rank stands whole, and this is what the next rank takes
  function promote(S, eng, r, R) { // from eng engines to the player's r
    const has = (e) => !S.pk || S.pk.bands >= least(S, e); // build 224: the bands for e engines
    if (has(r) && cost(S, R)) { S.next = R; S.slack = -1; return; } // build 220: straight to the player's plane, when the parts for all of it are on board
    for (let e = r - (r > 2 ? 1 : 0); e > eng; e--) if (has(e) && cost(S, 2 * e - 3)) { S.next = 2 * e - 3; S.slack = -1; return; } // or as many engines as they make, with no cabin on the way
    cost(S, nextOf(eng, r)); S.set = eng; if (!S.pk || S.form0 > 0) return; // or she waits for the parts of the next engine, for WAIT steps at the most: then the player's count goes down to the engines that stand (build 224; plan sends it into the log)
    if (S.slack < 0) S.slack = S.k; else if (S.k - S.slack >= WAIT) { S.drop = eng; S.slack = -1; }
  }
  function shorter(S) { // build 223: the longest wing under hers that the parts on board make whole, or the plane of her rank's own size
    const St = S.St, nS = St.nS, E = engines(S.form), was = S.form; for (let f = was - 1; f >= FBF.grow.shortest(E); f--) { let a = S.av[0], b = S.av[1];
      for (let p = 0; p < S.mrk.length; p++) { if ((St.fmP[p] >> f) & 1) { if (!stands(S, p)) { if (p < nS) a--; else b--; } } else if (there(S, p)) { const k = backs(S, p); if (k === 1) a++; else if (k === 2) b++; } } if (a >= 0 && b >= 0) return f; }
    return ownForm(was);
  }
  function moves(S) { // build 222: how many parts of each kind she shall move on the plane (S.mv), from where they are needed least to where they are needed most, once the inventory is empty: S.core, with what is on board. Paper goes to every place that steers or lifts; sticks go to the core alone, so no brace leaves the tail to make the wing longer. S.top: the highest need that no part on board meets. S.ah: for each kind and need, the missing parts that go before, since they are needed by two levels more
    for (let k = 0; k < 2; k++) {
      const o = k * LV, AH = S.ah; let sum = 0; for (let n = LV - 1; n >= 0; n--) { AH[o + n] = n + 2 < LV ? (sum += MH[o + n + 2]) : 0; }
      let i = LV - 1, j = 0, a = S.av[k], mi = MH[o + i], hj = HH[o], mv = 0, mc = 0, top = 0; // mc: the moves of paper from the coverings
      while (i >= (k ? LIFT : LV - 1)) { if (mi === 0) { i--; mi = MH[o + i]; continue; } if (a > 0) { const t = Math.min(a, mi); a -= t; mi -= t; continue; } if (!top) top = i; if (j + 1 >= i) break; if (hj === 0) { j++; hj = HH[o + j]; continue; } const t = Math.min(mi, hj); mv += t; if (j < LIFT) mc += t; mi -= t; hj -= t; }
      S.top[k] = top; S.mv[k] = mv; if (k) S.mc = mc; if (mv > 0) S.core[k] = Math.max(0, S.av[k]) + mv; }
  }
  function lower(S, R) { // build 207: the largest form under hers that the parts on board make whole (build 219: of those with a cabin the rank's own alone, R), or the plane with one engine if they make none; -1 when less than half of that form's joints stand (a plane that lost its middle waits for parts, or for the player's restart)
    const St = S.St, nS = St.nS, m = S.mrk.length; for (let f = S.form - 1; f >= 0; f--) { if (f > 0 && f % 2 === 0 && f !== R) continue; const a = [S.av[0], S.av[1]]; let on = 0, all = 0;
      const ned = FBF.grown.needs(St, f), cl = FBF.grown.outer(St, f); for (let p = 0; p < m; p++) { const k = p < nS ? 0 : 1; if ((St.fmP[p] >> f) & 1) { if (cl[p] !== 0 || ned[p] < LIFT) { if (stands(S, p)) a[k]++; } else if (!stands(S, p) && !(ned[p] === STIFF && S.mrk[p] >= ACROSS && there(S, p))) a[k]--; } else if (there(S, p) && backs(S, p)) a[backs(S, p) - 1]++; } // (build 222: its core alone, as gates has it: the wing's two ends, the coverings and the tail's braces give theirs)
      for (let j = 0; j < St.n; j++) if ((St.fmJ[j] >> f) & 1) { all++; if (!offJ(S, j)) on++; }
      if (2 * on >= all && ((a[0] >= 0 && a[1] >= 0) || f === 0)) return f; }
    return -1;
  }
  const lacks = (S, c0, p, fast, c = c0 === 5 ? 1 : c0) => (c === 4 ? inv(S) !== null && !S.back && S.av[0] <= 0 && !returns(S, p) : c !== 1 && c !== 2 ? false : inv(S) && !S.back ? (fast || credit(S, p) ? S.av[c - 1] : c === 1 ? S.sticks : S.paper) <= 0 : !fast && !credit(S, p) && (c === 1 ? S.sticks : S.paper) <= 0); // is there no stick or no square for part p: in her load, or (build 204) in the inventory for a fast part or a modification. On the way back to the last size parts are free. Build 207: a bent stick stays until the stick for its place is at hand: from the inventory, or itself when it did not snap
  function midOf(S, p) { // part p's middle at rest, into S.mid
    const St = S.St, P = St.pos, nS = St.nS, o = S.mid;
    if (p < nS) { const a = St.lnk[p * 4], b = St.lnk[p * 4 + 1]; o[0] = 0.5 * (P[a * 4] + P[b * 4]); o[1] = 0.5 * (P[a * 4 + 1] + P[b * 4 + 1]); o[2] = 0.5 * (P[a * 4 + 2] + P[b * 4 + 2]); return; }
    const s = p - nS; o[0] = 0; o[1] = 0; o[2] = 0; for (let e = 0; e < 4; e++) { const j = St.sq[s * 8 + e]; o[0] += 0.25 * P[j * 4]; o[1] += 0.25 * P[j * 4 + 1]; o[2] += 0.25 * P[j * 4 + 2]; }
  }
  function can(S, p) { // 0: she cannot build part p now; 1: with a stick from her load; 2: with paper; 3: with her glue alone (a cracked end); 4 (build 189): she takes it off, the paper on it first; 5 (build 221): with a stick from her load, across the bare square p
    const St = S.St, nS = St.nS, m = S.mrk[p];
    if (m === 0 || !fits(S, p)) return 0; // (build 205: a part of another form comes off, or stays off)
    if (p < nS) {
      const a = St.lnk[p * 4], b = St.lnk[p * 4 + 1], ha = S.on[a] === 1 && S.gone[a] === 0, hb = S.on[b] === 1 && S.gone[b] === 0;
      if (ha && hb) { if (m & OFF) return (m & 64) || stays(S, a, b, p) ? 0 : 4; return (m & 68) !== 0 ? 1 : 3; } // build 189: a stick that stands too far off its design to glue (the step's mark 128). Build 218: it waits for the webs, or it comes off (stays). A severed stick is whole, so it takes her glue alone, as a cracked one
      return (m & 64) !== 0 && ((S.own[a] === 1 && S.gone[b] !== 0) || (S.own[b] === 1 && S.gone[a] !== 0)) ? 1 : 0; // (own, build 218: a new joint comes from a joint of the plane itself alone, as the step has it)
    }
    const s = p - nS;
    for (let e = 0; e < 4; e++) { const j = St.sq[s * 8 + e], k = St.sq[s * 8 + 4 + e]; if (S.on[j] !== 1 || S.gone[j] !== 0 || (k !== NONE && (S.mrk[k] & (100 | OFF)) !== 0)) return 0; } // (build 189: no paper on a stick that comes off)
    // Build 192 (Tony's answer of 2026-12-17, 22:08): no paper that overspeed would peel again (the step's flag, 1): it waits until the plane slows. Build 221: and nothing on a square that stands out of its shape (2): it waits until its sticks have it back in shape. A bare square that lost some of its shape under its load
    // (4) needs a stick across (Tony: "Put sticks across the diagonal as needed"), while no paper is on board for it or none would hold there; and so does one whose stick across let go
    const f = S.poff[s]; if (f & 2) return 0; if (((m === 255 && ((f & 4) || (S.ned[p] === STIFF && inv(S)))) || (m & SPLIT)) && ((f & 1) || (inv(S) && S.av[1] <= S.ah[LV + S.ned[p]]))) return 5; return f & 1 ? 0 : 2; // (build 222: or while the paper on board is for places that need it more. A face of a hull that stands gets its stick at once)
  }
  function stays(S, a, b, k) { // build 218 (Tony, 2026-12-23, 21:30: "It's meant to smooth the red sticks into shape repairing broken sticks in place ... I think the first fix breaks the further parts off."): a damaged stick between the joints a and b stands too far off its design to glue. Does it stay on? While her webs
    // pull the plane into its shape it does: it holds nothing (the step's offs lets its link go), and it comes to fit once its two joints are back in their places. With no webs (in the air) it stays when more than SMALL joints hang on it and its like alone, so she never cuts a bent nose or a bent tail off: the rest on the ground brings the webs
    // Build 222: and an engine's band spar stays on in the air: its engine stops with the first stick of it that comes off, and the new stick does not fit until the nose is back in its place
    if (S.wb.on && S.wb.inW[k] > 0) return true; // build 231: a stick of the chunk that her webs pull home
    if (S.reel || S.spine[k] === 1) return true; if (S.grpVer !== S.ver) groups(S); const g = root(S, a), h = root(S, b); return g !== h && Math.min(S.size[g], S.size[h]) > SMALL;
  }
  function root(S, j) { const G = S.grp; while (G[j] !== j) { G[j] = G[G[j]]; j = G[j]; } return j; }
  function groups(S) { // build 218: the parts of the plane that sticks near their design hold together, by her copy (union and find): each joint's group, and the groups' joints
    const St = S.St, nS = St.nS, G = S.grp; for (let j = 0; j < St.n; j++) G[j] = j;
    for (let k = 0; k < nS; k++) { if ((S.mrk[k] & (100 | OFF)) !== 0) continue; const a = root(S, St.lnk[k * 4]), b = root(S, St.lnk[k * 4 + 1]); if (a !== b) G[Math.max(a, b)] = Math.min(a, b); }
    S.size.fill(0); for (let j = 0; j < St.n; j++) if (S.on[j] === 1 && S.gone[j] === 0) S.size[root(S, j)]++; S.grpVer = S.ver;
  }
  function webbing(S, out) { // build 218: the strands of her webs for the picture (proc/main.js's craneLines): pairs of joints, into out. Returns their count, up to STRANDS. First (while the float carries the plane) the strands that haul what broke off: each from a joint of the plane's largest sound part to a joint of
    // such a part, some bays on by the design (STRAND), spread over all of its joints, up to a quarter of STRANDS. Then the webs (build 231; build 235: on the ground too), each where it pulls: along a damaged stick, or along the diagonals of a bare square at one
    const St = S.St, P = St.pos, n = St.n, nS = St.nS, M = S.mrk, L = St.lnk, HAUL = STRANDS >> 2; let c = 0;
    if (S.reel && S.hang > 0) { if (S.grpVer !== S.ver) groups(S); let main = 0, off = 0, i = 0, next = 0; for (let j = 1; j < n; j++) if (S.size[j] > S.size[main]) main = j; const free = (j) => S.on[j] === 1 && S.gone[j] === 0 && S.own[j] !== 1 && root(S, j) !== main; for (let j = 0; j < n; j++) if (free(j)) off++;
      const gap = Math.max(1, off / HAUL); for (let j = 0; j < n && c < HAUL; j++) { if (!free(j) || i++ < next) continue; next += gap; let b = -1, bd = Infinity;
        for (let k = 0; k < n; k++) { if (S.on[k] !== 1 || S.gone[k] !== 0 || root(S, k) !== main) continue; const d = Math.abs(Math.hypot(P[k * 4] - P[j * 4], P[k * 4 + 1] - P[j * 4 + 1], P[k * 4 + 2] - P[j * 4 + 2]) - STRAND); if (d < bd) { bd = d; b = k; } }
        if (b >= 0) { out[2 * c] = b; out[2 * c + 1] = j; c++; } } }
    const w = (s) => s !== NONE && (M[s] & (FBF.webs.WEB | 64)) === FBF.webs.WEB && (M[s] & 39) !== 0, bareQ = (q) => (M[nS + q] & 15) === 15 && [4, 5, 6, 7].some((e) => w(St.sq[q * 8 + e])) && [0, 1, 2, 3].every((e) => S.gone[St.sq[q * 8 + e]] === 0);
    const W = S.wb, seg = S.reel && W.on && W.kind === 1, at = (k) => seg && FBF.webs.mine(W, L[k * 4], L[k * 4 + 1]); if (seg) for (let s = 0; s < nS && c < STRANDS; s++) if (w(s) && at(s)) { out[2 * c] = L[s * 4]; out[2 * c + 1] = L[s * 4 + 1]; c++; } // build 239: each web of the segment that she straightens
    let all = 0; for (let s = 0; s < nS; s++) if (w(s) && !at(s)) all++; for (let q = 0; q < St.nQ; q++) if (bareQ(q)) all += 2; const part = (STRANDS - c) / Math.max(1, all), lay = (k) => { if (c < STRANDS && (k * 0.6180339887498949) % 1 < part) { out[2 * c] = L[k * 4]; out[2 * c + 1] = L[k * 4 + 1]; c++; } }; // with more webs than the picture shows, an even part of them all over the plane, and one that shows stays until it is done
    for (let s = 0; s < nS; s++) if (w(s) && !at(s)) lay(s); for (let q = 0; q < St.nQ; q++) if (bareQ(q)) { lay(nS + 2 * q); lay(nS + 2 * q + 1); }
    return c;
  }
  function held(S, j) { // build 168: the sticks whose glued end holds joint j in her copy: built, not snapped or severed, and that end not cracked
    const St = S.St, nS = St.nS; let c = 0;
    for (let e = St.inc[j]; e < St.inc[j + 1]; e++) { const k = St.inc[e] >> 1, end = St.inc[e] & 1; if (k < nS && (S.mrk[k] & 100) === 0 && (S.mrk[k] & (1 << end)) === 0) c++; }
    return c;
  }
  const credit = (S, p) => (S.form > 0 || S.down) && S.rk.alt[p] === 1 && !S.reach[p]; // build 169: a part of a modification that never stood on the plane as it is now: a pop's part, with no walk for a load. (The start plane's own tips grow at her pace. Build 220: on the way down to one engine they come in pops too, in the place of the straight wing)
  const alongOf = (St, s) => (St.L64[St.nS + 2 * s] < St.L64[St.nS + 2 * s + 1] - 1e-4 ? 0 : St.L64[St.nS + 2 * s] > St.L64[St.nS + 2 * s + 1] + 1e-4 ? 1 : s & 1); // build 221: the diagonal of square s that a stick across takes: the shorter one, or by turns
  function takeOff(S, p) { const St = S.St, nS = St.nS; S.mrk[p] = p < nS ? (S.mrk[p] | 64) : 255; if (fits(S, p)) return; S.reach[p] = 0;
    if (p < nS) for (const j of [St.lnk[p * 4], St.lnk[p * 4 + 1]]) { let any = false; for (let e = St.inc[j]; e < St.inc[j + 1] && !any; e++) { const k = St.inc[e] >> 1; if (k < nS && (S.mrk[k] & 64) === 0) any = true; } if (!any) { S.gone[j] = 1; S.on[j] = 0; S.own[j] = 0; } } // (a joint with no stick left goes with its last one, as the step's search finds it)
  } // a part that she takes off, in her copy (test/cpu_step.js's takePart). Build 189: one of her form, off a stick that stands too far off its design, stays of the plane's last size, as she builds it again. Build 205: one that her form does not have is no longer of that size
  function apply(S, p) { // part p built, in her copy of the plane (test/cpu_step.js's buildPart): a stick whole, with the joint that it brings (that joint's other sticks are not built yet); a paper square whole
    const St = S.St, nS = St.nS;
    if (p >= nS + St.nQ) { const q = p - nS - St.nQ; S.mrk[nS + (q >> 1)] = 255 | ACROSS | (q & 1 ? OTHER : 0); S.poff[q >> 1] = 0; S.acr = true; return; } // build 221: a stick across the square q >> 1
    if (p >= nS) { S.mrk[p] = 0; S.reach[p] = 1; return; }
    const a = St.lnk[p * 4], b = St.lnk[p * 4 + 1], j = S.gone[a] !== 0 ? a : S.gone[b] !== 0 ? b : -1;
    if (j >= 0) { S.gone[j] = 0; S.on[j] = 1; S.own[j] = 1; for (let e = St.inc[j]; e < St.inc[j + 1]; e++) { const k = St.inc[e] >> 1; if (k < nS && k !== p) S.mrk[k] |= 96; } }
    S.mrk[p] = 0; S.reach[p] = 1;
  }
  function turned(S, f) { S.form = f; S.next = -1; S.ver = -1; S.qn = 0; S.pop = 0; S.ow = 0; S.pay = false; S.off = false; S.haul = false; S.rise = 0; S.riseForm = -1; S.goes = 0; S.down = false; S.since = -1; for (let p = 0; p < S.reach.length; p++) if (!fits(S, p)) S.reach[p] = 0; } // build 292: the plane stands in form f from one step to the next (proc/slide.js)
  function sync(S, Sx) { // her copy from the newest read, with the parts that she sent since that read's step
    if (S.ver === Sx.ver && S.hung === S.reel) return; const rest = S.hung === true && S.reel === true; S.old.set(S.mrk);
    for (let k = 0; k < S.St.nS; k++) { const m = Sx.mrk[k]; if ((m & 36) !== 0 && (m & 64) === 0 && (S.mrk[k] & 36) === 0) { S.gap = true; break; } } // build 205: a stick snapped or severed since her last read
    S.mrk.set(Sx.mrk); S.gone.set(Sx.gone); S.on.set(Sx.on); S.own.set(Sx.on); S.poff.set(Sx.poff); for (let q = 0; q < S.vane.length; q++) S.vane[q] = FBF.loot.kindOf(Sx.vane[q]); S.ver = Sx.ver; // build 192: and the paper's flags
    S.hang = 0; S.hung = S.reel; for (let j = 0; j < S.on.length; j++) if (S.on[j] !== 1 && S.gone[j] === 0) { S.hang++; if (S.reel) S.on[j] = 1; } // build 218: what broke off and still lies in the step hangs on her webs while they pull: its joints count as the plane's, so she mends and glues it as she does the plane
    for (let p = 0; p < S.mrk.length; p++) if (S.mrk[p] === 0) S.reach[p] = 1; // what is whole in this read was built: the plane's last size (build 158)
    let c = 0; for (let i = 0; i < S.qn; i++) if (S.qs[i] > Sx.step) { S.qs[c] = S.qs[i]; S.qp[c] = S.qp[i]; S.qv[c] = S.qv[i]; c++; } S.qn = c;
    for (let i = 0; i < S.qn; i++) { const q = S.qp[i]; if (q < 0) { const t = -1 - q; if (t < S.St.nS ? (S.mrk[t] & 64) === 0 : S.mrk[t] !== 255) takeOff(S, t); } else if (can(S, q < S.mrk.length ? q : S.St.nS + ((q - S.mrk.length) >> 1))) { apply(S, q); if (q >= S.St.nS && q < S.mrk.length) S.vane[q - S.St.nS] = S.qv[i]; } else if (S.qv[i] > 0 && q < S.mrk.length && S.mrk[q] === 0) S.vane[q - S.St.nS] = S.qv[i]; } // (build 169: a take that no read shows yet as a negative part)
    S.bad = 0; for (let k = 0; k < S.St.nS; k++) if (FBF.webs.hurt(S, k) && S.gone[S.St.lnk[k * 4]] === 0 && S.gone[S.St.lnk[k * 4 + 1]] === 0) S.bad += (S.mrk[k] & 128) !== 0 ? 2 : 1; // build 239: how much of the plane is bent or cracked: 1 for each damaged stick, and 1 more while it does not fit. The crane waits while this goes down (proc/crane.js)
    S.acr = false; for (let p = S.St.nS; p < S.mrk.length && !S.acr; p++) if (S.mrk[p] >= ACROSS) S.acr = true; // build 221: is there a stick across on the plane (the picture draws them then)
    if (S.reel) { const N = FBF.webs.SEEN; if (!rest) { N.rests++; S.had = S.built; } N.built += S.built - S.had; S.had = S.built; for (let p = 0; p < S.mrk.length; p++) if (S.mrk[p] !== 0 && fits(S, p)) { if (!rest) N.need++; else if (S.old[p] === 0) N.again++; } } // build 235: her repairs while the float carries the plane, for the accept test's log: the parts that were not whole when it began, those that she built, and those that broke again meanwhile
  }
  function pick(S, sup, only) { // the next part, or -1. S.lack: a part waits that her load has no stick or no paper for. S.left: the parts that she could build now. only (build 158): she looks at these parts alone (1 for each), or at all
    const St = S.St, rk = S.rk, m = St.nS + St.nQ, nS = St.nS, at = S.at, o = S.mid, cc = S.cc, shut = !only && rk.sets > 1, W = ord(S), ring = W.ring, lv = rk.leave(S.form); if (shut) { gates(S); lean(S); } else { S.next = -1; S.sized = 0; S.lean = 0; S.unit = 0; S.roll = 0; S.rush = false; } S.lackS = false;
    const turn = (p) => W.turn[p] + (p < nS && (S.mrk[p] & 64) === 0 ? S.tries[p] : S.unit && rk.hub[p] === S.unit ? -1e4 : later(S, p) ? 50 : 0); // build 220: when part p's turn comes: an engine's own sticks at once when it is the engine's turn, and else by its pair of hulls and its ring in it (a mend a ring later with each try), and after the rest of that pair while the plane's balance asks for it
     S.lackP = false; const few = shut && inv(S) !== null;
    let low = 1e9, lowAll = 1e9, lowPop = 1e9, left = 0, work = false; S.lack = false; S.miss.fill(0); S.wait[0] = 0; S.wait[1] = 0; S.unfit = 0; S.bent = 0; let lowU = 1e9; // unfit (build 212): the new sticks that wait because their two joints stood too far off them at the read (looks). lowAll (build 171): the lowest ring of what she can build at all, her load or not. lowPop (build 205): the lowest ring of a modification's parts. unfit (build 218): the damaged sticks too that wait for the webs (bent: those alone), and lowU the lowest ring of all of them
    for (let p = 0; p < m; p++) { // what she can build
      if (fits(S, p) && !stands(S, p) && !(only && only[p] === 0) && (p < nS ? S.ned[p] !== FBF.grown.SPARE : need(S, p) >= LIFT && !(few && S.av[1] <= 0))) S.miss[ring[p] + 2]++; // (build 222: no part waits for a spare one, or for paper that is not on board)
      let c = (only && only[p] === 0) || p === S.held ? 0 : can(S, p); if (shut && S.cls[p] === 2 && (!S.open[rk.sets - 1] || (S.tend && bare(S, p)))) c = 0; cc[p] = c; // (build 204: nothing of a cabin that waits for its parts. Build 219: no new part of a cabin that is not the rank's)
      if (c === 5 || (c > 0 && need(S, p) >= LIFT)) work = true;
      if (p < nS && (S.mrk[p] & OFF) !== 0 && fits(S, p) && !(only && only[p] === 0) && S.on[St.lnk[p * 4]] === 1 && S.on[St.lnk[p * 4 + 1]] === 1) { S.unfit++; if ((S.mrk[p] & 64) === 0) S.bent++; if (ring[p] < lowU) lowU = ring[p]; }
    }
    if (few && work && S.since < 0) for (let i = 0; i < 2; i++) S.wait[i] = S.core[i] > S.av[i] ? 1 : 0; // build 207: the repair of the core waits for sticks (0) or squares (1) that the inventory does not have: she takes them off the plane (nextOff). Not while an engine is about to come down
    for (let p = 0; p < m; p++) { // the lowest ring of what her load allows
      if (S.reel && ring[p] > lowU && (p < nS ? (S.mrk[p] & 64) !== 0 : S.mrk[p] === 255)) cc[p] = 0;
       // build 218: while the webs still pull a stick of a lower ring to its place, nothing new goes on farther out
      if (cc[p] === 4 && S.swap >= 0) cc[p] = 0; if (few && (cc[p] === 1 || cc[p] === 2 || cc[p] === 5)) { const k = cc[p] === 2 ? 1 : 0; if (S.av[k] <= S.ah[k * LV + (cc[p] === 5 || (p < nS && (S.mrk[p] & 64) === 0) ? LV - 1 : need(S, p))]) cc[p] = 0; } // build 222: while parts are short the ones that the plane needs more come first (moves). A stick across a square that loses its shape, and a broken stick that is still on the plane, wait for none
       if (S.down && !only && cc[p] !== 0 && (S.cls[p] === 2 || (S.ends && (S.cls[p] === 1 || (rk.alt[p] === 1 && rk.end[p] === 0 && bare(S, p)))) || (!S.ground && p < nS && St.part[p] === 'gear'))) cc[p] = 0; const c = cc[p]; if (c === 0) continue; // (on the way down an engine's parts come off before a wing's end goes back to its old place and before the cabin, and in the air before the wheels) (build 207: the core first)
      left++;
      const r = turn(p); if (r < lowAll) lowAll = r;
      if (lacks(S, c, p, sup)) { S.lack = true; if (c === 2) S.lackP = true; else S.lackS = true; continue; }
      if (credit(S, p)) { if (r < lowPop) lowPop = r; } else if (r < low) low = r;
    }
    if (lowPop <= lowAll && lowPop < low) low = lowPop; // build 171: a modification's credit spares her the trips while she pops it, and never lets it run ahead of a lower ring's part that waits for her load (build 169 popped the whole cabin at ring 9 when her load ran out)
    S.left = left;
    let w = 0; for (let i = 0; i < S.ow; i++) if (cc[S.owed[i]] !== 0) S.owed[w++] = S.owed[i]; S.ow = w; // a twin that stands already, or that she cannot build, is owed no more
    const pays = () => { S.pay = true; const q = S.owed[0]; return lacks(S, cc[q], q, sup) ? -1 : q; }; S.pay = S.ow > 0 && (S.pay || S.ow >= (rk.sets > 1 && !(S.k < S.until) ? POP : 1)); if (S.pay) return pays(); // the twins first (build 223: in a super build's run she has no walk to save, so each twin follows its part at once. The trim reads the plane while she builds, and with five parts more on one side it rolled the plane 11 degrees); with no load for one, the load first (plan), so no side runs ahead. Build 220: on the game's plane a pop's parts on one side and then their twins, since two engines
    // of a pair stand up to 1.2 m apart, and a walk across for each part took half of her time
    if (S.swap >= 0 && cc[S.swap] === 1) return lacks(S, 1, S.swap, sup) ? -1 : S.swap; // build 207: a bent stick that she took off: its place gets the new stick before she takes the next one, so a bay of the hull keeps its other sticks
    const owes = (p) => { for (let i = 0; i < S.ow; i++) if (S.owed[i] === p) return true; return false; }; let ok = -1, okK = 9, okD = 1e9;
    for (let p = 0; p < m; p++) { // of the lowest ring: paper first, then the mends, then the new sticks (build 157): a stick that closes a loop, then one from a joint that two sticks hold, then one from a joint that one stick holds (build 168); the nearest first
      const c = cc[p]; if (c === 0 || lacks(S, c, p, sup) || (turn(p) > lowAll && credit(S, p))) continue;
      const mend = p < nS && (S.mrk[p] & 64) === 0; if (turn(p) !== low || (S.ow > 0 && owes(p))) continue;
      let kd = c === 2 ? 0 : mend || c === 5 ? 1 : 2;
      if (kd === 2) { const a = St.lnk[p * 4], b = St.lnk[p * 4 + 1], ga = S.gone[a] !== 0, gb = S.gone[b] !== 0; if (ga || gb) kd = held(S, ga ? b : a) >= 2 ? 3 : 4; }
      midOf(S, p);
      const d = (o[0] - at[0]) * (o[0] - at[0]) + (o[1] - at[1]) * (o[1] - at[1]) + (o[2] - at[2]) * (o[2] - at[2]);
      if (kd < okK || (kd === okK && d < okD)) { ok = p; okK = kd; okD = d; }
    }
    if (S.ow > 0 && (ok < 0 || (midOf(S, ok), o[0] < W.mid !== S.lastB))) return pays(); // nothing more on this side in this ring
    return ok;
  }
  function toTake(S) { // build 205: the next part to take off, or -1: a part on the plane that her form does not have, once what takes its place stands (proc/grown.js's after: the three rings up to it have every
    // part of her form), from the outside in (away). Of parts as far out she takes the nearest
    const rk = S.rk, lv = rk.leave(S.form), at = S.at, o = S.mid; let best = -1, bd = Infinity, aw = -1; if (S.k < S.until && S.twin >= 0 && !fits(S, S.twin) && there(S, S.twin)) return S.twin; // build 223: in a super build's run the twin of the part that she took off last
    for (let i = 0; i < S.alts.length; i++) { const p = S.alts[i]; if (best >= 0 && rk.away[p] < aw) break; if (fits(S, p) || !there(S, p)) continue; const a = lv[p]; if (a < OWN && S.miss[a + 2] + S.miss[a + 1] + S.miss[a] > 0) continue;
      midOf(S, p); const d = (o[0] - at[0]) * (o[0] - at[0]) + (o[1] - at[1]) * (o[1] - at[1]) + (o[2] - at[2]) * (o[2] - at[2]); if (d < bd) { bd = d; best = p; aw = rk.away[p]; } }
    return best;
  }
  function outward(S) { // build 207: how far out each part on the plane stands, S.far: from the last to come to the first in the plane's growth, so the plane shrinks as it grew. A joint's way from the core goes by the rings of the growth
    // (build 220: about the middle of the plane that she works toward, so a pair of engines shrinks on both sides at once) and within a ring by its sticks, so every part that she has not taken yet still hangs on parts nearer to the core. A square counts just past its outermost stick, so the paper on a stick comes off before the
    // stick. The wing's two ends count by their sticks alone, so they shorten evenly. A part with no way to the core comes first
    const St = S.St, nS = St.nS, n = St.n, jr = ord(S).joint, lnk = St.lnk, R = S.dR.fill(-1), D = S.dD.fill(0), U = S.dU.fill(-1), B = S.dB, Q = []; for (const b of B) b.length = 0;
    const each = (i, f) => { for (let e = St.inc[i]; e < St.inc[i + 1]; e++) { const k = St.inc[e] >> 1; if (k < nS && there(S, k)) f(lnk[k * 4 + 1 - (St.inc[e] & 1)]); } };
    for (let k = 0; k < nS; k++) if (S.cls[k] === 0 && fits(S, k) && there(S, k)) for (let e = 0; e < 2; e++) { const j = lnk[k * 4 + e]; if (U[j] < 0) { R[j] = 0; U[j] = 0; Q.push(j); } } const base = Q.length;
    for (let h = 0; h < Q.length; h++) each(Q[h], (o) => { if (U[o] < 0) { U[o] = U[Q[h]] + 1; Q.push(o); } }); // U: the sticks from the core
    const T = []; const relax = (i) => each(i, (o) => { if (R[o] >= 0) return; const r = Math.max(R[i], jr[o] + 1); if (r === R[i]) { R[o] = r; D[o] = Math.min(31, D[i] + 1); T.push(o); } else B[r].push(o); });
    for (let h = 0; h < base; h++) relax(Q[h]); for (let r = 1; r < B.length; r++) { T.length = 0; for (const o of B[r]) if (R[o] < 0) { R[o] = r; D[o] = 1; T.push(o); } for (let h = 0; h < T.length; h++) relax(T[h]); }
    const way = (j) => (R[j] < 0 ? 1e6 : R[j] * 64 + D[j]);
    for (let k = 0; k < nS; k++) { const a = lnk[k * 4], b = lnk[k * 4 + 1]; S.far[k] = S.cls[k] === 1 && fits(S, k) ? Math.max(0, U[a]) + Math.max(0, U[b]) : R[a] === R[b] && R[a] > 0 ? way(a) + D[b] : Math.max(way(a), way(b)); }
    for (let q = 0; q < St.nQ; q++) { let f = 0; for (let e = 0; e < 4; e++) { const k = St.sq[q * 8 + 4 + e]; if (k !== NONE && there(S, k) && !(fits(S, k) && S.cls[k] === 0) && S.far[k] > f) f = S.far[k]; } S.far[nS + q] = f + 0.5; }
    const mr = ord(S).mirror; for (let p = 0; p < mr.length; p++) { const t = mr[p]; if (t > p && !fits(S, p) && !fits(S, t) && there(S, p) && there(S, t)) S.far[p] = S.far[t] = Math.max(S.far[p], S.far[t]); } // build 220: a part and its twin on the other side come off one after the other
  }
  function paperOn(S, k) { const St = S.St, nS = St.nS; for (let q = 0; q < St.nQ; q++) { const m = S.mrk[nS + q]; if (m !== 255) for (let e = 0; e < 4; e++) if (St.sq[q * 8 + 4 + e] === k && (!((m >> e) & 1) || m >= ACROSS)) return nS + q; } return -1; } // a paper square with an edge on stick k that is not peeled, or -1 (the step's take refuses a stick with paper on it; build 221: and one at the edge of a square with a stick across)
  function nextOff(S, kd) { // build 207: the next part to take off for a repair, or on the way down to a smaller form: a stick (kd 0), a square (1), or any part of an engine that comes down (-1). First a cabin that the plane shall not have and the parts of those engines, then (while the core waits for that kind) the cabin's and then the wing's ends; of these the farthest out, one side after the other, and then the nearest to her. A stick's paper comes off before it
    if (S.farVer !== S.ver || S.farForm !== S.form) { outward(S); S.farVer = S.ver; S.farForm = S.form; }
    const St = S.St, nS = St.nS, at = S.at, o = S.mid, gives = kd >= 0 && S.wait[kd] === 1, rk = S.rk, W = ord(S), mid = W.mid, lv = rk.leave(S.form), cab = rk.sets - 1; let best = -1, bs = 0, bf = -1, bd = Infinity, bo = 0, far = 0; for (let h = 1; h < cab; h++) if ((S.goes >> h) & 1) far = Math.max(far, W.base[h]);
    // key (build 220): a part of the plane that she shall have by its class alone. The rest first, a pair of hulls after the other from the outside in, of a pair the wing's bays that carry its hulls last, and the end that is too light after all of that. far: the outermost pair, whose turn the cabin's parts share, and they go first in it
    // Build 222: of her form's own parts, for a repair, the one that the plane needs least, and it goes only where it is needed by two levels more (moves). The tail's braces stay on a nose-heavy plane
    const mine = (p) => (p >= nS && S.ned[p] === STIFF && S.swaps > 0 ? HELD : S.ned[p]), key = (p, c) => { if (c === 0) return 5 - mine(p) / 64; // mine: a face of a hull gives its paper for a stick across
      if (S.unit && rk.hub[p] === S.unit) return 1e6; const h = rk.setOf[rk.ring[p]], b = c === 4 ? far : W.base[h]; return 10 + b * 100 + (c === 4 || W.ring[p] > b + FBF.grown.PACE.from ? 20 : 0) + (later(S, p) ? 0 : 10) + c; };
    for (let p = kd === 1 ? nS : 0, m = kd === 0 ? nS : S.mrk.length; p < m; p++) { const own = fits(S, p); if (own && !(gives && mine(p) + 1 < S.top[kd] && !(S.heavy && kd === 0 && S.ned[p] === FBF.grown.SPARE))) continue; const c = own ? 0 : lv[p] === OWN ? 3 : rk.setOf[rk.ring[p]] === cab ? (S.down && lv[p] === NOW ? 4 : 2) : 1; if (!own && c < (gives ? 1 : 3)) continue; const y = key(p, c); if (p === S.held || y < bs || (y === bs && S.far[p] < bf - 0.01) || !there(S, p) || (kd >= 0 && !returns(S, p))) continue;
      midOf(S, p); const ot = o[0] < mid !== S.lastL ? 1 : 0, d = (o[0] - at[0]) * (o[0] - at[0]) + (o[1] - at[1]) * (o[1] - at[1]) + (o[2] - at[2]) * (o[2] - at[2]);
      if (y > bs || S.far[p] > bf + 0.01 || ot > bo || (ot === bo && d < bd)) { best = p; bs = y; bf = S.far[p]; bd = d; bo = ot; S.src = own ? (S.ned[p] === 0 ? 2 : p < nS ? (S.ned[p] < LIFT ? 6 : 1) : mine(p) < LIFT ? 5 : 7) : c; } }
    if (best < 0) return -1; midOf(S, best); S.lastL = o[0] < mid; if (best < nS) { const q = paperOn(S, best); if (q >= 0) return q; } return best;
  }
  function gather(S, p) { // build 207: does she take a part off now, and which. A repair that lacks parts, or a plane on its way down to a smaller form: first she builds what her load allows (p). Then she takes parts until her load
    // holds what the core still lacks of a kind, up to a full load, and carries them to the repair (Tony, 2026-12-11: "The parts will be transfered from good wingtip to broken wing"). On the way down, what is left comes off when nothing waits for parts
    if (p >= 0 && !S.haul) return -1; const L = SP.load, a = Math.min(L.sticks, S.core[0]), b = Math.min(L.paper, S.core[1]); let q = -1;
    if (a > S.sticks && (S.down || S.wait[0])) q = nextOff(S, 0); if (q < 0 && b > S.paper && (S.down || S.wait[1])) q = nextOff(S, 1); if (q < 0 && p < 0 && S.down) q = nextOff(S, -1);
    return q;
  }
  function sent(S, p) { // she sent part p: it is owed no more, and beyond the start plane its twin is owed now
    const rk = S.rk;
    if (S.ow > 0 && S.owed[0] === p) { S.owed.copyWithin(0, 1, S.ow); S.ow--; return; }
    const W = ord(S), even = S.St.forms > 1 && engines(S.form) % 2 === 0, t = rk.hub[p] ? -1 : W.mirror[p]; if (t >= 0 && W.ring[p] > 0 && (even || rk.side[p] !== 0) && fits(S, t) && S.ow < OW) { if (S.ow === 0) { midOf(S, p); S.lastB = S.mid[0] < W.mid; } S.owed[S.ow++] = t; } // (build 205: with an even count of engines, about that plane's own middle)
  }
  const stepsOf = (S, sec) => Math.max(1, Math.round(sec * T.rate / S.swift)); // (swift, build 214: how many times as fast as in the air she works now)
  function ready(S, k) { S.free = Math.max(S.free, k); S.now = 2; } // build 214: she stands ready with the next part
  function store(S) { // the joint where she takes a new load: the nearest engine (Tony, 2026-12-11), or -1 with no joint on the plane. A wreck that lost every engine has its load where an engine of her form belongs, at the joint that stands nearest to that place. Up to build 289 she took none there, so
    // she stopped for good once her 20 sticks were built in, with the inventory full (Tony, 2026-12-27: "the spider was waiting idle with no engine till I did speed build, sitting on rhe ground in a wreck.")
    const St = S.St, P = St.pos, far = (i, a, b, c) => Math.hypot(P[i * 4] - a, P[i * 4 + 1] - b, P[i * 4 + 2] - c); let e = -1, m = Infinity; for (const j of S.eng) if (!offJ(S, j)) { const d = far(j, S.at[0], S.at[1], S.at[2]); if (d < m) { m = d; e = j; } } if (e >= 0) return e;
    for (const j of S.eng) if ((St.fmJ[j] >> S.form) & 1) for (let i = 0; i < St.n; i++) if (!offJ(S, i)) { const d = far(i, P[j * 4], P[j * 4 + 1], P[j * 4 + 2]); if (d < m) { m = d; e = i; } } return e;
  }
  function plan(S, Sx, I, k, flying) { // once for each drawn frame's answer. k: the newest step that the CPU recorded. She sends the parts whose work ends within the next AHEAD steps, each at its own step
    sync(S, Sx);
    if (!flying || !I.live || k + 1 < S.hold) { if (S.free < k) S.free = k; S.now = 0; S.nx = 0; S.unfit = 0; S.bent = 0; if (S.pk && S.form0 === 0) S.form = Math.min(ownForm(S.pk.form), S.St.forms - 1); return; } // only in a cruise (no part is built in a throw's crash), and never in a replay: the log holds her parts
    S.k = k; S.nx = 0; if (inv(S)) avail(S, I); // build 204
    if (S.slide && S.slide.work(S, Sx, I, k)) return; // build 292: a whole body comes or goes in one move (proc/slide.js)
    const sup = k < S.until, St = S.St, nS = St.nS, P = St.pos;
    if (S.now === 0 && !S.gild && S.free < k) S.free = k; // she was at rest: a part that she begins now takes its time from now. At work or on a way, her time runs from the end of her last part
    if (S.gap) { S.free = Math.max(S.free, k) + GAP; S.gap = false; } // build 205: something broke since her last read (sync)
    if (S.swap >= 0 && (Sx.step >= S.swapAt || k - S.swapAt > SWAP) && can(S, S.swap) !== 1) S.swap = -1; // build 207: the read shows that the new stick does not fit there yet (or no read came): she goes on
    for (let guard = 0; guard < 2 * AHEAD; guard++) {
      const quick = sup || S.back, own = job(S, I, k, sup); if (own === -2) { if (S.free < k) S.free = k; S.now = 2; return; } const jb = own >= 0, p = jb ? own : pick(S, quick || S.rush, S.back ? S.reach : null), fast0 = quick || (S.rush && !jb); // build 231: the parts of the chunk that her webs hold come before all other work, as soon as they fit. Build 158: after Home she builds back to the last size at the super build's pace, and she looks at that size's parts alone
      if (!jb) {
      if (S.next >= 0 && S.stand) return ready(S, k);
      if (S.next >= 0 && S.slide && S.slide.begin(S, Sx, I, k)) return ready(S, k); // build 292
      if (S.drop > 0 && S.pk && S.pk.rank > S.drop) { const s = Math.max(S.free, k + 1); if (s <= k + AHEAD && FBF.inputs.insert(I, s, 18, S.drop, 0, 0)) { S.cap = S.drop; S.capAt = s; S.drop = 0; continue; } } // build 224: the player's count goes down to the engines that stand
      if (S.next >= 0) { // build 205: another form from here on, into the log
        const s = Math.max(S.free, k + 1); if (s > k + AHEAD) { S.now = 2; return; } if (!FBF.inputs.insert(I, s, 15, S.next, 0, 0)) return; if (S.sized) { S.cause = S.sized; const e = engines(S.next); if (S.pk && S.form0 === 0 && e < S.pk.rank && FBF.inputs.insert(I, s, 18, e, 0, 0)) { S.cap = e; S.capAt = s; } } // (build 222: a plane that sized down for want of parts takes the player's count with it. From that step on the count is the player's again)
        if (isLong(S.next) !== isLong(S.form)) { S.scrap[0] = 0; S.scrap[1] = 0; if (!isLong(S.next)) { S.av[0] = S.full[0]; S.av[1] = S.full[1]; } } // build 223: the wing gets longer than her rank's, or it has that size again and the inventory is open
        S.form = S.next; S.next = -1; S.pop = 0; S.ow = 0; S.pay = false; S.haul = false; continue;
      }
      const less = S.down || S.wait[0] + S.wait[1] > 0; let q = S.pay || (S.pop > 0 && !S.off && p >= 0 && credit(S, p)) ? -1 : less ? gather(S, p) : toTake(S); S.haul = less && q >= 0; // a twin that she owes and the rest of a pop come first
      if (less && q < 0 && p < 0 && !S.pay && !S.down) q = toTake(S); // build 222: a repair that waits for parts that nothing gives does not hold up what leaves (the cabin of a plane that is too lean)
      if (S.stand && (p >= 0 || q >= 0 || (S.lack && (!inv(S) || (S.lackS && S.av[0] > 0) || (S.lackP && S.av[1] > 0))))) return ready(S, k);
      if (q >= 0) { // build 205: a part that her form does not have, in pops
        const sw = q >= nS && S.ned[q] === STIFF && S.swaps > 0 && S.av[0] > 0 && fits(S, q) && S.mrk[q] === 0; // build 222: a face of a hull gives its paper for a stick across, in one step (the step's build of a stick across takes the paper off)
        midOf(S, q); const inPop = S.off && S.pop > 0 && !sw, s = Math.max(S.free + stepsOf(S, Math.hypot(S.mid[0] - S.at[0], S.mid[1] - S.at[1], S.mid[2] - S.at[2]) / (fast0 || inPop ? SP.superBuild.speed : SP.speed) + (sw && !fast0 ? SP.stick : SP.superBuild.fix)), k + 1);
        if (s > k + AHEAD) { S.now = 2; if (!sw && !quick && s <= k + LOOK) S.nx = -1 - q; return; }
        if (sw) { const q5 = nS + St.nQ + 2 * (q - nS) + alongOf(St, q - nS); const v = S.vane[q - nS]; if (!FBF.inputs.insert(I, s, 7, q5, 4, v)) return; if (v) S.fe[v] += FBF.loot.SQUARE; S.vane[q - nS] = 0; put(S, 0, -1); put(S, 1, 1); if (S.sticks > 0) S.sticks--; if (S.paper < SP.load.paper) S.paper++;
          if (S.qn < QN) { S.qs[S.qn] = s; S.qp[S.qn] = q5; S.qn++; } apply(S, q5); S.free = s; S.at[0] = S.mid[0]; S.at[1] = S.mid[1]; S.at[2] = S.mid[2]; S.built++; S.now = 2; S.off = false; S.pop = 0; continue; }
        const y = inv(S) && !S.back ? backs(S, q) : 0, v = y === 2 ? S.vane[q - nS] : 0; if (!FBF.inputs.insert(I, s, 8, q, y, v)) return; if (v) S.fe[v] += FBF.loot.SQUARE; // (build 204: a part goes back into the inventory; build 205: not on the way back to the last size, whose parts are free; build 207: a cracked stick and a torn-off square too)
        if (y) put(S, y - 1, 1); if (y === 1 && S.sticks < SP.load.sticks) S.sticks++; else if (y === 2 && S.paper < SP.load.paper) S.paper++; if (S.qn < QN) { S.qs[S.qn] = s; S.qp[S.qn] = -1 - q; S.qn++; }
        S.twin = ord(S).mirror[q]; takeOff(S, q); S.free = s; S.at[0] = S.mid[0]; S.at[1] = S.mid[1]; S.at[2] = S.mid[2]; S.took++; S.now = 2; S.pop = inPop ? S.pop - 1 : POP - 1; S.off = true; continue;
      }
      if (S.off) { S.off = false; S.pop = 0; }
      if (S.back && p < 0) { S.back = false; continue; } // the plane has its last size again: the next part comes at her own pace, from her load
      if (p < 0) {
        if (!S.lack || (inv(S) && !(S.lackS && S.av[0] > 0) && !(S.lackP && S.av[1] > 0))) { const w = dress(S, I, k); S.now = 0; S.gild = w > 0; if (w === 1) continue; return; } // nothing to do (build 262: but to dress the plane in feathers), or (build 204) nothing in the inventory for it
        const e = store(S); if (e < 0) { S.now = 0; return; } const ed = Math.hypot(P[e * 4] - S.at[0], P[e * 4 + 1] - S.at[1], P[e * 4 + 2] - S.at[2]);
        const s = S.free + stepsOf(S, ed / SP.speed); if (s > k + AHEAD) { S.now = 1; return; } // on her way to the nearest engine
        S.free = s; S.at[0] = P[e * 4]; S.at[1] = P[e * 4 + 1]; S.at[2] = P[e * 4 + 2]; load(S); S.loads++;
        continue;
      }
      }
      S.gild = false;
      if (S.cc[p] === 4) { // build 189 (Tony's A of 2026-12-17, 16:39): a damaged stick that stands too far off its design to glue comes off, and the paper glued on it first (a square with an edge
        // on it that is not peeled: the step's take refuses a stick with paper on it). Each take costs her the walk and the part's own work, and no load. Once a joint has no built stick left the
        // pieces' search takes it out of the step, and her order brings it back at its design's place with the stick that it joins by (a stick that brings a joint)
        const on = paperOn(S, p), d = on >= 0 ? on : p;
        midOf(S, d);
        const s = Math.max(S.free + stepsOf(S, Math.hypot(S.mid[0] - S.at[0], S.mid[1] - S.at[1], S.mid[2] - S.at[2]) / (fast0 ? SP.superBuild.speed : SP.speed * (jb ? SP.web.run : 1)) + (fast0 ? SP.superBuild.fix : jb ? SP.web.glue : d < nS ? SP.stick : SP.patch)), k + 1);
        if (s > k + AHEAD) { S.now = 2; if (!quick && s <= k + LOOK) S.nx = -1 - d; return; } // at work on it
        const y = inv(S) && !S.back ? backs(S, d) : 0, v = y === 2 ? S.vane[d - nS] : 0; if (!FBF.inputs.insert(I, s, 8, d, y, v)) return; if (v) S.fe[v] += FBF.loot.SQUARE; if (y) put(S, y - 1, 1);
        if (S.qn < QN) { S.qs[S.qn] = s; S.qp[S.qn] = -1 - d; S.qn++; }
        if (d === p) { S.swap = p; S.swapAt = s; } takeOff(S, d); S.free = s; S.at[0] = S.mid[0]; S.at[1] = S.mid[1]; S.at[2] = S.mid[2]; S.took++; S.now = 2;
        continue;
      }
      const pop = !jb && credit(S, p), inPop = pop && S.pop > 0, fast = fast0 || inPop; // build 169: a modification's part comes in a pop: the first after her walk, the rest at the super build's pace, with no walk for a load
      midOf(S, p);
      const c = can(S, p), walk = Math.hypot(S.mid[0] - S.at[0], S.mid[1] - S.at[1], S.mid[2] - S.at[2]) / (fast ? SP.superBuild.speed : SP.speed * (jb ? SP.web.run : 1)), fix = fast || pop ? SP.superBuild.fix : jb ? SP.web.glue : p < nS ? SP.stick : SP.patch;
      const s = Math.max(S.free + stepsOf(S, walk + fix), k + 1);
      if (s > k + AHEAD) { S.now = 2; if (c !== 5 && !quick && s <= k + LOOK) S.nx = p + 1; return; } // at work on it: it joins the log in a later frame. nx (build 240): the part that comes next, for the auto trim: p + 1 a part that she builds, -1 - p one that she takes off, 0 none within LOOK steps, or a run of the super build, where a part goes on in each step
      const acr = c === 5, q5 = acr ? nS + St.nQ + 2 * (p - nS) + alongOf(St, p - nS) : p, y = inv(S) && !S.back ? (acr ? 1 : c < 3 ? c : 0) : 0, b = y === 2 && backs(S, p) === 1 ? 1 : 0, v = y === 2 ? FBF.loot.best(S.fe, twinVane(S, p), 1, S.lastV) : 0; // (v, build 262: the feather that it is made of, before any paper) build 204: what the part takes out of the inventory. Build 221: paper on a square with a stick across brings that stick back (y 3)
      if (!FBF.inputs.insert(I, s, 7, q5, b ? 3 : y, v)) return; if (v) S.fe[v] -= FBF.loot.SQUARE; if (p >= nS) S.vane[p - nS] = v; // the part, at the step where her work on it ends
      if (y) put(S, y - 1, -1); if (b) put(S, 0, 1);
      if (S.qn < QN) { S.qs[S.qn] = s; S.qp[S.qn] = q5; S.qv[S.qn] = v; S.qn++; }
      if (p < nS && (S.mrk[p] & 64) === 0 && S.tries[p] < 255) S.tries[p]++;
      if (p === S.swap) S.swap = -1; if (!acr && !jb) sent(S, p); apply(S, q5); S.free = s; S.at[0] = S.mid[0]; S.at[1] = S.mid[1]; S.at[2] = S.mid[2]; S.built++; S.now = 2;
      if (pop) S.pop = inPop ? S.pop - 1 : POP - 1; else S.pop = 0;
      if (!fast && !pop && !(jb && S.reel)) { if (c === 1 || acr) S.sticks--; else if (c === 2) S.paper--; } // (build 239: at a segment, while the float carries the plane, she takes each part from the inventory with no walk for a load)
    }
  }
  const twinVane = (S, p) => { const t = ord(S).mirror[p]; return t >= S.St.nS && S.mrk[t] === 0 ? S.vane[t - S.St.nS] : 0; }; // build 262: what the square on the other side of the plane is made of
  function tips(S) { // build 262: the squares of the wing and of the tail in her form, from the tips in, each beside its twin: the plane's own primaries first
    if (S.tipsForm === S.form) return S.tips; const St = S.St, nS = St.nS, L = FBF.grown.lift(St), W = ord(S), far = (s) => Math.round(1e4 * Math.abs(L.x[s])), l = []; for (let s = 0; s < St.nQ; s++) if (L.w[s] > 0 && fits(S, nS + s)) l.push(s);
    const lead = (s) => { const t = W.mirror[nS + s] - nS; return t >= 0 ? Math.min(s, t) : s; }; l.sort((a, b) => far(b) - far(a) || L.y[b] - L.y[a] || lead(a) - lead(b) || a - b); S.tips = Int32Array.from(l); S.tipsForm = S.form; return S.tips; }
  function dress(S, I, k) { // build 262 (Tony, 2026-12-26: "I'll put you in charge of loot feather color and performance on the plane."): with nothing else to do she puts a feather square in the place of a paper one, in one step, so the wing never has a hole, and the paper goes back on board. Both sides get the same kind. 1: she sent one, 2: she is at work on one, 0: there is none to do
    if (!inv(S) || S.back || S.stand || S.reel || FBF.loot.squares(S.fe) === 0) return 0; const St = S.St, nS = St.nS, SQ = FBF.loot.SQUARE; let p = -1, v = 0;
    for (const s of tips(S)) { if (S.mrk[nS + s] !== 0 || S.vane[s] !== 0 || S.poff[s] !== 0 || nS + s === S.held || !framed(S, nS + s)) continue; const t = twinVane(S, nS + s); if (t > 0 && S.fe[t] < SQ) continue; v = FBF.loot.best(S.fe, t, 2, S.lastV); if (v > 0) { p = nS + s; break; } } // (a pair at a time: one whose twin has a kind that is out waits for more of it)
    if (p < 0) return 0; midOf(S, p); const s = Math.max(S.free + stepsOf(S, Math.hypot(S.mid[0] - S.at[0], S.mid[1] - S.at[1], S.mid[2] - S.at[2]) / SP.speed + SP.patch), k + 1); if (s > k + AHEAD) return 2;
    if (!FBF.inputs.insert(I, s, 7, p, 5, v)) return 2; S.fe[v] -= SQ; S.lastV = v; S.vane[p - nS] = v; if (S.qn < QN) { S.qs[S.qn] = s; S.qp[S.qn] = p; S.qv[S.qn] = v; S.qn++; } S.free = s; S.at[0] = S.mid[0]; S.at[1] = S.mid[1]; S.at[2] = S.mid[2]; S.built++; return 1;
  }
  function job(S, I, k, sup) { // build 231 (proc/webs.js): her work on a chunk that hangs on too few joints, or that is bent. The next of its parts that she can work on, the sticks between the chunk and the plane first, then its other sticks, then their paper, the nearest first; -1: no chunk, or nothing that she can do for it now; -2 (build 239): she stands at the segment that her webs pull into its shape
    const W = S.wb, X = FBF.webs, St = S.St, nS = St.nS, at = S.at, o = S.mid, kind = S.reel ? 1 : sup ? 2 : 0; if (S.back || (!S.reel && !X.loose(W, I, k + 1))) return -1; // (near the ground too, before the float holds the plane: a mend of what stands puts no new leg under it)
    if (W.on && W.kind !== kind && !(kind === 1 && W.kind === 2) && !X.end(W, S, I, k + 1, false)) return -1; if (W.way !== kind) { W.way = kind; W.pick.fill(0); W.seen = -1; } // in the air one chunk at a time, in a super build there the whole plane at once, and while the float carries the plane one segment after the other, from the fuselage out (build 239), and then what is left at once
    for (let t = 0; t < 8; t++) {
      if (!W.on) { if (W.seen === S.ver && k < W.again) return -1; W.seen = S.ver; W.again = Infinity; let kd = kind; if (kd === 0 ? !X.find(W, S, k) : (kd === 2 || !X.next(W, S, k)) && ((kd = 2), !X.any(W, S))) return -1; if (!X.begin(W, S, I, k + 1, kd)) return -1; W.seen = -1; if (kd === 1) goes(S, k); }
      X.parts(W, S); X.came(W, k); if (W.left < W.was || (W.free && W.off < W.offw)) W.last = k; W.was = W.left; W.offw = W.off;
      if (W.seen !== S.ver && kind === 1 && W.kind === 2) { W.seen = S.ver; if (X.next(W, S, k)) { if (!X.end(W, S, I, k + 1, false) || !X.begin(W, S, I, k + 1, 1)) return -1; W.seen = S.ver; goes(S, k); continue; } } // (what she glued since brought the sound plane to more damage)
      if (W.seen !== S.ver && W.kind === 0) { W.seen = S.ver; const had = W.had; if (X.find(W, S, k) && (W.edge === 0 ? W.hold < X.CATCH || W.bs >= X.OUT : W.bs >= X.OUT && (W.size > 2 * W.mine || (W.hold < X.FIRST && had >= X.FIRST && W.size > W.mine)))) { if (!X.end(W, S, I, k + 1, false) || !X.begin(W, S, I, k + 1, 0)) return -1; W.seen = S.ver; continue; } } // once glue holds this chunk again, the next one that hangs loose comes first, before its cracks that stand in their places. One twice as large that stands out of its place does too, and a larger one that fewer than X.FIRST joints hold while more hold this one
      if (W.free) { if (W.off > 0 && !X.slow(W, k)) return -2; if (!X.fix(W, S, I, k + 1)) return -1; } // build 239: the segment goes home, and she stands at it. Then her webs hold it, and she glues each stick that fits
      let b = -1, bd = Infinity, bk = 9;
      for (let i = 0; i < W.ln; i++) { const p = W.list[i], kd = p < nS ? W.inW[p] - 1 : 2; if (kd > bk) continue; const c = p === S.held ? 0 : can(S, p); if (c === 0 || lacks(S, c, p, sup || S.reel)) continue; S.cc[p] = c; midOf(S, p); const d = (o[0] - at[0]) * (o[0] - at[0]) + (o[1] - at[1]) * (o[1] - at[1]) + (o[2] - at[2]) * (o[2] - at[2]); if (kd < bk || d < bd) { b = p; bd = d; bk = kd; } }
      if (b >= 0) return b;
      if (!S.reel && W.off > 0 && k - W.last < X.PULL) return -1; // her webs pull it home, and meanwhile she does other work
      if (!S.reel && W.left > 0 && W.off === 0 && k - W.last < X.LEAVE) return -1; // it is home, and she has no stick for what is left: her webs hold it
      if (!X.end(W, S, I, k + 1, W.left > 0)) return -1;
    }
    return -1;
  }
  function goes(S, k) { // build 239: she walks to the inner edge of the segment that she begins
    const a = S.at, m = S.wb.mid; S.free = Math.max(S.free, k) + stepsOf(S, Math.hypot(m[0] - a[0], m[1] - a[1], m[2] - a[2]) / (SP.speed * SP.web.run)); a[0] = m[0]; a[1] = m[1]; a[2] = m[2]; }
  function ahead(S, Sx) { // build 240 (spec 11.2: "a trim that knows her next part"): the plane as it stands in some steps: { on, c, M, mrk }, as proc/stands.js's Sx has them, with every part that she sent in place, and the part that she works on now when it comes within LOOK steps (nx). The auto trim solves this plane.
    // In a super build a part goes on in each step, and a part's twin right after it, so there the twins that she owes count too: a read often finds a panel on one wing alone, and the trim for that plane bent the wing's strips by 10 degrees each way and acted half a second later, when both panels stood. At her own pace a side stands alone for a second or more, and the trim holds the plane so
    sync(S, Sx); const St = S.St, nS = St.nS, q = { St: St, on: new Uint8Array(St.n), c: new Float64Array(3), M: 0, mrk: S.mrk.slice(), still: Sx.still || 0 }; for (let j = 0; j < St.n; j++) q.on[j] = S.own[j] === 1 && S.gone[j] === 0 ? 1 : 0;
    const add = (p) => { if (p >= q.mrk.length || !can(S, p)) return; q.mrk[p] = 0; if (p < nS) { q.on[St.lnk[p * 4]] = 1; q.on[St.lnk[p * 4 + 1]] = 1; } };
    if (S.k < S.until || S.back) for (let i = 0; i < S.ow; i++) add(S.owed[i]);
    if (S.nx > 0) add(S.nx - 1); else if (S.nx < 0) { const p = -1 - S.nx; q.mrk[p] = p < nS ? q.mrk[p] | 64 : 255; if (p < nS) for (const j of [St.lnk[p * 4], St.lnk[p * 4 + 1]]) { let any = false; for (let e = St.inc[j]; e < St.inc[j + 1] && !any; e++) { const k = St.inc[e] >> 1; any = k < nS && (q.mrk[k] & 64) === 0; } if (!any) q.on[j] = 0; } }
    FBF.stands.middle(q); return q;
  }
  function looks(S, k) { // the steps between two looks, or 0 for none. Build 212: she rests, and only a fresh look at the marks can show her more work at step k: a new stick waits for its two joints to come near enough, or no read shows her last part yet. A stick that comes to fit
    // starts no read of its own, so up to build 211 her copy kept the old mark, and the tail behind a new engine kept a hole for the rest of the flight (proc/main.js's spiderLook)
    if (S.wb.on && S.wb.off > 0) return PULLS; // build 231: her webs pull, and she glues a stick as soon as it fits
    return S.now === 0 && (S.unfit > 0 || (S.qn > 0 && S.qs[S.qn - 1] <= k)) ? REST : 0;
  }
  function charge(S, dt, flying) { if (flying && S.charge < 1) S.charge = Math.min(1, S.charge + dt / SP.superBuild.charge); } // the super build charges in a cruise, by the flight's own time
  function superBuild(S, k) { // the super build: from step k its run. Build 223: it lasts as long as the parts need up to the player's rank and its longest wing, at a part a step and a tenth more, and SP.superBuild.run at the least. So an engine that the player asked for does not stay half finished
    if (S.charge < 1) return false; S.charge = 0; let n = 0; if (S.pk && S.form0 === 0 && S.St.longs) { const St = S.St, E = rankOf(S), R = 2 * (E - 1), L = FBF.grow.longest(E); for (let p = 0; p < S.mrk.length; p++) { const r = (St.fmP[p] >> R) & 1, l = L < 0 ? r : (St.fmP[p] >> L) & 1; n += (r !== (stands(S, p) ? 1 : 0) ? 1 : 0) + (r !== l ? 1 : 0); } }
    S.until = k + Math.max(Math.round(SP.superBuild.run * T.rate), Math.ceil(1.1 * n) + T.rate); return true; }
  const setName = (S, e) => (e < 0 ? 'a whole plane' : e === S.rk.sets - 1 ? 'the cabin' : 'engine ' + (e + 1));
  const one = (b) => (b & (b - 1)) === 0; // is one hull in the bits b
  function setsName(b) { const l = []; for (let h = 0; h < 16; h++) if ((b >> h) & 1) l.push(h + 1); return l.length === 1 ? 'engine ' + l[0] : l.length === 2 ? 'engines ' + l[0] + ' and ' + l[1] : l[l.length - 1] - l[0] === l.length - 1 ? 'engines ' + l[0] + ' to ' + l[l.length - 1] : 'engines ' + l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1]; } // build 220: the engines of the hulls in the bits b
  function doing(S) { // build 207: what she does with the plane's form, for the counters and the status line, or '': an engine that comes down, a repair that takes its parts from the plane, a set that goes up
    return S.back ? 'back to its last size' : S.reef > 0 ? 'the wing and the tail grow' : S.reef < 0 && S.down ? 'the long wing gets shorter' : S.down ? (S.src === 4 ? 'the cabin comes down' : setsName(S.goes) + (one(S.goes) ? ' comes down' : ' come down')) : S.haul ? (S.src === 2 ? 'the cabin gives parts' : S.src === 5 ? 'the coverings give paper' : S.src === 6 ? 'the tail\'s braces give sticks' : S.src === 7 ? 'the wing gives paper' : 'the wing\'s ends give parts') : S.rise ? setsName(S.rise) + (one(S.rise) ? ' goes up' : ' go up') : S.cause && S.off ? 'the cabin comes down' : S.up ? setName(S, S.up) + ' goes up' : '';
  }
  function waits(S) { // build 204: what she puts up (build 207: or takes down), or what the next set still waits for
    if (S.back) return ''; const d = doing(S), n = S.set || S.offer; if (d && S.cause && (S.down || S.off)) return (S.cause === 2 ? ' Too little paper to fly level: ' : ' Too few sticks for a repair: ') + d + '.'; if (d) return ' ' + d[0].toUpperCase() + d.slice(1) + '.'; if (!n) return ''; if (S.offer && S.ready) return ' She has the parts for ' + setName(S, n) + '. Promote the plane, and she builds it.';
    const w = list(S.need[0] - S.full[0], S.need[1] - S.full[1], n === S.offer || S.set > 0 && n < S.rk.sets - 1 ? least(S, n + 1) - S.pk.bands : 0); return w ? ' For ' + setName(S, n) + ' she needs ' + w + ' more.' : '';
  }
  function list(a, b, c) { const w = []; if (a > 0) w.push(a + (a === 1 ? ' stick' : ' sticks')); if (b > 0) w.push(b + ' paper'); if (c > 0) w.push(c + (c === 1 ? ' band' : ' bands')); return w.length > 2 ? w[0] + ', ' + w[1] + ' and ' + w[2] : w.join(' and '); } // build 224: sticks, paper and bands in words
  function words(S, r, go) { // build 224 (Tony, 2026-12-24, 17:12: "The parts counters are kind of confusing wor what the fraction means sometimes."): one line under the counters, which show what is on board alone: what she does now, or what is missing and for what. r: the player's count, go: may it go one higher (may's answer, with S.ask)
    const d = doing(S), cap = (t) => t[0].toUpperCase() + t.slice(1), tie = (t) => t.replace(/(\d) /g, '$1\u00a0'); if (d) // (tie: a number stays on one line with its unit)
      return cap(d); if (S.all) return '';
    if (S.set < 0 || S.set === S.rk.sets - 1) { const w = list(S.need[0] - S.full[0], S.need[1] - S.full[1], 0); if (w) return (S.set < 0 ? 'The plane' : 'The cabin') + ' needs\n' + tie(w); }
    if (S.set > 0 && S.set < S.rk.sets - 1) { const w = list(S.need[0] - S.full[0], S.need[1] - S.full[1], least(S, S.set + 1) - S.pk.bands); if (w) return 'Engine ' + (S.set + 1) + ' needs\n' + tie(w); } // an engine of the player's count that waits
    if (r >= ranks(S.St)) return ''; return 'Engine ' + (r + 1) + (go ? ' is ready' : ' needs\n' + tie(list(S.ask[0], S.ask[1], S.ask[2])));
  }
  const WANT = [0, 0, 0]; let spare = null;
  function wants(S, r) { // what the next thing takes, whole: sticks, squares and bands (render/dials.js's lines on the right margin; Tony, 2026-12-26: "I should have a feel of the surplus more than a number."). First what the player's own count still waits for (the plane, an engine, the cabin), then the engine after it. A plane that can get no more engines: a spare set of the parts that stand. r: the player's count; may(S, r + 1) was asked before (S.cost)
    const W = WANT, waits = S.set < 0 || S.set === S.rk.sets - 1 || (S.set > 0 && S.set < S.rk.sets - 1); W[0] = W[1] = W[2] = 0; if (S.all || !S.pk) return W;
    if (waits && (S.need[0] > S.full[0] || S.need[1] > S.full[1] || (S.set > 0 && S.set < S.rk.sets - 1 && least(S, S.set + 1) > S.pk.bands))) { W[0] = S.need[0]; W[1] = S.need[1]; W[2] = S.set > 0 && S.set < S.rk.sets - 1 ? least(S, S.set + 1) : 0; return W; }
    if (r < ranks(S.St)) { W[0] = S.cost[0]; W[1] = S.cost[1]; W[2] = S.cost[2]; } if (W[0] + W[1] > 0) return W;
    if (!spare || spare.S !== S || spare.form !== S.form) { const n = [0, 0], St = S.St; for (let p = 0; p < St.fmP.length; p++) if ((St.fmP[p] >> S.form) & 1) n[p < St.nS ? 0 : 1]++; spare = { S: S, form: S.form, n: n }; } W[0] = spare.n[0]; W[1] = spare.n[1]; return W;
  }
  function say(S, k) { // her line for the status: what she does, her load and the parts that wait
    const what = k < S.until ? 'super builds' : S.back ? 'builds back to the last size' : S.lies ? 'mends the plane as it lies, and then her crane turns it over' : S.wb.on ? (S.wb.kind === 1 ? 'straightens the plane from the fuselage out' : 'webs a part that hangs loose, and glues it') : S.now === 2 ? (S.off ? 'takes parts off' : S.pop > 0 ? 'pops parts on' : 'builds') : S.now === 1 ? 'fetches a load' : S.reel && S.unfit > 0 ? 'pulls the plane into its shape with her webs' : 'rests';
    return 'The spider ' + what + ': ' + S.built + ' parts built, ' + S.left + ' in reach, ' + S.sticks + ' sticks and ' + S.paper + ' paper on her.' + (S.bent > 0 && !S.reel ? ' ' + S.bent + (S.bent > 1 ? ' sticks are' : ' stick is') + ' bent too far to glue. Her webs pull one part after the other home.' : '') + (S.pk && (inv(S) || S.up || S.rise || S.down) ? waits(S) : '');
  }
  return { turned: turned, GAP: GAP, make: make, reset: reset, plan: plan, pick: pick, can: can, apply: apply, sync: sync, charge: charge, superBuild: superBuild, say: say, midOf: midOf, held: held, ahead: ahead, AHEAD: AHEAD, LOOK: LOOK, sent: sent, toTake: toTake, nextOff: nextOff, POP: POP, WAIT: WAIT, SMALL: SMALL, gates: gates, tilt: tilt, ranks: ranks, rankOf: rankOf, doing: doing, setsName: setsName, setName: setName, may: may, least: least, words: words, wants: wants, BANDS: BANDS, engines: engines, looks: looks, webbing: webbing, STRANDS: STRANDS };
})();
