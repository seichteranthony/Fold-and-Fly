// The float (build 213; spec 9.6). Tony, 2026-12-22, 20:11: "I think the correct solve for the ground is to "float" the plane when it's mostly stopped and engines below takeoff threshold ...
// Just float me up on the landing gear ghosts when they're missing so things can build clean from stopped. Moving, the air does it naturally." And 21:04: "The plane on its belly will lift when
// you turn all the engines off." His call 2A: the float carries every part of the plane, not the legs alone.
// This module holds the page's part: when the float begins, the stance that it brings the plane to, when it sets the plane down, and which legs are missing, for their pale ghosts. Its answers go
// into the input log (kind 16), so a replay holds them. proc/keeper.js's carry turns them into the step's words, and particle/frame.wgsl's airL (test/cpu_air.js's twin of it) does the work.
// The rules: the float begins once the plane rests in a cruise (proc/keeper.js's resting) with the throttle at its center or under it, or with the props off, when the spider has work, or when the
// plane does not stand as its design does. It waits while the plane lies on its side or on its back (that is the crane's work, Tony's 3C). It ends once she is done and every leg stands: the plane
// comes down slowly onto its springy legs. While a leg is missing and she cannot build it, the ghosts carry the plane on. The throttle past its center lets the plane go (carry).
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.float = (function () {
  'use strict';
  const FT = FBF.PHYS.float, T = FBF.TIME, D2R = Math.PI / 180;
  const WAIT = 3, LOOK = 0.25; // s: how long new sticks that do not fit yet keep the float on after her last work, and how often it looks at the stance again
  function make(St) { // tried: it set the plane down at this rest, so a plane that then stands askew stays so until it moves. busy: the newest step at which she had work
    const legs = []; for (let k = 0; k < St.nS; k++) if (St.gearKind[St.lnk[k * 4]] || St.gearKind[St.lnk[k * 4 + 1]]) legs.push(k); // the wires of the legs, each with a wheel or a pin at one end
    return { St: St, legs: Int32Array.from(legs), tried: false, busy: -Infinity, looked: -Infinity, goal: new Float64Array(6), sent: new Float64Array(6), g: new Float64Array(6), miss: 0, up: false, stood: new Uint8Array(St.nS), wait: new Uint8Array(St.nS), hand: 0, stuck: false, B: null }; // up (build 214): it carries the plane, and the plane stood at its goal: she may build
  }
  function reset(Fl) { Fl.hand = 0; Fl.B = null; Fl.stuck = false; Fl.stood.fill(0); Fl.up = false; Fl.tried = false; Fl.busy = -Infinity; Fl.looked = -Infinity; Fl.miss = 0; }
  const rot = (h, p, r, x, y, z, o) => { // a design vector turned by the roll about the nose, the pitch about the span and the heading about the world's up, in this order, into o
    const ch = Math.cos(h), sh = Math.sin(h), cp = Math.cos(p), sp = Math.sin(p), cr = Math.cos(r), sr = Math.sin(r), x1 = x * cr + z * sr, z1 = -x * sr + z * cr, y2 = y * cp - z1 * sp;
    o[2] = y * sp + z1 * cp; o[0] = x1 * ch - y2 * sh; o[1] = x1 * sh + y2 * ch; return o;
  };
  const W3 = new Float64Array(3), A = new Float64Array(6), b = new Float64Array(3);
  function stance(Wn, St, form, c, x, y, h, out) { // the stance over the ground: the heights under every wheel and pin of this form (the ghosts too) give the pitch and the roll by least squares, and the
    // height where every wheel and pin clears the ground by FT.gap or more, and so does every other joint. c: the plane's rest middle, which stays over (x, y). out: the design's own origin (x, y, z), then the heading, the pitch and the roll
    const P = St.pos, K = St.gearKind, R = FBF.PHYS.build.gear.radius, f = 1 << form, lim = 30 * D2R, Z = (a, b) => FBF.world.standZ(Wn, a, b);
    let p = FBF.world.sit(St, (i) => (St.fmJ[i] & f) !== 0).th, r = 0, z = Z(x, y);
    for (let it = 0; it < 8; it++) {
      const m = rot(h, p, r, c[0], c[1], c[2], W3), ox = x - m[0], oy = y - m[1], cp = Math.cos(p), sp = Math.sin(p), cr = Math.cos(r), sr = Math.sin(r); let n = 0; A.fill(0); b.fill(0);
      for (let i = 0; i < St.n; i++) { if (!K[i] || !(St.fmJ[i] & f)) continue; n++;
        const gx = P[i * 4], gy = P[i * 4 + 1], gz = P[i * 4 + 2], z1 = -gx * sr + gz * cr, w = rot(h, p, r, gx, gy, gz, W3), e = z + w[2] - (K[i] === 1 ? R : 0) - Z(ox + w[0], oy + w[1]), jp = gy * cp - z1 * sp, jr = -(gx * cr + gz * sr) * cp; // the height of the rim or the tip over the ground, and how it changes with the pitch and the roll
        A[0] += 1; A[1] += jp; A[2] += jr; A[3] += jp * jp; A[4] += jp * jr; A[5] += jr * jr; b[0] -= e; b[1] -= e * jp; b[2] -= e * jr; }
      if (!n) return false;
      A[3] += 1e-9; A[5] += 1e-9; // (a gear in one line gives no roll or no pitch: it stays)
      const c0 = A[3] * A[5] - A[4] * A[4], c1 = A[2] * A[4] - A[1] * A[5], c2 = A[1] * A[4] - A[2] * A[3], det = A[0] * c0 + A[1] * c1 + A[2] * c2; if (!(det > 1e-30)) return false;
      z += (b[0] * c0 + b[1] * c1 + b[2] * c2) / det; const dp = (b[0] * c1 + b[1] * (A[0] * A[5] - A[2] * A[2]) + b[2] * (A[1] * A[2] - A[0] * A[4])) / det, dr = (b[0] * c2 + b[1] * (A[1] * A[2] - A[0] * A[4]) + b[2] * (A[0] * A[3] - A[1] * A[1])) / det;
      p = Math.max(-lim, Math.min(lim, p + dp)); r = Math.max(-lim, Math.min(lim, r + dr)); if (Math.abs(dp) + Math.abs(dr) < 1e-7) break;
    }
    const m = rot(h, p, r, c[0], c[1], c[2], W3), ox = x - m[0], oy = y - m[1]; let up = -Infinity;
    for (let i = 0; i < St.n; i++) { if (!(St.fmJ[i] & f)) continue; const w = rot(h, p, r, P[i * 4], P[i * 4 + 1], P[i * 4 + 2], W3); up = Math.max(up, Z(ox + w[0], oy + w[1]) - w[2] + (K[i] === 1 ? R + FT.gap : K[i] === 2 ? FT.gap : 0.002)); }
    out[0] = ox; out[1] = oy; out[2] = up; out[3] = h; out[4] = p; out[5] = r; return true;
  }
  function clear(Wn, St, form, c, x, y, now, goal) { // how much higher than its stance the plane must stand while it turns there, so that no wheel, no pin and no other joint of the form meets the ground on the way (a leg on the ground would hold the turn by its friction): the heights
    // at six poses between the pose now and the goal, with the rest middle c over (x, y). 0 once the plane stands within 2 degrees of its stance
    const P = St.pos, K = St.gearKind, R = FBF.PHYS.build.gear.radius, f = 1 << form, dp = goal[4] - now[4], dr = turned(goal[5] - now[5]), h = goal[3]; if (Math.hypot(dp, dr) < 2 * D2R) return 0;
    let top = -Infinity; const zc = goal[2] + rot(h, goal[4], goal[5], c[0], c[1], c[2], W3)[2]; // zc: the rest middle's height at the stance
    for (let t = 0; t < 6; t++) { const p = now[4] + dp * t / 6, r = now[5] + dr * t / 6; for (let i = 0; i < St.n; i++) { if (!(St.fmJ[i] & f)) continue; const w = rot(h, p, r, P[i * 4] - c[0], P[i * 4 + 1] - c[1], P[i * 4 + 2] - c[2], W3), z = FBF.world.standZ(Wn, x + w[0], y + w[1]) - w[2] + (K[i] === 1 ? R : 0); if (z > top) top = z; } }
    return Math.max(0, top + 0.005 - zc);
  }
  function angles(q, o, out) { // the heading, the pitch and the roll of the turn q[o..] (x, y, z, w), into out[3..5]. Returns how far the turned up points up
    const qx = q[o], qy = q[o + 1], qz = q[o + 2], qw = q[o + 3], r01 = 2 * (qx * qy - qw * qz), r11 = 1 - 2 * (qx * qx + qz * qz), r21 = 2 * (qy * qz + qw * qx), r20 = 2 * (qx * qz - qw * qy), r22 = 1 - 2 * (qx * qx + qy * qy);
    out[3] = Math.atan2(-r01, r11); out[4] = Math.asin(Math.max(-1, Math.min(1, r21))); out[5] = Math.atan2(-r20, r22); return qx === 0 && qy === 0 && qz === 0 && qw === 0 ? -1 : r22;
  }
  function pose(f, o, c, out) { // the plane's pose in a summary (f from o on), as stance gives one: the design's own origin, the heading, the pitch, the roll. Returns how far its own up points up
    const up = angles(f, o + 20, out), m = rot(out[3], out[4], out[5], c[0], c[1], c[2], W3); for (let i = 0; i < 3; i++) out[i] = f[o + 1 + i] - m[i]; return up;
  }
  const turned = (a) => a - 2 * Math.PI * Math.round(a / (2 * Math.PI)), apart = (a, b, mm, deg) => Math.abs(a[2] - b[2]) > mm || Math.abs(turned(a[4] - b[4])) > deg * D2R || Math.abs(turned(a[5] - b[5])) > deg * D2R;
  function missing(Fl, S, list) { // the leg wires of her form that do not stand whole on the plane, by her copy of it (not built, snapped, or with an end on another piece): into list (or only their count)
    const St = Fl.St; let n = 0; for (const k of Fl.legs) { if (!((St.fmP[k] >> S.form) & 1)) continue; const i = St.lnk[k * 4], j = St.lnk[k * 4 + 1]; if ((S.mrk[k] & 100) !== 0 || S.on[i] !== 1 || S.on[j] !== 1 || S.gone[i] !== 0 || S.gone[j] !== 0) { if (list) list[n] = k; n++; } }
    return n;
  }
  function wheels(Fl, K, Wn, S, k) { // build 362 (Tony, 2026-12-30, 09:12: "The player is meant to have to [turn] them off. In the air if they want em for landing."): a leg that the plane had and lost waits while an engine is on (proc/keeper.js's runs), in the air and on the ground. S.noLeg marks its wires, and the spider leaves them alone (proc/spider.js's can).
    // Once all engines are off she builds them: in the air at once, and on the ground when the float holds the plane (a leg that she built under a plane that slid on its belly kept the others from their places). stood: the wires that stood in this form. The first legs of a larger plane never stood, so they go on as it grows
    const St = Fl.St; let n = 0; Fl.wait.fill(0); for (const k of Fl.legs) { const i = St.lnk[k * 4], j = St.lnk[k * 4 + 1], bad = (S.mrk[k] & 100) !== 0 || S.on[i] !== 1 || S.on[j] !== 1 || S.gone[i] !== 0 || S.gone[j] !== 0; if (!((St.fmP[k] >> S.form) & 1)) Fl.stood[k] = 0; else if (!bad) Fl.stood[k] = 1; if (bad && Fl.stood[k] === 1) { Fl.wait[k] = 1; n++; } }
    const w = n > 0 && (FBF.keeper.runs(K, Wn) || FBF.keeper.scrapes(K, k)) ? Fl.wait : null; if ((w === null) !== (S.noLeg === null)) S.ver = -1; S.noLeg = w;
  }
  const put = (I, s, a, on) => { const IN = FBF.inputs; if (a && !(IN.insert(I, s, 16, 0, a[0], a[1]) && IN.insert(I, s, 16, 1, a[2], a[3]) && IN.insert(I, s, 16, 2, a[4], a[5]))) return false; return on === null || IN.insert(I, s, 16, 3, on, 0); };
  // ---- a hand pushes the plane back (proc/shove.js). Tony, 2026-12-31, 18:10 UTC: "a long press on the nose should push the plane back slowly"
  function push(Fl, K, Wn, S, Sx, ring, I, k) { // one look at a plane that a hand pushes: the float carries it, and its goal walks straight back over the ground at Fl.hand (m/s). Where the ground rises like a wall, or the plane hardly moves, it stays (Fl.stuck)
    const H = FBF.PHYS.shove, o = FBF.ring.at(ring, ring.newest), f = ring.f, g = Fl.g, t = ring.newest / T.rate; pose(f, o, Sx.c, g); let B = Fl.B; if (!B) { B = Fl.B = { x: f[o + 1], y: f[o + 2], h: g[3], s: 0, k: k, t: t, was: 0, at: 0, z: NaN }; Fl.stuck = false; } else if (k - B.k < 4) return; // (30 goals a second)
    const ex = Math.sin(B.h), ey = -Math.cos(B.h), now = (f[o + 1] - B.x) * ex + (f[o + 2] - B.y) * ey, G = Fl.goal, c = Sx.c, to = (s) => { if (!stance(Wn, Fl.St, S.form, c, B.x + s * ex, B.y + s * ey, B.h, G)) return NaN; return G[2] + rot(G[3], G[4], G[5], c[0], c[1], c[2], W3)[2]; }; // to: the goal s m behind the start. Returns the height of the balance point there
    let s = Math.min(B.s + Fl.hand * (k - B.k) / T.rate, now + H.lead); B.k = k; if (now - B.was > 0.3 * Fl.hand * H.stop) { B.was = now; B.t = t; Fl.stuck = false; } else if (t - B.t > H.stop + FT.on) { Fl.stuck = true; s = now; } // (the first half second takes the weight)
    if (!(B.z === B.z)) B.z = to(0); let z = to(s); if (!(z === z)) return; if (z - B.z > H.steep * Math.max(0.04, s - B.at)) { s = B.at; to(s); } else if (s - B.at > 0.04) { B.z = z; B.at = s; } B.s = s;
    G[2] += clear(Wn, Fl.St, S.form, c, B.x + s * ex, B.y + s * ey, g, G); Fl.up = false; Fl.tried = false; put(I, k + 1, G, 1 + Fl.hand); }
  function plan(Fl, K, Wn, S, Sx, ring, I, k, live) { // once for each drawn frame's answer, after the spider's own plan. K: the keeper's state after step k. Its inputs come at step k + 1
    if (!live || !I.live || !S || ring.newest < 0) return;
    if (Fl.hand > 0) { push(Fl, K, Wn, S, Sx, ring, I, k); return; } if (Fl.B) { Fl.B = null; Fl.stuck = false; if (K[42] === 1) put(I, k + 1, null, 1); return; }
    if (K[2] === 0) Fl.tried = false; // the plane moves
    if (S.now !== 0 || S.hang > 0 || S.bent > 0) Fl.busy = k; // (build 218: hang, what broke off and still lies in the step, and bent, the sticks that stand too far off to glue: the webs bring both back)
    Fl.miss = missing(Fl, S, null); if (K[42] !== 1) Fl.up = false;
    const st = K[42], low = FBF.keeper.top(K) <= FT.lever; if (st === 2 || st >= 4 /* the spider's string holds the plane: proc/snag.js */ || !low || !FBF.keeper.resting(K, Wn) || k - Fl.looked < (st === 1 ? LOOK * T.rate : 12)) return;
    const o = FBF.ring.at(ring, ring.newest), f = ring.f, up = pose(f, o, Sx.c, Fl.g); Fl.looked = k; if (up < Math.cos(FT.tilt * D2R)) return; // it lies too far over: the crane's work (proc/crane.js)
    let x = f[o + 1], y = f[o + 2], h = Fl.g[3]; if (st === 1) { const m = Fl.sent; for (let i = 0; i < 3; i++) m[i] = K[44 + i]; angles(K, 47, m); h = m[3]; const w = rot(h, m[4], m[5], Sx.c[0], Sx.c[1], Sx.c[2], W3); x = m[0] + w[0]; y = m[1] + w[1]; } // while it acts: the goal that the steps hold, and the stance at that goal's own place
    if (!stance(Wn, Fl.St, S.form, Sx.c, x, y, h, Fl.goal)) return; const off = apart(Fl.g, Fl.goal, 0.015, 3), on = !apart(Fl.g, Fl.goal, 0.004, 1), up2 = st === 3 ? 0 : clear(Wn, Fl.St, S.form, Sx.c, x, y, Fl.g, Fl.goal); Fl.goal[2] += up2; // (up2: first over the stance, level, then down to it)
    if (st === 1 && on && K[43] >= 1) Fl.up = true;
    const work = k - Fl.busy <= (S.unfit > 0 ? WAIT : FT.rest) * T.rate;
    if (st === 3) { if (work || Fl.miss > 0) put(I, k + 1, null, 1); return; } // she has work again while the plane comes down: up again, to the same goal
    if (st === 0) { if ((work || Fl.miss > 0 || (!Fl.tried && off)) && FBF.keeper.lies(K, ring)) put(I, k + 1, Fl.goal, 1); return; } // (lies, build 284: a wreck wobbles first, and once it lies still the float takes it)
    const end = !work && Fl.miss === 0 && on; if (end) Fl.tried = true; // she is done, and the plane stands where its legs reach the ground
    if (end || apart(Fl.goal, Fl.sent, 0.001, 0.2)) { Fl.goal[0] = Fl.sent[0]; Fl.goal[1] = Fl.sent[1]; put(I, k + 1, Fl.goal, end ? 0 : null); } // another form's legs, or another ground: a new goal, at the same place
  }
  const SLOW = 1; // m/s: near the ground and slower than this, with the throttle at its center or under it, the plane is about to rest
  function waits(Fl, K, Wn, ring) { // build 214 (Tony, 2026-12-22, 21:04: "then it floats after settling and repairs begin"): does the spider wait with her parts? On the ground she builds only while the float holds the plane at its stance. A leg that she built under a plane on its belly pushed that side up, and
    // the plane fell on its other side (build 213's phone run). With the throttle past its center she goes on, as in the air
    if (ring.newest < 0 || (K[42] === 1 && Fl.up) || FBF.keeper.top(K) > FT.lever || !FBF.keeper.low(Wn, ring, ring.newest)) return false; const o = FBF.ring.at(ring, ring.newest), f = ring.f; return Math.hypot(f[o + 4], f[o + 5], f[o + 6]) < SLOW;
  }
  const pace = (K, Wn) => (K[42] === 1 || (FBF.keeper.top(K) <= FT.lever && FBF.keeper.resting(K, Wn)) ? FBF.PHYS.spider.ground : 1); // build 214 (Tony, 2026-12-23, 21:30: "Stopped onbthe ground engines off, the spider should repair 3x as fast."): how many times as fast as in the air she works: at rest on the ground with the throttle at its center or under it (build 239: with no float too, on a plane that lies over)
  const reels = (K) => K[42] === 1 && K[43] >= 1; // build 218: do the spider's webs pull the plane into its shape (PHYS.reel; proc/keeper.js's carry): while the float carries it with its whole share (build 239)
  return { make: make, reset: reset, waits: waits, pace: pace, reels: reels, wheels: wheels, stance: stance, pose: pose, plan: plan, missing: missing, rot: rot, clear: clear };
})();
