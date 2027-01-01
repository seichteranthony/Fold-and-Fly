// The sling: how the spider's string holds a whole plane. Tony, 2026-12-31, 18:10 UTC: "the crane should build outside the river and pull us out, tree hangs should always make a knot above that appears to support the plane above its center of gravity, and moves the way the crane moves to pull the plane."
// One knot stands a rope's length over the balance point, and strands go from it to the plane's nose, its tail and its two wings. The knot goes first. The plane hangs under it as a load hangs on a crane: it comes along behind, it leans with the rope, and it swings out when the knot stands still
// - The crane takes a plane out of the river with it (proc/crane.js), and the crew takes one out of a tree with it (proc/snag.js). Up to build 415 a plane in a tree floated to its place, and a string showed only when a limb stood near over it
// - Its force is the float's (particle/frame.wgsl's airL): a push through the balance point, the same for each gram, so it bends no stick. The pages' goals are inputs of kind 16 with the state 4, or 5 and more (proc/keeper.js's carry), and the knot's own motion is the logic's, a step at a time (hang). So a replay holds it
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.sling = (function () {
  'use strict';
  const N = FBF.PHYS.hoist, g = FBF.PHYS.g, dt = 1 / FBF.TIME.rate;
  const V = 181, L = 182, C = 183, ON = 186, X = 187, U = 190, S = 193; // the keeper's numbers: V the speed of a push (m/s; proc/shove.js), L the rope's length (m; 0: no sling), C the balance point in the design, ON 1 while the knot stands, X the knot (m, in the world), U its speed, S how far the load hangs off to the side of it along x and y (m), and how fast that changes
  const O = new Float64Array(7), M = new Float64Array(3); // the pose that the step brings the plane to: the place of the design's own origin and the turn
  function turned(x, y, z, w, a, b, c) { const p = 2 * (y * c - z * b), q = 2 * (z * a - x * c), r = 2 * (x * b - y * a); M[0] = a + w * p + y * r - z * q; M[1] = b + w * q + z * p - x * r; M[2] = c + w * r + x * q - y * p; return M; }
  function hang(K) { // the knot and the load in one step: the pose for the step, into O. K[44..50]: the goal's pose
    const l = K[L], c = C, fast = K[42] >= 5 ? 16 * (K[42] - 5) : 0; turned(K[47], K[48], K[49], K[50], K[c], K[c + 1], K[c + 2]); const tx = K[44] + M[0], ty = K[45] + M[1], tz = K[46] + M[2] + l; // where the knot goes to
    if (K[ON] === 0) { K[ON] = 1; K[X] = tx; K[X + 1] = ty; K[X + 2] = tz; K.fill(0, U, S + 4); }
    const dx = tx - K[X], dy = ty - K[X + 1], dz = tz - K[X + 2], d = Math.hypot(dx, dy, dz), a = fast ? 4 * fast : N.gain, v = Math.min(fast || N.pull, Math.sqrt(1.6 * a * d), d / dt), k = d > 1e-9 ? v / d : 0; let ex = k * dx - K[U], ey = k * dy - K[U + 1], ez = k * dz - K[U + 2]; const e = Math.hypot(ex, ey, ez), f = e > a * dt ? a * dt / e : 1; ex *= f; ey *= f; ez *= f; // it starts and stops evenly
    K[U] += ex; K[U + 1] += ey; K[U + 2] += ez; for (let i = 0; i < 3; i++) { K[X + i] += dt * K[U + i]; O[i] = K[44 + i]; } for (let i = 0; i < 4; i++) O[3 + i] = K[47 + i]; if (fast) return O; // (the swing into flight: the plane goes at its goal, and the knot flies ahead)
    const w = Math.sqrt(g / l); for (let i = 0; i < 2; i++) { K[S + 2 + i] += dt * (-w * w * K[S + i] - 2 * N.calm * w * K[S + 2 + i]) - (i ? ey : ex); K[S + i] += dt * K[S + 2 + i]; } // a load on a rope: what the knot gains in speed the load lacks
    const m = Math.hypot(K[S], K[S + 1]), q = m > 0.5 * l ? 0.5 * l / m : 1, sx = q * K[S], sy = q * K[S + 1], h = Math.sqrt(l * l - sx * sx - sy * sy), rx = sy / l, ry = -sx / l, rw = 1 + h / l, n = 1 / Math.hypot(rx, ry, rw), qx = K[47], qy = K[48], qz = K[49], qw = K[50], x = n * rx, y = n * ry, r = n * rw; // the turn that takes the world's up to the rope's way (from the load to the knot), after the goal's own turn
    O[3] = r * qx + x * qw + y * qz; O[4] = r * qy + y * qw - x * qz; O[5] = r * qz + x * qy - y * qx; O[6] = r * qw - x * qx - y * qy; turned(O[3], O[4], O[5], O[6], K[c], K[c + 1], K[c + 2]); O[0] = K[X] + sx - M[0]; O[1] = K[X + 1] + sy - M[1]; O[2] = K[X + 2] - h - M[2]; return O;
  }
  // ---- the page's part
  const G = new Float64Array(10), W = new Float64Array(3);
  function goal(c, at, h, p, r, rope) { // the pose with the balance point c (in the design) at a place, for send: the design's own origin, the heading, the pitch and the roll (proc/float.js's angles), then c and the rope
    const m = FBF.float.rot(h, p, r, c[0], c[1], c[2], W); for (let i = 0; i < 3; i++) { G[i] = at[i] - m[i]; G[6 + i] = c[i]; } G[3] = h; G[4] = p; G[5] = r; G[9] = rope; return G; }
  function send(I, s, a, v) { // a goal (or none) and the state (or none) into the log at step s
    const P = FBF.inputs.insert; return (!a || (P(I, s, 16, 0, a[0], a[1]) && P(I, s, 16, 1, a[2], a[3]) && P(I, s, 16, 2, a[4], a[5]) && (a.length < 10 || (P(I, s, 16, 4, a[6], a[7]) && P(I, s, 16, 5, a[8], a[9]))))) && (v === null || P(I, s, 16, 3, v, 0)); }
  function bridle(St, on, c, up) { // the four joints that the strands go to: near the nose, the tail and the middle of each wing, on the side that looks up. up: the world's up in the design
    const P = St.pos; let w = 0; for (let j = 0; j < St.n; j++) if (on[j]) w = Math.max(w, Math.abs(P[j * 4] - c[0])); return [0, 1, 2, 3].map((q) => { let m = -Infinity, b = -1; for (let j = 0; j < St.n; j++) if (on[j]) { const x = P[j * 4] - c[0], y = P[j * 4 + 1] - c[1], z = P[j * 4 + 2] - c[2], h = x * up[0] + y * up[1] + z * up[2], s = h + (q === 0 ? y : q === 1 ? -y : -Math.abs(x + (q === 2 ? 0.5 : -0.5) * w) - Math.abs(y)); if (s > m) { m = s; b = j; } } return b; }); }
  const TIE = [[1, 0, 0.6], [-0.5, 0.87, -0.4], [-0.5, -0.87, 0.5], [0.2, 0.3, 1]], R = 0.02; // the knot's own turns
  function lines(K, v, n, pads, top) { // the knot with its strands, and its rope up to top (or none), after the n points that are in v already (4 floats a point: render/draw.wgsl's vsC). Returns the count of points
    if (K[ON] === 0 || 4 * (n + 18) > v.length) return n; const x = K[X], y = K[X + 1], z = K[X + 2], pt = (a, b, c, d) => { v[4 * n] = a; v[4 * n + 1] = b; v[4 * n + 2] = c; v[4 * n + 3] = d; n++; };
    if (top) { pt(top[0], top[1], top[2], 6.98); pt(x, y, z, 6.98); } for (const [a, b, c] of TIE) { pt(x - R * a, y - R * b, z - R * c, 6.98); pt(x + R * a, y + R * b, z + R * c, 6.98); } for (const j of pads) if (j >= 0) { pt(x, y, z, 6.92); pt(j, 0, 0, 8.92); } return n; }
  return { V: V, L: L, C: C, ON: ON, X: X, U: U, S: S, hang: hang, goal: goal, send: send, bridle: bridle, lines: lines, turned: turned };
})();
