// The sound lab's harvest of the nose drop: the accept test's splat (test/accept.js: splatPose, 10 m/s straight down, the lowest joint 1 mm over the floor), run one time on the CPU step
// with the air. It keeps every slot's places, and what a sound can follow: each stick that breaks with the energy it held, each paper seam that lets go, each joint that meets the floor with
// its speed, each loose square that turns over in the air or lands, and the curves (the floor's push, the strain, the paper's flow).
// Usage, from the repository's folder: node soundlab/harvest_crash.js FORM NAME [seconds of game time, 4]     FORM 0:0 is the start plane (one engine), 8 the whole plane (five engines, the cabin)
const fs = require('fs'), path = require('path'), v8 = require('v8');
const F = require('../tools/lab_load.js')(undefined, ['proc/grown.js']), g = F.PHYS.g, EN = F.energy, S = F.cpuStep;
const SIZE = process.argv[2] || '0:0', NAME = process.argv[3] || 'small', SECS = +(process.argv[4] || 4), V = 10, GAP = 0.001, OUT = process.env.OUT || path.join(__dirname, 'data');
const t0 = Date.now(), B = F.grow.plane('matchstick plane'), St = F.frame.make(B), Air = F.air.make(B, St), n = St.n, nS = St.nS, nQ = St.nQ, P = St.pos, Lv0 = F.levels.make(St), z = F.lab.sizes(St, SIZE)[0];
const run = (gn) => { let r; do r = gn.next(); while (!r.done); return r.value; };
const img = F.grown.image(St, z.built, z.form), Wn = F.world.numbers(St); Wn.caps = []; Wn.ground = 0;
const LvI = F.levels.make(St, { brk: img.mrk, lab: img.lab, gone: img.gone, whisk: Lv0.whisk }), O = S.make(St, Lv0, Wn); O.home = { img: img, Lv: LvI };
const on = (i) => !img.gone[i] && img.lab[i] === img.main, th = -Math.PI / 2, low = F.world.sit(St, on, th).low;
S.home(O, { v: [0, 0, -V], q: [Math.sin(th / 2), 0, 0, Math.cos(th / 2)], c: [0, 0, GAP - low] });
for (let i = 0; i < n; i++) if (!on(i)) { O.x[i * 3 + 2] += 10; O.xm[i * 3 + 2] += 10; } // as tools/dive_test.js: a joint that is not built stands clear
const A = F.cpuAir.make(St, Air.L); F.cpuAir.home(A, run(F.air.blocks(Air, St, img)));
let M = 0; for (let i = 0; i < n; i++) if (on(i)) M += O.m[i];
const mrk0 = Uint32Array.from(O.brk), was = Uint32Array.from(O.brk), LK = EN.make(), Ek = new Float64Array(St.nL), El = new Float64Array(St.nL); // each link's energy after the last slot (J), and before it
const energies = (out) => { let s = 0; for (let k = 0; k < St.nL; k++) { const a = St.lnk[k * 4], b = St.lnk[k * 4 + 1]; out[k] = on(a) && on(b) && !(k < nS && (O.brk[k] & 64)) ? EN.link(St, k, O.x, O.q, LK, St.kg, St.kt, null, O.brk).E : 0; s += out[k]; } return s; };
const rows = [], ev = [], cv = [], mid = (a, b) => [0, 1, 2].map((c) => 0.5 * (O.x[a * 3 + c] + O.x[b * 3 + c])), touchAt = new Float64Array(n).fill(-1), kind = new Uint8Array(nQ), side = new Float64Array(nQ), cn = new Float64Array(12), PP = S.PP;
const RHO = F.PHYS.air.rho, momentum = () => { let p = 0; for (let i = 0; i < n; i++) if (on(i)) p += O.m[i] * O.v[i * 3 + 2]; return p; };
const vw = new Float64Array(3 * n); // each joint's speed before the slot
let t = 0, calls = 0, pz = momentum(), E = energies(El);
const frame = () => { const x = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) x[i] = O.x[i]; const loose = []; for (let s = 0; s < nQ; s++) { const K = O.pap[s * PP + 3]; if (K >= 1 && K <= 10 && St.sq[s * 8] !== undefined && on(St.sq[s * 8])) { S.paperCorners(St, O.pap, s, O.x, O.xm, 1, cn); loose.push([s, K, Float32Array.from(cn)]); } } const snaps = []; for (let k = 0; k < nS; k++) if ((O.brk[k] & 4) && on(St.lnk[k * 4])) { const a = St.lnk[k * 4], b = St.lnk[k * 4 + 1], L = St.L64[k], d = [0, 1, 2].map((c) => (P[b * 4 + c] - P[a * 4 + c]) / L), u = [0, 0, 0], w = [0, 0, 0]; EN.rot(O.q, a * 4, d[0], d[1], d[2], u, 0); EN.rot(O.q, b * 4, d[0], d[1], d[2], w, 0); // a snapped stick is two halves, each along its own joint's turn (render/draw.wgsl)
      snaps.push([k, Float32Array.from([0, 1, 2].map((c) => O.x[a * 3 + c] + 0.5 * L * u[c]).concat([0, 1, 2].map((c) => O.x[b * 3 + c] - 0.5 * L * w[c])))]); }
    rows.push({ t: t, x: x, brk: Uint32Array.from(O.brk), loose: loose, snaps: snaps }); };
