// The growth generator: build 94's GROW and growBuild (flight.js lines 1777 to 1919), ported as they are, and its growPlane (lines 1920 to 1937), which places the crew box
// by the neutral point from the lattice: plane(stage), on the air's lattice (proc/lattice.js, one panel a square). From build 130 plane() makes the game's frames, and build 94's
// own frames (its places and its shapes, for the port's checks and the studies) live in test/b94_frames.js. After build 129 (Tony's calls, 2026-12-11): the flaps' strips
// (GROW.flap: paper half a stick long past each trailing stick, on a spar at each end, on the wing, the tailplane and the fins), the two small stages' wider tailplanes, and
// their longer keel and nose in the rule's reach (keel, nose).
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.grow = (function () {
  'use strict';
  const PHYS = FBF.PHYS, D2R = FBF.D2R, len = FBF.vec.len, cross = FBF.vec.cross;
  // Build 205, the forms of the matchstick plane (Tony, 2026-12-22, 11:40: "split half the crew cab, so two props is an equal balanced plane, which is then modified back down when more engines are
  // added. This patern can return for 4 props as well. The cabin is meant to go on and off between each engine upgrade."). The design holds the parts of every form, and each part has the forms that
  // hold it as bits (fm). Form 0: one engine. Then two forms for each further engine: the plane with that engine and no cabin, and the same plane with its cabin (build 209: with the third and the fifth engine the right hull is still a fuselage while the cabin is down, and it is an engine on the wing once the whole cabin stands on the middle hull)
  // Build 223, the long wing (Tony, 2026-12-24, 15:03: "We should actually just grow more wing  on the super build overage. Rather than dropping engines in that aren't scheduled.", and: "And tail duh."): past the FORMS forms stand the plane's longer planes, STEPS of them for each
  // count of engines up to LONGS. Such a plane has the engines, the hulls and the cabin of its own rank, and at both ends more of the straight wing, more of the tailplane, and at last the tips. Every part of it is a part of a plane with two engines more, so the frame, the lattice and the
  // GPU's tables stay as they were. For the same reason a plane with four or five engines has no longer one. Step k (0 to STEPS - 1) reaches 4 + k bays past its rank's own straight wing (that rank's own tip takes 3 bays), and k + 1 bays past its rank's own tailplane, on each side
  const FORMS = 9, STEPS = 6, LONGS = 3, BASE = (1 << FORMS) - 1, longF = (E, k) => 1 << (FORMS + STEPS * (E - 1) + k), allK = (E) => longF(E, STEPS) - longF(E, 0), ext = (f) => { let b = f; for (let E = 1; E <= LONGS; E++) if ((f >> (2 * (E - 1))) & 1) b |= allK(E); return b; }; // ext: a part that a rank's own form has, its longer planes have too
  const ALLF = ext(BASE), LASTF = 256, fromB = (f) => BASE & ~((1 << f) - 1), fromF = (f) => ext(fromB(f)), HALF = ext(68), FULL = ext(272), TWIN = ext(238); // the forms with the cabin's two halves (2, 6), those with the whole cabin (4, 8), and those with two fuselages (1, 2, 3, 5, 6, 7: build 209)
  const hullF = [ALLF, fromF(1), fromF(3), fromF(5), fromF(7)]; // each hull comes with its engine: the middle, the right, the left, the outer right, the outer left
  const fuseF = (h) => (h === 0 ? ALLF : h === 1 ? TWIN : 0); // build 209: the forms in which hull h is a fuselage. In its other forms it is an engine on the wing
  const HULL = { BW: 24, BH: 41 }; // mm: a fuselage's truss, and a boom's, a triangle at each station: its top chord on the props' line, its two lower chords BW to each side and BH under it (sides of 47.5 mm). Build 201: exported for the hamster's wheel that stands in its front rank's place
  const GROW = { inc: 1.5, margin: 0.12, chord: 4, boomX: 5, pairStep: 5, drop: 1, warren: 40, finBays: 2, flap: 0.5, flapGap: 2, // flap: a strip's depth in stick lengths (Tony: "Stretch trailing squares a half length of control surface"); flapGap: mm a strip's tip keeps from a break in its edge's line, so each side of the break bends on its own spar
    stages: [
      { name: 'one hull', props: 1, single: true, half: 6, windows: 0, rows: 2, flat: 1, strutAt: 6, dih: [7, 7], sweep: 14, inc: 4, tailArm: 3, tailHalf: 3, tailChord: 2, finRows: 1, bands: 4, keel: 10, keelMin: 10, start: 4, gear: { at: 1, brace: 2, track: 4, stance: 8.5, pin: 10, back: 24 } }, // build 159, the game's plane. Build 165: its landing gear, and a nose one bay shorter (keel 10, from 11), which balances the gear's weight ahead of the balance point
      // (Tony, 2026-12-15: "You can start with 1 tail", "The small plane should be nimble"; and after he flew build 159: "A little bit of wing sweep angle is desirable. Lower dihedral is desirable.
      // Stable flight is desirable."): one hull, the keel, with the prop at its front and one tail with one fin at its back. single: no booms. start: the start plane's half span in bays
      // (proc/grown.js): the keel, the whole tail and the wing's inner 0.38 m. The numbers are Claude's, from the rigid study of the plane at each span of its growth and from flights on the
      // CPU step (spec 9.1; tools/stage_scan.js, tools/stage_study.js, tools/fly_stage.js):
      // - the tail (tailHalf 3, tailChord 2: 0.035 m2, 28% of the whole wing). With a tail of 12% of its wing, and with one of 21%, a whole plane fell into a stall and dive cycle that did not
      //   end, after a speed 36% over its trim (a super build, or Home's build back). With 28% a speed 67% over the trim dies out in 9 s
      // - the wing's sweep and its dihedral (build 160: sweep 14, dih 7; build 159: no sweep, dih 12). A swept wing rolls back from a slip as a wing with a dihedral does, more so the more
      //   it lifts. So 7 degrees of dihedral hold a straight line where the straight wing took 12: the spiral's root is -0.06 to -0.04 a second at each span of the growth (with a sweep of
      //   12 and a dihedral of 7 the root is 0; each 2 degrees of sweep stand for 1 degree of dihedral). The swept wing's lift also moves back as the wing grows, so the margin falls less
      //   with the growth, the keel is a bay shorter (11 bays ahead of the wing), and the plane keeps one angle to the air, 4 degrees, from its start to its whole span
      // - the wing's angle to the keel (inc 4): the margin falls from 0.30 at the start to 0.18 on the whole plane, and the plane slows from 4.6 m/s to 3.6 m/s as it grows (the hull does not
      //   grow yet, so the small plane is nose-heavy). The whole wing meets the air at 8 degrees, well short of its stall
      { name: 'matchstick plane', props: 1, single: true, forms: true, hulls: [0, 6, -6, 12, -12], reach: 6, windows: 0, rows: 2, flat: 99, strutAt: 99, dih: [0, 0], sweep: 0, tips: { bays: 3, rise: 15, sweep: 20 }, inc: 3, tailArm: 3, tailHalf: 3, tailChord: 2, finUp: 2, bands: 4, keel: 8, keelMin: 8, keelAhead: 8, start: 4, zp: -39, boomNose: 2, propMass: 0.005, hubMass: 0.003, gear: { at: 1, brace: 2, track: 4, stance: 8.5, pin: 30, back: 24 }, crew: { ahead: 5, windows: [1, 4] } },
      // The game's plane (build 166: a plane of hulls; build 168: five of them; build 169: the cabin; build 171: one fuselage, booms and one tailplane; build 205: its forms, above). Tony, 2026-12-15: "I
      // feel like we are forgetting the plane growing up", and "There is one matchstick plane stage, that grows smoothly from one prop to two props with an oddly big wing on one side, and then two props, and
      // the trim accounts off-balance configuration so the plane remains mostly stable as it goes. And it grows on to 5 props and more, in one smooth grow". 2026-12-16: "The whole should be more
      // contiguous, it feels like a plane on a plane on a plane with a camper van strapped on. The tails should at least look connected". hulls: the wing's rib over each hull, in the order in which they
      // come: the middle, the right, the left, the outer right, the outer left. reach: the bays of wing past the outermost hull (its last ones are the tip's: tips). zp: the fuselages' top
      // chord and their props' line. props stays 1 here: it is build 94's switch for booms and nacelles.
      // Build 209, the fuselages and the booms (Tony, 2026-12-22, 21:04 to 22:33; spec 2.2 of that day): "Can't the tail pylons come out of the back of the wing? Then we can put wheels on just the
      // fuselages, two split on one fuselage", "Basically turn the tail upside down. The rear elevator stays tge same size and position. The rudder will need to shore up sticks to brace out the
      // load", "The props tucked against the wing was desirable. The prop boom extends through the wing and back to the rudder", "Oh lose the seats or whatever". The middle hull is a fuselage in every
      // form. The right hull is one in the forms with two fuselages (TWIN): with two and with four engines, and while the plane goes on from there to the next engine, until the whole cabin stands on the
      // middle hull. Every other hull is an engine on the wing: a boom. boomNose: the bays that a boom reaches ahead of the wing. finUp: the rudder part's rows over the boom.
      // Claude's numbers, from the rigid study of each form (tools/forms_study.js, spec 9.1):
      // - a wing's engine has a tail that weighs more than its bays of wing, so each one draws the balance point back. Build 211: a ball of clay in its hub (hubMass, kg: 3 g) balances it, as on a model plane, and a prop with its shaft weighs 5 g (propMass; the hamster's wheel's 1.5 g come
      //   besides: PHYS.build.wheel). With the fuselages' noses of 8 bays, and the second fuselage that stands until the cabin is whole, each form has a margin of 0.06 to 0.35 of the chord at 0 degrees of attack (builds 205 to 208: 0.07 to 0.44)
      // - A design's margin is read at 0 degrees of attack from now on (test/unit.js), and each form flies out of a speed two thirds over its trim (tools/dive_out.js), the spec's rule since build 159. Builds 209 and 210 had props of 2 g, noses of 10 bays and no clay, and Claude read their margins at
      //   the slow flight's attack of 7 degrees alone (0.06 to 0.33). There the wing is near its stall, so its lift grows less than the tail's. At a lower attack, as in a dive, the forms of four and five engines had no margin at all (-0.12 to -0.07), and the strips that held their tails up pushed
      //   their noses farther down: they did not come out of a dive. Tony's phone showed it (the accept test's flown glide of 2026-12-23)
      // - The nose stays short and the prop light for the start plane's sake: with a margin of 0.2 it goes from stall to dive and back for more than 9 s after such a speed
      // - inc 3 (3.5 before): the two-prop plane with its cabin is the nose-heavy one (its tail's strips stand 8 degrees up in level flight), and the plane of five engines without its cabin is the tail-heavy one (3 degrees down)
      // - finUp 2: with one outer engine down the fins hold the nose at half of their travel, in every form
      // - tips: a rise of 15 degrees and a sweep of 20 over the last 3 bays bring a slip's roll back as the old wing's 7 and 14 degrees did over its whole span
      { name: 'one prop', props: 1, half: 11, windows: 0, rows: 2, flat: 6, strutAt: 8, dih: [15, 35], tailArm: 5, tailHalf: 9, tailChord: 2, finRows: 1, bands: 4, keel: 14 }, // tailHalf from 7 and the keel's reach from 12 (Tony's call 2A, 2026-12-11: the pitch margin on the true lattice)
      { name: 'little box', props: 2, half: 13, windows: 1, rows: 2, flat: 6, strutAt: 9, dih: [25, 45], tailArm: 11, tailHalf: 9, tailChord: 1, finRows: 3, bands: 4, nose: 4 }, // tailHalf from 7 and the nose's reach from 3 bays (the same call)
      { name: 'middle box', props: 3, half: 16, windows: 2, rows: 2, flat: 6, strutAt: 11, dih: [21, 41], tailArm: 10, tailHalf: 8, tailChord: 1, finRows: 3, bands: 15 }, // dih from [18, 38] at build 90: the deeper middle carries more of the lift on the flat, and the nose prop's twist banked it 1.8 deg at 80% levers
      { name: 'four props', props: 4, half: 19, windows: 2, rows: 2, flat: 6, strutAt: 13, dih: [15, 35], tailArm: 10, tailHalf: 10, tailChord: 1, finRows: 3, bands: 46 },
      { name: 'big daddy', props: 5, half: 22, windows: 3, rows: 3, flat: 6, strutAt: 15, dih: [15, 35], tailArm: 10, tailHalf: 12, tailChord: 1, finRows: 3, pylonFin: 1, bands: 154 }
    ] };
  /* The build from a stage and its placement (o.zp: the props' line; o.ahead, o.gapBays, o.noseBays, o.tailBays: the box's place;
     o.keelAhead: the one-prop keel's reach). Sticks are named by where they lie, so a stick keeps its name from one size to the next. */
  function growBuild(o) {
    const sticks = [], skins = [], byKey = new Map(), skinKeys = new Map(), p = 48; let part = '';
    const R = (v) => Math.round(v * 100), key = (q) => R(q[0]) + ',' + R(q[1]) + ',' + R(q[2]), m = (q) => [q[0] / 1000, q[1] / 1000, q[2] / 1000];
    const W8 = { m: 0, y: 0, z: 0 }, G8 = { box: { m: 0, y: 0 }, rest: { m: 0, y: 0 } }, PB = PHYS.build; let grp = 'rest'; // the weights as the plane is built, for the balance: all, and by group (the box's group moves with its place)
    let fm = ALLF; const wt = (mass, q) => { if (!(fm & LASTF)) return; W8.m += mass; W8.y += mass * q[1]; W8.z += mass * q[2]; G8[grp].m += mass; G8[grp].y += mass * q[1]; };
    const stick = (a, b, mark) => {
      const ka = key(a), kb = key(b), k = ka < kb ? ka + '|' + kb : kb + '|' + ka;
      let s = byKey.get(k);
      if (!s) { const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); s = { id: 'g' + k, a: m(a), b: m(b), mirror: null, part: part, of: hullNo, _a: a, _b: b }; if (o.forms) s.fm = 0; sticks.push(s); byKey.set(k, s); wt(mark && mark.wire ? PB.gear.wireMass * L / 1000 : PB.stick.mass * L / 48, [0, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]); } // (build 165: a link of the gear's wire has the wire's own mass. The weights here are the last form's: wt)
      if (mark) for (const f in mark) if (mark[f]) s[f] = true;
      if (o.forms) s.fm |= fm; // build 205: the forms of the plane that hold this stick
      return s.id;
    };
    const line = (a, b, mark) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(1, Math.ceil(L / 47.9)), q = []; for (let i = 0; i <= n; i++) q.push([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n]); for (let i = 0; i < n; i++) stick(q[i], q[i + 1], mark); return q; };
    const cell = (a, b, c, d, mark) => { const ids = [stick(a, b, mark), stick(b, c, mark), stick(c, d, mark), stick(d, a, mark)], k = ids.slice().sort().join('&'); if (skinKeys.has(k)) { if (o.forms) skinKeys.get(k).fm |= fm; } else { skins.push(Object.assign({ id: 'k' + skins.length, sticks: ids, part: part }, o.forms ? { fm: fm } : {})); skinKeys.set(k, skins[skins.length - 1]); const u = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], v = [d[0] - b[0], d[1] - b[1], d[2] - b[2]]; wt(PB.paper * 0.5e-6 * len(cross(u, v)), [0, (a[1] + b[1] + c[1] + d[1]) / 4, (a[2] + b[2] + c[2] + d[2]) / 4]); } };
    const fl = o.flap || 0, gap = GROW.flapGap, FL = { flap: true }; // the flaps' strips (o.flap: their depth in stick lengths; none in build 94's frames)
    const strip = (ra, rb, ta, tb) => { // a strip of paper from the trailing stick ra-rb back to the tips ta and tb, on a spar at each end; its far edge is free (a skin of three sticks: spar, root, spar)
      skins.push({ id: 'k' + skins.length, sticks: [stick(ra, ta, FL), stick(ra, rb), stick(rb, tb, FL)], part: part, free: true, fm: o.forms ? fm : undefined }); // a strip stays in its surface's part (wing, tail or fin), so the cell tree keeps it with its neighbors; its spars carry the mark flap
      wt(PB.paper * 0.5e-6 * len(cross([tb[0] - ra[0], tb[1] - ra[1], tb[2] - ra[2]], [ta[0] - rb[0], ta[1] - rb[1], ta[2] - rb[2]])), [0, (ra[1] + rb[1] + ta[1] + tb[1]) / 4, (ra[2] + rb[2] + ta[2] + tb[2]) / 4]);
    };
    const toward = (a, b, d) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); return [(b[0] - a[0]) * d / L, (b[1] - a[1]) * d / L, (b[2] - a[2]) * d / L]; }; // d mm from a toward b
    const pods = [], lumps = [], propMass = o.propMass || PB.prop, prop = (q) => wt(propMass + PB.wheel, [0, q[1] + 5, q[2]]); // a prop and the hamster's wheel at a band spar's front
    const T = { truss: true }, H = { hull: true }, TH = { truss: true, hull: true }, BR = { brace: true };
    const ch = GROW.chord, hs = o.hulls ? Math.max(...o.hulls.map(Math.abs)) + o.reach : o.half, ib = GROW.boomX, ti = Math.tan((o.inc || GROW.inc) * D2R), ts = Math.tan((o.sweep || 0) * D2R), zp = o.zp, zt = zp - GROW.drop * p, dw = GROW.warren, tc = o.tailChord || 2, rows = o.rows || 2;
    const single = !!o.single; // build 159: one hull (Tony, 2026-12-15: "You can start with 1 tail"). The keel carries the prop at its front and the tail with one fin at its back, and the plane has no booms
    const hullAt = single ? (o.hulls || [0]) : []; let hullNo = -1; // build 166 (Tony, 2026-12-15: "I feel like we are forgetting the plane growing up"; his call A: the plane grows up next, first to the second prop):
    // a plane of hulls. o.hulls: the wing's rib (bays from the middle line) under which each hull hangs, in the order in which the plane grows them. Each hull is the one hull's own:
    // its keel with its prop, its tail, its fin and its gear. hullNo: the hull that a new stick belongs to (a stick's `of`; -1: the wing's and its spars')
    const nose = o.props % 2 === 1, pairs = Math.floor(o.props / 2), outer = []; for (let k = 1; k < pairs; k++) outer.push(ib + k * GROW.pairStep); // a nose prop on odd planes; pairs on the booms, then outboard
    const ribs = pairs ? [ib].concat(outer) : [], chAt = (i) => ch + ribs.filter((e) => Math.abs(i + 0.5) < e).length, chRib = (i) => Math.max(chAt(i - 1), chAt(i)), chIn = chAt(0); // the wing tapers (Tony, build 89): the column of cells from i to i + 1 is one row deeper for each pair of engines outside it, its leading edge straight, so the middle, between the booms, is the deepest
    const midOf = (E) => (E % 2 ? 0 : 0.5 * o.hulls[1]), long = (has) => { let b = 0; for (let E = 1; E <= LONGS; E++) for (let k = 0; k < STEPS; k++) if (has(E, k)) b |= longF(E, k); return b; }; // build 223: the middle of a plane with E engines (its rib), and the bits of the longer planes that have a part
    // the wing: flat to o.flat, tipped up dih[0] to the struts, dih[1] beyond
    const brk = [[o.flat, 0], [o.strutAt, o.dih[0] * D2R], [Infinity, o.dih[1] * D2R]];
    const out = (a) => { let x = 0, z = 0, a0 = 0; for (const [end, g] of brk) { const d = Math.min(a, end) - a0; if (d > 0) { x += d * Math.cos(g); z += d * Math.sin(g); } a0 = end; if (a <= end) break; } return [x * p, z * p]; };
    const W = (i, j) => { const q = out(Math.abs(i)); return [Math.sign(i) * q[0], -j * p - q[0] * ts, -j * p * ti + q[1]]; }, // (build 160: o.sweep, degrees. Each rib stands back by its way from the middle line times the sweep's tangent, so the wing's squares lean back and its edges stay straight on each side. Only a plane with one hull takes a sweep so far: the booms' posts and the box's stations still stand at the straight wing's ribs)
       xAt = (i) => Math.sign(i) * out(Math.abs(i))[0];
    part = 'wing';
    // Build 205, a plane of forms: the wing is straight and level over its hulls, so it is the same on both sides of its middle in every form, whether that middle is a hull or lies between two. Its last bays on
    // each side are the tip: turned up and swept back (o.tips: bays, rise and sweep in degrees), for the roll that a dihedral gives. When a hull comes under the tip's place, the tip comes off, the
    // straight wing goes on, and a tip goes to the new end. So each end of a form has its own tip, as parts of its own. cols: each column of the wing: its ribs (from left to right), its forms
    const cols = [];
    if (o.forms && !o.boxOnly) {
      const TI = o.tips, gt = TI.rise * D2R, tr = (e, sg, u) => (j) => { const d = u * p * Math.cos(gt); return [e * p + sg * d, -j * p - d * Math.tan(TI.sweep * D2R), -j * p * ti + u * p * Math.sin(gt)]; }, rib = (i) => (j) => W(i, j), n8 = TI.bays, q3 = o.hulls[1] - n8; // q3: the first tip's rib
      for (let i = -(2 * o.hulls[1] + q3); i < 2 * o.hulls[1] + q3; i++) { const a = Math.abs(i + 0.5), r = i >= 0; cols.push({ a: rib(i), b: rib(i + 1), fm: (a < q3 ? BASE : a < o.hulls[1] + q3 ? fromB(r ? 1 : 3) : fromB(r ? 5 : 7)) | long((E, k) => Math.abs(i + 0.5 - midOf(E)) < q3 * E + Math.min(4 + k, o.hulls[1])), l: 's' + i, r: 's' + (i + 1) }); }
      const tips = [[q3, 1, 1], [-q3, -1, 7], [o.hulls[1] + q3, 1, 30], [-o.hulls[1] - q3, -1, 120], [2 * o.hulls[1] + q3, 1, fromB(5)], [-2 * o.hulls[1] - q3, -1, fromB(7)]]; // each tip: its root's rib, its side, its forms (the right one while one engine; the left one to two engines; and so on)
      tips.forEach(([e, sg, f0], t) => { for (let u = 0; u < n8; u++) { const f = f0 | long((E, k) => e === midOf(E) + sg * (q3 * E + o.hulls[1]) && 4 + k > o.hulls[1] + u), x = tr(e, sg, u), y = tr(e, sg, u + 1), nm = (v) => (v === 0 ? 's' + e : 't' + t + ',' + v); cols.push(sg > 0 ? { a: x, b: y, fm: f, l: nm(u), r: nm(u + 1), root: u === 0 ? 'a' : '' } : { a: y, b: x, fm: f, l: nm(u + 1), r: nm(u), root: u === 0 ? 'b' : '' }); } });
      for (const c of cols) { fm = c.fm; for (let j = 0; j < ch; j++) cell(c.a(j), c.b(j), c.b(j + 1), c.a(j + 1));
        if (fl) { const ra = c.a(ch), rb = c.b(ch), ta = c.a(ch + fl), tb = c.b(ch + fl), da = c.root === 'a' ? toward(ra, rb, gap) : [0, 0, 0], db = c.root === 'b' ? toward(rb, ra, gap) : [0, 0, 0]; strip(ra, rb, [ta[0] + da[0], ta[1] + da[1], ta[2] + da[2]], [tb[0] + db[0], tb[1] + db[1], tb[2] + db[2]]); } } // (a tip's strip has its own spar at its root: the edge's line breaks there)
      fm = ALLF;
    }
    if (!o.boxOnly && !o.forms) for (let i = -hs; i < hs; i++) for (let j = 0; j < chAt(i); j++) cell(W(i, j), W(i + 1, j), W(i + 1, j + 1), W(i, j + 1));
    if (!o.boxOnly && !o.forms && fl) { // the wing's strips: one behind each column. Where the dihedral breaks (at o.flat and o.strutAt), each side's strip keeps its own spar, its tip a gap short of the break
      const brkAt = (k) => Math.abs(k) === o.flat || Math.abs(k) === o.strutAt;
      for (let i = -hs; i < hs; i++) { const c = chAt(i), ra = W(i, c), rb = W(i + 1, c), ta = W(i, c + fl), tb = W(i + 1, c + fl), da = brkAt(i) ? toward(ra, rb, gap) : [0, 0, 0], db = brkAt(i + 1) ? toward(rb, ra, gap) : [0, 0, 0]; strip(ra, rb, [ta[0] + da[0], ta[1] + da[1], ta[2] + da[2]], [tb[0] + db[0], tb[1] + db[1], tb[2] + db[2]]); }
    }
    // the tail's stations, and the line of a boom: level to the wing's back edge where the booms leave it (the middle's), then down GROW.drop cells to the tailplane
    const yTE = -chIn * p, yT0 = -(chIn + o.tailArm) * p, yT1 = yT0 - tc * p, js = 1, ys = -js * p;
    const bz = (y) => (o.forms || y >= yTE ? zp : (y <= yT0 ? zt : zp + (zt - zp) * (yTE - y) / (yTE - yT0)));
    // a spar on the props' line at x, from y0 back to y1: a triangle truss (its top chord on the props' line, its two lower chords BW to
    // each side and BH under it (sides of 47.5 mm: build 82, shallower booms bent and swung the tail, so the elevator lost its grip), papered on all three faces, so it is stiff every way and in twist; build 82: a flat Warren let the
    // booms twist under the tail's load, the tail's angle changed, and the plane dived), hung from the wing's rib i on posts with
    // covering paper between them; hull marks its top chord as a prop's band spar
    const BW = HULL.BW, BH = HULL.BH, lo = (q, sd) => [q[0] + sd * BW, q[1], q[2] - BH]; // sides of 47.5 mm
    const truss = (top, topMark) => { // the triangle at each station, the chords, and the paper
      for (const q of top) { stick(q, lo(q, -1), T); stick(q, lo(q, 1), T); stick(lo(q, -1), lo(q, 1), T); }
      for (let k = 0; k + 1 < top.length; k++) { const a = top[k], b = top[k + 1]; stick(a, b, topMark); cell(a, b, lo(b, -1), lo(a, -1), T); cell(b, a, lo(a, 1), lo(b, 1), T); cell(lo(a, -1), lo(b, -1), lo(b, 1), lo(a, 1), T); }
    };
    const spar = (x, i, y0, y1, hull, label) => {
      part = label; const sw = -Math.abs(x) * ts; // build 166: a hull under a swept wing's rib stands back with that rib (0 on the middle line, and on a wing with no sweep)
      const pts = []; for (let y = y0; y >= y1 - 1e-6; y -= p) pts.push([x, y + sw, bz(y)]);
      truss(pts, hull ? H : T);
      if (hull && !(o.forms && hullNo > 0)) { prop(pts[0]); propAt.push({ at: m(pts[0]), of: hullNo, fm: fm, nose: true }); }
      const tops = []; for (let j = 0; j <= chRib(i); j++) tops.push(W(i, j)); // a post at every joint of the wing's rib, as deep as the deeper side
      const nPost = Math.max(1, ...tops.map((t) => Math.ceil(Math.abs(t[2] - zp) / 47.9))), post = (t, y) => { const q = []; for (let r = 0; r <= nPost; r++) q.push([x, y, t[2] + (zp - t[2]) * r / nPost]); for (let r = 0; r < nPost; r++) stick(q[r], q[r + 1], T); return q; };
      const P2 = tops.map((t, j) => post(t, -j * p + sw));
      for (let j = 0; j + 1 < tops.length; j++) { stick(tops[j], tops[j + 1], T); const fw = fm; if (o.forms && hullNo === 0) fm = fw & ~FULL; for (let r = 0; r < nPost; r++) cell(P2[j][r], P2[j + 1][r], P2[j + 1][r + 1], P2[j][r + 1], T); fm = fw; } // (build 169: the whole cabin pushes the middle hull's web out to its own walls, so the web's paper is not there in those forms)
      return pts;
    };
    const propAt = []; // build 205: each prop's place, its hull and its forms
    // Build 209, a hull's boom, in a plane of forms: one straight line from the prop, through the wing and back to the rudder. Its top chord is the wing's own rib under the wing, and level ahead of it and behind it. Its two
    // lower chords pass through the lower joints of the wing's two spars beside the rib (under rows 1 and 3), so the boom hangs on both spars. bT, bL: its joints at bay k ahead of the wing's front edge (under 0: behind it)
    const zTE = -chIn * p * ti, zTop = (k) => (k >= 0 ? 0 : k <= -ch ? zTE : k * p * ti), bT = (x, k) => [x, k * p, zTop(k)], onSpar = (k) => k === -1 || k === -3, bL = (x, k, sd) => (onSpar(k) ? [x + sd * p / 2, k * p, zTop(k) - 40] : [x + sd * BW, k * p, zTop(k) - BH]);
    const kT = -(ch + o.tailArm), kE = kT - tc, IN = { truss: true, brace: true }; // the bays of the tailplane's front edge and of its back edge. IN: a stick inside a truss, or one of the tail's braces, that no paper covers: it takes the faired drag, as a brace does
    const boom = (x, h, fuse) => { // hull h's boom. fuse: the forms in which the hull is a fuselage: the boom is then the tail's pylon alone, from the wing's rear spar back. In its other forms it runs on under the wing to a short nose, with its prop on a hub
      const F0 = fm, a = o.boomNose, frame = (k) => { if (onSpar(k)) return; stick(bT(x, k), bL(x, k, -1), T); stick(bT(x, k), bL(x, k, 1), T); if (k > kT) stick(bL(x, k, -1), bL(x, k, 1), T); else { const c = [x, k * p, zTE - BH]; stick(bL(x, k, -1), c, T); stick(c, bL(x, k, 1), T); } }; // (over the tailplane the rudder part's own line crosses the frame's lower stick)
      const bay = (k, mk) => { stick(bT(x, k), bT(x, k - 1), mk); for (const sd of [-1, 1]) cell(bT(x, k), bT(x, k - 1), bL(x, k - 1, sd), bL(x, k, sd), T); if (k - 1 > kT) cell(bL(x, k, -1), bL(x, k - 1, -1), bL(x, k - 1, 1), bL(x, k, 1), T); };
      part = 'pylon'; for (let k = -ch; k >= kE; k--) frame(k); for (let k = 1 - ch; k > kE; k--) bay(k, T);
      fm = F0 & fuse; if (fm) for (const sd of [-1, 1]) { stick(bL(x, -ch, sd), [x, -ch * p, zp], IN); stick(bL(x, -ch, sd), [x + sd * BW, -ch * p, zp - BH], IN);
        cell(bL(x, 1 - ch, sd), bL(x, -ch, sd), [x + sd * BW, -ch * p, zp - BH], [x + sd * BW, (1 - ch) * p, zp - BH], IN); } // the fuselage ends under the wing's back edge, and its last frame holds on to the pylon. The square on each side of its last bay takes the push of the pylon's lower chord into the fuselage's own: without it the chord ends at the wing's rear spar, and in a hard landing the tail's swing cracked the ties there
      fm = F0 & ~fuse; if (fm) { part = 'keel'; for (let k = a; k > -ch; k--) frame(k); for (let k = a; k > 1 - ch; k--) bay(k, H);
        const hub = [x, (a + 0.5) * p, -27]; stick(bT(x, a), hub, { truss: true, brace: true, hull: true }); for (const sd of [-1, 1]) stick(bL(x, a, sd), hub, IN); prop(hub); propAt.push({ at: m(hub), of: h, fm: fm });
        if (o.hubMass) { wt(o.hubMass, hub); lumps.push({ at: m(hub), mass: o.hubMass, fm: fm }); } } // build 211: a ball of clay in the hub balances the tail behind it, as on a model plane
      // the tail, upside down: under the pylon hangs the tail keel, a triangle as the fuselage's (the tailplane's spars and the pin hold on to it), and braces from the pylon's lower chords carry the rudder's and the tailplane's load
      fm = F0; part = 'tail'; const K = (k, sd) => [x + sd * BW, k * p, zt - BH], K0 = (k) => [x, k * p, zt - BH], Z = (k, i) => [x + i * p, k * p, zt];
      for (let k = kT; k >= kE; k--) for (const sd of [-1, 1]) { stick(Z(k, 0), K(k, sd), IN); stick(K(k, sd), K0(k), IN); if (k > kE) stick(K(k, sd), K(k - 1, sd), IN); stick(bL(x, k, sd), Z(k, 0), IN); if (k === kT || k === kE) stick(bL(x, k, sd), Z(k, sd), IN); }
      fm = F0;
    };
    let tailTip = null, strutRoot = null;
    grp = 'box';
    if (o.windows) {
      // the crew box: two cells wide and rows tall, its roof the wing's middle where they meet; window sections (three bays, one cell
      // tall, in the second row from the bottom) with a pillar bay at each side, ahead of the wing or behind it; a platform at each
      // window's sill for the crew's seats; a point at each end
      const wr = Math.max(0, rows - 2), nW = o.windows, nA = Math.min(nW, o.ahead || 0), nB = nW - nA, gA = nA ? (o.gapBays || 0) : 0, win = [];
      for (let w = 0; w < nA; w++) for (let b = 0; b < 3; b++) win.push(1 + gA + 4 * w + b);
      for (let w = 0; w < nB; w++) for (let b = 0; b < 3; b++) win.push(-chIn - 4 - 4 * w + b);
      const kf = 1 + gA + 4 * nA + (o.noseBays || 0), kb = -chIn - 1 - 4 * nB - (o.tailBays || 0), winSet = new Set(win), X = [-p, 0, p], Z = []; for (let r = 0; r <= rows; r++) Z.push(-r * p);
      const inWing = (k) => k <= 0 && k >= -chIn, top = (x, k) => (inWing(k) ? W(Math.round(x / p), -k)[2] : (k > 0 ? 0 : -chIn * p * ti)), bp = (x, k, r) => [x, k * p, r === 0 ? top(x, k) : Z[r]];
      part = 'box';
      for (let k = kb; k <= kf; k++) {
        for (let xi = 0; xi < 2; xi++) { if (!inWing(k)) stick(bp(X[xi], k, 0), bp(X[xi + 1], k, 0), T); stick(bp(X[xi], k, rows), bp(X[xi + 1], k, rows), T); }
        for (const x of [-p, p]) for (let r = 0; r < rows; r++) stick(bp(x, k, r), bp(x, k, r + 1), T);
      }
      for (let k = kb; k < kf; k++) {
        for (const x of [-p, p]) for (let r = 0; r <= rows; r++) stick(bp(x, k, r), bp(x, k + 1, r), T);
        if (!(inWing(k) && inWing(k + 1))) stick(bp(0, k, 0), bp(0, k + 1, 0), T);
        stick(bp(0, k, rows), bp(0, k + 1, rows), nose ? TH : T); // the floor's middle: the nose prop's band spar on odd planes
        for (const x of [-p, p]) for (let r = 0; r < rows; r++) if (!(winSet.has(k) && r === wr)) cell(bp(x, k, r), bp(x, k + 1, r), bp(x, k + 1, r + 1), bp(x, k, r + 1), T);
        for (let xi = 0; xi < 2; xi++) cell(bp(X[xi], k, rows), bp(X[xi + 1], k, rows), bp(X[xi + 1], k + 1, rows), bp(X[xi], k + 1, rows), T);
        if (!(inWing(k) && inWing(k + 1))) for (let xi = 0; xi < 2; xi++) cell(bp(X[xi], k, 0), bp(X[xi + 1], k, 0), bp(X[xi + 1], k + 1, 0), bp(X[xi], k + 1, 0), T);
      }
      part = 'seats';
      const zs = Z[wr + 1];
      for (const k of win) { for (const kk of [k, k + 1]) for (let xi = 0; xi < 2; xi++) stick([X[xi], kk * p, zs], [X[xi + 1], kk * p, zs], T); stick([0, k * p, zs], [0, (k + 1) * p, zs], T); for (let xi = 0; xi < 2; xi++) cell([X[xi], k * p, zs], [X[xi + 1], k * p, zs], [X[xi + 1], (k + 1) * p, zs], [X[xi], (k + 1) * p, zs], T); }
      part = 'cone';
      const cone = (k0, dir, len, ztip, hullNose) => {
        const per = []; per.push([-p, 0], [0, 0], [p, 0]); for (let r = 1; r <= rows; r++) per.push([p, r]); per.push([0, rows], [-p, rows]); for (let r = rows - 1; r >= 1; r--) per.push([-p, r]);
        const y0 = k0 * p, tip = [0, y0 + dir * len * p, ztip], n = per.length, P0 = per.map((q) => bp(q[0], k0, q[1]));
        let far = 0; for (const q of P0) far = Math.max(far, Math.hypot(q[0], tip[1] - y0, q[2] - ztip));
        const steps = Math.ceil(far / 47.5), rings = [];
        for (let s = 0; s < steps; s++) rings.push(P0.map((q) => { const t = s / steps; return [q[0] * (1 - t), y0 + (tip[1] - y0) * t, q[2] + (ztip - q[2]) * t]; }));
        for (let s = 0; s + 1 < steps; s++) for (let i = 0; i < n; i++) cell(rings[s][i], rings[s][(i + 1) % n], rings[s + 1][(i + 1) % n], rings[s + 1][i], T);
        for (let i = 0; i < n; i++) { stick(rings[steps - 1][i], tip, T); stick(rings[steps - 1][i], rings[steps - 1][(i + 1) % n], T); }
        if (hullNose) { const i = per.findIndex((q) => q[0] === 0 && q[1] === rows); for (let s = 0; s + 1 < steps; s++) stick(rings[s][i], rings[s + 1][i], H); stick(rings[steps - 1][i], tip, H); prop(tip); }
        return tip;
      };
      cone(kf, 1, 3, zp, nose);
      tailTip = cone(kb, -1, 3, zp, false);
      strutRoot = (sx) => [sx * p, ys, Z[rows]];
    } else {
      // one prop: its band spar is the keel, from the prop ahead of the wing back past the wing, with the crew's seats on it where the
      // box's first windows will be
      if (o.forms) { for (let h = 0; h < hullAt.length; h++) { const x = xAt(hullAt[h]), fuse = fuseF(h); hullNo = h; // build 209: a fuselage from its prop at its nose back to the wing's back edge, and every hull's boom
          fm = hullF[h] & fuse; if (fm) { spar(x, hullAt[h], o.keelAhead * p, yTE, true, 'keel'); if (h) { const q = [x, o.keelAhead * p, zp]; prop(q); propAt.push({ at: m(q), of: h, fm: fm, nose: true }); } }
          fm = hullF[h]; boom(x, h, fuse); } hullNo = -1; fm = ALLF; }
      else if (single) for (let h = 0; h < Math.max(1, hullAt.length); h++) { hullNo = h; spar(xAt(hullAt[h]), hullAt[h], (o.keelAhead || 5) * p, yT1, true, 'keel'); hullNo = -1; } // build 159: on a plane with one hull the keel runs back to the tail's last edge, and it carries the tail
      else spar(0, 0, (o.keelAhead || 5) * p, -(chIn + 2) * p, true, 'keel');
      if (!single) { // the seats come with the crew (Tony, build 81: "critters and seats come later"); the one hull has none yet
        part = 'seats';
        for (let k = 1; k <= 4; k++) for (const sx of [-1, 1]) stick([0, k * p, zp], [sx * p, k * p, zp], T);
        for (let k = 1; k < 4; k++) for (const sx of [-1, 1]) { stick([sx * p, k * p, zp], [sx * p, (k + 1) * p, zp], T); cell([0, k * p, zp], [sx * p, k * p, zp], [sx * p, (k + 1) * p, zp], [0, (k + 1) * p, zp], T); }
      }
      strutRoot = null;
    }
    grp = 'rest';
    if (o.boxOnly) { if (o.props >= 5 && tailTip) { grp = 'box'; part = 'pylon'; const a = tailTip, b = [0, yT0, zt], L = Math.hypot(b[1] - a[1], b[2] - a[2]), n = Math.ceil(L / 47.9), pts = []; for (let k = 0; k <= n; k++) pts.push([0, a[1] + (b[1] - a[1]) * k / n, a[2] + (b[2] - a[2]) * k / n]); truss(pts, T); } return { _box: G8.box }; } // a box-only build: just the weights that move with the box's place
    if (!single) for (const sx of [-1, 1]) spar(xAt(sx * ib), sx * ib, (pairs ? 3 : 0) * p, yT1, pairs > 0, 'boom'); // the booms carry the tail, and the first pair's props (a plane with one hull has none: its keel carries the tail)
    for (const i of outer) for (const sx of [-1, 1]) spar(xAt(sx * i), sx * i, 2 * p, -(ch + 2) * p, true, 'nacelle'); // outer pairs, a cell further back so their blades turn in other planes
    // the wing's spar (build 82): a Warren 40 mm deep under the quarter-chord line, from the box out to the tips (across the middle on the
    // one-prop plane), tied through the box at its middle row, so the wing bends as a beam and no long chain of sticks wobbles; and a
    // strut from the box floor's edge to each boom's inner lower chord, braced; all faired
    part = 'spar';
    const SD = 40, sparsAt = (c) => { const s = (o.spars || [1, 3]).slice(), r = chAt(c) - 1; if (r > s[s.length - 1]) s.push(r); return s; }; // rows 1 and 3, and in a deeper column one more, a row in from its back edge
    const under = (c, jj) => { const a = W(c, jj), b = W(c + 1, jj), sg = Math.sign(a[0] + b[0]) || 1, [qi, qo] = Math.abs(a[0]) < Math.abs(b[0]) ? [a, b] : [b, a], g = Math.atan2(qo[2] - qi[2], Math.abs(qo[0] - qi[0])); return [(a[0] + b[0]) / 2 + sg * SD * Math.sin(g), (a[1] + b[1]) / 2, (a[2] + b[2]) / 2 - SD * Math.cos(g)]; }; // under the middle of cell c, square to its panel (g: the panel's rise going outward, on either side)
    const cells = []; for (let c = -hs; c < hs; c++) if (!o.windows || c >= 1 || c <= -2) cells.push(c);
    const rowsJ = [...new Set([].concat(...cells.map(sparsAt)))].sort((a, b) => a - b), has = (c, jj) => cells.indexOf(c) >= 0 && sparsAt(c).indexOf(jj) >= 0;
    const mids = new Map(), umid = (c, jj) => { const a = c.a(jj), b = c.b(jj), sg = Math.sign(a[0] + b[0]) || 1, [qi, qo] = Math.abs(a[0]) < Math.abs(b[0]) ? [a, b] : [b, a], g = Math.atan2(qo[2] - qi[2], Math.abs(qo[0] - qi[0])); return [(a[0] + b[0]) / 2 + sg * SD * Math.sin(g), (a[1] + b[1]) / 2, (a[2] + b[2]) / 2 - SD * Math.cos(g)]; };
    if (o.forms) for (const jj of [1, 3]) { // build 205: the same Warren under each column, and a link between two columns that share a rib, in the forms that hold both
      for (const c of cols) { fm = c.fm; const mid = umid(c, jj); stick(c.a(jj), mid, BR); stick(mid, c.b(jj), BR); }
      for (const c of cols) for (const d of cols) if (c.r === d.l && (c.fm & d.fm)) { fm = c.fm & d.fm; stick(umid(c, jj), umid(d, jj), BR); }
      fm = ALLF; }
    else for (const jj of rowsJ) for (const c of cells) { if (!has(c, jj)) continue; const mid = under(c, jj); stick(W(c, jj), mid, BR); stick(mid, W(c + 1, jj), BR); if (has(c + 1, jj)) stick(mid, under(c + 1, jj), BR); }
    if (single) { for (let h = 0; h < hullAt.length; h++) { const hi = hullAt[h], xk = xAt(hi), sw = -Math.abs(xk) * ts; hullNo = h; if (o.forms) fm = hullF[h] & fuseF(h); if (fm) for (const jj of sparsAt(hi)) for (const sx of [-1, 1]) line(under(sx > 0 ? hi : hi - 1, jj), lo([xk, -jj * p + sw, zp], sx), BR); } hullNo = -1; fm = ALLF; } // build 162 (Tony, 2026-12-15: "Consider adding a little bracing for rigidity where appropriate"): on a plane with one hull, each spar's lower chord is tied to the keel's lower chord beside the middle line, four short sticks in all. Without them the wing sat on the keel's top line alone, each spar rocked on its one joint there, and the wing's two halves twisted against each other under their strips' load
    if (o.windows) {
      const zm = -p; for (const jj of sparsAt(0)) for (const sx of [-1, 1]) { const yy = -jj * p; stick([sx * p, yy, zm], under(sx > 0 ? 1 : -2, jj), BR); stick([0, yy, zm], [sx * p, yy, zm], T); } // the tie through the box at each spar
      part = 'strut';
      for (const sx of [-1, 1]) line(strutRoot(sx), lo([xAt(sx * ib), ys, zp], -sx), BR);
    }
    // the tail: a level tailplane across the booms' ends and beyond, a fin on each boom; five props and more add a pylon from the box's
    // tail to the tailplane's middle, with a small fin of its own
    part = 'tail';
    const tb = single ? 0 : ib, th = Math.max(o.tailHalf, tb); // tb: the station of the hull that carries the tail (the booms', or the keel's on a plane with one hull)
    if (hullAt.length > 1) { // build 171 (Tony, 2026-12-16: "The tails should at least look connected"; his call A): one tailplane across every hull's tail, swept as the wing (each column line stands
      // back by its way from the middle line times the sweep's tangent), so each hull's section meets the next one's edge. Build 166 to 170 gave each hull its own level tailplane at its
      // hull's stand-back: five steps of 71 mm. A hull's section reaches from its keel to the middle between it and the next hull (an outermost hull's to its own tailHalf), its column
      // lines a stick apart from its keel, so its keel's top chord is a line of it. Its two spars, a Warren under its leading and trailing rows, hold on its keel's lower chords and run on
      // into the next section's, so the tailplane is one beam held on each keel. A section is its hull's: it comes with that hull, and a line that two sections share comes with the first
      const xs = hullAt.map((hi) => xAt(hi)), ord = xs.map((x, h) => h).sort((a, b) => xs[a] - xs[b]), TSD = BH;
      const ty = (x, j) => yT0 - Math.abs(x) * ts - j * p, TP = (x, j) => [x, ty(x, j), zt];
      const lines = [], owner = []; // every column line across the tail, left to right, and the hull of the section on its right
      for (let r = 0; r < ord.length; r++) {
        const h = ord[r], xk = xs[h], bL = r ? 0.5 * (xs[ord[r - 1]] + xk) : xk - th * p, bR = r + 1 < ord.length ? 0.5 * (xk + xs[ord[r + 1]]) : xk + th * p;
        if (!r) { lines.push(bL); owner.push(h); }
        for (let i = -th; i <= th; i++) { const x = xk + i * p; if (x > bL + 24 && x < bR - 24) { lines.push(x); owner.push(h); } }
        lines.push(bR); owner.push(r + 1 < ord.length ? ord[r + 1] : -1);
      }
      const colHull = (c) => owner[c], keelAt = (x) => xs.findIndex((xk) => Math.abs(xk - x) < 1e-6);
      const order = []; for (let c = 0; c + 1 < lines.length; c++) order.push(c); order.sort((a, b) => colHull(a) - colHull(b) || a - b); // the sections in the order of the hulls, so a shared line comes with the first hull
      const tailF = (c, h) => (hullF[h] & BASE) | long((E, k) => Math.abs(0.5 * (lines[c] + lines[c + 1]) / p - midOf(E)) < th * E + 1 + k); // build 223: the forms of a column of the tailplane, for its hull h, and the longer planes that reach it
      part = 'tail'; const sk0 = skins.length;
      for (const c of order) {
        const xa = lines[c], xb = lines[c + 1]; hullNo = colHull(c); if (o.forms) fm = tailF(c, hullNo);
        for (let j = 0; j < tc; j++) cell(TP(xa, j), TP(xb, j), TP(xb, j + 1), TP(xa, j + 1));
        if (fl) strip(TP(xa, tc), TP(xb, tc), TP(xa, tc + fl), TP(xb, tc + fl)); // the tailplane's strips: one run across the whole tail
      }
      for (let i = sk0; i < skins.length; i++) skins[i].top = true; // build 210: the paper lies on top of the tailplane, over its spars, as on the wing
      const mid = (c, j) => { const xa = lines[c], xb = lines[c + 1], ka = keelAt(xa), kb = keelAt(xb); return ka >= 0 ? lo(TP(xa, j), 1) : kb >= 0 ? lo(TP(xb, j), -1) : [(xa + xb) / 2, (ty(xa, j) + ty(xb, j)) / 2, zt - TSD]; }; // a column beside a keel holds on its lower chord
      for (const c of order) for (const j of [0, tc]) { hullNo = colHull(c); if (o.forms) fm = tailF(c, hullNo); const m2 = mid(c, j); stick(TP(lines[c], j), m2, BR); stick(m2, TP(lines[c + 1], j), BR); if (c + 2 < lines.length) { hullNo = Math.max(colHull(c), colHull(c + 1)); if (o.forms) fm = tailF(c, hullNo) & tailF(c + 1, hullNo); stick(m2, mid(c + 1, j), BR); } } // (the spar's link into the next section comes with the later of the two hulls)
      hullNo = -1; fm = ALLF;
    } else
    for (let h = 0; h < Math.max(1, hullAt.length); h++) { // build 166: a tailplane on each hull of a plane of hulls, each across its own keel's end
      const xk = hullAt.length ? xAt(hullAt[h]) : 0, sw = -Math.abs(xk) * ts, TP = (i, j) => [xk + i * p, yT0 + sw - j * p, zt]; hullNo = hullAt.length ? h : -1; part = 'tail';
      for (let i = -th; i < th; i++) for (let j = 0; j < tc; j++) cell(TP(i, j), TP(i + 1, j), TP(i + 1, j + 1), TP(i, j + 1));
      if (fl) for (let i = -th; i < th; i++) strip(TP(i, tc), TP(i + 1, tc), TP(i, tc + fl), TP(i + 1, tc + fl)); // the tailplane's strips: one run across the whole tail
      if (th > tb) { // the tailplane's spars (Tony, build 89: the tail broke off under strong control, where it reaches past a boom): a Warren TSD deep under each of its edges, from each tip in to a cell inside the boom, so the part past the boom bends as a beam held on both sides of it
        const TSD = single ? BH : 24, tu = (i, j) => [xk + i * p + p / 2, yT0 + sw - j * p, zt - TSD], spanned = (i) => Math.abs(i + 0.5) > tb - 1; // on the keel the spars are as deep as the keel's truss, so their two middle joints are the keel's lower chords' own: the tailplane is a beam held on the keel's three chords
        for (const j of [0, tc]) for (let i = -th; i < th; i++) { if (!spanned(i)) continue; const m2 = tu(i, j); stick(TP(i, j), m2, BR); stick(m2, TP(i + 1, j), BR); if (i + 1 < th && spanned(i + 1)) stick(m2, tu(i + 1, j), BR); }
      }
    }
    hullNo = -1;
    part = 'fin';
    const fin = (x, nr, sw) => { for (let r = 0; r < nr; r++) for (let b = 0; b < GROW.finBays; b++) { const ya = yT1 + (b + 1) * p, yb = yT1 + b * p; cell([x, ya + sw, bz(ya) + r * p], [x, yb + sw, bz(yb) + r * p], [x, yb + sw, bz(yb) + (r + 1) * p], [x, ya + sw, bz(ya) + (r + 1) * p]); }
      if (fl) for (let r = 0; r < nr; r++) strip([x, yT1 + sw, bz(yT1) + r * p], [x, yT1 + sw, bz(yT1) + (r + 1) * p], [x, yT1 + sw - fl * p, bz(yT1) + r * p + (r === 0 ? gap : 0)], [x, yT1 + sw - fl * p, bz(yT1) + (r + 1) * p]); }; // a fin's strips: one run up its trailing edge; its lowest tip a gap over the tailplane's strip, so the two bend apart // the fins stand on the booms' last two bays, whatever the tailplane's depth
    const rudder = (x) => { // build 209, a boom's rudder part: a fin in the hull's middle plane, from the tail keel's foot up past the tailplane and through the pylon, and o.finUp rows over it, with a strip along its whole back edge
      const zs = [zt - BH, zt, zTE - BH, zTE]; for (let r = 1; r <= o.finUp; r++) zs.push(zTE + r * p); const at = (b, r) => [x, (kT - b) * p, zs[r]];
      for (let r = 0; r + 1 < zs.length; r++) { for (let b = 0; b < tc; b++) cell(at(b, r), at(b + 1, r), at(b + 1, r + 1), at(b, r + 1));
        if (fl) strip(at(tc, r), at(tc, r + 1), [x, (kE - fl) * p, zs[r] + (r === 1 ? gap : 0)], [x, (kE - fl) * p, zs[r + 1] - (r === 0 ? gap : 0)]); } }; // (the two strips beside the tailplane keep a gap off it, so each bends on its own spar)
    if (single) { for (let h = 0; h < hullAt.length; h++) { const xk = xAt(hullAt[h]); hullNo = h; if (o.forms) { fm = hullF[h]; rudder(xk); } else fin(xk, o.finRows, -Math.abs(xk) * ts); } hullNo = -1; fm = ALLF; } else for (const sx of [-1, 1]) fin(xAt(sx * ib), o.finRows, 0); // one fin on the keel (build 166: on each hull's), or a fin on each boom
    if (o.props >= 5 && tailTip) { grp = 'box'; part = 'pylon'; const a = tailTip, b = [0, yT0, zt], L = Math.hypot(b[1] - a[1], b[2] - a[2]), n = Math.ceil(L / 47.9), pts = []; for (let k = 0; k <= n; k++) pts.push([0, a[1] + (b[1] - a[1]) * k / n, a[2] + (b[2] - a[2]) * k / n]); truss(pts, T); grp = 'rest'; part = 'fin'; fin(0, o.pylonFin || 1, 0); }
    let gearOut = null;
    if (o.gear) { // build 165: the landing gear (Tony's call B, 2026-12-15: "a wire and wheel gear first, and then the ground". Build 57: wheels under the engines, "a bent metal pin as tail-drag gear".
      // Build 71: "classic wire-and-wheel landing gear on the center engine, spread wide"). Two main wheels on wire, ahead of the wing under the hull, and a wire pin under the tail. Each wheel
      // hangs on three wires from the hull's lower chords: one from its own side and one from the other side at its own bay (a triangle across the hull), and one from its own side some bays
      // ahead (the brace along the hull). The pin's tip hangs on three short wires from the hull's last frame: its two lower joints and its top joint. No wire holds on a flap's joint: a
      // flap's trailing joints move with its angle, and a wire there cracks the flap's stick when the trim turns the flap (the growth flight of the first form showed it at the tail). o.gear: at (the wheels' bay ahead of the wing's leading edge), brace
      // (bays ahead of that), track (the wheels' way apart, bays), stance (build 177: the keel's pitch on its gear, degrees; the axles hang where the floor through the pin's tip at that pitch meets their bay), pin (the pin's tip under the lower chords at the tail, mm), back (the pin's tip behind the last frame, mm). The stance must keep the prop's
      // tips over the ground with the plane on its wheels and its pin (test/unit.js checks it with the matched prop). A wheel is a weight at its joint (frame.js's lumps)
      part = 'gear'; const g = o.gear, WR = { wire: true }, low = (x, y) => { let best = null; for (const s of sticks) if (!s.flap) for (const q of [s._a, s._b]) if (Math.abs(q[0] - x) < 0.5 && Math.abs(q[1] - y) < 0.5 && (best === null || q[2] < best[2])) best = q; return best; }; // the lowest joint at a place along the hull
      const wheels = [], pins = [], swMin = Math.min(...(hullAt.length ? hullAt : [0]).map((hi) => -Math.abs(xAt(hi)) * ts)); // swMin: the stand-back of the hindmost hull
      // Build 173 (the sit test, tools/sit_test.js; Tony, 2026-12-16: "All planes should bear their own weight when landed gently"): the plane sits nose up on its gear, and a hull that stands back
      // with the sweep stood lower there (the slope of the gear's floor, 90 mm over the way from the wheels to the pin, times its stand-back: 12 mm for the outer hulls). So the whole plane rested on
      // its two outer hulls' gear alone, with every other wheel and pin over the floor. Now each hull's wheels and pin reach the floor of the hindmost hull's gear: one plane at the gear's own pitch
      // Build 174 (Tony, 2026-12-16, 16:10: "Double wheels is only necessary with a single engine. After that they should be single wheels below each engine rather than to the side."): a plane of
      // hulls has its two wheels to the sides under the first hull while it has one engine, as the one hull has. With the second hull's wheel each hull stands on one wheel under its keel, in line
      // with its prop: the first hull's wheel under its keel comes with the right hull's wheel, and then its two side wheels leave (build 205: the parts of the first form alone)
      for (let h = 0; h < Math.max(1, hullAt.length); h++) { // build 166: a gear under each hull of a plane of hulls (build 57: "wheels under the engines")
        const xk = hullAt.length ? xAt(hullAt[h]) : 0, sw = -Math.abs(xk) * ts; hullNo = hullAt.length ? h : -1; const F0 = o.forms ? hullF[h] : ALLF; fm = F0;
        const ym = g.at * p + sw, A = low(xk + 24, ym), Bf = low(xk + 24, ym + g.brace * p), ya = yT1 + sw, C = low(xk + 24, ya), E = o.forms ? [xk, ya, zt] : low(xk, ya); // (build 209: on the tail that hangs, the tail keel's three lower joints lie in one line, so the pin's third wire holds on to the tailplane's rear spar over them. On that line it held the pin by its glue's bending alone, and a touch at 1 m/s cracked all three wires)
        const slope = -Math.tan(g.stance * D2R), zw = C[2] - g.pin + slope * (ym - (ya - g.back)) + 1000 * PB.gear.radius / Math.cos(g.stance * D2R), down = (sw - swMin) * slope; // build 198 (the handoff of build 197: "count the stance at the rims"): each axle hangs a wheel's radius (mm here) over the floor, square to it, so its rim stands on the floor // the floor's rise toward the nose (negative), the axles' height on it at their bay (build 177: from the stance; Tony's A of 19:25), and how far this hull's gear reaches under the design's (down < 0: lower)
        const pair = (mk) => { for (const sd of [-1, 1]) { const W = [xk + sd * g.track * p / 2, ym, zw + down]; stick(W, [xk + sd * 24, ym, A[2]], mk); stick(W, [xk - sd * 24, ym, A[2]], mk); stick(W, [xk + sd * 24, ym + g.brace * p, Bf[2]], mk); wt(PB.gear.wheel, W); lumps.push({ at: m(W), mass: PB.gear.wheel, wheel: true, fm: fm }); wheels.push(m(W)); } }; // two wheels out to the sides, each on three wires
        const one = (mk) => { const W = [xk, ym, zw + down]; for (const sd of [-1, 1]) { stick(W, [xk + sd * 24, ym, A[2]], mk); stick(W, [xk + sd * 24, ym + g.brace * p, Bf[2]], mk); } wt(PB.gear.wheel, W); lumps.push({ at: m(W), mass: PB.gear.wheel, wheel: true, fm: fm }); wheels.push(m(W)); }; // one wheel under the keel, on four wires from its lower chords: a V across the hull at the wheel's bay and a V from the brace's bay
        if (!o.forms) pair(WR); else { fm = F0 & fuseF(h) & ~TWIN; if (fm) pair(WR); fm = F0 & fuseF(h) & TWIN; if (fm) one(WR); fm = F0; } // build 209 (Tony, 2026-12-22, 21:04: "we can put wheels on just the fuselages, two split on one fuselage"): one fuselage stands on two wheels, out to its sides, and two fuselages on one wheel each, under their keels. An engine on the wing has none
        const tip = [xk, ya - g.back, C[2] - g.pin + down]; stick(tip, [xk + 24, ya, C[2]], WR); stick(tip, [xk - 24, ya, C[2]], WR); stick(tip, E, WR); pins.push(m(tip)); // the hull's last frame: its last lower chord joints and its top joint
      }
      hullNo = -1; fm = ALLF; gearOut = { wheels: wheels, pin: pins[0], pins: pins, radius: PB.gear.radius };
    }
    if (o.crew) { // build 169 (Tony, 2026-12-16): "The small fuselage is meant to build smoothly into the large fuselage, as though the small fuselage were incomplete, the character seats sit exposed, and as
      // the plane builds up the main fuselage should be extended and modified to become a proper crew compartment with windows." Build 205 (Tony, 2026-12-22, 11:40: "split half the crew cab, so two props is an equal balanced plane"): the cabin of a plane of forms, by halves. A half is one side of
      // build 169's box about its hull's keel: a wall a cell out from the floor at the keel's lower chords up to the roof (the wing's leading edge's level ahead of the wing, and the wing itself
      // under it), with a rail at the keel's top chord, its window open to the side and to the top (Tony, 2026-12-15), and half a cone at each end (build 171), ahead to the fuselage's nose and behind up onto the
      // tail's pylon. With an odd count of engines the middle hull has both halves. With an even count each of the two fuselages has its outer half, closed on its inner side by a wall over the keel, so the
      // plane is the same on both sides. So the right half goes from the right hull to the middle hull and back as the engines come. Build 209 (Tony, 2026-12-22, 22:33: "Oh lose the seats or whatever. The
      // characters will sit in tge lower covered fuselage squares."): the start plane's open seats beside the keel are gone
      const cr = o.crew, zk = zp - BH, k0 = -ch, kA = cr.ahead, w0 = cr.windows[0], w1 = cr.windows[1], inWin = (k) => k > w0 && k < w1, winBay = (k) => k >= w0 && k < w1;
      part = 'crew';
      const half = (h, sx, f) => { const x = xAt(hullAt[h]), A = (k) => [x, k * p, zp], L = (k) => [x + sx * BW, k * p, zk], F = (k) => [x + sx * p, k * p, zk], M = (k) => [x + sx * p, k * p, zp], Tp = (k, c) => [x + c * sx * p, k * p, k > 0 ? 0 : k * p * ti], inner = f & HALF; hullNo = h; fm = f;
        for (let k = k0; k <= kA; k++) { stick(L(k), F(k), T); stick(F(k), M(k), T); stick(A(k), M(k), IN); if (!inWin(k)) stick(M(k), Tp(k, 1), T); if (k > 0) { stick(A(k), Tp(k, 0), IN); stick(Tp(k, 0), Tp(k, 1), T); } } // each bay line's frame across the half. IN: a rail or a post inside the cabin's paper is a brace: it takes the faired drag, not a bare stick's
        for (let k = k0; k < kA; k++) { // each bay: the floor, the wall, the roof ahead of the wing, and the inner wall
          stick(F(k), F(k + 1), T); stick(M(k), M(k + 1), T); if (k >= 0) { stick(Tp(k, 1), Tp(k + 1, 1), T); stick(Tp(k, 0), Tp(k + 1, 0), T); }
          cell(L(k), F(k), F(k + 1), L(k + 1), T); cell(F(k), F(k + 1), M(k + 1), M(k), T);
          if (!winBay(k)) { cell(M(k), M(k + 1), Tp(k + 1, 1), Tp(k, 1), T); if (k >= 0) cell(Tp(k, 0), Tp(k, 1), Tp(k + 1, 1), Tp(k + 1, 0), T); }
          if (k >= 0) { fm = inner; cell(A(k), A(k + 1), Tp(k + 1, 0), Tp(k, 0), T); fm = f; } }
        const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], ring = (kb) => [L(kb), F(kb), M(kb), Tp(kb, 1), Tp(kb, 0)];
        { const kb = kA, n = o.keelAhead - kA, A2 = A(o.keelAhead), Lm = L(o.keelAhead), tg = [Lm, Lm, A2, A2, A2], R0 = ring(kb); let prev = R0; // ahead: half a cone onto the fuselage's nose
          for (let i8 = 1; i8 < n; i8++) { const R = R0.map((q, i) => lerp(q, tg[i], i8 / n)); for (let i = 0; i + 1 < R.length; i++) cell(prev[i], prev[i + 1], R[i + 1], R[i], T); fm = inner; cell(A(kb + i8 - 1), A(kb + i8), R[4], prev[4], T); fm = f; prev = R; } // (the last cell: the inner wall of a half that stands alone)
          for (let i = 0; i < prev.length; i++) stick(prev[i], tg[i], T); }
        { const n = 3, PL = (k) => bL(x, k, sx), P2 = bT(x, k0 - n), tg = [PL(k0 - n), PL(k0 - n), P2, P2, P2], R0 = ring(k0), mir = (q) => [2 * x - q[0], q[1], q[2]]; let prev = R0; // build 209, behind the wing: the half cone rises onto the pylon in 3 bays
          for (let i8 = 1; i8 < n; i8++) { const R = R0.map((q, i) => lerp(q, tg[i], i8 / n)), k = k0 - i8; for (let i = 0; i + 1 < R.length; i++) cell(prev[i], prev[i + 1], R[i + 1], R[i], T); stick(R[0], PL(k), IN);
            fm = inner; if (fm) cell(PL(k + 1), PL(k), R[0], prev[0], T); fm = sx > 0 ? f & FULL : 0; if (fm) cell(mir(prev[0]), mir(R[0]), R[0], prev[0], T); fm = f; prev = R; } // (the inner wall of a half that stands alone, and the floor between the two halves of a whole cabin)
          for (let i = 0; i < prev.length; i++) stick(prev[i], tg[i], T); } };
      half(0, -1, HALF | FULL); half(0, 1, FULL); half(1, 1, HALF); hullNo = -1; fm = ALLF;
      { const x = xAt(hullAt[0]), k = w0 + 1, a = [x, k * p, zp], b = [x, (k + 1) * p, zp], W = [x - p, k * p, zp], V = [x - p, (k + 1) * p, zp]; // the first gun's place (Tony, 2026-12-25, 16:31: "the chars shoot light guns out the cabin windows."): the rail in the middle of the left window, and while there is no cabin the keel's top chord beside it.
        pods.push({ a: m(W), b: m(V), out: -1 }, { a: m(a), b: m(b), out: 0 }); } // out: -1 a window on the left, 0 the open top. The gun's own weight (about a quarter gram) is not on the plane yet: on one side of the plane with two engines it would undo that plane's balance, so it comes with the crew's weight, on both sides
    }
    for (const s of sticks) { const ma = [-s._a[0], s._a[1], s._a[2]], mb = [-s._b[0], s._b[1], s._b[2]], ka = key(ma), kb2 = key(mb), t = byKey.get(ka < kb2 ? ka + '|' + kb2 : kb2 + '|' + ka); if (t && t !== s) s.mirror = t.id; }
    sticks.forEach((s, i) => { s.at = i; }); skins.forEach((s, i) => { s.at = i; }); // build 253: each part's place in the design's own order, for the dice of its glue (proc/frame.js's die)
    if (o.forms) { const by = (a, b) => FBF.frame.sizeOf(a.fm, FORMS) - FBF.frame.sizeOf(b.fm, FORMS); sticks.sort(by); skins.sort(by); } // build 253: the parts in the order of the plane's sizes, each form's new parts after those of the forms before it, so that a small plane's parts lie at the front of each table (proc/frame.js's sizes)
    return { sticks: sticks.map((s) => { const c = Object.assign({}, s); delete c._a; delete c._b; return c; }), skins: skins, bands: o.bands || 1, blades: 2, lumps: lumps, pods: pods, gear: gearOut, hulls: hullAt.map((hi) => xAt(hi) / 1000), reach: (o.reach || 0) * p / 1000, forms: o.forms ? FORMS : 1, longs: o.forms ? STEPS * LONGS : 0, props: o.forms ? propAt : undefined, propMass: propMass, pairs: !!o.pairs, grown: o.name || null, _cg: [0, W8.y / W8.m / 1000, W8.z / W8.m / 1000], _rest: G8.rest };
  }
  /* A grown plane (build 94's growPlane, on the air's lattice): its props on the balance point's line, then the box's place (or the keel's reach) for the least margin at or above
     GROW.margin. The neutral point comes from the plane's own lattice once (the box carries no lifting paper), by build 94's rule (frameGlide: the moment's slope over the lift's
     from 2 to 6 degrees at 5 m/s); each place is then only a matter of weights. A stage's nose and keel give the rule's reach (build 94: 3 nose bays, a keel of 12). */
  function neutral(B, cg) { // the neutral point ahead of cg along y (m), and the wing's mean chord, from the build's lattice about cg
    const LT = FBF.lattice, surfs = LT.mergeCells(LT.cellsOf(B, cg).filter((c) => !c.cover)), M = LT.mesh(surfs), m = LT.model(surfs, M.panels, {}, LT.sticksOf(B, cg), M.spans), V = 5;
    const at = (al) => { const r = LT.aero(m, [0, V * Math.cos(al), -V * Math.sin(al)], [0, 0, 0], [0, 0, 0], null); return { L: r.F[2] * Math.cos(al) + r.F[1] * Math.sin(al), M: r.M[0] }; }, a1 = at(2 * D2R), a2 = at(6 * D2R);
    const flat = surfs.filter((s) => Math.abs(s.n[2]) >= 0.7); let main = null, band = -1; // the wing, as build 94's buildParts finds it: the flat surfaces side by side with the most area in all
    const bandOf = (q) => flat.filter((s) => s.y1 >= q.y0 - 0.005 && s.y0 <= q.y1 + 0.005).reduce((a, s) => a + s.area, 0);
    for (const s of flat) { const b = bandOf(s); if (!main || b > band + 1e-12 || (Math.abs(b - band) <= 1e-12 && s.area > main.area)) { main = s; band = b; } }
    let area = 0, x0 = Infinity, x1 = -Infinity; for (const s of flat) if (s.y1 >= main.y0 - 0.005 && s.y0 <= main.y1 + 0.005) { area += s.area; for (const c of s.cells) for (const q of c.Q) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); } }
    return { np: (a2.M - a1.M) / (a2.L - a1.L), mac: area / Math.max(x1 - x0, 1e-3), panels: m.N };
  }
  function form(B, f) { // build 205: the plane of form f alone, as a build of its own (its parts, their weights, its hulls and its props), for the rigid studies and for the accept test's plane
    if (!(B.forms > 1)) return B; const b = 1 << f, st = B.sticks.filter((q) => q.fm & b), ids = new Set(st.map((q) => q.id)), hs = B.hulls.filter((x, h) => hullF[h] & b);
    return Object.assign({}, B, { sticks: st.map((q) => Object.assign({}, q, { fm: undefined })), skins: B.skins.filter((q) => q.fm & b && q.sticks.every((i) => ids.has(i))).map((q) => Object.assign({}, q, { fm: undefined })), lumps: B.lumps.filter((q) => q.fm & b), props: B.props.filter((q) => q.fm & b).map((q) => Object.assign({}, q, { fm: undefined })), forms: 1, longs: 0, hulls: hs, form: f });
  }
  const WHOLE = 'whole matchstick plane'; // build 205: the game's plane in its last form alone (five engines and its cabin), a build of its own: the accept test's plane for the checks of a whole plane
  function plane(stage) {
    if (stage === WHOLE) return form(plane('matchstick plane'), FORMS - 1);
    const o = Object.assign({ flap: GROW.flap }, typeof stage === 'string' ? GROW.stages.find((s) => s.name === stage) : stage), first = { ahead: 0, noseBays: 0, keelAhead: 5 }, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    if (o.zp === undefined) { o.zp = -24; o.zp = clamp(Math.round(growBuild(Object.assign({}, first, o))._cg[2] * 1000), -96, -24); } // the props' line at the balance point's height, at least half a cell under the wing (build 166: a stage may name its own, so that a plane of hulls keeps the one hull's)
    const base = growBuild(Object.assign({}, first, o)), N = neutral(base, base._cg), npY = base._cg[1] + N.np, cands = [];
    if (o.windows) { for (let a = 0; a <= o.windows; a++) for (let ga = 0; ga <= (a ? 2 : 0); ga++) for (let nb = 0; nb <= (o.nose || 3); nb++) for (let tb = 0; tb <= 2; tb++) cands.push({ ahead: a, gapBays: ga, noseBays: nb, tailBays: tb }); } else for (let k = (o.keelMin || 5); k <= (o.keel || 12); k++) cands.push({ keelAhead: k });
    let best = null; // the least margin at the target or above it; if none reaches it, the most there is
    const rest = base._rest; // the weights that stay put; each place then only builds the box's group
    for (const c of cands) { const bx = growBuild(Object.assign({}, o, c, { boxOnly: true }))._box, sm = ((rest.y + bx.y) / (rest.m + bx.m) / 1000 - npY) / N.mac, up = sm >= GROW.margin; if (!best || (up && (!best.up || sm < best.sm)) || (!up && !best.up && sm > best.sm)) best = { up: up, c: c, sm: sm }; }
    const B = growBuild(Object.assign({}, o, best.c)); B.frameMargin = best.sm; B.place = Object.assign({ zp: o.zp }, best.c); B.start = (o.start || 0) * 0.048; delete B._cg; delete B._rest; // B.start (build 159): the start plane's half span (m), or 0 for the growth's own
    return B;
  }
  const isLong = (f) => f >= FORMS, engines = (f) => (isLong(f) ? Math.floor((f - FORMS) / STEPS) + 1 : ((f + 1) >> 1) + 1); // the engines of form f. isLong (build 223): is it one of the longer planes
  const ownForm = (f) => (isLong(f) ? 2 * (engines(f) - 1) : f), longest = (E) => (E <= LONGS ? FORMS + STEPS * E - 1 : -1), shortest = (E) => (E <= LONGS ? FORMS + STEPS * (E - 1) : -1); // build 223: the form of a longer plane's rank (a form's own else), and the longest and the shortest of the longer planes with E engines (-1: none)
  const nose = (f) => (isLong(f) && engines(f) % 2 === 1 ? (f - FORMS) % STEPS + 1 : 0); // build 241, easy mode: the grams (PHYS.build.nose) that form f carries in its middle nose: its steps of the long wing. Each step draws the balance point back, and a gram draws it forward again: the margin at 0 degrees of attack is 0.05 to 0.11 with one engine (0.00 to -0.13 with none) and 0.11 to 0.14 with three (0.09 to 0.03). With two engines it stays over 0.19 by itself, and there is no middle nose
  return { nose: nose, GROW: GROW, HULL: HULL, FORMS: FORMS, BASE: BASE, STEPS: STEPS, isLong: isLong, ownForm: ownForm, longest: longest, shortest: shortest, WHOLE: WHOLE, hullF: hullF, engines: engines, growBuild: growBuild, plane: plane, form: form, neutral: neutral };
})();
