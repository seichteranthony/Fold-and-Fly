// What a plane of the builder can do, measured with the game's own air (proc/lattice.js), its trim (proc/trim.js) and its weights. No table and no rule of thumb: each number comes from the plane as it stands.
// make(layout): the design with every size in it. size(layout, E): the plane with E engines alone, and its numbers.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.maker = (function () {
  'use strict';
  const D = Math.PI / 180, Z = [0, 0, 0], g = FBF.PHYS.g, CHORD = FBF.grow.GROW.chord * 0.048;
  const LEAST = 0.054; // the least balance the builder keeps with 1, 3 and 5 engines: how far the lift's middle stands behind the balance point, in parts of the wing's chord. The game's plane has this with five engines
  const MOST = 9, USE = 0.75; // the most clay in one nose or hub (g), and the most of a strip's travel that level flight may take. A plane that asks for more does not fly well enough, and the handle stops
  const BUMP = 6e-4, KNOCK = 0.005, WAIT = 1.5; // the bump at a wing's end and the knock at the tail: each the same for every plane (N m s: a gram at 3 m/s that hits 20 cm from the middle, and 5 g at 3 m/s that hit the tail), and how long after the bump the wings are looked at (s)
  const form = (E) => 2 * (E - 1);
  function make(L) { const o = FBF.layout.design(L); return FBF.grow.growBuild(Object.assign({ flap: FBF.grow.GROW.flap, ahead: 0, noseBays: 0 }, o)); } // the design with every size in it (proc/grow.js's plane, with the nose's place given)
  function body(B, E) { const b = FBF.grow.form(B, form(E)), St = FBF.frame.make(b); return { E: E, B: b, St: St, on: new Uint8Array(St.n).fill(1) }; } // the plane with E engines alone
  function air(q) { // its weights, its air, and where the lift's middle stands
    const St = q.St; q.img = FBF.grown.image(St, q.on); q.Air = FBF.air.make(q.B, St); q.vw = FBF.air.view(q.Air, St, q.on, q.img.mrk).model; q.kg = q.img.M; q.cg = Array.from(q.img.c);
    const a1 = at(q, -0.5 * D, 4), a2 = at(q, 0.5 * D, 4); q.lift = q.cg[1] + (nod(q, a2) - nod(q, a1)) / (a2.F[2] - a1.F[2]); return q; } // lift: the place along the body (m) where more lift adds itself as the nose comes up
  const spun = (v, w, c) => [v[0] - (w[1] * c[2] - w[2] * c[1]), v[1] - (w[2] * c[0] - w[0] * c[2]), v[2] - (w[0] * c[1] - w[1] * c[0])]; // the speed of the design's own origin, when the balance point c moves at v and the plane turns at w about it
  const at = (q, a, V, w, fio) => FBF.lattice.aero(q.vw, spun([0, V * Math.cos(a), -V * Math.sin(a)], w || Z, q.cg), w || Z, Z, null, null, fio), nod = (q, r) => r.M[0] - (q.cg[1] * r.F[2] - q.cg[2] * r.F[1]), up = (r, a) => r.F[2] * Math.cos(a) + r.F[1] * Math.sin(a);
  const steady = (q) => (q.cg[1] - q.lift) / CHORD;
  function sum(q) { // what the clay needs to know of one size: its weight (kg), its balance point, its lift's middle, its nose and its hubs (m along the body)
    const ys = q.St.props.map((p) => p.reduce((t, j) => t + q.St.pos[j * 4 + 1], 0) / p.length); return { E: q.E, kg: q.kg, cg: q.cg[1], lift: q.lift, nose: Math.max(...ys), hub: Math.min(...ys) }; }
  function clay(S) { // S: the sums of the plane with 1, 3 and 5 engines, with no clay in it. The clay that balances all three: first the nose for one engine, then the hubs for three and five. Returns { clay: [g, g], tail: the size that stays too heavy at its tail, or 0 }
    const c = [0, 0]; for (const q of S) { const wings = q.E - 1, want = q.lift + LEAST * CHORD, M = q.kg + c[0] / 1000 + wings * c[1] / 1000, y = q.cg * q.kg + c[0] / 1000 * q.nose + wings * c[1] / 1000 * q.hub, more = want * M - y; if (more <= 0) continue;
      const k = wings ? 1 : 0, g1 = 1000 * (wings ? more / (q.hub - want) / wings : more / (q.nose - want)); if (!(g1 >= 0) || c[k] + g1 > MOST) return { clay: c, tail: q.E }; c[k] = Math.ceil((c[k] + g1) * 2 - 0.02) / 2; }
    return { clay: c, tail: 0 }; }
  function load(q, c) { // the clay goes into a plane that has none yet: its air stays, its weights change
    const St = q.St, ys = St.props.map((p) => p.reduce((t, j) => t + St.pos[j * 4 + 1], 0) / p.length), top = Math.max(...ys); St.props.forEach((p, i) => { const m = c[ys[i] > top - 0.01 ? 0 : 1] / 1000; for (const j of p) { St.jointMass[j] += m / p.length; St.lump[j] += m / p.length; } });
    q.img = FBF.grown.image(St, q.on); q.kg = q.img.M; q.cg = Array.from(q.img.c); return q; }
  function side(St, vw, img, a, V, th, fio) { // the wings after a bump, with the strips held still. tip: how far they stand tipped after a while (degrees). damp: how hard the air holds a roll back
    const n = St.n, P = St.pos, cg = img.c, m = img.M; let Ixx = 0, Izz = 0, Ixz = 0; for (let i = 0; i < n; i++) { const w = img.m[i], X = P[i * 4 + 1] - cg[1], Y = P[i * 4] - cg[0], Q = -(P[i * 4 + 2] - cg[2]); Ixx += w * (Y * Y + Q * Q); Izz += w * (X * X + Y * Y); Ixz += w * X * Q; }
    const at = (dv, dp, dr) => { const r = FBF.lattice.aero(vw, spun([dv, V * Math.cos(a), -V * Math.sin(a)], [0, dp, -dr], cg), [0, dp, -dr], Z, null, null, fio), F = r.F; return [F[0], r.M[1] - (cg[2] * F[0] - cg[0] * F[2]), -(r.M[2] - (cg[0] * F[1] - cg[1] * F[0]))]; }, d = (i, e) => { const u = [0, 0, 0], w = [0, 0, 0]; u[i] = e; w[i] = -e; const p = at(...u), q = at(...w); return p.map((x, k) => (x - q[k]) / (2 * e)); };
    const dv = d(0, 0.02), dp = d(1, 0.05), dr = d(2, 0.05), U0 = V * Math.cos(a), W0 = V * Math.sin(a), E = Ixx * Izz - Ixz * Ixz, Lr = (x) => (Izz * x[1] + Ixz * x[2]) / E, Nr = (x) => (Ixz * x[1] + Ixx * x[2]) / E, A = [[dv[0] / m, dp[0] / m + W0, dr[0] / m - U0, g * Math.cos(th)], [Lr(dv), Lr(dp), Lr(dr), 0], [Nr(dv), Nr(dp), Nr(dr), 0], [0, 1, Math.tan(th), 0]];
    let x = [0, BUMP * Izz / E, BUMP * Ixz / E, 0]; const h = 0.01, f = (y) => A.map((r) => r[0] * y[0] + r[1] * y[1] + r[2] * y[2] + r[3] * y[3]), step = (y, k, c) => y.map((u, i) => u + c * k[i]); // the bump, and what follows: x is the slip (m/s), the roll and the turn (rad/s) and the bank (rad)
    for (let t = 0; t < WAIT - 1e-9; t += h) { const k1 = f(x), k2 = f(step(x, k1, h / 2)), k3 = f(step(x, k2, h / 2)), k4 = f(step(x, k3, h)); x = x.map((u, i) => u + h / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i])); }
    return { tip: Math.abs(x[3]) / D, damp: dp[1] }; }
  function pitch(q, V, a, fio) { // the nose after a knock at the tail, the strips still: the farthest that it tips (degrees). x: the attack, y: the turn
    const St = q.St, X = St.pos, n = St.n; let I = 0; for (let i = 0; i < n; i++) { const y = X[i * 4 + 1] - q.cg[1], z = X[i * 4 + 2] - q.cg[2]; I += q.img.m[i] * (y * y + z * z); }
    const e = 0.5 * D, w = 0.2, p = at(q, a + e, V, Z, fio), m = at(q, a - e, V, Z, fio), r = at(q, a, V, [w, 0, 0], fio), s = at(q, a, V, [-w, 0, 0], fio), La = (up(p, a + e) - up(m, a - e)) / (2 * e), Ma = (nod(q, p) - nod(q, m)) / (2 * e), Mq = (nod(q, r) - nod(q, s)) / (2 * w), Lq = (up(r, a) - up(s, a)) / (2 * w);
    let x = 0, y = KNOCK / I, tip = 0, most = 0; for (let t = 0; t < WAIT; t += 0.002) { const dx = -La / (q.kg * V) * x + (1 - Lq / (q.kg * V)) * y, dy = (Ma * x + Mq * y) / I; x += 0.002 * dx; y += 0.002 * dy; tip += 0.002 * y; if (tip > most) most = tip; } return most / D; }
  function loop(q, Tr, raw, split) { // the tightest circle (m): the tail's strips at their most, and the attack at which the nose then stays. A circle of radius R at speed V turns the nose by V / R, and that pushes on the tail too
    const lim = FBF.FLAP.limit * D; let best = Infinity; for (const sg of [-1, 1]) { for (let i = 0; i < 4; i++) Tr.ang[i] = raw[i]; Tr.ang[2] = sg * lim; Tr.ang[4] = split; FBF.trim.bend(Tr, Tr.ang); let pa = 0, pm = null, R = 3;
      for (let k = 0; k <= 26; k += 2) { const a = k * D; let r = null; R = 3; for (let it = 0; it < 4; it++) { r = at(q, a, 4, [4 / R, 0, 0], Tr.fio); const l = up(r, a) / 16; R = l > 0 ? Math.min(50, q.kg / l) : 50; } const m = nod(q, r); if (pm !== null && pm.m > 0 && m <= 0) { const t = pm.m / (pm.m - m), c = (1 - t) / pm.R + t / R; best = Math.min(best, 1 / c); break; } if (k === 26 && m > 0) best = Math.min(best, pm.R); pm = { m: m, R: m > 0 && pm ? Math.min(pm.R, R) : R }; pa = a; } void pa; }
    return best; }
  function flies(q) { // whether it flies level with its strips near rest, and how that flight is
    if (q.lv) return q.lv; const Tr = FBF.trim.make(q.St, q.Air), lv = FBF.trim.level(Tr, { on: q.on, c: q.img.c, M: q.img.M, mrk: q.img.mrk }, FBF.air.design(q.Air, q.St).pull); q.lv = { ok: lv.r.ok && lv.r.use <= USE, use: lv.r.use, Tr: Tr, r: lv.r, pull: lv.pull }; return q.lv; }
  function numbers(q) { // what the plane can do
    const St = q.St, img = q.img, cg = img.c, lv = flies(q), Tr = lv.Tr, r = lv.r, W = q.kg * g;
    const o = { E: q.E, ok: lv.ok, use: r.use, kg: q.kg, sticks: St.nS, paper: St.nQ, cg: q.cg, lift: q.lift, steady: steady(q) }; if (!r.ok) return o;
    o.speed = r.V; o.a = r.a; o.pull = lv.pull * Math.max(1, St.props.length); o.glide = W / o.pull;
    let most = 0; for (let k = 4; k <= 30; k += 2) most = Math.max(most, up(at(q, k * D, 4), k * D) / 16); o.slow = Math.sqrt(W / most); // the slowest speed that still carries the plane
    const rest = () => { for (let i = 0; i < 4; i++) Tr.ang[i] = r.raw[i]; Tr.ang[4] = r.split; FBF.trim.bend(Tr, Tr.ang); };
    rest(); const s = side(St, q.vw, img, r.a, r.V, r.th, Tr.fio); o.wings = s.tip; o.nose = pitch(q, r.V, r.a, Tr.fio);
    { const q0 = at(q, r.a, r.V, Z, Tr.fio), fo = new Float64Array(St.n * 3), A = q.Air.L; void q0; for (let k = 0; k < A.N; k++) for (let e = 0; e < 4; e++) { const j = A.host[k * 4 + e], w = A.w[k * 12 + 4 + e]; for (let c = 0; c < 3; c++) fo[j * 3 + c] += w * Tr.fio.pf[k * 3 + c]; }
      for (let j = 0; j < St.n; j++) { fo[j * 3 + 1] -= img.m[j] * g * Math.sin(r.th); fo[j * 3 + 2] -= img.m[j] * g * Math.cos(r.th); } for (const p of St.props) for (const j of p) fo[j * 3 + 1] += lv.pull / p.length;
      FBF.strength.relief(St, img.m, cg, fo); const h = FBF.strength.bends(FBF.strength.make(St), fo, 4), X = FBF.strength.BREAK(); let w = 0; o.load = new Float32Array(St.nS); for (let k = 0; k < St.nS; k++) { const v = Math.max(h.b[k * 2], h.b[k * 2 + 1]) / X; o.load[k] = v; if (v > w) { w = v; o.weak = k; } } o.strong = 1 / w; }
    { const t = 10 * D, M = [t, -t].map((d) => { rest(); Tr.ang[0] = r.raw[0] + d; Tr.ang[1] = r.raw[1] - d; FBF.trim.bend(Tr, Tr.ang); const f = at(q, r.a, r.V, Z, Tr.fio); return f.M[1] - (cg[2] * f.F[0] - cg[0] * f.F[2]); }); o.roll = Math.abs((M[0] - M[1]) / 2 / s.damp) / D; } // how fast it rolls (degrees a second) with the wing's strips 10 degrees up on one side and down on the other
    o.turn = loop(q, Tr, r.raw, r.split); return o; }
  return { make: make, body: body, air: air, sum: sum, clay: clay, load: load, flies: flies, numbers: numbers, form: form, steady: steady, LEAST: LEAST, MOST: MOST, USE: USE };
})();
