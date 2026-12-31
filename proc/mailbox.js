// The first story scene (story/README.md): the post box beside the gravel road, with its flag up. The words are Tony's and Opus 4.6's (their scenes file of 2026-12-31, scene 1), word for word, with his changes to the talk about the flag. How it looks and what the crew does between the lines is Claude's.
// "It's a box. On a stick." A child's red post box at the valley's scale of a half: 0.58 m high beside a hamster of 7 cm. Its lock is the slider puzzle (proc/slider.js), and the picture on it is a letter.
// Charlotte climbs to the lock. It opens, the letters fall down to the others, and they carry them to the plane: PAPER squares for the store.
// The consultant's notes of the scene stay out of the game. The flag stays up.
var FBF = globalThis.FBF || (globalThis.FBF = {});
(function () {
  'use strict';
  const PAPER = 30, F = FBF, INK = [0.10, 0.09, 0.085], RED = [0.72, 0.16, 0.10], DEEP = [0.52, 0.10, 0.07], PALE = [0.83, 0.30, 0.20], DARK = [0.10, 0.05, 0.045], WOOD = [0.52, 0.36, 0.22], GRAIN = [0.34, 0.22, 0.13], FLAG = [0.93, 0.70, 0.20], BRASS = [0.80, 0.62, 0.26], BONE = [0.94, 0.91, 0.82], LINE = [0.35, 0.33, 0.36], SEAL = [0.70, 0.13, 0.09], GRASS = [0.36, 0.42, 0.20], SHADE = [0.055, 0.05, 0.045];
  const W = 0.052, FLOOR = 0.462, WALL = 0.050, Y0 = -0.115, Y1 = 0.115, N = 7; // half its width, its floor's height, how high its sides stand under the arch, its back and its door (m), and how many letters
  const LIE = [[-0.045, 0.125, 0.4], [0.055, 0.115, -0.7], [-0.140, 0.105, 1.2], [0.145, 0.120, 0.2], [0.000, 0.170, -0.2], [-0.085, 0.250, 0.9], [0.105, 0.255, -1.1]], AT = { chris: [-0.088, 0.180], pip: [0.088, 0.188], charlotte: [0.012, 0.245] }; // where the letters lie and where the crew stands, in the picture's frame
  const ease = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  const edge = (t) => { const a = Math.PI * t; return [W * Math.cos(a), FLOOR + WALL + W * Math.sin(a)]; }; // the arch, from its right foot (0) to its left one (1)
  const wide = (z) => (z <= FLOOR + WALL ? W : Math.sqrt(Math.max(0, W * W - (z - FLOOR - WALL) ** 2)));

  const does = {
    come: (q, K, now) => { for (const id in AT) { const p = K.pic(AT[id][0], AT[id][1], 0); K.send(id, [{ p: p }], K.pic(0.1 * AT[id][0], 0.04, 0.02)); if (now) { const M = K.S.cast.get(id); M.p = p.slice(); M.way = null; } } },
    climb: (q, K) => { const y = [K.S.P.y[0], K.S.P.y[1], 0]; K.send('charlotte', [{ p: K.box(0, 0.05, 0.002) }, { p: K.box(0, 0.022, 0.02), u: y }, { p: K.box(0, 0.022, FLOOR - 0.012), u: y }, { p: K.box(0, Y1, FLOOR - 0.006), u: [0, 0, -1] }, { p: K.box(0.026, Y1 + 0.008, FLOOR + 0.022), u: y }], { f: [0, 0, 1] }); for (const id of ['chris', 'pip']) K.S.cast.get(id).face = K.box(0, Y1, FLOOR); },
    puzzle: (q, K) => { const M = K.S.cast.get('charlotte'); M.works = true; F.slider.open({ say: 'Slide the pieces until the letter is whole.', picture: picture(), click: () => K.say('tick', K.box(0, Y1, FLOOR + 0.05)), done: () => { M.works = false; K.go(); } }); },
    open: (q, K) => { const u = [0, 0, 1]; q.want = 1; q.t = 0; q.fell = true; K.say('stop', K.box(0, Y1, FLOOR)); K.send('charlotte', [{ p: K.box(0.045, Y1 + 0.006, FLOOR + 0.06), u: [K.S.P.y[0], K.S.P.y[1], 0] }, { p: K.box(0, 0.07, FLOOR + WALL + W + 0.003), u: u }], K.box(0, 0.3, 0.2)); q.letters.forEach((l, i) => { l.t = -0.45 - 0.16 * i; l.st = 'falls'; }); },
    down: (q, K) => { const M = K.S.cast.get('charlotte'), y = [K.S.P.y[0], K.S.P.y[1], 0], a = K.pic(AT.charlotte[0], AT.charlotte[1], 0), top = K.box(0, Y1 + 0.02, FLOOR + WALL + W); K.send('charlotte', [{ p: top, u: [0, 0, 1] }], null); q.rope = { M: M, z: top[2], y: y, to: a }; },
    take: (q, K) => { q.letters.forEach((l, i) => { l.t = -0.2 * i; l.st = 'goes'; }); },
    leave: (q, K) => { q.want = 0; const m = K.plane(), o = K.S.P.o, a = Math.atan2(m[1] - o[1], m[0] - o[0]); let k = 0; for (const id of ['charlotte', 'chris', 'pip']) { const b = a + 0.12 * (k - 1), p = [o[0] + (1.1 + 0.07 * k) * Math.cos(b), o[1] + (1.1 + 0.07 * k) * Math.sin(b), 0]; K.send(id, [{ p: p }], m.slice()); k++; } }
  };
  const VIEWS = { wide: { at: [0, 0.02, 0.30], w: 0.265, up: 0.10 }, foot: { at: [0, 0.15, 0.16], w: 0.210, up: 0.20 }, lock: { at: [0, 0.10, 0.50], w: 0.135, up: 0.04 }, fall: { at: [0, 0.13, 0.18], w: 0.205, up: 0.22 }, flag: { at: [0, 0.10, 0.24], w: 0.215, up: 0.06 } };
  const BEATS = [
    { view: 'wide', tell: ['The post box had been standing there for some time.', 'This was not unusual. Post boxes are very good at standing.', 'It is, in a sense, all they do.', 'The flag was up, which in the language of post boxes means:', 'I have something for you.', 'Nobody had come to hear it say so.'], cue: [[7, 'come']] },
    { view: 'foot', walk: true, least: 0.6 },
    { talk: [['charlotte', "It's a box. On a stick."], ['pip', 'The flag is a signal. Up means there is something inside.'], ['chris', 'So open it.'], ['charlotte', 'It is not ours.'], ['chris', 'Nobody else is here.']] },
    { view: 'lock', do: 'climb', walk: true, least: 1 },
    { do: 'puzzle', puzzle: true, least: 0.5 },
    { mark: 'open', view: 'fall', do: 'open', least: 2.9 },
    { do: 'down', least: 1.6 },
    { view: 'foot', talk: [['pip', 'Paper. With marks.'], ['charlotte', 'Good weight. Better than ours.'], ['pip', 'The marks are all different. I think they are words.'], ['chris', 'Can we use the paper?'], ['charlotte', 'It is good paper.'], ['pip', 'Someone wrote these.'], ['chris', "And the someone walked off. So it's paper."]] },
    { least: 2.2 }, // her pause: "The pause is for the writer."
    { talk: [['charlotte', 'Take the paper.']] },
    { view: 'fall', do: 'take', least: 3.2 },
    { mark: 'flag', view: 'flag', talk: [['chris', 'Should we put the flag down?'], ['charlotte', 'Why?'], ['chris', 'Well, so people know.'], ['charlotte', 'Why? Do you want to put the flag down?'], ['chris', 'Not really. Seems a lot of work for nobody.']] }, // (Tony, 2026-12-31, 17:55 UTC: he asks, and the spider asks him back. 18:12: "Spider should say why, not who.")
    { least: 1.4 }, // and then he thinks of something
    { talk: [['chris', 'Well, should we leave something in?'], ['charlotte', 'Who for?'], ['pip', 'What did you have in mind?'], ['chris', "Nothing, just. Seems unfair if someone solved that puzzle and didn't even get good paper."]] },
    { view: 'wide', do: 'leave', over: true, tell: ['The post box stood in the sun and said nothing,', 'because that is also something post boxes are very good at.', 'The flag stayed up.', 'It had nowhere else to be.'], least: 6 }
  ];
  // what they say when they see it from afar [Claude's draft, to Tony's ask of 2026-12-31, 17:55 UTC]. Nobody says yet what it is: that is the scene's first line
  const SPOT = [['chris', "There's something red by the road."], ['pip', 'It stands very straight. Somebody put it there.'], ['charlotte', 'Do we need it?'], ['chris', "We don't know what it is."], ['charlotte', "Then we don't need it."], ['pip', 'We could go and see, and not need it up close.'], ['chris', 'Good plan. Land beside it.']];
  const AFTER = [
    [['chris', 'Do you think they all wrote to each other?'], ['charlotte', 'What?'], ['chris', 'The humans. Do you think they all had boxes?'], ['pip', 'The system would require a network.'], ['chris', 'A lot of boxes.'], ['pip', 'Millions, perhaps.']],
    [['chris', 'Millions of boxes and nobody to open them.']],
    [['charlotte', 'The paper is holding well.']]
  ];
  function make(mark) { const q = { door: 0, want: 0, t: 0, clock: 0, fell: false, paid: false, rope: null, letters: LIE.map((p, i) => ({ i: i, st: 'in', t: 0, p: [0, 0, 0], yaw: p[2], tip: 0, k: 1 })) }; if (mark === 'flag') { q.want = 1; q.door = 1.95; q.fell = q.paid = true; for (const l of q.letters) l.st = 'gone'; } return q; }
  function tick(q, dt, K) {
    q.clock += dt; const v = q.want ? 5.5 : 3; q.door += Math.max(-v * dt, Math.min(v * dt, 1.95 * q.want - q.door));
    const R = q.rope; if (R && R.M.way && !R.M.way.length) { const M = R.M; if (!M.hang) { M.hang = R.z; M.v = 0; } M.v = Math.min(0.55, M.v + 0.9 * dt); M.u = R.y; M.f = [0, 0, -1]; const z = Math.max(K.S.P.z + 0.012, M.p[2] - M.v * dt); M.p[2] = z; M.face = { f: [0, 0, -1] }; if (z <= K.S.P.z + 0.013) { M.hang = 0; M.u = [0, 0, 1]; M.f = [R.y[0], R.y[1], 0]; q.rope = null; K.send('charlotte', [{ p: R.to }], K.pic(0, 0.1, 0)); } } // she lets herself down on a thread
    for (const l of q.letters) { if (l.st === 'in' || l.st === 'lies' || l.st === 'gone') continue; const was = l.t; l.t += dt; if (l.t < 0) continue; const to = K.pic(LIE[l.i][0], LIE[l.i][1], 0.003 + 0.0016 * l.i);
      if (l.st === 'falls') { const a = K.box(0.012 * (l.i % 3 - 1), Y1 + 0.02, FLOOR + 0.02), T = 1.15, u = Math.min(1, l.t / T), sw = Math.sin(6.5 * u + l.i) * (1 - u); for (let c = 0; c < 2; c++) l.p[c] = a[c] + (to[c] - a[c]) * ease(1.15 * u) + 0.03 * sw * (c ? K.S.P.x[1] : K.S.P.x[0]); l.p[2] = a[2] + (to[2] - a[2]) * Math.pow(u, 1.7); l.tip = 0.9 * sw; l.yaw = LIE[l.i][2] + 2.2 * (1 - u); l.k = Math.min(1, 0.4 + 3 * u); if (u >= 1) { l.st = 'lies'; l.tip = 0; if (l.i % 2 === 0) K.say('leaf', l.p); } }
      else { const m = K.plane(), D = Math.hypot(m[0] - to[0], m[1] - to[1]), T = 0.9 + 0.05 * D, u = l.t / T, e = ease(u); if (was < 0) K.say('leaf', to); for (let c = 0; c < 3; c++) l.p[c] = to[c] + (m[c] - to[c]) * e; l.p[2] += 4 * (0.25 + 0.12 * D) * u * (1 - u); l.yaw += 5 * dt; l.tip = 0.5 * Math.sin(9 * u); if (u >= 1) { l.st = 'gone'; if (!q.paid && q.letters.every((o) => o.st === 'gone')) { q.paid = true; K.pay(PAPER); } } } } }

  // ---- The picture. g: a stroke in the world (proc/story.js)
  const A9 = [0, 0, 0], B9 = [0, 0, 0];
  function strokes(q, K, g) {
    const s = (x, y, z, r, X, Y, Z, R, c, m, far) => g(K.box(x, y, z, A9), r, K.box(X, Y, Z, B9), R, c, m, far), pen = (x, y, z, X, Y, Z, w, c, far) => s(x, y, z, w, X, Y, Z, w, c || INK, 1, far === undefined ? -0.012 : far);
    for (let i = 0; i < 4; i++) s(-0.018 - 0.004 * i, 0.012 * i - 0.018, 0.001, 0.0042, 0.075 - 0.012 * i, 0.012 * i - 0.022, 0.001, 0.0020, SHADE, 0.5, 0.003); // its shadow
    s(0, 0, -0.02, 0.0175, 0, 0, FLOOR - 0.008, 0.0165, INK, 1, 0.003); s(0, 0, -0.02, 0.0158, 0, 0, FLOOR - 0.008, 0.0148, WOOD, 6.1, -0.001); for (const [x, y, a, b] of [[-0.006, 0.012, 0.03, 0.20], [0.005, 0.013, 0.12, 0.33], [-0.002, 0.014, 0.27, 0.43], [0.012, 0.004, 0.05, 0.25], [-0.013, 0.003, 0.15, 0.4]]) s(x, y, a, 0.0011, x + 0.002, y, b, 0.0006, GRAIN, 1, -0.010); // the post
    for (let i = 0; i < 9; i++) { const a = 0.7 * i, x = 0.026 * Math.cos(a), y = 0.026 * Math.sin(a), h = 0.03 + 0.018 * ((i * 7) % 4) / 3; s(x, y, -0.004, 0.0022, x + 0.35 * h * Math.cos(a + 0.4), y + 0.35 * h * Math.sin(a + 0.4), h, 0.0005, GRASS, 1, -0.002); } // grass at its foot
    const M = 15, len = (x, z, r, c, m, far, a, b) => s(x, a === undefined ? Y0 + r : a, z, r, x, b === undefined ? Y1 - r : b, z, r, c, m, far);
    s(-W, 0, FLOOR - 0.006, 0.006, W, 0, FLOOR - 0.006, 0.006, GRAIN, 1, 0); // the board under it
    for (let i = 0; i <= 5; i++) for (const e of [-1, 1]) { const z = FLOOR + 0.006 + (WALL - 0.004) * i / 5; len(e * (W - 0.008), z, 0.0098, INK, 1, 0.012); len(e * (W - 0.008), z, 0.0085, e > 0 ? RED : DEEP, 1); } // its two sides
    for (let i = 0; i <= M; i++) { const [x, z] = edge(i / M), k = 1 - 0.155; len(k * x, FLOOR + WALL + k * (z - FLOOR - WALL), 0.0098, INK, 1, 0.012); len(k * x, FLOOR + WALL + k * (z - FLOOR - WALL), 0.0085, i > 3 && i < 8 ? PALE : i < 11 ? RED : DEEP, 1); } // its round top, lighter where the sky lies on it
    for (let i = 0; i < 9; i++) len(-W + 0.01 + (2 * W - 0.02) * i / 8, FLOOR + 0.006, 0.0068, DEEP, 1); // its floor
    for (const y of [Y0 + 0.004, Y1 - 0.004]) { let p = [W, FLOOR]; for (let i = 0; i <= 14; i++) { const n = edge(i / 14); pen(p[0], y, p[1], n[0], y, n[1], 0.0019); p = n; } pen(p[0], y, p[1], -W, y, FLOOR, 0.0019); pen(-W, y, FLOOR, W, y, FLOOR, 0.0019); } // ink round both ends
    for (let i = 0; i < 9; i++) { const z = FLOOR + 0.007 + (WALL + W - 0.012) * i / 8, w = Math.max(0.004, wide(z) - 0.007); s(-w, Y0 + 0.002, z, 0.0074, w, Y0 + 0.002, z, 0.0074, DEEP, 1); if (q.door > 0.02) s(-w, Y1 - 0.010, z, 0.0070, w, Y1 - 0.010, z, 0.0070, DARK, 1, -0.002); } // its back, and the dark inside while it is open
    // the door: it turns about its lower edge
    const c = Math.cos(q.door), n = Math.sin(q.door), D = (x, h, o) => [x, Y1 + 0.003 + h * n + (o || 0) * c, FLOOR + 0.003 + h * c - (o || 0) * n], d = (x, h, r, X, H, R, col, far, o) => { const a = D(x, h, o), b = D(X, H, o); s(a[0], a[1], a[2], r, b[0], b[1], b[2], R, col, 1, far); }, HI = WALL + W - 0.006;
    for (let i = 0; i < 11; i++) { const h = 0.004 + (HI - 0.006) * i / 10, w = Math.max(0.003, wide(FLOOR + 0.003 + h) - 0.005); d(-w, h, 0.0058, w, h, 0.0058, i > 8 ? PALE : RED, -0.002); } { let p = [W, 0]; for (let i = 0; i <= 14; i++) { const e = edge(i / 14), m = [e[0], e[1] - FLOOR - 0.003]; d(p[0], p[1], 0.0021, m[0], m[1], 0.0021, INK, -0.010, 0.002); p = m; } d(p[0], p[1], 0.0021, -W, 0, 0.0021, INK, -0.010, 0.002); d(-W, 0, 0.0021, W, 0, 0.0021, INK, -0.010, 0.002); }
    const L0 = 0.030, L = 0.0098; for (let i = -1; i <= 1; i++) d(-0.0165, L0 + 0.011 * i + 0.012, 0.0066, 0.0165, L0 + 0.011 * i + 0.012, 0.0066, DARK, -0.012, 0.004); for (let i = 0; i < 9; i++) { if (i === 5 && !q.fell) continue; const x = (i % 3 - 1) * L * 1.12, h = L0 + 0.012 + (Math.floor(i / 3) - 1) * L * 1.12; d(x - 0.0014, h, 0.0040, x + 0.0014, h, 0.0040, BRASS, -0.016, 0.005); } // its lock: nine small squares, one of them missing until it opens
    d(0, HI - 0.006, 0.0042, 0, HI + 0.004, 0.0042, INK, -0.008, 0.006); d(0, HI - 0.006, 0.0028, 0, HI + 0.004, 0.0028, BRASS, -0.012, 0.006); // the grip
    // the flag on its side, up
    const w = 0.02 * Math.sin(1.7 * q.clock), X = W + 0.006, T = FLOOR + WALL + 0.105; pen(X, 0.02, FLOOR + 0.030, X, 0.02 + 0.1 * w, T, 0.0036, INK, 0.001); pen(X, 0.02, FLOOR + 0.030, X, 0.02 + 0.1 * w, T, 0.0024, BRASS, -0.002); s(X, 0.02, FLOOR + 0.03, 0.0065, X, 0.02, FLOOR + 0.03, 0.0065, INK, 1, -0.004); s(X, 0.02, FLOOR + 0.03, 0.0045, X, 0.02, FLOOR + 0.03, 0.0045, BRASS, 1, -0.008);
    for (const pass of [0, 1]) for (let i = 0; i < 9; i++) { const z = T - 0.003 - 0.0052 * i, e = 0.062 + 0.003 * Math.sin(3.1 * q.clock + 0.3 * i); s(X, 0.022 + 0.1 * w, z, pass ? 0.0030 : 0.0050, X + 0.06 * w * (1 + i), 0.022 - e, z, pass ? 0.0030 : 0.0050, pass ? FLAG : INK, 1, pass ? -0.006 : 0.002); }
    for (const l of q.letters) if (l.st !== 'in' && l.st !== 'gone' && l.t >= 0) letter(g, l);
    for (const l of q.letters) if (l.st === 'lies') letter(g, l);
  }
  function letter(g, l) { // an envelope at l.p, turned by yaw on the ground and tipped, k times its size: its paper, its ink and its marks
    const k = l.k, a = [Math.cos(l.yaw), Math.sin(l.yaw), 0], t = Math.sin(l.tip), c = Math.cos(l.tip), b = [-a[1] * c, a[0] * c, t], n = [a[1] * t, -a[0] * t, c], H = 0.034 * k, V = 0.0215 * k, P = (u, v, o) => [0, 1, 2].map((i) => l.p[i] + u * H * a[i] + v * V * b[i] + (o || 0) * n[i]), ln = (u, v, U, W9, w, col, far) => g(P(u, v, 0.0008), w, P(U, W9, 0.0008), w, col, 1, far);
    for (let i = 0; i < 5; i++) { const v = -0.8 + 0.4 * i; g(P(-0.87, v), 0.0052 * k, P(0.87, v), 0.0052 * k, BONE, 1, 0); } for (const [u, v, U, W9] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) ln(u, v, U, W9, 0.0010, INK, -0.004);
    if (l.i % 2) { ln(-1, 1, 0, -0.1, 0.0008, INK, -0.005); ln(1, 1, 0, -0.1, 0.0008, INK, -0.005); g(P(0, -0.1, 0.001), 0.0042 * k, P(0, -0.1, 0.001), 0.0042 * k, SEAL, 1, -0.008); } // from behind: its flap and a seal
    else { for (let i = 0; i < 3; i++) ln(-0.45 + 0.1 * ((l.i + i) % 3), 0.15 - 0.42 * i, 0.25 + 0.14 * ((l.i * i) % 3), 0.15 - 0.42 * i + 0.05, 0.0007, LINE, -0.006); g(P(0.72, 0.6, 0.001), 0.0044 * k, P(0.76, 0.6, 0.001), 0.0044 * k, [[0.30, 0.45, 0.62], [0.62, 0.35, 0.25], [0.35, 0.50, 0.32]][l.i % 3], 1, -0.008); } // from ahead: its marks and a stamp
  }
  function picture() { // the letter on the lock, 300 by 300: the back of an envelope with a red seal, in the page's own brush
    const Q = F.quill, ln = (d, w, seed) => '<path d="' + Q.stroke(d, w, { seed: seed, thin: 0.42, land: 10, lift: 26, dry: 0.03, rough: 0.12 }) + '" fill="#1d1b18"/>'; return '<rect width="300" height="300" fill="#d9c9a4"/><path d="M22 58C100 54 200 55 279 57C281 120 280 190 278 246C200 249 100 249 23 246C20 190 20 120 22 58Z" fill="#fbf6e6"/><path d="M22 58C60 96 105 140 150 172C196 140 240 96 279 57C200 55 100 54 22 58Z" fill="#efe4c6"/>' + ln('M22 58C100 53 200 54 279 57C282 120 281 190 278 246C200 250 100 250 23 246C19 190 19 120 22 58', 8, 3) + ln('M24 60C62 98 106 142 150 174', 7, 5) + ln('M278 59C240 98 195 142 150 174', 7, 6) + ln('M25 244C54 218 84 192 112 166', 5, 7) + ln('M276 244C246 218 216 192 188 166', 5, 8) +
      '<path d="M150 134C176 133 190 148 189 170C189 192 174 205 151 205C127 205 112 191 112 169C112 147 126 134 150 134Z" fill="#a3271a"/><path d="M150 146C168 145 178 155 178 170C178 185 167 194 151 194C134 194 123 184 123 169C123 154 134 146 150 146Z" fill="#c43c28"/>' + ln('M136 158C140 166 145 175 151 183C156 174 161 166 166 157', 5, 9) + ln('M112 169C112 147 126 134 150 134C176 133 190 148 189 170C189 192 174 205 151 205C127 205 112 191 112 169', 4, 10); }
  F.story.add({ id: 'mailbox', lock: F.slider, cast: ['charlotte', 'chris', 'pip'], views: VIEWS, spot: SPOT, beats: BEATS, after: AFTER, does: does, make: make, tick: tick, strokes: strokes, picture: picture, PAPER: PAPER });
})();
