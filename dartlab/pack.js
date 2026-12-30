// The other opening, before every later flight (docs/FBF_spec.md, 4.2). Tony, 2026-12-25: "The next time, the spider is excitedly packing a tightly folded upright dart, right side up thos time, like she's loading the car. "It's time, it's time! I must find them."" And 2026-12-30: "Then do the alternative opening that's pretty close to what you have now."
// The dart stands folded and upright. Her things lie in the grass behind it. She runs up a thread, pulls the chair, the pot and the bed up after her, jumps on the bed until it goes down into the crack, and ties it all down. Then she waits for the wind, and it comes.
// Whom she must find, the game never says (Tony: "Keep it a mystery"). Her other lines are Claude's drafts.
// A place here is [x to the right, y to the nose, z up] in mm in the dart's own frame, so the wings slope up to the tail as they do on the sheet.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.pack = (function () {
  'use strict';
  const PLAY = FBF.play, H = FBF.house, sm = PLAY.sm, mix = PLAY.mix, unit = H.unit, cross = H.cross, GROUND = -24.5, SIZE = 0.62, FIRST = [[90, -430, 104], [0, -60, 34]];
  const top = (x, y) => 35.8 - 0.1984 * (y + 142.8) + 0.093 * Math.max(0, Math.abs(x) - 4); // the wings' upper side at (x, y)
  const BEATS = [ // see play.js
    { id: 'title', wait: 6.0, after: 0, glide: 1, eye: (b) => [[90 - 2 * b, -430 + 4 * b, 104 - 2 * b], [0, -60, 34]] },
    { id: 'time', wait: 1.4, say: 'It\'s time, it\'s time! I must find them.', after: 0.7, glide: 2.2, eye: (b) => [[40 - b, -318 + 3 * b, 62], [0, -130, 14]] },
    { id: 'chair', wait: 1.5, say: 'The chair goes first. They will want to sit down.', after: 0.7, glide: 1.8, eye: (b) => [[36 - b, -300 + 2 * b, 66], [-1, -118, 27]] },
    { id: 'pot', wait: 1.5, say: 'Two cups, and I washed both.', after: 0.7, glide: 1.8, eye: (b) => [[24, -262 + 2 * b, 66], [1, -90, 32]] },
    { id: 'bed', wait: 1.9, say: 'It does not fit. It will fit.', after: 1.9, glide: 1.8, eye: (b) => [[26, -268 + 2 * b, 64], [0, -122, 34]] },
    { id: 'tie', wait: 1.7, say: 'Last time the wind did not ask. This time I am ready first.', after: 0.6, glide: 2.0, eye: (b) => [[36 - b, -250 + 3 * b, 88], [0, -92, 28]] },
    { id: 'well', wait: 2.6, say: 'Well?', after: 1.5, glide: 2.6, eye: (b) => [[20 - 0.6 * b, -104 + b, 62], [-2, 34, 17]] },
    { id: 'wind', wait: 1.5, say: 'There you are.', after: 0.4, glide: 2.0, eye: (b) => [[18, -106, 63], [-2, 34, 17]] },
    { id: 'go', wait: 9, after: 9, glide: 1, eye: () => [[18, -106, 63], [-2, 34, 17]] }];
  // Her things: where each lies in the grass, where it rides on the dart, and how deep it goes into the crack when she ties it down
  const LOAD = [{ id: 'chair', a: [-24, -196, GROUND], b: [0, -96], deep: 16 }, { id: 'pot', a: [3, -206, GROUND], b: [0, -64], deep: 9 }, { id: 'bed', a: [28, -190, GROUND], b: [0, -126], deep: 9 }];
  function start(Z) { // the dart that lies ready is the one that she packs
    const G = Z.G, L = G.lift; G.mode = 'home'; const A = Z.home = { pack: true, t: 0, R: Array.from(G.S.R), p: L.p.slice(), me: [16, -218, GROUND], f: [0, 1, 0], act: 'sit', ph: 0, gust: 0, hop: 0, play: PLAY.make(BEATS), first: FIRST, up: [0, 0, 1], load: LOAD.map(() => ({ u: 0 })), ties: 0 }; A.up = [A.R[2], A.R[5], A.R[8]]; Z.look.away = true; return A;
  }
  const world = (A, p) => { const R = A.R; return [0, 1, 2].map((c) => A.p[c] + 0.001 * (R[3 * c] * p[0] + R[3 * c + 1] * p[1] + R[3 * c + 2] * p[2])); };
  const seat = (G) => { const X = G.S.X, i = 3 * G.C.at; return [1000 * X[i], 1000 * X[i + 1], 1000 * X[i + 2]]; };
  const ramp = [[13, -200, GROUND], [9, -146, 37]]; // the thread that she runs up
  function step(Z, dt) {
    const A = Z.home, G = Z.G, P = A.play; PLAY.step(P, dt); const id = PLAY.id(P), b = P.b, turn = (f, k) => { const q = 1 - Math.exp(-dt / (k || 0.10)); A.f = unit(mix(A.f, f, q)); }, go = (to, v) => { const d = [0, 1, 2].map((c) => to[c] - A.me[c]), l = Math.hypot(d[0], d[1], d[2]), s = v * dt; if (l < 0.7) { A.act = 'sit'; return true; } const n = Math.min(s, l); for (let c = 0; c < 3; c++) A.me[c] += d[c] / l * n; turn([d[0] / l, d[1] / l, d[2] / l]); A.ph += n / 3.1; A.act = 'walk'; return false; }, on = (x, y) => [x, y, top(x, y)], leap = (p) => { const d = p.map((v, c) => v - A.me[c]), l = Math.hypot(d[0], d[1], d[2]), n = Math.min(1, 260 * dt / (l || 1)); A.me = A.me.map((v, c) => v + d[c] * n); }; // (she never moves faster than a leap)
    if (id === 'wind' && !A.blew) { A.blew = true; FBF.hoot.blow(3.4, 0.6); } A.gust = id === 'wind' ? sm(0.6, 2.6, b) : id === 'go' ? 1 : 0; A.hop = 0; const pull = (i, t0) => { A.load[i].u = Math.max(A.load[i].u, sm(t0, t0 + 1.5, b)); if (b > t0 && b < t0 + 1.5) { A.act = 'work'; turn(unit([LOAD[i].a[0] - A.me[0], LOAD[i].a[1] - A.me[1], 0])); } };
    if (id !== 'title' && id !== 'time') A.climbed = true; if (A.climbed) LOAD.forEach((_, i) => { if (P.i > i + 2) A.load[i].u = 1; }); if (P.i > 5) A.ties = 1; if (P.i > 4) A.sunk = 1; // (after a tap, what she did is done)
    if (id === 'title') { const y = -214, x = 26 * Math.sin(1.35 * A.t); const v = Math.cos(1.35 * A.t); A.me = [x, y - 6, GROUND]; A.f = [Math.sign(v) || 1, 0.15, 0]; A.act = Math.abs(v) > 0.15 ? 'walk' : 'sit'; A.ph += Math.abs(v) * 26 * 1.35 * dt / 3.1; } // up and down before her things: she cannot sit still
    else if (id === 'time') { if (!A.at) { if (go(ramp[0], 110)) A.at = 1; } else if (A.at === 1) { if (go(ramp[1], 75)) A.at = 2; } else if (go(on(9, -132), 60)) turn([0, -1, 0]); }
    else if (id === 'chair') { if (go(on(16, -112), 90)) turn([-0.6, -0.8, 0]); pull(0, 0.7); }
    else if (id === 'pot') { if (go(on(15, -84), 90)) turn([0, -1, 0]); pull(1, 0.6); if (b > 2.6) turn([-0.9, 0.4, 0]); }
    else if (id === 'bed') { if (b < 2.3) { if (go(on(17, -112), 90)) turn([0.4, -0.9, 0]); pull(2, 0.5); } else { const q = (b - 2.3) / 0.62, n = Math.floor(q), u = q - n; if (n < 4) { leap([3 * Math.sin(n * 2), -126, top(0, -126) + 9 - 2.6 * Math.min(4, n + sm(0.8, 1, u)) + 17 * 4 * u * (1 - u)]); A.act = 'sit'; turn([0.2, 1, 0]); A.sunk = Math.max(A.sunk || 0, Math.min(1, (n + sm(0.86, 1, u)) / 4)); } else { A.sunk = 1; if (go(on(12, -112), 90)) turn([-0.7, -0.7, 0]); } } }
    else if (id === 'tie') { const y = -132 + 78 * sm(0.2, 3.4, b), x = 15 * Math.cos(5.2 * b); A.ties = Math.max(A.ties, sm(0.2, 3.4, b)); if (b < 3.4) { const d = [x - A.me[0], y - A.me[1]]; leap(on(x, y)); turn([d[0], d[1], 0], 0.08); A.act = 'walk'; A.ph += Math.hypot(d[0], d[1]) / 3.1; } else if (go(on(-9, -30), 80)) turn([0, 1, 0]); }
    else { const s = seat(G); if (go(s, id === 'well' ? 70 : 120)) { const q = id === 'well' ? (b < 3.4 ? [0.15 * Math.sin(2 * b), 1, 0] : [0.5, -0.85, 0]) : b < 1.1 && id === 'wind' ? [0.45, -0.9, 0] : [0, 1, 0]; turn(q, 0.16); } }
    if (id === 'go') { G.lift.t = 0; G.mode = 'lift'; Z.home = null; Z.look.away = false; FBF.hoot.blow(3.2, 1); }
  }
  function me(A) { // where she is, in the world
    const R = A.R, d = (v) => [0, 1, 2].map((c) => R[3 * c] * v[0] + R[3 * c + 1] * v[1] + R[3 * c + 2] * v[2]), on = A.me[2] > GROUND + 3, tilt = on ? unit([0, 0.195, 1]) : [0, 0, 1], k = A.f[0] * tilt[0] + A.f[1] * tilt[1] + A.f[2] * tilt[2], f = unit(A.f.map((v, i) => v - k * tilt[i])); return { o: world(A, A.me), f: d(f), n: d(tilt), s: SIZE };
  }
  function draw(D, Z, dark, ink, stroke, putter) {
    const A = Z.home, G = Z.G, t = A.t, g = A.gust, id = PLAY.id(A.play), b = A.play.b, T = FBF.things, W0 = (p) => world(A, p), K0 = T.kit(D, W0, dark, ink, 1), C = K0.H, who = me(A), her = () => FBF.crewlook.draw('charlotte', 0, null, putter, -1, who.o, who.f, who.n, who.s, D.eye, { act: A.act, ph: A.ph, t: 0.7 * t }), L = [], sin = Math.sin, cos = Math.cos, PI = Math.PI;
    const deep = [A.ties, A.ties, A.sunk || 0]; H.shadow(D, Z, dark); grass(D, A, dark, ink, t, g);
    if (id === 'title' || id === 'time' || id === 'chair') K0.thin([ramp[0], mix(ramp[0], ramp[1], 0.5).map((v, i) => i === 2 ? v - 2 : v), ramp[1]], 0.85 * (id === 'chair' ? 1 - sm(0, 0.8, b) : 1), 1.2); // the thread to the wing
    LOAD.forEach((q, i) => { const u = A.load[i].u, B = [q.b[0], q.b[1], top(0, q.b[1]) + 0.4 - q.deep * deep[i]], c = [0, 1, 2].map((e) => q.a[e] + (B[e] - q.a[e]) * u + (e === 2 ? 34 * sin(PI * Math.min(1, u)) * (u < 1 ? 1 : 0) : 0)), sw = u > 0 && u < 1 ? 0.35 * sin(7 * t) * sin(PI * u) : 0, tip = u * 0.195, P = (x, y, z) => { const x1 = x * cos(sw) - z * sin(sw), z1 = z * cos(sw) + x * sin(sw); return [c[0] + x1, c[1] + y, c[2] + z1 - tip * y]; }, KW = T.kit(D, (p) => W0(P(p[0], p[1], p[2])), dark, ink, 1), hold = q.id === 'chair' ? 20 : q.id === 'pot' ? 9 : 8;
      L.push([c[1], () => { if (u > 0 && u < 1) { const m = A.me.slice(); m[2] += 3; const e = P(0, 0, hold); K0.thin(Array.from({ length: 7 }, (_, k) => { const s = k / 6, p = mix(m, e, s); p[2] -= 3 * sin(PI * s) * (1 - sin(PI * u)); return p; }), 0.95, 1.3); } // she pulls it up on a thread
        if (u < 0.02) K0.wet([[c[0] - 10, c[1], GROUND + 0.3], [c[0], c[1] - 1, GROUND + 0.3], [c[0] + 11, c[1], GROUND + 0.3]], 3.2, C.gray, 0.22, { kind: FBF.ink.SOFT });
        if (q.id === 'chair') { const a = 0.12 * sin(6 * t) * (u < 1 ? 1 : 0), R = 26; KW.chair((s, f, z) => { const y = f * cos(a) - (z - R) * sin(a), h = R + (z - R) * cos(a) + f * sin(a); return [s, y - R * a, Math.max(0.4, h)]; }); }
        else if (q.id === 'pot') { KW.pot([0, 0, 1.8], 0.6, 0, t, false); KW.cup([-1.9, 0.6, 5.0], 0); KW.cup([1.9, -0.6, 5.2], 1); }
        else { // the bed, rolled up with two ties. It comes up across the crack and she turns it along it
          const y = sm(0.05, 0.9, u) * 1.5708, cs = cos(y), sn = sin(y), F = (l, r, z) => [l * cs - r * sn, l * sn + r * cs, z], fat = 4.2 - 0.9 * (A.sunk || 0), hoop = (e, r, n) => Array.from({ length: n }, (_, k) => { const a = 2 * PI * k / n; return F(e, r * cos(a), fat + r * sin(a)); }), drum = (e, f, o) => KW.shape(hoop(e, fat, 12).concat(hoop(f, fat, 12)), o);
          drum(-13, 13, { wash: C.gray, deep: 0.30, low: 1, w: 0.06, most: 2.6, seed: 5 }); for (const [e, h] of [[-8.6, C.blue], [-3.4, C.red], [2.6, C.blue], [7.8, C.red]]) KW.wet(Array.from({ length: 7 }, (_, k) => { const a = -0.35 * PI + 1.7 * PI * k / 6 - 0.15 * PI; return F(e, -fat * 1.01 * cos(a), fat + fat * 1.01 * sin(a)); }), 0.85, h, 0.72, { most: 6, back: -0.0045 }); for (const e of [-13, 13]) { KW.shape(hoop(e, fat, 14), { wash: C.gray, deep: 0.25, low: 0.8, w: 0.06, most: 1.8 }); KW.thin(Array.from({ length: 16 }, (_, k) => { const a = 0.75 * k, r = fat * (0.10 + 0.052 * k); return F(e * 1.01, r * cos(a), fat + r * sin(a)); }), 0.85, 1.3); } for (const e of [-6, 6]) KW.stroke(hoop(e, fat + 0.4, 12).concat([hoop(e, fat + 0.4, 12)[0]]), 0.24, C.brown, { most: 2.0, back: -0.0048 }); } }]); });
    if (A.ties > 0) L.push([-140, () => { const n = 7; for (let i = 0; i < n * A.ties; i++) { const y0 = -140 + 13 * i, y1 = y0 + 11, sd = i % 2 ? 1 : -1, z = (x, y) => top(x, y) + 0.6, hump = (y) => { let h = 0; LOAD.forEach((q, j) => { const tall = [17, 9, 7][j] - q.deep * deep[j], w = [9, 7, 13][j]; const s = Math.max(0, 1 - Math.pow((y - q.b[1]) / w, 2)); h = Math.max(h, tall * s); }); return Math.max(0, h); }, m = Math.min(1, n * A.ties - i), P = [[sd * 21, y0, z(21, y0)]]; for (let k = 1; k <= 8; k++) { const s = k / 8 * m, x = sd * 21 * (1 - 2 * s), y = y0 + (y1 - y0) * s; P.push([x, y, z(x, y) + (hump(y) + 0.8) * Math.exp(-Math.pow(x / 8, 2))]); } K0.thin(P, 0.95, 1.6); if (m >= 1) K0.drop(P[8], 0.9, { wash: C.blue, deep: 0.3 }); } }]); // her threads over the load, from wing to wing
    L.push([A.me[1] - (id === 'bed' && b > 2.3 ? 12 : 0), her]); L.sort((p, q) => q[0] - p[0]); for (const q of L) q[1](); T.petals(D, (p) => W0([p[0], p[1] - 150, p[2] + GROUND]), dark, t, g);
    if (id === 'wind') H.wind(D, { p: A.p }, Z, dark, stroke, b - 0.9, g, (p) => W0([p[0], p[1] - 145, p[2] + GROUND + 14]));
  }
  function grass(D, A, dark, ink, t, g) { // tall blades beside the dart, and stones and clover on the ground where her things lie
    const T = FBF.things, s0 = T.seed, W = (p) => world(A, p), W1 = (p) => world(A, [p[0], p[1], p[2] + GROUND]);
    for (let i = 0; i < 12; i++) T.stone(D, W1, 170 * (s0(i, 41) - 0.5), -268 + 60 * s0(i, 42) - 20 * (i % 2), 1.0 + 2.2 * s0(i, 43), 1.3 + 1.2 * s0(i, 44), dark, ink, i);
    for (let i = 0; i < 8; i++) { const sd = i % 2 ? 1 : -1; T.clover(D, W1, sd * (52 + 34 * s0(i, 51)), -250 + 70 * s0(i, 52), 0, (7 + 6 * s0(i, 53)) * (1 - 0.3 * g), 6 * g, dark, ink, i); } T.fallen(D, (p) => W1([1.6 * p[0], p[1] - 160, p[2]]), dark, t, g);
    const O = Array.from({ length: 46 }, (_, i) => i).sort((a, b) => s0(b, 32) - s0(a, 32)); for (const i of O) { const sd = i % 2 ? 1 : -1, x = sd * (74 + 70 * s0(i, 31)), y = -250 + 330 * s0(i, 32), h = 18 + 60 * s0(i, 33), th = 0.55 + 0.8 * s0(i, 34), e = 0.1 + 0.5 * s0(i, 35), P = Array.from({ length: 6 }, (_, k) => { const v = k / 5, l = sd * e + 0.05 * Math.sin(1.3 * t + i), m = g * (0.75 + 0.2 * Math.sin(10 * t + 9 * s0(i, 36))); return W([x + h * l * v * v, y + h * m * v * v, GROUND + h * (v - 0.22 * e * v * v * v) * (1 - 0.3 * m * v)]); }); T.blade(D, P, 0.001 * th, dark, ink, i, true); }
  }
  return { BEATS: BEATS, LOAD: LOAD, start: start, step: step, world: world, me: me, draw: draw, top: top };
})();
