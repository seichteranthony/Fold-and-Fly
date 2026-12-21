// The sit test (build 173; Tony, 2026-12-16, 15:02: "Maybe also a sitting still on the ground test too. All planes should bear their own weight when landed gently. I expect the tail pins
// will need to connect to more sticks."). A plane is set down on a flat floor on its gear, at rest, with gravity and no air, on the CPU step with its contacts (no catch, no tree). Its pitch is
// the first hull's gear's: its built wheels and its pin on one level. Its lowest built joint starts DROP over the floor. Each size prints the plane's weight, how it rests (the joints that touch and
// the share of the weight on each, its pitch), its new breaks by part, its parts' worst glued ends against their break bends and the worst pull against the grip, and how still it is at the end.
// Usage: [STAGE='matchstick plane'] [RINGS='0,8,31', or all] [DROP=0.0005 m] [WHO=1 names the worst sticks] node tools/sit_test.js [slots, 240]
const F = require('./lab_load.js')(undefined, ['proc/grown.js']), g = F.PHYS.g, h = 1 / F.TIME.rate, D = F.D2R, C = F.PHYS.build;
const SLOTS = +(process.argv[2] || 240), STAGE = process.env.STAGE || 'matchstick plane', DROP = +(process.env.DROP || 0.0005), WHO = !!process.env.WHO;
const B = F.grow.plane(STAGE), St = F.frame.make(B), n = St.n, nS = St.nS, P = St.pos, Lv0 = F.levels.make(St), b0 = F.grown.start(St), rk = F.grown.ranks(St, b0), last = F.grown.rings(St);
const rings = !process.env.RINGS || process.env.RINGS === 'all' ? Array.from({ length: last + 1 }, (v, r) => r) : process.env.RINGS.split(',').map(Number);
const bb = 2 * C.glue.strength * C.glue.t / (C.glue.E * C.stick.width), grip = C.glue.strength * C.stick.width * C.stick.width * (4 + C.glue.endGrain), bt = new Float64Array(8); // the glue's break bend and its grip in pull (test/cpu_step.js's brkOf)
const gearOf = new Map(); St.wheels.forEach((j) => gearOf.set(j, 'wheel at ' + Math.round(St.pos[j * 4] * 1000))); St.pins.forEach((j) => gearOf.set(j, 'pin at ' + Math.round(St.pos[j * 4] * 1000))); // each gear joint's name: its place along the span (mm). Build 174: a plane of hulls has one wheel under each hull, and its first hull's side wheels while it has one engine
const t0 = Date.now();
console.log(STAGE + ': ' + n + ' joints, ' + nS + ' sticks, ' + (St.mass * 1000).toFixed(1) + ' g whole; ' + St.wheels.length + ' wheels and ' + St.pins.length + ' pins; ' + SLOTS + ' slots (' + (SLOTS * h).toFixed(1) + ' s), the lowest joint ' + (DROP * 1000).toFixed(1) + ' mm over the floor at the start');
for (const ring of rings) {
  const built = new Uint8Array(n); for (let i = 0; i < n; i++) built[i] = b0[i] || rk.joint[i] <= ring ? 1 : 0;
  const img = F.grown.image(St, built), Wn = F.world.numbers(St); Wn.caps = []; Wn.ground = 0; if (process.env.MU) Wn.mu = +process.env.MU; if (process.env.KGD) Wn.kgd *= +process.env.KGD; // the floor alone (MU: the friction for a study, KGD: the floor's stiffness times this)
  const LvI = F.levels.make(St, { brk: img.mrk, lab: img.lab, gone: img.gone, whisk: Lv0.whisk }), O = F.cpuStep.make(St, Lv0, Wn); O.home = { img: img, Lv: LvI };
  const on = (i) => !img.gone[i] && img.lab[i] === img.main, wb = St.wheels.filter(on), w0 = wb[0], p0 = St.pins[0]; // (the first hull's first built wheel and its pin set the pitch: every wheel and pin stands on one floor, build 173. Build 174: the side wheels leave when the second hull's wheel comes, so the first built wheel)
  const S = F.world.sit(St, on), th = S.th, q = S.q, low = S.low; // the pitch that puts the first hull's wheels and pin on one level (build 198: the wheels' rims on it; proc/world.js's sit)
  F.cpuStep.home(O, { v: [0, 0, 0], q: q, c: [0, 0, DROP - low] });
  for (let i = 0; i < n; i++) if (!on(i)) { O.x[i * 3 + 2] += 1; O.xm[i * 3 + 2] += 1; } // a joint that is not built stands a metre higher, clear of the floor (the step holds it still)
  const x0 = Float64Array.from(O.x), mrk0 = Uint32Array.from(O.brk); let M = 0; for (let i = 0; i < n; i++) if (on(i)) M += O.m[i];
  let sub = 0, vEnd = 0, peak = { r: 0, pt: '-', k: -1, s: 0 }; const force = new Float64Array(n);
  const worstNow = (s) => { for (let k = 0; k < nS; k++) { if (O.brk[k] & 100) continue; F.cpuStep.brkOf(O, k, bt); for (let e = 0; e < 2; e++) { if (!Number.isFinite(bt[e])) continue; const lim = bb * F.frame.share(k, e, O.cnt[k]), r = (bt[e] + lim) / lim; if (r > peak.r) peak = { r: r, pt: St.part[k], k: k, s: s }; } } }; // the worst glued end against its break bend in this slot, kept if it is the run's worst
  for (let s = 1; s <= SLOTS; s++) {
    const tr = F.cpuStep.step(O, { acc: [0, 0, -g], catch: false }); if (tr && tr.sub) sub++; if (s <= 120 || s % 12 === 0) worstNow(s);
    if (process.env.TRACE && s % +process.env.TRACE === 0) { const ct = O.ct, f = new Map(); if (ct) for (let r = 0; r < ct.nj; r++) { const J = ct.jj[r], sg = ct.jn[r * 3] * O.x[J * 3] + ct.jn[r * 3 + 1] * O.x[J * 3 + 1] + ct.jn[r * 3 + 2] * O.x[J * 3 + 2] - ct.jc[r]; if (sg < 0) f.set(J, (f.get(J) || 0) + ct.jk[r] * -sg); } const w1 = wb[1], roll = Math.atan2(O.x[w1 * 3 + 2] - O.x[w0 * 3 + 2], O.x[w1 * 3] - O.x[w0 * 3]) / D; let cz = 0, cx = 0; for (let i = 0; i < n; i++) if (on(i)) { cz += O.m[i] * O.x[i * 3 + 2]; cx += O.m[i] * O.x[i * 3]; }
      const en = F.cpuStep.energy(O); let Ug = 0; for (let i = 0; i < n; i++) if (on(i)) Ug += O.m[i] * g * O.x[i * 3 + 2]; let Uc = 0; if (ct) for (let r = 0; r < ct.nj; r++) { const J = ct.jj[r], sg = ct.jn[r * 3] * O.x[J * 3] + ct.jn[r * 3 + 1] * O.x[J * 3 + 1] + ct.jn[r * 3 + 2] * O.x[J * 3 + 2] - ct.jc[r]; if (sg < 0) Uc += 0.5 * ct.jk[r] * sg * sg; }
      console.log('  slot ' + s + ': energy (mJ) elastic ' + (en.E * 1000).toFixed(3) + ' kinetic ' + (en.K * 1000).toFixed(3) + ' gravity ' + (Ug * 1000).toFixed(3) + ' contacts ' + (Uc * 1000).toFixed(3) + ' all ' + ((en.E + en.K + Ug + Uc) * 1000).toFixed(3) + ' | roll ' + roll.toFixed(1) + ' deg, the middle x ' + (cx / M * 1000).toFixed(0) + ' z ' + (cz / M * 1000).toFixed(1) + ' mm | touch ' + [...f].map(([J, v]) => (gearOf.get(J) || J + ' ' + partOfJoint(J)) + ' ' + (100 * v / (M * g)).toFixed(0) + '% at x ' + (O.x[J * 3] * 1000).toFixed(0) + ' y ' + (O.x[J * 3 + 1] * 1000).toFixed(0)).join(', ')); }
    if (s > SLOTS - 24) { const ct = O.ct; if (ct) for (let r = 0; r < ct.nj; r++) { const J = ct.jj[r], sg = ct.jn[r * 3] * O.x[J * 3] + ct.jn[r * 3 + 1] * O.x[J * 3 + 1] + ct.jn[r * 3 + 2] * O.x[J * 3 + 2] - ct.jc[r]; force[J] += ct.jk[r] * Math.max(0, -sg) / 24; } } // the floor's push on each joint, over the last 24 slots
  }
  for (let i = 0; i < n; i++) if (on(i)) { vEnd = Math.max(vEnd, Math.hypot(O.v[i * 3], O.v[i * 3 + 1], O.v[i * 3 + 2])); }
  let Ft = 0; const touch = []; for (let i = 0; i < n; i++) if (force[i] > 1e-6) { Ft += force[i]; touch.push(i); }
  const gearLine = touch.map((i) => (gearOf.get(i) || ('joint ' + i + ' (' + partOfJoint(i) + ')')) + ' ' + (100 * force[i] / (M * g)).toFixed(0) + '%').join(', ');
  const newB = {}, worst = {}, pulls = {}; let nNew = 0;
  for (let k = 0; k < nS; k++) {
    if (O.brk[k] & 64) continue; const nb = O.brk[k] & ~mrk0[k] & 39; if (nb) { nNew++; const pt = St.part[k]; newB[pt] = (newB[pt] || 0) + 1; }
    if (O.brk[k] & 36) continue; F.cpuStep.brkOf(O, k, bt);
    for (let e = 0; e < 2; e++) { if (!Number.isFinite(bt[e])) continue; const lim = bb * F.frame.share(k, e, O.cnt[k]), r = (bt[e] + lim) / lim, pt = St.part[k]; if (!worst[pt] || r > worst[pt].r) worst[pt] = { r: r, k: k, e: e }; }
    if (Number.isFinite(bt[5])) { const gi = grip * Math.min(F.frame.share(k, 0, O.cnt[k]), F.frame.share(k, 1, O.cnt[k])), r = (bt[5] + gi) / gi, pt = St.part[k]; if (!pulls[pt] || r > pulls[pt].r) pulls[pt] = { r: r, k: k }; }
  }
  let peels = 0; for (let s = 0; s < St.nQ; s++) { const m = O.brk[nS + s]; if (m !== 255 && (m & ~mrk0[nS + s] & 15)) peels++; }
  let dzMax = 0, dzAt = -1, cz0 = 0, cz1 = 0; for (let i = 0; i < n; i++) if (on(i)) { cz0 += O.m[i] * x0[i * 3 + 2]; cz1 += O.m[i] * O.x[i * 3 + 2]; } const sag = (cz0 - cz1) / M;
  for (let i = 0; i < n; i++) if (on(i)) { const d = (x0[i * 3 + 2] - O.x[i * 3 + 2]) - sag; if (Math.abs(d) > Math.abs(dzMax)) { dzMax = d; dzAt = i; } }
  const pitch = Math.atan2(O.x[w0 * 3 + 2] - O.x[p0 * 3 + 2], O.x[w0 * 3 + 1] - O.x[p0 * 3 + 1]) - Math.atan2(P[w0 * 4 + 2] - P[p0 * 4 + 2], P[w0 * 4 + 1] - P[p0 * 4 + 1]); // the plane's pitch: the turn of the first hull's line from its pin to its first built wheel
  const wl = Object.keys(worst).sort((a, b) => worst[b].r - worst[a].r).map((pt) => pt + ' ' + worst[pt].r.toFixed(2) + (WHO ? ' (stick ' + worst[pt].k + ' end ' + worst[pt].e + ', ' + (St.L64[worst[pt].k] * 1000).toFixed(0) + ' mm)' : '')).join(', ');
  const pl = Object.keys(pulls).sort((a, b) => pulls[b].r - pulls[a].r).slice(0, 3).map((pt) => pt + ' ' + pulls[pt].r.toFixed(2) + (WHO ? ' (stick ' + pulls[pt].k + ')' : '')).join(', ');
  console.log('ring ' + ring + ': ' + (M * 1000).toFixed(1) + ' g | rests on ' + gearLine + ' (the floor holds ' + (100 * Ft / (M * g)).toFixed(0) + '% of the weight) | pitch ' + (th / D).toFixed(1) + ' to ' + (pitch / D).toFixed(1) + ' deg, sank ' + (sag * 1000).toFixed(1) + ' mm, bent ' + (dzMax * 1000).toFixed(1) + ' mm at joint ' + dzAt + ' (' + partOfJoint(dzAt) + ', x ' + (P[dzAt * 4] * 1000).toFixed(0) + ' mm) | new breaks ' + nNew + (nNew ? ' ' + JSON.stringify(newB) : '') + ', peels ' + peels + ' | the worst glued ends against their break bend: ' + wl + ' | the worst pulls against the grip: ' + pl + ' | the worst glued end in the run ' + peak.r.toFixed(2) + ' of its break bend (' + peak.pt + (WHO ? ' stick ' + peak.k : '') + ', slot ' + peak.s + ') | at the end the fastest joint ' + (vEnd * 1000).toFixed(2) + ' mm/s, ' + sub + ' slots of an impact');
}
console.log('in ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s');
function partOfJoint(i) { if (i < 0) return '-'; const ps = new Set(); for (let k = 0; k < nS; k++) if (St.lnk[k * 4] === i || St.lnk[k * 4 + 1] === i) ps.add(St.part[k]); return [...ps].join('/'); } // the parts of the sticks that meet at joint i
