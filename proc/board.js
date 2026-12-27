// Who comes aboard, when, and where each one sits (spec 11.4). Chris, Charlotte (proc/crew.js) and Pip (proc/gunner.js) are there from the start. The others come one at a time.
// Tony, 2026-12-26, to "How should they come aboard?": "They come aboard when you land with 2 prior and a cab on, or one when you fly near trees/ground or land after encountering a bird."
// So there are two ways. A landing with two props or more and the cabin on brings some of them (BD.each). And once a bird has been there and left, the next flight near a tree or the ground, or the next landing, brings one.
// Their order is ORDER [Claude]. After Gerald's jump (proc/jump.js) a landing brings Lenny in his place, and after each of his jumps the next one. Remy is to come with the first Lenny (11.4). Each one leaps aboard and takes the first of his seats that stands. When it breaks he leaps to the next one. A new flight from home starts without them [Claude].
// They weigh nothing here (Tony, 2026-12-20: "no just weapons"), and they hold no guns yet: those are the weapons' work.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.board = (function () {
  'use strict';
  const BD = { each: 1, props: 2, air: 3, near: 1, high: 0.3, hop: 2.4, arc: 0.3, from: [0.42, 0.10, -0.24], turn: 9, say: 5 }; // Claude's numbers, but for the props (Tony's)
  // each: how many come at a landing on a plane with its cabin. props: how many props that takes. air: a landing counts after so long in the air (s). near: a tree counts as near when its crown reaches within this way of the plane's middle (m), and high: when it reaches up to so far under it (m). The ground is near under 1 m (the hamster's rule: PHYS.hamster.groundH)
  // hop: the speed of a leap (m/s), and arc: its height in shares of its length. from: where a leap aboard starts, out to the side, ahead of the seat and over it (m). turn: how fast one turns (1/s). say: how long the page says who came (s)
  const ORDER = ['gerald', 'harold', 'sister', 'ants', 'lenny'], NAMES = { gerald: 'Gerald', harold: 'Harold', sister: 'Sister', ants: 'The Hundred Ants', lenny: 'Lenny' }, SCALE = { gerald: 0.9, harold: 0.95, sister: 1, ants: 0.85, lenny: 0.9 }, BAD = 100, FOOT = 0.0024;
  // ---- the seats, from the first gun's window (proc/grow.js's pods), so they stand in the same windows as the guns do later. side: -1 the left windows, 1 the right ones. bay: 1 to 3, from the wing on. x, y: a place on the wing's top (m)
  const AT = { gerald: [{ side: -1, bay: 3 }, { x: -0.07, y: 0.055 }], harold: [{ side: 1, bay: 2 }, { x: 0.125, y: 0.055 }], ants: [{ side: 1, bay: 3 }, { x: -0.13, y: 0.055 }], lenny: [{ side: -1, bay: 3 }, { x: -0.07, y: 0.055 }], sister: [{ x: 0, y: 0.075, cab: true }, { x: 0.065, y: 0.055 }] };
  function make(St) {
    const P = St.pos, n = St.n, pod = (St.pods || []).find((q) => q.out < 0 && q.a >= 0 && q.b >= 0), joint = (x, y, z) => { for (let i = 0; i < n; i++) if (Math.abs(P[i * 4] - x) < 0.002 && Math.abs(P[i * 4 + 1] - y) < 0.002 && Math.abs(P[i * 4 + 2] - z) < 0.002) return i; return -1; }, seats = {};
    const stick = (a, b) => { for (let k = 0; k < St.nS; k++) if ((St.lnk[k * 4] === a && St.lnk[k * 4 + 1] === b) || (St.lnk[k * 4] === b && St.lnk[k * 4 + 1] === a)) return k; return -1; }, cabs = [];
    for (const id of ORDER) { seats[id] = []; for (const q of AT[id]) { if (!q.bay) { seats[id].push({ x: q.x, y: q.y, cab: !!q.cab }); continue; } if (!pod) continue; const X = P[pod.a * 4], y0 = P[pod.a * 4 + 1], z = P[pod.a * 4 + 2], dy = P[pod.b * 4 + 1] - y0; // (the pod is the left window's bay 2)
      for (const h of (St.hullX || [0]).slice(0, 2)) { const x = h + q.side * Math.abs(X), a = joint(x, y0 + (q.bay - 2) * dy, z), b = joint(x, y0 + (q.bay - 1) * dy, z), k = a >= 0 && b >= 0 ? stick(a, b) : -1; if (k < 0) continue; seats[id].push({ a: a, b: b, k: k, p: [x - q.side * 0.002, 0.5 * (P[a * 4 + 1] + P[b * 4 + 1]), z + FOOT], f: [0.93 * q.side, 0.36, 0], side: q.side }); cabs.push(k); } } }
    return { St: St, seats: seats, cabs: cabs, list: ORDER.map((id) => ({ id: id, on: false, seat: null, j: -1, p: [0, 0, 0], f: [0, 1, 0], want: [0, 1, 0], hop: null, clock: 0 })), ver: -1, air: 0, met: false, told: '', toldAt: -1e9, t: 0, nun: FBF.sister.make(), jump: FBF.jump.make(), lost: 0 };
  }
  const whole = (Sx, s) => Sx.on[s.a] === 1 && Sx.on[s.b] === 1 && (Sx.mrk[s.k] & BAD) === 0;
  const cabin = (B, Sx) => B.cabs.some((k) => Sx.on[B.St.lnk[k * 4]] === 1 && Sx.on[B.St.lnk[k * 4 + 1]] === 1 && (Sx.mrk[k] & BAD) === 0); // does a window of the cabin stand
  function top(W, Sx, x, y) { // the wing's joint nearest to a place, on its top (the same as Chris's rest)
    const St = W.St, P = St.pos; let b = -1, m = Infinity; for (let i = 0; i < St.n; i++) if (Sx.on[i] && St.wingJ[i]) { let up = true; for (const j of W.over[i]) if (Sx.on[j]) { up = false; break; } if (!up) continue; const d = Math.hypot(P[i * 4] - x, P[i * 4 + 1] - y); if (d < m) { m = d; b = i; } } return { j: b, d: m }; }
  function seat(W, B, Sx, id) { // the first seat that stands: { j, p, f }, or null when nothing is left to hold on to
    const P = B.St.pos, cab = cabin(B, Sx); for (const s of B.seats[id]) { if (s.k !== undefined) { if (whole(Sx, s)) return { j: s.a, p: s.p, f: s.f, side: s.side, s: s }; continue; } if (s.cab && !cab) continue; const q = top(W, Sx, s.x, s.y); if (q.j >= 0 && q.d < 0.045) return { j: q.j, p: [P[q.j * 4], P[q.j * 4 + 1], P[q.j * 4 + 2] + FOOT], f: [0, 1, 0], side: s.x < 0 ? -1 : 1, s: s }; }
    const j = FBF.crew.near(W, Sx, [0, 0.06, 0.04]); return j < 0 ? null : { j: j, p: [P[j * 4], P[j * 4 + 1], P[j * 4 + 2] + FOOT], f: [0, 1, 0], side: 1, s: null };
  }
  function leap(M, a, to) { const d = Math.hypot(to.p[0] - a[0], to.p[1] - a[1], to.p[2] - a[2]); M.hop = { a: a.slice(), t: 0, T: Math.max(0.3, d / BD.hop), d: d }; M.seat = to; M.j = to.j; }
  function come(W, B, Sx, n) { // the next n of them leap aboard
    for (const M of B.list) { if (n <= 0) break; if (M.on || (M.id === 'gerald' ? B.lost > 0 : M.id === 'lenny')) continue; /* (Gerald jumps once in a flight, and Lenny has his own way aboard: tick) */ if (!aboard1(W, B, Sx, M)) break; n--; }
  }
  function aboard1(W, B, Sx, M) { // one of them leaps aboard, if there is a place for him
    const to = seat(W, B, Sx, M.id); if (!to) return false; M.on = true; M.clock = 0; const F = BD.from; leap(M, [to.p[0] + to.side * F[0], to.p[1] + F[1], to.p[2] + F[2]], to); M.p = M.hop.a.slice(); M.f = [-to.side, 0, 0]; B.told = NAMES[M.id] + ' came aboard.'; B.toldAt = B.t; B.met = false; if (M.id === 'sister') B.nun = FBF.sister.make(); return true; }
  function tick(W, B, dt, first, Sx, X) { // a drawn frame, dt s of game time after the last one. X says what goes on: rest, does the plane stand on the ground; props, how many props pull; bird, is a bird here that is no crow; near, is a tree or the ground near; wind, the plane's speed (m/s)
    B.t += dt; if (X.bird) B.met = true; let down = false; if (!X.rest) B.air += dt; else { down = B.air > BD.air; B.air = 0; }
    const left = B.met && !X.bird; if (down && X.props >= BD.props && cabin(B, Sx)) come(W, B, Sx, BD.each); else if (left && (down || X.near)) come(W, B, Sx, 1);
    const last = B.list[ORDER.indexOf('lenny')]; if (down && B.lost > 0 && !last.on && !FBF.jump.lemming(B)) { const met = B.met; aboard1(W, B, Sx, last); B.met = met; } // build 284: "Then Lenny returns in his place." A new one at each landing after a jump
    const moved = B.ver !== Sx.ver, nun = B.list[ORDER.indexOf('sister')]; B.ver = Sx.ver; const out = FBF.sister.tick(W, B, nun, dt, first, Sx, X); // Sister away from her seat is proc/sister.js's
    const hero = FBF.jump.tick(W, B, dt, first, Sx, X); // and the lemming on his jump is proc/jump.js's
    for (const M of B.list) { if (!M.on) continue; M.clock += dt; if (moved || !M.seat) { const to = seat(W, B, Sx, M.id); if (!to) { M.j = -1; continue; } if (first || M.j < 0) { M.seat = to; M.j = to.j; M.p = to.p.slice(); M.f = to.f.slice(); M.hop = null; } else if ((out && M === nun) || M === hero) { M.seat = to; M.j = to.j; } else if (!M.seat || to.s !== M.seat.s || to.j !== M.seat.j) leap(M, M.p, to); }
      if ((out && M === nun) || M === hero) continue;
      if (M.hop) { const h = M.hop, q = M.seat.p; h.t += dt; const u = Math.min(1, h.t / h.T); for (let c = 0; c < 3; c++) M.p[c] = h.a[c] + u * (q[c] - h.a[c]); M.p[2] += 4 * BD.arc * h.d * u * (1 - u); M.want = u < 0.8 ? [q[0] - h.a[0], q[1] - h.a[1], 0] : M.seat.f; if (u >= 1) { M.hop = null; M.p = q.slice(); } } else M.want = M.seat.f;
      const l = Math.hypot(M.want[0], M.want[1]) || 1, g = first ? 1 : 1 - Math.exp(-BD.turn * dt), d = (M.f[0] * M.want[0] + M.f[1] * M.want[1]) / l; if (d < -0.98) { M.f[0] += 0.2 * M.want[1] / l; M.f[1] -= 0.2 * M.want[0] / l; } M.f[0] += g * (M.want[0] / l - M.f[0]); M.f[1] += g * (M.want[1] / l - M.f[1]); const m = Math.hypot(M.f[0], M.f[1]) || 1; M.f[0] /= m; M.f[1] /= m; }
  }
  function home(B) { for (const M of B.list) { M.on = false; M.seat = null; M.hop = null; M.j = -1; } B.met = false; B.air = 0; B.told = ''; B.ver = -1; B.nun = FBF.sister.make(); B.jump = FBF.jump.make(); B.lost = 0; }
  const aboard = (B) => B.list.filter((M) => M.on).map((M) => M.id), mask = (B) => B.list.reduce((a, M, i) => a + (M.on && !(FBF.jump.gone(B) && M === FBF.jump.lemming(B)) ? 1 << i : 0), 0); // (a lemming that falls is aboard no more)
  function put(B, m, met, lost) { B.list.forEach((M, i) => { M.on = ((m >> i) & 1) === 1; M.seat = null; M.j = -1; M.hop = null; }); B.met = !!met; B.ver = -1; B.nun = FBF.sister.make(); B.jump = FBF.jump.make(); B.lost = lost || 0; } // a saved flight's crew: each sits on his seat at once
  const line = (B) => (B.told && B.t - B.toldAt < BD.say ? ' ' + B.told : '');
  const O = [0, 0, 0], UP = [0, 0, 1], F3 = [0, 1, 0], Q = {};
  const LIVE = 1 / 15; // s: the ones who sit are drawn anew this often
  const PW = [0, 0, 0], FW = [0, 0, 0], UW = [0, 0, 0], EW = [0, 0, 0];
  function strokes(W, B, put9, look, E, kept) { // W: the crew, whose strokes these join. E, kept: the crew's own (proc/crew.js)
    const P = B.St.pos, N = B.nun, set = (j, p) => { for (let c = 0; c < 3; c++) { E[c] = W.eye[c] - P[j * 4 + c]; O[c] = p[c] - P[j * 4 + c]; } }, world = (p, f, u) => { FBF.crew.world(W, p, 0, UP, PW); FBF.crew.rot(W.turn, 1, f[0], f[1], f[2], FW); FBF.crew.rot(W.turn, 1, u[0], u[1], u[2], UW); }; // E: the eye in the plane's own frame (W.eye), and EW: in the world
    B.list.forEach((M, i) => { if (!M.on || M.j < 0) return; const nun = M.id === 'sister', hero = B.jump.job && M === FBF.jump.lemming(B), far = (nun && FBF.sister.away(B)) || hero, lit = !hero && B.jump.e && M.id === 'gerald'; set(M.j, M.p); if (lit) { const l = Math.hypot(E[0] - O[0], E[1] - O[1], E[2] - O[2]) || 1, v = [(E[0] - O[0]) / l, (E[1] - O[1]) / l, (E[2] - O[2]) / l], h = Math.hypot(v[0], v[1]) || 1; Q.a = 0.5 * M.clock; Q.t = M.clock; FBF.crewlook.draw('rays', look, W, put9, M.j, [O[0] - 0.02 * v[0], O[1] - 0.02 * v[1], O[2] + 0.018 - 0.02 * v[2]], v, [-v[0] * v[2] / h, -v[1] * v[2] / h, h], 1, E, Q); } // the light on Gerald at a critical moment, behind him as the eye sees him
      kept(W, 40 + i, M.hop || (nun && N.job) || hero || lit ? 0 : LIVE, M.j + M.p[0] + M.p[1] + 10 * M.f[0] + (nun && N.veil.on ? 5000 : 0) + (nun ? 9000 * N.tool : 0), look, () => { Q.t = M.clock; Q.veil = 0; Q.tool = 0; Q.sheet = 0; Q.u = 0; Q.yaw = 0; Q.act = M.hop ? 'pose' : Math.sin(0.23 * M.clock + 1.9 * M.p[0] * 40) > 0.55 ? 'pose' : 'rest'; Q.v = Math.max(0, B.lost - 1); if (nun) FBF.sister.pose(B, M, Q); else if (hero || lit) FBF.jump.pose(B, M, Q);
      if (far) { const k = Q.act === 'leap' || Q.act === 'reach' || Q.act === 'raise' ? 0.5 : Q.act === 'fall' ? Q.turn : 0; world(M.p, k ? [Math.cos(k) * M.f[0], Math.cos(k) * M.f[1], -Math.sin(k)] : M.f, k ? [Math.sin(k) * M.f[0], Math.sin(k) * M.f[1], Math.cos(k)] : UP); FBF.crewlook.draw(M.id, look, W, put9, -1, PW, FW, UW, SCALE[M.id], W.far, Q); } // away from the plane she stands in the world, so no joint's own turn moves her
      else FBF.crewlook.draw(M.id, look, W, put9, M.j, O, M.f, UP, SCALE[M.id], E, Q); }); });
    const y = N.veil.fly; if (y) { set(y.j, y.p); Q.a = 7 * y.t; FBF.crewlook.draw('veil', look, W, put9, y.j, O, F3, UP, 1, E, Q); }
    for (const q of N.feet) { world(q.p, [0, Math.cos(q.a), Math.sin(q.a)], [0, -Math.sin(q.a), Math.cos(q.a)]); FBF.crewlook.draw('foot', look, W, put9, -1, PW, FW, UW, q.s, W.far, Q); }
  }
  return { BD: BD, ORDER: ORDER, NAMES: NAMES, make: make, tick: tick, home: home, aboard: aboard, mask: mask, put: put, line: line, strokes: strokes, cabin: cabin, seat: seat };
})();
