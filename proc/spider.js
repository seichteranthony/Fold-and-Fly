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
// After a crash (gates): a set of the plane (proc/grown.js's setOf: an engine's zone, or the cabin) of which half its joints stand is mended as the parts come. A set under half waits for all of its parts, and
// when an engine is lost and the parts for it are not there, she works toward the form of the engines that still stand, so the plane is even again (build 205).
// A super build takes its parts from the inventory too, with no walks for loads. The way back to the last size after Home stays free (Tony, 2026-12-15). With no inventory (S.pk null: the lab, the tests) parts
// are free, every set is open, and the forms go on to the last.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.spider = (function () {
  'use strict';
  const T = FBF.TIME, SP = FBF.PHYS.spider, NONE = 0xFFFFFFFF, OFF = 128; // OFF (build 189): test/cpu_step.js's offs, particle/frame.wgsl's B_OFF
  const AHEAD = 16; // steps past the newest recorded step up to which she sends her parts. Claude's number: the steps of the frames whose answers are still out (kmax a frame, a few frames), so no part waits for a frame
  const OW = 16; // the twins that she can owe
  const QN = 256; // the parts that she sent and no read shows yet, at the most: in a super build a part a step, over the steps between two reads
  const GAP = 8; // build 205: the steps with no part of hers after a stick snaps or severs: the pieces' search ends within them (test/cpu_step.js's searchStep: four rounds a step, and each part starts it again). In a speed build, with a part in every step, a part that broke off would keep the plane's label until the run ends. Claude's number
  const POP = 5; // build 169: the parts of a pop (Tony: "it's more like 5 repairs really fast")
  const inv = (S) => (S.all ? null : S.pk); // the inventory that her parts come from, or null for free parts: with none (the lab, the tests), or (build 206, Tony, 2026-12-22, 16:10: "Put a setting in to toggle part count limits") with the part limits off (S.all)
  const engines = FBF.grow.engines; // build 205: the engines of form f
  function make(St, rk, built) { // rk: the growth's ranks (proc/grown.js); built: the joints of home's image (or none for the whole plane), for her seat
    const n = St.n, m = St.nS + St.nQ, P = St.pos, eng = []; for (const fr of St.props || []) for (const j of fr) eng.push(j);
    let seat = -1; for (let i = 0; i < n; i++) if ((!built || built[i]) && Math.abs(P[i * 4]) < 0.03 && (seat < 0 || P[i * 4 + 1] < P[seat * 4 + 1])) seat = i; // her seat: the rearmost joint on the plane's middle line (build 94's tailSpot)
    const alts = []; for (let p = 0; p < m; p++) if (rk.alt && rk.alt[p]) alts.push(p); alts.sort((a, b) => rk.away[b] - rk.away[a] || a - b);
    return { St: St, rk: rk, eng: eng, seat: Math.max(0, seat), at: new Float64Array(3), mid: new Float64Array(3), free: 0, sticks: 0, paper: 0, mrk: new Uint32Array(m), poff: new Uint8Array(St.nQ), gone: new Uint8Array(n), on: new Uint8Array(n), ver: -1,
      qs: new Int32Array(QN), qp: new Int32Array(QN), qn: 0, tries: new Uint8Array(m), cc: new Uint8Array(m), hold: 0, charge: 1, until: -1, built: 0, loads: 0, lack: false, left: 0, owed: new Int32Array(OW), ow: 0, pay: false, now: 0, reach: new Uint8Array(m), back: false, pop: 0, took: 0, pk: null, carry: null, av: [0, 0], open: new Uint8Array(rk.sets || 1), set: 0, up: 0, need: [0, 0, 0], lackS: false, lackP: false,
      form: built ? 0 : St.forms - 1, form0: built ? 0 : St.forms - 1, next: -1, alts: alts, off: false, gap: false, all: false, miss: new Int32Array(258) };
  } // free: the step at which her last part was done. qs, qp: the parts that she sent (step, part; build 169: a take as -1 - part), until a read shows them. pop: the parts left in her pop (build 169), and off (build 205) true while that pop takes parts off. took: her takes. hold: no part of hers joins the log before this step (a test's).
  // charge, until: the super build's charge (0 to 1; build 163, Tony: "start it full", so a new spider has 1) and the step at which its run ends. left: the parts that she could build at her newest look. now: 1 a walk for a load, 2 at work, 0 at rest.
  // Build 204: pk: the player's inventory (null: free parts). carry: the bands that each set needs (0: none). av: the sticks and the squares in the inventory that no sent part takes, her load among them. open: 1 for each
  // set that she may add joints to now. set: the first set that waits, or 0; need: the sticks, the squares and the bands that open it. up: the set that she puts up, or 0. lackS, lackP: a part waits that her load has no stick, or no square, for
  // reach: 1 for each part that was whole on the plane at some time (build 158: the plane's last size). back: she builds back to that size after Home
  // Build 205: form: the form that she works toward, form0 the one that a flight with no inventory starts from, next the form that gates finds she should work toward (-1: this one). alts: the modifications' parts, in the order in which they come off. miss: for each ring, the parts of her form that do not stand (from ring 2 on at ring + 2)
  function reset(S, k, mode) { if (mode === 3) S.back = true; else if (!mode) S.back = false; const P = S.St.pos, j = S.seat; // mode (build 158): the step's own (3 home: she builds back to the last size from here; 2 a throw and 4 a set leave that as it is), or none for a new flight and for a flight that went back to a snapshot
    S.form = S.form0 > 0 ? S.form0 : S.pk ? Math.min(S.pk.form, S.St.forms - 1) : mode ? S.form : 0; S.next = -1; S.off = false; // build 205: the form that she worked toward stays through Home
    S.at[0] = P[j * 4]; S.at[1] = P[j * 4 + 1]; S.at[2] = P[j * 4 + 2]; S.free = k; S.open.fill(0); S.set = 0; S.up = 0; S.av[0] = S.pk ? S.pk.sticks : 0; S.av[1] = S.pk ? S.pk.paper : 0; load(S); S.ver = -1; S.qn = 0; S.tries.fill(0); S.ow = 0; S.pay = false; S.until = -1; S.built = 0; S.loads = 0; S.left = 0; S.now = 0; S.pop = 0; S.took = 0; } // a new flight, or a flight that went back to a snapshot: at her seat, with a full load. The charge stays
  function load(S) { S.sticks = inv(S) ? Math.max(0, Math.min(SP.load.sticks, S.av[0])) : SP.load.sticks; S.paper = inv(S) ? Math.max(0, Math.min(SP.load.paper, S.av[1])) : SP.load.paper; } // a full load; build 204: as the inventory allows
  function avail(S, I) { // build 204: what the inventory holds past the parts that she sent and no step has taken yet (the log's entries that the steps have not read; build 205: with the parts that come back to it), and her load within it
    const P = S.pk; let a = P.sticks, b = P.paper; for (let i = I.read; i < I.n; i++) { const kd = I.v[i * 4], y = I.v[i * 4 + 2], d = kd === 7 ? -1 : kd === 8 ? 1 : 0; if (y === 1) a += d; else if (y === 2) b += d; }
    S.av[0] = a; S.av[1] = b; if (S.sticks > a) S.sticks = Math.max(0, a); if (S.paper > b) S.paper = Math.max(0, b);
  }
  const fits = (S, p) => ((S.St.fmP[p] >> S.form) & 1) !== 0; // build 205: is part p a part of the form that she works toward
  const offJ = (S, j) => S.on[j] !== 1 || S.gone[j] !== 0; // joint j is not on the plane
  function stands(S, p) { const St = S.St; return p < St.nS ? (S.mrk[p] & 100) === 0 && !offJ(S, St.lnk[p * 4]) && !offJ(S, St.lnk[p * 4 + 1]) : S.mrk[p] === 0; } // part p needs no stick and no square (a cracked end takes her glue alone; a stick of a part that broke off is lost, whole or not)
  const ND = new Int32Array(64), FD = new Int32Array(4); // for each set (4 numbers): the sticks and the squares that her form lacks, its joints that are not on the plane, and all of its joints. FD: the sticks and the squares that the next form costs, and the form after it
  function gates(S) { // build 204: the sets that she may put up, and (build 205) the form that she should work toward (S.next), from her copy of the plane and the inventory
    const rk = S.rk, St = S.St, nS = St.nS, pk = inv(S), F = St.forms, f0 = S.form, m = S.mrk.length, LOAD = SP.load.sticks; S.set = 0; S.up = 0; S.next = -1; if (!(rk.sets > 1)) return;
    ND.fill(0); FD.fill(0); let gs = 0, gp = 0, go = 0, todo = false; // gs, gp: what she gets back from the parts on the plane that her form does not have; go: those parts; todo: a part of her form is not built that she could build now
    for (let p = 0; p < m; p++) { const fm = St.fmP[p], st = stands(S, p), k = p < nS ? 0 : 1; if ((fm >> f0) & 1) { if (!st) { ND[rk.setOf[rk.ring[p]] * 4 + k]++; if (!todo && (k ? S.mrk[p] === 255 : (S.mrk[p] & 64) !== 0) && can(S, p) !== 0) todo = true; } } else if (rk.alt[p] && there(S, p)) { go++; if (S.mrk[p] === 0) { if (k) gp++; else gs++; } }
      for (let a = 0; a < 2 && f0 + 1 + a < F; a++) if ((fm >> (f0 + 1 + a)) & 1) { if (!st) FD[a * 2 + k]++; } else if (st && S.mrk[p] === 0) FD[a * 2 + k]--; }
    for (let j = 0; j < St.n; j++) if ((St.fmJ[j] >> f0) & 1) { const e = rk.setOf[rk.joint[j]] * 4; ND[e + 3]++; if (offJ(S, j)) ND[e + 2]++; }
    const a0 = pk ? S.av[0] + gs : Infinity, a1 = pk ? S.av[1] + gp : Infinity, eng = engines(f0), cab = rk.sets - 1; let ns = 0, np = 0, below = true, lead = 0, short = 0; // below: every set before this one stands whole. lead: the further engines that stand, in their order. short: the parts that the inventory lacks for all the engines of her form
    for (let e = 0; e < rk.sets; e++) { const gone = ND[e * 4 + 2], all = ND[e * 4 + 3]; ns += ND[e * 4]; np += ND[e * 4 + 1]; if (all === 0) { S.open[e] = 0; continue; }
      const half = 2 * gone <= all, lack = Math.max(0, ns - a0, np - a1), c = S.carry && e < cab ? S.carry[e] : 0; if (e < cab) { if (e > 0 && half && lead === e - 1) lead = e; short = lack; }
      if (e > 0) { S.open[e] = gone > 0 && (half || (below && lack <= (all > gone ? LOAD : 0) && (!pk || pk.bands >= c || f0 % 2 === 1))) ? 1 : 0; // (a set that she began goes on while it lacks a load at the most)
        if (S.open[e]) { if (!S.up) S.up = e; } else if (gone > 0 && !S.set) { S.set = e; S.need[0] = ns - gs; S.need[1] = np - gp; S.need[2] = c; } }
      if (gone > 0) below = false; }
    if (f0 % 2) S.up = eng - 1; // on the way to a form of an odd number she puts its engine up
    if (lead < eng - 1 && short > LOAD) { S.next = 2 * lead; return; } // an engine is lost, and the parts for it are not there: the form of the engines that stand, with its cabin
    if (!below || go > 0 || todo || f0 >= F - 1) return; // the plane stands whole in her form (a damaged part does not hold the next form up)
    if (f0 % 2) { S.next = f0 + 1; return; } // the engine stands: now its cabin
    const e = eng, b = f0 > 0 && f0 + 2 < F ? 2 : 0, c = S.carry ? S.carry[e] : 0, w0 = Math.max(FD[0], FD[b]), w1 = Math.max(FD[1], FD[b + 1]); // the next engine's set, and what it costs with its cabin (the second engine: alone)
    if (!pk || (w0 <= S.av[0] && w1 <= S.av[1] && pk.bands >= c)) { S.next = f0 + 1; S.up = e; } else { S.set = e; S.need[0] = w0; S.need[1] = w1; S.need[2] = c; }
  }
  const lacks = (S, c, p, fast) => (c !== 1 && c !== 2 ? false : inv(S) && !S.back ? (fast || credit(S, p) ? S.av[c - 1] : c === 1 ? S.sticks : S.paper) <= 0 : !fast && !credit(S, p) && (c === 1 ? S.sticks : S.paper) <= 0); // is there no stick or no square for part p: in her load, or (build 204) in the inventory for a fast part or a modification. On the way back to the last size parts are free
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
      if (ha && hb) { if (m & OFF) return (m & 64) ? 0 : 4; return (m & 100) !== 0 ? 1 : 3; } // build 189: a stick that stands too far off its design to glue (the step's mark 128): a damaged one comes off, and one that is not built waits until one of its joints goes
      return (m & 64) !== 0 && ((ha && S.gone[b] !== 0) || (hb && S.gone[a] !== 0)) ? 1 : 0;
    }
    const s = p - nS;
    for (let e = 0; e < 4; e++) { const j = St.sq[s * 8 + e], k = St.sq[s * 8 + 4 + e]; if (S.on[j] !== 1 || S.gone[j] !== 0 || (k !== NONE && (S.mrk[k] & (100 | OFF)) !== 0)) return 0; } // (build 189: no paper on a stick that comes off)
    return S.poff[s] ? 0 : 2; // build 192 (Tony's answer of 2026-12-17, 22:08): no paper that overspeed would peel again (the step's flag): it waits until the plane slows
  }
  function held(S, j) { // build 168: the sticks whose glued end holds joint j in her copy: built, not snapped or severed, and that end not cracked
    const St = S.St, nS = St.nS; let c = 0;
    for (let e = St.inc[j]; e < St.inc[j + 1]; e++) { const k = St.inc[e] >> 1, end = St.inc[e] & 1; if (k < nS && (S.mrk[k] & 100) === 0 && (S.mrk[k] & (1 << end)) === 0) c++; }
    return c;
  }
  const credit = (S, p) => S.form > 0 && S.rk.alt[p] === 1 && !S.reach[p]; // build 169: a part of a modification that never stood on the plane as it is now: a pop's part, with no walk for a load. (The start plane's own tips grow at her pace)
  function takeOff(S, p) { const St = S.St, nS = St.nS; S.mrk[p] = p < nS ? (S.mrk[p] | 64) : 255; if (fits(S, p)) return; S.reach[p] = 0;
    if (p < nS) for (const j of [St.lnk[p * 4], St.lnk[p * 4 + 1]]) { let any = false; for (let e = St.inc[j]; e < St.inc[j + 1] && !any; e++) { const k = St.inc[e] >> 1; if (k < nS && (S.mrk[k] & 64) === 0) any = true; } if (!any) { S.gone[j] = 1; S.on[j] = 0; } } // (a joint with no stick left goes with its last one, as the step's search finds it)
  } // a part that she takes off, in her copy (test/cpu_step.js's takePart). Build 189: one of her form, off a stick that stands too far off its design, stays of the plane's last size, as she builds it again. Build 205: one that her form does not have is no longer of that size
  function apply(S, p) { // part p built, in her copy of the plane (test/cpu_step.js's buildPart): a stick whole, with the joint that it brings (that joint's other sticks are not built yet); a paper square whole
    const St = S.St, nS = St.nS;
    if (p >= nS) { S.mrk[p] = 0; S.reach[p] = 1; return; }
    const a = St.lnk[p * 4], b = St.lnk[p * 4 + 1], j = S.gone[a] !== 0 ? a : S.gone[b] !== 0 ? b : -1;
    if (j >= 0) { S.gone[j] = 0; S.on[j] = 1; for (let e = St.inc[j]; e < St.inc[j + 1]; e++) { const k = St.inc[e] >> 1; if (k < nS && k !== p) S.mrk[k] |= 96; } }
    S.mrk[p] = 0; S.reach[p] = 1;
  }
  function sync(S, Sx) { // her copy from the newest read, with the parts that she sent since that read's step
    if (S.ver === Sx.ver) return;
    for (let k = 0; k < S.St.nS; k++) { const m = Sx.mrk[k]; if ((m & 36) !== 0 && (m & 64) === 0 && (S.mrk[k] & 36) === 0) { S.gap = true; break; } } // build 205: a stick snapped or severed since her last read
    S.mrk.set(Sx.mrk); S.gone.set(Sx.gone); S.on.set(Sx.on); S.poff.set(Sx.poff); S.ver = Sx.ver; // build 192: and the paper's flags
    for (let p = 0; p < S.mrk.length; p++) if (S.mrk[p] === 0) S.reach[p] = 1; // what is whole in this read was built: the plane's last size (build 158)
    let c = 0; for (let i = 0; i < S.qn; i++) if (S.qs[i] > Sx.step) { S.qs[c] = S.qs[i]; S.qp[c] = S.qp[i]; c++; } S.qn = c;
    for (let i = 0; i < S.qn; i++) { const q = S.qp[i]; if (q < 0) { const t = -1 - q; if (t < S.St.nS ? (S.mrk[t] & 64) === 0 : S.mrk[t] !== 255) takeOff(S, t); } else if (can(S, q)) apply(S, q); } // (build 169: a take that no read shows yet as a negative part)
  }
  function pick(S, sup, only) { // the next part, or -1. S.lack: a part waits that her load has no stick or no paper for. S.left: the parts that she could build now. only (build 158): she looks at these parts alone (1 for each), or at all
    const St = S.St, rk = S.rk, m = St.nS + St.nQ, nS = St.nS, at = S.at, o = S.mid, cc = S.cc, shut = !only && rk.sets > 1; if (shut) gates(S); else S.next = -1; S.lackS = false; S.lackP = false;
    let low = 1e9, lowAll = 1e9, lowPop = 1e9, left = 0; S.lack = false; S.miss.fill(0); // lowAll (build 171): the lowest ring of what she can build at all, her load or not. lowPop (build 205): the lowest ring of a modification's parts
    for (let p = 0; p < m; p++) { // what she can build, and the lowest ring of what her load allows
      if (S.mrk[p] !== 0 && fits(S, p) && !stands(S, p) && !(only && only[p] === 0)) S.miss[rk.ring[p] + 2]++;
      let c = only && only[p] === 0 ? 0 : can(S, p); if (shut && c === 1 && (S.mrk[p] & 64) !== 0 && (S.gone[St.lnk[p * 4]] !== 0 || S.gone[St.lnk[p * 4 + 1]] !== 0)) { const e = rk.setOf[rk.ring[p]]; if (e > 0 && !S.open[e]) c = 0; } cc[p] = c; if (c === 0) continue; // (build 204: no new joint on a set that is shut)
      left++;
      const r = rk.ring[p] + (p < nS && (S.mrk[p] & 64) === 0 ? S.tries[p] : 0); if (r < lowAll) lowAll = r;
      if (lacks(S, c, p, sup)) { S.lack = true; if (c === 1) S.lackS = true; else S.lackP = true; continue; }
      if (credit(S, p)) { if (r < lowPop) lowPop = r; } else if (r < low) low = r;
    }
    if (lowPop <= lowAll && lowPop < low) low = lowPop; // build 171: a modification's credit spares her the trips while she pops it, and never lets it run ahead of a lower ring's part that waits for her load (build 169 popped the whole cabin at ring 9 when her load ran out)
    S.left = left;
    let w = 0; for (let i = 0; i < S.ow; i++) if (cc[S.owed[i]] !== 0) S.owed[w++] = S.owed[i]; S.ow = w; // a twin that stands already, or that she cannot build, is owed no more
    S.pay = S.ow > 0;
    if (S.pay) { const q = S.owed[0], c = cc[q]; return lacks(S, c, q, sup) ? -1 : q; } // the twin first; with no load for it, the load first (plan), so no side runs ahead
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
  function there(S, p) { const St = S.St, nS = St.nS; if (p < nS) return (S.mrk[p] & 64) === 0 && !offJ(S, St.lnk[p * 4]) && !offJ(S, St.lnk[p * 4 + 1]); if (S.mrk[p] === 255) return false; for (let e = 0; e < 4; e++) if (offJ(S, St.sq[(p - nS) * 8 + e])) return false; return true; } // build 205: is part p on the plane, whole or damaged
  function toTake(S) { // build 205: the next part to take off, or -1: a part on the plane that her form does not have, once what takes its place stands (proc/grown.js's after: the three rings up to it have every
    // part of her form), from the outside in (away). Of parts as far out she takes the nearest
    const rk = S.rk, at = S.at, o = S.mid; let best = -1, bd = Infinity, aw = -1;
    for (let i = 0; i < S.alts.length; i++) { const p = S.alts[i]; if (best >= 0 && rk.away[p] < aw) break; if (fits(S, p) || !there(S, p)) continue; const a = rk.after[p]; if (a > 0 && S.miss[a + 2] + S.miss[a + 1] + S.miss[a] > 0) continue;
      midOf(S, p); const d = (o[0] - at[0]) * (o[0] - at[0]) + (o[1] - at[1]) * (o[1] - at[1]) + (o[2] - at[2]) * (o[2] - at[2]); if (d < bd) { bd = d; best = p; aw = rk.away[p]; } }
    return best;
  }
  function sent(S, p) { // she sent part p: it is owed no more, and beyond the start plane its twin is owed now
    const rk = S.rk;
    if (S.ow > 0 && S.owed[0] === p) { S.owed.copyWithin(0, 1, S.ow); S.ow--; return; }
    const even = S.St.forms > 1 && engines(S.form) % 2 === 0, t = (even ? rk.mirror2 : rk.mirror)[p]; if (t >= 0 && rk.ring[p] > 0 && (even || rk.side[p] !== 0) && fits(S, t) && S.ow < OW) S.owed[S.ow++] = t; // (build 205: with an even count of engines, about that plane's own middle)
  }
  const stepsOf = (sec) => Math.max(1, Math.round(sec * T.rate));
  function plan(S, Sx, I, k, flying) { // once for each drawn frame's answer. k: the newest step that the CPU recorded. She sends the parts whose work ends within the next AHEAD steps, each at its own step
    sync(S, Sx);
    if (!flying || !I.live || k + 1 < S.hold) { if (S.free < k) S.free = k; S.now = 0; if (S.pk && S.form0 === 0) S.form = Math.min(S.pk.form, S.St.forms - 1); return; } // only in a cruise (no part is built in a throw's crash), and never in a replay: the log holds her parts
    if (inv(S)) avail(S, I); // build 204
    const sup = k < S.until, St = S.St, nS = St.nS, P = St.pos;
    if (S.now === 0 && S.free < k) S.free = k; // she was at rest: a part that she begins now takes its time from now. At work or on a way, her time runs from the end of her last part
    if (S.gap) { S.free = Math.max(S.free, k) + GAP; S.gap = false; } // build 205: something broke since her last read (sync)
    for (let guard = 0; guard < 2 * AHEAD; guard++) {
      const fast0 = sup || S.back, p = pick(S, fast0, S.back ? S.reach : null); // build 158: after Home she builds back to the last size at the super build's pace, and she looks at that size's parts alone
      if (S.next >= 0) { // build 205: another form from here on, into the log
        const s = Math.max(S.free, k + 1); if (s > k + AHEAD) { S.now = 2; return; } if (!FBF.inputs.insert(I, s, 15, S.next, 0, 0)) return;
        S.form = S.next; S.next = -1; S.pop = 0; S.ow = 0; S.pay = false; continue;
      }
      const q = S.pay || (S.pop > 0 && !S.off && p >= 0 && credit(S, p)) ? -1 : toTake(S); // a twin that she owes and the rest of a pop come first
      if (q >= 0) { // build 205: a part that her form does not have, in pops
        midOf(S, q); const inPop = S.off && S.pop > 0, s = Math.max(S.free + stepsOf(Math.hypot(S.mid[0] - S.at[0], S.mid[1] - S.at[1], S.mid[2] - S.at[2]) / (fast0 || inPop ? SP.superBuild.speed : SP.speed) + SP.superBuild.fix), k + 1);
        if (s > k + AHEAD) { S.now = 2; return; }
        const y = inv(S) && !S.back && S.mrk[q] === 0 ? (q < nS ? 1 : 2) : 0; if (!FBF.inputs.insert(I, s, 8, q, y, 0)) return; // (build 204: a whole part goes back into the inventory; build 205: not on the way back to the last size, whose parts are free)
        if (y) S.av[y - 1]++; if (S.qn < QN) { S.qs[S.qn] = s; S.qp[S.qn] = -1 - q; S.qn++; }
        takeOff(S, q); S.free = s; S.at[0] = S.mid[0]; S.at[1] = S.mid[1]; S.at[2] = S.mid[2]; S.took++; S.now = 2; S.pop = inPop ? S.pop - 1 : POP - 1; S.off = true; continue;
      }
      if (S.off) { S.off = false; S.pop = 0; }
      if (S.back && p < 0) { S.back = false; continue; } // the plane has its last size again: the next part comes at her own pace, from her load
      if (p < 0) {
        if (!S.lack || (inv(S) && !(S.lackS && S.av[0] > 0) && !(S.lackP && S.av[1] > 0))) { S.now = 0; return; } // nothing to do, or (build 204) nothing in the inventory for it
        let e = -1, ed = Infinity; for (const j of S.eng) if (S.on[j] === 1 && S.gone[j] === 0) { const d = Math.hypot(P[j * 4] - S.at[0], P[j * 4 + 1] - S.at[1], P[j * 4 + 2] - S.at[2]); if (d < ed) { ed = d; e = j; } }
        if (e < 0) { S.now = 0; return; } // no engine on the plane: no new load
        const s = S.free + stepsOf(ed / SP.speed); if (s > k + AHEAD) { S.now = 1; return; } // on her way to the nearest engine
        S.free = s; S.at[0] = P[e * 4]; S.at[1] = P[e * 4 + 1]; S.at[2] = P[e * 4 + 2]; load(S); S.loads++;
        continue;
      }
      if (S.cc[p] === 4) { // build 189 (Tony's A of 2026-12-17, 16:39): a damaged stick that stands too far off its design to glue comes off, and the paper glued on it first (a square with an edge
        // on it that is not peeled: the step's take refuses a stick with paper on it). Each take costs her the walk and the part's own work, and no load. Once a joint has no built stick left the
        // pieces' search takes it out of the step, and her order brings it back at its design's place with the stick that it joins by (a stick that brings a joint)
        let d = p; for (let sq = 0; sq < St.nQ && d === p; sq++) { const ms = S.mrk[nS + sq]; if (ms === 255) continue; for (let e = 0; e < 4; e++) if (St.sq[sq * 8 + 4 + e] === p && !((ms >> e) & 1)) { d = nS + sq; break; } }
        midOf(S, d);
        const s = Math.max(S.free + stepsOf(Math.hypot(S.mid[0] - S.at[0], S.mid[1] - S.at[1], S.mid[2] - S.at[2]) / (fast0 ? SP.superBuild.speed : SP.speed) + (fast0 ? SP.superBuild.fix : d < nS ? SP.stick : SP.patch)), k + 1);
        if (s > k + AHEAD) { S.now = 2; return; } // at work on it
        if (!FBF.inputs.insert(I, s, 8, d, 0, 0)) return;
        if (S.qn < QN) { S.qs[S.qn] = s; S.qp[S.qn] = -1 - d; S.qn++; }
        takeOff(S, d); S.free = s; S.at[0] = S.mid[0]; S.at[1] = S.mid[1]; S.at[2] = S.mid[2]; S.took++; S.now = 2;
        continue;
      }
      const pop = credit(S, p), inPop = pop && S.pop > 0, fast = fast0 || inPop; // build 169: a modification's part comes in a pop: the first after her walk, the rest at the super build's pace, with no walk for a load
      midOf(S, p);
      const c = can(S, p), walk = Math.hypot(S.mid[0] - S.at[0], S.mid[1] - S.at[1], S.mid[2] - S.at[2]) / (fast ? SP.superBuild.speed : SP.speed), fix = fast || pop ? SP.superBuild.fix : p < nS ? SP.stick : SP.patch;
      const s = Math.max(S.free + stepsOf(walk + fix), k + 1);
      if (s > k + AHEAD) { S.now = 2; return; } // at work on it: it joins the log in a later frame
      const y = inv(S) && !S.back && c < 3 ? c : 0; // build 204: what the part takes out of the inventory
      if (!FBF.inputs.insert(I, s, 7, p, y, 0)) return; // the part, at the step where her work on it ends
      if (y) S.av[y - 1]--;
      if (S.qn < QN) { S.qs[S.qn] = s; S.qp[S.qn] = p; S.qn++; }
      if (p < nS && (S.mrk[p] & 64) === 0 && S.tries[p] < 255) S.tries[p]++;
      sent(S, p); apply(S, p); S.free = s; S.at[0] = S.mid[0]; S.at[1] = S.mid[1]; S.at[2] = S.mid[2]; S.built++; S.now = 2;
      if (pop) S.pop = inPop ? S.pop - 1 : POP - 1; else S.pop = 0;
      if (!fast && !pop) { if (c === 1) S.sticks--; else if (c === 2) S.paper--; }
    }
  }
  function charge(S, dt, flying) { if (flying && S.charge < 1) S.charge = Math.min(1, S.charge + dt / SP.superBuild.charge); } // the super build charges in a cruise, by the flight's own time
  function superBuild(S, k) { if (S.charge < 1) return false; S.charge = 0; S.until = k + Math.round(SP.superBuild.run * T.rate); return true; } // the super build: from step k its run
  const setName = (S, e) => (e === S.rk.sets - 1 ? 'the cabin' : 'engine ' + (e + 1));
  function waits(S) { // build 204: what she puts up, or what the next set still waits for
    if (S.back) return ''; if (S.up) return ' She puts up ' + setName(S, S.up) + '.'; if (!S.set) return '';
    const a = Math.max(0, S.need[0] - S.av[0]), b = Math.max(0, S.need[1] - S.av[1]), c = Math.max(0, S.need[2] - S.pk.bands), w = []; if (a) w.push(a + (a === 1 ? ' stick' : ' sticks')); if (b) w.push(b + (b === 1 ? ' paper square' : ' paper squares')); if (c) w.push(c + (c === 1 ? ' band' : ' bands'));
    return w.length ? ' For ' + setName(S, S.set) + ' she needs ' + w.join(' and ') + ' more.' : '';
  }
  function say(S, k) { // her line for the status: what she does, her load and the parts that wait
    const what = k < S.until ? 'super builds' : S.back ? 'builds back to the last size' : S.now === 2 ? (S.off ? 'takes parts off' : S.pop > 0 ? 'pops parts on' : 'builds') : S.now === 1 ? 'fetches a load' : 'rests';
    return 'The spider ' + what + ': ' + S.built + ' parts built, ' + S.left + ' in reach, ' + S.sticks + ' sticks and ' + S.paper + ' paper on her.' + (inv(S) || (S.pk && S.up) ? waits(S) : '');
  }
  return { GAP: GAP, make: make, reset: reset, plan: plan, pick: pick, can: can, apply: apply, sync: sync, charge: charge, superBuild: superBuild, say: say, midOf: midOf, held: held, AHEAD: AHEAD, sent: sent, toTake: toTake, POP: POP, gates: gates, setName: setName, engines: engines };
})();
