// The brush (spec 5.1: "stylized caligraphy black brush on white paper"). It goes after render/draw.wgsl in one module, so its strokes stand on the same points as the plain drawing (stickEnds, paperOf, pjoint).
// Three small kernels run before the draw: loadC reads each stick's bends (its load as a share of what breaks it, and its shake), paperB each paper square's corners, and strokeC writes the strokes. The strokes then draw from one buffer.
// Tony's calls: "The brush doesn't draw tiles or paper squares (strokes on broken seams till the square flies free.)" (Dec 18), "the wings overall, the outlines, are one stroke" (Dec 18), ribs under paper "from white to black at 90% break strain and to red
// at 99%. Smoothly" (Dec 18), open sticks "brown single strokes fading to flashing orange past 90% and red at 99" (Dec 12), lines that hold still in calm air, "And more shake makes the strokes shorter, too." (Dec 24)
struct Brush {
  s: vec4<f32>,  // the picture's scale (its width over 1080 px), the game time (s), the game time since the draw before (s), 1 in dark mode
  v: vec4<f32>,  // the picture's size (px), the sticks that are on the plane, the free paper edges
  g: vec4<f32>,  // the glue's break bend (rad), its grip (N), the wood's push that snaps it (N), 1 on a plane that was set (no shake from the jump)
  p: vec4<f32>,  // the paper squares that are on the plane, where mrk holds the sticks' counts of builds (particle/frame.wgsl's cntAt), the real time since the draw before (s), the game time of the steps since the last reading of the shake (s; 0: no reading in this draw)
  l: vec4<f32>,  // the cells of a loose sheet to a side in this view (8, 4 or 2, by its size on the screen: brush.js's cells), and in the small viewport; 0, 0
}
struct Stroke { // one piece of a brush stroke: from a to b
  a: vec4<f32>,  // its start, and its width there (m; 0: nothing to draw)
  b: vec4<f32>,  // its end, and its width there
  p: vec4<f32>,  // the point before its start on the same stroke, and 1 where there is one
  n: vec4<f32>,  // the point after its end, and 1 where there is one
  u: vec4<f32>,  // how far along the whole stroke it starts and ends (m), the stroke's length (m), its seed
  c: vec4<f32>,  // its kind (0 ink, 1 an open stick, 2 a rib under paper, 3 a leg's wire, 4 a stick of the crane, 5 a strand of a web, 6 a leg that is not there yet, 7 a crease of the paper, 8 a stick of five ants, 9 their antennae out of a seam), its load at its start and at its end (ink: how far it stands toward the eye, in its own widths, and to its side, in half widths. 4 to 6: how strong it shows), its shake (0 to 1)
}
const OVER = 5.0; const K_INK = 0.0; const K_STICK = 1.0; const K_RIB = 2.0; const K_WIRE = 3.0; const K_WOOD = 4.0; const K_WEB = 5.0; const K_PALE = 6.0; const K_FOLD = 7.0; const K_ANTS = 8.0; const K_FEEL = 9.0;
@group(0) @binding(24) var<uniform> bru: Brush;
@group(0) @binding(25) var<storage, read_write> ldw: array<vec4<f32>>; // 6 a stick: its drawn ends with its load at each, its two middles with its shake and its age since a break (s), then its bends at the last reading of its shake with its kind of break and its two slow loads
@group(0) @binding(26) var<storage, read> ldr: array<vec4<f32>>;
@group(0) @binding(27) var<storage, read_write> qcw: array<vec4<f32>>; // 4 a paper square: its corners. w: 0 no paper, 1 whole on its sticks, 2 loose; how far its outside faces the eye; its kind; 0
@group(0) @binding(28) var<storage, read> qcr: array<vec4<f32>>;
@group(0) @binding(29) var<storage, read> pln: array<vec4<u32>>; // brush.js's plan: 4 vec4s a stick, then a free paper edge
@group(0) @binding(30) var<storage, read_write> skw: array<Stroke>;
@group(0) @binding(31) var<storage, read> skr: array<Stroke>;
@group(0) @binding(32) var btex: texture_2d<f32>; // a noise of 256 by 256, for the bristles and the paper's grain
@group(0) @binding(33) var bsam: sampler;
@group(0) @binding(34) var<uniform> its: array<vec4<u32>, 4096>; fn itOf(i: u32) -> u32 { return its[i >> 2u][i & 3u]; } // what is on the plane (brush.js's shape): its sticks, then its free paper edges, then its paper squares. The kernels and the strokes take these alone. Up to brush game 4 they went through all that the plane could ever hold: 7,610 strokes for a start plane of 393 sticks

@group(0) @binding(35) var<storage, read> fdt: array<vec4<f32>>; // the creases' table (brush.js's folds). First how far the creases went (m) and one over the plane's weight on a square meter of its wings (m2/N), then 3 vec4s a paper square: (its corners' order, its neighbors to the left and to the right, its strip's panels, one over the strip's area), how far aft its corners lie in the design (front left, aft left, aft right, front right; m), and how far along the span its two ribs lie, with a second neighbor to each side
@group(0) @binding(36) var<storage, read_write> fow: array<vec4<f32>>; // a paper square. One that lies whole on its sticks: how hard the air pulls at its strip, in shares of the plane's weight, as the creases show it, and WHOLE. One that hangs loose or flies: how far it ripples and how far it curls (rad), where its ripple is (rad), and which way it bends (rad)
@group(0) @binding(37) var<storage, read> fob: array<vec4<f32>>;
@group(0) @binding(39) var<storage, read_write> clw: array<vec4<f32>>; // the loose squares of this picture, SHW vec4s each: its number, and by how much it stands higher than its flat sheet (m), so no bent end goes under the ground. Then its bend at BENDS + 1 places of its length (bendAt), and the points round it (RIMS)
@group(0) @binding(56) var<storage, read_write> cli: array<atomic<u32>>; // the three draws of them: their sheets, the strokes round them, and those where they turn away from the eye. Then the same three for the small viewport
@group(0) @binding(57) var<storage, read> clr: array<vec4<f32>>;
@group(0) @binding(38) var<storage, read> air: array<vec4<f32>>; // the step's air (particle/frame.wgsl's adn)

