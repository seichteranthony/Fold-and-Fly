// Build 181's lab tool for the view in a hit, on the phone's timeline (spec 9.5): node tools/cam_timeline.js [TREE] [OUT]. The env: SLOW=1 (the slow motion's depth from the first contact's
// summary on), BUD=1 (the GPU's work in flight as the pacer counts it), SPIN (the plane's yaw in the hit, rad/s of game time), SIDEX (the hit's place across the span), DUR (s of real time).
// Build 182: CRASH (the crash's depth that proc/slowmo.js would guess, for the drone camera; SLOW's, or 1), and the eye's lowest height over the plane's start.
// It found build 180's judder: the clock counted each slot in the GPU's queue as h, and the view's goal ran 0.7 m past a stopped plane.
// The follow cam through a hit on the phone's timeline. A synthetic plane flies at 5 m/s along +y into a tree at t = 1 s, stops in 20 ms, bounces back at 0.4 m/s and falls.
// Its summaries carry the place (with a 1 mm zigzag a slot in the contact) and a velocity that flips +-3 m/s a slot in the contact. The slots: h, then h / 64 in the contact, then back up by 2x a slot.
// The page's loop as main.js runs it: a refresh every 16.7 ms, a draw every second refresh (30 fps), up to kmax slots a refresh, game time at real time (the accept test's real mode), the GPU in order at
// 11 ms a slot (30 ms a slot with contacts) plus 3 ms a draw, an answer 2 ms after the GPU ends its submit, at most 4 submits in flight. Each drawn frame shows the plane at its own game time (fn[FN.show]).
// Printed: the view's shake, the change from frame to frame of a still point's move on the screen (the tree), and the plane's place on the screen, both in % of the screen's height.
const ROOT = process.argv[2], OUT = process.argv[3], F = require('./lab_load.js')(ROOT, ['proc/stands.js', 'proc/rig.js', 'proc/nav.js']), L = F.LAYOUT, FN = F.FN, T = F.TIME;
const B = F.grow.plane('matchstick plane'), St = F.frame.make(B); F.nav.plane(St, null); F.nav.reset();
const h = 1 / T.rate, TC = 1.0, V0 = 5, TAU = 0.006, VB = 0.4;
function place(t, o) { // the plane's balance point at game time t (o: 3 numbers)
  if (t <= TC) { o[0] = 0; o[1] = V0 * (t - TC); o[2] = 0; return; }
  const u = t - TC, stop = V0 * TAU * (1 - Math.exp(-u / TAU)), back = u > 0.02 ? VB * (u - 0.02) - VB * 0.25 * (1 - Math.exp(-(u - 0.02) / 0.25)) : 0; // stops in about 3 TAU, then backs off at up to VB
  o[0] = 0.15 * Math.max(0, u - 0.02) * 0.5; o[1] = stop - back; o[2] = -0.5 * 9.81 * Math.max(0, u - 0.03) * Math.max(0, u - 0.03) * 0.5;
}
function vel(t, o) { const a = [0, 0, 0], b = [0, 0, 0], d = 1e-5; place(t - d, a); place(t + d, b); for (let c = 0; c < 3; c++) o[c] = (b[c] - a[c]) / (2 * d); }
const touching = (t) => t > TC - 0.0015 && t < TC + 0.08;
// the slots, decided as the GPU decides them when each goes: an impact's h / 2^j (each approaching contact moves at most the 2 mm margin a slot), the floor's reach (back up twofold a slot), and the clock's kind
const slotT = [0], slotJ = [0], slotC = [0]; const vv = [0, 0, 0];
function decide(s, js) { const t = slotT[s - 1], c = touching(t); vel(t, vv); const ja = c ? Math.min(7, Math.max(0, Math.ceil(Math.log2(h * Math.max(vv[1], 1e-3) / 0.002)))) : 0; const jj = Math.max(ja, slotJ[s - 1] - 1, js || 0, 0); slotT[s] = t + h / (1 << jj); slotJ[s] = jj; slotC[s] = c ? 1 : 0; }
const C = F.clock.make(); C.real = 1; F.clock.reset(C, 0); const SLOW = +(process.env.SLOW || 0); // SLOW: the slow motion's depth from the first contact's summary on
const ring = F.ring.make(), fn = new Float64Array(FN.n), src = new Float32Array(L.sum), su = new Uint32Array(src.buffer), p = [0, 0, 0], v = [0, 0, 0];
const SPIN = +(process.env.SPIN || 4), SIDEX = +(process.env.SIDEX || -0.3); let Ipl = 0; { const c = St.cg; for (let i = 0; i < St.n; i++) { const dx = St.pos[i*4]-c[0], dy = St.pos[i*4+1]-c[1], dz = St.pos[i*4+2]-c[2]; Ipl += St.jointMass[i]*(dx*dx+dy*dy+dz*dz); } Ipl *= 2/3; }
let breaks = 0; const yawAt = (t) => t > TC && t < TC + 0.4 ? SPIN * Math.exp(-(t - TC) / 0.15) : 0;
const gpu = []; let gpuFree = 0, inFlight = 0; const frames = []; const BUD = +(process.env.BUD || 0); const cost = { free: 2.7, touch: 2.7 }; let work = 0, lastAns = 0, newestTouch = 0; // BUD: 1 to pace the slots by the GPU's work in flight
const REF = 1000 / 60, DUR = +(process.env.DUR || 4.0);
for (let r = 0; r * REF < DUR * 1000; r++) {
  const now = r * REF;
  while (gpu.length && gpu[0].ans <= now) { const sb = gpu.shift(); inFlight--; work -= sb.est; const gms = sb.ans - 2 - Math.max(lastAns - 2, sb.sent); lastAns = sb.ans; if (sb.k > 0) { const per = (gms - (sb.draw ? 3 : 0)) / sb.k, all = sb.touch === sb.k, none = sb.touch === 0; if (all) cost.touch = per; else if (none) cost.free = per; } newestTouch = slotC[sb.first + sb.k - 1] || 0; for (let s = sb.first; s < sb.first + sb.k; s++) { place(slotT[s], p); vel(slotT[s], v); const zig = slotC[s] ? (s % 2 ? 1 : -1) : 0; src.fill(0); src[0] = 0.05; src[1] = p[0] + 0.001 * zig; src[2] = p[1] + 0.001 * zig; src[3] = p[2]; src[4] = v[0] + 3 * zig; src[5] = v[1] + 3 * zig; src[6] = v[2]; src[12] = slotT[s] - slotT[s - 1];
          src[11] = Ipl * yawAt(slotT[s]); if (slotC[s] && v[1] > 0.5) breaks += 3; src[15] = breaks; src[27] = 0.45; src[31] = slotT[s] > TC + 0.02 ? Math.min(2.5, 2 * (slotT[s] - TC)) : 0;
          if (slotC[s]) { su[25] = 0; src[26] = Math.max(0, v[1]); src[28] = SIDEX; src[29] = p[1] + 0.1; src[30] = p[2]; src[33] = -1; } else su[25] = 0xFFFFFFFF; F.ring.putF(ring, s, src, 0); fn[FN.told] = src[12]; F.clock.learn(C, s, fn); if (SLOW && slotC[s] && !C.goal) C.goal = SLOW; if (slotC[s] && !fn[FN.crashN]) { fn[FN.crashN] = 1; fn[FN.crash] = +(process.env.CRASH || SLOW || 1); } } } // build 182: the crash, for the drone camera
  const draw = r % 2 === 0;
  if (inFlight >= T.inFlight) continue; // the GPU is behind: no steps, no draw
  fn[FN.dt] = REF / 1000; fn[FN.now] = now; F.clock.advance(C, fn);
  const first = C.k + 1; let k = 0, est = 0; const soon = newestTouch || Math.abs(slotT[C.k] - TC) < 0.03; const cs = soon ? Math.max(cost.touch, cost.free) : cost.free; while (k < T.kmax && F.clock.due(C) && (!BUD || work + est + cs <= 33 || (work + est === 0))) { const js = F.clock.next ? F.clock.next(C, C.k + 1) : 0; decide(C.k + 1, js); C.k++; k++; est += cs; }
  F.clock.settle(C);
  if (!draw && k === 0) continue;
  let g = 0, nt = 0; for (let s = first; s < first + k; s++) { g += slotC[s] ? 28 : 2.7; nt += slotC[s]; } if (draw) g += 3;
  const start = Math.max(now, gpuFree); gpuFree = start + g; gpu.push({ first: first, k: k, ans: gpuFree + 2, est: est + (draw ? 3 : 0), sent: now, draw: draw, touch: nt }); work += est + (draw ? 3 : 0); inFlight++;
  if (!draw) continue;
  fn[FN.dt] = 2 * REF / 1000; fn[FN.aspect] = 0.45; fn[FN.follow] = 1; F.clock.alpha(C, fn); F.clock.shown(C, fn, ring.newest);
  if (ring.newest < 0) continue;
  const vp = F.nav.frame(fn, ring); const tk = slotT[C.k], tk1 = slotT[Math.max(0, C.k - 1)]; place(tk1 + fn[FN.alpha] * (tk - tk1), p);
  const pr = (x, y, z) => { const X = vp[0] * x + vp[4] * y + vp[8] * z + vp[12], Y = vp[1] * x + vp[5] * y + vp[9] * z + vp[13], W = vp[3] * x + vp[7] * y + vp[11] * z + vp[15]; return [X / W, Y / W]; };
  frames.push({ t: gpuFree / 1000, show: fn[FN.show], age: fn[FN.age], plane: pr(p[0], p[1], p[2]), tree: pr(0.3, 0.1, 0.0), eye: Array.from(F.nav.eye).slice(0, 6), az: F.rig.R.az, el: F.rig.R.el, Lp: F.rig.R.L, a: F.rig.R.mv.on, sc: fn[FN.scale] });
}
let out = [], worst = { hit: 0, after: 0, steady: 0, planeHit: 0, planeSteady: 0 };
for (let i = 3; i < frames.length; i++) {
  if (i < 3) continue; const z = frames[i - 3], a = frames[i - 2], b = frames[i - 1], c = frames[i], d2 = (k) => Math.hypot(c[k][0] - 3 * b[k][0] + 3 * a[k][0] - z[k][0], c[k][1] - 3 * b[k][1] + 3 * a[k][1] - z[k][1]) * 50; // NDC spans 2: 50 x a move is % of the screen's height
  const sh = d2('tree'), pl = Math.hypot(c.plane[0], c.plane[1]) * 50, ph = d2('plane');
  const where = c.show < TC - 0.05 ? 'steady' : c.show < TC + 0.3 ? 'hit' : 'after';
  if (where === 'steady' && c.show > 0.3) { worst.steady = Math.max(worst.steady, sh); worst.planeSteady = Math.max(worst.planeSteady, ph); }
  if (where === 'hit') { worst.hit = Math.max(worst.hit, sh); worst.planeHit = Math.max(worst.planeHit, ph); }
  if (where === 'after') worst.after = Math.max(worst.after, sh);
  if (sh > 0.3 || ph > 0.3) out.push(c.t.toFixed(3) + ' s, game ' + c.show.toFixed(4) + ', age ' + (c.age * 1000).toFixed(2) + ' ms | eye ' + c.eye.slice(0, 3).map((x) => x.toFixed(2)).join(' ') + ' at ' + c.eye.slice(3).map((x) => x.toFixed(2)).join(' ') + ' | view shake ' + sh.toFixed(2) + '% | plane at ' + (c.plane[0] * 50).toFixed(1) + ', ' + (c.plane[1] * 50).toFixed(1) + '% (shake ' + ph.toFixed(2) + '%)');
}
console.log((ROOT || 'this tree') + ': ' + frames.length + ' frames drawn in ' + DUR + ' s of real time; the view\'s shake, the most a frame (% of the screen\'s height): steady ' + worst.steady.toFixed(2) + ', hit ' + worst.hit.toFixed(2) + ', after ' + worst.after.toFixed(2) + '; the plane\'s shake on the screen: steady ' + worst.planeSteady.toFixed(2) + ', hit ' + worst.planeHit.toFixed(2));
if (OUT) require('fs').writeFileSync(OUT, out.join('\n') + '\n');
let az0 = frames.length ? frames[5].az : 0, swept = 0, prev = az0, minL = Infinity, lowEye = Infinity, tl = []; for (const fr of frames) { let d = fr.az - prev; d -= 2 * Math.PI * Math.round(d / (2 * Math.PI)); swept += d; prev = fr.az; minL = Math.min(minL, fr.Lp); lowEye = Math.min(lowEye, fr.eye[2]);
  if (tl.length === 0 || fr.t - tl[tl.length - 1].t >= 0.15) tl.push({ t: fr.t, g: fr.show, sc: fr.sc, sw: swept, el: fr.el, L: fr.Lp, a: fr.a }); }
console.log('the rig: swept ' + (swept * 180 / Math.PI).toFixed(0) + ' degrees round the plane, the pole down to ' + minL.toFixed(2) + ' m, the eye down to ' + lowEye.toFixed(3) + ' m');
console.log(tl.map((r) => r.t.toFixed(2) + 's g' + r.g.toFixed(3) + ' x' + (r.sc || 0).toFixed(2) + ' az' + (r.sw * 180 / Math.PI).toFixed(0) + ' el' + (r.el * 180 / Math.PI).toFixed(0) + ' L' + r.L.toFixed(2) + ' a' + r.a.toFixed(2)).join(' | '));
