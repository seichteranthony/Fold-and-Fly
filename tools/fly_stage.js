// A lab's flight (build 159, from tools/fly_spider.js): a stage's start plane or its whole plane on the CPU step with the air and the prop, with a disturbance or a pull on the controls.
// [STAGE='one hull' or a stage's numbers as JSON] [WHOLE=1 the whole plane at its own trim] [NOSPIDER=1] [KICK=1.36 the speed at the start, times this] [FLAP='left,right,tail,fins,from,to': degrees, and seconds, at 60 degrees a second] [EVERY=30 slots a line] node tools/fly_stage.js [slots] [slot of a super build, or -1] [LVE]
const F = require('./lab_load.js')(undefined, ['proc/grown.js', 'proc/spider.js']), PHYS = F.PHYS, h = 1 / F.TIME.rate;
const SLOTS = +(process.argv[2] || 600), HEAL = +(process.argv[3] || -1), LVE = +(process.argv[4] || 360);
const t0 = Date.now(), B = F.grow.plane((process.env.STAGE || 'one prop')[0] === '{' ? JSON.parse(process.env.STAGE) : (process.env.STAGE || 'one prop')), St = F.frame.make(B), Air = F.air.make(B, St), Lv0 = F.levels.make(St), n = St.n, nS = St.nS;
const built = process.env.WHOLE ? F.grown.whole(St) : F.grown.start(St), img = F.grown.image(St, built), rk = F.grown.ranks(St, built), allp = F.grown.props(St, null), pull = F.air.level(Air.L, St.mass * PHYS.g, { cg: [0, 0, 0], zs: allp.map((j) => St.pos[j * 4 + 2]) }).pull;
const vw = F.air.view(Air, St, built), pj = F.grown.props(St, built), st = F.air.start(Air, St, F.world.numbers(St).Wd, { model: vw.model, cg: img.c, zs: pj.map((j) => St.pos[j * 4 + 2]), pull: pull, M: img.M });
const run = (g) => { let r; do r = g.next(); while (!r.done); return r.value; }, LvI = F.levels.make(St, { brk: img.mrk, lab: img.lab, gone: img.gone, whisk: Lv0.whisk }), LaI = run(F.air.blocks(Air, St, img));
const O = F.cpuStep.make(St, Lv0), A = F.cpuAir.make(St, Air.L); O.home = { img: img, Lv: LvI }; F.cpuStep.home(O, st); F.cpuAir.home(A, LaI); if (process.env.KICK) { const f = +process.env.KICK; for (let i = 0; i < O.v.length; i++) { O.v[i] *= f; if (O.vm) O.vm[i] *= f; } }
const I = F.inputs.make(8192), Sx = F.stands.make(St); F.stands.setHome(Sx, img); F.stands.design(Sx); const S = F.spider.make(St, rk, built); F.spider.reset(S, 0);
let slot = 0, alS = 0, alN = 0, al0 = 0, rollMax = 0, lastRead = -100, lastGen = 0, lvAt = -1, laAt = -1, laRec = null;
const rec = () => ({ step: slot, gen: O.pc.gen, main: O.pc.main, count: O.pc.count, mrk: Uint32Array.from(O.brk), poff: Uint8Array.from(O.poff), lab: O.pc.lab.slice(), gone: Uint32Array.from(O.gone) }); let lastPoff = 0; // build 192: the paper's flags with each read, and a read when their count changes (the page's watch, the summary's word 35)
const counts = () => { let e = 0, sn = 0, nb = 0, g = 0; for (let k = 0; k < nS; k++) { const m = O.brk[k]; if (m & 64) { nb++; continue; } e += (m & 1) + ((m >> 1) & 1); if (m & 36) sn++; } for (let i = 0; i < n; i++) g += O.gone[i]; return 'ends ' + e + ' snapped ' + sn + ' not built ' + nb + ' gone ' + g; };
const line = () => { let M = 0; const v = [0, 0, 0]; for (let i = 0; i < n; i++) if (!O.gone[i] && O.pc.lab[i] === O.pc.main) { const w = O.m[i]; M += w; for (let d = 0; d < 3; d++) v[d] += w * O.v[i * 3 + d]; } const R = A.R, roll = Math.atan2(-R[6], R[8]) / F.D2R;
  console.log('slot', slot, 't', (slot * h).toFixed(1), '| g', (M * 1000).toFixed(1), 'V', (Math.hypot(...v) / M).toFixed(2), 'sink', (-v[2] / M).toFixed(2), 'pitch', (Math.asin(Math.max(-1, Math.min(1, R[7]))) / F.D2R).toFixed(1), 'roll', roll.toFixed(1), 'head', (Math.atan2(-R[1], R[4]) / F.D2R).toFixed(1), '| coarse', alN ? (alS / alN).toFixed(2) : '-', 'zero', al0, '|', counts(), '| built', S.built, 'loads', S.loads, 'owed', S.ow, '| ms', Date.now() - t0); alS = 0; alN = 0; al0 = 0; };
const fn = new Float64Array(F.FN.n), P = new Float32Array(F.LAYOUT.step);
for (; slot < SLOTS;) {
  if (slot === HEAL) { S.charge = 1; F.spider.superBuild(S, slot); console.log('super build from slot', slot); }
  if (slot % 2 === 0 && !process.env.NOSPIDER) F.spider.plan(S, Sx, I, slot, true); // a frame each two steps
  const s = slot + 1; F.inputs.forStep(I, s, P, fn); const bp = I.c[15] > 0 ? I.c[15] - 1 : null;
  if (lvAt === s) { F.cpuStep.levelsNow(O); lvAt = -1; } // new levels act (made at their act here: the lab has no time to make them from the read's record)
  if (laAt === s && laRec) { F.cpuAir.act(A, run(F.air.blocks(Air, St, laRec))); laAt = -1; laRec = null; }
  const FL = process.env.FLAP ? process.env.FLAP.split(',').map(Number) : null, tt = slot * h, fa = FL ? (() => { const RT = 60, r = (v) => { const up = Math.min(Math.abs(v), Math.max(0, (tt - FL[4]) * RT)), dn = Math.max(0, Math.abs(v) - Math.max(0, (tt - FL[5]) * RT)); return Math.sign(v) * Math.min(up, dn) * F.D2R; }; return [r(FL[0]), r(FL[1]), r(FL[2]), r(FL[3])]; })() : null;
  if (bp !== null) F.cpuStep.buildPart(O, bp, fa); // the part first, then the air, as the GPU's step has them (build 158; build 168: with the slot's flaps, as the step's join turns a flap spar)
  F.cpuAir.forces(A, O, [0, 0, 0], pull); const tr = F.cpuStep.step(O, { acc: [0, 0, -PHYS.g], air: A, flap: fa }); slot = s; for (const a of tr.al) { alS += a; alN++; if (a === 0) al0++; }
  if ((O.pc.gen !== lastGen || O.poffN !== lastPoff) && !O.pc.run && slot - lastRead >= 24) { lastGen = O.pc.gen; lastPoff = O.poffN; lastRead = slot; const r = rec(); F.stands.read(Sx, r); if (laAt < 0) { laAt = slot + 48; laRec = r; } if (lvAt < 0) lvAt = slot + LVE; }
  if (slot % (+process.env.EVERY || 60) === 0) line();
}
line();