frame();
while (t < SECS - 1e-9) {
  const js = t < 0.12 ? 3 : t < 0.35 ? 2 : t < 0.7 ? 1 : 0; // the slow motion's shorter slots (proc/clock.js), so the picture is smooth at the slowest pip
  F.cpuAir.forces(A, O, [0, 0, 0], 0, 0); vw.set(O.v);
  const tr = S.step(O, { acc: [0, 0, -g], air: A, catch: false, js: js }); t += tr.dt; calls++;
  let dE = 0; const E1 = energies(Ek); for (let k = 0; k < St.nL; k++) dE += Math.abs(Ek[k] - El[k]); // the strain that moves (J): what a creak reads
  for (let k = 0; k < nS; k++) { const nb = O.brk[k] & ~was[k]; if (!nb || !on(St.lnk[k * 4])) continue; const c = mid(St.lnk[k * 4], St.lnk[k * 4 + 1]), e = Math.max(El[k], 0); if (nb & 4) ev.push([t, 'snap', c, e, k]); else if (nb & 3) ev.push([t, 'glue', c, e, k]); if (nb & 32) ev.push([t, 'sever', c, e, k]); }
  for (let s = 0; s < nQ; s++) { const a = O.brk[nS + s], b = was[nS + s]; if (b === 255 || a === b || !on(St.sq[s * 8])) continue; let c = 0; for (let e = 0; e < 4; e++) c += ((a & ~b) >> e) & 1; if (c) ev.push([t, 'peel', [0, 1, 2].map((q) => O.x[St.sq[s * 8] * 3 + q]), Math.max(0, El[nS + 2 * s] + El[nS + 2 * s + 1]) , s, c]); }
  was.set(O.brk);
  for (let i = 0; i < n; i++) if (on(i) && O.x[i * 3 + 2] < 5e-4) { const va = -vw[i * 3 + 2]; if (va > 0.25 && t - touchAt[i] > 0.02) { let pm = 0; const L = O.pc.lab[i]; for (let j = 0; j < n; j++) if (on(j) && O.pc.lab[j] === L) pm += O.m[j]; ev.push([t, 'tap', [O.x[i * 3], O.x[i * 3 + 1], O.x[i * 3 + 2]], va, i, pm]); } if (va > 0.25 || t - touchAt[i] < 0.02) touchAt[i] = t; }
  let flowL = 0, flowR = 0, nA = 0, flapW = 0;
  for (let s = 0; s < nQ; s++) { const o = s * PP, K = O.pap[o + 3]; if (!on(St.sq[s * 8])) continue;
    if (K === 9) { const e1 = [O.pap[o + 12], O.pap[o + 13], O.pap[o + 14]], e2 = [O.pap[o + 20], O.pap[o + 21], O.pap[o + 22]], nn = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]], v = [O.pap[o + 4], O.pap[o + 5], O.pap[o + 6]], vn = v[0] * nn[0] + v[1] * nn[1] + v[2] * nn[2], sp = Math.hypot(v[0], v[1], v[2]), J = St.sq[s * 8] * 3, c = [O.x[J] + O.pap[o], O.x[J + 1] + O.pap[o + 1], O.x[J + 2] + O.pap[o + 2]], om = Math.hypot(O.pap[o + 16], O.pap[o + 17], O.pap[o + 18]);
      const w = RHO * sp * vn * vn; nA++; if (c[0] < 0) flowL += w; else flowR += w; // the air's push on the sheet times its speed: the power that the flutter takes from the fall, per area (W/m^2, /2 cn)
      if (kind[s] === 9 && side[s] * vn < 0) ev.push([t, 'turn', c, Math.abs(vn - side[s]) + 0.024 * om, s]); if (Math.abs(vn) > 0.05) side[s] = vn; }
    if (K >= 1 && K <= 8) flapW += Math.hypot(O.pap[o + 4], O.pap[o + 5], O.pap[o + 6]) ** 3 * RHO;
    if (K === 10 && kind[s] === 9) ev.push([t, 'land', [0, 1, 2].map((q) => O.x[St.sq[s * 8] * 3 + q] + O.pap[o + q]), 0.5, s]);
    if (K >= 1 && K <= 8 && kind[s] === 0) ev.push([t, 'flap', [0, 1, 2].map((q) => O.x[St.sq[s * 8] * 3 + q]), 1, s]);
    kind[s] = K; }
  const p1 = momentum(), push = (p1 - pz) / tr.dt + M * g; pz = p1;
  cv.push([t, push, E1, dE / tr.dt, flowL, flowR, flapW, nA, tr.contacts]); El.set(Ek);
  if (calls % 1 === 0) frame();
  if (calls % 60 === 0) console.log(NAME + ' ' + t.toFixed(3) + ' s, slot ' + calls + ', ' + ev.length + ' events, ' + nA + ' squares in the air, strain ' + (E1 * 1000).toFixed(1) + ' mJ, ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s');
}
const Sm = F.slowmo.make(St), bt = Uint8Array.from({ length: n }, (_, i) => (on(i) ? 1 : 0));
fs.writeFileSync(path.join(OUT, 'raw_' + NAME + '.bin'), v8.serialize({ name: NAME, size: SIZE, V: V, M: M, n: n, nS: nS, nQ: nQ, on: bt, rows: rows, ev: ev, cv: cv, kgd: Wn.kgd, lnk: Array.from(St.lnk.slice(0, nS * 4)), sq: Array.from(St.sq), part: Array.from(St.part), mrk0: mrk0, pos: Float32Array.from(P), secs: (Date.now() - t0) / 1000, slots: calls }));
const cnt = {}; for (const e of ev) cnt[e[1]] = (cnt[e[1]] || 0) + 1;
console.log(NAME + ': ' + (M * 1000).toFixed(1) + ' g, ' + rows.length + ' places, events ' + JSON.stringify(cnt) + ', in ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s on the CPU');
