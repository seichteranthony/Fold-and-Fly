// The growth generator: build 94's GROW and growBuild (flight.js lines 1777 to 1919), ported as they are, and its growPlane (lines 1920 to 1937), which places the crew box
// by the neutral point from the lattice: plane(stage), on the air's lattice (proc/lattice.js, one panel a square). From build 130 plane() makes the game's frames, and build 94's
// own frames (its places and its shapes, for the port's checks and the studies) live in test/b94_frames.js. After build 129 (Tony's calls, 2026-12-11): the flaps' strips
// (GROW.flap: paper half a stick long past each trailing stick, on a spar at each end, on the wing, the tailplane and the fins), the two small stages' wider tailplanes, and
// their longer keel and nose in the rule's reach (keel, nose).
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.grow = (function () {
  'use strict';
  const PHYS = FBF.PHYS, D2R = FBF.D2R, len = FBF.vec.len, cross = FBF.vec.cross;
  const HULL = { BW: 24, BH: 41 }; // mm: a hull's truss, a triangle at each station: its top chord on the props' line, its two lower chords BW to each side and BH under it (sides of 47.5 mm). Build 201: exported for the hamster's wheel that stands in its front rank's place
  const GROW = { inc: 1.5, margin: 0.12, chord: 4, boomX: 5, pairStep: 5, drop: 1, warren: 40, finBays: 2, flap: 0.5, flapGap: 2, // flap: a strip's depth in stick lengths (Tony: "Stretch trailing squares a half length of control surface"); flapGap: mm a strip's tip keeps from a break in its edge's line, so each side of the break bends on its own spar
    stages: [
      { name: 'one hull', props: 1, single: true, half: 6, windows: 0, rows: 2, flat: 1, strutAt: 6, dih: [7, 7], sweep: 14, inc: 4, tailArm: 3, tailHalf: 3, tailChord: 2, finRows: 1, bands: 26, keel: 10, keelMin: 10, start: 4, gear: { at: 1, brace: 2, track: 4, stance: 8.5, pin: 10, back: 24 } }, // build 159, the game's plane. Build 165: its landing gear, and a nose one bay shorter (keel 10, from 11), which balances the gear's weight ahead of the balance point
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
      { name: 'matchstick plane', props: 1, single: true, hulls: [0, 6, -6, 12, -12], reach: 6, windows: 0, rows: 2, flat: 1, strutAt: 6, dih: [7, 7], sweep: 14, inc: 3, tailArm: 3, tailHalf: 3, tailChord: 2, finRows: 3, bands: 26, keel: 10, keelMin: 10, start: 4, zp: -39, boomAhead: 4, gear: { at: 1, brace: 2, track: 4, stance: 8.5, pin: 10, back: 24 }, crew: { seats: [1, 4], ahead: 5, windows: [1, 4] } }, // build 166, the game's plane: a plane of hulls. Build 171 (Tony, 2026-12-16, 12:09: "The whole should be more contiguous, it feels like a plane on a plane on a plane with a camper van strapped on. The tails should at least look connected", and at 13:16 his call A): one fuselage, four booms and one tailplane. boomAhead: the bays that each hull past the first reaches ahead of the wing's leading edge (build 94's booms: 3), so its prop stands on a short nose at the wing and the hull is a boom back to the tail; one tailplane across every hull's tail (see the tail); and the crew box tapers into the first hull at both ends (see the crew). inc 3 (from 4, the one hull's): the short noses took weight off the front, the balance point moved back (the margin 0.15, where it was 0.36), and with the wing at 4 degrees to the keels the whole plane flew level with flat strips at a keel attack of 7.0 degrees, past the front side's edge, and the trim found no balance at ring 7. At 3 degrees: level at 5.9 degrees, 3.43 m/s, and a balance at every size. boomAhead 4 (build 174, from 3): one wheel under each hull took more weight off the front (the margin 0.13, and the whole plane level with flat strips at 6.8 degrees, the front side's edge); a bay more on each boom's nose gives back the margin 0.148 and the level flight at 5.7 degrees, 3.44 m/s, with a balance at every size. Claude's numbers, from the rigid trims along the growth (spec 9.1) Build 168: five hulls (Tony, 2026-12-16: "the plane is meant to grow up to 5 props and the big fuselage"): the fourth under rib 12 on the right, the fifth under rib -12 on the left, each with 6 bays of wing past its rib, as the second and the third came
      // (Tony, 2026-12-15: "I feel like we are forgetting the plane growing up", and his call A: the plane grows up next, first to the second prop. His words on the growth: "There is one
      // matchstick plane stage, that grows smoothly from one prop to two props with an oddly big wing on one side, and then two props, and the trim accounts off-balance configuration so
      // the plane remains mostly stable as it goes. And it grows on to 5 props and more, in one smooth grow", and "dual and more tail/fuselage is desirable"). hulls: the wing's rib under
      // which each hull hangs, in the order in which the plane grows them: the first hull on the middle line, the second under the first plane's right tip, the third under its left
      // tip. reach: the bays of wing past a hull's rib that come with that hull (the half span is the farthest rib plus the reach). Each hull is the one hull's own: its keel with its
      // prop, its tail, its fin, its gear. props stays 1 here: it is build 94's switch for booms and nacelles, and this plane has neither (proc/frame.js counts the props from the hulls).
      // zp: the props' line as the one hull has it, so the first hull's plane is the one hull's. The numbers that differ from the one hull's are Claude's, from the rigid trims along
      // the growth and flights on the CPU step (spec 9.1): finRows 3 (a lopsided plane's pull and drag turn its nose, and a fin of one row held that turn only with its strip past
      // its travel: no balance at 5 of 14 rings; three rows hold every ring within the strips' reach)
      { name: 'one prop', props: 1, half: 11, windows: 0, rows: 2, flat: 6, strutAt: 8, dih: [15, 35], tailArm: 5, tailHalf: 9, tailChord: 2, finRows: 1, bands: 26, keel: 14 }, // tailHalf from 7 and the keel's reach from 12 (Tony's call 2A, 2026-12-11: the pitch margin on the true lattice)
      { name: 'little box', props: 2, half: 13, windows: 1, rows: 2, flat: 6, strutAt: 9, dih: [25, 45], tailArm: 11, tailHalf: 9, tailChord: 1, finRows: 3, bands: 26, nose: 4 }, // tailHalf from 7 and the nose's reach from 3 bays (the same call)
      { name: 'middle box', props: 3, half: 16, windows: 2, rows: 2, flat: 6, strutAt: 11, dih: [21, 41], tailArm: 10, tailHalf: 8, tailChord: 1, finRows: 3, bands: 100 }, // dih from [18, 38] at build 90: the deeper middle carries more of the lift on the flat, and the nose prop's twist banked it 1.8 deg at 80% levers
      { name: 'four props', props: 4, half: 19, windows: 2, rows: 2, flat: 6, strutAt: 13, dih: [15, 35], tailArm: 10, tailHalf: 10, tailChord: 1, finRows: 3, bands: 300 },
      { name: 'big daddy', props: 5, half: 22, windows: 3, rows: 3, flat: 6, strutAt: 15, dih: [15, 35], tailArm: 10, tailHalf: 12, tailChord: 1, finRows: 3, pylonFin: 1, bands: 1000 }
    ] };
  /* The build from a stage and its placement (o.zp: the props' line; o.ahead, o.gapBays, o.noseBays, o.tailBays: the box's place;
     o.keelAhead: the one-prop keel's reach). Sticks are named by where they lie, so a stick keeps its name from one size to the next. */
  function growBuild(o) {
    const sticks = [], skins = [], byKey = new Map(), skinKeys = new Set(), p = 48; let part = '';
    const R = (v) => Math.round(v * 100), key = (q) => R(q[0]) + ',' + R(q[1]) + ',' + R(q[2]), m = (q) => [q[0] / 1000, q[1] / 1000, q[2] / 1000];
    const W8 = { m: 0, y: 0, z: 0 }, G8 = { box: { m: 0, y: 0 }, rest: { m: 0, y: 0 } }, PB = PHYS.build; let grp = 'rest'; // the weights as the plane is built, for the balance: all, and by group (the box's group moves with its place)
    const wt = (mass, q) => { W8.m += mass; W8.y += mass * q[1]; W8.z += mass * q[2]; G8[grp].m += mass; G8[grp].y += mass * q[1]; };
    const stick = (a, b, mark) => {
      const ka = key(a), kb = key(b), k = ka < kb ? ka + '|' + kb : kb + '|' + ka;
      let s = byKey.get(k);
      if (!s) { const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); s = { id: 'g' + k, a: m(a), b: m(b), mirror: null, part: part, of: hullNo, _a: a, _b: b }; sticks.push(s); byKey.set(k, s); if (!(mark && mark.swapOut)) wt(mark && mark.wire ? PB.gear.wireMass * L / 1000 : PB.stick.mass * L / 48, [0, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]); } // (build 165: a link of the gear's wire has the wire's own mass. Build 174: a wire that leaves when the second engine's wheels come is not on the whole plane, so it weighs nothing in the design's balance)
      if (mark) for (const f in mark) if (mark[f]) s[f] = true;
      return s.id;
    };
    const line = (a, b, mark) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(1, Math.ceil(L / 47.9)), q = []; for (let i = 0; i <= n; i++) q.push([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n]); for (let i = 0; i < n; i++) stick(q[i], q[i + 1], mark); return q; };
    const cell = (a, b, c, d, mark, sk) => { const ids = [stick(a, b, mark), stick(b, c, mark), stick(c, d, mark), stick(d, a, mark)], k = ids.slice().sort().join('&'); if (!skinKeys.has(k)) { skinKeys.add(k); skins.push(Object.assign({ id: 'k' + skins.length, sticks: ids, part: part }, sk || {})); const u = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], v = [d[0] - b[0], d[1] - b[1], d[2] - b[2]]; wt(PB.paper * 0.5e-6 * len(cross(u, v)), [0, (a[1] + b[1] + c[1] + d[1]) / 4, (a[2] + b[2] + c[2] + d[2]) / 4]); } }; // sk (build 169): the skin's own flags (out: it leaves at the crew level)
    const fl = o.flap || 0, gap = GROW.flapGap, FL = { flap: true }; // the flaps' strips (o.flap: their depth in stick lengths; none in build 94's frames)
    const strip = (ra, rb, ta, tb) => { // a strip of paper from the trailing stick ra-rb back to the tips ta and tb, on a spar at each end; its far edge is free (a skin of three sticks: spar, root, spar)
      skins.push({ id: 'k' + skins.length, sticks: [stick(ra, ta, FL), stick(ra, rb), stick(rb, tb, FL)], part: part, free: true }); // a strip stays in its surface's part (wing, tail or fin), so the cell tree keeps it with its neighbors; its spars carry the mark flap
      wt(PB.paper * 0.5e-6 * len(cross([tb[0] - ra[0], tb[1] - ra[1], tb[2] - ra[2]], [ta[0] - rb[0], ta[1] - rb[1], ta[2] - rb[2]])), [0, (ra[1] + rb[1] + ta[1] + tb[1]) / 4, (ra[2] + rb[2] + ta[2] + tb[2]) / 4]);
    };
    const toward = (a, b, d) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); return [(b[0] - a[0]) * d / L, (b[1] - a[1]) * d / L, (b[2] - a[2]) * d / L]; }; // d mm from a toward b
    const prop = (q) => wt(PB.prop + PB.wheel, [0, q[1] + 5, q[2]]); // a prop and the hamster's wheel at a band spar's front
    const T = { truss: true }, H = { hull: true }, TH = { truss: true, hull: true }, BR = { brace: true };
    const ch = GROW.chord, hs = o.hulls ? Math.max(...o.hulls.map(Math.abs)) + o.reach : o.half, ib = GROW.boomX, ti = Math.tan((o.inc || GROW.inc) * D2R), ts = Math.tan((o.sweep || 0) * D2R), zp = o.zp, zt = zp - GROW.drop * p, dw = GROW.warren, tc = o.tailChord || 2, rows = o.rows || 2;
    const single = !!o.single; // build 159: one hull (Tony, 2026-12-15: "You can start with 1 tail"). The keel carries the prop at its front and the tail with one fin at its back, and the plane has no booms
    const hullAt = single ? (o.hulls || [0]) : []; let hullNo = -1; // build 166 (Tony, 2026-12-15: "I feel like we are forgetting the plane growing up"; his call A: the plane grows up next, first to the second prop):
    // a plane of hulls. o.hulls: the wing's rib (bays from the middle line) under which each hull hangs, in the order in which the plane grows them. Each hull is the one hull's own:
    // its keel with its prop, its tail, its fin and its gear. hullNo: the hull that a new stick belongs to (a stick's `of`; -1: the wing's and its spars')
    const nose = o.props % 2 === 1, pairs = Math.floor(o.props / 2), outer = []; for (let k = 1; k < pairs; k++) outer.push(ib + k * GROW.pairStep); // a nose prop on odd planes; pairs on the booms, then outboard
    const ribs = pairs ? [ib].concat(outer) : [], chAt = (i) => ch + ribs.filter((e) => Math.abs(i + 0.5) < e).length, chRib = (i) => Math.max(chAt(i - 1), chAt(i)), chIn = chAt(0); // the wing tapers (Tony, build 89): the column of cells from i to i + 1 is one row deeper for each pair of engines outside it, its leading edge straight, so the middle, between the booms, is the deepest
    // the wing: flat to o.flat, tipped up dih[0] to the struts, dih[1] beyond
    const brk = [[o.flat, 0], [o.strutAt, o.dih[0] * D2R], [Infinity, o.dih[1] * D2R]];
    const out = (a) => { let x = 0, z = 0, a0 = 0; for (const [end, g] of brk) { const d = Math.min(a, end) - a0; if (d > 0) { x += d * Math.cos(g); z += d * Math.sin(g); } a0 = end; if (a <= end) break; } return [x * p, z * p]; };
    const W = (i, j) => { const q = out(Math.abs(i)); return [Math.sign(i) * q[0], -j * p - q[0] * ts, -j * p * ti + q[1]]; }, // (build 160: o.sweep, degrees. Each rib stands back by its way from the middle line times the sweep's tangent, so the wing's squares lean back and its edges stay straight on each side. Only a plane with one hull takes a sweep so far: the booms' posts and the box's stations still stand at the straight wing's ribs)
       xAt = (i) => Math.sign(i) * out(Math.abs(i))[0];
    part = 'wing';
    if (!o.boxOnly) for (let i = -hs; i < hs; i++) for (let j = 0; j < chAt(i); j++) cell(W(i, j), W(i + 1, j), W(i + 1, j + 1), W(i, j + 1));
    if (!o.boxOnly && fl) { // the wing's strips: one behind each column. Where the dihedral breaks (at o.flat and o.strutAt), each side's strip keeps its own spar, its tip a gap short of the break
      const brkAt = (k) => Math.abs(k) === o.flat || Math.abs(k) === o.strutAt;
      for (let i = -hs; i < hs; i++) { const c = chAt(i), ra = W(i, c), rb = W(i + 1, c), ta = W(i, c + fl), tb = W(i + 1, c + fl), da = brkAt(i) ? toward(ra, rb, gap) : [0, 0, 0], db = brkAt(i + 1) ? toward(rb, ra, gap) : [0, 0, 0]; strip(ra, rb, [ta[0] + da[0], ta[1] + da[1], ta[2] + da[2]], [tb[0] + db[0], tb[1] + db[1], tb[2] + db[2]]); }
    }
    // the tail's stations, and the line of a boom: level to the wing's back edge where the booms leave it (the middle's), then down GROW.drop cells to the tailplane
    const yTE = -chIn * p, yT0 = -(chIn + o.tailArm) * p, yT1 = yT0 - tc * p, js = 1, ys = -js * p;
    const bz = (y) => (y >= yTE ? zp : (y <= yT0 ? zt : zp + (zt - zp) * (yTE - y) / (yTE - yT0)));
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
      if (hull) prop(pts[0]);
      const tops = []; for (let j = 0; j <= chRib(i); j++) tops.push(W(i, j)); // a post at every joint of the wing's rib, as deep as the deeper side
      const nPost = Math.max(1, ...tops.map((t) => Math.ceil(Math.abs(t[2] - zp) / 47.9))), post = (t, y) => { const q = []; for (let r = 0; r <= nPost; r++) q.push([x, y, t[2] + (zp - t[2]) * r / nPost]); for (let r = 0; r < nPost; r++) stick(q[r], q[r + 1], T); return q; };
      const P2 = tops.map((t, j) => post(t, -j * p + sw));
      const webOut = o.crew && hullNo === 0 ? { out: true } : null; // build 169: the crew hull pushes the first hull's web out to its own walls, so the web's paper leaves at the crew level
      for (let j = 0; j + 1 < tops.length; j++) { stick(tops[j], tops[j + 1], T); for (let r = 0; r < nPost; r++) cell(P2[j][r], P2[j + 1][r], P2[j + 1][r + 1], P2[j][r + 1], T, webOut); }
      return pts;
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
      if (single) { for (let h = 0; h < hullAt.length; h++) { hullNo = h; spar(xAt(hullAt[h]), hullAt[h], (h > 0 && o.boomAhead ? o.boomAhead : (o.keelAhead || 5)) * p, yT1, true, 'keel'); } hullNo = -1; } // (build 171: a hull past the first is a boom from a short nose, o.boomAhead) // build 159: on a plane with one hull the keel runs back to the tail's last edge, and it carries the tail. Build 166: each hull's keel, under its own rib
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
    for (const jj of rowsJ) for (const c of cells) { if (!has(c, jj)) continue; const mid = under(c, jj); stick(W(c, jj), mid, BR); stick(mid, W(c + 1, jj), BR); if (has(c + 1, jj)) stick(mid, under(c + 1, jj), BR); }
    if (single) { for (let h = 0; h < hullAt.length; h++) { const hi = hullAt[h], xk = xAt(hi), sw = -Math.abs(xk) * ts; hullNo = h; for (const jj of sparsAt(hi)) for (const sx of [-1, 1]) line(under(sx > 0 ? hi : hi - 1, jj), lo([xk, -jj * p + sw, zp], sx), BR); } hullNo = -1; } // build 162 (Tony, 2026-12-15: "Consider adding a little bracing for rigidity where appropriate"): on a plane with one hull, each spar's lower chord is tied to the keel's lower chord beside the middle line, four short sticks in all. Without them the wing sat on the keel's top line alone, each spar rocked on its one joint there, and the wing's two halves twisted against each other under their strips' load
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
      part = 'tail';
      for (const c of order) {
        const xa = lines[c], xb = lines[c + 1]; hullNo = colHull(c);
        for (let j = 0; j < tc; j++) cell(TP(xa, j), TP(xb, j), TP(xb, j + 1), TP(xa, j + 1));
        if (fl) strip(TP(xa, tc), TP(xb, tc), TP(xa, tc + fl), TP(xb, tc + fl)); // the tailplane's strips: one run across the whole tail
      }
      const mid = (c, j) => { const xa = lines[c], xb = lines[c + 1], ka = keelAt(xa), kb = keelAt(xb); return ka >= 0 ? lo(TP(xa, j), 1) : kb >= 0 ? lo(TP(xb, j), -1) : [(xa + xb) / 2, (ty(xa, j) + ty(xb, j)) / 2, zt - TSD]; }; // a column beside a keel holds on its lower chord
      for (const c of order) for (const j of [0, tc]) { hullNo = colHull(c); const m2 = mid(c, j); stick(TP(lines[c], j), m2, BR); stick(m2, TP(lines[c + 1], j), BR); if (c + 2 < lines.length) { hullNo = Math.max(colHull(c), colHull(c + 1)); stick(m2, mid(c + 1, j), BR); } } // (the spar's link into the next section comes with the later of the two hulls)
      hullNo = -1;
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
    if (single) { for (let h = 0; h < hullAt.length; h++) { const xk = xAt(hullAt[h]); hullNo = h; fin(xk, o.finRows, -Math.abs(xk) * ts); } hullNo = -1; } else for (const sx of [-1, 1]) fin(xAt(sx * ib), o.finRows, 0); // one fin on the keel (build 166: on each hull's), or a fin on each boom
    if (o.props >= 5 && tailTip) { grp = 'box'; part = 'pylon'; const a = tailTip, b = [0, yT0, zt], L = Math.hypot(b[1] - a[1], b[2] - a[2]), n = Math.ceil(L / 47.9), pts = []; for (let k = 0; k <= n; k++) pts.push([0, a[1] + (b[1] - a[1]) * k / n, a[2] + (b[2] - a[2]) * k / n]); truss(pts, T); grp = 'rest'; part = 'fin'; fin(0, o.pylonFin || 1, 0); }
    const lumps = []; let gearOut = null;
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
      // with its prop: the first hull's wheel under its keel comes with that ring (level 2's coming parts), and its two side wheels leave (level 2's leaving parts: the spider takes them off)
      for (let h = 0; h < Math.max(1, hullAt.length); h++) { // build 166: a gear under each hull of a plane of hulls (build 57: "wheels under the engines")
        const xk = hullAt.length ? xAt(hullAt[h]) : 0, sw = -Math.abs(xk) * ts; hullNo = hullAt.length ? h : -1;
        const ym = g.at * p + sw, A = low(xk + 24, ym), Bf = low(xk + 24, ym + g.brace * p), ya = yT1 + sw, C = low(xk + 24, ya), E = low(xk, ya);
        const slope = -Math.tan(g.stance * D2R), zw = C[2] - g.pin + slope * (ym - (ya - g.back)) + 1000 * PB.gear.radius / Math.cos(g.stance * D2R), down = (sw - swMin) * slope; // build 198 (the handoff of build 197: "count the stance at the rims"): each axle hangs a wheel's radius (mm here) over the floor, square to it, so its rim stands on the floor // the floor's rise toward the nose (negative), the axles' height on it at their bay (build 177: from the stance; Tony's A of 19:25), and how far this hull's gear reaches under the design's (down < 0: lower)
        const pair = (mk) => { for (const sd of [-1, 1]) { const W = [xk + sd * g.track * p / 2, ym, zw + down]; stick(W, [xk + sd * 24, ym, A[2]], mk); stick(W, [xk - sd * 24, ym, A[2]], mk); stick(W, [xk + sd * 24, ym + g.brace * p, Bf[2]], mk); if (!mk.swapOut) wt(PB.gear.wheel, W); lumps.push({ at: m(W), mass: PB.gear.wheel, wheel: true }); wheels.push(m(W)); } }; // two wheels out to the sides, each on three wires
        const one = (mk) => { const W = [xk, ym, zw + down]; for (const sd of [-1, 1]) { stick(W, [xk + sd * 24, ym, A[2]], mk); stick(W, [xk + sd * 24, ym + g.brace * p, Bf[2]], mk); } wt(PB.gear.wheel, W); lumps.push({ at: m(W), mass: PB.gear.wheel, wheel: true }); wheels.push(m(W)); }; // one wheel under the keel, on four wires from its lower chords: a V across the hull at the wheel's bay and a V from the brace's bay
        if (hullAt.length < 2) pair(WR); else if (h === 0) { pair({ wire: true, swapOut: true }); one({ wire: true, swapIn: true }); } else one(WR); // build 174: a plane of hulls stands on its first hull's two wheels while it has one engine, and on one wheel under each hull once the second hull's wheel comes (proc/frame.js's level 2)
        const tip = [xk, ya - g.back, C[2] - g.pin + down]; stick(tip, [xk + 24, ya, C[2]], WR); stick(tip, [xk - 24, ya, C[2]], WR); stick(tip, E, WR); pins.push(m(tip)); // the hull's last frame: its last lower chord joints and its top joint
      }
      hullNo = -1; gearOut = { wheels: wheels, pin: pins[0], pins: pins, radius: PB.gear.radius };
    }
    if (o.crew && single && hullAt.length) { // build 169 (Tony, 2026-12-16): the crew hull. "The small fuselage is meant to build smoothly into the large fuselage, as though the small fuselage
      // were incomplete, the character seats sit exposed, and as the plane builds up the main fuselage should be extended and modified to become a proper crew compartment with windows."
      // His call A (build 168): the box grows around the first hull, its keel the box's spine, and the hull's prop stays at the front. And: "We stay growing the one frame, we just need a
      // modified state for the crew hull completion level." So the design holds the small plane's seats and the crew level's box, and the first hull's web leaves at that level (spar).
      // The seats (build 94's one-prop plane, Tony at build 81: seats "placed where the windows will be"): a deck on each side of the keel's top chord from bay line seats[0] to seats[1]
      // ahead of the wing, a cell wide, each line braced from the keel's lower chord. They are the start plane's. The box (the crew level): walls a cell out on each side, from a floor
      // at the keel's lower chords up to the roof (the wing's leading edge's level ahead of the wing, as build 94's box, and the wing itself under it), the decks' level a rail along each
      // wall, the box's bay lines swept with the wing (a joint a cell out stands back as the wing's first rib does). Ahead of the wing it reaches to bay line ahead, with a front wall; under
      // the wing it reaches to the trailing edge, with a back wall. The windows (Tony, 2026-12-15: "The windows open to the top (remove 6 paper squares and support per window)", and "Frame
      // as needed for strength otherwise open"): over the seats from bay line windows[0] to windows[1], the side's upper cells and the roof's cells over them hold no paper (3 and 3 on each
      // side), and the side's posts between the window's ends go. Claude's numbers, from the study of the crew level (spec 9.1)
      const cr = o.crew, zk = zp - BH, J = (x, ym, z) => [x, ym - Math.abs(x) * ts, z], k0 = -chIn, kA = cr.ahead, s0 = cr.seats[0], s1 = cr.seats[1], w0 = cr.windows[0], w1 = cr.windows[1];
      const A = (k) => [0, k * p, zp], L = (k, sx) => [sx * BW, k * p, zk], F = (k, sx) => J(sx * p, k * p, zk), M = (k, sx) => J(sx * p, k * p, zp), Tp = (k, x) => (k > 0 ? J(x, k * p, 0) : W(Math.round(x / p), -k)); // the keel's apex and lower chord, the floor's edge, the rail, the top
      const inWin = (k) => k > w0 && k < w1, winBay = (k) => k >= w0 && k < w1; // a window's inner bay line, and a window's bay (k to k + 1)
      hullNo = 0; part = 'seats';
      for (let k = s0; k <= s1; k++) for (const sx of [-1, 1]) { stick(A(k), M(k, sx), T); stick(L(k, sx), M(k, sx), BR); }
      for (let k = s0; k < s1; k++) for (const sx of [-1, 1]) cell(A(k), M(k, sx), M(k + 1, sx), A(k + 1), T);
      part = 'crew';
      for (let k = k0; k <= kA; k++) for (const sx of [-1, 1]) { // each bay line's frame across the box
        stick(L(k, sx), F(k, sx), T); stick(F(k, sx), M(k, sx), T); stick(A(k), M(k, sx), T);
        if (!inWin(k)) stick(M(k, sx), Tp(k, sx * p), T);
        if (k > 0) { stick(A(k), Tp(k, 0), T); stick(Tp(k, 0), Tp(k, sx * p), T); }
      }
      for (let k = k0; k < kA; k++) for (const sx of [-1, 1]) { // each bay: the floor, the walls, the roof ahead of the wing
        stick(F(k, sx), F(k + 1, sx), T); stick(M(k, sx), M(k + 1, sx), T); if (k >= 0) { stick(Tp(k, sx * p), Tp(k + 1, sx * p), T); stick(Tp(k, 0), Tp(k + 1, 0), T); }
        cell(L(k, sx), F(k, sx), F(k + 1, sx), L(k + 1, sx), T); cell(F(k, sx), F(k + 1, sx), M(k + 1, sx), M(k, sx), T);
        if (!winBay(k)) { cell(M(k, sx), M(k + 1, sx), Tp(k + 1, sx * p), Tp(k, sx * p), T); if (k >= 0) cell(Tp(k, 0), Tp(k, sx * p), Tp(k + 1, sx * p), Tp(k + 1, 0), T); }
      }
      // Build 171 (Tony's call A, 2026-12-16: the box tapers into the first hull at both ends, so it is the fuselage's cabin, not "a camper van strapped on"). In place of the front wall and
      // the back wall, a cone at each end: the box's ring (the floor's edges, the rails, the top) closes onto the keel, the floor's edges onto its lower chords and the rest onto its top
      // chord, by even steps from bay line to bay line. Ahead it reaches the keel's nose, where the prop stands; behind, the keel's station where it meets the tailplane. Each ring between
      // carries paper on all its faces; the last step to the keel is sticks alone, as build 94's cones end at their tips
      const ring = (k) => [L(k, -1), F(k, -1), M(k, -1), Tp(k, -p), Tp(k, 0), Tp(k, p), M(k, 1), F(k, 1), L(k, 1)];
      const cone = (kb, kt) => { // from the box's ring at bay line kb to the keel's station at bay line kt
        const R0 = ring(kb), yk = kt * p, zA = bz(yk), A2 = [0, yk, zA], Lm = [-BW, yk, zA - BH], Lp = [BW, yk, zA - BH], tg = [Lm, Lm, A2, A2, A2, A2, A2, Lp, Lp], n = Math.abs(kt - kb), lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
        let prev = R0;
        for (let s = 1; s < n; s++) { const R = R0.map((q, i) => lerp(q, tg[i], s / n)); for (let i = 0; i + 1 < R.length; i++) cell(prev[i], prev[i + 1], R[i + 1], R[i], T); prev = R; }
        for (let i = 0; i < prev.length; i++) stick(prev[i], tg[i], T);
      };
      cone(kA, o.keelAhead || 5); cone(k0, -(chIn + o.tailArm));
      hullNo = -1;
    }
    for (const s of sticks) { const ma = [-s._a[0], s._a[1], s._a[2]], mb = [-s._b[0], s._b[1], s._b[2]], ka = key(ma), kb2 = key(mb), t = byKey.get(ka < kb2 ? ka + '|' + kb2 : kb2 + '|' + ka); if (t && t !== s) s.mirror = t.id; }
    return { sticks: sticks.map((s) => { const c = Object.assign({}, s); delete c._a; delete c._b; return c; }), skins: skins, bands: o.bands || 1, blades: 2, lumps: lumps, gear: gearOut, hulls: hullAt.map((hi) => xAt(hi) / 1000), reach: (o.reach || 0) * p / 1000, pairs: !!o.pairs, grown: o.name || null, _cg: [0, W8.y / W8.m / 1000, W8.z / W8.m / 1000], _rest: G8.rest };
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
  function plane(stage) {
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
  return { GROW: GROW, HULL: HULL, growBuild: growBuild, plane: plane, neutral: neutral };
})();
