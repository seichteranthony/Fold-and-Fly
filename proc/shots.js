// The shots of the crew's guns: how they fly and what they hit (spec 13.2: "Only shots join the physics", a hit is a force, no damage table). Tony, 2026-12-25, 17:18: "Start small. Start shooting. I'll go add one bird."
// A shot is a small ball with a mass, a radius and the air's drag. It flies in game time (the clock's), so the slow motion slows it with the plane. It never touches our own plane (Tony, 2026-12-21, 07:17).
// One contact rule for all that a shot meets: a thing is a list of capsules { a, b, r } (m, in the world), as the scene's trees are. The hit's impulse comes from the two masses and from the materials.
// THE BIRDS' SIDE: a bird puts an object into S.birds and takes it out when it leaves:
// an object with caps, v, M and hit. caps: its body as a list of capsules, kept where it is now, v its velocity (m/s); M its mass (kg); hit is called once for each hit, with the place (m, in the world) and the impulse J that the bird takes (N s, 3 numbers). The gunner aims at the nearest bird by himself (proc/gunner.js).
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.shots = (function () {
  'use strict';
  const P_ = FBF.PHYS, g = P_.g, MU = P_.course.friction, H = 1 / 240, MOST = 64; // H: s of game time, a move of a shot at the most; MOST: the shots that the world keeps
  // clouds: the Ants' stink in the air (proc/ownguns.js)
  function make() { return { list: [], bursts: [], birds: [], clouds: [], fired: 0, hits: 0, birdHits: 0, last: null, heard: [], blasts: [], seen: FBF.streak.make() }; } // heard: the first hits of the shots since the gunner last looked, for the sound; bursts: the places of the newest hits, for the picture; blasts: the crackers that went off since the gunners last looked (proc/rocket.js); seen: what the player sees of the shots (proc/streak.js)
  function kindOf(d) { const A = Math.PI * d.r * d.r; return { size: d.size || 0, glass: d.glass || 0, tack: d.tack || 0, clip: d.clip || 0, wet: d.wet || 0, loop: d.loop || 0, many: d.many || 0, cut: d.cut || 0, ball: d.ball || 0, pod: d.pod ? { n: d.pod.n, apart: d.pod.apart, k: kindOf(d.pod.ball) } : null, jet: d.rocket ? { a: d.push / d.mass, burn: d.burn, last: d.last, turn: d.turn } : null, r: d.r, m: d.mass, k: 0.5 * P_.air.rho * d.cd * A / d.mass }; } // k: the drag's slowing over the speed's square (1/m)
  function move(s, h, wind) { // one move of h through the air, by the midpoint rule: gravity, and the drag against the air's own wind
    const x = s.x, v = s.v, w = wind, f = (vx, vy, vz, o) => { const a = vx - w[0], b = vy - w[1], c = vz - w[2], q = -s.k.k * Math.sqrt(a * a + b * b + c * c); o[0] = q * a; o[1] = q * b; o[2] = q * c - g; };
    const J = s.k.jet; let jx = 0, jy = 0, jz = 0; if (J && s.nose) { const n = s.nose, l = Math.hypot(v[0] - w[0], v[1] - w[1], v[2] - w[2]) || 1, q = 1 - Math.exp(-J.turn * h); for (let i = 0; i < 3; i++) n[i] += q * ((v[i] - w[i]) / l - n[i]); const m = Math.hypot(n[0], n[1], n[2]) || 1; for (let i = 0; i < 3; i++) n[i] /= m; s.fly += h; if (s.fly <= J.burn) { jx = J.a * n[0]; jy = J.a * n[1]; jz = J.a * n[2]; } } // a rocket's jet pushes along its nose, and its stick turns the nose into the air that it flies through
    f(v[0], v[1], v[2], F1); F1[0] += jx; F1[1] += jy; F1[2] += jz; const mx = v[0] + 0.5 * h * F1[0], my = v[1] + 0.5 * h * F1[1], mz = v[2] + 0.5 * h * F1[2]; f(mx, my, mz, F2);
    F2[0] += jx; F2[1] += jy; F2[2] += jz; x[0] += h * mx; x[1] += h * my; x[2] += h * mz; v[0] += h * F2[0]; v[1] += h * F2[1]; v[2] += h * F2[2];
  }
  const F1 = [0, 0, 0], F2 = [0, 0, 0], CALM = [0, 0, 0];
  function near(p, c, out) { // the way from capsule c's middle line to the point p: its length, and into out the line's nearest point
    const a = c.a, ux = c.b[0] - a[0], uy = c.b[1] - a[1], uz = c.b[2] - a[2], L2 = ux * ux + uy * uy + uz * uz; let t = L2 > 0 ? ((p[0] - a[0]) * ux + (p[1] - a[1]) * uy + (p[2] - a[2]) * uz) / L2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t;
    out[0] = a[0] + t * ux; out[1] = a[1] + t * uy; out[2] = a[2] + t * uz; return Math.hypot(p[0] - out[0], p[1] - out[1], p[2] - out[2]);
  }
  const NP = [0, 0, 0], QP = [0, 0, 0];
  function meet(p, d, c, r) { // the share (0 to 1) of the way d from p at which a ball of radius r first touches capsule c, or 2 for never. Steps of the gap itself: a ball cannot pass a surface that is farther than its way
    const L = Math.hypot(d[0], d[1], d[2]), R = c.r + r; let t = 0; for (let i = 0; i < 48; i++) { QP[0] = p[0] + t * d[0]; QP[1] = p[1] + t * d[1]; QP[2] = p[2] + t * d[2]; const gap = near(QP, c, NP) - R; if (gap < 1e-5) { return (QP[0] - NP[0]) * d[0] + (QP[1] - NP[1]) * d[1] + (QP[2] - NP[2]) * d[2] < 0 ? t : 2; } if (!(L > 0)) return 2; t += gap / L; if (t > 1) return 2; } return t;
  }
  function gives(soft, k, vn) { // how much of its speed into a surface a ball keeps: a plastic dent's share (Johnson, Contact Mechanics, 11.5), from the softer side's stiffness and strength, and the ball's own size and mass. At most 1
    const q = P_.guns.soft[soft] || P_.guns.soft.wood; return Math.min(1, 3.8 * Math.sqrt(q.Y / q.E) * Math.pow(0.5 * k.m * vn * vn / (q.Y * k.r * k.r * k.r), -0.125));
  }
  function bang(S, s, soft) { s.gone = 1; S.blasts.push({ p: [s.x[0], s.x[1], s.x[2]], W: s.W || 0, on: soft }); } // its cracker goes off
  function strike(S, s, nx, ny, nz, soft, body) { // the hit on a surface with the normal n: the impulse along n and the friction across it, on both sides. Returns the impulse's size (N s)
    if (s.W) { if (!s.gone) bang(S, s, soft); return 0; } const v = s.v, w = body ? body.v : CALM, rx = v[0] - w[0], ry = v[1] - w[1], rz = v[2] - w[2], vn = rx * nx + ry * ny + rz * nz; if (vn >= 0) return 0;
    const me = body && body.M > 0 ? 1 / (1 / s.k.m + 1 / body.M) : s.k.m, Jn = -(1 + gives(soft, s.k, vn)) * me * vn, tx = rx - vn * nx, ty = ry - vn * ny, tz = rz - vn * nz, vt = Math.hypot(tx, ty, tz), Jt = vt > 0 ? Math.min(MU * Jn, me * vt * 2 / 7) / vt : 0; // 2/7: what stops the slide of a ball that starts to roll
    const J = [Jn * nx - Jt * tx, Jn * ny - Jt * ty, Jn * nz - Jt * tz], v0 = s.k.cut && body ? [v[0], v[1], v[2]] : null; if (v0) { const l = Math.hypot(rx, ry, rz); s.way = [rx / l, ry / l, rz / l]; } for (let c = 0; c < 3; c++) v[c] += J[c] / s.k.m;
    const p = [s.x[0], s.x[1], s.x[2]]; if (!s.hit) { S.hits++; if (-vn > 1) S.heard.push({ p: p, on: soft, size: s.k.size, wet: s.k.wet, tack: s.k.tack, clip: s.k.clip, many: s.k.many }); s.met = p; } s.hit++; if (body) { S.birdHits++; if (body.hit && body.hit(p, [-J[0], -J[1], -J[2]], s) === 'cut') { s.past = body; for (let c = 0; c < 3; c++) v[c] = v0[c]; } } // a bolt that cut through a wing flies on, and that bird is behind it
    if (-vn > 1) { S.bursts.push({ p: p, n: [nx, ny, nz], age: 0, size: Math.min(1, -vn / 12), soft: soft, by: s.k.r, k: s.k, v: body ? [body.v[0], body.v[1], body.v[2]] : null, again: s.hit > 1 }); if (S.bursts.length > 32) S.bursts.shift(); } S.last = { p: p, J: J, soft: soft }; return Math.hypot(J[0], J[1], J[2]);
  }
  function slot(S, s, h, Wn, wind, left) { // a shot's move of h with its first contact in it. left: s from this move's start until now, the time at which the birds stand where their capsules say. The rest of the move after a contact waits for the next one (4 ms)
    const x0 = X0; x0[0] = s.x[0]; x0[1] = s.x[1]; x0[2] = s.x[2]; move(s, h, wind); const d = D, r = s.k.r; let t = 2, cap = null, body = null; const see = (c, b, dx, p) => { const q = meet(p, dx, c, r); if (q < t) { t = q; cap = c; body = b; } };
    d[0] = s.x[0] - x0[0]; d[1] = s.x[1] - x0[1]; d[2] = s.x[2] - x0[2]; const caps = Wn.caps || (Wn.Wd && Wn.Wd.caps) || []; for (const c of caps) see(c, null, d, x0);
    for (const b of S.birds) { if (s.past === b) continue; for (let c = 0; c < 3; c++) { E[c] = d[c] - h * b.v[c]; X1[c] = x0[c] + left * b.v[c]; } for (const c of b.caps) see(c, b, E, X1); } // in the bird's own frame: the shot comes with the speed between the two
    const zg = FBF.world.heightAt(Wn, s.x[0], s.x[1]) + r; let tg = 2; if (s.x[2] < zg) { const z0 = FBF.world.heightAt(Wn, x0[0], x0[1]) + r, a = Math.max(0, x0[2] - z0), b = zg - s.x[2]; tg = a / Math.max(1e-9, a + b); }
    if (t > 1 && tg > 1) return; const q = Math.min(t, tg); for (let c = 0; c < 3; c++) s.x[c] = x0[c] + q * d[c];
    if (tg < t) { const e = 0.1, x = s.x[0], y = s.x[1], gx = (FBF.world.heightAt(Wn, x + e, y) - FBF.world.heightAt(Wn, x - e, y)) / (2 * e), gy = (FBF.world.heightAt(Wn, x, y + e) - FBF.world.heightAt(Wn, x, y - e)) / (2 * e), l = Math.hypot(gx, gy, 1); s.x[2] = FBF.world.heightAt(Wn, x, y) + r; strike(S, s, -gx / l, -gy / l, 1 / l, 'ground', null); if (Math.hypot(s.v[0], s.v[1], s.v[2]) < P_.course.stopSpeed) s.lies = 1; return; } // slower than the plane's own stop speed it lies where it is
    for (let c = 0; c < 3; c++) X1[c] = s.x[c] + (body ? (left - q * h) * body.v[c] : 0); const l = near(X1, cap, NP) || 1e-9; strike(S, s, (X1[0] - NP[0]) / l, (X1[1] - NP[1]) / l, (X1[2] - NP[2]) / l, body ? body.soft || 'bird' : 'wood', body);
  }
  const X0 = [0, 0, 0], X1 = [0, 0, 0], D = [0, 0, 0], E = [0, 0, 0];
  function fire(S, kind, x, v, part) { // part: a piece of a shot that was counted already
    const s = { k: kind, x: [x[0], x[1], x[2]], v: [v[0], v[1], v[2]], age: 0, hit: 0, lies: 0, x0: [x[0], x[1], x[2]] }; S.list.push(s); if (S.list.length > MOST) S.list.shift(); if (!part) S.fired++; FBF.streak.fired(S.seen, s, part); return s; }
  function pop(S, s) { // the mortar's capsule comes open (proc/mortar.js): its balls fly on with its speed, and the spring between them throws them apart, evenly all round. s.spin: how it had turned
    s.gone = 1; const P = s.k.pod, n = P.n; (S.pops || (S.pops = [])).push({ p: [s.x[0], s.x[1], s.x[2]], v: [s.v[0], s.v[1], s.v[2]], age: 0, by: s.by }); if (S.pops.length > 6) S.pops.shift();
    for (let i = 0; i < n; i++) { const z = 1 - 2 * (i + 0.5) / n, a = 2.39996 * i + (s.spin || 0), q = Math.sqrt(1 - z * z), w = P.apart * (0.6 + 0.4 * ((7 * i) % n) / n); fire(S, P.k, s.x, [s.v[0] + w * q * Math.cos(a), s.v[1] + w * q * Math.sin(a), s.v[2] + w * z], true); } }
  const LIFE = { lies: 5, flies: 8, mark: 5 }; // s: a shot that lies on the ground, one that flies, and the mark of a hit stay so long [Claude's numbers]
  function step(S, dt, Wn, wind) { // dt s of game time for all shots
    if (!(dt > 0)) return; const w = wind || CALM, n = Math.max(1, Math.ceil(dt / H - 1e-9)), h = dt / n;
    if (S.pops) { for (const q of S.pops) q.age += dt; S.pops = S.pops.filter((q) => q.age < 2); }
    for (const s of S.list.slice()) { s.age += dt; if (s.lies) { s.lies += dt; continue; } for (let i = 0; i < n && !s.lies && !s.gone; i++) slot(S, s, h, Wn, w, dt - i * h); if (s.k.jet && !s.gone && s.fly >= s.k.jet.last) bang(S, s, 'air'); if (s.k.pod && !s.gone && !s.hit && s.age >= s.opens) pop(S, s); }
    S.list = S.list.filter((s) => !s.gone && (s.lies ? s.lies < 1 + LIFE.lies : s.age < LIFE.flies)); for (const b of S.bursts) b.age += dt; S.bursts = S.bursts.filter((b) => b.age < LIFE.mark); FBF.streak.step(S.seen, dt);
  }
  function clear(S) { S.list.length = 0; S.bursts.length = 0; S.blasts.length = 0; S.clouds.length = 0; FBF.streak.clear(S.seen); if (S.pops) S.pops.length = 0; }
  // the aim: the way in which a shot must leave x0, with the gun's own velocity v0 under it, to meet a point at p that moves with v. It flies the shot as the world will (move), looks how it misses, and moves its aim by the miss. No table and no formula of its own
  const T = { x: [0, 0, 0], v: [0, 0, 0], k: null };
  function aim(kind, speed, x0, v0, p, v, r, out, wind) { // r: the target's radius (m). out: the way (a unit vector). Returns the time to the hit (s), or -1 when no way comes near enough
    const a = [p[0], p[1], p[2]], w = wind || CALM, h = 1 / 120; let best = -1; T.k = kind;
    for (let it = 0; it < 12; it++) {
      let dx = a[0] - x0[0], dy = a[1] - x0[1], dz = a[2] - x0[2]; const l = Math.hypot(dx, dy, dz); if (!(l > 1e-6)) return -1; dx /= l; dy /= l; dz /= l; T.x[0] = x0[0]; T.x[1] = x0[1]; T.x[2] = x0[2]; T.v[0] = v0[0] + speed * dx; T.v[1] = v0[1] + speed * dy; T.v[2] = v0[2] + speed * dz;
      let mx = x0[0] - p[0], my = x0[1] - p[1], mz = x0[2] - p[2], low = Infinity, ex = 0, ey = 0, ez = 0, at = 0;
      for (let t = 0; t < 3; t += h) { move(T, h, w); const nx = T.x[0] - p[0] - (t + h) * v[0], ny = T.x[1] - p[1] - (t + h) * v[1], nz = T.x[2] - p[2] - (t + h) * v[2], ux = nx - mx, uy = ny - my, uz = nz - mz, u2 = ux * ux + uy * uy + uz * uz, s = u2 > 0 ? Math.max(0, Math.min(1, -(mx * ux + my * uy + mz * uz) / u2)) : 0, qx = mx + s * ux, qy = my + s * uy, qz = mz + s * uz, q = Math.hypot(qx, qy, qz); if (q < low) { low = q; ex = qx; ey = qy; ez = qz; at = t + s * h; } else if (q > low + 0.5) break; mx = nx; my = ny; mz = nz; }
      if (low < Math.max(0.004, 0.2 * r)) { out[0] = dx; out[1] = dy; out[2] = dz; best = at; break; }
      a[0] -= ex; a[1] -= ey; a[2] -= ez;
    }
    return best;
  }
  return { make: make, kindOf: kindOf, move: move, near: near, meet: meet, gives: gives, strike: strike, fire: fire, step: step, clear: clear, aim: aim, LIFE: LIFE, H: H };
})();
