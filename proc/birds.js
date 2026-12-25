// The birds of a flight (build 237; spec 12): when they come, how they fly, what they bite, and how they leave. The page runs them in the frame's own game time, so they slow down with everything else.
// What a bird does to the plane goes through the input log alone: its hold on a part (kind 20: particle/frame.wgsl's gripJ), the part that it carries off (kind 8) and the crow's trade (kind 21). So a replay needs no bird.
// Tony's rules: "birds do damage to the plane (biting sticks and paper, or dropping rocks, or divebombing)" (2026-12-21). A bite is "hard and fast". They leave "down the river path", because "That way they pull you forward." A bird that is knocked off circles back, and only a beaten one leaves.
// and (2026-12-25) a bird is cut paper outside our drawing and strokes inside: what touches something of ours turns, "just the individual feather, etc."; "It turns back into cutouts if you land or get really far away. It doesn't heal."; "They're a little slower in our drawing."; what a bird has the most of makes it strong, and what it has the least of makes it weak.
// Claude's picks for now, each easy to flip (PICKS): the first bites go for a wing tip and the later ones for the tail; the merlin flies ahead with the piece and drops it when it is hit; the crow lands beside a parked plane; birds come after a minute in the air at any height.
// A bird's strength follows from its strokes (body): its wings lift and drive it, its tail turns it, its body is its weight, its legs hold on. A lost stroke is lost lift, so a merlin whose wings no longer carry it well flees, and one whose wings do not carry it at all falls. No table says so.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.birds = (function () {
  'use strict';
  const F = FBF, BD = F.bird, PART = BD.PART, G = 9.81;
  const PICKS = { tailFrom: 3, carries: true, height: 0 }; // the calls that Tony did not make yet: 1 the pass from which it goes for the tail (1: from the first, as build 94), 2 does it fly off with the piece, 5 the height over the ground (m) that the first minute counts from
  const N = { // Claude's numbers, for play feel. The sizes, the speeds, the turn, the warning and the passes are build 94's
    first: 60, gap: 50, stay: 28, // s in the air before the first bird, and between two visits; how long a bird waits for a plane that rests
    merlin: { span: 0.9, kg: 0.675, cruise: 14, dash: 24, turn: 3.2, passes: 4 }, crow: { span: 0.3, kg: 0.0675, cruise: 9, dash: 12, turn: 5 },
    look: 4.2, ready: 0.9, tell: 1.5, lock: 0.5, tug: 0.75, yank: 8, carry: 2.8, // s: it circles, it takes its station, it warns, with its line locked for the last of it, it tugs; steps of the yank; s with the piece
    load: 0.04, pull: 3, neck: 3, reach: 0.09, near: 0.45, // the tug's share of the plane's weight; the beak's most pull in weights of the bird; its neck's speed in a yank (m/s) and its reach (m); how far the plane may be off the locked line (m)
    turnIn: 0.25, drag: 0.38, far: 40, gone: 110, // s in which the change runs from the beak over the whole bird; how much more drag strokes have than cut paper (all of it: 15% slower); m: it is a cutout again; m: it is gone
    lift: 4.5, weak: 1.3 }; // the most lift of a whole bird in weights; under this much it flees
  const VAL = { bands: 35, sticks: 7, paper: 5 }, CUT = 1.25; // the crow's prices: one average pickup of each kind is worth the same (proc/pickups.js), so 1 band = 5 sticks = 7 squares; it wants a quarter more than it gives
  const add = (o, a, k) => { o[0] += a[0] * k; o[1] += a[1] * k; o[2] += a[2] * k; return o; }, len = (a) => Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]), sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const unit = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, bits = (m) => { let n = 0; for (; m; m &= m - 1) n++; return n; };

  function make() { return { list: [], bits: [], air: 0, wait: N.first, visits: 0, ids: 0, look: -1, held: -1, grip: -1, battle: false, deal: null }; } // list: the birds; bits: what falls (scraps of cut paper, a dropped piece); air: s in the air since the start; wait: s until the next visit; look: the step after which the page reads the marks (-1: none); held: the part that the log holds a beak on, and grip: that part until the bird knows if it came off (-1: none; the spider leaves it alone); deal: the trade that is open
  const S = make();
  function reset() { S.list.length = 0; S.bits.length = 0; S.air = 0; S.wait = N.first; S.visits = 0; S.look = -1; S.held = -1; S.grip = -1; S.deal = null; song(false); }
  function song(on) { if (S.battle !== on) { S.battle = on; F.music.birds(on); } }

  const allOf = (m) => { let a = (1 << PART.head) | (1 << PART.body) | (1 << PART.legL) | (1 << PART.legR); for (let i = 0; i < m.wing; i++) a |= (1 << (PART.left + i)) | (1 << (PART.right + i)); for (let i = 0; i < m.tail; i++) a |= 1 << (PART.tail + i); return a; }; // the parts that a bird of this mix has
  function born(kind, seed) { const K = N[kind], m = BD.roll(kind, seed), b = { id: ++S.ids, kind: kind, seed: seed, mix: m, all: allOf(m), ink: 0, lost: 0, hits: 0, turning: [], K: K, st: 'in', t: 0, pass: 0, p: [0, 0, 0], v: [0, 0, 0], a: [0, 0, 0], R: [1, 0, 0, 0, 1, 0, 0, 0, 1], fw: [0, 1, 0], up: [0, 0, 1], ph: seed * 0.7, beat: 5, amp: 0.5, spread: 1, fan: 0.3, legs: 0, nod: 0, look: 0, open: 0, th: 0, side: seed & 1 ? 1 : -1, hold: null, has: null, aim: null, limp: 0, gone: false }; body(b); S.list.push(b); return b; }
  function body(b) { // what a bird can do now, from the strokes that it still has. A whole bird of its kind's own mix has the kind's own numbers
    const o = BD.own(b.kind), m = b.mix, left = b.all & ~b.lost, w = bits(left & 0xffff) / (2 * o.wing), t = bits((left >> PART.tail) & 255) / o.tail, ink = bits(b.ink & left) / Math.max(1, bits(left)), kg = 0.6 + 0.4 * m.body / o.body; // the wings' lift and the tail's turn against the kind's own; how much of it is strokes; its weight
    const v = Math.sqrt(w / ((0.7 + 0.3 * m.body / o.body) * (1 + N.drag * ink))); // the speed at which its wings' push meets its drag
    b.kg = b.K.kg * kg; b.w = w; b.cruise = b.K.cruise * v; b.dash = b.K.dash * v; b.lift = N.lift * w / kg; b.turn = b.K.turn * (0.35 + 0.65 * t); b.neck = N.reach * (0.4 + 0.6 * m.legs / o.legs) * (bits((left >> PART.legR) & 3) ? 1 : 0.5); b.pull = N.pull * b.kg * G; return b; }

  function turnPart(b, i) { // a part of the bird touches something of our drawing: its cut paper tears off in a few scraps, and strokes stand in its place
    if ((b.ink | b.lost) & (1 << i)) return; b.ink |= 1 << i; body(b); if (S.bits.length > 32) return; const at = i < 24 ? add(b.p.slice(), b.R.slice(0, 3), (i < PART.left ? 0.3 : i < PART.tail ? -0.3 : 0) * b.K.span) : b.p; scrap(b, at); scrap(b, at); scrap(b, at); }
  function scrap(b, at) { const r = () => Math.random() - 0.5, s = (0.009 + 0.008 * Math.random()) * b.K.span; /* 1.6 to 3 cm long for a merlin: far smaller than a paper square of the plane (48 mm), so none reads as a square that broke off (build 237's first pack had 6 cm) */ S.bits.push({ p: [at[0] + 0.1 * r(), at[1] + 0.1 * r(), at[2] + 0.1 * r()], v: [b.v[0] * 0.5 + 2 * r(), b.v[1] * 0.5 + 2 * r(), 0.6 + 1.6 * r()], n: unit([r(), r(), r()]), spin: 14 * r(), a: 0, t: 0, life: 0.9, s: s, wide: 0.7 + 0.6 * Math.random(), col: Math.random() < 0.6 ? [250, 244, 230] : BD.LOOKS[b.kind].col.wing, down: 3 }); } // (looks alone: nothing of the flight follows from these dice)
  function touchAll(b, order) { b.turning = order.filter((e) => !((b.ink | b.lost) & (1 << e[0]))); }
  const fromBeak = (b) => { const o = [[PART.head, 0], [PART.legL, 0.15], [PART.legR, 0.15], [PART.body, 0.3]]; for (let i = 0; i < b.mix.wing; i++) { const k = (b.mix.wing - i) / b.mix.wing; o.push([PART.right + i, 0.35 + 0.45 * k], [PART.left + i, 0.4 + 0.45 * k]); } for (let i = 0; i < b.mix.tail; i++) o.push([PART.tail + i, 0.9 + 0.1 * i / b.mix.tail]); return o.map((e) => [e[0], e[1] * N.turnIn]); }; // the change runs from the beak back

  // ---- What a bird aims for: the outermost part of the plane as it stands, of a wing or of the tail. Paper lies on it: it bites the paper. It is bare: it bites the stick
  function target(W, tail, side) {
    const St = W.St, Sx = W.Sx, P = St.pos, nS = St.nS, M = Sx.mrk, c = Sx.c; let best = null, bv = -1e9;
    for (let k = 0; k < nS; k++) { const i = St.lnk[k * 4], j = St.lnk[k * 4 + 1]; if ((M[k] & 100) || (M[k] & 3) === 3 || St.wire[k] || !Sx.on[i] || !Sx.on[j]) continue;
      const x = (n) => (tail ? -(P[n * 4 + 1] - c[1]) : side * (P[n * 4] - c[0])), v = Math.min(x(i), x(j)) + (tail ? 0 : 0.02 * P[i * 4 + 1]) - 0.5 * Math.abs(P[i * 4 + 2] - P[j * 4 + 2]) + 0.01 * P[i * 4 + 2]; if (v > bv) { bv = v; best = { k: k, i: i, j: j }; } }
    if (!best) return null; const nq = St.nQ, t = { part: best.k, at: 0.5, i: best.i, j: best.j, paper: -1, edge: 0, tail: tail, side: side };
    for (let s = 0; s < nq && t.paper < 0; s++) if (paperThere(St, s, M[nS + s])) for (let e = 0; e < 4; e++) if (St.sq[s * 8 + 4 + e] === best.k && !((M[nS + s] >> e) & 1)) { t.paper = s; t.edge = e; t.part = nS + s; t.at = e; }
    return t; }
  const loose = (St, s, m) => { for (let e = 0; e < 4; e++) if (St.sq[s * 8 + 4 + e] !== 0xFFFFFFFF && !((m >> e) & 1)) return false; return true; }; // every edge that square s has glued let go (a strip at the back of a wing or a fin has a free edge)
  const paperThere = (St, s, m) => m !== 255 && !(m & 64) && !loose(St, s, m);
  function gripAt(W, t, o) { const P = W.St.pos, a = 4 * t.i, b = 4 * t.j, c = W.Sx.c; return W.at(o || [0, 0, 0], 0.5 * (P[a] + P[b]) - c[0], 0.5 * (P[a + 1] + P[b + 1]) - c[1], 0.5 * (P[a + 2] + P[b + 2]) - c[2]); } // the middle of that stick in the world, as this frame shows the plane
  function work(W, t) { // the work that takes the part off (J): the peel of all of a square's glued edges, or the bend of a stick until both of its ends let go (tools/bite_study.js)
    const St = W.St, C = F.PHYS.build; if (t.paper < 0) return 0.5 * 5.1 * 0.0007; let w = 0; for (let e = 0; e < 4; e++) { const k = St.sq[t.paper * 8 + 4 + e]; if (k !== 0xFFFFFFFF) w += St.L64[k]; } return w * F.frame.peel * C.stick.width; }
  function sendHold(W, b, part, at, pull, f) { W.push(20, 0, part + 1, at); W.push(20, 1, pull, f[0]); W.push(20, 2, f[1], f[2]); S.held = part; }
  function letGo(W, b) { if (b.hold) { sendHold(W, b, -1, 0, 0, [0, 0, 0]); S.held = -1; b.p = gripFree(b); b.v = b.hold.gv.slice(); b.hold = null; } }
  const gripFree = (b) => { const t = BD.beakTip(b.kind, pose(b), [0, 0, 0]), R = b.R, s = b.K.span, g = b.hold.g; return [0, 1, 2].map((i) => g[i] - s * (R[i] * t[0] + R[3 + i] * t[1] + R[6 + i] * t[2])); };

  // ---- Its flight: a place that moves by its speed, and a push that its wings and its tail can give
  function fly(b, goal, gv, speed, dt, W, stiff) { // toward the goal, which moves at gv, no faster past it than speed (m/s)
    const d = sub(goal, b.p), l = len(d) || 1e-6, k = Math.min(stiff || 1.8, speed / l), want = [gv[0] + d[0] * k, gv[1] + d[1] * k, gv[2] + d[2] * k], vl = len(b.v), most = Math.min(b.lift * G, Math.max(12, b.turn * Math.max(vl, 5)));
    let a = [(want[0] - b.v[0]) * 5, (want[1] - b.v[1]) * 5, (want[2] - b.v[2]) * 5]; const al = len(a); if (al > most) a = a.map((x) => x * most / al); move(b, a, dt, W); }
  function move(b, a, dt, W) { add(b.v, a, dt); add(b.p, b.v, dt); const z = W.ground(b.p[0], b.p[1]) + 0.35 * b.K.span + (b.st === 'stand' || b.st === 'land' || b.limp ? -1 : 0.25); if (b.p[2] < z) { b.p[2] = z; if (b.v[2] < 0) b.v[2] = 0; } for (let i = 0; i < 3; i++) b.a[i] += (a[i] - b.a[i]) * Math.min(1, 8 * dt); }
  function face(b, fw, up, dt, quick) { // its body turns toward a way ahead and a way up
    const k = 1 - Math.exp(-(quick || 9) * dt); for (let i = 0; i < 3; i++) { b.fw[i] += (fw[i] - b.fw[i]) * k; b.up[i] += (up[i] - b.up[i]) * k; } const y = b.fw = unit(b.fw); let x = cross(y, b.up); x = unit(len(x) < 1e-3 ? cross(y, [0.3, 0.2, 1]) : x); const z = cross(x, y); b.up = z.slice(); b.R = [x[0], x[1], x[2], y[0], y[1], y[2], z[0], z[1], z[2]]; }
  function along(b, dt, W) { const v = sub(b.v, [0, 0, 0]), l = len(v); face(b, l > 1 ? unit([v[0], v[1], 0.8 * v[2]]) : b.fw, unit([b.a[0], b.a[1], b.a[2] + G]), dt); } // in free flight: along its way, banked into its turn
  function to(b, st) { b.st = st; b.t = 0; b.u = 0; }

  const LIVE = { in: 1, circle: 1, station: 1, tell: 1, dash: 1, hold: 1, carry: 1, past: 1 };
  function tick(W) { // a refresh. W: dt the game time that passes (s), k the newest step recorded, flying, rest (it lies on the ground), V its velocity, M its mass (kg), mid its middle, ahead and right (level unit ways of its nose), at(o, x, y, z) a place of the design in the world, ground(x, y), path(d) a point of the river's way d m ahead and its heading, St and Sx, push(kind, x, y, z)
    if (!W.flying) { if (S.list.length || S.air > 0) reset(); return; }
    const dt = W.dt; if (!(dt > 0)) return; const low = W.mid[2] - W.ground(W.mid[0], W.mid[1]) < PICKS.height;
    if (S.held >= 0 && !S.list.some((b) => b.hold)) { sendHold(W, null, -1, 0, 0, [0, 0, 0]); S.held = -1; }
    if (!W.rest && !low) { S.air += dt; if (S.list.length === 0) S.wait -= dt; }
    if (S.list.length === 0 && S.wait <= 0 && !W.rest) send(W, S.visits % 3 === 1 ? 'crow' : 'merlin');
    for (let n = Math.max(1, Math.ceil(dt * 30 - 1e-6)), i = 0; i < n; i++) for (const b of S.list) one(b, dt / n, W); // a slow frame in parts of a thirtieth of a second at most
    for (let i = S.list.length - 1; i >= 0; i--) if (S.list[i].gone) { S.list.splice(i, 1); if (S.list.length === 0) S.wait = N.gap; }
    for (const q of S.bits) { q.t += dt; const vl = len(q.v), dr = Math.min(1 / dt, q.down * (0.6 + 0.4 * vl)); q.v[0] -= q.v[0] * dr * dt; q.v[1] -= q.v[1] * dr * dt; q.v[2] += (-G - q.v[2] * dr) * dt; add(q.p, q.v, dt); q.a += q.spin * dt; } S.bits = S.bits.filter((q) => q.t < q.life);
    { const b = S.list.find((q) => q.hold); S.grip = b ? b.aim.part : -1; } song(S.list.some((b) => b.kind === 'merlin' && b.st !== 'in' && b.st !== 'leave' && b.st !== 'fall' && b.st !== 'rest'));
  }
  function call(W) { // the page's "Send a bird" button (Tony, 2026-12-25: "Sure send a bird button."): the next bird comes at once, and one that is here leaves. To a plane that rests comes the crow
    if (!W.flying) return null; for (const b of S.list) if (b.st !== 'leave' && b.st !== 'fall') { drop(b); letGo(W, b); to(b, 'leave'); } S.list = S.list.slice(-1); S.deal = null; return send(W, W.rest || S.visits % 3 === 1 ? 'crow' : 'merlin'); }
  function send(W, kind) { const b = born(kind, 1 + S.visits * 7 + (W.seed || 0)); S.visits++; const q = W.path(26), up = 3.2; b.p = [q[0] + 5 * b.side, q[1], Math.max(W.mid[2] + up, q[2] + 2)]; const d = unit(sub(W.mid, b.p)); b.v = d.map((x) => x * b.cruise); b.fw = d; b.th = Math.PI / 2; return b; }

  function one(b, dt, W) {
    b.t += dt; b.ph += 2 * Math.PI * b.beat * dt; const K = b.K, rel = sub(b.p, W.mid), dist = len(rel);
    for (let i = b.turning.length - 1; i >= 0; i--) { b.turning[i][1] -= dt; if (b.turning[i][1] <= 0) { turnPart(b, b.turning[i][0]); b.turning.splice(i, 1); } }
    if (b.ink && (dist > N.far || (W.rest && b.st !== 'fall'))) { b.ink = 0; b.turning.length = 0; body(b); } // it is a cutout again, and what it lost stays lost
    if (b.limp) { b.st = 'fall'; move(b, [-0.8 * b.v[0], -0.8 * b.v[1], -G - 0.5 * b.v[2]], dt, W); face(b, unit([b.fw[0], b.fw[1], -0.6]), [Math.sin(b.t * 5), Math.cos(b.t * 5), 0.3], dt, 4); b.amp *= Math.exp(-3 * dt); b.spread = 0.7; if (dist > N.gone || b.t > 9 || b.p[2] - W.ground(b.p[0], b.p[1]) < 0.4 * K.span) { b.quiet = (b.quiet || 0) + dt; if (b.quiet > 4 || dist > N.gone) b.gone = true; } return; }
    if (b.lift < N.weak && LIVE[b.st]) { drop(b); letGo(W, b); to(b, 'leave'); b.fled = true; }
    if (W.rest && b.kind === 'merlin' && LIVE[b.st] && b.st !== 'in') { drop(b); letGo(W, b); to(b, 'rest'); }
    b.spread = 1; b.beat = b.kind === 'crow' ? 4 : 5; b.legs = 0; b.nod = 0; b.look = 0; b.open = 0; b.amp += (0.5 - b.amp) * Math.min(1, 6 * dt); b.fan = 0.28;
    (b.kind === 'crow' ? crow : merlin)(b, dt, W, rel, dist);
  }
  const place = (W, a, r, u) => [0, 1, 2].map((i) => W.mid[i] + a * W.ahead[i] + r * W.right[i] + (i === 2 ? u : 0));
  const Z = { of: null, ver: -1, nose: 0, wide: 0 };
  function sizes(W) { // the plane as it stands: how far its nose reaches ahead of its middle, and its wing to a side (m). The birds keep their ways ahead of the nose, where the pilot looks: the game's camera sees little over the plane (proc/nav.js)
    const Sx = W.Sx, St = W.St; if (Z.of === Sx && Z.ver === Sx.ver) return Z; Z.of = Sx; Z.ver = Sx.ver; Z.nose = 0; Z.wide = 0; for (let i = 0; i < St.n; i++) if (Sx.on[i]) { Z.nose = Math.max(Z.nose, St.pos[i * 4 + 1] - Sx.c[1]); Z.wide = Math.max(Z.wide, Math.abs(St.pos[i * 4] - Sx.c[0])); } return Z; }
  function merlin(b, dt, W, rel, dist) {
    const K = b.K, Zs = sizes(W);
    if (b.st === 'in') { fly(b, place(W, 3.1 + Zs.nose, 1.1 * b.side, 0.5), W.V, b.cruise, dt, W); along(b, dt, W); if (dist < 5.5 || b.t > 12) to(b, 'circle'); return; }
    if (b.st === 'circle' || b.st === 'rest') { const R = b.st === 'rest' ? 5 : 2.6, w = b.side * Math.min(2.2, 0.55 * b.cruise / R); b.th += w * dt; const up = b.st === 'rest' ? 3.5 : 0.32 + 0.15 * Math.sin(b.th * 0.7); // round the plane, most of it ahead, where the pilot looks
      fly(b, place(W, 2.6 + Zs.nose + R * 0.6 * Math.sin(b.th), R * 0.5 * Math.cos(b.th), up), W.V, b.cruise, dt, W, 3); along(b, dt, W); b.look = 0.5 * b.side;
      if (b.st === 'rest') { if (!W.rest) to(b, 'circle'); else if (b.t > N.stay) to(b, 'leave'); return; }
      if (b.t > (b.pass ? 0.6 : 1) * N.look) { b.aim = target(W, b.pass + 1 >= PICKS.tailFrom, b.side); if (b.aim) to(b, 'station'); else to(b, 'leave'); } return; }
    if (b.st === 'station') { const g = gripAt(W, b.aim), m = sub(g, W.mid), y = dot(m, W.ahead), side = ((b.aim.tail ? b.side : b.aim.side) < 0 ? -0.34 : -0.12) - dot(m, W.right), q = [0, 1, 2].map((i) => g[i] + (2.7 + Zs.nose - y) * W.ahead[i] + side * W.right[i] + (i === 2 ? 0.12 - m[2] : 0)); /* a little to the left, clear of the small viewport on a phone held upright */ fly(b, q, W.V, b.cruise, dt, W, 4); // over and ahead of the part that it wants, in the pilot's view
      face(b, unit(sub(g, b.p)), unit([0.15 * b.a[0], 0.15 * b.a[1], G]), dt, 7); b.beat = 8; b.amp = 0.42; if ((b.t > N.ready && len(sub(q, b.p)) < 0.35) || b.t > 3 * N.ready) { b.off = sub(b.p, g); b.g0 = null; b.hump = b.aim.tail ? 0.5 : 0.12; to(b, 'tell'); } return; }
    if (b.st === 'tell') { let g; if (!b.g0) { g = gripAt(W, b.aim); fly(b, add(b.off.slice(), g, 1), W.V, b.cruise, dt, W, 7); if (b.t >= N.tell - N.lock) { b.g0 = g; b.p0 = b.p.slice(); b.v0 = W.V.slice(); b.tl = b.t; } } // it follows the part that it wants
      else { const q = b.t - b.tl; g = add(b.g0.slice(), b.v0, q); for (let i = 0; i < 3; i++) { b.p[i] = b.p0[i] + b.v0[i] * q; b.v[i] = b.v0[i]; } } b.lane = [b.p.slice(), g, b.hump]; // the line is locked: it flies on as the plane flew then, so a plane that turns, climbs or slows leaves it
      face(b, unit(sub(g, b.p)), [0, 0, 1], dt, 7); b.beat = 9; b.amp = 0.34 + 0.12 * b.t; b.nod = -0.12; if (b.t >= N.tell) { b.from = sub(b.p, g); b.len = Math.max(0.5, len(b.from)); b.tDash = b.len / (0.62 * b.dash) + 0.06; b.tl -= b.t; to(b, 'dash'); } return; }
    if (b.st === 'dash') { const T = b.tDash, u = clamp(b.t / T, 0, 1), s = 1 - u * u * (0.45 + 0.55 * u), g = add(b.g0.slice(), b.v0, b.t - b.tl), now = gripAt(W, b.aim), off = sub(now, g), miss = len(off), can = miss <= N.near ? 1 : 0, c = can * ease(u), t = BD.beakTip(b.kind, pose(b), [0, 0, 0]), R = b.R, sp = K.span, p = b.p.slice(); // toward the locked place; the last bit of the way it corrects by at most N.near
      for (let i = 0; i < 3; i++) { const tip = sp * (R[i] * t[0] + R[3 + i] * t[1] + R[6 + i] * t[2]); b.p[i] = g[i] + b.from[i] * s + (i === 2 ? 4 * b.hump * s * (1 - s) : 0) + c * off[i] - ease(u) * tip; b.v[i] = (b.p[i] - p[i]) / dt; } b.lane = [b.p.slice(), g, b.hump * 4 * s * (1 - s) > 0.02 ? 0.25 * b.hump * s : 0]; face(b, unit(b.from.map((x) => -x)), [0, 0, 1], dt, 20); b.spread = 0.42; b.amp = 0.08; b.fan = 0.12; b.legs = u > 0.6 ? 1 : 0; b.open = u;
      if (u >= 1) { b.pass++; b.off = miss; b.lane = null; const l = len(b.v); if (l > b.dash) b.v = b.v.map((x) => x * b.dash / l); if (can) grab(b, W, now); else { b.missed = (b.missed || 0) + 1; to(b, 'past'); } } return; }
    if (b.st === 'past') { b.legs = 0; b.spread = 0.8; if (b.t < 0.25) move(b, [0, 0, 6], dt, W); else fly(b, place(W, 3 + Zs.nose, 1.4 * b.side, 0.9), W.V, b.cruise, dt, W); along(b, dt, W); if (b.t > 1.6) next(b); return; }
    if (b.st === 'hold') { hang(b, dt, W); return; }
    if (b.st === 'carry') { const q = b.t; fly(b, place(W, 2.4 + Zs.nose + 0.5 * q, 0.6 * Math.sin(2.3 * q + b.seed), 0.25 + 0.15 * Math.sin(1.7 * q)), W.V, b.cruise, dt, W, 3); along(b, dt, W); b.look = 0.7 * Math.sin(3.1 * q); b.beat = 5.5; if (b.t > N.carry) { drop(b); next(b); } return; } // it shows the pilot what it has
    leave(b, dt, W, dist);
  }
  const next = (b) => { b.side = -b.side; to(b, b.pass >= b.K.passes ? 'leave' : 'circle'); };
  function leave(b, dt, W, dist) { const q = W.path(dist + 30); fly(b, [q[0], q[1], Math.max(q[2] + 5, b.p[2])], [0, 0, 0], b.fled ? b.dash * 0.8 : b.cruise * 1.1, dt, W); along(b, dt, W); b.beat = b.fled ? 8 : 5; if (b.has && b.t > 1) drop(b); if (dist > N.gone || b.t > 30) b.gone = true; } // down the river, ahead of the plane

  // ---- The bite
  function grab(b, W, g) { // its beak closes on the part: it is in our drawing now, from the beak back
    b.hold = { g: g.slice(), gv: W.V.slice(), r: g.slice(), u: W.V.slice(), yank: -1, off: false, sent: 0 }; to(b, 'hold'); touchAll(b, fromBeak(b)); const f = way(b, W).map((x) => x * N.load * W.M * G); sendHold(W, b, b.aim.part, b.aim.at, 0, f); }
  function way(b, W) { return unit([0, 1, 2].map((i) => 0.80 * W.ahead[i] + (b.aim.tail ? 0 : 0.30 * b.aim.side) * W.right[i] + (i === 2 ? 0.55 : 0))); } // the pull's way: ahead and up, away from the plane
  function hang(b, dt, W) { const H = b.hold, g = gripAt(W, b.aim), w = way(b, W); for (let i = 0; i < 3; i++) { const v = (g[i] - H.g[i]) / dt; H.gv[i] += (v - H.gv[i]) * Math.min(1, 12 * dt); H.g[i] = g[i]; }
    for (let i = 0; i < 3; i++) { H.r[i] += H.u[i] * dt; const e = g[i] - H.r[i]; H.u[i] += (H.gv[i] - H.u[i]) * Math.min(1, dt / 0.35); H.r[i] += e * Math.min(1, dt / 0.35); } // the bird's own steady way: it follows the part, a third of a second behind
    const slip = len(sub(g, H.r)), shake = 0.25 * Math.sin(b.t * 31), tug = b.t < N.tug; face(b, unit([-w[0] * 0.95 + 0.12 * shake * W.right[0], -w[1] * 0.95 + 0.12 * shake * W.right[1], -0.42]), unit([-0.35 * W.ahead[0], -0.35 * W.ahead[1], 1]), dt, 14); b.legs = 1; b.beat = 9; b.amp = 0.62; b.fan = 0.8; b.nod = -0.18 + 0.12 * shake; b.look = 0.3 * shake; b.open = 0.2; b.p = gripFree(b); b.v = H.gv.slice();
    b.slip = Math.max(b.slip || 0, slip); if (H.yank < 0 && slip > b.neck) { b.shook = (b.shook || 0) + 1; letGo(W, b); b.v = add(b.v, w, 3); to(b, 'past'); return; } // a hard stroke of the controls tears the part out of its beak
    if (tug) { if (b.t - H.sent > 0.1) { H.sent = b.t; const f = w.map((x) => x * N.load * W.M * G * (1 + 0.6 * shake)); sendHold(W, b, b.aim.part, b.aim.at, 0, f); } return; }
    if (H.yank < 0) { H.yank = W.k; const h = 1 / F.TIME.rate, f = work(W, b.aim) / (N.neck * (b.aim.paper >= 0 ? 3 : 1) * h); sendHold(W, b, b.aim.part, b.aim.at, b.pull, w.map((x) => x * f)); S.look = W.k + N.yank; return; } // the yank: the work that the break takes, over the way that its neck moves in those steps
    if (W.k < H.yank + N.yank) return; if (!H.done) { H.done = W.k; sendHold(W, b, -1, 0, 0, [0, 0, 0]); S.held = -1; }
    const M = W.Sx.mrk, a = b.aim; if (W.Sx.step < H.yank + N.yank && W.k < H.yank + 60) return; const m = M[a.part], off = a.paper >= 0 ? m !== 255 && loose(W.St, a.paper, m) : (m & 3) === 3; // the page read the marks again: did it come off
    const aim = b.aim; b.p = gripFree(b); b.v = add(H.gv.slice(), w, 4); b.hold = null; if (off) { W.push(8, aim.part, 0, 0); b.has = piece(W, aim); b.bites = (b.bites || 0) + 1; if (PICKS.carries) to(b, 'carry'); else { drop(b); to(b, 'past'); } } else to(b, 'past');
  }
  function piece(W, a) { // the part as the bird carries it: its corners or its ends about the place where the beak holds it (m, in the beak's own frame: across, away from the bird, up)
    const St = W.St, P = St.pos; if (a.paper < 0) { const l = 0.5 * St.L64[a.part]; return { stick: l }; }
    const e = a.edge, q = [0, 1, 2, 3].map((n) => { const j = St.sq[a.paper * 8 + ((e + n) & 3)] * 4; return [P[j], P[j + 1], P[j + 2]]; }), m = [0, 1, 2].map((i) => 0.5 * (q[0][i] + q[1][i])), x = unit(sub(q[1], q[0])), d = sub([0, 1, 2].map((i) => 0.5 * (q[2][i] + q[3][i])), m), y = unit(add(d.slice(), x, -dot(d, x))); return { sheet: q.map((p) => { const r = sub(p, m); return [dot(r, x), dot(r, y)]; }) }; }
  function drop(b) { if (!b.has) return; const t = tipOf(b), L = b.has; S.bits.push({ p: t, v: b.v.map((x) => 0.6 * x), n: unit([0.3, 0.4, 1]), spin: L.stick ? 9 : 3, a: 0, t: 0, life: 6, s: 0.02, wide: 1, col: null, down: L.stick ? 0.25 : 2.6, has: L }); b.has = null; }
  function tipOf(b) { const t = BD.beakTip(b.kind, pose(b), [0, 0, 0]), R = b.R, s = b.K.span; return [0, 1, 2].map((i) => b.p[i] + s * (R[i] * t[0] + R[3 + i] * t[1] + R[6 + i] * t[2])); }

  // ---- The crow: it flies along beside the plane, lands beside it when it rests, and waits with a match and a rubber band in its beak
  function crow(b, dt, W, rel, dist) {
    const Zs = sizes(W); if (b.st === 'in' || b.st === 'beside') { fly(b, place(W, 1.4 + Zs.nose, 0.42 * b.side, 0.15 + 0.05 * Math.sin(1.3 * b.t)), W.V, b.cruise, dt, W, 3); along(b, dt, W); b.look = -0.6 * b.side; if (b.st === 'in' && dist < 2 + Zs.nose) to(b, 'beside'); if (W.rest && dist < 3.5 + Zs.nose) to(b, 'land'); if (b.st === 'beside' && b.t > 45 && !S.deal) to(b, 'leave'); return; }
    if (b.st === 'land') { const q = place(W, 0.75 + Zs.nose, 0.22 * b.side, 0); // beside its nose, where the pilot sees it
      q[2] = W.ground(q[0], q[1]) + 0.115 * b.K.span / 0.3; fly(b, q, [0, 0, 0], 2.2, dt, W, 2.4); const l = len(sub(q, b.p)); face(b, l > 0.25 ? unit([q[0] - b.p[0], q[1] - b.p[1], 0]) : b.fw, [0, 0, 1], dt, 6); b.legs = l < 0.5 ? 2 : 0; b.amp = 0.6; b.fan = 0.6; if (l < 0.04) { b.v = [0, 0, 0]; b.p = q; to(b, 'stand'); } if (!W.rest) to(b, 'beside'); return; }
    if (b.st === 'stand') { b.amp = 0; b.spread = 0; b.legs = 2; b.fan = 0.1; const d = unit([-rel[0], -rel[1], 0]), hop = Math.sin(b.t * 0.9 + b.seed); face(b, [d[0] * 0.79, d[1] * 0.79, 0.45], [-d[0] * 0.45, -d[1] * 0.45, 0.8], dt, 5); b.look = 0.5 * Math.sin(0.8 * b.t) * (hop > 0.3 ? 1 : 0.3); b.nod = -0.42; if (!W.rest) to(b, 'beside'); else if (b.t > 60 && !S.deal) to(b, 'leave'); return; }
    leave(b, dt, W, dist);
  }
  const goods = (b) => b.kind === 'crow' && !b.sold && b.st !== 'fall';

  // ---- The crow's trade (Tony, 2026-12-19: the player pulls from the crow's pile, then plays from their own until the trade is acceptable, and then the Buy button becomes active, with a review, and a large overspend asks to confirm; 2026-12-02: it trades matchsticks for bands or paper, and the reverse)
  function open(have) { const b = S.list.find((q) => q.kind === 'crow' && (q.st === 'beside' || q.st === 'stand' || q.st === 'land')); if (!b) return null; const r = (k, n) => F.valley.hash2(b.seed, k, 77) * n; return (S.deal = { b: b, pile: { bands: 2 + Math.floor(r(1, 7)), sticks: 5 * (3 + Math.floor(r(2, 8))), paper: 5 * (4 + Math.floor(r(3, 12))) }, have: have, get: { bands: 0, sticks: 0, paper: 0 }, give: { bands: 0, sticks: 0, paper: 0 }, review: false }); }
  const STEP = { bands: 1, sticks: 5, paper: 5 }, KINDS = ['sticks', 'paper', 'bands'], worth = (q) => KINDS.reduce((a, k) => a + VAL[k] * q[k], 0);
  function put(D, mine, k, d) { const q = mine ? D.give : D.get, most = mine ? D.have[k] : D.pile[k]; if (q[k] + d * STEP[k] < 0 || q[k] + d * STEP[k] > most) return false; q[k] += d * STEP[k]; D.review = false; return true; }
  function fair(D) { const g = worth(D.get), p = worth(D.give); return { get: g, give: p, need: CUT * g, ok: g > 0 && p >= CUT * g, much: g > 0 && p > 2 * CUT * g, share: g > 0 ? p / (CUT * g) : 0 }; }
  function close(W, buy) { const D = S.deal; if (!D) return null; let r = null; if (buy && fair(D).ok) { r = {}; for (const k of KINDS) r[k] = D.get[k] - D.give[k]; W.push(21, r.sticks, r.paper, r.bands); D.b.sold = true; } S.deal = null; if (r) to(D.b, 'leave'); return r; } // after a trade it leaves; without one it stays until its own time is over

  // ---- For the guns (the weapons' own channel): what they can aim at, and a hit
  function targets() { return S.list.filter((b) => !b.gone).map((b) => ({ id: b.id, kind: b.kind, role: b.kind === 'crow' ? 'trader' : 'biter', p: b.p, v: b.v, r: 0.35 * b.K.span, kg: b.kg, beaten: !!b.fled || !!b.limp, parts: BD.spots(b.kind, pose(b)).filter((q) => !((b.lost >> q[0]) & 1)) })); } // parts: [the part's number, x, y, z] each
  function hit(W, id, at, push) { // something of our drawing meets the bird at the place at (m) with the push (N s). The part that it meets turns into strokes. One that is strokes already comes off, and it does not grow back
    const b = S.list.find((q) => q.id === id); if (!b || b.gone) return null; let best = -1, bd = 1e9; for (const q of BD.spots(b.kind, pose(b))) { if ((b.lost >> q[0]) & 1) continue; const d = Math.hypot(q[1] - at[0], q[2] - at[1], q[3] - at[2]); if (d < bd) { bd = d; best = q[0]; } } if (best < 0) return null;
    const was = (b.ink >> best) & 1; if (!was) turnPart(b, best); else if (best === PART.body && ++b.hits < b.mix.body) { /* a heavy bird takes more */ } else { b.lost |= 1 << best; body(b); }
    if (b.hold) letGo(W, b); drop(b); for (let i = 0; i < 3; i++) b.v[i] += push[i] / b.kg; if (LIVE[b.st] && b.st !== 'in' && b.kind === 'merlin') to(b, 'past'); if (((b.lost >> PART.head) & 1) || ((b.lost >> PART.body) & 1) || b.lift < 1) { b.limp = 1; b.t = 0; } return { part: best, off: !!was, kg: b.kg }; }

  function pose(b) { const f = b.amp * Math.sin(b.ph) + (b.spread < 0.2 ? -1.05 : 0.12); return { at: b.p, R: b.R, span: b.K.span, spread: b.spread, flap: f, hand: 0.45 * b.amp * Math.sin(b.ph - 1.1), twist: -0.25 * b.amp * Math.cos(b.ph), fan: b.fan, tailUp: b.st === 'hold' ? -0.35 : 0, legs: b.legs, nod: b.nod, look: b.look, open: b.open, down: b.legs === 2 ? [-b.R[2], -b.R[5], -b.R[8]] : undefined, mix: b.mix, ink: b.ink & b.all, lost: b.lost, seed: b.seed % 97 }; }
  return { N: N, PICKS: PICKS, S: S, VAL: VAL, STEP: STEP, KINDS: KINDS, LIVE: LIVE, reset: reset, tick: tick, send: send, call: call, targets: targets, hit: hit, target: target, gripAt: gripAt, pose: pose, tipOf: tipOf, goods: goods, open: open, put: put, fair: fair, worth: worth, close: close, body: body, born: born };
})();
