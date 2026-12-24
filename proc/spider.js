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
// and 21:37: "Stuff inside the camera view isn't meant to vanish."). While the float carries the plane (S.reel; proc/float.js's reels) her webs pull what is bent and what broke off back to its place (PHYS.reel; particle/frame.wgsl's airL), and every joint in the step counts as the plane's (sync). A damaged stick that
// stands too far off its design waits, and she glues it once it fits. Nothing comes off first, and no lost part leaves in view. In the air a bent part that hangs on such sticks alone stays on too (stays).
// The ranks (build 219; Tony, 2026-12-23, 21:30: "The plane should pause building, fully built, cab on, with with each stage,  The player chooses to promote the plane or demote the plane. The cabin is only built at the selected rank. So a player can go straight for 3 or 5 engines at start, and not build/remove
// intermediate cabins on the way."): the rank is the count of engines that the player wants (Wn.pk.rank, an input of kind 18). She works toward the rank's own form, with its cabin, and stops there. On the way up she goes from engine to engine with no cabin (the forms of an odd number), and each engine still waits for its parts
// (08:22: "never leaves it half finished"). On the way down the cabin comes off first, then the engines from the outside in, and then the rank's cabin goes on. The bands hold no engine up any more, since the player decides (up to build 218 each further engine waited for the bands of continuous flight). What the next rank takes shows
// while the plane stands whole at its own (S.offer). After a loss she goes back up to the rank by herself, once the parts are there.
// A super build takes its parts from the inventory too, with no walks for loads. The way back to the last size after Home stays free (Tony, 2026-12-15). With no inventory (S.pk null: the lab, the tests) parts
// are free, every set is open, and the forms go on to the last.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.spider = (function () {
  'use strict';
  const T = FBF.TIME, SP = FBF.PHYS.spider, NONE = 0xFFFFFFFF, OFF = 128; // OFF (build 189): test/cpu_step.js's offs, particle/frame.wgsl's B_OFF
  const AHEAD = 16; // steps past the newest recorded step up to which she sends her parts. Claude's number: the steps of the frames whose answers are still out (kmax a frame, a few frames), so no part waits for a frame
  const OW = 16; // the twins that she can owe
  const QN = 256; // the parts that she sent and no read shows yet, at the most: in a super build a part a step, over the steps between two reads
  const STRANDS = 48, STRAND = 0.12; // build 218: the strands of her webs that the picture shows at the most, and how long one is in the design (m). Claude's numbers
  const SMALL = 4; // build 218: joints: in the air she may replace a bent stick when no more than this many hang on it. Claude's number: about a bay
  const SWAP = 120; // build 207: steps after a bent stick came off in which its read must show whether the new stick fits. Claude's number
  const GAP = 8; // build 205: the steps with no part of hers after a stick snaps or severs: the pieces' search ends within them (test/cpu_step.js's searchStep: four rounds a step, and each part starts it again). In a speed build, with a part in every step, a part that broke off would keep the plane's label until the run ends. Claude's number
  const POP = 5; // build 169: the parts of a pop (Tony: "it's more like 5 repairs really fast")
  const inv = (S) => (S.all ? null : S.pk); // the inventory that her parts come from, or null for free parts: with none (the lab, the tests), or (build 206, Tony, 2026-12-22, 16:10: "Put a setting in to toggle part count limits") with the part limits off (S.all)
  const engines = FBF.grow.engines; // build 205: the engines of form f
  function make(St, rk, built) { // rk: the growth's ranks (proc/grown.js); built: the joints of home's image (or none for the whole plane), for her seat
    const n = St.n, m = St.nS + St.nQ, P = St.pos, eng = []; for (const fr of St.props || []) for (const j of fr) eng.push(j);
    let seat = -1; for (let i = 0; i < n; i++) if ((!built || built[i]) && Math.abs(P[i * 4]) < 0.03 && (seat < 0 || P[i * 4 + 1] < P[seat * 4 + 1])) seat = i; // her seat: the rearmost joint on the plane's middle line (build 94's tailSpot)
    const alts = []; for (let p = 0; p < m; p++) if (rk.alt && rk.alt[p]) alts.push(p); alts.sort((a, b) => rk.away[b] - rk.away[a] || a - b);
    return { St: St, rk: rk, eng: eng, seat: Math.max(0, seat), at: new Float64Array(3), mid: new Float64Array(3), free: 0, sticks: 0, paper: 0, mrk: new Uint32Array(m), poff: new Uint8Array(St.nQ), gone: new Uint8Array(n), on: new Uint8Array(n), own: new Uint8Array(n), ver: -1,
      qs: new Int32Array(QN), qp: new Int32Array(QN), qn: 0, tries: new Uint8Array(m), cc: new Uint8Array(m), hold: 0, charge: 1, until: -1, built: 0, loads: 0, lack: false, left: 0, owed: new Int32Array(OW), ow: 0, pay: false, now: 0, reach: new Uint8Array(m), back: false, pop: 0, took: 0, pk: null, carry: null, av: [0, 0], open: new Uint8Array(rk.sets || 1), set: 0, up: 0, need: [0, 0, 0], lackS: false, lackP: false,
      form: built ? 0 : St.forms - 1, form0: built ? 0 : St.forms - 1, next: -1, alts: alts, off: false, gap: false, all: false, k: 0, cls: new Uint8Array(m), clsForm: -1, wait: new Uint8Array(2), core: new Int32Array(2), short: 0, top: 0, since: -1, down: false, ground: false, from: 0, haul: false, swap: -1, swapAt: 0, unfit: 0, bent: 0, stand: false, swift: 1, reel: false, hung: false, hang: 0, less: -1, tend: false, offer: 0, ready: false, grp: new Int32Array(n), size: new Int32Array(n), grpVer: -1,
      far: new Float32Array(m), farVer: -1, farForm: -1, dR: new Int16Array(n), dD: new Int16Array(n), dU: new Int16Array(n), dB: Array.from({ length: (rk.last || 0) + 3 }, () => []), lastL: false, src: 0, miss: new Int32Array(258) };
  } // free: the step at which her last part was done. qs, qp: the parts that she sent (step, part; build 169: a take as -1 - part), until a read shows them. pop: the parts left in her pop (build 169), and off (build 205) true while that pop takes parts off. took: her takes. hold: no part of hers joins the log before this step (a test's).
  // charge, until: the super build's charge (0 to 1; build 163, Tony: "start it full", so a new spider has 1) and the step at which its run ends. left: the parts that she could build at her newest look. now: 1 a walk for a load, 2 at work, 0 at rest.
  // Build 204: pk: the player's inventory (null: free parts). carry: the bands that each set needs (0: none). av: the sticks and the squares in the inventory that no sent part takes, her load among them. open: 1 for each
  // set that she may add joints to now. set: the first set that waits, or 0; need: the sticks, the squares and the bands that open it. up: the set that she puts up, or 0. lackS, lackP: a part waits that her load has no stick, or no square, for
  // reach: 1 for each part that was whole on the plane at some time (build 158: the plane's last size). back: she builds back to that size after Home
  // Build 207: cls: what each part is to the plane in her form (proc/grown.js's outer), for clsForm. core: the sticks and the squares that the core lacks. short, since: how many more than the parts on board can give, and from which step on.
  // wait: 1 for each kind that the repair waits for and the inventory does not have. down: an engine comes down, from: its number; ground: the plane is near the ground. haul: she gathers parts from the plane. Build 218: reel: her webs
  // pull (proc/float.js's reels), hung: they did when she made her copy, hang: the joints on lost parts in the step, own: 1 for each joint of the plane itself, bent: the damaged sticks that wait for the webs. grp, size: the groups of joints that sound sticks hold together, and their joints, for the read grpVer. swap, swapAt: the bent stick that she took off last and builds again next, and the step of that take. far: how far out each part stands (outward), for the read farVer and the form farForm
  // stand (build 214): on the ground she waits until the float holds the plane (proc/float.js's waits): what she would do counts as work, and no part joins the log. swift (build 214): how many times as fast as in the air she works and walks now (proc/float.js's pace)
  // Build 219: less: on the way down to a lower rank, the form whose parts she still builds (-1: not on that way). tend: the cabin on the plane is not the rank's own, so she mends it and builds none of it. offer: the set that a promotion would bring (0: none), with its cost in need, and ready: the parts for it are on board
  // Build 205: form: the form that she works toward, form0 the one that a flight with no inventory starts from, next the form that gates finds she should work toward (-1: this one). alts: the modifications' parts, in the order in which they come off. miss: for each ring, the parts of her form that do not stand (from ring 2 on at ring + 2)
  function reset(S, k, mode) { if (mode === 3) S.back = true; else if (!mode) S.back = false; const P = S.St.pos, j = S.seat; // mode (build 158): the step's own (3 home: she builds back to the last size from here; 2 a throw and 4 a set leave that as it is), or none for a new flight and for a flight that went back to a snapshot
    S.form = S.form0 > 0 ? S.form0 : S.pk ? Math.min(S.pk.form, S.St.forms - 1) : mode ? S.form : 0; S.next = -1; S.off = false; S.since = -1; S.down = false; S.from = 0; S.haul = false; S.swap = -1; S.farVer = -1; S.less = -1; S.tend = false; S.offer = 0; S.ready = false; // build 205: the form that she worked toward stays through Home
    S.at[0] = P[j * 4]; S.at[1] = P[j * 4 + 1]; S.at[2] = P[j * 4 + 2]; S.free = k; S.open.fill(0); S.set = 0; S.up = 0; S.av[0] = S.pk ? S.pk.sticks : 0; S.av[1] = S.pk ? S.pk.paper : 0; load(S); S.ver = -1; S.qn = 0; S.tries.fill(0); S.ow = 0; S.pay = false; S.until = -1; S.built = 0; S.loads = 0; S.left = 0; S.now = 0; S.pop = 0; S.took = 0; } // a new flight, or a flight that went back to a snapshot: at her seat, with a full load. The charge stays
  function load(S) { S.sticks = inv(S) ? Math.max(0, Math.min(SP.load.sticks, S.av[0])) : SP.load.sticks; S.paper = inv(S) ? Math.max(0, Math.min(SP.load.paper, S.av[1])) : SP.load.paper; } // a full load; build 204: as the inventory allows
  function avail(S, I) { // build 204: what the inventory holds past the parts that she sent and no step has taken yet (the log's entries that the steps have not read; build 205: with the parts that come back to it), and her load within it
    const P = S.pk; let a = P.sticks, b = P.paper; for (let i = I.read; i < I.n; i++) { const kd = I.v[i * 4], y = I.v[i * 4 + 2], d = kd === 7 ? -1 : kd === 8 ? 1 : 0; if (y === 1) a += d; else if (y === 2) b += d; }
    S.av[0] = a; S.av[1] = b; if (S.sticks > a) S.sticks = Math.max(0, a); if (S.paper > b) S.paper = Math.max(0, b);
  }
  const fits = (S, p) => ((S.St.fmP[p] >> S.form) & 1) !== 0; // build 205: is part p a part of the form that she works toward
  const offJ = (S, j) => S.on[j] !== 1 || S.gone[j] !== 0; // joint j is not on the plane
  function there(S, p) { const St = S.St, nS = St.nS; if (p < nS) return (S.mrk[p] & 64) === 0 && !offJ(S, St.lnk[p * 4]) && !offJ(S, St.lnk[p * 4 + 1]); if (S.mrk[p] === 255) return false; for (let e = 0; e < 4; e++) if (offJ(S, St.sq[(p - nS) * 8 + e])) return false; return true; } // build 205: is part p on the plane, whole or damaged
  const stands = (S, p) => (p < S.St.nS ? (S.mrk[p] & 68) === 0 : S.mrk[p] === 0) && there(S, p); // part p needs no stick and no square (a cracked end takes her glue alone; a part of what broke off is lost, whole or not)
  const bare = (S, p) => (p < S.St.nS ? (S.mrk[p] & 64) !== 0 : S.mrk[p] === 255); // build 219: part p is not built
  const returns = (S, p) => (p < S.St.nS ? (S.mrk[p] & 68) === 0 : (S.mrk[p] & 15) !== 15); // build 207: part p on the plane goes back into the inventory when she takes it off: a stick that did not snap (its glue may be cracked), a square that still holds on
  const WAIT = 240; // build 207: steps (2 s of game time) that a lack lasts before an engine comes down, so a crash comes to its end first. Claude's number
  const LK = new Int32Array(6); // build 207: the sticks and the squares that her form lacks, for the core, the wing's ends and the cabin
  const ranks = (St) => (St.forms + 1) >> 1; // build 219: the ranks: one engine up to all of them
  const rankOf = (S) => { const most = ranks(S.St); return S.pk && S.form0 === 0 ? Math.max(1, Math.min(most, S.pk.rank)) : most; }; // the player's rank. With no player (the lab, the tests) the last one
  function way(f, r) { // build 219: the next form on the way from form f to the rank r's own (2 (r - 1): with its cabin), or -1 there. Up: an engine at a time with no cabin on the way. Down: the cabin first, then straight to the rank's engines, and then its cabin
    const e = engines(f), R = 2 * (r - 1); return f === R ? -1 : e === r ? R : e < r ? f + (f % 2 ? 2 : 1) : f % 2 === 0 ? f - 1 : Math.max(0, R - 1);
  }
  function full(S, f) { for (let p = 0; p < S.mrk.length; p++) if (((S.St.fmP[p] >> f) & 1) && !stands(S, p)) return false; return true; } // build 219: does every part of form f stand on the plane
  const RN = new Int32Array(512), RB = new Int32Array(512), PR = new Int32Array(4); // build 209, price's own: the sticks and the squares that each ring needs, what comes back once a ring stands, and its answer
  function price(S, f, from) { // build 209: what the change to form f takes out of the inventory, into PR: the most sticks and squares that are out at one time, and what is out at the end. From the plane as it stands (from -1), or
    // from the whole plane of a form. She builds ring by ring, and a part comes back once what takes its place stands (proc/grown.js's after). So on the way she needs more than the change costs in the end:
    // the whole cabin stands before the right hull's fuselage gives its parts back
    const St = S.St, rk = S.rk, nS = St.nS; RN.fill(0); RB.fill(0);
    for (let p = 0; p < S.mrk.length; p++) { const fm = St.fmP[p], k = p < nS ? 0 : 1, was = from < 0 ? stands(S, p) : ((fm >> from) & 1) !== 0;
      if ((fm >> f) & 1) { if (!was) RN[rk.ring[p] * 2 + k]++; } else if (from < 0 ? there(S, p) && returns(S, p) : was) RB[rk.after[p] * 2 + k]++; }
    for (let k = 0; k < 2; k++) { let out = -RB[FBF.grown.NOW * 2 + k], top = out; for (let r = 0; r <= rk.last; r++) { out += RN[r * 2 + k]; if (out > top) top = out; out -= RB[r * 2 + k]; } PR[k] = Math.max(0, top); PR[2 + k] = out; }
  }
  function cost(S, f, own) { // build 219: what the next engine takes (form f), and with it the cabin (form own, when f is the rank's last engine; -1: none), into S.need. Are the parts for it on board? The second engine counts alone: its cabin comes next, once its own parts are there (Tony, 2026-12-22, 08:22: "She builds the second engine right away")
    price(S, f, -1); S.need[0] = PR[0]; S.need[1] = PR[1]; if (own >= 0 && f > 1) { const a = PR[2], b = PR[3]; price(S, own, f); S.need[0] = Math.max(S.need[0], a + PR[0]); S.need[1] = Math.max(S.need[1], b + PR[1]); }
    S.need[2] = S.carry ? S.carry[engines(f) - 1] : 0; return !inv(S) || (S.need[0] <= S.av[0] && S.need[1] <= S.av[1]);
  }
  function gates(S) { // build 204: what she may put up, and (build 205) the form that she should work toward (S.next), from her copy of the plane and the inventory. Build 207 (Tony, 2026-12-22, 16:07: "There is nothing
    // to repair the tail with. Take the engine down when it can't be repaired fully with what's on board."): one rule for every damage, on the whole plane. On board are the inventory and every part on the plane that
    // comes back whole. The cabin gives its parts to a repair first (Tony, 2026-12-16: "The covering of the crew box is the lowest priority parts, they are removed first to repair a wing"), then the wing's two ends,
    // and when that is not enough for the core (proc/grown.js's outer) for WAIT steps, she works toward the largest form that the parts on board make whole, so an engine comes down
    // Build 219: the player's rank names the form that she works toward (way). S.need: what the set S.set waits for, or what the next rank takes (S.offer)
    const rk = S.rk, St = S.St, nS = St.nS, pk = inv(S), f0 = S.form, m = S.mrk.length, cab = rk.sets - 1; S.set = 0; S.up = 0; S.next = -1; S.less = -1; S.tend = false; S.offer = 0; S.ready = false; if (!(rk.sets > 1)) return;
    const r = rankOf(S), R = 2 * (r - 1), eng = engines(f0), here = eng === r, to = way(f0, r), t = to < 0 ? f0 : to; S.tend = !here;
    if (S.clsForm !== f0) { S.cls = FBF.grown.outer(St, f0); S.clsForm = f0; } const cl = S.cls, cj = FBF.grown.cabJ(St, f0);
    LK.fill(0); let gs = 0, gp = 0, go = 0, whole = 0, far = 0, xs = 0, xp = 0, top = 0, todo = false, todo2 = false, left = false, bent = false; // top: the highest ring of the parts that her form does not have. gs, gp: what comes back from the parts on the plane that her form does not have (build 209: not from those that wait for the cabin); go: those parts; whole: those of them that no later form takes off (an engine's own), and far the outermost one's set. xs, xp: what comes back from the cabin and the wing's ends. todo: a part of her form is not built that she could build now
    // Build 219: left: a part stands that neither her form nor the next one on the way has. todo2, gone2: as todo and gone, of the parts and the joints that both forms have
    for (let p = 0; p < m; p++) { const fm = St.fmP[p], st = stands(S, p), on = st || there(S, p), k = p < nS ? 0 : 1, rt = on && returns(S, p);
      if (k === 0 && (S.mrk[p] & (64 | OFF)) === OFF && ((fm >> f0) & 1)) bent = true; // build 218
      if ((fm >> f0) & 1) { if (!st) { LK[cl[p] * 2 + k]++; const both = ((fm >> t) & 1) !== 0; if ((!todo || (both && !todo2)) && (k ? S.mrk[p] === 255 : (S.mrk[p] & 64) !== 0) && can(S, p) !== 0) { todo = true; if (both) todo2 = true; } } else if (cl[p]) { if (k) xp++; else xs++; } }
      else if (on) { go++; if (!((fm >> t) & 1)) left = true; if (rk.ring[p] > top) top = rk.ring[p]; if (!rk.alt[p]) { whole++; if (rk.setOf[rk.ring[p]] > far) far = rk.setOf[rk.ring[p]]; } if (rt && rk.after[p] !== rk.crew) { if (k) gp++; else gs++; } } }
    let gone = 0, gone2 = 0, gCab = 0, aCab = 0; for (let j = 0; j < St.n; j++) if ((St.fmJ[j] >> f0) & 1) { const c = cj[j]; aCab += c; if (offJ(S, j)) { if (c) gCab++; else gone++; if ((St.fmJ[j] >> t) & 1) gone2++; } }
    S.core[0] = LK[0]; S.core[1] = LK[1]; S.down = whole > 0 || (S.down && go > 0); S.from = !S.down ? 0 : whole > 0 ? far + 1 : S.from; S.top = top; // on the way down: parts of an engine stand that her form does not have. from: that engine
    if (eng > r) { // build 219, demoted: back at once to a rank whose form still stands whole. Else the cabin comes off (from the form with it at once, and then until nothing of it is left), and then the engines
      if (full(S, R)) { S.next = R; S.since = -1; return; } if (f0 % 2 === 0 || go === 0) { S.next = to; S.since = -1; return; } S.less = Math.max(1, R - 1); }
    const a0 = pk ? S.av[0] + gs : Infinity, a1 = pk ? S.av[1] + gp : Infinity; S.open.fill(1);
    S.short = Math.max(0, LK[0] - a0 - xs, LK[1] - a1 - xp); if (S.short === 0 || f0 === 0) S.since = -1; else if (S.since < 0) S.since = S.k; else if (S.k - S.since >= WAIT) { const f = lower(S, R); if (f >= 0) { S.next = f; S.since = -1; return; } }
    if (aCab > 0) { const c0 = LK[4], c1 = LK[5], lack = Math.max(0, LK[0] + LK[2] + c0 - a0, LK[1] + LK[3] + c1 - a1); S.open[cab] = 2 * gCab <= aCab || (here && gone === 0 && lack <= (aCab > gCab ? SP.load.sticks : 0)) ? 1 : 0; // a cabin that is not there, or that lost more than half of its joints, waits for all of its parts (one that she began goes on while it lacks a load at the most)
      if (here && c0 + c1 > 0) { if (S.open[cab] && lack === 0) { if (gone === 0) S.up = cab; } else { S.set = cab; S.need[0] = LK[0] + LK[2] + c0 - gs; S.need[1] = LK[1] + LK[3] + c1 - gp; S.need[2] = 0; } } }
    if (S.set === 0 && (LK[0] + LK[2] > a0 || LK[1] + LK[3] > a1)) { S.set = -1; S.need[0] = LK[0] + LK[2] - gs; S.need[1] = LK[1] + LK[3] - gp; S.need[2] = 0; } // build 207: what the plane itself still waits for
    if (eng > r || (S.down && eng === r)) return; if (f0 % 2) S.up = eng - 1; // on the way to a form of an odd number she puts its engine up
    if (bent || (eng < r && (f0 % 2 === 0 || S.down) ? gone2 > 0 || todo2 || left : gone > 0 || gCab > 0 || todo || left)) return; // the plane stands whole in her form (a damaged part does not hold the next form up; build 218: a bent one does, so she adds no engine to a crooked plane). Build 219: promoted from a form that is not whole
    // yet (its cabin, or an engine that comes down), she goes on once what both forms have stands
    if (to < 0) { if (r < ranks(St)) { S.offer = eng; S.ready = cost(S, f0 + 1, f0 + 2); } return; } // the player's rank stands whole: she stops here, and this is what the next one takes
    if (to === R) { price(S, R, -1); if (!pk || (PR[0] <= S.av[0] && PR[1] <= S.av[1])) S.next = R; else { S.up = 0; S.set = cab; S.need[0] = PR[0]; S.need[1] = PR[1]; S.need[2] = 0; } return; } // the rank's engines stand: now its cabin, once its parts are there
    if (cost(S, to, to + 1 === R ? R : -1)) { S.next = to; S.up = eng; } else { S.set = eng; S.up = 0; } // the next engine, once its parts are there (with the cabin's, when it is the rank's last one)
  }
  function lower(S, R) { // build 207: the largest form under hers that the parts on board make whole (build 219: of those with a cabin the rank's own alone, R), or the plane with one engine if they make none; -1 when less than half of that form's joints stand (a plane that lost its middle waits for parts, or for the player's restart)
    const St = S.St, nS = St.nS, m = S.mrk.length; for (let f = S.form - 1; f >= 0; f--) { if (f > 0 && f % 2 === 0 && f !== R) continue; const a = [S.av[0], S.av[1]]; let on = 0, all = 0;
      for (let p = 0; p < m; p++) { const k = p < nS ? 0 : 1; if ((St.fmP[p] >> f) & 1) { if (!stands(S, p)) a[k]--; } else if (there(S, p) && returns(S, p)) a[k]++; }
      for (let j = 0; j < St.n; j++) if ((St.fmJ[j] >> f) & 1) { all++; if (!offJ(S, j)) on++; }
      if (2 * on >= all && ((a[0] >= 0 && a[1] >= 0) || f === 0)) return f; }
    return -1;
  }
  const lacks = (S, c, p, fast) => (c === 4 ? inv(S) !== null && !S.back && S.av[0] <= 0 && !returns(S, p) : c !== 1 && c !== 2 ? false : inv(S) && !S.back ? (fast || credit(S, p) ? S.av[c - 1] : c === 1 ? S.sticks : S.paper) <= 0 : !fast && !credit(S, p) && (c === 1 ? S.sticks : S.paper) <= 0); // is there no stick or no square for part p: in her load, or (build 204) in the inventory for a fast part or a modification. On the way back to the last size parts are free. Build 207: a bent stick stays until the stick for its place is at hand: from the inventory, or itself when it did not snap
  function midOf(S, p) { // part p's middle at rest, into S.mid
    const St = S.St, P = St.pos, nS = St.nS, o = S.mid;
    if (p < nS) { const a = St.lnk[p * 4], b = St.lnk[p * 4 + 1]; o[0] = 0.5 * (P[a * 4] + P[b * 4]); o[1] = 0.5 * (P[a * 4 + 1] + P[b * 4 + 1]); o[2] = 0.5 * (P[a * 4 + 2] + P[b * 4 + 2]); return; }
    const s = p - nS; o[0] = 0; o[1] = 0; o[2] = 0; for (let e = 0; e < 4; e++) { const j = St.sq[s * 8 + e]; o[0] += 0.25 * P[j * 4]; o[1] += 0.25 * P[j * 4 + 1]; o[2] += 0.25 * P[j * 4 + 2]; }
  }
  function can(S, p) { // 0: she cannot build part p now; 1: with a stick from her load; 2: with paper; 3: with her glue alone (a cracked end); 4 (build 189): she takes it off, the paper on it first
    const St = S.St, nS = St.nS, m = S.mrk[p];
    if (m === 0 || !fits(S, p)) return 0; // (build 205: a part of another form comes off, or stays off)
    if (p < nS) {
      const a = St.lnk[p * 4], b = St.lnk[p * 4 + 1], ha = S.on[a] === 1 && S.gone[a] === 0, hb = S.on[b] === 1 && S.gone[b] === 0;
      if (ha && hb) { if (m & OFF) return (m & 64) || stays(S, a, b) ? 0 : 4; return (m & 68) !== 0 ? 1 : 3; } // build 189: a stick that stands too far off its design to glue (the step's mark 128). Build 218: it waits for the webs, or it comes off (stays). A severed stick is whole, so it takes her glue alone, as a cracked one
      return (m & 64) !== 0 && ((S.own[a] === 1 && S.gone[b] !== 0) || (S.own[b] === 1 && S.gone[a] !== 0)) ? 1 : 0; // (own, build 218: a new joint comes from a joint of the plane itself alone, as the step has it)
    }
    const s = p - nS;
    for (let e = 0; e < 4; e++) { const j = St.sq[s * 8 + e], k = St.sq[s * 8 + 4 + e]; if (S.on[j] !== 1 || S.gone[j] !== 0 || (k !== NONE && (S.mrk[k] & (100 | OFF)) !== 0)) return 0; } // (build 189: no paper on a stick that comes off)
    return S.poff[s] ? 0 : 2; // build 192 (Tony's answer of 2026-12-17, 22:08): no paper that overspeed would peel again (the step's flag): it waits until the plane slows
  }
  function stays(S, a, b) { // build 218 (Tony, 2026-12-23, 21:30: "It's meant to smooth the red sticks into shape repairing broken sticks in place ... I think the first fix breaks the further parts off."): a damaged stick between the joints a and b stands too far off its design to glue. Does it stay on? While her webs
    // pull the plane into its shape it does: it holds nothing (the step's offs lets its link go), and it comes to fit once its two joints are back in their places. With no webs (in the air) it stays when more than SMALL joints hang on it and its like alone, so she never cuts a bent nose or a bent tail off: the rest on the ground brings the webs
    if (S.reel) return true; if (S.grpVer !== S.ver) groups(S); const g = root(S, a), h = root(S, b); return g !== h && Math.min(S.size[g], S.size[h]) > SMALL;
  }
  function root(S, j) { const G = S.grp; while (G[j] !== j) { G[j] = G[G[j]]; j = G[j]; } return j; }
  function groups(S) { // build 218: the parts of the plane that sticks near their design hold together, by her copy (union and find): each joint's group, and the groups' joints
    const St = S.St, nS = St.nS, G = S.grp; for (let j = 0; j < St.n; j++) G[j] = j;
    for (let k = 0; k < nS; k++) { if ((S.mrk[k] & (100 | OFF)) !== 0) continue; const a = root(S, St.lnk[k * 4]), b = root(S, St.lnk[k * 4 + 1]); if (a !== b) G[Math.max(a, b)] = Math.min(a, b); }
    S.size.fill(0); for (let j = 0; j < St.n; j++) if (S.on[j] === 1 && S.gone[j] === 0) S.size[root(S, j)]++; S.grpVer = S.ver;
  }
  function webbing(S, out) { // build 218: the strands of her webs for the picture (proc/main.js's craneLines): pairs of joints, into out. Each goes from a joint of the plane's largest sound part to a joint that stands off it, some bays on by the design (STRAND), and they spread over all the joints that stand off it, up to STRANDS. Returns their count
    if (S.grpVer !== S.ver) groups(S); const St = S.St, P = St.pos, n = St.n; let main = 0, off = 0; for (let j = 1; j < n; j++) if (S.size[j] > S.size[main]) main = j;
    const free = (j) => S.on[j] === 1 && S.gone[j] === 0 && root(S, j) !== main; for (let j = 0; j < n; j++) if (free(j)) off++;
    const gap = Math.max(1, off / STRANDS); let c = 0, i = 0, next = 0;
    for (let j = 0; j < n && c < STRANDS; j++) { if (!free(j) || i++ < next) continue; next += gap; let b = -1, bd = Infinity;
      for (let k = 0; k < n; k++) { if (S.on[k] !== 1 || S.gone[k] !== 0 || root(S, k) !== main) continue; const d = Math.abs(Math.hypot(P[k * 4] - P[j * 4], P[k * 4 + 1] - P[j * 4 + 1], P[k * 4 + 2] - P[j * 4 + 2]) - STRAND); if (d < bd) { bd = d; b = k; } }
      if (b >= 0) { out[2 * c] = b; out[2 * c + 1] = j; c++; } }
    return c;
  }
  function held(S, j) { // build 168: the sticks whose glued end holds joint j in her copy: built, not snapped or severed, and that end not cracked
    const St = S.St, nS = St.nS; let c = 0;
    for (let e = St.inc[j]; e < St.inc[j + 1]; e++) { const k = St.inc[e] >> 1, end = St.inc[e] & 1; if (k < nS && (S.mrk[k] & 100) === 0 && (S.mrk[k] & (1 << end)) === 0) c++; }
    return c;
  }
  const credit = (S, p) => S.form > 0 && S.rk.alt[p] === 1 && !S.reach[p]; // build 169: a part of a modification that never stood on the plane as it is now: a pop's part, with no walk for a load. (The start plane's own tips grow at her pace)
  function takeOff(S, p) { const St = S.St, nS = St.nS; S.mrk[p] = p < nS ? (S.mrk[p] | 64) : 255; if (fits(S, p)) return; S.reach[p] = 0;
    if (p < nS) for (const j of [St.lnk[p * 4], St.lnk[p * 4 + 1]]) { let any = false; for (let e = St.inc[j]; e < St.inc[j + 1] && !any; e++) { const k = St.inc[e] >> 1; if (k < nS && (S.mrk[k] & 64) === 0) any = true; } if (!any) { S.gone[j] = 1; S.on[j] = 0; S.own[j] = 0; } } // (a joint with no stick left goes with its last one, as the step's search finds it)
  } // a part that she takes off, in her copy (test/cpu_step.js's takePart). Build 189: one of her form, off a stick that stands too far off its design, stays of the plane's last size, as she builds it again. Build 205: one that her form does not have is no longer of that size
  function apply(S, p) { // part p built, in her copy of the plane (test/cpu_step.js's buildPart): a stick whole, with the joint that it brings (that joint's other sticks are not built yet); a paper square whole
    const St = S.St, nS = St.nS;
    if (p >= nS) { S.mrk[p] = 0; S.reach[p] = 1; return; }
    const a = St.lnk[p * 4], b = St.lnk[p * 4 + 1], j = S.gone[a] !== 0 ? a : S.gone[b] !== 0 ? b : -1;
    if (j >= 0) { S.gone[j] = 0; S.on[j] = 1; S.own[j] = 1; for (let e = St.inc[j]; e < St.inc[j + 1]; e++) { const k = St.inc[e] >> 1; if (k < nS && k !== p) S.mrk[k] |= 96; } }
    S.mrk[p] = 0; S.reach[p] = 1;
  }
  function sync(S, Sx) { // her copy from the newest read, with the parts that she sent since that read's step
    if (S.ver === Sx.ver && S.hung === S.reel) return;
    for (let k = 0; k < S.St.nS; k++) { const m = Sx.mrk[k]; if ((m & 36) !== 0 && (m & 64) === 0 && (S.mrk[k] & 36) === 0) { S.gap = true; break; } } // build 205: a stick snapped or severed since her last read
    S.mrk.set(Sx.mrk); S.gone.set(Sx.gone); S.on.set(Sx.on); S.own.set(Sx.on); S.poff.set(Sx.poff); S.ver = Sx.ver; // build 192: and the paper's flags
    S.hang = 0; S.hung = S.reel; for (let j = 0; j < S.on.length; j++) if (S.on[j] !== 1 && S.gone[j] === 0) { S.hang++; if (S.reel) S.on[j] = 1; } // build 218: what broke off and still lies in the step hangs on her webs while they pull: its joints count as the plane's, so she mends and glues it as she does the plane
    for (let p = 0; p < S.mrk.length; p++) if (S.mrk[p] === 0) S.reach[p] = 1; // what is whole in this read was built: the plane's last size (build 158)
    let c = 0; for (let i = 0; i < S.qn; i++) if (S.qs[i] > Sx.step) { S.qs[c] = S.qs[i]; S.qp[c] = S.qp[i]; c++; } S.qn = c;
    for (let i = 0; i < S.qn; i++) { const q = S.qp[i]; if (q < 0) { const t = -1 - q; if (t < S.St.nS ? (S.mrk[t] & 64) === 0 : S.mrk[t] !== 255) takeOff(S, t); } else if (can(S, q)) apply(S, q); } // (build 169: a take that no read shows yet as a negative part)
  }
  function pick(S, sup, only) { // the next part, or -1. S.lack: a part waits that her load has no stick or no paper for. S.left: the parts that she could build now. only (build 158): she looks at these parts alone (1 for each), or at all
    const St = S.St, rk = S.rk, m = St.nS + St.nQ, nS = St.nS, at = S.at, o = S.mid, cc = S.cc, shut = !only && rk.sets > 1; if (shut) gates(S); else S.next = -1; S.lackS = false; S.lackP = false;
    let low = 1e9, lowAll = 1e9, lowPop = 1e9, left = 0, work = false; S.lack = false; S.miss.fill(0); S.wait[0] = 0; S.wait[1] = 0; S.unfit = 0; S.bent = 0; let lowU = 1e9; // unfit (build 212): the new sticks that wait because their two joints stood too far off them at the read (looks). lowAll (build 171): the lowest ring of what she can build at all, her load or not. lowPop (build 205): the lowest ring of a modification's parts. unfit (build 218): the damaged sticks too that wait for the webs (bent: those alone), and lowU the lowest ring of all of them
    for (let p = 0; p < m; p++) { // what she can build
      if (fits(S, p) && !stands(S, p) && !(only && only[p] === 0)) S.miss[rk.ring[p] + 2]++;
      let c = only && only[p] === 0 ? 0 : can(S, p); if (shut && c > 0 && ((S.cls[p] === 2 && (!S.open[rk.sets - 1] || (S.tend && bare(S, p)))) || (S.less >= 0 && bare(S, p) && !((St.fmP[p] >> S.less) & 1)))) c = 0; cc[p] = c; // (build 204: nothing of a cabin that waits for its parts. Build 219: no new part of a cabin that is not the rank's, and none of an engine that comes down)
      if (c > 0 && S.cls[p] === 0) work = true;
      if (p < nS && (S.mrk[p] & OFF) !== 0 && fits(S, p) && !(only && only[p] === 0) && S.on[St.lnk[p * 4]] === 1 && S.on[St.lnk[p * 4 + 1]] === 1) { S.unfit++; if ((S.mrk[p] & 64) === 0) S.bent++; if (rk.ring[p] < lowU) lowU = rk.ring[p]; }
    }
    const few = shut && inv(S) !== null; if (few && work && S.since < 0) for (let i = 0; i < 2; i++) S.wait[i] = S.core[i] > S.av[i] ? 1 : 0; // build 207: the repair of the core waits for sticks (0) or squares (1) that the inventory does not have: she takes them off the plane (nextOff). Not while an engine is about to come down
    for (let p = 0; p < m; p++) { // the lowest ring of what her load allows
      if (S.reel && rk.ring[p] > lowU && (p < nS ? (S.mrk[p] & 64) !== 0 : S.mrk[p] === 255)) cc[p] = 0; // build 218: while the webs still pull a stick of a lower ring to its place, nothing new goes on farther out
      if (cc[p] === 4 && S.swap >= 0) cc[p] = 0; if (few && S.cls[p] > 0 && (cc[p] === 1 || cc[p] === 2) && S.av[cc[p] - 1] <= S.core[cc[p] - 1]) cc[p] = 0; if (S.down && !only && cc[p] !== 0 && (S.cls[p] === 2 || (S.cls[p] === 1 && rk.after[p] !== FBF.grown.NOW && S.top > rk.after[p]) || (!S.ground && p < nS && St.part[p] === 'gear'))) cc[p] = 0; const c = cc[p]; if (c === 0) continue; // (on the way down an engine's parts come off before a wing's end goes back to its old place and before the cabin, and in the air before the wheels) build 207: the core first: the wing's ends and the cabin get what it does not need
      left++;
      const r = rk.ring[p] + (p < nS && (S.mrk[p] & 64) === 0 ? S.tries[p] : 0); if (r < lowAll) lowAll = r;
      if (lacks(S, c, p, sup)) { S.lack = true; if (c === 2) S.lackP = true; else S.lackS = true; continue; }
      if (credit(S, p)) { if (r < lowPop) lowPop = r; } else if (r < low) low = r;
    }
    if (lowPop <= lowAll && lowPop < low) low = lowPop; // build 171: a modification's credit spares her the trips while she pops it, and never lets it run ahead of a lower ring's part that waits for her load (build 169 popped the whole cabin at ring 9 when her load ran out)
    S.left = left;
    let w = 0; for (let i = 0; i < S.ow; i++) if (cc[S.owed[i]] !== 0) S.owed[w++] = S.owed[i]; S.ow = w; // a twin that stands already, or that she cannot build, is owed no more
    S.pay = S.ow > 0;
    if (S.pay) { const q = S.owed[0], c = cc[q]; return lacks(S, c, q, sup) ? -1 : q; } // the twin first; with no load for it, the load first (plan), so no side runs ahead
    if (S.swap >= 0 && cc[S.swap] === 1) return lacks(S, 1, S.swap, sup) ? -1 : S.swap; // build 207: a bent stick that she took off: its place gets the new stick before she takes the next one, so a bay of the hull keeps its other sticks
    let ok = -1, okK = 9, okD = 1e9;
    for (let p = 0; p < m; p++) { // of the lowest ring: paper first, then the mends, then the new sticks (build 157): a stick that closes a loop, then one from a joint that two sticks hold, then one from a joint that one stick holds (build 168); the nearest first
      const c = cc[p]; if (c === 0 || lacks(S, c, p, sup) || (rk.ring[p] > lowAll && credit(S, p))) continue;
      const mend = p < nS && (S.mrk[p] & 64) === 0; if (rk.ring[p] + (mend ? S.tries[p] : 0) !== low) continue;
      let kd = c === 2 ? 0 : mend ? 1 : 2;
      if (kd === 2) { const a = St.lnk[p * 4], b = St.lnk[p * 4 + 1], ga = S.gone[a] !== 0, gb = S.gone[b] !== 0; if (ga || gb) kd = held(S, ga ? b : a) >= 2 ? 3 : 4; }
      midOf(S, p);
      const d = (o[0] - at[0]) * (o[0] - at[0]) + (o[1] - at[1]) * (o[1] - at[1]) + (o[2] - at[2]) * (o[2] - at[2]);
      if (kd < okK || (kd === okK && d < okD)) { ok = p; okK = kd; okD = d; }
    }
    return ok;
  }
  function toTake(S) { // build 205: the next part to take off, or -1: a part on the plane that her form does not have, once what takes its place stands (proc/grown.js's after: the three rings up to it have every
    // part of her form), from the outside in (away). Of parts as far out she takes the nearest
    const rk = S.rk, at = S.at, o = S.mid; let best = -1, bd = Infinity, aw = -1;
    for (let i = 0; i < S.alts.length; i++) { const p = S.alts[i]; if (best >= 0 && rk.away[p] < aw) break; if (fits(S, p) || !there(S, p)) continue; const a = rk.after[p]; if (a !== FBF.grown.NOW && S.miss[a + 2] + S.miss[a + 1] + S.miss[a] > 0) continue;
      midOf(S, p); const d = (o[0] - at[0]) * (o[0] - at[0]) + (o[1] - at[1]) * (o[1] - at[1]) + (o[2] - at[2]) * (o[2] - at[2]); if (d < bd) { bd = d; best = p; aw = rk.away[p]; } }
    return best;
  }
  function outward(S) { // build 207: how far out each part on the plane stands, S.far: from the last to come to the first in the plane's growth, so the plane shrinks as it grew. A joint's way from the core goes by the rings of the growth
    // (rk.joint) and within a ring by its sticks, so every part that she has not taken yet still hangs on parts nearer to the core. A square counts just past its outermost stick, so the paper on a stick comes off before the
    // stick. The wing's two ends count by their sticks alone, so they shorten evenly. A part with no way to the core comes first
    const St = S.St, nS = St.nS, n = St.n, rk = S.rk, lnk = St.lnk, R = S.dR.fill(-1), D = S.dD.fill(0), U = S.dU.fill(-1), B = S.dB, Q = []; for (const b of B) b.length = 0;
    const each = (i, f) => { for (let e = St.inc[i]; e < St.inc[i + 1]; e++) { const k = St.inc[e] >> 1; if (k < nS && there(S, k)) f(lnk[k * 4 + 1 - (St.inc[e] & 1)]); } };
    for (let k = 0; k < nS; k++) if (S.cls[k] === 0 && fits(S, k) && there(S, k)) for (let e = 0; e < 2; e++) { const j = lnk[k * 4 + e]; if (U[j] < 0) { R[j] = 0; U[j] = 0; Q.push(j); } } const base = Q.length;
    for (let h = 0; h < Q.length; h++) each(Q[h], (o) => { if (U[o] < 0) { U[o] = U[Q[h]] + 1; Q.push(o); } }); // U: the sticks from the core
    const T = []; const relax = (i) => each(i, (o) => { if (R[o] >= 0) return; const r = Math.max(R[i], rk.joint[o] + 1); if (r === R[i]) { R[o] = r; D[o] = Math.min(31, D[i] + 1); T.push(o); } else B[r].push(o); });
    for (let h = 0; h < base; h++) relax(Q[h]); for (let r = 1; r < B.length; r++) { T.length = 0; for (const o of B[r]) if (R[o] < 0) { R[o] = r; D[o] = 1; T.push(o); } for (let h = 0; h < T.length; h++) relax(T[h]); }
    const way = (j) => (R[j] < 0 ? 1e6 : R[j] * 64 + D[j]);
    for (let k = 0; k < nS; k++) { const a = lnk[k * 4], b = lnk[k * 4 + 1]; S.far[k] = S.cls[k] === 1 && fits(S, k) ? Math.max(0, U[a]) + Math.max(0, U[b]) : R[a] === R[b] && R[a] > 0 ? way(a) + D[b] : Math.max(way(a), way(b)); }
    for (let q = 0; q < St.nQ; q++) { let f = 0; for (let e = 0; e < 4; e++) { const k = St.sq[q * 8 + 4 + e]; if (k !== NONE && there(S, k) && !(fits(S, k) && S.cls[k] === 0) && S.far[k] > f) f = S.far[k]; } S.far[nS + q] = f + 0.5; }
  }
  function paperOn(S, k) { const St = S.St, nS = St.nS; for (let q = 0; q < St.nQ; q++) { const m = S.mrk[nS + q]; if (m !== 255) for (let e = 0; e < 4; e++) if (St.sq[q * 8 + 4 + e] === k && !((m >> e) & 1)) return nS + q; } return -1; } // a paper square with an edge on stick k that is not peeled, or -1 (the step's take refuses a stick with paper on it)
  function nextOff(S, kd) { // build 207: the next part to take off for a repair, or on the way down to a smaller form: a stick (kd 0), a square (1), or any part that her form does not have (-1). First the parts that her form does not
    // have, then (while the core waits for that kind) the cabin's and then the wing's ends; of these the farthest out, one side after the other, and then the nearest to her. A stick's paper comes off before it
    if (S.farVer !== S.ver || S.farForm !== S.form) { outward(S); S.farVer = S.ver; S.farForm = S.form; }
    const St = S.St, nS = St.nS, at = S.at, o = S.mid, low = kd >= 0 && S.wait[kd] ? 1 : 3, mid = engines(S.form) % 2 ? 0 : 0.5 * St.hullX[1]; let best = -1, bs = 0, bf = -1, bd = Infinity, bo = 0;
    for (let p = kd === 1 ? nS : 0, m = kd === 0 ? nS : S.mrk.length; p < m; p++) { const c = fits(S, p) ? S.cls[p] : 3; if (c < low || c < bs || (c === bs && S.far[p] < bf - 0.01) || !there(S, p) || (kd >= 0 && !returns(S, p))) continue;
      midOf(S, p); const ot = o[0] < mid !== S.lastL ? 1 : 0, d = (o[0] - at[0]) * (o[0] - at[0]) + (o[1] - at[1]) * (o[1] - at[1]) + (o[2] - at[2]) * (o[2] - at[2]);
      if (c > bs || S.far[p] > bf + 0.01 || ot > bo || (ot === bo && d < bd)) { best = p; bs = c; bf = S.far[p]; bd = d; bo = ot; } }
    if (best < 0) return -1; midOf(S, best); S.lastL = o[0] < mid; S.src = bs; if (best < nS) { const q = paperOn(S, best); if (q >= 0) return q; } return best;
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
    const even = S.St.forms > 1 && engines(S.form) % 2 === 0, t = (even ? rk.mirror2 : rk.mirror)[p]; if (t >= 0 && rk.ring[p] > 0 && (even || rk.side[p] !== 0) && fits(S, t) && S.ow < OW) S.owed[S.ow++] = t; // (build 205: with an even count of engines, about that plane's own middle)
  }
  const stepsOf = (S, sec) => Math.max(1, Math.round(sec * T.rate / S.swift)); // (swift, build 214: how many times as fast as in the air she works now)
  function ready(S, k) { S.free = Math.max(S.free, k); S.now = 2; } // build 214: she stands ready with the next part
  function plan(S, Sx, I, k, flying) { // once for each drawn frame's answer. k: the newest step that the CPU recorded. She sends the parts whose work ends within the next AHEAD steps, each at its own step
    sync(S, Sx);
    if (!flying || !I.live || k + 1 < S.hold) { if (S.free < k) S.free = k; S.now = 0; S.unfit = 0; S.bent = 0; if (S.pk && S.form0 === 0) S.form = Math.min(S.pk.form, S.St.forms - 1); return; } // only in a cruise (no part is built in a throw's crash), and never in a replay: the log holds her parts
    if (inv(S)) avail(S, I); // build 204
    S.k = k;
    const sup = k < S.until, St = S.St, nS = St.nS, P = St.pos;
    if (S.now === 0 && S.free < k) S.free = k; // she was at rest: a part that she begins now takes its time from now. At work or on a way, her time runs from the end of her last part
    if (S.gap) { S.free = Math.max(S.free, k) + GAP; S.gap = false; } // build 205: something broke since her last read (sync)
    if (S.swap >= 0 && (Sx.step >= S.swapAt || k - S.swapAt > SWAP) && can(S, S.swap) !== 1) S.swap = -1; // build 207: the read shows that the new stick does not fit there yet (or no read came): she goes on
    for (let guard = 0; guard < 2 * AHEAD; guard++) {
      const fast0 = sup || S.back, p = pick(S, fast0, S.back ? S.reach : null); // build 158: after Home she builds back to the last size at the super build's pace, and she looks at that size's parts alone
      if (S.next >= 0 && S.stand) return ready(S, k);
      if (S.next >= 0) { // build 205: another form from here on, into the log
        const s = Math.max(S.free, k + 1); if (s > k + AHEAD) { S.now = 2; return; } if (!FBF.inputs.insert(I, s, 15, S.next, 0, 0)) return;
        S.form = S.next; S.next = -1; S.pop = 0; S.ow = 0; S.pay = false; S.haul = false; continue;
      }
      const less = S.down || S.wait[0] + S.wait[1] > 0, q = S.pay || (S.pop > 0 && !S.off && p >= 0 && credit(S, p)) ? -1 : less ? gather(S, p) : toTake(S); S.haul = less && q >= 0; // a twin that she owes and the rest of a pop come first
      if (S.stand && (p >= 0 || q >= 0 || (S.lack && (!inv(S) || (S.lackS && S.av[0] > 0) || (S.lackP && S.av[1] > 0))))) return ready(S, k);
      if (q >= 0) { // build 205: a part that her form does not have, in pops
        midOf(S, q); const inPop = S.off && S.pop > 0, s = Math.max(S.free + stepsOf(S, Math.hypot(S.mid[0] - S.at[0], S.mid[1] - S.at[1], S.mid[2] - S.at[2]) / (fast0 || inPop ? SP.superBuild.speed : SP.speed) + SP.superBuild.fix), k + 1);
        if (s > k + AHEAD) { S.now = 2; return; }
        const y = inv(S) && !S.back && returns(S, q) ? (q < nS ? 1 : 2) : 0; if (!FBF.inputs.insert(I, s, 8, q, y, 0)) return; // (build 204: a part goes back into the inventory; build 205: not on the way back to the last size, whose parts are free; build 207: a cracked stick and a torn-off square too)
        if (y) S.av[y - 1]++; if (y === 1 && S.sticks < SP.load.sticks) S.sticks++; else if (y === 2 && S.paper < SP.load.paper) S.paper++; if (S.qn < QN) { S.qs[S.qn] = s; S.qp[S.qn] = -1 - q; S.qn++; }
        takeOff(S, q); S.free = s; S.at[0] = S.mid[0]; S.at[1] = S.mid[1]; S.at[2] = S.mid[2]; S.took++; S.now = 2; S.pop = inPop ? S.pop - 1 : POP - 1; S.off = true; continue;
      }
      if (S.off) { S.off = false; S.pop = 0; }
      if (S.back && p < 0) { S.back = false; continue; } // the plane has its last size again: the next part comes at her own pace, from her load
      if (p < 0) {
        if (!S.lack || (inv(S) && !(S.lackS && S.av[0] > 0) && !(S.lackP && S.av[1] > 0))) { S.now = 0; return; } // nothing to do, or (build 204) nothing in the inventory for it
        let e = -1, ed = Infinity; for (const j of S.eng) if (S.on[j] === 1 && S.gone[j] === 0) { const d = Math.hypot(P[j * 4] - S.at[0], P[j * 4 + 1] - S.at[1], P[j * 4 + 2] - S.at[2]); if (d < ed) { ed = d; e = j; } }
        if (e < 0) { S.now = 0; return; } // no engine on the plane: no new load
        const s = S.free + stepsOf(S, ed / SP.speed); if (s > k + AHEAD) { S.now = 1; return; } // on her way to the nearest engine
        S.free = s; S.at[0] = P[e * 4]; S.at[1] = P[e * 4 + 1]; S.at[2] = P[e * 4 + 2]; load(S); S.loads++;
        continue;
      }
      if (S.cc[p] === 4) { // build 189 (Tony's A of 2026-12-17, 16:39): a damaged stick that stands too far off its design to glue comes off, and the paper glued on it first (a square with an edge
        // on it that is not peeled: the step's take refuses a stick with paper on it). Each take costs her the walk and the part's own work, and no load. Once a joint has no built stick left the
        // pieces' search takes it out of the step, and her order brings it back at its design's place with the stick that it joins by (a stick that brings a joint)
        const on = paperOn(S, p), d = on >= 0 ? on : p;
        midOf(S, d);
        const s = Math.max(S.free + stepsOf(S, Math.hypot(S.mid[0] - S.at[0], S.mid[1] - S.at[1], S.mid[2] - S.at[2]) / (fast0 ? SP.superBuild.speed : SP.speed) + (fast0 ? SP.superBuild.fix : d < nS ? SP.stick : SP.patch)), k + 1);
        if (s > k + AHEAD) { S.now = 2; return; } // at work on it
        const y = inv(S) && !S.back && returns(S, d) ? (d < nS ? 1 : 2) : 0; if (!FBF.inputs.insert(I, s, 8, d, y, 0)) return; if (y) S.av[y - 1]++;
        if (S.qn < QN) { S.qs[S.qn] = s; S.qp[S.qn] = -1 - d; S.qn++; }
        if (d === p) { S.swap = p; S.swapAt = s; } takeOff(S, d); S.free = s; S.at[0] = S.mid[0]; S.at[1] = S.mid[1]; S.at[2] = S.mid[2]; S.took++; S.now = 2;
        continue;
      }
      const pop = credit(S, p), inPop = pop && S.pop > 0, fast = fast0 || inPop; // build 169: a modification's part comes in a pop: the first after her walk, the rest at the super build's pace, with no walk for a load
      midOf(S, p);
      const c = can(S, p), walk = Math.hypot(S.mid[0] - S.at[0], S.mid[1] - S.at[1], S.mid[2] - S.at[2]) / (fast ? SP.superBuild.speed : SP.speed), fix = fast || pop ? SP.superBuild.fix : p < nS ? SP.stick : SP.patch;
      const s = Math.max(S.free + stepsOf(S, walk + fix), k + 1);
      if (s > k + AHEAD) { S.now = 2; return; } // at work on it: it joins the log in a later frame
      const y = inv(S) && !S.back && c < 3 ? c : 0; // build 204: what the part takes out of the inventory
      if (!FBF.inputs.insert(I, s, 7, p, y, 0)) return; // the part, at the step where her work on it ends
      if (y) S.av[y - 1]--;
      if (S.qn < QN) { S.qs[S.qn] = s; S.qp[S.qn] = p; S.qn++; }
      if (p < nS && (S.mrk[p] & 64) === 0 && S.tries[p] < 255) S.tries[p]++;
      if (p === S.swap) S.swap = -1; sent(S, p); apply(S, p); S.free = s; S.at[0] = S.mid[0]; S.at[1] = S.mid[1]; S.at[2] = S.mid[2]; S.built++; S.now = 2;
      if (pop) S.pop = inPop ? S.pop - 1 : POP - 1; else S.pop = 0;
      if (!fast && !pop) { if (c === 1) S.sticks--; else if (c === 2) S.paper--; }
    }
  }
  function looks(S, k) { // build 212: she rests, and only a fresh look at the marks can show her more work at step k: a new stick waits for its two joints to come near enough, or no read shows her last part yet. A stick that comes to fit
    // starts no read of its own, so up to build 211 her copy kept the old mark, and the tail behind a new engine kept a hole for the rest of the flight (proc/main.js's spiderLook)
    return S.now === 0 && (S.unfit > 0 || (S.qn > 0 && S.qs[S.qn - 1] <= k));
  }
  function charge(S, dt, flying) { if (flying && S.charge < 1) S.charge = Math.min(1, S.charge + dt / SP.superBuild.charge); } // the super build charges in a cruise, by the flight's own time
  function superBuild(S, k) { if (S.charge < 1) return false; S.charge = 0; S.until = k + Math.round(SP.superBuild.run * T.rate); return true; } // the super build: from step k its run
  const setName = (S, e) => (e < 0 ? 'a whole plane' : e === S.rk.sets - 1 ? 'the cabin' : 'engine ' + (e + 1));
  function doing(S) { // build 207: what she does with the plane's form, for the counters and the status line, or '': an engine that comes down, a repair that takes its parts from the plane, a set that goes up
    return S.back ? 'back to its last size' : S.down && S.from ? 'engine ' + S.from + ' comes down' : S.less >= 0 ? 'the cabin comes down' : S.haul ? (S.src === 2 ? 'the cabin gives parts' : 'the wing\'s ends give parts') : S.up ? setName(S, S.up) + ' goes up' : '';
  }
  function waits(S) { // build 204: what she puts up (build 207: or takes down), or what the next set still waits for
    if (S.back) return ''; const d = doing(S), n = S.set || S.offer; if (d) return ' ' + d[0].toUpperCase() + d.slice(1) + '.'; if (!n) return ''; if (S.offer && S.ready) return ' She has the parts for ' + setName(S, n) + '. Promote the plane, and she builds it.';
    const a = Math.max(0, S.need[0] - S.av[0]), b = Math.max(0, S.need[1] - S.av[1]), w = []; if (a) w.push(a + (a === 1 ? ' stick' : ' sticks')); if (b) w.push(b + (b === 1 ? ' paper square' : ' paper squares'));
    return w.length ? ' For ' + setName(S, n) + ' she needs ' + w.join(' and ') + ' more.' : '';
  }
  function say(S, k) { // her line for the status: what she does, her load and the parts that wait
    const what = k < S.until ? 'super builds' : S.back ? 'builds back to the last size' : S.now === 2 ? (S.off ? 'takes parts off' : S.pop > 0 ? 'pops parts on' : 'builds') : S.now === 1 ? 'fetches a load' : S.reel && S.unfit > 0 ? 'pulls the plane into its shape with her webs' : 'rests';
    return 'The spider ' + what + ': ' + S.built + ' parts built, ' + S.left + ' in reach, ' + S.sticks + ' sticks and ' + S.paper + ' paper on her.' + (S.bent > 0 && !S.reel ? ' ' + S.bent + (S.bent > 1 ? ' sticks are' : ' stick is') + ' bent too far to glue: at rest on the ground her webs pull the plane into its shape.' : '') + (S.pk && (inv(S) || S.up || S.down) ? waits(S) : '');
  }
  return { GAP: GAP, make: make, reset: reset, plan: plan, pick: pick, can: can, apply: apply, sync: sync, charge: charge, superBuild: superBuild, say: say, midOf: midOf, held: held, AHEAD: AHEAD, sent: sent, toTake: toTake, nextOff: nextOff, POP: POP, WAIT: WAIT, SMALL: SMALL, gates: gates, ranks: ranks, rankOf: rankOf, way: way, doing: doing, setName: setName, engines: engines, looks: looks, webbing: webbing, STRANDS: STRANDS };
})();