fn glueShare2(k: u32, e: u32, c: u32) -> f32 { // particle/frame.wgsl's glueShare: each glued end's own strength
  var x = (k * 2u + e + 0x9e3779b9u) ^ (c * 0x85ebca6bu); x = x ^ (x >> 16u); x = x * 0x7feb352du; x = x ^ (x >> 15u); x = x * 0x846ca68bu; x = x ^ (x >> 16u);
  return 1.0 + SCATTER * (2.0 * (f32(x >> 9u) / 8388608.0) - 1.0);
}
fn pgap(a: u32, b: u32) -> vec3<f32> { // from joint a to joint b, with the low parts of their places: far down the valley the high part alone misses by a tenth of a millimeter or more, which reads as a pull that no glue holds
  return (pos[2u * b].xyz - pos[2u * a].xyz) + (pos[2u * b + 1u].xyz - pos[2u * a + 1u].xyz);
}
// The load that a line shows. Tony, 2026-12-25, 17:58: "The force lines on wings and stuff need a half second fade on, so that chatter doesn't appear." First a slow load: it takes FADE s of the player's time to come up to the load and a fifth of that to fall, so a load that flickers half of the time never gets far, and one that lasts shows in full. Then the line follows the slow load softly, up and down
fn slowly(was: vec2<f32>, now: vec2<f32>) -> vec2<f32> { let dt = bru.p.z; return select(now + (was - now) * exp(-5.0 * dt / FADE), min(now, was + now * dt / FADE), now > was); }
fn follow(was: vec2<f32>, to: vec2<f32>) -> vec2<f32> { return mix(max(was, vec2<f32>(0.0)), to, 1.0 - exp(-bru.p.z / (0.25 * FADE))); }
@compute @workgroup_size(64) fn loadC(@builtin(global_invocation_id) gi: vec3<u32>) { // a thread a stick
  if (gi.x >= u32(bru.v.z)) { return; } let k = itOf(gi.x);
  let m = mrk[k]; let o = 6u * k; if ((m & 64u) != 0u) { ldw[o] = vec4<f32>(0.0, 0.0, 0.0, -1.0); ldw[o + 4u].w = -1.0; return; } // it is not there
  let ants = select(0.0, 64.0, (mrk[u32(bru.p.y) + k] & 0x1000u) != 0u); // 64 more in the kind of break: five of the Hundred Ants are this stick (proc/ants.js)
  if ((m & 0x40000000u) != 0u) { let q = stickEnds(k); ldw[o] = vec4<f32>(q[0], 0.0); ldw[o + 1u] = vec4<f32>(q[3], 0.0); ldw[o + 2u] = vec4<f32>(q[1], 0.0); ldw[o + 3u] = vec4<f32>(q[2], 99.0); ldw[o + 4u] = vec4<f32>(0.0, 0.0, 0.0, ants); ldw[o + 5u] = vec4<f32>(0.0); return; } // build 292: a stick of a body that slides out or in (slide.wgsl): a picture, with no load on its glue
  let lk = lnk[k]; let p = stickEnds(k); let L = bitcast<f32>(lk.z); let ab = pgap(lk.x, lk.y); let l = length(ab); let e = ab / max(l, 1e-9); let er = flapEnds(k, lne[3u * k].xyz);
  let bi = qrot(trn[2u * lk.x], er[0]) - e; let bj = qrot(trn[2u * lk.y], er[1]) - e; let si = glueShare2(k, 0u, 0u); let sj = glueShare2(k, 1u, 0u);
  let f = lne[3u * k].w * (l - L); let ax = select(-f / bru.g.z, f / (bru.g.y * min(si, sj)), f > 0.0); // its pull against its glue, or its push against the wood
  var la = max(length(bi) / (bru.g.x * si), ax); var lb = max(length(bj) / (bru.g.x * sj), ax); if ((m & 39u) != 0u) { la = 0.0; lb = 0.0; } // a broken stick holds no load
  let w4 = ldw[o + 4u]; let was = select(w4.w, w4.w - 64.0, w4.w >= 64.0); let dt = bru.s.z; var sh = ldw[o + 2u].w; var age = ldw[o + 3u].w; let mk = f32(m & 39u); let since = bru.p.w; let anew = was < 0.0 || bru.g.w > 0.5; let wi = w4.xyz; let wj = ldw[o + 5u].xyz;
  if (anew) { sh = 0.0; age = select(99.0, 9.0, mk > 0.0); } else {
    sh *= exp(-dt / 0.25); if (since > 0.0) { sh = max(sh, smoothstep(8.0, 220.0, max(length(bi - wi), length(bj - wj)) / (since * bru.g.x))); } // how fast its glue bends, in break bends a second, over the time of the steps that bent it (brush.js's draw)
    age = select(age + dt, 0.0, mk != was);
  }
  let keep = !anew && since <= 0.0; // its bends stay until the next reading
  var fl = min(vec2<f32>(la, lb), vec2<f32>(1.0)); if (bru.g.w < 0.5 && (m & 39u) == 0u) { let k = max(ldw[o + 5u].w, 0.0); let n = was < 0.0; fl = slowly(select(vec2<f32>(k % 1024.0, floor(k / 1024.0)) / 1023.0, vec2<f32>(0.0), n), fl); let sh2 = follow(select(vec2<f32>(ldw[o].w, ldw[o + 1u].w), vec2<f32>(0.0), n), fl); la = sh2.x; lb = sh2.y; }
  ldw[o] = vec4<f32>(p[0], la); ldw[o + 1u] = vec4<f32>(p[3], lb); ldw[o + 2u] = vec4<f32>(p[1], sh); ldw[o + 3u] = vec4<f32>(p[2], age); ldw[o + 4u] = vec4<f32>(select(bi, wi, keep), mk + ants); ldw[o + 5u] = vec4<f32>(select(bj, wj, keep), floor(fl.x * 1023.0 + 0.5) + 1024.0 * floor(fl.y * 1023.0 + 0.5)); // the two slow loads in one number
}
@compute @workgroup_size(64) fn paperB(@builtin(global_invocation_id) gi: vec3<u32>) { // a thread a paper square
  if (gi.x >= u32(bru.p.x)) { return; } let s = itOf(u32(bru.v.z + bru.v.w) + gi.x);
  let P = paperOf(s); let c = 0.25 * (P.c0 + P.c1 + P.c2 + P.c3); let nv = psd[s] * cross(P.c2 - P.c0, P.c3 - P.c1);
  qcw[4u * s] = vec4<f32>(P.c0, select(0.0, select(1.0, 2.0, P.K != 0u), P.on > 0.5)); qcw[4u * s + 1u] = vec4<f32>(P.c1, dot(nv, cam.eye.xyz - c) / max(length(nv) * distance(cam.eye.xyz, c), 1e-12)); qcw[4u * s + 2u] = vec4<f32>(P.c2, f32(P.K)); qcw[4u * s + 3u] = vec4<f32>(P.c3, 0.0);
}
// ---- The creases. Tony, 2025-11: "The desired graphics on the plane are not rippling shadows but rippling false folds, a crease with a high center and a small shadow inside the area of the crease propagates over the plane to give a feeling of airspeed and express the fragility of the paper." "The crease should be angular and feel like
// the wings shaking. [...] The effect should be slightly chaotic and based in the forces on the wing components." And 2026-12-11: "In the final graphics the crease and deflection will be visually amplified."
// A crease is one bent line that runs over the plane with the air, from the front to the tail. It breaks at the ribs, where the frame holds the paper. Its ink goes by the air's pull on each strip of a wing, so a calm wing stays clean
// ---- The loose paper. Tony, 2026-12-12, on a loose square: "Till its offscreen then it disappears. The visual representation will curl and ripple smoothly." The step flies a flat sheet (particle/frame.wgsl's papS), and the brush bends it.
// Paper bends one way at a time, like a rolled sheet. The air on its face curls it away from the wind, as far as the stiffness of such thin paper lets it, and a ripple runs over it with the air, at the creases' pace. A sheet that hangs on an edge or on two bends from there on. One that lies on the ground keeps a little curl, with its ends up
const WHOLE = 99.0;
struct Sheet { c0: vec3<f32>, c1: vec3<f32>, c2: vec3<f32>, c3: vec3<f32>, K: u32, O: vec3<f32>, l: f32, A: vec3<f32>, N: vec3<f32>, } // its flat corners and its kind (draw.wgsl's paperOf). It bends along A from the place O on, l long, and N is square to it there
fn way(v: vec3<f32>, f: vec3<f32>) -> vec3<f32> { let l = length(v); return select(f, v / max(l, 1e-20), l > 1e-9); }
fn corner4(S: Sheet, q: u32) -> vec3<f32> { return select(select(select(S.c0, S.c1, (q & 3u) == 1u), S.c2, (q & 3u) == 2u), S.c3, (q & 3u) == 3u); }
fn sheetOf(s: u32, turn: f32) -> Sheet { // turn: which way a flying sheet bends
  var S: Sheet; S.c0 = qcr[4u * s].xyz; S.c1 = qcr[4u * s + 1u].xyz; S.c2 = qcr[4u * s + 2u].xyz; S.c3 = qcr[4u * s + 3u].xyz; S.K = u32(qcr[4u * s + 2u].w + 0.5); let up = vec3<f32>(0.0, 0.0, 1.0); let side = vec3<f32>(1.0, 0.0, 0.0);
  if (S.K >= 1u && S.K <= 4u) { let i = corner4(S, S.K - 1u); let j = corner4(S, S.K); let far = 0.5 * (corner4(S, S.K + 1u) + corner4(S, S.K + 2u)); let a = way(j - i, side); S.O = 0.5 * (i + j); let d = far - S.O; let e = d - dot(d, a) * a; S.l = length(e); S.A = way(e, up); S.N = cross(a, S.A); return S; }
  if (S.K >= 5u && S.K <= 8u) { let q = S.K - 5u; let i = corner4(S, q + 1u); let j = corner4(S, q + 3u); let a = way(j - i, side); S.O = 0.5 * (i + j); let d = corner4(S, q) - S.O; let e = d - dot(d, a) * a; S.l = length(e); S.A = way(e, up); S.N = -cross(a, S.A); return S; }
  let e1 = way(S.c1 - S.c0, side); let d = S.c3 - S.c0; let e2 = way(d - dot(d, e1) * e1, up); S.O = 0.25 * (S.c0 + S.c1 + S.c2 + S.c3); S.l = 0.5 * (distance(S.c0, S.c1) + length(d)); S.A = cos(turn) * e1 + sin(turn) * e2; S.N = cross(e1, e2); return S;
}
fn leanAt(b: vec4<f32>, fast: bool, t: f32) -> f32 { let w = sin(RIPN * t - b.z); return select(b.y * t + b.x * (w + 0.5 * sin(b.z)), b.y * (t - 0.5) + b.x * (0.3 + 0.7 * t) * w, fast); } // how far (rad) the sheet stands off its flat place t of its length from where it bends (fast: it hangs there)
// Build 326 (Tony, 2026-12-29: "It's really jarring how the speed drops too near trees."): the bend of a loose sheet and the points round it are worked out once a picture, here, for both views. Up to build 323 each corner of each cell and each stroke round a sheet worked them out anew: 90,000 sines for one sheet in each view, and a wreck has 150 sheets.
// On Tony's phone they took 5 ms of the picture and 9 ms of the small viewport, more than the plane, the land and the trees together
const BENDS = 16u; const SHW = 50u; // the parts of a sheet's length between two such places, and a sheet's vec4s in the list: 1, BENDS + 1 and RIMS
fn reachOf(fast: bool) -> vec2<f32> { return select(vec2<f32>(-0.75, 0.75), vec2<f32>(0.0, 1.1), fast); } // from where to where they lie, in its lengths from the place where it bends
fn flatAt(S: Sheet, x: f32, y: f32) -> vec3<f32> { // the place on the flat sheet that lies x of the way from its first corner to its second and y to its fourth
  if (S.K >= 5u && S.K <= 8u) { if ((S.K & 1u) == 1u) { if (x + y < 1.0) { return S.c0 + x * (S.c1 - S.c0) + y * (S.c3 - S.c0); } return S.c2 + (1.0 - y) * (S.c1 - S.c2) + (1.0 - x) * (S.c3 - S.c2); } if (x > y) { return S.c1 + (1.0 - x) * (S.c0 - S.c1) + y * (S.c2 - S.c1); } return S.c3 + (1.0 - y) * (S.c0 - S.c3) + x * (S.c2 - S.c3); }
  return mix(mix(S.c0, S.c1, x), mix(S.c3, S.c2, x), y);
}
fn along(S: Sheet, F: vec3<f32>) -> f32 { return dot(F - S.O, S.A) / max(S.l, 1e-6); } // how far along its length a place on the flat sheet lies
fn bendAt(i: u32, S: Sheet, u: f32) -> vec4<f32> { // the bend of the sheet i of the list at the place u of its length: how far it stands there off its flat place, along A and along N (m), and the cosine and the sine of its lean. Past the last place it goes on straight
  let r = reachOf(S.K <= 8u); let c = clamp(u, r.x, r.y); let q = (c - r.x) / (r.y - r.x) * f32(BENDS); let j = min(u32(q), BENDS - 1u); let o = SHW * i + 1u + j; let p = mix(clr[o], clr[o + 1u], q - f32(j)); let d = (u - c) * S.l; return vec4<f32>(p.x + d * (p.z - 1.0), p.y + d * p.w, p.zw);
}
fn onBend(P: ptr<function, array<vec4<f32>, 17>>, S: Sheet, x: f32, y: f32) -> vec3<f32> { // the same place on the bent sheet that curlAt gives, from the bend P that a kernel has just worked out
  let F = flatAt(S, x, y); let u = along(S, F); let fast = S.K <= 8u; if (fast && u <= 1e-4) { return F; } let r = reachOf(fast); let c = clamp(u, r.x, r.y); let q = (c - r.x) / (r.y - r.x) * f32(BENDS); let j = min(u32(q), BENDS - 1u); let p = mix((*P)[j], (*P)[j + 1u], q - f32(j)); let d = (u - c) * S.l; return F + (p.x + d * (p.z - 1.0)) * S.A + (p.y + d * p.w) * S.N;
}
fn rimAt(e: u32) -> vec2<f32> { let f = f32(e % CURLN) / f32(CURLN); let g = e / CURLN; if (g == 0u) { return vec2<f32>(f, 0.0); } if (g == 1u) { return vec2<f32>(1.0, f); } if (g == 2u) { return vec2<f32>(1.0 - f, 1.0); } return vec2<f32>(0.0, 1.0 - f); } // where the points round a sheet lie on it, CURLN a side
fn curlAt(i: u32, S: Sheet, x: f32, y: f32) -> array<vec3<f32>, 2> { // the place on the bent sheet, and the way square to the sheet there
  let F = flatAt(S, x, y); let u = along(S, F); if (S.K <= 8u && u <= 1e-4) { return array<vec3<f32>, 2>(F, S.N); } let p = bendAt(i, S, u); return array<vec3<f32>, 2>(F + p.x * S.A + p.y * S.N, p.z * S.N - p.w * S.A);
}
fn bent(s: u32) { // a slot of time of a loose sheet's bend
  let dt = bru.s.z; var b = fow[s]; if (b.y > 0.5 * WHOLE || bru.g.w > 0.5) { b = vec4<f32>(0.0, 0.0, 6.2832 * hash1(f32(s) * 0.37), 6.2832 * hash1(f32(s) * 0.71 + 3.0)); }
  let S = sheetOf(s, b.w); let v = pap[6u * s + 1u].xyz; let sp = length(v); let vn = dot(v, S.N); let k = 0.72 * sp * S.l * S.l * S.l * FLEX; let x = -k * vn; let y = 0.4 * k * sp; let soft = 1.0 - exp(-dt / 0.12); // the air on its face (Pa: a flat plate's), and how far that bends a strip of the paper that is held in its middle (rad)
  b.y = mix(b.y, select(CURL * x / (CURL + abs(x)), select(-1.0, 1.0, S.N.z > 0.0) * LIES * (0.5 + hash1(f32(s) * 0.53 + 1.0)), S.K == 10u), soft); b.x = mix(b.x, RIPR * y / (RIPR + y), soft); b.z += dt * RIPV * sp * RIPN / max(S.l, 0.01); b.z -= 6.2831853 * floor(b.z / 6.2831853);
  if (S.K == 9u) { let e1 = way(S.c1 - S.c0, vec3<f32>(1.0, 0.0, 0.0)); let e2 = cross(S.N, e1); let to = atan2(dot(v, e2), dot(v, e1)); var d = to - b.w; d -= 6.2831853 * floor(d / 6.2831853 + 0.5); b.w += d * (1.0 - exp(-dt * length(v - vn * S.N) / 0.4)); } // it bends along the air that goes over it
  let fast = S.K <= 8u; let r = reachOf(fast); let du = (r.y - r.x) / f32(BENDS); var P: array<vec4<f32>, 17>; var at = vec2<f32>(0.0); var mid = vec2<f32>(0.0); // the bend along its length: the sum of its small parts, each at the lean in its middle, from the place where it bends on
  for (var j = 0u; j <= BENDS; j++) { let u = r.x + f32(j) * du; let e = leanAt(b, fast, u); P[j] = vec4<f32>(at, cos(e), sin(e)); if (!fast && 2u * j == BENDS) { mid = at; } let h = leanAt(b, fast, u + 0.5 * du); at += du * vec2<f32>(cos(h), sin(h)); }
  for (var j = 0u; j <= BENDS; j++) { P[j] = vec4<f32>(S.l * (P[j].x - mid.x - r.x - f32(j) * du), S.l * (P[j].y - mid.y), P[j].zw); }
  var low = 0.0; if (S.K == 9u) { var z = 1e9; for (var i = 0u; i < 9u; i++) { z = min(z, onBend(&P, S, 0.5 * f32(i % 3u), 0.5 * f32(i / 3u)).z); } low = max(0.0, min(min(S.c0.z, S.c1.z), min(S.c2.z, S.c3.z)) - z); }
  fow[s] = b; let o = SHW * atomicAdd(&cli[1], 1u); atomicAdd(&cli[5], 4u * u32(bru.l.x)); atomicAdd(&cli[9], 2u); atomicAdd(&cli[13], 1u); atomicAdd(&cli[17], 4u * u32(bru.l.y)); atomicAdd(&cli[21], 2u); clw[o] = vec4<f32>(f32(s), low, S.l / f32(CURLN), 0.0); for (var j = 0u; j <= BENDS; j++) { clw[o + 1u + j] = P[j]; }
  for (var e = 0u; e < RIMS; e++) { let c = rimAt(e); clw[o + 2u + BENDS + e] = vec4<f32>(onBend(&P, S, c.x, c.y) + vec3<f32>(0.0, 0.0, low), 1.0); }
}
@compute @workgroup_size(64) fn foldC(@builtin(global_invocation_id) gi: vec3<u32>) { // a thread a paper square: its strip's pull now, softly, or the bend of a loose one
  if (gi.x >= u32(bru.p.x)) { return; } let s = itOf(u32(bru.v.z + bru.v.w) + gi.x); let on = qcr[4u * s].w; if (on == 2.0) { bent(s); return; } if (on == 0.0) { return; }
  let r = fdt[1u + 3u * s]; let l = bitcast<u32>(r.z); if (l == 0u) { fow[s] = vec4<f32>(0.0, WHOLE, 0.0, 0.0); return; }
  var F = 0.0; for (var i = l & 0xffffu; i < (l & 0xffffu) + (l >> 16u); i++) { F += length(air[AIRH + AIRD * i + 6u].xyz); } let n = F * r.w * fdt[0].y;
  let b = fow[s]; fow[s] = vec4<f32>(select(slowly(vec2<f32>(select(0.0, b.x, b.y == WHOLE)), vec2<f32>(n)).x, n, bru.g.w > 0.5), WHOLE, 0.0, 0.0);
}
fn half16(v: u32, hi: bool) -> u32 { let r = select(v & 0xffffu, v >> 16u, hi); return select(r, 0xffffffffu, r == 0xffffu); }
fn onSq(s: u32) -> bool { if (s == 0xffffffffu) { return false; } return qcr[4u * s].w == 1.0; } // its paper lies whole on its sticks
fn faces(s: u32) -> bool { if (s == 0xffffffffu) { return false; } return qcr[4u * s].w == 1.0 && qcr[4u * s + 1u].w > 0.0; } // and its outside faces the eye
fn cosOf(s: u32) -> f32 { if (!onSq(s)) { return -1.0; } return qcr[4u * s + 1u].w; } // how squarely its outside faces the eye
fn midSq(s: u32) -> vec3<f32> { return 0.25 * (qcr[4u * s].xyz + qcr[4u * s + 1u].xyz + qcr[4u * s + 2u].xyz + qcr[4u * s + 3u].xyz); }
fn open(a: u32, b: u32, c: u32, d: u32) -> bool { // the surface of a or b ends at this edge. Its outline shows, but not through another surface (c and d) that goes on over the edge, with the eye on its outside and the first one behind it
  if (!(faces(c) && faces(d))) { return true; } let s = select(b, a, onSq(a)); let p = qcr[4u * c].xyz; let n = cross(qcr[4u * c + 2u].xyz - p, qcr[4u * c + 3u].xyz - qcr[4u * c + 1u].xyz); let e = dot(n, cam.eye.xyz - p); return dot(n, midSq(s) - p) * sign(e) > 0.0;
}
fn ptOf(j: u32) -> vec4<f32> { if (j == 0xffffffffu) { return vec4<f32>(0.0); } return vec4<f32>(pjoint(j), 1.0); }
fn loadAt(k: u32, j: u32) -> f32 { if (k == 0xffffffffu) { return -1.0; } let i = pln[4u * k].x & 0xffffu; return select(ldr[6u * k + 1u].w, ldr[6u * k].w, i == j); } // stick k's load at its end on joint j
fn fingered(a: f32, b: f32) -> f32 { return select(1.0, 1.0 - smoothstep(0.001, 0.004, abs(a - b)), a > 5.0 && abs(a - b) < 5.0); } // 0 where both joints of an edge lie on one trailing edge and a finger's pull bends it between them
fn cornerOf(s: u32, c: u32) -> vec3<f32> { let o = bitcast<u32>(fdt[1u + 3u * s].x); return qcr[4u * s + ((o >> (2u * c)) & 3u)].xyz; } // c: 0 front left, 1 aft left, 2 aft right, 3 front right
fn ribAt(s: u32, right: bool, way: f32) -> vec3<f32> { let a = fdt[2u + 3u * s]; let y = select(a.xy, a.wz, right); return mix(cornerOf(s, select(0u, 3u, right)), cornerOf(s, select(1u, 2u, right)), (way - y.x) / (y.y - y.x)); } // the place on square s's left or right rib that lies so far aft
fn foldR(m: f32, x: f32, i: f32) -> f32 { return hash1(floor(x * 97.0 + 0.5) * 0.73 + m * 5.17 + i * 2.39); }
fn foldAt(m: f32, x: f32) -> f32 { let c = fdt[0].x - m * FOLDS; let q = c / (3.5 * FOLDK); let f = q - floor(q); return c + FOLDK * (2.0 * mix(foldR(m, x, floor(q)), foldR(m, x, floor(q) + 1.0), f * f * (3.0 - 2.0 * f)) - 1.0); } // how far aft the crease m stands on the rib at x along the span. Each rib holds it at a place of its own, which wanders as the crease goes on, so the line shakes
fn folds(s: u32, T: u32) { // the pieces of the creases that cross square s, two at the most
  let r = fdt[1u + 3u * s]; if (bitcast<u32>(r.z) == 0u) { return; } let nb = bitcast<u32>(r.y); let nd = bitcast<u32>(fdt[3u + 3u * s].z); var nl = half16(nb, false); if (!onSq(nl)) { nl = half16(nd, false); } var nr = half16(nb, true); if (!onSq(nr)) { nr = half16(nd, true); } let hl = onSq(nl); let hr = onSq(nr); let me = fob[s].x;
  let na = select(me, 0.5 * (me + fob[select(s, nl, hl)].x), hl); let nc = select(me, 0.5 * (me + fob[select(s, nr, hr)].x), hr); if (max(na, nc) <= FOLDA) { return; }
  let y = fdt[2u + 3u * s]; let x = fdt[3u + 3u * s]; let lo = min(y.x, y.w); let hi = max(y.y, y.z); let way = fdt[0].x; let m0 = ceil((way - hi - FOLDK) / FOLDS); let m1 = floor((way - lo + FOLDK) / FOLDS);
  for (var i = 0u; i < 2u; i++) { let m = m0 + f32(i); if (m > m1) { return; } let ya = foldAt(m, x.x); let yb = foldAt(m, x.y); let fa = (ya - y.x) / (y.y - y.x); let fb = (yb - y.w) / (y.z - y.w);
    var t0 = 0.0; var t1 = 1.0; let d = fb - fa; if (abs(d) < 1e-5) { if (fa < 0.0 || fa >= 1.0) { continue; } } else { let p = -fa / d; let q = (1.0 - fa) / d; t0 = max(0.0, min(p, q)); t1 = min(1.0, max(p, q)); } if (t1 - t0 < 1e-3) { continue; } // the part of it that lies on this square
    let A = ribAt(s, false, ya); let B = ribAt(s, true, yb); let a = mix(A, B, t0); let b = mix(A, B, t1); let aft = normalize(cornerOf(s, 1u) + cornerOf(s, 2u) - cornerOf(s, 0u) - cornerOf(s, 3u)); let e = cam.eye.xyz - a; let el = length(e);
    let sa = smoothstep(FOLDA, FOLDB, na) * select(0.3, 1.0, hl); let sb = smoothstep(FOLDA, FOLDB, nc) * select(0.3, 1.0, hr); let ga = mix(sa, sb, t0); let gb = mix(sa, sb, t1);
    let lean = dot(aft, e) / el; let flat = 0.25 + 0.75 * sqrt(max(0.0, 1.0 - lean * lean)); let side = sign(dot(cross(b - a, e), aft)); // the shade lies aft of the crease, and it is as narrow as the wing looks from here
    var o = EMPTY; let wa = foldR(m, x.x, 91.0); let wb = foldR(m, x.y, 91.0); o.a = vec4<f32>(a, FOLDW * mix(0.25, 1.0, mix(wa, wb, t0)) * sqrt(ga) * flat + 1e-4); o.b = vec4<f32>(b, FOLDW * mix(0.25, 1.0, mix(wa, wb, t1)) * sqrt(gb) * flat + 1e-4); let v = B - A;
    o.p = vec4<f32>(a - v, 0.0); o.n = vec4<f32>(b + v, 0.0); if (t0 > 0.0) { o.p.w = 1.0; } else if (hl) { o.p = vec4<f32>(ribAt(nl, false, foldAt(m, fdt[3u + 3u * nl].x)), 1.0); } if (t1 < 1.0) { o.n.w = 1.0; } else if (hr) { o.n = vec4<f32>(ribAt(nr, true, foldAt(m, fdt[3u + 3u * nr].y)), 1.0); }
    o.u = vec4<f32>(mix(x.x, x.y, t0) + 4.0, mix(x.x, x.y, t1) + 4.0, 9.0, 40.0 + (m - 64.0 * floor(m / 64.0))); o.c = vec4<f32>(K_FOLD, side * ga, side * gb, max(0.0, lean) * max(o.a.w, o.b.w) + 0.002); o.u.z = cam.eye.w / el;  skw[T + i] = o; }
}
const EMPTY = Stroke(vec4<f32>(0.0), vec4<f32>(0.0), vec4<f32>(0.0), vec4<f32>(0.0), vec4<f32>(0.0), vec4<f32>(0.0));
@compute @workgroup_size(64) fn strokeC(@builtin(global_invocation_id) gi: vec3<u32>) { // a thread a stick, then a free paper edge, then a paper square. Each has its own place in the buffer, so the order of the strokes never changes
  let nS = u32(bru.v.z); let nF = u32(bru.v.w); if (gi.x >= nS + nF + u32(bru.p.x)) { return; } let q = itOf(gi.x);
  if (gi.x < nS + nF) {
    let w0 = pln[4u * q]; let w1 = pln[4u * q + 1u]; let ru = bitcast<vec4<f32>>(pln[4u * q + 2u]); let ou = bitcast<vec4<f32>>(pln[4u * q + 3u]); let i = w0.x & 0xffffu; let j = w0.x >> 16u; let stick = gi.x < nS;
    let s0 = half16(w0.z, false); let s1 = half16(w0.z, true); let s2 = half16(w0.w, false); let s3 = half16(w0.w, true); let A = gi.x; let B = nS + gi.x; // its two places
    let turn = (onSq(s0) && onSq(s1) && faces(s0) != faces(s1)) || (onSq(s2) && onSq(s3) && faces(s2) != faces(s3)); // the surface turns away from the eye here, so this is its edge in the picture
    let c0 = max(cosOf(s0), cosOf(s1)); let c1 = max(cosOf(s2), cosOf(s3)); let corner = onSq(s0) != onSq(s1) && onSq(s2) != onSq(s3); let seen = select(1.0, smoothstep(0.0, 0.06, max(c0, c1)) * mix(1.0, 0.70, smoothstep(0.03, 0.32, min(c0, c1))), corner); // a corner of a solid: no line where both its sides turn away, a full one where one does, and a lighter one where the eye sees both
    let ink = seen > 0.05 && (turn || ((onSq(s0) != onSq(s1)) && open(s0, s1, s2, s3)) || ((onSq(s2) != onSq(s3)) && open(s2, s3, s0, s1))); let cover = faces(s0) || faces(s1) || faces(s2) || faces(s3); let seed = f32(w1.z & 0xffu); var sh = 0.0;
    var o = EMPTY; var e = EMPTY;
    if (stick) {
      let a = ldr[6u * q]; let b = ldr[6u * q + 1u]; let c = ldr[6u * q + 2u]; let d = ldr[6u * q + 3u]; sh = c.w;
      let ants = ldr[6u * q + 4u].w >= 64.0;
      if (a.w >= 0.0) {
        let own = a.w > 0.0 || b.w > 0.0; let snapped = distance(c.xyz, d.xyz) > 1e-6; let hurt = d.w < 90.0; let hot = select(0.0, exp(-d.w / 0.5), hurt); // hot: red just after a break
        if (ants && (cover || ink)) { // five ants in the place of a stick, with paper on it: they are papered over, and their antennae poke out of the seam (Tony, 2026-12-28)
          let w = select(0.0, f32(max(w1.y & 0xffffu, w1.y >> 16u)) * 1e-6, ink) + 2.0 * FEEL; let l = distance(a.xyz, b.xyz); o.a = vec4<f32>(a.xyz, w); o.b = vec4<f32>(b.xyz, w); o.u = vec4<f32>(0.0, l, l, seed); o.c = vec4<f32>(K_FEEL, 0.0, 0.0, 0.0);
        } else if (cover && !ink && !hurt) { // a rib under the paper: one stroke along its whole line, as wide and as dark at each place as its load there
          let kp = half16(w1.w, false); let kn = half16(w1.w, true); let lp = loadAt(kp, i); let ln = loadAt(kn, j); let la = select(a.w, 0.5 * (a.w + lp), lp >= 0.0); let lb = select(b.w, 0.5 * (b.w + ln), ln >= 0.0);
          if (max(la, lb) > 0.12) { o.a = vec4<f32>(a.xyz, 0.0024 + 0.011 * min(1.0, la)); o.b = vec4<f32>(b.xyz, 0.0024 + 0.011 * min(1.0, lb)); o.p = ptOf(half16(w1.x, false)); o.n = ptOf(half16(w1.x, true)); o.u = vec4<f32>(ru.xyz, seed); o.c = vec4<f32>(K_RIB, la, lb, 0.0); }
        } else if (!cover && (!ink || hurt)) { // a stick in the open: a brown stroke with a colored head
          let wire = (w1.z & 0x20000u) != 0u; let w = select(STICKW, WIREW, wire); o.a = vec4<f32>(a.xyz, w); o.b = vec4<f32>(select(b.xyz, c.xyz, snapped), w); if (!hurt) { o.p = ptOf(half16(w1.x, false)); o.n = ptOf(half16(w1.x, true)); }
          o.u = vec4<f32>(ru.xyz, seed); if (hurt) { o.u = vec4<f32>(0.0, distance(o.a.xyz, o.b.xyz), distance(o.a.xyz, o.b.xyz), seed); } o.c = vec4<f32>(select(K_STICK, K_WIRE, wire), max(a.w, hot), max(b.w, hot), select(sh, 0.0, !own));
          if (ants) { let l = distance(o.a.xyz, o.b.xyz); o.a.w = ANTW; o.b.w = ANTW; o.p = vec4<f32>(0.0); o.n = vec4<f32>(0.0); o.u = vec4<f32>(0.0, l, l, seed); o.c.x = K_ANTS; } // in the open it is two lines with five little 8s between them
          if (snapped) { e = o; e.a = vec4<f32>(b.xyz, o.a.w); e.b = vec4<f32>(d.xyz, o.a.w); let l = distance(b.xyz, d.xyz); e.u = vec4<f32>(0.0, l, l, seed + 7.0); }
        }
      }
    }
    if (!stick) { let k = half16(w1.w, false); if (k != 0xffffffffu) { sh = ldr[6u * k + 2u].w; } } // a free edge shakes with the stick that carries its strip
    if (ink) { let w = max(vec2<f32>(f32(w1.y & 0xffffu), f32(w1.y >> 16u)) * 1e-6, vec2<f32>(select(0.0, 0.66 * ru.w, turn))) * seen * fingered(old[3u * i].w, old[3u * j].w); /* where a finger's pull bends an edge, the finger's own line is its ink (render/flex.wgsl, proc/grip.js) */ let pn = pln[4u * q].y; e = EMPTY; e.a = vec4<f32>(pjoint(i), w.x); e.b = vec4<f32>(pjoint(j), w.y); e.p = ptOf(half16(pn, false)); e.n = ptOf(half16(pn, true)); e.u = vec4<f32>(ou.xyz, f32((w1.z >> 8u) & 0xffu) + 100.0); let Pa = e.a.xyz; let near = select(select(s2, s0, onSq(s0)), select(s3, s1, onSq(s1)), turn && !faces(select(s2, s0, onSq(s0)))); let q = select(near, select(s2, s0, c0 >= c1), corner); let away = -sign(dot(cross(e.b.xyz - Pa, cam.eye.xyz - Pa), midSq(q) - Pa)); // the line stands outside the edge of what the eye sees, so its own paper hides none of it
      e.c = vec4<f32>(K_INK, select(0.5, 0.1, (w1.z & 0x10000u) != 0u), away * 1.05 * select(1.0, 1.0 - smoothstep(0.02, 0.28, min(c0, c1)), corner), sh); }
    if (stick) { skw[A] = o; } skw[B] = e; return;
  }
  let s = q; let T = 2u * nS + nF + 2u * (gi.x - nS - nF); skw[T] = EMPTY; skw[T + 1u] = EMPTY; if (qcr[4u * s].w == 1.0) { folds(s, T); } // a loose square has strokes of its own (vsCe)
}

