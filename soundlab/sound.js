// The sound lab's generator: every sound of the crash, the flight, the props and the water, made in code, with no recordings.
// It runs in three places from this one text: the page's sound thread (an AudioWorklet, soundlab/page.js), node (soundlab/check.js renders and measures it), and later the game.
// The host tells it what the sim does, and the sound follows: the clock and its scale (clock), the state (state: the airspeed, the strain that moves, the props' speeds and pulls, the paper's flow),
// and the breaks as they come (events). The sliders are the numbers P (set). Nothing is allocated while it plays.
//
// Where its numbers come from:
// - A matchstick (48 mm, 2.1 mm square, aspen) rings at f = 1.57 / L^2 sqrt(E I / (rho A)) with ends that turn: 1.9 kHz. A diagonal of 68 mm rings at 0.95 kHz, and a snapped half at 7.6 kHz.
// - Crumpled paper clicks with energies on a power law, p(E) ~ E^-1.5 (Houle and Sethna, 1996), so a few clicks are loud and most are faint.
// - A stick in the wind sheds eddies at 0.2 V / w (Strouhal): 0.38 kHz at 4 m/s.
// - A bubble rings at 3.26 / r Hz (Minnaert, r in m), decays at 0.13 / r + 0.0072 r^-1.5 a second, and a loud one rises in pitch (van den Doel, 2005).
// - The nose's thump rings at sqrt(k / m) / 2 pi, the ground's stiffness under the plane's mass: 132 Hz for the small plane, 61 Hz for the large one.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.sound = (function () {
  'use strict';
  const B = 64, TAU = 2 * Math.PI, EV = { snap: 1, glue: 2, peel: 3, tap: 4, turn: 5, land: 6, flap: 7, thump: 8 }; // B: the samples between two looks at the controls
  const NW = 6, NP = 5, NV = 20, NM = 4, NF = 14, NBUB = 56, QN = 4096, NPR = 5, TN = 1024, TS = 6; // the wood's and the paper's banks, the voices and their modes, the flutter's voices, the bubbles, the queue, the props, the blade table's length and its steps from soft to hard
  const WOOD = [950, 1240, 1560, 1900, 2650, 3700], PAPER = [900, 1700, 2900, 4600, 7000]; // Hz: the sticks' lengths in the plane, and the paper's folds
  const P0 = { // the sliders' starts. dB for the volumes, 0 to 1 for the features, semitones for the tones
    tLo: 0.03, tHi: 1.02, pLo: 0.35, pHi: 1, vol: 0,
    cVol: 0, cBreak: 0, cCrunch: 0.45, cPaper: 0, cRip: 0.5, cThump: 0, cFlut: 0, cTone: 0,
    fVol: 0, fWind: 0, fPaper: 0, fCreak: 0, fGust: 0.5, fCrisp: 0.45, fTone: 0,
    pVol: 0, pChop: 0.5, pDrift: 0.35, pRattle: 0.35, pTone: 0,
    rVol: 0, rSize: 0.25, rBab: 0.55, rTone: 0 };
  const db = (v) => (v <= -47.9 ? 0 : Math.pow(10, v / 20)), semi = (v) => Math.pow(2, v / 12), clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  let TABLE = null; // the blades' push on the air over one pass, TS steps from a soft hum to a hard chop, and the same as an envelope for the air's rush
  function table() {
    if (TABLE) return TABLE; const W = new Float32Array(TS * (TN + 1)), E = new Float32Array(TS * (TN + 1));
    for (let k = 0; k < TS; k++) { const c = 1.2 * Math.pow(2.6, k); let s = 0, mean = 0, eMax = 0; for (let i = 0; i < TN; i++) { const a = TAU * i / TN, v = Math.exp(c * (Math.cos(a) - 1)) * Math.sin(a); W[k * (TN + 1) + i] = v; s += v * v; const e = Math.exp(0.5 * c * (Math.cos(a) - 1)); E[k * (TN + 1) + i] = e; mean += e; eMax = Math.max(eMax, e); }
      const g = 1 / Math.sqrt(s / TN); let e2 = 0; for (let i = 0; i < TN; i++) { W[k * (TN + 1) + i] *= g; e2 += E[k * (TN + 1) + i] ** 2; } const h = 1 / Math.sqrt(e2 / TN); for (let i = 0; i < TN; i++) E[k * (TN + 1) + i] *= h; W[k * (TN + 1) + TN] = W[k * (TN + 1)]; E[k * (TN + 1) + TN] = E[k * (TN + 1)]; }
    TABLE = { W: W, E: E }; return TABLE;
  }

  function make(sr, seed) {
    table();
    const S = { sr: sr, seed: (seed || 20261224) | 0, P: Object.assign({}, P0), G: {}, gate: { crash: 0, flight: 0, props: 0, river: 0 }, on: { crash: 0, flight: 0, props: 0, river: 0 },
      s: 1, sT: 1, gt: 0, off: 0, pf: 1, n: 0, voices: 0, bubbles: 0, ticks: 0, peak: 0, // s: the clock's scale as the sound has it, sT: as the host has it; gt: game time (s)
      V: 0, creak: 0, ripple: 0, flowL: 0, flowR: 0, sheets: 0, mass: 0.0482, // the state: m/s, W, W, W/m^2 on each side, squares in the air, kg
      np: 0, pn: new Float64Array(NPR), pT: new Float64Array(NPR), pb: new Float64Array(NPR).fill(4), pp: new Float64Array(NPR), pw: new Float64Array(NPR), tip: 0, knots: 0, // the props: rev/s, pull (N), blades, place (-1 to 1), band turns a second
      qT: new Float64Array(QN), qK: new Uint8Array(QN), qA: new Float32Array(QN), qP: new Float32Array(QN), qH: new Float32Array(QN), qn: 0, // the breaks to come: a heap by game time
      xW: new Float32Array(2 * NW * B), yW: new Float64Array(2 * NW * 2 * 2), eW: new Float64Array(2 * NW), wf: new Float64Array(NW).fill(1), pf5: new Float64Array(NP).fill(1), av: new Float64Array(6).fill(0.4), aW: new Float64Array(NW * 2 * 3), // the wood's banks: what hits them, their state, how loud they still are, their numbers
      xP: new Float32Array(2 * NP * B), yP: new Float64Array(2 * NP * 2), eP: new Float64Array(2 * NP), aP: new Float64Array(NP * 3),
      cr: new Float64Array(6), ca: new Float64Array(6), // the crunches under way: the small cracks still to come and their loudness: glue left and right, sticks left and right, paper left and right
      vOn: new Uint8Array(NV), vAt: new Int32Array(NV), vY: new Float64Array(NV * NM * 2), vA: new Float64Array(NV * NM * 3), vG: new Float64Array(NV * 2), vN: new Float64Array(NV * 2), vE: new Float64Array(NV), // a clean snap, a tap, a thump
      fOn: new Uint8Array(NF), fA: new Float64Array(NF * 8), // a sheet that turns over
      bOn: new Uint8Array(NBUB), bA: new Float64Array(NBUB * 8), bRate: new Float64Array(5), bMod: new Float64Array(5).fill(0.6), bBand: new Float64Array(5),
      ck: new Float64Array(4), cN: new Float64Array(4), // the noise of a crack: how loud it still is, left and right, bright and dull
      flt: new Float64Array(64), co: new Float64Array(64), lfo: new Float64Array(12), lfoT: new Float64Array(12), ph: new Float64Array(NPR * 3), dr: new Float64Array(NPR), drT: new Float64Array(NPR), pnE: new Float64Array(NPR), pTE: new Float64Array(NPR), hull: new Float64Array(8), bW: new Float32Array(TN + 1), bE: new Float32Array(TN + 1), bH: -1, cPh: 0, flap: 0, fph: new Float64Array(2),
      dL: new Float32Array(B), dR: new Float32Array(B), nz: new Float32Array(2 * B), look: new Float32Array(2 * 128), li: 0, lg: 1, hold: 1, cut: 1, dc: new Float64Array(4), gs: new Float64Array(24) };
    for (const k in P0) S.G[k] = 0; for (let i = 0; i < 5; i++) S.bBand[i] = [0.35, 0.8, 1.2, 1.9, 0.55][i]; S.first = true; return S;
  }
  const rnd = (S) => { S.seed = (Math.imul(S.seed, 1664525) + 1013904223) | 0; return (S.seed >>> 8) * 5.9604644775390625e-8; }; // 0 to 1
  function gauss(S) { return (rnd(S) + rnd(S) + rnd(S) + rnd(S) - 2) * 1.732; }
  function poisson(S, m) { if (m <= 0) return 0; if (m > 24) return Math.max(0, Math.round(m + Math.sqrt(m) * gauss(S))); const L = Math.exp(-m); let k = 0, p = 1; do { k++; p *= rnd(S); } while (p > L); return k - 1; }

  // ---- what the host tells it
  function set(S, p) { for (const k in p) if (k in S.P && Number.isFinite(p[k])) S.P[k] = p[k]; }
  function clock(S, gt, scale, cut) { S.sT = scale; const d = gt - S.gt; if (cut || Math.abs(d) > 0.2) { S.gt = gt; S.off = 0; if (cut) { S.s = scale; } } else S.off = d; } // the host's game time now and its scale. cut: a new start
  function state(S, q) { for (const k in q) { if (k === 'gate') { for (const g in q.gate) S.gate[g] = q.gate[g]; } else if (k === 'props') { S.np = Math.min(NPR, q.props.length); for (let i = 0; i < S.np; i++) { const u = q.props[i]; S.pn[i] = u[0]; S.pT[i] = u[1]; S.pb[i] = u[2]; S.pp[i] = u[3]; S.pw[i] = u[4]; } for (let i = S.np; i < NPR; i++) { S.pn[i] = 0; S.pT[i] = 0; S.pw[i] = 0; } } else if (typeof S[k] === 'number') S[k] = q[k]; } }
  function events(S, a) { for (let i = 0; i + 4 < a.length; i += 5) push(S, a[i], a[i + 1], a[i + 2], a[i + 3], a[i + 4]); } // 5 numbers each: game time (s), kind (EV), loudness, place (-1 left to 1 right), and its own dice (0 to 1), so a break stays a snap or a crunch each time that it plays
  function push(S, t, k, a, p, h) { if (S.qn >= QN) return; let i = S.qn++; while (i > 0) { const u = (i - 1) >> 1; if (S.qT[u] <= t) break; S.qT[i] = S.qT[u]; S.qK[i] = S.qK[u]; S.qA[i] = S.qA[u]; S.qP[i] = S.qP[u]; S.qH[i] = S.qH[u]; i = u; } S.qT[i] = t; S.qK[i] = k; S.qA[i] = a; S.qP[i] = p; S.qH[i] = h; }
  function pop(S) { const n = --S.qn; if (n <= 0) return; const t = S.qT[n], k = S.qK[n], a = S.qA[n], p = S.qP[n], h = S.qH[n]; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && S.qT[c + 1] < S.qT[c]) c++; if (S.qT[c] >= t) break; S.qT[i] = S.qT[c]; S.qK[i] = S.qK[c]; S.qA[i] = S.qA[c]; S.qP[i] = S.qP[c]; S.qH[i] = S.qH[c]; i = c; } S.qT[i] = t; S.qK[i] = k; S.qA[i] = a; S.qP[i] = p; S.qH[i] = h; }
  function hush(S) { S.qn = 0; S.cr.fill(0); S.ca.fill(0); S.ck.fill(0); S.vOn.fill(0); S.fOn.fill(0); S.flowL = 0; S.flowR = 0; S.sheets = 0; } // a new run: nothing of the last crash rings on

  // ---- small parts
  function wood(S, at, amp, pan, low) { // a small crack in the frame, at the sample `at` of this block: it hits one of the wood's banks, and now and then gives that bank another length of stick, so no note stands out. low: 1 for a long, slow splinter
    const r = rnd(S), b = Math.min(NW - 1, Math.floor((low ? r * r : r) * NW)), s = rnd(S) < 0.5 ? -amp : amp; S.xW[b * 2 * B + at] += s * (0.5 - 0.5 * pan); S.xW[(b * 2 + 1) * B + at] += s * (0.5 + 0.5 * pan); S.eW[b * 2] = 1; S.eW[b * 2 + 1] = 1; S.ticks++; if (r * 977 % 1 < 0.22) S.wf[b] = 0.74 + 0.6 * rnd(S);
  }
  function fold(S, at, amp, pan, tilt) { // one click of paper. tilt: 0 dull to 1 bright
    const b = Math.min(NP - 1, Math.floor(Math.pow(rnd(S), 1.7 - 1.1 * tilt) * NP)), s = rnd(S) < 0.5 ? -amp : amp, q = at + 1 < B ? at + 1 : at; const l = s * (0.5 - 0.5 * pan), r = s * (0.5 + 0.5 * pan); S.xP[b * 2 * B + at] += l; S.xP[b * 2 * B + q] -= 0.6 * l; S.xP[(b * 2 + 1) * B + at] += r; S.xP[(b * 2 + 1) * B + q] -= 0.6 * r; S.eP[b * 2] = 1; S.eP[b * 2 + 1] = 1; S.ticks++; if (rnd(S) < 0.15) S.pf5[b] = 0.7 + 0.7 * rnd(S);
  }
  const heavy = (S, top) => Math.min(top, 1 / Math.sqrt(1e-6 + rnd(S))) * 0.6; // a click's loudness on the power law: most faint, a few loud
  function voice(S, at, amp, pan, f0, ratio, q, hard, dull) { // a ring with its own modes: a clean snap, a tap, a thump. ratio: the modes over the first, hard: the crack's noise, dull: 1 for the ground's thud
    let v = 0, w = Infinity; for (let i = 0; i < NV; i++) { if (!S.vOn[i]) { v = i; w = -1; break; } if (S.vE[i] < w) { w = S.vE[i]; v = i; } } if (w > amp) return;
    S.vOn[v] = 1; S.vAt[v] = at; S.vE[v] = amp; S.vG[v * 2] = 0.5 - 0.5 * pan; S.vG[v * 2 + 1] = 0.5 + 0.5 * pan;
    for (let m = 0; m < NM; m++) { const f = Math.min(0.45 * S.sr, f0 * ratio[m] * S.pf * (1 + 0.03 * gauss(S))), wn = TAU * f / S.sr, r = Math.exp(-Math.PI * f / (q * (1 + 0.25 * m)) / S.sr), o = (v * NM + m) * 3, g = amp * (dull ? 1 / (1 + 1.1 * m) : [1, 0.8, 0.55, 0.35][m]); S.vA[o] = 2 * r * Math.cos(wn); S.vA[o + 1] = -r * r; S.vA[o + 2] = 0; const y = (v * NM + m) * 2; S.vY[y] = g * Math.sin(wn) * (rnd(S) < 0.5 ? -1 : 1); S.vY[y + 1] = 0; }
    S.vN[v * 2] = amp * hard; S.vN[v * 2 + 1] = Math.exp(-S.pf / ((dull ? 0.006 : 0.0011) * S.sr));
  }
  function sheet(S, amp, pan) { // a loose sheet turns over: a short breath of air
    let v = -1; for (let i = 0; i < NF; i++) if (!S.fOn[i]) { v = i; break; } if (v < 0) return; const o = v * 8, A = S.fA;
    S.fOn[v] = 1; A[o] = 0; A[o + 1] = 0.045 + 0.05 * rnd(S); A[o + 2] = amp; A[o + 3] = pan; A[o + 4] = 420 + 380 * rnd(S); A[o + 5] = 0; A[o + 6] = 0; A[o + 7] = 0; // its age and its length (game s), loudness, place, its pitch, its filter
  }
  const RS = [1, 2.27, 4.02, 6.1], RT = [1, 1.9, 3.4, 5.2], RG = [1, 2.3, 4.6, 7.9];

  function begin(S, at) { // one break of the queue's top starts in this block at the sample `at`
    const k = S.qK[0], a = S.qA[0], p = clamp(S.qP[0], -1, 1), h = S.qH[0], P = S.P, G = S.G; if (!S.on.crash && S.gate.crash <= 0) return;
    if (k === EV.snap) { if (h < P.cCrunch) { const i = p < 0 ? 2 : 3, m = 18 + 26 * h / Math.max(P.cCrunch, 0.01); S.ca[i] = (S.ca[i] * S.cr[i] + a * m) / (S.cr[i] + m); S.cr[i] += m; voice(S, at, a * 0.5 * G.cBreak, p, 620, RT, 9, 0.4, 0); } // a slow crunch: a stick splinters into some dozens of small cracks
      else { voice(S, at, a * 1.3 * G.cBreak, p, 1900 * (h > 0.8 ? 1.6 : h > 0.6 ? 0.55 : 1), RS, 20, 1.6, 0); S.ck[p < 0 ? 0 : 1] += a * 1.6 * G.cBreak; S.ck[p < 0 ? 2 : 3] += a * 0.8 * G.cBreak; } }
    else if (k === EV.glue) { if (h < P.cCrunch) { const i = p < 0 ? 0 : 1, m = 5; S.ca[i] = (S.ca[i] * S.cr[i] + a * m) / (S.cr[i] + m); S.cr[i] += m; } else { wood(S, at, a * 2.8 * G.cBreak, p, 0); S.ck[p < 0 ? 0 : 1] += a * 0.5 * G.cBreak; S.ck[p < 0 ? 2 : 3] += a * 0.16 * G.cBreak; } }
    else if (k === EV.peel) { if (h < P.cRip) { const i = p < 0 ? 4 : 5, m = 60; S.ca[i] = (S.ca[i] * S.cr[i] + a * m) / (S.cr[i] + m); S.cr[i] += m; } else { S.ck[p < 0 ? 0 : 1] += a * 0.4 * G.cPaper; S.ck[p < 0 ? 2 : 3] += a * 0.12 * G.cPaper; for (let j = 0; j < 4; j++) fold(S, Math.min(B - 1, at + j * 3), a * 2.2 * G.cPaper, p, 0.9); } } // a clean snap of the paper, or a slow rip
    else if (k === EV.tap) voice(S, at, a * 0.8 * G.cBreak, p, 700 + 900 * h, RT, 12, 0.9, 0);
    else if (k === EV.turn) sheet(S, a * G.cFlut, p);
    else if (k === EV.land) { for (let j = 0; j < 5; j++) fold(S, Math.min(B - 1, at + 5 * j), a * 1.1 * G.cFlut, p, 0.35); S.ck[p < 0 ? 2 : 3] += 0.10 * a * G.cFlut; }
    else if (k === EV.flap) { for (let j = 0; j < 3; j++) fold(S, Math.min(B - 1, at + 7 * j), a * 1.0 * G.cFlut, p, 0.55); }
    else if (k === EV.thump) { voice(S, at, a * 2.6 * G.cThump, p, Math.sqrt(33075 / S.mass) / TAU, RG, 12, 0.8, 1); voice(S, at, a * 1.7 * G.cThump, p, 330 * Math.pow(0.0482 / S.mass, 0.2), RT, 12, 0.5, 1); S.ck[2] += 0.9 * a * G.cThump; S.ck[3] += 0.9 * a * G.cThump; } // the ground takes the plane's speed: its own low ring, the hull's box over it, and the dust
  }

  function control(S) { // once a block: the clock, the pitch, the sliders, the breaks that are due, and every filter's numbers
    const P = S.P, G = S.G, dt = B / S.sr, k = S.first ? 1 : 1 - Math.exp(-dt / 0.03); S.s += (S.sT - S.s) * (S.first ? 1 : 1 - Math.exp(-dt / 0.012)); const fix = S.off * 0.06; S.off -= fix; const dg = Math.max(0, S.s * dt + fix), g0 = S.gt; S.gt += dg; S.dg = dg;
    const lo = Math.log(Math.min(P.tLo, P.tHi)), hi = Math.log(P.tHi), u = hi - lo > 1e-6 ? clamp((Math.log(Math.max(S.s, 1e-4)) - lo) / (hi - lo), 0, 1) : 1; S.pf0 = Math.exp(Math.log(P.pLo) + u * (Math.log(P.pHi) - Math.log(P.pLo))); // the pitch between its two pips, by the clock's place between the time's two pips
    for (const g in S.on) S.on[g] += (S.gate[g] - S.on[g]) * (S.first ? 1 : 1 - Math.exp(-dt / 0.09)); for (const g in S.on) if (S.on[g] < 1e-4 && S.gate[g] === 0) S.on[g] = 0;
    for (const n of VOL) { const v = db(P[n]); G[n] += (v - G[n]) * k; } for (const n of FEEL) G[n] += (P[n] - G[n]) * k; S.first = false;
    S.pf = S.pf0 * semi(P.cTone); const at = (t) => clamp(Math.floor(B * (t - g0) / Math.max(dg, 1e-12)), 0, B - 1);
    while (S.qn > 0 && S.qT[0] <= S.gt) { begin(S, at(S.qT[0])); pop(S); }
    if (S.on.crash > 0) { // the crunches under way: their small cracks come in game time, so slow motion pulls them apart. av: they come in bursts, as wood fibers let go
      for (let i = 0; i < 6; i++) if (S.cr[i] > 0.02) { const tau = i < 2 ? 0.022 : i < 4 ? 0.075 : 0.13, av = S.av[i] = rnd(S) < 0.055 ? Math.min(9, 0.9 / Math.sqrt(1e-3 + rnd(S))) : 0.12 + 0.86 * (S.av[i] - 0.12), m = Math.min(S.cr[i], S.cr[i] * (1 - Math.exp(-dg / tau)) * av), c = Math.min(90, poisson(S, m)), pan = i & 1 ? 0.45 : -0.45, a = S.ca[i]; S.cr[i] -= m; for (let j = 0; j < c; j++) { const q = Math.floor(rnd(S) * B), w = a * heavy(S, 9); if (i < 4) wood(S, q, w * (i < 2 ? 0.55 : 0.6) * G.cBreak, pan + 0.4 * (rnd(S) - 0.5), i > 1); else fold(S, q, w * 1.5 * G.cPaper, pan + 0.4 * (rnd(S) - 0.5), 0.55); if (i < 4) S.ck[2 + (i & 1)] += w * 0.05 * G.cBreak; } }
      else S.cr[i] = 0;
      const fl = Math.min(400, S.flowL + S.flowR); if (fl > 0.01) { const r = 24 * Math.pow(fl, 0.45) * dg, c = Math.min(40, poisson(S, r)), pr = S.flowR / (S.flowL + S.flowR); for (let j = 0; j < c; j++) fold(S, Math.floor(rnd(S) * B), 0.3 * heavy(S, 7) * G.cFlut, rnd(S) < pr ? 0.5 : -0.5, 0.45); } }
    lfos(S, dg); if (S.on.flight > 0) ripple(S, dg);
    if (S.on.props > 0) knots(S, dg); if (S.on.river > 0) brook(S, dg);
    // the banks' numbers follow the pitch
    const pw = S.pf0 * semi(S.on.crash > 0 ? P.cTone : S.on.flight > 0 ? P.fTone : P.pTone);
    for (let b = 0; b < NW; b++) for (let m = 0; m < 2; m++) { const f = Math.min(0.45 * S.sr, WOOD[b] * S.wf[b] * (m ? 2.27 : 1) * pw), r = Math.exp(-Math.PI * f / (m ? 9 : 11) / S.sr), w = TAU * f / S.sr, o = (b * 2 + m) * 3; S.aW[o] = 2 * r * Math.cos(w); S.aW[o + 1] = -r * r; S.aW[o + 2] = Math.sin(w) * (m ? 0.6 : 1); }
    for (let b = 0; b < NP; b++) { const f = Math.min(0.42 * S.sr, PAPER[b] * S.pf5[b] * pw), r = Math.exp(-Math.PI * f / 3.2 / S.sr), w = TAU * f / S.sr, o = b * 3; S.aP[o] = 2 * r * Math.cos(w); S.aP[o + 1] = -r * r; S.aP[o + 2] = Math.sin(w); }
  }
  const VOL = ['vol', 'cVol', 'cBreak', 'cPaper', 'cThump', 'cFlut', 'fVol', 'fWind', 'fPaper', 'fCreak', 'pVol', 'rVol'], FEEL = ['cCrunch', 'cRip', 'fGust', 'fCrisp', 'pChop', 'pDrift', 'pRattle', 'rSize', 'rBab'];
  const LT = [2.6, 0.9, 5.2, 0.35, 1.7, 0.22, 3.4, 0.6]; // s of game time: how slowly each of the wind's and the paper's breaths moves
  function lfos(S, dg) { for (let i = 0; i < LT.length; i++) { const T = LT[i], a = 1 - Math.exp(-dg / T); S.lfoT[i] += (0 - S.lfoT[i]) * a + Math.sqrt(2 * dg / T) * gauss(S); S.lfo[i] += (S.lfoT[i] - S.lfo[i]) * (1 - Math.exp(-dg / (0.35 * T))); } }
  function ripple(S, dg) { // the flight's paper and frame: the paper ripples in slow breaths, and a creak slips each time that the strain has moved far enough
    const G = S.G, V = S.V, on = S.on.flight * G.fVol, gust = G.fGust, slow = clamp(0.55 + 0.75 * gust * S.lfo[2] + 0.35 * S.lfo[1], 0, 2.4), air = Math.pow(V / 4, 2), mov = Math.min(2.5, Math.sqrt(S.ripple / 1.5e-5)); S.flap = air * mov * slow; // the paper's strain that moves, over a calm glide's
    const crisp = G.fCrisp, rate = (900 - 640 * crisp) * air * (0.25 + 0.5 * mov) * slow * slow, c = Math.min(60, poisson(S, rate * dg)); for (let j = 0; j < c; j++) fold(S, Math.floor(rnd(S) * B), 0.21 * (0.45 + 1.1 * crisp) * heavy(S, 2.5 + 9 * crisp) * G.fPaper * on, 1.3 * (rnd(S) - 0.5), 0.12 + 0.75 * crisp);
    const w = Math.min(1.2, Math.sqrt(S.creak / 1.6e-3)); S.cPh += dg * (3 + 46 * w) * (0.7 + 0.6 * rnd(S)); if (S.cPh > 1) { S.cPh -= Math.floor(S.cPh); if (w > 0.12) { const p = 0.7 * (rnd(S) - 0.5), a = 0.24 * w * G.fCreak * on; wood(S, Math.floor(rnd(S) * B), a * heavy(S, 3.2), p, 1); if (rnd(S) < 0.35) S.hull[4] += 0.5 * a; } }
  }
  function knots(S, dg) { // the rubber's knots roll as the band unwinds, and the frame rattles with the blades
    const G = S.G; let w = 0; for (let i = 0; i < S.np; i++) w += S.pw[i]; const c = Math.min(30, poisson(S, w * 9 * dg)); for (let j = 0; j < c; j++) { const i = Math.floor(rnd(S) * S.np); wood(S, Math.floor(rnd(S) * B), 0.10 * G.pRattle * heavy(S, 5) * S.on.props * G.pVol, 0.8 * S.pp[i], 1); }
    for (let i = 0; i < NPR; i++) { S.drT[i] += -S.drT[i] * (1 - Math.exp(-dg / 1.3)) + Math.sqrt(2 * dg / 1.3) * gauss(S); S.dr[i] += (S.drT[i] - S.dr[i]) * (1 - Math.exp(-dg / 0.5)); }
  }
  function brook(S, dg) { // the bubbles: five places in the stream, each with its own size, place and temper
    const G = S.G, z = G.rSize, pf = S.pf0 * semi(S.P.rTone), rate = (80 + 200 * z) * (0.25 + 1.5 * G.rBab), nyq = 0.42 * S.sr;
    for (let i = 0; i < 5; i++) { S.bRate[i] += -S.bRate[i] * (1 - Math.exp(-dg / 0.45)) + Math.sqrt(2 * dg / 0.45) * gauss(S); const lively = Math.exp(0.85 * S.bRate[i] * (1 - 0.6 * z)), c = Math.min(8, poisson(S, rate * lively * dg / 5));
      for (let j = 0; j < c; j++) { let v = -1; for (let q = 0; q < NBUB; q++) if (!S.bOn[q]) { v = q; break; } if (v < 0) break; const rm = 0.00155 * S.bBand[i] * (1 + 2.4 * z), r = clamp(rm * Math.exp(0.5 * gauss(S)), 0.0005, 0.012), f = 3.26 / r * pf, d = (0.13 / r + 0.0072 * Math.pow(r, -1.5)) * pf, x = rnd(S), depth = x * x * x, o = v * 8, A = S.bA; if (f > nyq) continue; // depth: a few loud ones near the surface, and those rise
        S.bOn[v] = 1; A[o] = TAU * f / S.sr; A[o + 1] = depth > 0.25 ? 0.16 * d : 0; A[o + 2] = Math.exp(-d / S.sr); A[o + 3] = 0; A[o + 4] = 0; A[o + 5] = 0.24 * (0.12 + depth) * Math.pow(r / 0.003, 0.9 - 0.4 * z) * (1 - 0.35 * z); A[o + 6] = clamp([-0.75, -0.2, 0.3, 0.8, 0.05][i] + 0.25 * gauss(S), -1, 1); A[o + 7] = 0; } }
  }

  function svf(S, i, f, q) { const g = Math.tan(Math.PI * Math.min(f, 0.45 * S.sr) / S.sr), k = 1 / q, o = i * 3; S.co[o] = 1 / (1 + g * (g + k)); S.co[o + 1] = g * S.co[o]; S.co[o + 2] = k; } // a filter's numbers: its place i, the pitch f, its sharpness q
  function band(S, i, x, xo, y, yo, n, g0, g1, z) { // the noise x through the band filter i, added to y, its loudness from g0 to g1 over the block. z: the filter's memory
    const o = i * 3, a1 = S.co[o], a2 = S.co[o + 1], k = S.co[o + 2], F = S.flt; let s1 = F[z], s2 = F[z + 1], g = g0; const dg = (g1 - g0) / n, gg = a2 / a1; for (let j = 0; j < n; j++) { const v3 = x[xo + j] - s2, v1 = a1 * s1 + a2 * v3, v2 = s2 + gg * v1; s1 = 2 * v1 - s1; s2 = 2 * v2 - s2; y[yo + j] += g * k * v1; g += dg; } F[z] = s1; F[z + 1] = s2;
  }

  function block(S, L, R) { // B samples: every part that plays now, added up
    control(S); const P = S.P, G = S.G, sr = S.sr, nz = S.nz, on = S.on; L.fill(0); R.fill(0);
    let sd = S.seed; for (let i = 0; i < 2 * B; i++) { sd = (Math.imul(sd, 1664525) + 1013904223) | 0; nz[i] = sd * 4.656612873077393e-10; } S.seed = sd; // the noise of this block, left and right
    // the wood and the paper: the banks ring with what hit them
    for (let c = 0; c < 2; c++) { const y = c ? R : L;
      for (let b = 0; b < NW; b++) { const e = b * 2 + c; if (S.eW[e] < 1e-7) continue; const xo = e * B; let pk = 0; for (let m = 0; m < 2; m++) { const o = (b * 2 + m) * 3, a1 = S.aW[o], a2 = S.aW[o + 1], g = S.aW[o + 2], z = (e * 2 + m) * 2; let y1 = S.yW[z], y2 = S.yW[z + 1]; for (let j = 0; j < B; j++) { const v = g * S.xW[xo + j] + a1 * y1 + a2 * y2; y2 = y1; y1 = v; y[j] += v; } S.yW[z] = y1; S.yW[z + 1] = y2; pk = Math.max(pk, Math.abs(y1) + Math.abs(y2)); } S.eW[e] = pk; if (pk < 1e-7) { for (let q = 0; q < 4; q++) S.yW[e * 4 + q] = 0; } }
      for (let b = 0; b < NP; b++) { const e = b * 2 + c; if (S.eP[e] < 1e-7) continue; const xo = e * B, o = b * 3, a1 = S.aP[o], a2 = S.aP[o + 1], g = S.aP[o + 2], z = e * 2; let y1 = S.yP[z], y2 = S.yP[z + 1]; for (let j = 0; j < B; j++) { const v = g * S.xP[xo + j] + a1 * y1 + a2 * y2; y2 = y1; y1 = v; y[j] += v; } S.yP[z] = y1; S.yP[z + 1] = y2; S.eP[e] = Math.abs(y1) + Math.abs(y2); } }
    S.xW.fill(0); S.xP.fill(0);
    // the voices: the clean snaps, the taps and the thumps
    let nv = 0; for (let v = 0; v < NV; v++) if (S.vOn[v]) { nv++; const at = S.vAt[v], gl = S.vG[v * 2], gr = S.vG[v * 2 + 1]; let e = S.vN[v * 2]; const ed = S.vN[v * 2 + 1]; let pk = 0;
      if (e > 1e-6) { let q = 0; for (let j = at; j < B; j++) { q += 0.6 * (nz[j] * e - q); L[j] += gl * q; R[j] += gr * q; e *= ed; } S.vN[v * 2] = e; pk = e; }
      for (let m = 0; m < NM; m++) { const o = (v * NM + m) * 3, a1 = S.vA[o], a2 = S.vA[o + 1], z = (v * NM + m) * 2; let y1 = S.vY[z], y2 = S.vY[z + 1]; for (let j = at; j < B; j++) { const q = a1 * y1 + a2 * y2; y2 = y1; y1 = q; L[j] += gl * q; R[j] += gr * q; } S.vY[z] = y1; S.vY[z + 1] = y2; pk = Math.max(pk, Math.abs(y1) + Math.abs(y2)); }
      S.vAt[v] = 0; S.vE[v] = pk; if (pk < 2e-6) S.vOn[v] = 0; }
    S.voices = nv;
    // a crack's noise, bright and dull, and the paper that flutters
    if (on.crash > 0) { const pf = S.pf, db1 = Math.exp(-pf / (0.0016 * sr)), db2 = Math.exp(-pf / (0.011 * sr)); svf(S, 0, 4300 * pf, 0.8); svf(S, 1, 620 * pf, 0.7);
      for (let c = 0; c < 2; c++) { const y = c ? R : L; for (let q = 0; q < 2; q++) { const i = q * 2 + c, e0 = S.ck[i]; if (e0 < 1e-6) { S.ck[i] = 0; continue; } const e1 = e0 * Math.pow(q ? db2 : db1, B); band(S, q, nz, c * B, y, 0, B, 1.6 * e0 / (1 + 0.4 * e0), 1.6 * e1 / (1 + 0.4 * e1), 2 * i); S.ck[i] = e1; } }
      svf(S, 2, 1150 * pf, 0.9); for (let c = 0; c < 2; c++) { const f = c ? S.flowR : S.flowL, g1 = 0.095 * Math.pow(Math.min(f, 300), 0.4) * G.cFlut * clamp(0.75 + 0.5 * S.lfo[3 + 2 * c], 0.1, 2), g0 = S.gs[c]; if (g0 + g1 > 1e-6) band(S, 2, nz, c * B, c ? R : L, 0, B, g0, g1, 8 + 2 * c); S.gs[c] = g1; }
      for (let v = 0; v < NF; v++) if (S.fOn[v]) { const o = v * 8, A = S.fA, x0 = A[o] / A[o + 1]; A[o] += S.dg; const x1 = Math.min(1, A[o] / A[o + 1]), w = (x) => Math.sin(Math.PI * Math.sqrt(x)) ** 2, f = Math.min(9000, A[o + 4] * (1 + 1.6 * Math.sin(Math.PI * x1)) * pf), g = 2 * Math.sin(Math.PI * f / sr), gl = 0.5 - 0.5 * A[o + 3], gr = 0.5 + 0.5 * A[o + 3]; let b1 = A[o + 5], l1 = A[o + 6], e = 0.95 * A[o + 2] * w(x0); const de = (0.95 * A[o + 2] * w(x1) - e) / B; for (let j = 0; j < B; j++) { l1 += g * b1; b1 += g * (nz[j] - l1 - 0.9 * b1); const q = e * b1; e += de; L[j] += gl * q; R[j] += gr * q; } A[o + 5] = b1; A[o + 6] = l1; if (x1 >= 1) S.fOn[v] = 0; }
      const cv = 0.5 * on.crash * G.cVol; for (let j = 0; j < B; j++) { L[j] *= cv; R[j] *= cv; } }
    // the wind: the air over the plane, the eddies of the sticks, and its breath
    if (on.flight > 0) { const V = Math.max(0.05, S.V), pf = S.pf0 * semi(P.fTone), gu = G.fGust, br = Math.exp(gu * (0.46 * S.lfo[0] + 0.24 * S.lfo[1])), sw = Math.exp(gu * (0.34 * S.lfo[0] + 0.18 * S.lfo[6])), lv = 0.36 * Math.pow(V / 4, 2.4) * G.fWind * on.flight * G.fVol * br, fv = 0.2 * V / 0.0021;
      svf(S, 3, 0.42 * fv * sw * pf, 0.6); svf(S, 4, 1.25 * fv * sw * pf, 0.9); svf(S, 5, 5.6 * fv * Math.sqrt(sw) * pf, 0.55);
      for (let c = 0; c < 2; c++) { const y = c ? R : L, w = 1 + 0.35 * gu * (c ? 1 : -1) * S.lfo[4], g = [1.0 * lv * w, 0.55 * lv * w * (1 + 0.4 * gu * S.lfo[6]), 0.16 * lv * w * br]; for (let q = 0; q < 3; q++) { const i = 2 + q + 3 * c; band(S, 3 + q, nz, c * B, y, 0, B, S.gs[i], Math.max(0, g[q]), 12 + 2 * (q + 3 * c)); S.gs[i] = Math.max(0, g[q]); } }
      const cr = G.fCrisp, ff = 0.2 * V / 0.048; svf(S, 11, (1000 + 1900 * cr) * pf, 0.65); for (let c = 0; c < 2; c++) { S.fph[c] += S.dg * ff * (1 + 0.5 * S.lfo[3 + 4 * c]); const e = Math.pow(0.5 + 0.5 * Math.sin(TAU * S.fph[c]), 1 + 3 * cr), g = 0.085 * (1.15 - 0.6 * cr) * S.flap * e * G.fPaper * on.flight * G.fVol; band(S, 11, nz, c * B, c ? R : L, 0, B, S.gs[14 + c], g, 44 + 2 * c); S.gs[14 + c] = g; } } // a paper square between its sticks beats in the wind at 0.2 V / 48 mm, 16 times a second at 4 m/s
    else { for (let i = 2; i < 8; i++) S.gs[i] = 0; S.gs[14] = 0; S.gs[15] = 0; }
    if (on.props > 0) props(S, L, R, nz); if (on.river > 0) water(S, L, R, nz);
  }

  function props(S, L, R, nz) { // each engine: two rotors that turn against each other. A blade's pass pushes the air, two blades that meet push it twice, and the blades' edges rush
    const P = S.P, G = S.G, sr = S.sr, T = TABLE, on = S.on.props * G.pVol, tone = semi(P.pTone), pf = S.pf0 * tone, h = clamp(G.pChop, 0, 1) * (TS - 1.001), k = Math.floor(h), hf = h - k, W = S.bW, E = S.bE, dL = S.dL, dR = S.dR, tw = S.tw || (S.tw = new Float32Array(B)); dL.fill(0); dR.fill(0); tw.fill(0); const hum = on * (0.85 - 0.5 * G.pChop), rush = on * (0.45 + 1.0 * G.pChop);
    if (Math.abs(h - S.bH) > 0.004) { S.bH = h; const o0 = k * (TN + 1), o1 = (k + 1) * (TN + 1); for (let i = 0; i <= TN; i++) { W[i] = T.W[o0 + i] * (1 - hf) + T.W[o1 + i] * hf; E[i] = T.E[o0 + i] * (1 - hf) + T.E[o1 + i] * hf; } } // the blade's push for this chop, mixed once when the slider moves
    let tip = 0, tn = 0; const D = 0.36;
    for (let i = 0; i < NPR; i++) { const a = 1 - Math.exp(-S.dg / 0.45), sp = 1 + 0.10 * G.pDrift * (S.dr[i] * 0.45 + [0, 0.35, -0.4, 0.75, -0.8][i]); S.pnE[i] += (S.pn[i] - S.pnE[i]) * a; S.pTE[i] += (S.pT[i] - S.pTE[i]) * a; const n = S.pnE[i] * sp; if (S.pnE[i] < 0.2 && S.pn[i] === 0) { S.pnE[i] = 0; continue; } // the blades have weight: a new speed takes about half a second
      const bl = S.pb[i] / 2, dA = n * bl * S.s * tone / sr, dBb = dA * 1.0009, dC = 2 * dA, amp = 0.065 * Math.pow(Math.max(S.pTE[i], 0.002) / 0.12, 0.55) * Math.pow(n / 13, 0.6), pan = 0.75 * S.pp[i], gl = amp * (0.5 - 0.5 * pan), gr = amp * (0.5 + 0.5 * pan); let a0 = S.ph[i * 3], b0 = S.ph[i * 3 + 1], c0 = S.ph[i * 3 + 2]; tip += Math.PI * n * D * amp; tn += amp;
      for (let j = 0; j < B; j++) { a0 += dA; if (a0 >= 1) a0 -= 1; b0 += dBb; if (b0 >= 1) b0 -= 1; c0 += dC; if (c0 >= 1) c0 -= 1; const x = a0 * TN, u = x | 0, f = x - u, y = b0 * TN, v = y | 0, g = y - v, z = c0 * TN, w = z | 0, q = z - w;
        const s = W[u] + f * (W[u + 1] - W[u]) + 0.7 * (W[v] + g * (W[v + 1] - W[v])) + 0.45 * (W[w] + q * (W[w + 1] - W[w])), e = E[u] + 0.6 * E[v] + 0.35 * E[w]; tw[j] += amp * s; L[j] += hum * gl * s; R[j] += hum * gr * s; dL[j] += gl * e; dR[j] += gr * e; }
      S.ph[i * 3] = a0; S.ph[i * 3 + 1] = b0; S.ph[i * 3 + 2] = c0; }
    const vt = tn > 0 ? tip / tn : 0; for (let j = 0; j < B; j++) { dL[j] *= nz[j]; dR[j] *= nz[B + j]; } const fe = Math.max(60, 0.2 * vt / 0.0075) * pf, fh = Math.max(100, 0.2 * vt / 0.0021) * pf; svf(S, 6, fe, 0.7); svf(S, 7, fh, 0.75); // the rush: the eddies of a blade 7.5 mm thick through, and of its 2 mm edge
    band(S, 6, dL, 0, L, 0, B, 3.4 * rush, 3.4 * rush, 24); band(S, 6, dR, 0, R, 0, B, 3.4 * rush, 3.4 * rush, 26); band(S, 7, dL, 0, L, 0, B, 2.6 * rush, 2.6 * rush, 28); band(S, 7, dR, 0, R, 0, B, 2.6 * rush, 2.6 * rush, 30);
    for (let m = 0; m < 2; m++) { const f = (m ? 455 : 205) * pf, w = TAU * f / sr, r = Math.exp(-Math.PI * f / 7 / sr), a1 = 2 * r * Math.cos(w), a2 = -r * r, g = on * (m ? 0.75 : 0.6) * (0.5 + G.pRattle) * 2 * (1 - r) * Math.sin(w); let y1 = S.hull[m * 2], y2 = S.hull[m * 2 + 1]; for (let j = 0; j < B; j++) { const v = g * tw[j] + a1 * y1 + a2 * y2; y2 = y1; y1 = v; L[j] += v; R[j] += v; } S.hull[m * 2] = y1; S.hull[m * 2 + 1] = y2; } // the hull's paper box hums with the blades
  }

  function water(S, L, R, nz) { // the brook: its bubbles, and the rush of the water between the stones
    const G = S.G, sr = S.sr, on = S.on.river * G.rVol, z = G.rSize, bab = G.rBab, pf = S.pf0 * semi(S.P.rTone), A = S.bA; let c = 0;
    for (let v = 0; v < NBUB; v++) if (S.bOn[v]) { c++; const o = v * 8, w = A[o] * (1 + Math.min(1.2, A[o + 1] * A[o + 7])), d = A[o + 2], gl = on * A[o + 5] * (0.5 - 0.5 * A[o + 6]) * (0.4 + 1.2 * bab), gr = on * A[o + 5] * (0.5 + 0.5 * A[o + 6]) * (0.4 + 1.2 * bab), cw = Math.cos(w), sw = Math.sin(w); let x = A[o + 3], y = A[o + 4]; if (A[o + 7] === 0) { x = 1; y = 0; } for (let j = 0; j < B; j++) { const q = (x * cw - y * sw) * d; y = (x * sw + y * cw) * d; x = q; L[j] += gl * y; R[j] += gr * y; } A[o + 3] = x; A[o + 4] = y; A[o + 7] += B / sr; if (x * x + y * y < 1e-7) S.bOn[v] = 0; }
    S.bubbles = c; const lv = on * (1.25 - 0.8 * bab), br = 1 + 0.16 * S.lfo[4], f1 = (820 - 430 * z) * pf, f2 = (3300 - 900 * z) * pf, f3 = (230 - 120 * z) * pf; svf(S, 8, f1, 0.6); svf(S, 9, f2, 0.5); svf(S, 10, f3, 0.6);
    for (let q = 0; q < 2; q++) { const y = q ? R : L, w = 1 + (q ? 0.18 : -0.18) * S.lfo[6], g = [lv * (0.045 + 0.15 * z) * br * w, lv * (0.045 + 0.13 * z) * w * (1 + 0.15 * S.lfo[1]), lv * 0.3 * z * z * br]; for (let m = 0; m < 3; m++) { const i = 8 + m + 3 * q; band(S, 8 + m, nz, q * B, y, 0, B, S.gs[i], g[m], 32 + 2 * (m + 3 * q)); S.gs[i] = g[m]; } }
  }

  const TOP = 0.89; // the loudest sample that leaves (-1 dB)
  function render(S, outL, outR, n) { // n samples, a multiple of B. A soft limiter with 1.3 ms of foresight keeps the loudest crash under TOP
    const L = S.bl || (S.bl = new Float32Array(B)), R = S.br || (S.br = new Float32Array(B)), D = S.look, rel = Math.exp(-1 / (0.12 * S.sr)), att = 1 - Math.exp(-1 / (0.0004 * S.sr)), Z = S.dc;
    for (let o = 0; o < n; o += B) { block(S, L, R); const v0 = S.G.vol; let g = S.lg, li = S.li, pk = 0;
      for (let j = 0; j < B; j++) { let l = v0 * L[j], r = v0 * R[j]; Z[0] = l - Z[1] + 0.9985 * Z[0]; Z[1] = l; l = Z[0]; Z[2] = r - Z[3] + 0.9985 * Z[2]; Z[3] = r; r = Z[2]; const a = Math.max(Math.abs(l), Math.abs(r)), want = a > TOP ? TOP / a : 1; S.hold = want < S.hold ? want : 1 - (1 - S.hold) * rel; g += (S.hold - g) * att; const q = li * 2; let x = D[q] * g, y = D[q + 1] * g; D[q] = l; D[q + 1] = r; li = (li + 1) & 63; if (x > TOP) x = TOP; else if (x < -TOP) x = -TOP; if (y > TOP) y = TOP; else if (y < -TOP) y = -TOP; outL[o + j] = x; outR[o + j] = y; const w = Math.abs(x) > Math.abs(y) ? Math.abs(x) : Math.abs(y); if (w > pk) pk = w; }
      S.lg = g; S.li = li; if (g < S.cut) S.cut = g; S.peak = Math.max(pk, S.peak * 0.995); S.n += B; }
  }
  return { make: make, set: set, clock: clock, state: state, events: events, hush: hush, render: render, P0: P0, EV: EV, B: B };
})();
