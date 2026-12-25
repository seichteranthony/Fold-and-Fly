// The sound (build 226; spec 14): every sound of the crash, the flight, the props and the water, made in code, with no recordings. It came from the sound lab (soundlab/), where Tony tuned it.
// It runs from this one text in three places: on the page's sound thread (proc/speaker.js), in node (soundlab/check.js renders and measures it, test/unit.js checks it), and in the accept test.
// The host (proc/hear.js in the game) tells it what the sim does, and the sound follows: the clock and its scale (clock), the state (read: the airspeed, the strain that moves, the props' speeds and
// pulls, the paper's flow), and the breaks as they come (events). The sliders are the numbers P (set). Nothing is allocated while it plays.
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
  const NW = 6, NP = 5, NV = 20, NM = 4, NF = 14, NBUB = 56, QN = 4096, NPR = 5, TN = 1024, TS = 6, NZ = 65536; // NZ: the samples of noise made at the start, and each block reads its own part of them, from a place that the dice choose. the wood's and the paper's banks, the voices and their modes, the flutter's voices, the bubbles, the queue, the props, the blade table's length and its steps from soft to hard
  const WOOD = [950, 1240, 1560, 1900, 2650, 3700], PAPER = [900, 1700, 2900, 4600, 7000]; // Hz: the sticks' lengths in the plane, and the paper's folds
  const P0 = { // the sliders' starts: Tony's final numbers from the sound lab (2026-12-24, 17:45: "final numbers ship it with the builder and expose em in the ui"). dB for the volumes, 0 to 1 for the characters, semitones for the tones. tLo, tHi: the game time's two pips, which the options set
    tLo: 0.13, tHi: 1, pLo: 0.39, pHi: 1, vol: 0, mVol: 0,
    cVol: 0.5, cBreak: 0, cCrunch: 0.68, cPaper: 0, cRip: 0.36, cThump: 0, cFlut: 0, cTone: -4,
    fVol: -1, fWind: 0, fPaper: 0, fCreak: 0, fGust: 0.5, fCrisp: 0.45, fTone: 2,
    pVol: -15, pChop: 0.73, pDrift: 0.62, pRattle: 0.57, pTone: 5.5,
    rVol: -0.5, rSize: 0.25, rBab: 0.55, rTone: 0 };
  // the sliders as a page shows them (the game's options: proc/opts.js; the lab: soundlab/page.js), one for each feature that an ear can tell. db: a volume, semi: a tone, mix: from one character to the other, which moves several numbers of this file at once
  const VO = (k, n) => ({ k: k, n: n, t: 'db', min: -36, max: 12 }), TN_ = (k) => ({ k: k, n: 'Tone', t: 'semi', a: 'lower', b: 'higher', min: -24, max: 24 }), MIX = (k, n, a, b) => ({ k: k, n: n, t: 'mix', a: a, b: b, min: 0, max: 1 });
  const GROUPS = { // for each part of the sound: its volumes, then its characters. main (build 229; Tony, 2026-12-24, 22:20: "Volume and effects sliders"): the music against its own level (proc/music.js takes this one), and all the effects together
    main: [[Object.assign(VO('mVol', 'Music'), { max: 6 }), Object.assign(VO('vol', 'Effects'), { max: 6 })], []],
    crash: [[VO('cVol', 'The whole crash'), VO('cBreak', 'Sticks that break'), VO('cPaper', 'Paper that rips'), VO('cThump', 'The hit on the ground'), VO('cFlut', 'Paper that flutters after')], [MIX('cCrunch', 'Breaks', 'clean snap', 'slow crunch'), MIX('cRip', 'Paper', 'clean snap', 'slow rip'), TN_('cTone')]],
    flight: [[VO('fVol', 'The whole flight'), VO('fWind', 'Wind'), VO('fPaper', 'Paper rustle'), VO('fCreak', 'Frame creak')], [MIX('fGust', 'Air', 'calm', 'gusty'), MIX('fCrisp', 'Paper', 'soft', 'crisp'), TN_('fTone')]],
    props: [[VO('pVol', 'All props')], [MIX('pChop', 'Blades', 'soft hum', 'hard chop'), MIX('pDrift', 'Engines', 'in step', 'apart'), MIX('pRattle', 'Rubber and frame', 'quiet', 'rattle'), TN_('pTone')]],
    river: [[VO('rVol', 'The water')], [MIX('rSize', 'Size', 'brook', 'river'), MIX('rBab', 'Water', 'rush', 'babble'), TN_('rTone')]] };
  const PAIR = { lo: 'pLo', hi: 'pHi', min: 0.1, max: 2, a: 'Pitch at slowest', b: 'at normal', txt: (v) => v.toFixed(2) + 'x' }; // the pitch's two pips: at the slowest slow motion, and at normal play
  const say = (f, v) => (f.t === 'db' ? (v <= -47.9 ? 'off' : (v > 0 ? '+' : '') + v.toFixed(1) + ' dB') : f.t === 'semi' ? (v > 0 ? '+' : '') + v.toFixed(1) + ' semitones' : Math.round(100 * v) + '% ' + f.b); // a slider's number in words
  const db = (v) => (v <= -47.9 ? 0 : Math.pow(10, v / 20)), semi = (v) => Math.pow(2, v / 12), clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  let TABLE = null; // the blades' push on the air over one pass, TS steps from a soft hum to a hard chop, and the same as an envelope for the air's rush
  function table() {
    if (TABLE) return TABLE; const W = new Float32Array(TS * (TN + 1)), E = new Float32Array(TS * (TN + 1));
    for (let k = 0; k < TS; k++) { const c = 1.2 * Math.pow(2.6, k); let s = 0, mean = 0, eMax = 0; for (let i = 0; i < TN; i++) { const a = TAU * i / TN, v = Math.exp(c * (Math.cos(a) - 1)) * Math.sin(a); W[k * (TN + 1) + i] = v; s += v * v; const e = Math.exp(0.5 * c * (Math.cos(a) - 1)); E[k * (TN + 1) + i] = e; mean += e; eMax = Math.max(eMax, e); }
      const g = 1 / Math.sqrt(s / TN); let e2 = 0; for (let i = 0; i < TN; i++) { W[k * (TN + 1) + i] *= g; e2 += E[k * (TN + 1) + i] ** 2; } const h = 1 / Math.sqrt(e2 / TN); for (let i = 0; i < TN; i++) E[k * (TN + 1) + i] *= h; W[k * (TN + 1) + TN] = W[k * (TN + 1)]; E[k * (TN + 1) + TN] = E[k * (TN + 1)]; }
    TABLE = { W: W, E: E }; return TABLE;
  }

  const none = () => { const o = { ...P0 }; for (const k in o) o[k] = 0; return o; }; // build 233: a copy of a whole object keeps the browser's fast form. One that is filled name by name goes to the slow one, and every block reads these
  function make(sr, seed) {
    table();
    const S = { sr: sr, seed: (seed || 20261224) | 0, P: { ...P0 }, G: none(), Gt: none(), slide: true, dice: new Int32Array(1), prop: new Float64Array(5 * (B / 4 + 1)), near: 1, lg0: 0, lg1: 1, cT: 1, fT: 1, pT0: 1, rT: 1, bankAt: -1, every: 0, dgs: 0, // G: the sliders as they act, Gt: where they go (the volumes as shares). near: how loud the stream is where the player is (1 on its bank). u: a block's time over the 1.33 ms that the numbers of chance were made for
      gate: { crash: 0, flight: 0, props: 0, river: 0 }, on: { crash: 0, flight: 0, props: 0, river: 0 },
      s: 1, sT: 1, gt: 0, off: 0, pf: 1, n: 0, voices: 0, bubbles: 0, ticks: 0, peak: 0, // s: the clock's scale as the sound has it, sT: as the host has it; gt: game time (s)
      V: 0, creak: 0, ripple: 0, flowL: 0, flowR: 0, sheets: 0, mass: 0.0482, // the state: m/s, W, W, W/m^2 on each side, squares in the air, kg
      np: 0, pn: new Float64Array(NPR), pT: new Float64Array(NPR), pb: new Float64Array(NPR).fill(4), pp: new Float64Array(NPR), pw: new Float64Array(NPR), tip: 0, knots: 0, // the props: rev/s, pull (N), blades, place (-1 to 1), band turns a second
      qT: new Float64Array(QN), qK: new Uint8Array(QN), qA: new Float32Array(QN), qP: new Float32Array(QN), qH: new Float32Array(QN), qn: 0, // the breaks to come: a heap by game time
      xW: new Float64Array(2 * NW * B), yW: new Float64Array(NW * 8), eW: new Float64Array(NW), wf: new Float64Array(NW).fill(1), pf5: new Float64Array(NP).fill(1), av: new Float64Array(6).fill(0.4), aW: new Float64Array(NW * 2 * 3), // the wood's banks: what hits them, their state, how loud they still are, their numbers
      xP: new Float64Array(2 * NP * B), yP: new Float64Array(NP * 4), eP: new Float64Array(NP), aP: new Float64Array(NP * 3),
      cr: new Float64Array(6), ca: new Float64Array(6), // the crunches under way: the small cracks still to come and their loudness: glue left and right, sticks left and right, paper left and right
      vOn: new Uint8Array(NV), vAt: new Int32Array(NV), vY: new Float64Array(NV * NM * 2), vA: new Float64Array(NV * NM * 3), vG: new Float64Array(NV * 2), vN: new Float64Array(NV * 2), vE: new Float64Array(NV), // a clean snap, a tap, a thump
      fOn: new Uint8Array(NF), fA: new Float64Array(NF * 8), // a sheet that turns over
      bOn: new Uint8Array(NBUB), bA: new Float64Array(NBUB * 10), bRate: new Float64Array(5), bMod: new Float64Array(5).fill(0.6), bBand: new Float64Array(5),
      ck: new Float64Array(4), cN: new Float64Array(4), // the noise of a crack: how loud it still is, left and right, bright and dull
      flt: new Float64Array(64), co: new Float64Array(64), lfo: new Float64Array(12), lfoT: new Float64Array(12), ph: new Float64Array(NPR * 3), dr: new Float64Array(NPR), drT: new Float64Array(NPR), pnE: new Float64Array(NPR), pTE: new Float64Array(NPR), hull: new Float64Array(8), bW: new Float32Array(TN + 1), bE: new Float32Array(TN + 1), bH: -1, cPh: 0, flap: 0, fph: new Float64Array(2),
      dL: new Float32Array(B), dR: new Float32Array(B), nz: new Float32Array(NZ), no: 0, look: new Float64Array(2 * 128), li: 0, lg: 1, hold: 1, cut: 1, dc: new Float64Array(4), gs: new Float64Array(24), bl: new Float64Array(B), br: new Float64Array(B), rush: new Float32Array(2 * B), lastTop: 0, cv: 0, hit: 0 };
    S.dice[0] = S.seed; S.dt = B / sr; S.u = S.dt / (64 / 48000);  { const g = 4.656612873077393e-10 * Math.sqrt(sr / 48000); let sd = S.seed ^ 0x5bd1e995; for (let i = 0; i < NZ; i++) { sd = (Math.imul(sd, 1664525) + 1013904223) | 0; S.nz[i] = sd * g; } } S.lp = 1 - Math.pow(0.4, 48000 / sr); S.dcr = Math.pow(0.9985, 48000 / sr); S.kSlide = 1 - Math.exp(-S.dt / 0.03); S.kScale = 1 - Math.exp(-S.dt / 0.012); S.kGate = 1 - Math.exp(-S.dt / 0.09); S.kOff = 1 - Math.pow(0.94, S.u); S.kPeak = Math.pow(0.995, S.u); S.rel = Math.exp(-1 / (0.12 * sr)); S.att = 1 - Math.exp(-1 / (0.0004 * sr)); set(S, {}); for (let i = 0; i < 5; i++) S.bBand[i] = [0.35, 0.8, 1.2, 1.9, 0.55][i]; S.first = true; if (FBF.wild) { S.wild = FBF.wild.make(sr, seed); set(S, {}); } if (FBF.arms) S.arms = FBF.arms.make(sr, seed); return S; // (sound lab 5) the birds, the fire and the night: proc/wild.js, on a page that holds it. (sound lab 8) the weapons: proc/arms.js, the same way
  }
  const rnd = (S) => { const d = S.dice, v = (Math.imul(d[0], 1664525) + 1013904223) | 0; d[0] = v; return (v >>> 8) * 5.9604644775390625e-8; }; // 0 to 1
  function gauss(S) { return (rnd(S) + rnd(S) + rnd(S) + rnd(S) - 2) * 1.732; }
  function poisson(S, m) { if (m <= 0) return 0; if (m > 24) return Math.max(0, Math.round(m + Math.sqrt(m) * gauss(S))); const L = Math.exp(-m); let k = 0, p = 1; do { k++; p *= rnd(S); } while (p > L); return k - 1; }

  // ---- what the host tells it
  function set(S, p) { // the sliders: their shares, their tones and the pitch's two pips are worked out here, once for each move, and not in each block
    for (const k in p) if (k in S.P && Number.isFinite(p[k])) S.P[k] = p[k]; const P = S.P, T = S.Gt; for (const n of VOL) T[n] = db(P[n]); for (const n of FEEL) T[n] = P[n];
    S.cT = semi(P.cTone); S.fT = semi(P.fTone); S.pT0 = semi(P.pTone); S.rT = semi(P.rTone); S.lg0 = Math.log(Math.min(P.tLo, P.tHi)); S.lg1 = Math.log(P.tHi); S.pl0 = Math.log(P.pLo); S.pl1 = Math.log(P.pHi); S.bankAt = -1; S.slide = true; if (S.wild) FBF.wild.set(S.wild, p); if (S.arms) FBF.arms.set(S.arms, p); }
  function clock(S, gt, scale, cut) { S.sT = scale; const d = gt - S.gt; if (cut || Math.abs(d) > 0.2) { S.gt = gt; S.off = 0; if (cut) { S.s = scale; } } else S.off = d; } // the host's game time now and its scale. cut: a new start
  const GATES = ['crash', 'flight', 'props', 'river'], PARTS = ['V', 'creak', 'ripple', 'flowL', 'flowR', 'sheets', 'mass', 'near'], AT = 3 + GATES.length, NPQ = AT + PARTS.length, WORDS = NPQ + 1 + 5 * NPR; // a frame's state as one row of numbers: the game time, its scale, 1 for a new start, the gates, the parts, the count of props, then 5 numbers each
  function pack(a, t, s, cut, q) { // the host's side: its state q into the row a. q.gate: 1 for each sound that may play. q.props: [turns a second, pull (N), blades, place (-1 left to 1 right), the band's turns a second], q.np of them (all, when it names none)
    a[0] = t; a[1] = s; a[2] = cut ? 1 : 0; for (let i = 0; i < GATES.length; i++) a[3 + i] = q.gate[GATES[i]]; for (let i = 0; i < PARTS.length; i++) { const v = q[PARTS[i]]; a[AT + i] = v === undefined ? 1 : v; }
    const n = Math.min(NPR, q.np === undefined ? q.props.length : q.np); a[NPQ] = n; for (let i = 0; i < n; i++) for (let c = 0; c < 5; c++) a[NPQ + 1 + 5 * i + c] = q.props[i][c]; return a; }
  function read(S, a) { // and the generator's side
    clock(S, a[0], a[1], a[2] === 1); for (let i = 0; i < GATES.length; i++) S.gate[GATES[i]] = a[3 + i]; for (let i = 0; i < PARTS.length; i++) S[PARTS[i]] = a[AT + i];
    const n = S.np = a[NPQ]; for (let i = 0; i < NPR; i++) { const o = NPQ + 1 + 5 * i, on = i < n; S.pn[i] = on ? a[o] : 0; S.pT[i] = on ? a[o + 1] : 0; if (on) { S.pb[i] = a[o + 2]; S.pp[i] = a[o + 3]; } S.pw[i] = on ? a[o + 4] : 0; } }
  function events(S, a) { for (let i = 0; i + 4 < a.length; i += 5) push(S, a[i], a[i + 1], a[i + 2], a[i + 3], a[i + 4]); } // 5 numbers each: game time (s), kind (EV), loudness, place (-1 left to 1 right), and its own dice (0 to 1), so a break stays a snap or a crunch each time that it plays
  function push(S, t, k, a, p, h) { if (S.qn >= QN) return; let i = S.qn++; while (i > 0) { const u = (i - 1) >> 1; if (S.qT[u] <= t) break; S.qT[i] = S.qT[u]; S.qK[i] = S.qK[u]; S.qA[i] = S.qA[u]; S.qP[i] = S.qP[u]; S.qH[i] = S.qH[u]; i = u; } S.qT[i] = t; S.qK[i] = k; S.qA[i] = a; S.qP[i] = p; S.qH[i] = h; }
  function pop(S) { const n = --S.qn; if (n <= 0) return; const t = S.qT[n], k = S.qK[n], a = S.qA[n], p = S.qP[n], h = S.qH[n]; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && S.qT[c + 1] < S.qT[c]) c++; if (S.qT[c] >= t) break; S.qT[i] = S.qT[c]; S.qK[i] = S.qK[c]; S.qA[i] = S.qA[c]; S.qP[i] = S.qP[c]; S.qH[i] = S.qH[c]; i = c; } S.qT[i] = t; S.qK[i] = k; S.qA[i] = a; S.qP[i] = p; S.qH[i] = h; }
  function hush(S) { S.qn = 0; S.cr.fill(0); S.ca.fill(0); S.ck.fill(0); S.vOn.fill(0); S.fOn.fill(0); S.flowL = 0; S.flowR = 0; S.sheets = 0; if (S.wild) FBF.wild.hush(S.wild); if (S.arms) FBF.arms.hush(S.arms); } // a new run: nothing of the last crash rings on

  // ---- small parts
  function wood(S, at, amp, pan, low) { // a small crack in the frame, at the sample `at` of this block: it hits one of the wood's banks, and now and then gives that bank another length of stick, so no note stands out. low: 1 for a long, slow splinter
    const r = rnd(S), b = Math.min(NW - 1, Math.floor((low ? r * r : r) * NW)), s = rnd(S) < 0.5 ? -amp : amp; S.xW[b * 2 * B + at] += s * (0.5 - 0.5 * pan); S.xW[(b * 2 + 1) * B + at] += s * (0.5 + 0.5 * pan); S.eW[b] = 1; S.ticks++; if (r * 977 % 1 < 0.22) { S.wf[b] = 0.74 + 0.6 * rnd(S); S.bankAt = -1; }
  }
  function fold(S, at, amp, pan, tilt) { // one click of paper. tilt: 0 dull to 1 bright
    const b = Math.min(NP - 1, Math.floor(Math.pow(rnd(S), 1.7 - 1.1 * tilt) * NP)), s = rnd(S) < 0.5 ? -amp : amp, q = at + 1 < B ? at + 1 : at; const l = s * (0.5 - 0.5 * pan), r = s * (0.5 + 0.5 * pan), d = Math.min(1, S.sr / 48000), c0 = 1 - 0.6 * (1 - d), c1 = 0.6 * d; S.xP[b * 2 * B + at] += c0 * l; S.xP[b * 2 * B + q] -= c1 * l; S.xP[(b * 2 + 1) * B + at] += c0 * r; S.xP[(b * 2 + 1) * B + q] -= c1 * r; S.eP[b] = 1; S.ticks++; if (rnd(S) < 0.15) { S.pf5[b] = 0.7 + 0.7 * rnd(S); S.bankAt = -1; } // the click's way back comes 1/48000 s after it at any sample rate
  }
  const heavy = (S, top) => Math.min(top, 1 / Math.sqrt(1e-6 + rnd(S))) * 0.6; // a click's loudness on the power law: most faint, a few loud
  function voice(S, at, amp, pan, f0, ratio, q, hard, dull) { // a ring with its own modes: a clean snap, a tap, a thump. ratio: the modes over the first, hard: the crack's noise, dull: 1 for the ground's thud
    let v = 0, w = Infinity; for (let i = 0; i < NV; i++) { if (!S.vOn[i]) { v = i; w = -1; break; } if (S.vE[i] < w) { w = S.vE[i]; v = i; } } if (w > amp) return;
    S.vOn[v] = 1; S.vAt[v] = at; S.vE[v] = amp; S.vG[v * 2] = 0.5 - 0.5 * pan; S.vG[v * 2 + 1] = 0.5 + 0.5 * pan;
    for (let m = 0; m < NM; m++) { const f = Math.min(0.45 * S.sr, f0 * ratio[m] * S.pf * (1 + 0.03 * gauss(S))), wn = TAU * f / S.sr, r = Math.exp(-Math.PI * f / (q * (1 + 0.25 * m)) / S.sr), o = (v * NM + m) * 3, g = amp * (dull ? 1 / (1 + 1.1 * m) : MODE[m]); S.vA[o] = 2 * r * Math.cos(wn); S.vA[o + 1] = -r * r; S.vA[o + 2] = 0; const y = (v * NM + m) * 2; S.vY[y] = g * Math.sin(wn) * (rnd(S) < 0.5 ? -1 : 1); S.vY[y + 1] = 0; }
    S.vN[v * 2] = amp * hard; S.vN[v * 2 + 1] = Math.exp(-S.pf / ((dull ? 0.006 : 0.0011) * S.sr));
  }
  function sheet(S, amp, pan) { // a loose sheet turns over: a short breath of air
    let v = -1; for (let i = 0; i < NF; i++) if (!S.fOn[i]) { v = i; break; } if (v < 0) return; const o = v * 8, A = S.fA;
    S.fOn[v] = 1; A[o] = 0; A[o + 1] = 0.045 + 0.05 * rnd(S); A[o + 2] = amp; A[o + 3] = pan; A[o + 4] = 420 + 380 * rnd(S); A[o + 5] = 0; A[o + 6] = 0; A[o + 7] = 0; // its age and its length (game s), loudness, place, its pitch, its filter
  }
  const MODE = [1, 0.8, 0.55, 0.35], RS = [1, 2.27, 4.02, 6.1], RT = [1, 1.9, 3.4, 5.2], RG = [1, 2.3, 4.6, 7.9];

  function begin(S, at) { // one break of the queue's top starts in this block at the sample `at`
    const k = S.qK[0], a = S.qA[0], p = clamp(S.qP[0], -1, 1), h = S.qH[0], P = S.P, G = S.G, cv = S.cv; if (S.gate.crash <= 0) { if (!S.on.crash) return; } else if (S.on.crash < 1) S.on.crash = 1; if (k < EV.turn || k === EV.thump) S.hit = 1; // a hit's first crack is as loud as its last
    if (k === EV.snap) { if (h < P.cCrunch) { const i = p < 0 ? 2 : 3, m = 18 + 26 * h / Math.max(P.cCrunch, 0.01); S.ca[i] = (S.ca[i] * S.cr[i] + a * m) / (S.cr[i] + m); S.cr[i] += m; voice(S, at, cv * a * 0.5 * G.cBreak, p, 620, RT, 9, 0.4, 0); } // a slow crunch: a stick splinters into some dozens of small cracks
      else { voice(S, at, cv * a * 1.3 * G.cBreak, p, 1900 * (h > 0.8 ? 1.6 : h > 0.6 ? 0.55 : 1), RS, 20, 1.6, 0); S.ck[p < 0 ? 0 : 1] += a * 1.6 * G.cBreak; S.ck[p < 0 ? 2 : 3] += a * 0.8 * G.cBreak; } }
    else if (k === EV.glue) { if (h < P.cCrunch) { const i = p < 0 ? 0 : 1, m = 5; S.ca[i] = (S.ca[i] * S.cr[i] + a * m) / (S.cr[i] + m); S.cr[i] += m; } else { wood(S, at, cv * a * 2.8 * G.cBreak, p, 0); S.ck[p < 0 ? 0 : 1] += a * 0.5 * G.cBreak; S.ck[p < 0 ? 2 : 3] += a * 0.16 * G.cBreak; } }
    else if (k === EV.peel) { if (h < P.cRip) { const i = p < 0 ? 4 : 5, m = 60; S.ca[i] = (S.ca[i] * S.cr[i] + a * m) / (S.cr[i] + m); S.cr[i] += m; } else { S.ck[p < 0 ? 0 : 1] += a * 0.4 * G.cPaper; S.ck[p < 0 ? 2 : 3] += a * 0.12 * G.cPaper; for (let j = 0; j < 4; j++) fold(S, Math.min(B - 1, at + j * 3), cv * a * 2.2 * G.cPaper, p, 0.9); } } // a clean snap of the paper, or a slow rip
    else if (k === EV.tap) voice(S, at, cv * a * 0.8 * G.cBreak, p, 700 + 900 * h, RT, 12, 0.9, 0);
    else if (k === EV.turn) sheet(S, cv * a * G.cFlut, p);
    else if (k === EV.land) { for (let j = 0; j < 5; j++) fold(S, Math.min(B - 1, at + 5 * j), cv * a * 1.1 * G.cFlut, p, 0.35); S.ck[p < 0 ? 2 : 3] += 0.10 * a * G.cFlut; }
    else if (k === EV.flap) { for (let j = 0; j < 3; j++) fold(S, Math.min(B - 1, at + 7 * j), cv * a * 1.0 * G.cFlut, p, 0.55); }
    else if (k === EV.thump) { voice(S, at, cv * a * 2.6 * G.cThump, p, Math.sqrt(33075 / S.mass) / TAU, RG, 12, 0.8, 1); voice(S, at, cv * a * 1.7 * G.cThump, p, 330 * Math.pow(0.0482 / S.mass, 0.2), RT, 12, 0.5, 1); S.ck[2] += 0.9 * a * G.cThump; S.ck[3] += 0.9 * a * G.cThump; } // the ground takes the plane's speed: its own low ring, the hull's box over it, and the dust
  }

  function control(S) { // once a block: the clock, the pitch, the sliders, the breaks that are due, and every filter's numbers
    const P = S.P, G = S.G, Gt = S.Gt, on = S.on, gate = S.gate, dt = S.dt, first = S.first, k = first ? 1 : S.kSlide, kg = first ? 1 : S.kGate; S.s += (S.sT - S.s) * (first ? 1 : S.kScale); const fix = S.off * S.kOff; S.off -= fix; const dg = Math.max(0, S.s * dt + fix), g0 = S.gt; S.gt += dg; S.dg = dg;
    const u = S.lg1 - S.lg0 > 1e-6 ? clamp((Math.log(Math.max(S.s, 1e-4)) - S.lg0) / (S.lg1 - S.lg0), 0, 1) : 1; S.pf0 = Math.exp(S.pl0 + u * (S.pl1 - S.pl0)); // the pitch between its two pips, by the clock's place between the time's two pips
    on.crash += (gate.crash - on.crash) * kg; on.flight += (gate.flight - on.flight) * kg; on.props += (gate.props - on.props) * kg; on.river += (gate.river * S.near - on.river) * kg; if (gate.crash === 0 && on.crash < 1e-4) on.crash = 0; if (gate.flight === 0 && on.flight < 1e-4) on.flight = 0; if (gate.props === 0 && on.props < 1e-4) on.props = 0; if (gate.river === 0 && on.river < 1e-4) on.river = 0;
    if (S.slide) { S.slide = false; for (let i = 0; i < NG; i++) { const n = ALL[i], d = Gt[n] - G[n]; if (Math.abs(d) < 1e-7) G[n] = Gt[n]; else { G[n] += d * k; S.slide = true; } } } S.first = false; S.cv = 0.5 * G.cVol; // the crash's own loudness goes in with each of its blows, since the flight's rustle rings in the same banks
    S.pf = S.pf0 * S.cT; const per = B / Math.max(dg, 1e-12);
    while (S.qn > 0 && S.qT[0] <= S.gt) { begin(S, clamp(Math.floor((S.qT[0] - g0) * per), 0, B - 1)); pop(S); }
    if (on.crash > 0) { // the crunches under way: their small cracks come in game time, so slow motion pulls them apart. av: they come in bursts, as wood fibers let go
      const p0 = 0.055 * S.u, kd = Math.pow(0.86, S.u); for (let i = 0; i < 6; i++) if (S.cr[i] > 0.02) { const tau = i < 2 ? 0.022 : i < 4 ? 0.075 : 0.13, av = S.av[i] = rnd(S) < p0 ? Math.min(9, 0.9 / Math.sqrt(1e-3 + rnd(S))) : 0.12 + kd * (S.av[i] - 0.12), m = Math.min(S.cr[i], S.cr[i] * (1 - Math.exp(-dg / tau)) * av), c = Math.min(90, poisson(S, m)), pan = i & 1 ? 0.45 : -0.45, a = S.ca[i]; S.cr[i] -= m; for (let j = 0; j < c; j++) { const q = Math.floor(rnd(S) * B), w = a * heavy(S, 9); if (i < 4) wood(S, q, S.cv * w * (i < 2 ? 0.55 : 0.6) * G.cBreak, pan + 0.4 * (rnd(S) - 0.5), i > 1); else fold(S, q, S.cv * w * 1.5 * G.cPaper, pan + 0.4 * (rnd(S) - 0.5), 0.55); if (i < 4) S.ck[2 + (i & 1)] += w * 0.05 * G.cBreak; } }
      else S.cr[i] = 0;
      const fl = Math.min(400, S.flowL + S.flowR); if (fl > 0.01) { const r = 24 * Math.pow(fl, 0.45) * dg, c = Math.min(40, poisson(S, r)), pr = S.flowR / (S.flowL + S.flowR); for (let j = 0; j < c; j++) fold(S, Math.floor(rnd(S) * B), S.cv * 0.3 * heavy(S, 7) * G.cFlut, rnd(S) < pr ? 0.5 : -0.5, 0.45); } }
    S.dgs += dg; if (S.every-- <= 0) { S.every = 3; lfos(S, S.dgs); if (on.props > 0) drift(S, S.dgs); S.dgs = 0; } // the slow breaths move in tenths of a second, so every fourth block is enough for them
    if (on.flight > 0) ripple(S, dg); if (on.props > 0) knots(S, dg); if (on.river > 0) brook(S, dg);
    const calm = on.flight > 0 ? S.fT : on.props > 0 ? S.pT0 : S.cT, pw = S.pf0 * (S.hit > 0.01 ? calm * Math.pow(S.cT / calm, S.hit) : calm); S.hit *= Math.exp(-dg / 0.4); // the banks ring at the flight's tone, and at the crash's while things break
    if (Math.abs(pw / S.bankAt - 1) > 1e-3) { S.bankAt = pw; const w0 = TAU / S.sr, h0 = -Math.PI / S.sr; // the banks' numbers follow the pitch
      for (let b = 0; b < NW; b++) for (let m = 0; m < 2; m++) { const f = Math.min(0.45 * S.sr, WOOD[b] * S.wf[b] * (m ? 2.27 : 1) * pw), r = Math.exp(h0 * f / (m ? 9 : 11)), w = w0 * f, o = (b * 2 + m) * 3; S.aW[o] = 2 * r * Math.cos(w); S.aW[o + 1] = -r * r; S.aW[o + 2] = Math.sin(w) * (m ? 0.6 : 1); }
      for (let b = 0; b < NP; b++) { const f = Math.min(0.42 * S.sr, PAPER[b] * S.pf5[b] * pw), r = Math.exp(h0 * f / 3.2), w = w0 * f, o = b * 3; S.aP[o] = 2 * r * Math.cos(w); S.aP[o + 1] = -r * r; S.aP[o + 2] = Math.sin(w); } }
  }
  const VOL = ['vol', 'cVol', 'cBreak', 'cPaper', 'cThump', 'cFlut', 'fVol', 'fWind', 'fPaper', 'fCreak', 'pVol', 'rVol'], FEEL = ['cCrunch', 'cRip', 'fGust', 'fCrisp', 'pChop', 'pDrift', 'pRattle', 'rSize', 'rBab'], ALL = VOL.concat(FEEL), NG = ALL.length;
  const LT = [2.6, 0.9, 5.2, 0.35, 1.7, 0.22, 3.4, 0.6]; // s of game time: how slowly each of the wind's and the paper's breaths moves
  function lfos(S, dg) { for (let i = 0; i < LT.length; i++) { const T = LT[i], a = 1 - Math.exp(-dg / T); S.lfoT[i] += (0 - S.lfoT[i]) * a + Math.sqrt(2 * dg / T) * gauss(S); S.lfo[i] += (S.lfoT[i] - S.lfo[i]) * (1 - Math.exp(-dg / (0.35 * T))); } }
  const brisk = (V) => (V < 5 ? V : 5 + 0.4 * (V - 5)); // the lab's glides flew at 3.5 to 4.5 m/s. In a dive the wind still grows, but it leaves room for the rest
  function ripple(S, dg) { // the flight's paper and frame: the paper ripples in slow breaths, and a creak slips each time that the strain has moved far enough
    const G = S.G, V = S.V, on = S.on.flight * G.fVol, gust = G.fGust, slow = clamp(0.55 + 0.75 * gust * S.lfo[2] + 0.35 * S.lfo[1], 0, 2.4), air = Math.pow(brisk(V) / 4, 2), mov = Math.min(2.5, Math.sqrt(S.ripple / 1.5e-5)); S.flap = air * mov * slow; // the paper's strain that moves, over a calm glide's
    const crisp = G.fCrisp, rate = (900 - 640 * crisp) * air * (0.25 + 0.5 * mov) * slow * slow, c = Math.min(60, poisson(S, rate * dg)); for (let j = 0; j < c; j++) fold(S, Math.floor(rnd(S) * B), 0.21 * (0.45 + 1.1 * crisp) * heavy(S, 2.5 + 9 * crisp) * G.fPaper * on, 1.3 * (rnd(S) - 0.5), 0.12 + 0.75 * crisp);
    const w = Math.min(1.2, Math.sqrt(S.creak / 1.6e-3)); S.cPh += dg * (3 + 46 * w) * (0.7 + 0.6 * rnd(S)); if (S.cPh > 1) { S.cPh -= Math.floor(S.cPh); if (w > 0.12) { const p = 0.7 * (rnd(S) - 0.5), a = 0.24 * w * G.fCreak * on; wood(S, Math.floor(rnd(S) * B), a * heavy(S, 3.2), p, 1); if (rnd(S) < 0.35) S.hull[4] += 0.5 * a; } }
  }
  function knots(S, dg) { // the rubber's knots roll as the band unwinds, and the frame rattles with the blades
    const G = S.G; let w = 0; for (let i = 0; i < S.np; i++) w += S.pw[i]; const c = Math.min(30, poisson(S, w * 9 * dg)); for (let j = 0; j < c; j++) { const i = Math.floor(rnd(S) * S.np); wood(S, Math.floor(rnd(S) * B), 0.10 * G.pRattle * heavy(S, 5) * S.on.props * G.pVol, 0.8 * S.pp[i], 1); }
  }
  function drift(S, dg) { const a = 1 - Math.exp(-dg / 1.3), b = Math.sqrt(2 * dg / 1.3), c = 1 - Math.exp(-dg / 0.5); for (let i = 0; i < S.np; i++) { S.drT[i] += b * gauss(S) - S.drT[i] * a; S.dr[i] += (S.drT[i] - S.dr[i]) * c; } } // no two engines hold the same speed for long
  const PLACE = [-0.75, -0.2, 0.3, 0.8, 0.05];
  function brook(S, dg) { // the bubbles: five places in the stream, each with its own size, place and temper
    const G = S.G, z = G.rSize, pf = S.pf0 * S.rT, rate = (80 + 200 * z) * (0.25 + 1.5 * G.rBab), nyq = 0.42 * S.sr;
    for (let i = 0; i < 5; i++) { S.bRate[i] += -S.bRate[i] * (1 - Math.exp(-dg / 0.45)) + Math.sqrt(2 * dg / 0.45) * gauss(S); const lively = Math.exp(0.85 * S.bRate[i] * (1 - 0.6 * z)), c = Math.min(8, poisson(S, rate * lively * dg / 5));
      for (let j = 0; j < c; j++) { let v = -1; for (let q = 0; q < NBUB; q++) if (!S.bOn[q]) { v = q; break; } if (v < 0) break; const rm = 0.00155 * S.bBand[i] * (1 + 2.4 * z), r = clamp(rm * Math.exp(0.5 * gauss(S)), 0.0005, 0.012), f = 3.26 / r * pf, d = (0.13 / r + 0.0072 * Math.pow(r, -1.5)) * pf, x = rnd(S), depth = x * x * x, o = v * 10, A = S.bA; if (f > nyq) continue; // depth: a few loud ones near the surface, and those rise
        S.bOn[v] = 1; A[o] = TAU * f / S.sr; A[o + 1] = depth > 0.25 ? 0.16 * d : 0; A[o + 2] = Math.exp(-d / S.sr); A[o + 3] = 0; A[o + 4] = 0; A[o + 5] = 0.24 * (0.12 + depth) * Math.pow(r / 0.003, 0.9 - 0.4 * z) * (1 - 0.35 * z); A[o + 6] = clamp(PLACE[i] + 0.25 * gauss(S), -1, 1); A[o + 7] = 0; A[o + 8] = Math.cos(A[o]); A[o + 9] = Math.sin(A[o]); } }
  }

  function svf(S, i, f, q) { const g = Math.tan(Math.PI * Math.min(f, 0.45 * S.sr) / S.sr), k = 1 / q, o = i * 3; S.co[o] = 1 / (1 + g * (g + k)); S.co[o + 1] = g * S.co[o]; S.co[o + 2] = k; } // a filter's numbers: its place i, the pitch f, its sharpness q
  function band(S, i, x, xo, y0, y1, l0, l1, r0, r1, z) { // the noise x (from xo on: B samples for the left, then B for the right) through the band filter i, added to y0 and y1, its loudness from l0 to l1 and from r0 to r1 over the block. z: the filter's memory (4 numbers)
    if (l0 + l1 + r0 + r1 < 1e-5) return; const o = i * 3, a1 = S.co[o], a2 = S.co[o + 1], k = S.co[o + 2], F = S.flt, xr = xo + B, gg = a2 / a1; let s1 = F[z], s2 = F[z + 1], t1 = F[z + 2], t2 = F[z + 3], g = l0 * k, h = r0 * k; const dl = (l1 - l0) * k / B, dr = (r1 - r0) * k / B;
    for (let j = 0; j < B; j++) { const v1 = a1 * s1 + a2 * (x[xo + j] - s2), v2 = s2 + gg * v1, w1 = a1 * t1 + a2 * (x[xr + j] - t2), w2 = t2 + gg * w1; s1 = 2 * v1 - s1; s2 = 2 * v2 - s2; t1 = 2 * w1 - t1; t2 = 2 * w2 - t2; y0[j] += g * v1; y1[j] += h * w1; g += dl; h += dr; }
    F[z] = s1; F[z + 1] = s2; F[z + 2] = t1; F[z + 3] = t2;
  }
  function pair(x, xo, y0, y1, A, o, Y, z) { // one of the wood's banks, its two modes on both sides at once. The loudness that is left comes back
    const g = A[o + 2], a1 = A[o], a2 = A[o + 1], h = A[o + 5], b1 = A[o + 3], b2 = A[o + 4]; let p = Y[z], q = Y[z + 1], r = Y[z + 2], s = Y[z + 3], t = Y[z + 4], u = Y[z + 5], v = Y[z + 6], w = Y[z + 7];
    for (let j = 0; j < B; j++) { const l = x[xo + j], m = x[xo + B + j], c = g * l + a1 * p + a2 * q, d = h * l + b1 * r + b2 * s, e = g * m + a1 * t + a2 * u, f = h * m + b1 * v + b2 * w; q = p; p = c; s = r; r = d; u = t; t = e; w = v; v = f; y0[j] += c + d; y1[j] += e + f; }
    Y[z] = p; Y[z + 1] = q; Y[z + 2] = r; Y[z + 3] = s; Y[z + 4] = t; Y[z + 5] = u; Y[z + 6] = v; Y[z + 7] = w; return Math.abs(p) + Math.abs(q) + Math.abs(r) + Math.abs(s) + Math.abs(t) + Math.abs(u) + Math.abs(v) + Math.abs(w);
  }
  function single(x, xo, y0, y1, A, o, Y, z) { // one of the paper's banks, both sides at once
    const g = A[o + 2], a1 = A[o], a2 = A[o + 1]; let p = Y[z], q = Y[z + 1], t = Y[z + 2], u = Y[z + 3]; for (let j = 0; j < B; j++) { const c = g * x[xo + j] + a1 * p + a2 * q, e = g * x[xo + B + j] + a1 * t + a2 * u; q = p; p = c; u = t; t = e; y0[j] += c; y1[j] += e; } Y[z] = p; Y[z + 1] = q; Y[z + 2] = t; Y[z + 3] = u; return Math.abs(p) + Math.abs(q) + Math.abs(t) + Math.abs(u);
  }
  function modes(A, o, Y, z, L, R, gl, gr, at) { // a voice's four modes in one loop, from the sample `at` on. Once the two high ones are faint they rest (build 233), since they die some three times as fast. The loudness that is left comes back
    const a1 = A[o], a2 = A[o + 1], b1 = A[o + 3], b2 = A[o + 4], c1 = A[o + 6], c2 = A[o + 7], d1 = A[o + 9], d2 = A[o + 10]; let p = Y[z], q = Y[z + 1], r = Y[z + 2], s = Y[z + 3], t = Y[z + 4], u = Y[z + 5], v = Y[z + 6], w = Y[z + 7]; const high = Math.max(Math.abs(t) + Math.abs(u), Math.abs(v) + Math.abs(w));
    if (high < FAINT) { t = 0; u = 0; v = 0; w = 0; for (let j = at; j < B; j++) { const c = a1 * p + a2 * q, d = b1 * r + b2 * s, x = c + d; q = p; p = c; s = r; r = d; L[j] += gl * x; R[j] += gr * x; } }
    else for (let j = at; j < B; j++) { const c = a1 * p + a2 * q, d = b1 * r + b2 * s, e = c1 * t + c2 * u, f = d1 * v + d2 * w, x = c + d + (e + f); q = p; p = c; s = r; r = d; u = t; t = e; w = v; v = f; L[j] += gl * x; R[j] += gr * x; }
    Y[z] = p; Y[z + 1] = q; Y[z + 2] = r; Y[z + 3] = s; Y[z + 4] = t; Y[z + 5] = u; Y[z + 6] = v; Y[z + 7] = w; return Math.max(Math.abs(p) + Math.abs(q), Math.abs(r) + Math.abs(s), high < FAINT ? 0 : Math.max(Math.abs(t) + Math.abs(u), Math.abs(v) + Math.abs(w)));
  }
  function burst(nz, no, L, R, gl, gr, at, e, ed, lp) { let q = 0; for (let j = at; j < B; j++) { q += lp * (nz[no + j] * e - q); L[j] += gl * q; R[j] += gr * q; e *= ed; } return e; } // a voice's crack: noise that dies away
  function breath(nz, no, L, R, gl, gr, A, o, g, e, de) { // a loose sheet's air: the noise through its filter (A[o], A[o + 1]: its memory), its loudness e and what that gains a sample
    const h = 1 - g * g - 0.9 * g; let b = A[o], l = A[o + 1]; for (let j = 0; j < B; j++) { const w = g * nz[no + j] + (h * b - g * l), q = e * w; l += g * b; b = w; e += de; L[j] += gl * q; R[j] += gr * q; } A[o] = b; A[o + 1] = l;
  }
  const FAINT = 2e-5; // 94 dB under the loudest: a bank rests from here on

  function block(S, L, R) { // B samples: every part that plays now, added up
    control(S); const G = S.G, sr = S.sr, nz = S.nz, on = S.on; L.fill(0); R.fill(0);
    const no = S.no = Math.floor(rnd(S) * (NZ - 2 * B)); // the noise of this block: B samples for the left, then B for the right. Its level is that of one hertz at 48 kHz, whatever the sample rate
    // the wood and the paper: the banks ring with what hit them
    for (let b = 0; b < NW; b++) if (S.eW[b] > 0) { const e = pair(S.xW, b * 2 * B, L, R, S.aW, b * 6, S.yW, b * 8); if (e < FAINT) { S.eW[b] = 0; S.yW.fill(0, b * 8, b * 8 + 8); } else S.eW[b] = e; S.xW.fill(0, b * 2 * B, b * 2 * B + 2 * B); }
    for (let b = 0; b < NP; b++) if (S.eP[b] > 0) { const e = single(S.xP, b * 2 * B, L, R, S.aP, b * 3, S.yP, b * 4); if (e < FAINT) { S.eP[b] = 0; S.yP.fill(0, b * 4, b * 4 + 4); } else S.eP[b] = e; S.xP.fill(0, b * 2 * B, b * 2 * B + 2 * B); }
    // the voices: the clean snaps, the taps and the thumps
    let nv = 0; for (let v = 0; v < NV; v++) if (S.vOn[v]) { nv++; const at = S.vAt[v], gl = S.vG[v * 2], gr = S.vG[v * 2 + 1], A = S.vA, Y = S.vY, o = v * NM * 3, z = v * NM * 2; const e = S.vN[v * 2], ed = S.vN[v * 2 + 1]; let pk = 0;
      if (e > FAINT) S.vN[v * 2] = pk = burst(nz, no, L, R, gl, gr, at, e, ed, S.lp);
      pk = Math.max(pk, modes(A, o, Y, z, L, R, gl, gr, at));
      S.vAt[v] = 0; S.vE[v] = pk; if (pk < FAINT) S.vOn[v] = 0; }
    S.voices = nv; const gs = S.gs, lfo = S.lfo;
    // a crack's noise, bright and dull, and the paper that flutters
    if (on.crash > 0) { const pf = S.pf, ck = S.ck, cv = 1.6 * S.cv * on.crash; for (let q = 0; q < 2; q++) { const i = q * 2, l0 = ck[i], r0 = ck[i + 1]; if (l0 + r0 < 1e-5) { ck[i] = 0; ck[i + 1] = 0; continue; } const d = Math.exp(-pf * B / ((q ? 0.011 : 0.0016) * sr)), l1 = l0 * d, r1 = r0 * d; if (q) svf(S, 1, 620 * pf, 0.7); else svf(S, 0, 4300 * pf, 0.8); band(S, q, nz, no, L, R, cv * l0 / (1 + 0.4 * l0), cv * l1 / (1 + 0.4 * l1), cv * r0 / (1 + 0.4 * r0), cv * r1 / (1 + 0.4 * r1), 4 * q); ck[i] = l1; ck[i + 1] = r1; }
      const fl = 0.095 * S.cv * on.crash * G.cFlut, g1 = fl * Math.pow(Math.min(S.flowL, 300), 0.4) * clamp(0.75 + 0.5 * lfo[3], 0.1, 2), g2 = fl * Math.pow(Math.min(S.flowR, 300), 0.4) * clamp(0.75 + 0.5 * lfo[5], 0.1, 2); if (gs[0] + gs[1] + g1 + g2 > 1e-6) { svf(S, 2, 1150 * pf, 0.9); band(S, 2, nz, no, L, R, gs[0], g1, gs[1], g2, 8); } gs[0] = g1; gs[1] = g2;
      for (let v = 0; v < NF; v++) if (S.fOn[v]) { const o = v * 8, A = S.fA, x0 = A[o] / A[o + 1]; A[o] += S.dg; const x1 = Math.min(1, A[o] / A[o + 1]), w0 = Math.sin(Math.PI * Math.sqrt(x0)), w1 = Math.sin(Math.PI * Math.sqrt(x1)), f = Math.min(0.19 * sr, A[o + 4] * (1 + 1.6 * Math.sin(Math.PI * x1)) * pf), g = 2 * Math.sin(Math.PI * f / sr), gl = 0.5 - 0.5 * A[o + 3], gr = 0.5 + 0.5 * A[o + 3], e = 0.95 * A[o + 2] * w0 * w0; breath(nz, no, L, R, gl, gr, A, o + 5, g, e, (0.95 * A[o + 2] * w1 * w1 - e) / B); if (x1 >= 1) S.fOn[v] = 0; }
    }
    // the wind: the air over the plane, the eddies of the sticks, and its breath
    if (on.flight > 0) { const V = Math.max(0.05, S.V), pf = S.pf0 * S.fT, gu = G.fGust, br = Math.exp(gu * (0.46 * lfo[0] + 0.24 * lfo[1])), sw = Math.exp(gu * (0.34 * lfo[0] + 0.18 * lfo[6])), lv = 0.36 * Math.pow(brisk(V) / 4, 2.4) * G.fWind * on.flight * G.fVol * br, fv = 0.2 * V / 0.0021, wl = 1 - 0.35 * gu * lfo[4], wr = 1 + 0.35 * gu * lfo[4], b1 = 0.55 * lv * (1 + 0.4 * gu * lfo[6]), b2 = 0.16 * lv * br;
      svf(S, 3, 0.42 * fv * sw * pf, 0.6); svf(S, 4, 1.25 * fv * sw * pf, 0.9); svf(S, 5, 5.6 * fv * Math.sqrt(sw) * pf, 0.55);
      for (let q = 0; q < 3; q++) { const g = q === 0 ? lv : q === 1 ? b1 : b2, l1 = Math.max(0, g * wl), r1 = Math.max(0, g * wr); band(S, 3 + q, nz, no, L, R, gs[2 + q], l1, gs[5 + q], r1, 12 + 4 * q); gs[2 + q] = l1; gs[5 + q] = r1; }
      const cr = G.fCrisp, ff = 0.2 * V / 0.048, a = 0.085 * (1.15 - 0.6 * cr) * S.flap * G.fPaper * on.flight * G.fVol, fph = S.fph; svf(S, 11, (1000 + 1900 * cr) * pf, 0.65); fph[0] += S.dg * ff * (1 + 0.5 * lfo[3]); fph[1] += S.dg * ff * (1 + 0.5 * lfo[7]); const gl = a * Math.pow(0.5 + 0.5 * Math.sin(TAU * fph[0]), 1 + 3 * cr), gr = a * Math.pow(0.5 + 0.5 * Math.sin(TAU * fph[1]), 1 + 3 * cr); band(S, 11, nz, no, L, R, gs[14], gl, gs[15], gr, 44); gs[14] = gl; gs[15] = gr; } // a paper square between its sticks beats in the wind at 0.2 V / 48 mm, 16 times a second at 4 m/s
    else { for (let i = 2; i < 8; i++) gs[i] = 0; gs[14] = 0; gs[15] = 0; }
    if (on.props > 0) props(S, L, R, nz); if (on.river > 0) water(S, L, R, nz); if (S.wild) FBF.wild.block(S.wild, S, L, R); if (S.arms) FBF.arms.block(S.arms, S, L, R);
  }

  const Q = 4, NQ = B / Q, APART = [0, 0.35, -0.4, 0.75, -0.8]; // the blades' push is slow beside a sample, so it is worked out at every fourth one, and straight between them
  function props(S, L, R, nz) { // each engine: two rotors that turn against each other. A blade's pass pushes the air, two blades that meet push it twice, and the blades' edges rush
    const G = S.G, sr = S.sr, T = TABLE, on = S.on.props * G.pVol, tone = S.pT0, pf = S.pf0 * tone, h = clamp(G.pChop, 0, 1) * (TS - 1.001), k = Math.floor(h), hf = h - k, W = S.bW, E = S.bE, dL = S.dL, dR = S.dR, no = S.no, X = S.prop, hum = on * (0.85 - 0.5 * G.pChop), rush = on * (0.45 + 1.0 * G.pChop), M = NQ + 1; X.fill(0);
    if (Math.abs(h - S.bH) > 0.004) { S.bH = h; const o0 = k * (TN + 1), o1 = (k + 1) * (TN + 1); for (let i = 0; i <= TN; i++) { W[i] = T.W[o0 + i] * (1 - hf) + T.W[o1 + i] * hf; E[i] = T.E[o0 + i] * (1 - hf) + T.E[o1 + i] * hf; } } // the blade's push for this chop, mixed once when the slider moves
    let tip = 0, tn = 0; const D = 0.36, a = 1 - Math.exp(-S.dg / 0.45);
    for (let i = 0; i < NPR; i++) { if (S.pnE[i] === 0 && S.pn[i] === 0) continue; const sp = 1 + 0.10 * G.pDrift * (S.dr[i] * 0.45 + APART[i]); S.pnE[i] += (S.pn[i] - S.pnE[i]) * a; S.pTE[i] += (S.pT[i] - S.pTE[i]) * a; const n = S.pnE[i] * sp; if (S.pnE[i] < 0.2 && S.pn[i] === 0) { S.pnE[i] = 0; continue; } // the blades have weight: a new speed takes about half a second
      const bl = S.pb[i] / 2, dA = n * bl * S.s * tone / sr * Q, dBb = dA * 1.0009, dC = 2 * dA, amp = 0.065 * Math.pow(Math.max(S.pTE[i], 0.002) / 0.12, 0.55) * Math.pow(n / 13, 0.6), pan = 0.75 * S.pp[i], gl = amp * (0.5 - 0.5 * pan), gr = amp * (0.5 + 0.5 * pan), i3 = i * 3; let a0 = S.ph[i3], b0 = S.ph[i3 + 1], c0 = S.ph[i3 + 2]; tip += Math.PI * n * D * amp; tn += amp;
      for (let j = 0; j <= NQ; j++) { const x = a0 * TN, u = x | 0, f = x - u, y = b0 * TN, v = y | 0, g = y - v, z = c0 * TN, w = z | 0, q = z - w;
        const s = W[u] + f * (W[u + 1] - W[u]) + 0.7 * (W[v] + g * (W[v + 1] - W[v])) + 0.45 * (W[w] + q * (W[w + 1] - W[w])), e = E[u] + 0.6 * E[v] + 0.35 * E[w]; X[j] += amp * s; X[M + j] += gl * s; X[2 * M + j] += gr * s; X[3 * M + j] += gl * e; X[4 * M + j] += gr * e; if (j < NQ) { a0 += dA; a0 -= Math.floor(a0); b0 += dBb; b0 -= Math.floor(b0); c0 += dC; c0 -= Math.floor(c0); } }
      S.ph[i3] = a0; S.ph[i3 + 1] = b0; S.ph[i3 + 2] = c0; }
    if (tn === 0) return; const vt = tip / tn, fe = Math.max(60, 0.2 * vt / 0.0075) * pf, fh = Math.max(100, 0.2 * vt / 0.0021) * pf; svf(S, 6, fe, 0.7); svf(S, 7, fh, 0.75); // the rush: the eddies of a blade 7.5 mm thick through, and of its 2 mm edge
    const HU = S.hull, r1 = Math.exp(-Math.PI * 205 * pf / 7 / sr), w1 = TAU * 205 * pf / sr, r2 = Math.exp(-Math.PI * 455 * pf / 7 / sr), w2 = TAU * 455 * pf / sr, a1 = 2 * r1 * Math.cos(w1), a2 = -r1 * r1, g1 = on * 0.6 * (0.5 + G.pRattle) * 2 * (1 - r1) * Math.sin(w1), b1 = 2 * r2 * Math.cos(w2), b2 = -r2 * r2, g2 = on * 0.75 * (0.5 + G.pRattle) * 2 * (1 - r2) * Math.sin(w2); let p = HU[0], q = HU[1], r = HU[2], s = HU[3]; // the hull's paper box hums with the blades
    const nx = S.rush; for (let i = 0, j = 0; i < NQ; i++) { let t = X[i], l = X[M + i], m = X[2 * M + i], e = X[3 * M + i], f = X[4 * M + i]; const dt = (X[i + 1] - t) / Q, dl = (X[M + i + 1] - l) / Q, dm = (X[2 * M + i + 1] - m) / Q, de = (X[3 * M + i + 1] - e) / Q, df = (X[4 * M + i + 1] - f) / Q;
      for (let c = 0; c < Q; c++, j++) { const v = g1 * t + a1 * p + a2 * q, w = g2 * t + b1 * r + b2 * s; q = p; p = v; s = r; r = w; L[j] += hum * l + v + w; R[j] += hum * m + v + w; nx[j] = e * nz[no + j]; nx[B + j] = f * nz[no + B + j]; t += dt; l += dl; m += dm; e += de; f += df; } }
    HU[0] = p; HU[1] = q; HU[2] = r; HU[3] = s; band(S, 6, nx, 0, L, R, 3.4 * rush, 3.4 * rush, 3.4 * rush, 3.4 * rush, 24); band(S, 7, nx, 0, L, R, 2.6 * rush, 2.6 * rush, 2.6 * rush, 2.6 * rush, 28);
  }

  function water(S, L, R, nz) { // the brook: its bubbles, and the rush of the water between the stones
    const G = S.G, on = S.on.river * G.rVol, z = G.rSize, bab = G.rBab, pf = S.pf0 * S.rT, A = S.bA, gb = on * (0.4 + 1.2 * bab), lfo = S.lfo, gs = S.gs, no = S.no; let c = 0;
    for (let v = 0; v < NBUB; v++) if (S.bOn[v]) { c++; const o = v * 10, d = A[o + 2], gl = gb * A[o + 5] * (0.5 - 0.5 * A[o + 6]), gr = gb * A[o + 5] * (0.5 + 0.5 * A[o + 6]); let cw = A[o + 8], sw = A[o + 9], x = A[o + 3], y = A[o + 4]; if (A[o + 1] > 0) { const w = A[o] * (1 + Math.min(1.2, A[o + 1] * A[o + 7])); cw = Math.cos(w); sw = Math.sin(w); } cw *= d; sw *= d; if (A[o + 7] === 0) { x = 1; y = 0; } for (let j = 0; j < B; j++) { const q = x * cw - y * sw; y = x * sw + y * cw; x = q; L[j] += gl * y; R[j] += gr * y; } A[o + 3] = x; A[o + 4] = y; A[o + 7] += S.dt; if (x * x + y * y < 1e-6) S.bOn[v] = 0; }
    S.bubbles = c; const lv = on * (1.25 - 0.8 * bab), br = 1 + 0.16 * lfo[4]; svf(S, 8, (820 - 430 * z) * pf, 0.6); svf(S, 9, (3300 - 900 * z) * pf, 0.5); svf(S, 10, (230 - 120 * z) * pf, 0.6);
    for (let m = 0; m < 3; m++) { const g = m === 0 ? lv * (0.045 + 0.15 * z) * br : m === 1 ? lv * (0.045 + 0.13 * z) * (1 + 0.15 * lfo[1]) : lv * 0.3 * z * z * br, l1 = m === 2 ? g : g * (1 - 0.18 * lfo[6]), r1 = m === 2 ? g : g * (1 + 0.18 * lfo[6]); band(S, 8 + m, nz, no, L, R, gs[8 + m], l1, gs[11 + m], r1, 32 + 4 * m); gs[8 + m] = l1; gs[11 + m] = r1; }
  }

  const TOP = 0.89; // the loudest sample that leaves (-1 dB)
  function render(S, outL, outR, n) { // n samples, a multiple of B. A soft limiter that looks one block ahead keeps the loudest crash under TOP
    const L = S.bl, R = S.br, D = S.look, Z = S.dc, rel = S.rel, att = S.att, dc = S.dcr;
    for (let o = 0; o < n; o += B) { block(S, L, R); const v0 = S.G.vol; let g = S.lg, pk = 0, z0 = Z[0], z1 = Z[1], z2 = Z[2], z3 = Z[3], top = 0;
      for (let j = 0; j < B; j++) { const l = v0 * L[j], r = v0 * R[j]; z0 = l - z1 + dc * z0; z1 = l; z2 = r - z3 + dc * z2; z3 = r; L[j] = z0; R[j] = z2; const a = z0 < 0 ? -z0 : z0, b = z2 < 0 ? -z2 : z2; if (a > top) top = a; if (b > top) top = b; } Z[0] = z0; Z[1] = z1; Z[2] = z2; Z[3] = z3;
      if (top <= TOP && S.hold > 0.9999 && g > 0.9999) { g = 1; S.hold = 1; for (let j = 0; j < B; j++) { const x = D[j], y = D[B + j]; D[j] = L[j]; D[B + j] = R[j]; outL[o + j] = x; outR[o + j] = y; } pk = S.lastTop; } // nothing to hold back: the block before leaves as it is
      else { let u = 1 - S.hold; const near = 1 - att, loud = top > TOP; for (let j = 0; j < B; j++) { const l = L[j], r = R[j]; u *= rel; if (loud) { const a = l < 0 ? -l : l, b = r < 0 ? -r : r, c = a > b ? a : b; if (c > TOP) { const n = 1 - TOP / c; if (n > u) u = n; } } g = near * g + att * (1 - u); let x = D[j] * g, y = D[B + j] * g; D[j] = l; D[B + j] = r; if (x > TOP) x = TOP; else if (x < -TOP) x = -TOP; if (y > TOP) y = TOP; else if (y < -TOP) y = -TOP; outL[o + j] = x; outR[o + j] = y; const v = x < 0 ? -x : x, w = y < 0 ? -y : y; if (v > pk) pk = v; if (w > pk) pk = w; } S.hold = 1 - u; } // u: how far it holds back
      S.lastTop = top; S.lg = g; if (g < S.cut) S.cut = g; S.peak = Math.max(pk, S.peak * S.kPeak); S.n += B; }
  }
  return { make: make, set: set, clock: clock, pack: pack, read: read, events: events, hush: hush, render: render, P0: P0, EV: EV, B: B, WORDS: WORDS, PAIR: PAIR, GROUPS: GROUPS, say: say, kit: { rnd: rnd, gauss: gauss, poisson: poisson, svf: svf, band: band, db: db, semi: semi, clamp: clamp, VO: VO, MIX: MIX, TN: TN_ } }; // kit: the parts that proc/wild.js and proc/arms.js share
})();