// ---- The stroke: a ribbon that faces the eye. Each piece ends at the line that halves the corner with the next one, so a stroke of many pieces shows no bead at its joints.
struct SOut {
  @builtin(position) p: vec4<f32>,
  @location(0) @interpolate(linear) q: vec4<f32>,    // px along the piece and across it, the way along the whole stroke (m), its load
  @location(1) @interpolate(flat) l: vec4<f32>,      // the piece's length (px), its half widths at its ends (px), px a meter (under 0: the hand went from its end to its start)
  @location(2) @interpolate(flat) m: vec4<f32>,      // the ways that halve its corners: at its start, at its end
  @location(3) @interpolate(flat) k: vec4<f32>,      // the stroke's length (m), its seed, its kind, its shake
}
fn slant(x: vec2<f32>, y: vec2<f32>, m: vec2<f32>) -> f32 { let d = select(x, m.x * x + m.y * y, dot(m, m) > 0.5); return 0.80 + 0.36 * d.y * d.y; } // the brush lies at a slant in the hand: a line across the picture is thinner than one down it
fn toPx(c: vec4<f32>) -> vec2<f32> { return vec2<f32>(0.5, -0.5) * bru.v.xy * c.xy / c.w; }
@vertex fn vsK(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> SOut { return ribbon(skr[ii], vi); }
fn ribbon(s0: Stroke, vi: u32) -> SOut {
  var s = s0; var flat = 0.0; if (s.c.x == K_ANTS) { let e = normalize(s.b.xyz - s.a.xyz + vec3<f32>(1e-6, 0.0, 0.0)); flat = length(cross(normalize(cam.eye.xyz - s.a.xyz), e)); let q = e * (0.003 + 0.55 * s.a.w * flat) * sqrt(max(0.0, 1.0 - flat * flat)); s.a = vec4<f32>(s.a.xyz + q, s.a.w); s.b = vec4<f32>(s.b.xyz - q, s.b.w); } // a stick of ants stands nearer to the eye than its joints, so it stops short of the paper at its end where it points out of it
  var o: SOut; o.p = vec4<f32>(2.0, 2.0, 2.0, 1.0); if (s.a.w <= 0.0) { return o; }
  let S = bru.s.x; let rib = s.c.x == K_RIB; let fold = s.c.x == K_FOLD; let ea = cam.eye.xyz - s.a.xyz; let eb = cam.eye.xyz - s.b.xyz; let da = length(ea); let db = length(eb); let up = select(select(select(1.1, s.c.y, s.c.x == K_INK) * max(s.a.w, s.b.w) + 0.0015, 0.0, s.c.x == K_STICK || s.c.x == K_WIRE || s.c.x == K_WOOD || s.c.x == K_PALE), s.c.w, fold) + select(0.0, 0.55 * s.a.w * flat - 1.1 * max(s.a.w, s.b.w) - 0.0015, s.c.x == K_ANTS); // an ink line, a rib and a web move toward the eye, over its own paper. So does a stick of ants, by half of its width and less where it points at the eye
  var A = cam.vp * vec4<f32>(s.a.xyz + ea * (select(up, -0.002, s.a.w < 0.0004) / da), 1.0); var B = cam.vp * vec4<f32>(s.b.xyz + eb * (select(up, -0.002, s.b.w < 0.0004) / db), 1.0); let near = 0.05; if (A.w < near && B.w < near) { return o; }
  var u0 = s.u.x; var u1 = s.u.y; if (A.w < near) { let t = (near - A.w) / (B.w - A.w); A = mix(A, B, t); u0 = mix(u0, u1, t); } else if (B.w < near) { let t = (near - B.w) / (A.w - B.w); B = mix(B, A, t); u1 = mix(u1, u0, t); }
  var pa = toPx(A); var pb = toPx(B); let d = pb - pa; var L = max(length(d), 1e-3); var x = d / L; var y = vec2<f32>(-x.y, x.x); let far = clamp(cam.eye.w / (min(da, db) * 380.0 * S), 0.0, 1.0); let least = select(select(1.1, 0.8, rib) * max(far, 0.42), 1.25, s.c.x == K_INK) * S; var ha = 0.5 * max(s.a.w * cam.eye.w / da, 2.0 * least); var hb = 0.5 * max(s.b.w * cam.eye.w / db, 2.0 * least);
  var ma = vec2<f32>(0.0); var mb = vec2<f32>(0.0); var ka = 1.0; var kb = 1.0; // the halves of its corners, in its own frame. A sharp corner has none: there both pieces end round
  if (s.p.w > 0.5) { let C = cam.vp * vec4<f32>(s.p.xyz, 1.0); if (C.w > near) { let e = pa - toPx(C); let l = length(e); if (l > 0.5) { let h = e / l + x; if (length(h) > 1.55) { ma = normalize(vec2<f32>(dot(h, x), dot(h, y))); } else { ka = 0.0; } } } }
  if (s.n.w > 0.5) { let C = cam.vp * vec4<f32>(s.n.xyz, 1.0); if (C.w > near) { let e = toPx(C) - pb; let l = length(e); if (l > 0.5) { let h = e / l + x; if (length(h) > 1.55) { mb = normalize(vec2<f32>(dot(h, x), dot(h, y))); } else { kb = 0.0; } } } }
  if (s.c.x == K_INK) { ha *= slant(x, y, ma); hb *= slant(x, y, mb); let na = select(vec2<f32>(0.0, 1.0), vec2<f32>(-ma.y, ma.x) / max(ma.x, 0.5), dot(ma, ma) > 0.5); let nb = select(vec2<f32>(0.0, 1.0), vec2<f32>(-mb.y, mb.x) / max(mb.x, 0.5), dot(mb, mb) > 0.5); let qa = pa + ka * s.c.z * ha * (na.x * x + na.y * y); let qb = pb + kb * s.c.z * hb * (nb.x * x + nb.y * y); let e = qb - qa; let l = length(e);
    if (l > 1.0 && dot(e, d) > 0.0) { pa = qa; pb = qb; let x1 = e / l; let y1 = vec2<f32>(-x1.y, x1.x); let ra = ma.x * x + ma.y * y; let rb = mb.x * x + mb.y * y; ma = vec2<f32>(dot(ra, x1), dot(ra, y1)); mb = vec2<f32>(dot(rb, x1), dot(rb, y1)); x = x1; y = y1; L = l; } }
  let head = select(1.0, 1.75, s.c.x == K_STICK); let room = head * 1.2 * max(ha, hb) + (2.0 + 14.0 * s.c.w) * S; let t = f32(vi & 1u); let side = f32(vi >> 1u) * 2.0 - 1.0; let more = select(0.0, OVER * max(ha, hb), s.u.z < 0.0); let along = mix(-room - select(0.0, more, u0 >= -0.9999 * s.u.z), L + room + select(0.0, more, u1 >= -0.9999 * s.u.z), t); // a closed line runs on past the corner where it ends
  let q = pa + x * along + y * side * room; let f = clamp(along / L, 0.0, 1.0); let w = mix(A.w, B.w, f); let z = mix(A.z, B.z, f);
  o.p = vec4<f32>(q * vec2<f32>(2.0, -2.0) / bru.v.xy * w, z, w); o.q = vec4<f32>(along, side * room, mix(u0, u1, along / L), 0.0); o.l = vec4<f32>(L, ha, hb, select(-1.0, 1.0, u1 >= u0) * L / max(abs(u1 - u0), 1e-5)); o.m = vec4<f32>(ma, mb); o.k = vec4<f32>(s.u.z, s.u.w, s.c.x, select(s.c.w, 0.0, fold)); o.q.w = mix(s.c.y, s.c.z, f);
  return o;
}
const INK = vec3<f32>(0.085, 0.075, 0.07); const BRN = vec3<f32>(0.30, 0.185, 0.105); const RED = vec3<f32>(0.74, 0.16, 0.10); const ORANGE = vec3<f32>(0.93, 0.50, 0.10); const PAPER = vec3<f32>(0.988, 0.976, 0.953);
fn tone(c: vec3<f32>) -> vec3<f32> { return lit(c, bru.s.w); } // dark mode and a fire's light (draw.wgsl's lit), dark mode by the brush's own numbers: not every picture of the brush has the camera's
fn tex(u: f32, v: f32) -> f32 { return textureSampleLevel(btex, bsam, vec2<f32>(u, v) * 0.00390625, 0.0).r; }
fn grainAt(p: vec2<f32>) -> f32 { return 0.5; } // no grain on the screen (Tony, 2026-12-25, 15:07: "The paper grain feels like a dirty screen kinda."): white paper is clean, a stroke's grain is its own bristles, and the land's washes carry theirs on the ground (land.wgsl's grainOn). It stays for the trees' paint alone (forestlab), which still asks for it
fn hash1(x: f32) -> f32 { return fract(sin(x * 12.9898 + 4.1414) * 43758.5453); }
fn headColor(h: f32) -> vec3<f32> { let i = u32(h) % 5u; if (i == 0u) { return vec3<f32>(0.72, 0.16, 0.10); } if (i == 1u) { return vec3<f32>(0.30, 0.46, 0.27); } if (i == 2u) { return vec3<f32>(0.90, 0.88, 0.80); } if (i == 3u) { return vec3<f32>(0.88, 0.70, 0.22); } return vec3<f32>(0.22, 0.36, 0.55); }
fn hairs(u: f32, y0: f32, h: f32, seed: f32) -> f32 { let v = clamp(y0 / h, -1.4, 1.4) * 0.5 + 0.5; return 0.62 * tex(u + seed * 17.3, v * clamp(1.1 * h, 3.0, 11.0) + seed * 3.1) + 0.38 * tex(u * 2.7 + seed * 5.0, v * clamp(2.3 * h, 5.0, 24.0) + 31.0); } // the bristles' ink at the way u along a stroke (in bristles' lengths) and y0 px off its line
fn brush(sH: f32, sT: f32, y0: f32, h: f32, tail: f32, br: f32, seed: f32, dry: f32) -> f32 { // the ink of one stroke of a full brush, at a place sH px from its start and sT px from its end, y0 px off its line, where it is h px wide to each side. br: its bristles' ink there (hairs).
  // The tip goes down at a slant and presses, the line runs, and then it lifts: it thins to one side, and the bristles part
  let q = clamp(sT / tail, 0.0, 1.0); let lift = (1.0 - q) * (1.0 - q); let sd = select(-1.0, 1.0, fract(seed * 0.37) > 0.5); let y = y0 + sd * 0.55 * h * lift; let s = sH + 0.55 * sd * y0 + 0.5 * h; let a = clamp(s / (1.7 * h), 0.0, 1.0); let r = (s - 2.4 * h) / (2.0 * h);
  let w = h * sqrt(max(0.0, 1.0 - (1.0 - a) * (1.0 - a))) * (1.0 + 0.20 * exp(-r * r)) * pow(q, 0.62); if (w <= 0.05 || sT <= 0.0) { return 0.0; }
  let d = dry + 0.86 * pow(1.0 - q, 1.5) - 0.20; return smoothstep(w + 0.75, w - 0.75, abs(y)) * smoothstep(d - 0.12, d + 0.12, (br - 0.5) * 1.9 + 0.5) * min(1.0, 1.4 * w);
}
fn shaken(u: f32, seed: f32, sh: f32, ppm: f32, h: f32) -> vec3<f32> { // the shake: the stroke parts at more and more places, and each piece moves by itself. How far this place of it moves across (px), how much ink is left there, and how much of its half width h (px)
  // "And more shake makes the strokes shorter, too." (Tony, 2026-12-24) A piece stays a stroke of the brush: it thins at both ends, and none is shorter than 15 cm. Up to brush game 6 they went down to 4 cm with square ends, which read as loose particles (2026-12-26)
  let S = bru.s.x; var y = 0.0; var a = 1.0; var w = 1.0; if (sh > 0.02) {
    for (var n = 0u; n < 3u; n++) { let ln = 0.62 / f32(1u << n); let on = smoothstep(0.24 * f32(n), 0.24 * f32(n) + 0.26, sh); if (on <= 0.0) { break; } let c = u / ln + 0.37 * f32(n) + 0.13 * seed; let id = floor(c); let f = c - id; let r = hash1(id * 1.7 + seed + 31.0 * f32(n));
      y += on * sh * S * ((r - 0.5) * 7.0 + (f - 0.5) * (hash1(r * 91.0) - 0.5) * 9.0 + 2.2 * sin(bru.s.y * (40.0 + 50.0 * r) + 6.28 * r)); let gap = on * 1.2 * S; let to = min(f, 1.0 - f) * ln * ppm; a *= smoothstep(gap - S, gap + S, to);
      let q = 1.0 - clamp((to - gap) / (select(1.6, 3.4, f > 0.5) * h + S), 0.0, 1.0); w *= 1.0 - on * (1.0 - sqrt(max(0.0, 1.0 - q * q))); } // it presses soon and lifts off slowly
  }
  return vec3<f32>(y, a, max(w, 0.08));
}
// ---- The Hundred Ants (proc/ants.js). Tony, 2026-12-28: "The ants should nust be little caligraphy 8s with checks across and the sticks are just wto likes with 5 little 8s in the span.", and "they just get papered over and have antennae poking out the seam."
@fragment fn fsKc(i: SOut) -> @location(0) vec4<f32> { // the core of a stroke, for its depth alone (brush.js's solid): what the brush leaves out at its ends and its edge, a rib under the paper, a loose web and a leg that is not there yet have none
  let t = i.q.x / i.l.x; if (t < 0.0 || t > 1.0 || abs(i.q.y) > 0.8 * mix(i.l.y, i.l.z, t) || i.k.z == K_RIB || i.k.z == K_WEB || i.k.z == K_PALE || i.k.z == K_FOLD || i.k.z == K_FEEL) { discard; } return vec4<f32>(0.0);
}
@fragment fn fsK(i: SOut) -> @location(0) vec4<f32> { PX = i.p; return stroked(i); }
fn stroked(i: SOut) -> vec4<f32> { // the ink of a stroke at one px of it (yard.wgsl's lines are the same strokes)
  let S = bru.s.x; let x = i.q.x; let u = i.q.z; let L = i.l.x; let kind = i.k.z; let seed = i.k.y; let len = max(abs(i.k.x), 1e-4); let sh = i.k.w; let ppm = abs(i.l.w);
  if (dot(i.m.xy, i.m.xy) > 0.5 && dot(i.m.xy, i.q.xy) < 0.0) { discard; } if (dot(i.m.zw, i.m.zw) > 0.5 && dot(i.m.zw, i.q.xy - vec2<f32>(L, 0.0)) >= 0.0) { discard; } // past the line that halves the corner: the next piece's place
  var y = i.q.y * sign(i.l.w); let ink = kind == K_INK; let rib = kind == K_RIB; let row = seed * 7.3;
  y += (tex(u * 5.0, row) - 0.5) * select(1.0, 2.6, ink) * S; // the hand's slow drift
  let un = clamp(u / len, 0.0, 1.0); let web = kind == K_WEB; let mv = shaken(u, seed, select(sh, 0.0, web), ppm, mix(i.l.y, i.l.z, clamp(x / L, 0.0, 1.0))); y += mv.x; var a = mv.y; if (web) { y += sh * 11.0 * S * sin(3.1416 * un) * sin(2.1 * bru.s.y + 4.0 * un + seed); } // a strand flows in the wind until it is tight (Nov 27)
  let t = clamp(x / L, 0.0, 1.0); var h = mv.z * mix(i.l.y, i.l.z, t); let hair = 0.022 * exp2(round(log2(max(ppm, 1.0)))) / S;
  if (ink) { // an outline: one stroke round its surface. A closed one ends over its own start and lifts off past that corner, so the two ends blend
    h *= 1.0 + 0.20 * (tex(u * 9.0 + 91.0, row + 3.0) - 0.5); let px = len * ppm; let tail = clamp(0.30 * px, 3.0 * h, 24.0 * h); let ex = max(max(-x, x - L), 0.0); let yy = select(-1.0, 1.0, y >= 0.0) * length(vec2<f32>(ex, y)); // round at a corner's outside
    if (i.k.x < 0.0) { let yo = select(yy, y, u < 0.0 || u > len); a *= brush(u * ppm, (len - u) * ppm + OVER * h, yo, h, tail, hairs(u * hair, yo, h, seed), seed, 0.02 + 0.10 * un); } else { a *= brush(u * ppm, (len - u) * ppm + 0.6 * h, yy, h, tail, hairs(u * hair, yy, h, seed), seed, 0.02 + 0.10 * un); }
    if (a <= 0.003) { discard; } return vec4<f32>(tone(INK), min(a, 0.97));
  }
  if (kind == K_FOLD) { if ((x < 0.0 && dot(i.m.xy, i.m.xy) < 0.5) || (x > L && dot(i.m.zw, i.m.zw) < 0.5)) { discard; } // a crease of the paper: a thin line of ink where it stands highest, and its small shadow behind it, which fades out
    let ld = min(1.0, abs(i.q.w)); let z = (i.q.y + (tex(u * 60.0, row) - 0.5) * 1.6 * S) * sign(i.q.w); let w = max(i.k.x * (0.0005 + 0.0019 * ld) * (1.0 + 0.7 * (tex(u * 70.0 + 7.0, row) - 0.5)), 0.5 * S); let br = hairs(u * hair, z, w, seed); let ink = smoothstep(w + 0.7, w - 0.7, abs(z)) * smoothstep(0.0, 0.45, ld) * smoothstep(0.02, 0.26, br + 0.2 * ld) * min(1.0, 1.4 * w);
    let r = z / max(h * (0.9 + 0.2 * tex(u * 90.0 + 31.0, row)), 1.0); let shade = ld * (0.30 - 0.12 * r) * (0.75 + 0.5 * tex(u * 40.0 + 3.0, r * 9.0 + row)) * smoothstep(0.0, 1.0, z) * smoothstep(1.0, 1.0 - 1.6 / max(h, 1.6), r); a = ink * 0.94 + shade * (1.0 - ink); if (a <= 0.004) { discard; } return vec4<f32>(tone(INK), min(a, 0.95));
  }
  if (kind == K_ANTS) { // two lines, and five little 8s in the span between them, on clean paper
    let e = x / max(L, 1e-3); if (e < 0.0 || e > 1.0) { discard; } let up = select(0.78, 1.22, y < 0.0); let line = max(0.10 * h * up * (0.70 + 0.65 * tex(u * 6.0 + 7.0 * up, row + 3.0)), 0.60 * S); let w = abs(i.q.y); let mid = h - max(0.13 * h, 0.8 * S); let rail = smoothstep(line + 0.6, line - 0.6, abs(w - mid)); // the lines are the pen's too: one is thicker, and both press and lift
    let on = smoothstep(h + 0.7, h - 0.7, w); if (on <= 0.003) { discard; } let cell = L / 5.0; let n = floor(e * 5.0); let big = min(0.90 * cell, 2.08 * (mid - line)); let st = antInk(vec2<f32>((fract(e * 5.0) - 0.5) * cell / big + 0.02, i.q.y / big + 0.02 * sin(2.1 * bru.s.y + 1.7 * n + seed)), 0.55 / big, 2.6 * bru.s.y + 1.9 * n + seed).x;
    let g = max(rail, st); let c = mix(INK, RED, smoothstep(0.90, 0.99, i.q.w)); return vec4<f32>(tone(mix(PAPER, c, g)), max(0.94 * on, g * on));
  }
  if (kind == K_FEEL) { // the antennae of five ants under the paper, two to an ant, that feel about outside the seam
    let e = x / max(L, 1e-3); if (e < 0.0 || e > 1.0) { discard; } let cell = L / 5.0; let n = floor(e * 5.0); let side = select(-1.0, 1.0, fract(0.5 * (n + seed)) < 0.5); let r = FEEL * ppm; let base = h - r; let q = vec2<f32>((fract(e * 5.0) - 0.5) * cell, side * i.q.y); if (q.y < 0.0) { discard; } let z = 0.35 * sin(2.3 * bru.s.y + 1.9 * n + seed); let w = max(0.05 * r, 0.5 * S); var g = smoothstep(0.15 * r + 0.5, 0.15 * r - 0.5, distance(q, vec2<f32>(0.0, base))); // the front of its head, and the two feelers with an elbow each
    for (var k = 0; k < 2; k++) { let d = f32(2 * k - 1); let m = vec2<f32>((0.30 * d + 0.12 * z) * r, base + 0.40 * r); g = max(g, inked(q, vec2<f32>(0.08 * d * r, base + 0.08 * r), m, 1.3 * w, w, 0.5)); g = max(g, inked(q, m, vec2<f32>((0.36 * d + 0.50 * z) * r, base + 0.94 * r), w, 0.45 * w, 0.5)); } if (g <= 0.003) { discard; } return vec4<f32>(tone(INK), 0.95 * g);
  }
  if (kind >= K_WIRE) { // the lines that no paper covers: the wire of the legs in ink, the crane's sticks in brown, the webs, and the legs that are not there yet, pale and dry. Each is one stroke of a small brush
    h = max(h * (1.0 + 0.24 * (tex(u * 11.0 + 91.0, row + 3.0) - 0.5)), 0.55 * S); let px = len * ppm; let k = select(h, max(0.36 * h, 0.62 * S), web); let ex = max(max(-x, x - L), 0.0); let yy = select(-1.0, 1.0, y >= 0.0) * length(vec2<f32>(ex, y));
    let br = hairs(u * hair, yy, k, seed); let dry = select(select(select(0.04, 0.16, kind == K_WOOD), 0.12, web), 0.46, kind == K_PALE); let ld = i.q.w; let line = brush(u * ppm, (len - u) * ppm + 0.6 * k, yy, k, clamp(0.30 * px, 3.0 * k, 16.0 * k), br, seed, dry + 0.14 * un);
    if (web) { let clear = smoothstep(h + 0.8, h - 0.8, abs(yy)) * smoothstep(0.0, 4.0 * h, min(u, len - u) * ppm); let g = 0.80 * line; let o = max(0.86 * clear, g); a *= ld * o; if (a <= 0.003) { discard; } return vec4<f32>(tone(mix(PAPER, INK, clamp(g / max(o, 1e-3), 0.0, 1.0))), a); } // a strand: a fine line of ink in a strip of clean paper, so it shows on the white and over the sticks
    var c = INK; if (kind == K_WOOD) { c = mix(BRN, BRN * 1.45 + 0.07, smoothstep(0.30, 0.95, br)); a *= ld; } else if (kind == K_PALE) { a *= 0.62 * ld; } else { c = mix(INK, mix(INK, ORANGE, 0.45 + 0.55 * (0.5 + 0.5 * sin(bru.s.y * 38.0))), smoothstep(0.86, 0.92, ld)); c = mix(c, RED, smoothstep(0.93, 0.99, ld)); }
    a *= line; if (a <= 0.003) { discard; } return vec4<f32>(tone(c), min(a, 0.97));
  }
  var dry = 0.30; var t0 = 0.0; var t1 = 0.10; var bn = 6.0; var hd = 0.0;
  if (kind == K_STICK) { let end = (len - u) * ppm; let hl = min(0.17 * len * ppm, 5.0 * h); hd = step(end, hl) * step(S * 1.6, h); if (hd > 0.0) { let r = end / hl; h *= 1.7 * sqrt(max(0.0, 1.0 - (2.0 * r - 1.0) * (2.0 * r - 1.0))); } } else { dry = 0.20; t0 = 0.22; t1 = 0.26; bn = 8.0; h *= 0.35 + 0.65 * sin(3.14159 * un); }
  if (hd < 0.5) { h *= (smoothstep(0.0, max(t0, 1e-3), un) * 0.75 + 0.25) * (1.0 - smoothstep(1.0 - t1, 1.0001, un) * 0.88); h *= 1.0 + 0.30 * (tex(u * 11.0 + 91.0, row + 3.0) - 0.5); }
  h = max(h, 0.35 * S); let ex = max(max(-x, x - L), 0.0); let B = length(vec2<f32>(ex, y)) / h; let soft = 1.0 / max(h, 0.5); a *= (1.0 - smoothstep(1.0 - soft * 0.9, 1.0 + soft * 0.6, B)) * min(1.0, h * 1.3); if (a <= 0.003) { discard; }
  let v = clamp(y / h, -1.0, 1.0) * 0.5 + 0.5; let br = 0.62 * tex(u * hair + seed * 17.3, v * bn + seed * 3.1) + 0.38 * tex(u * hair * 3.0 + seed * 5.0, v * bn * 2.3 + 31.0); let dr = dry * (0.25 + 0.95 * smoothstep(0.25, 1.0, un)) * clamp(h / (2.2 * S), 0.25, 1.0);
  if (hd < 0.5) { a *= smoothstep(dr - 0.16, dr + 0.16, br + 0.12); } a = clamp(a * (0.86 + 0.2 * smoothstep(0.55, 0.95, abs(B)) + 0.1 * (br - 0.5)) * 1.04, 0.0, 1.0);
  var c = INK; let ld = i.q.w;
  if (kind == K_STICK) { let fl = 0.5 + 0.5 * sin(bru.s.y * 38.0); c = mix(BRN, mix(BRN, ORANGE, 0.45 + 0.55 * fl), smoothstep(0.86, 0.92, ld)); c = mix(c, RED, smoothstep(0.93, 0.99, ld)); if (hd > 0.5) { c = headColor(seed * 7.0); } else { c = mix(c, c * 1.35 + 0.06, smoothstep(0.35, 1.0, v)); } }
  else { c = mix(mix(vec3<f32>(0.90, 0.89, 0.86), INK, smoothstep(0.15, 0.9, ld)), RED, smoothstep(0.9, 0.99, ld)); a *= smoothstep(0.12, 0.5, ld); }
  return vec4<f32>(tone(c), a);
}

// ---- A square of feathers (build 340; Tony, 2026-12-29: "It's better paper.", "Effects are fine but keep em small."). The same square in the same place: three feathers lie on it side by side, tips to the tail, each a thin wash of its bird's color on the paper with a line of ink round its tip that is out before its root. No two are quite as wide, as long or as dark, so a wing of them is calm and no pattern runs over it. k: the kind (proc/loot.js's KINDS) and, over it, the square's number
fn rn(n: u32) -> f32 { var x = n * 747796405u + 2891336453u; x = ((x >> ((x >> 28u) + 4u)) ^ x) * 277803737u; return f32((x >> 22u) ^ x) / 4294967295.0; }
fn vane(k: u32, q: vec2<f32>, ax: f32, ay: f32) -> vec3<f32> { // ax, ay: how much of the square a pixel takes, across and along
  let v = k & 15u; let s = k >> 4u; let r3 = rn(s); let a = 0.253 + 0.16 * r3; let b = 0.587 + 0.16 * fract(r3 * 37.0); let x = clamp(q.x, 0.0, 1.0); let y = clamp(q.y, 0.0, 1.0);
  let n = select(0u, 1u, x >= a) + select(0u, 1u, x >= b); let lo = select(select(0.0, a, n == 1u), b, n == 2u); let hi = select(select(a, b, n == 1u), 1.0, n == 2u); let f = 2.0 * (x - lo) / (hi - lo) - 1.0; let id = 3u * s + n; let h = rn(id + 7919u); let g = fract(h * 57.0);
  let Y = dye(v); let C = mix(Y.c, Y.d, select(0.0, 0.40, Y.bars < 0.5 && f > 0.0)); // a kind with no bars has its shine on the wide side of each feather
  let sd = 13.0 * h; let fine = tex(x * 210.0 + sd, y * 40.0 + sd * 3.0); let w = fine; // the wash's own cloud, and its brush hairs
  let len = 1.0 - 0.34 * g * g; let lean = 0.30 * (h - 0.5); let fs = clamp(abs(f - lean) / (1.0 + abs(lean)), 0.0, 1.0); let tip = len - 0.27 * fs * sqrt(fs); let off = y - tip; // a tip that comes to a soft point, a bit to one side
  let deep = clamp(WASH + 0.16 * (h - 0.5) + 0.30 * (w - 0.5), 0.05, 1.0); let root = 0.55 * deep; var c = mix(PAPER, C, mix(root, deep, smoothstep(0.0, 0.75, y / len)) + 0.05 * sign(f)); let vee = y / len - 0.10 * abs(f) + 0.02 * (w - 0.5); // pale at its root and full toward its tip
  if (Y.bars > 0.5 && h > 0.35) { for (var i = 0; i < 2; i++) { let d = abs(vee - (0.48 + 0.22 * f32(i))); c = mix(c, Y.d, 0.30 * smoothstep(0.045 + ay, 0.020, d + 0.05 * (fine - 0.5)) * smoothstep(1.0, 0.7, abs(f)) * smoothstep(0.25, 0.5, fine + 0.2)); } }
  if (v == 12u) { let r = length(vec2<f32>(0.95 * f, 5.2 * (vee - 0.66))); c = mix(c, EYE0, 0.85 * smoothstep(1.0, 0.88, r)); c = mix(c, EYE1, 0.9 * smoothstep(0.72, 0.60, r)); c = mix(c, EYE2, 0.9 * smoothstep(0.44, 0.32, r)); } // a peacock's eye
  c = mix(c, mix(PAPER, Y.t, 0.80), smoothstep(Y.end - 0.02 - ay, Y.end + 0.02 + ay, vee + 0.05 * (fine - 0.5) + 0.03 * abs(f)));
  let below = mix(PAPER, C, root) * (1.0 - 0.16 * smoothstep(0.10, 0.0, off)); c = mix(c, below, smoothstep(-ay, ay, off)); // past its tip: the root of the next one, in its shade
  let ex = (1.0 - abs(f)) * 0.5 * (hi - lo); let run = smoothstep(0.30 + 0.3 * h, 0.95, y / len); let bold = 0.30 + 0.60 * smoothstep(0.30, 0.75, fract(h * 91.0)); let wd = LINE * (0.35 + 0.9 * run) * (0.7 + 0.6 * h); // the ink: from the middle of each side to the tip, wider as it goes, and not every tip has as much
  let slope = 1.0 + 1.2 * fs; let edge = max(smoothstep(wd * slope + ay, wd * slope - 0.3 * ay, abs(off)), 0.7 * smoothstep(0.5 * wd * run + ax, 0.5 * wd * run - 0.3 * ax, ex) * step(y, tip)) * run; let dry = smoothstep(0.24, 0.46, fine + 0.30 * run);
  let sh = smoothstep(0.008 * (1.3 - y) + 0.7 * ax, 0.006 * (1.3 - y) - 0.3 * ax, abs(x - 0.5 * (lo + hi) - 0.010 * sin(3.0 * y + sd))) * smoothstep(0.86 * len, 0.50 * len, y) * smoothstep(0.10, 0.35, y); // the shaft: a thin line that is out before the tip
  c = mix(c, select(INK, PAPER, Y.dark > 0.5), 0.26 * sh); c = mix(c, INK, bold * edge * dry);
  let far = smoothstep(0.10, 0.30, max(ax * 1.5, ay)); return mix(c, mix(PAPER, C, 0.85 * WASH), far); // so small that a feather is a few pixels: its wash alone
}
const WASH = 0.60; const LINE = 0.017; // how much of a bird's color lies on the paper, and the ink's width at a tip in shares of the square [Claude's numbers]

// ---- The paper: clean white, and a shade darker from its inside. It hides what lies behind it
@fragment fn fsPB(i: POut) -> @location(0) vec4<f32> { PX = i.p; let e = fromEye(PX); CAST = castOn(e, normalize(cross(dpdx(e), dpdy(e)))); /* build 322: the skeleton's shadow, from a flame on the other side (glow.wgsl) */ let inside = step(i.c.x, 0.87); let fx = fwidth(i.q.x); let fy = fwidth(i.q.y); if (i.v != 0u) { return vec4<f32>(tone(vane(i.v, i.q, fx, fy) * (1.0 - 0.10 * inside)), 1.0); } /* build 262: a square of feathers */ return vec4<f32>(tone(vec3<f32>(0.995, 0.99, 0.975) * (1.0 - 0.07 * inside)), 1.0); }
@vertex fn vsPw(@builtin(vertex_index) vi: u32) -> POut { return paperV(vi, false); } // the paper that lies whole on its sticks
struct CuOut {
  @builtin(position) p: vec4<f32>,
  @location(0) w: vec3<f32>, // its place in the world
  @location(1) n: vec3<f32>, // the way out of the sheet
  @location(2) q: vec4<f32>, // its place for its feathers, and on the sheet
  @location(3) @interpolate(flat) v: vec2<u32>, // what it is made of, and its number
}
@vertex fn vsCu(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> CuOut { // a loose sheet: cells of two triangles, wound as paperV's, as many to a side as its size on the screen asks for (bru.l; CURLN at the most)
  let L = clr[SHW * ii]; let s = u32(L.x + 0.5); let S = sheetOf(s, fob[s].w); let cell = vi / 6u; let t = vi % 6u; var out = psd[s] >= 0.0; if (S.K == 10u) { out = S.N.z >= 0.0; } let r = prot(S.K); let ci = (pcorner(t, !out) + r) & 3u;
  let n = u32(bru.l.x); let x = (f32(cell % n) + select(0.0, 1.0, ci == 1u || ci == 2u)) / f32(n); let y = (f32(cell / n) + select(0.0, 1.0, ci >= 2u)) / f32(n); var P = curlAt(ii, S, x, y); P[0].z += L.y;
  var o: CuOut; o.p = cam.vp * vec4<f32>(P[0], 1.0); o.w = P[0]; o.n = select(-1.0, 1.0, psd[s] >= 0.0) * P[1]; o.v = vec2<u32>(feathers(s), s); o.q = vec4<f32>(0.0, 0.0, x, y); if (o.v.x != 0u) { o.q = vec4<f32>(plumeAt(s, x, y), x, y); } return o;
}
@fragment fn fsCu(i: CuOut) -> @location(0) vec4<f32> { // white from its outside and a shade darker from its inside, as the paper on the plane, and where it turns off the light it takes one flat wash with a dry edge, so the bend shows
  let n = normalize(i.n); let e = normalize(cam.eye.xyz - i.w); let face = dot(n, e); let fx = fwidth(i.q.x); let fy = fwidth(i.q.y); let lit = dot(select(-n, n, face > 0.0), normalize(vec3<f32>(-0.3, -0.5, 0.8))); let g = tex(i.q.z * 38.0 + f32(i.v.y % 251u) * 7.0, i.q.w * 11.0) - 0.5; let shade = select(0.93, 1.0, face > 0.0) * mix(0.89, 1.0, smoothstep(0.30, 0.38, lit + 0.34 * g));
  if (i.v.x != 0u) { return vec4<f32>(tone(vane(i.v.x | (i.v.y << 4u), i.q.xy, fx, fy) * shade), 1.0); } return vec4<f32>(tone(vec3<f32>(0.995, 0.99, 0.975) * shade), 1.0);
}
fn turnAt(i: u32, S: Sheet, u: f32) -> f32 { let p = bendAt(i, S, u); return dot(p.z * S.N - p.w * S.A, cam.eye.xyz - S.O - (u * S.l + p.x) * S.A - p.y * S.N); } // how far the bent sheet faces the eye at the place u of its length: 0 where it turns away. The same all along the line across it there
fn unit4(q: u32) -> vec2<f32> { return vec2<f32>(select(0.0, 1.0, q == 1u || q == 2u), select(0.0, 1.0, q >= 2u)); }
fn brow(k: u32, S: Sheet, nth: u32) -> array<vec3<f32>, 2> { // the line where the bent sheet turns away from the eye, the first or the second of them (k: the sheet's place in the list): its two ends on the sheet's border (both at one place: there is none)
  var at = array<f32, 4>(0.0, 0.0, 0.0, 0.0); var lo = 1e9; var hi = -1e9; for (var q = 0u; q < 4u; q++) { let u = dot(corner4(S, q) - S.O, S.A) / max(S.l, 1e-6); at[q] = u; lo = min(lo, u); hi = max(hi, u); } if (S.K <= 8u) { lo = max(lo, 0.01); }
  var seen = 0u; var u = 1e9; var g0 = turnAt(k, S, lo); for (var i = 1u; i <= 10u; i++) { let u1 = mix(lo, hi, f32(i) / 10.0); let g1 = turnAt(k, S, u1); if (g0 * g1 < 0.0) { if (seen == nth) { u = mix(mix(lo, hi, f32(i - 1u) / 10.0), u1, g0 / (g0 - g1)); break; } seen++; } g0 = g1; }
  var e = array<vec3<f32>, 2>(S.O, S.O); if (u > 1e8) { return e; } var n = 0u; for (var q = 0u; q < 4u; q++) { let r = (q + 1u) & 3u; let p = at[q] - u; let v = at[r] - u; if (p * v < 0.0 && n < 2u) { let c = mix(unit4(q), unit4(r), p / (p - v)); e[n] = curlAt(k, S, c.x, c.y)[0]; n++; } } if (n < 2u) { e[1] = e[0]; } return e;
}
@vertex fn vsCe(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> SOut { // its outline: one stroke round it, a piece for each cell at its border (n of them in all, over by of the list's places each)
  let n = 4u * u32(bru.l.x); let by = RIMS / n; let k = SHW * (ii / n); let L = clr[k]; let e = ii % n; let p = k + 2u + BENDS; let w = vec4<f32>(1.0, 1.0, 1.0, LOOSEW); let l = L.z * f32(by); let u = f32(e) * l; var o = EMPTY; o.c.y = 1.0;
  o.a = clr[p + by * e] * w; o.b = clr[p + by * ((e + 1u) % n)] * w; o.p = clr[p + by * ((e + n - 1u) % n)]; o.n = clr[p + by * ((e + 2u) % n)]; o.u = vec4<f32>(u, u + l, L.z * f32(RIMS), f32(u32(L.x + 0.5) & 63u)); return ribbon(o, vi);
}
@vertex fn vsCb(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> SOut { // and one stroke along each line where it turns away from the eye
  let k = ii >> 1u; let L = clr[SHW * k]; let s = u32(L.x + 0.5); let S = sheetOf(s, fob[s].w); var o = EMPTY; o.c.y = 1.0; let l = brow(k, S, ii & 1u); let r = distance(l[0], l[1]); if (r < 1e-4) { return ribbon(o, vi); }
  o.a = vec4<f32>(l[0] + vec3<f32>(0.0, 0.0, L.y), LOOSEW); o.b = vec4<f32>(l[1] + vec3<f32>(0.0, 0.0, L.y), LOOSEW); o.u = vec4<f32>(0.0, r, r, f32(s & 63u)); return ribbon(o, vi);
}
// ---- The land for now: bare white paper that hides what lies behind it, with the outline of the plane's shadow
@fragment fn fsWB(i: WOut) -> @location(0) vec4<f32> { PX = i.p; return land(i.w); }
@fragment fn fsTB(i: TOut) -> @location(0) vec4<f32> { PX = i.p; let w = i.w; let c = land(w); if (w.x > cam.pat.x && w.x < cam.pat.z && w.y > cam.pat.y && w.y < cam.pat.w) { discard; } return c; }
fn land(w: vec3<f32>) -> vec4<f32> { return vec4<f32>(tone(mix(PAPER, INK, 0.6 * shadowLine(w))), 1.0); }

// ---- The spider's lines, from the game's own buffers (proc/main.js's craneLines and ghostLines; draw.wgsl's vsC and vsG draw them plain): the crane with its string, her webs, and the legs that the float's plane does not have yet. An instance a line: its two ends
fn lineOf(a: vec4<f32>, b: vec4<f32>, kind: f32, w: f32, seed: f32, vi: u32) -> SOut { let L = distance(a.xyz, b.xyz); return ribbon(Stroke(vec4<f32>(a.xyz, w), vec4<f32>(b.xyz, w), vec4<f32>(0.0), vec4<f32>(0.0), vec4<f32>(0.0, L, L, seed), vec4<f32>(kind, a.w, b.w, select(0.0, 1.0 - smoothstep(0.1, 0.65, min(a.w, b.w)), kind == K_WEB))), vi); } // a web's shake says how loose it is: a strand comes in loose and draws tight with its strength (proc/main.js's craneLines)
@vertex fn vsN(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32, @location(0) a: vec4<f32>, @location(1) b: vec4<f32>) -> SOut { // w: 0 to 1 a stick of the crane, 2 to 3 a strand, 4 to 5 a strand's end on the plane, where x is its joint's number
  var p = a; var q = b; let web = a.w >= 2.0; if (a.w >= 4.0) { p = vec4<f32>(pjoint(u32(a.x + 0.5)), a.w - 2.0); } if (b.w >= 4.0) { q = vec4<f32>(pjoint(u32(b.x + 0.5)), b.w - 2.0); } if (web) { p.w -= 2.0; q.w -= 2.0; }
  return lineOf(p, q, select(K_WOOD, K_WEB, web), select(CRANEW, WEBW, web), f32((ii * 37u) & 63u), vi);
}
@vertex fn vsNG(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32, @location(0) a: vec4<f32>, @location(1) b: vec4<f32>) -> SOut { return lineOf(a, b, K_PALE, 1.3 * WIREW, f32((ii * 37u) & 63u), vi); }

// ---- The wheels, from the game's own buffer (proc/main.js's wheelsDraw, on draw.wgsl's own places): a leg's wheel is a ring of ink round a hub on clean paper. A hamster's wheel is open and in greys (Tony, 2026-12-18: "in grey hues"): a rim, a fine ring, eight spokes, a hub, and rungs across.
// While it shakes ("a shaking hamster wheel when it's active", 16:03; x.w: how much, 0 to 1), its strokes part and move as every shaken line does
struct WhOut { @builtin(position) p: vec4<f32>, @location(0) q: vec2<f32>, @location(1) @interpolate(flat) k: u32, @location(2) @interpolate(flat) m: vec3<f32> }
@vertex fn vsWh(@builtin(vertex_index) vi: u32, @location(0) a: vec4<f32>, @location(1) b: vec4<f32>, @location(2) x: vec4<f32>, @location(3) y: vec4<f32>) -> WhOut { let h = wheelAt(vi, a, b, x, y); var o: WhOut; o.p = h.p; o.q = h.q; o.k = h.k; o.m = vec3<f32>(fract(a.x * 0.37 + 0.2) * 40.0, x.w, a.w / a.z); return o; } // m: its seed, its shake, half its width in its radii
fn ringOf(q: vec2<f32>, r0: f32, hw: f32, px: f32, sd: f32, sh: f32, dry: f32) -> f32 { // the ink of a stroke that runs once round a circle of r0 radii and lifts off over its own start. hw: half its width (radii), px: px a radius
  let S = bru.s.x; let C = 6.2831853 * r0 * px; let u = fract(atan2(q.y, q.x) / 6.2831853 + 0.159 * sd); let hf = max(hw * px, 0.62 * S); let mv = shaken(u, sd, sh, C, hf); let y = (length(q) - r0) * px + 0.5 * mv.x; let h = mv.z * hf; let br = hairs(u * 7.0, y, h, sd);
  return mv.y * max(brush(u * C, (1.0 - u) * C + 4.0 * h, y, h, 0.32 * C, br, sd, dry + 0.12 * u), brush(u * C + C, 4.0 * h - u * C, y, h, 0.32 * C, br, sd, dry + 0.12));
}
@fragment fn fsWh(i: WhOut) -> @location(0) vec4<f32> { PX = i.p;
  let S = bru.s.x; let r = length(i.q); let px = 1.0 / max(length(vec2<f32>(length(dpdx(i.q)), length(dpdy(i.q)))) * 0.7071, 1e-5); let kind = i.k & 3u; let sd = i.m.x; let sh = i.m.y; let disc = smoothstep(1.0 + 0.9 / px, 1.0 - 0.6 / px, r);
  if (i.k >= 4u) { // its rim from the side: the way round (rad), and the way across (0 to 1)
    let v = i.q.y; let br = tex(i.q.x * 60.0 + sd * 9.0, v * 9.0 + sd * 3.0); if (kind == 1u) { let g = abs(fract(i.q.x * 2.5464791) - 0.5); let edge = step(0.36, abs(v - 0.5)); let bar = smoothstep(0.17, 0.11, g); if (max(edge, bar) < 0.03) { discard; } return vec4<f32>(tone(mix(vec3<f32>(0.40, 0.40, 0.385), vec3<f32>(0.30, 0.30, 0.29), edge) * (0.85 + 0.35 * br)), max(edge, bar)); }
    return vec4<f32>(tone(mix(INK, PAPER, 0.42 * smoothstep(0.60, 0.80, br) * smoothstep(0.5, 0.2, abs(v - 0.5)))), select(1.0, 0.25, kind == 2u));
  }
  if (r > 1.0 + 2.0 / px) { discard; }
  if (kind == 2u) { let a = 0.42 * ringOf(i.q, 0.84, 0.10, px, sd, 0.0, 0.40); if (a < 0.02) { discard; } return vec4<f32>(tone(INK), a); }
  if (kind == 0u) { let ink = max(ringOf(i.q, 0.80, 0.19, px, sd, sh, 0.02), smoothstep(0.17 + 0.7 / px, 0.17 - 0.7 / px, r)); if (max(disc, ink) < 0.02) { discard; } return vec4<f32>(tone(mix(PAPER, INK, ink)), max(disc, ink)); }
  let rim = ringOf(i.q, 0.93, 0.075, px, sd, sh, 0.03); let fine = 0.75 * ringOf(i.q, 0.78, 0.022, px, sd + 5.0, sh, 0.16); let n = floor(atan2(i.q.y, i.q.x) / 0.7853982 + 0.5); let t = n * 0.7853982; let w = vec2<f32>(cos(t) * i.q.x + sin(t) * i.q.y, cos(t) * i.q.y - sin(t) * i.q.x); let id = n + 5.0 + sd;
  let hw = max(0.026 * px, 0.6 * S); let mv = shaken(w.x, id, sh, px, hw); let hs = mv.z * hw; let ys = w.y * px + 0.5 * mv.x; let sp = mv.y * step(0.0, w.x) * brush((w.x - 0.12) * px, (0.90 - w.x) * px, ys, hs, 0.5 * px, hairs(w.x, ys, hs, id), id, 0.10); let hub = ringOf(i.q, 0.12, 0.035, px, sd + 9.0, 0.0, 0.0); let mid = smoothstep(0.12 + 0.6 / px, 0.12 - 0.6 / px, r);
  let a = max(max(rim, fine), max(sp, max(hub, mid))); if (a < 0.02) { discard; } var c = vec3<f32>(0.52, 0.52, 0.505); c = mix(c, vec3<f32>(0.30, 0.30, 0.29), clamp(rim, 0.0, 1.0)); c = mix(c, vec3<f32>(0.84, 0.84, 0.82), mid * (1.0 - hub)); c = mix(c, vec3<f32>(0.24, 0.24, 0.23), hub); return vec4<f32>(tone(c), a);
}

// ---- A solid tree that the plane can hit (proc/world.js's capsules: the start's tree): each part a round tube with round ends, in thinned ink with its bark along it and a dark edge
struct TkOut { @builtin(position) p: vec4<f32>, @location(0) w: vec3<f32>, @location(1) n: vec3<f32>, @location(2) q: vec3<f32>, @location(3) @interpolate(flat) s: f32 }
@vertex fn vsTk(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32, @location(0) a: vec4<f32>, @location(1) b: vec4<f32>) -> TkOut { // 14 sides, and 5 bands: two round each end, one along it. a: an end and the radius (m)
  let c = array<vec2<u32>, 6>(vec2<u32>(0u, 0u), vec2<u32>(1u, 0u), vec2<u32>(1u, 1u), vec2<u32>(0u, 0u), vec2<u32>(1u, 1u), vec2<u32>(0u, 1u))[vi % 6u]; let t = f32((vi / 6u) % 14u + c.x) * 0.44879895; let k = vi / 84u + c.y;
  let ax = normalize(b.xyz - a.xyz); let e1 = normalize(cross(ax, select(vec3<f32>(1.0, 0.0, 0.0), vec3<f32>(0.0, 0.0, 1.0), abs(ax.z) < 0.9))); let e2 = cross(ax, e1); let up = array<f32, 6>(-1.0, -0.7071, 0.0, 0.0, 0.7071, 1.0)[k];
  var o: TkOut; o.n = sqrt(max(0.0, 1.0 - up * up)) * (cos(t) * e1 + sin(t) * e2) + up * ax; o.w = select(a.xyz, b.xyz, k > 2u) + a.w * o.n; o.p = cam.vp * vec4<f32>(o.w, 1.0); o.q = vec3<f32>(t * a.w, dot(o.w - a.xyz, ax), a.w); o.s = f32(ii) * 7.0; return o;
}
@fragment fn fsTk(i: TkOut) -> @location(0) vec4<f32> { PX = i.p;
  let n = normalize(i.n); let v = normalize(cam.eye.xyz - i.w); let f = clamp(dot(n, v), 0.0, 1.0); let k = 24.0 / max(i.q.z, 0.05); let br = 0.6 * tex(i.q.x * k * 2.0 + i.s, i.q.y * k * 0.16) + 0.4 * tex(i.q.x * k * 5.0 + 9.0, i.q.y * k * 0.4 + i.s); let soft = tex(i.w.x * 9.0 + i.w.z * 5.0, i.w.y * 9.0 - i.w.z * 7.0);
  let px = max(fwidth(f), 1e-4); let side = 0.5 + 0.5 * dot(n, normalize(vec3<f32>(-0.55, -0.35, 0.45))); let wash = 0.34 + 0.34 * (1.0 - side) + 0.22 * (1.0 - f) + 0.16 * (soft - 0.5); let bark = smoothstep(0.56, 0.74, br) * (0.35 + 0.45 * (1.0 - side)); let edge = smoothstep(0.30 + 0.12 * (br - 0.5) + px, 0.30 + 0.12 * (br - 0.5) - px, f);
  let c = mix(PAPER, mix(INK, vec3<f32>(0.30, 0.22, 0.16), 0.55 * side), clamp(wash + bark, 0.0, 0.94)); return vec4<f32>(tone(mix(c, INK, max(edge, 0.7 * shadowLine(i.w)))), 1.0);
}

// ---- The props: "a slowly rotating S inscribed in a circle as one smooth brushstroke." (Dec 18) At rest, and as a piece that broke off: "A single prop blade is a curve of the S as now. Just filled and made from tan woor." (Dec 25)
// "The prop should be a little less twisted and more round with red tips." (Dec 25, 17:58) So it is a round paddle with a red end. "The blade needs to straighten some more.  Just make it straight." (Dec 25, 18:52) So at rest a blade is straight, and a prop that turns bends into its S, over BOW rad a half.
// "Black prop outline, a hint of red just inside it. Transparent 40% prop draws when running." (Dec 25, 20:11) So the circle is a stroke of ink with a thin soft red line inside it, and the S that turns lets 40% of what is behind it through (SEE)
struct ROut { @builtin(position) p: vec4<f32>, @location(0) q: vec2<f32>, @location(1) @interpolate(flat) k: vec3<f32>, @location(2) @interpolate(flat) b: vec4<f32> }
@vertex fn vsR(@builtin(vertex_index) vi: u32, @location(0) a: vec4<f32>, @location(1) b: vec4<f32>, @location(2) t: vec4<f32>, @location(3) d: vec4<f32>) -> ROut { // an instance a prop, or a blade that flies by itself. a: its joint (or -1), its radius (m), its sense of turn, its seed.
  // b: with a joint, how much of it spins (0 to 1), and with none, its hub's place in the world; then how far it is turned (rad). t: with no joint, its turn (a quaternion). d: from where to where each of its two blades is there (0 the hub, 1 the tip)
  var q = t; var at = b.xyz; let ph = b.w; var spin = 0.0; if (a.x >= 0.0) { let j = u32(a.x); q = trn[2u * j]; at = pjoint(j) + qrot(q, vec3<f32>(0.0, 0.012, 0.0)); spin = b.x; }
  let r = a.y * 1.12; let c = vec2<f32>(f32(vi & 1u), f32(vi >> 1u)) * 2.0 - 1.0; let ax = qrot(q, vec3<f32>(1.0, 0.0, 0.0)); let az = qrot(q, vec3<f32>(0.0, 0.0, 1.0));
  var o: ROut; o.p = cam.vp * vec4<f32>(at + r * (c.x * ax + c.y * az), 1.0); o.q = c * 1.12; let C = cam.vp * vec4<f32>(at, 1.0); if (min(C.w, o.p.w) > 0.05) { let u = toPx(cam.vp * vec4<f32>(at + r * ax, 1.0)) - toPx(C); let v = toPx(cam.vp * vec4<f32>(at + r * az, 1.0)) - toPx(C); let l = select(v, u, dot(u, u) > dot(v, v)); let n = length(l); let thin = 2.4 * bru.s.x - abs(u.x * v.y - u.y * v.x) / max(n, 1e-3); if (thin > 0.0) { let e = vec2<f32>(-l.y, l.x) / max(n, 1e-3) * thin * select(c.x, c.y, dot(u, u) > dot(v, v)); o.p = vec4<f32>(o.p.xy + e * vec2<f32>(2.0, -2.0) / bru.v.xy * o.p.w, o.p.zw); } } o.k = vec3<f32>(a.w, ph, spin); o.b = d; return o; // thin: seen from the side it is a line, and never thinner than a pull of the brush
}
const WOOD = vec3<f32>(0.80, 0.625, 0.41); const TIPS = vec3<f32>(0.76, 0.13, 0.09); const TIP = 0.80; const SEE = 0.60; // TIP: the red begins at this share of a blade
fn blade(s: f32) -> f32 { let q = clamp((s - 0.60) / 0.40, 0.0, 1.0); return mix(0.24, 1.0, smoothstep(0.0, 0.62, s)) * sqrt(1.0 - q * q); } // how wide a blade is along it: narrow at the hub, widest past its middle, round at the tip
fn prop(i: ROut) -> vec4<f32> {
  let e = max(max(fwidth(i.q.x), fwidth(i.q.y)), 1e-5); let sd = i.k.x; let ph = i.k.y; let spin = i.k.z; let r = length(i.q);
  let q = vec2<f32>(cos(ph) * i.q.x + sin(ph) * i.q.y, cos(ph) * i.q.y - sin(ph) * i.q.x); let up = select(-1.0, 1.0, q.y >= 0.0);
  let bow = max(BOW * spin, 0.02); let brh = 0.49 / sin(0.5 * bow); let bln = brh * bow; let c = q * up + vec2<f32>(brh * cos(0.5 * bow), -0.49); let an = atan2(c.y, c.x) / bow + 0.5; let s = clamp(an, 0.0, 1.0); let d = length(c) - brh; let past = (abs(an - 0.5) - 0.5) * bln; // an S of two equal bends, or a straight line at rest (bow: how far a half bends, brh: that bend's radius, bln: its length, in the prop's radii): s the way along this half, from the hub to the tip, d how far outside its curve, and past how far beyond its ends
  var col = INK; var a = 0.0;
  if (spin > 0.01) { // it turns: the circle in ink, a brush stroke, the hint of red that the tips draw just inside it, and the see-through S with its red ends
    let th = fract((atan2(i.q.y, i.q.x) - 0.4 * ph) / 6.2831853 + 0.17 * sd); let k = 6.06 / e; let h = max(0.025 / e, 0.95); let y = (r - 0.970) / e; let br = hairs(th * 9.0, y, h, sd); let ro = max(brush(th * k, 1e5, y, h * (1.0 - 0.45 * th), 1.0, br, sd, 0.05 + 0.28 * th), brush(1e5, (0.12 - th) * k, y - 0.5 * h, 0.55 * h, 0.10 * k, br, sd, 0.25));
    let l = bln / e; let S = 0.5 + 0.5 * up * s; let hs = max(0.040 / e, 0.8) * (0.62 + 0.38 * sin(3.1416 * S)); let bl = step(past, 0.06) * brush(S * 2.0 * l, (1.0 - S) * 2.0 * l + 2.0, up * d / e, hs, 0.55 * l, hairs(S * 5.0, up * d / e, hs, sd + 3.0), sd + 3.0, 0.04); let hr = max(0.020, 1.0 * e); let red = 0.40 * exp(-pow((r - 0.970 + h * e + 0.8 * hr) / hr, 2.0)) * (0.75 + 0.5 * tex(th * 14.0 + sd, 2.0));
    col = TIPS; a = red; { let k = SEE * bl; col = mix(col, mix(INK, TIPS, smoothstep(TIP - 0.02, TIP + 0.05, s)), k / max(k + a * (1.0 - k), 1e-4)); a = k + a * (1.0 - k); } { let k = 0.95 * ro; col = mix(col, INK, k / max(k + a * (1.0 - k), 1e-4)); a = k + a * (1.0 - k); } a *= spin;
  }
  if (spin < 0.99) { // at rest: each blade a straight round paddle, tan wood with its grain and a red end, in a thin line of ink
    let B = select(i.b.zw, i.b.xy, up > 0.0); let jag = 0.05 * (tex(d * 60.0 + sd * 9.0, 3.0) - 0.5); let W = 0.135 * blade(s); let side = max(abs(d) - W, max(past, max((B.x + jag * step(0.01, B.x) - s) * bln, (s - B.y - jag * step(B.y, 0.99)) * bln)));
    let fill = smoothstep(0.7 * e, -0.7 * e, side); let gr = tex(s * 5.0 + sd * 31.0, (d + 0.4 * W * s) * 95.0 + sd * 7.0); var w = WOOD * (0.90 + 0.22 * gr) * (1.0 - 0.16 * smoothstep(-0.02, -W, d)); w = mix(w, WOOD * vec3<f32>(0.70, 0.60, 0.50), 0.55 * smoothstep(0.70, 0.86, gr)); w = mix(w, TIPS * (0.88 + 0.30 * gr), smoothstep(-0.008, 0.008, s - TIP - 0.05 * (tex(d * 70.0 + sd * 3.0, 9.0) - 0.5)));
    let ln = max(0.013, 0.9 * e) * (0.7 + 0.7 * tex(s * 7.0 + sd, up * 5.0)); w = mix(w, INK, smoothstep(-ln - 0.6 * e, -ln + 0.6 * e, side)); let hub = select(0.0, smoothstep(0.052 + 0.7 * e, 0.052 - 0.7 * e, r), B.x < 0.01); let k = (1.0 - spin) * max(fill, hub); w = mix(w, INK, hub); col = mix(col, w, k / max(k + a * (1.0 - k), 1e-4)); a = k + a * (1.0 - k);
  }
  if (a < 0.004) { discard; } return vec4<f32>(tone(col), min(a, 0.98));
}
@fragment fn fsR(i: ROut) -> @location(0) vec4<f32> { PX = i.p; return prop(i); }
@fragment fn fsRc(i: ROut) -> @location(0) vec4<f32> { PX = i.p; let c = prop(i); if (c.a < 0.45) { discard; } return c; } // a prop's depth: its circle, its S and its blades, not the air between them
