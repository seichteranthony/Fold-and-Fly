// The painted land and its sky (brushlab/land.js holds the slices). It goes after brush.wgsl in one module. Tony, 2026-12-25: "give us a high up flight render over the valley like this", with an ink wash picture: dark cliffs with
// a grey wash and green dabs, mist that lies in the valley so each ridge ends in white below, a river that holds the sky's light, a red sun. And 2026-12-24: "Stipple point washes anchored with the ground (rotation too)".
// Every mark takes its place from the ground itself (its station along the valley and its way across it), so the paint holds to the land. Its size follows the distance in steps that blend, so a stroke stays a stroke on the screen.
struct Land {
  rt: vec4<f32>,  // the view's right, times the tangent of half its width; the first drawn row
  up: vec4<f32>,  // its up, times the tangent of half its height; the eye's row (with its part)
  fw: vec4<f32>,  // its way; the game time (s)
  sg: vec4<f32>,  // the drawn rows' steps: rows that go on by 1, and by 2; the columns; the ring's rows
  sun: vec4<f32>, // the way to the sun or the moon; its radius (tangent)
  mst: vec4<f32>, // the mist: how thick at the floor (a m), how high it reaches (m), the far haze (m), how strong its clouds are
  fl: vec4<f32>,  // the floor's height under the eye, the depth there, 1 the sun or 2 the moon, how much color
  no: vec4<f32>,  // the scrub's places a row, the middle column, the floor's columns a side, the drawn rows
}
@group(0) @binding(40) var<uniform> lnd: Land;
@group(0) @binding(41) var<storage, read> lva: array<vec4<f32>>; // a point: x, y, z, its way across the valley (m)
@group(0) @binding(42) var<storage, read> lqa: array<vec4<f32>>; // its normal's x and y, how sharp its edge is (+ a cliff's top, - its foot), its way along the ground from the axis (m)
@group(0) @binding(43) var<storage, read> lra: array<vec4<f32>>; // 3 a row: station, the stream's middle, its half width, the road's middle; the floor's height, the depth, farm, trees; the floor's half widths, the axis's turn
@group(0) @binding(44) var ltex: texture_2d<f32>;
@group(0) @binding(45) var lsam: sampler;
@group(0) @binding(46) var<storage, read> ldb: array<vec4<f32>>; // the scrub and the grass, 2 a place: x, y, z and size (0: none), then the seed, 1 for grass, its way across the valley
fn paint2(q: vec2<f32>, sz: vec2<f32>, m: f32, flat: f32) -> vec4<f32> { // the paint at q (m), one picture of it sz m wide and high, seen where a pixel is m meters: two sizes blend, so its marks keep about one size on the screen
  let l = log2(max(m, 0.004) / 0.03); let a = floor(l); let f = l - a; let k = exp2(a); let lv = log2(max(m * 256.0 / (min(sz.x, sz.y) * k), 1.0)) + 0.5 * log2(1.0 / clamp(flat, 0.06, 1.0));
  return mix(textureSampleLevel(ltex, lsam, q / (sz * k), lv), textureSampleLevel(ltex, lsam, q / (sz * 2.0 * k) + vec2<f32>(0.37, 0.19) * (a + 1.0), max(0.0, lv - 1.0)), smoothstep(0.0, 1.0, f));
}
// ---- The sky: warm paper, a wash of cloud, the far hills, the sun
fn skyLow(d: vec3<f32>) -> vec3<f32> { // the sky's color at the horizon that way, which the mist takes too
  let h = normalize(d.xy + vec2<f32>(1e-6, 0.0)); let s = normalize(lnd.sun.xy + vec2<f32>(1e-6, 0.0)); let g = 0.5 + 0.5 * dot(h, s); let w = pow(g, 22.0) * lnd.fl.w * select(1.0, 0.15, lnd.fl.z > 1.5);
  return mix(vec3<f32>(0.930, 0.922, 0.890), vec3<f32>(0.985, 0.880, 0.745), w * clamp(1.2 - 2.2 * abs(lnd.sun.z), 0.0, 1.0));
}
fn ridge(a: f32, k: f32, s: f32) -> f32 { return textureSampleLevel(ltex, lsam, vec2<f32>(a * k, s), 1.0).r * 0.7 + 0.3 * textureSampleLevel(ltex, lsam, vec2<f32>(a * k * 4.0 + 0.3, s + 0.41), 1.0).r; }
fn skyAt(d: vec3<f32>, hills: bool) -> vec3<f32> {
  let e = d.z; let az = atan2(d.x, d.y) / 6.2831853; let low = skyLow(d); var c = mix(low, vec3<f32>(0.965, 0.948, 0.905), smoothstep(0.0, 0.30, e));
  let q = vec2<f32>(az * 4.0 + 0.0004 * lnd.fw.w, e * 1.7); let n = textureSampleLevel(ltex, lsam, q, 0.0).r * 0.65 + 0.35 * textureSampleLevel(ltex, lsam, q * vec2<f32>(2.0, 4.1) + 0.3, 0.0).r; let band = smoothstep(0.02, 0.10, e) * (1.0 - smoothstep(0.38, 0.75, e));
  c = mix(c, c * vec3<f32>(0.945, 0.935, 0.925), band * smoothstep(0.50, 0.72, n)); c = mix(c, vec3<f32>(0.995, 0.985, 0.955), band * 0.8 * (1.0 - smoothstep(0.25, 0.45, n)));
  if (n > 0.54 && band > 0.0) { let hs = textureSampleLevel(ltex, lsam, vec2<f32>(az * 57.0 + e * 2.0, e * 11.0), 0.3).a; c = mix(c, vec3<f32>(0.56, 0.575, 0.59), 0.24 * band * smoothstep(0.16, 0.45, length(d - lnd.sun.xyz)) * stip(hs, 0.85 * smoothstep(0.54, 0.72, n))); }
  if (lnd.fl.z > 0.5) { let r = acos(clamp(dot(d, lnd.sun.xyz), -1.0, 1.0)) / lnd.sun.w; let px = 1.0 / (lnd.sun.w * cam.eye.w); let ed = r + 0.035 * (n - 0.5); let disc = 1.0 - smoothstep(1.0 - 2.0 * px, 1.0 + 3.0 * px, ed);
    let moon = lnd.fl.z > 1.5; let col = select(mix(vec3<f32>(0.80, 0.235, 0.145), vec3<f32>(0.90, 0.42, 0.24), smoothstep(-0.2, 1.0, (lnd.sun.z - e) / lnd.sun.w)), vec3<f32>(0.80, 0.84, 0.88), moon); c = mix(c, vec3<f32>(0.985, 0.78, 0.60), select(0.42, 0.05, moon) * exp(-1.1 * max(r - 1.0, 0.0)) ); c = mix(c, col, disc * (0.93 + 0.07 * n)); }
  if (hills && e < 0.07) { for (var i = 0; i < 3; i++) { let f = f32(i); let h = (0.050 - 0.017 * f) * ridge(az, 3.0 + 2.0 * f, 0.13 + 0.27 * f) * 1.6 - 0.018 - 0.002 * f; let m = smoothstep(-1.5, 1.5, (h - e) * cam.eye.w); let foot = smoothstep(0.0, 0.05, h - e); c = mix(c, mix(mix(low, vec3<f32>(0.62, 0.67, 0.70), 0.30 + 0.14 * f), low, foot * 0.9), m); } }
  return c;
}
struct SkOut { @builtin(position) p: vec4<f32>, @location(0) d: vec3<f32> }
@vertex fn vsSk(@builtin(vertex_index) vi: u32) -> SkOut { let q = vec2<f32>(f32((vi << 1u) & 2u), f32(vi & 2u)) * 2.0 - 1.0; var o: SkOut; o.p = vec4<f32>(q, 0.9999995, 1.0); o.d = lnd.fw.xyz + q.x * lnd.rt.xyz + q.y * lnd.up.xyz; return o; }
@fragment fn fsSk(i: SkOut) -> @location(0) vec4<f32> { let g = grainAt(i.p.xy); return vec4<f32>(tone(skyAt(normalize(i.d), true) * (1.0 - 0.045 * bru.p.z * (1.0 - g))), 1.0); }

// ---- The mist: it lies on the valley's floor and thins upward, so each ridge's foot is lost in it and its top stands clear
fn mistAt(w: vec3<f32>, zf: f32, n: f32, thin: f32) -> vec2<f32> { // how much mist lies between the eye and w, and how much of the far haze
  let v = w - cam.eye.xyz; let d = length(v); let H = lnd.mst.y; let hp = max(0.0, w.z - zf + lnd.mst.w * (n - 0.5)); let he = max(0.0, cam.eye.z - lnd.fl.x); let a = exp(-hp / H); let b = exp(-he / H); let m = select((a - b) * H / (he - hp), a, abs(he - hp) < 0.5) * mix(0.35, 2.1, smoothstep(0.40, 0.66, n));
  return vec2<f32>(1.0 - exp(-lnd.mst.x * thin * max(0.0, d - 125.0) * m), 1.0 - exp(-pow(d / lnd.mst.z, 1.5)));
}
fn veil(c: vec3<f32>, m: vec2<f32>, low: vec3<f32>) -> vec3<f32> { // the color c seen through the mist m, with the sky's color low behind it
  let l = dot(c, vec3<f32>(0.3, 0.5, 0.2)); let far = mix(c, mix(vec3<f32>(0.36, 0.43, 0.49), vec3<f32>(0.93, 0.93, 0.90), smoothstep(0.05, 0.95, l)), 0.80 * smoothstep(0.0, 0.42, m.y)); // the far land goes blue grey first, then into the light
  return mix(mix(far, low, m.y * 0.88), mix(vec3<f32>(0.965, 0.962, 0.945), low, 0.25 + 0.65 * m.y), m.x);
}

// ---- The land
struct VlOut {
  @builtin(position) p: vec4<f32>,
  @location(0) w: vec3<f32>,
  @location(1) n: vec3<f32>,
  @location(2) a: vec4<f32>, // station, way across, way along the ground, the edge
  @location(3) r: vec4<f32>, // the stream's middle and half width, the road's middle, the floor's height
  @location(4) e: vec4<f32>, // the depth, farm, trees, the floor's half width on this side
}
fn drawnRow(r: u32) -> u32 { let a = u32(lnd.sg.x); let b = u32(lnd.sg.y); return u32(lnd.rt.w) + min(r, a) + 2u * min(max(r, a) - a, b) + 4u * (max(r, a + b) - a - b); }
fn ring(k: u32) -> u32 { return k % u32(lnd.sg.w); }
@vertex fn vsVl(@builtin(vertex_index) vi: u32) -> VlOut {
  let nc = u32(lnd.sg.z); let k = ring(drawnRow(vi / nc)); let c = vi % nc; let P = lva[k * nc + c]; let Q = lqa[k * nc + c]; let R = lra[3u * k]; let S = lra[3u * k + 1u]; let T = lra[3u * k + 2u]; var o: VlOut;
  o.p = cam.vp * vec4<f32>(P.xyz, 1.0); o.w = P.xyz; o.n = vec3<f32>(Q.xy, sqrt(max(0.0, 1.0 - dot(Q.xy, Q.xy)))); o.a = vec4<f32>(R.x, P.w, Q.w, Q.z); o.r = vec4<f32>(R.yzw, S.x); o.e = vec4<f32>(S.yzw, select(T.y, T.x, P.w >= 0.0)); return o;
}
const DEEP = vec3<f32>(0.100, 0.118, 0.130); const SLATE = vec3<f32>(0.295, 0.355, 0.400); const WASHC = vec3<f32>(0.560, 0.615, 0.625); const MOSS = vec3<f32>(0.345, 0.420, 0.300); const LEAF = vec3<f32>(0.590, 0.655, 0.475); const SAND = vec3<f32>(0.800, 0.780, 0.700); const BONE = vec3<f32>(0.835, 0.838, 0.795); const LIGHT = vec3<f32>(0.945, 0.935, 0.885);
fn stip(v: f32, d: f32) -> f32 { return smoothstep(d + 0.06, d - 0.06, v) * smoothstep(0.0, 0.05, d); } // the tiny lines that show at the darkness d
fn rock(s: f32, arc: f32, n: vec3<f32>, edge: f32, hz: f32, green: f32, m: f32, face: f32) -> vec3<f32> { // the wash and the strokes of a point of the land. hz: its share of the depth; m: m a pixel; face: how squarely it faces the eye
  let q = vec2<f32>(s, arc); let A = paint2(q, vec2<f32>(9.0, 15.0), m, face); let big = textureSampleLevel(ltex, lsam, q / vec2<f32>(210.0, 130.0), 0.0).r; let mid = textureSampleLevel(ltex, lsam, q / vec2<f32>(46.0, 70.0) + 0.3, 0.0);
  let steep = 1.0 - n.z; let lit = dot(n, normalize(vec3<f32>(-0.55, -0.45, 0.70))); let st = smoothstep(0.08, 0.55, steep);
  var t = 0.24 + 0.46 * st + 0.34 * (0.62 - lit) * smoothstep(0.02, 0.2, steep) + 0.36 * (big - 0.45) + (0.16 + 0.34 * st) * (mid.g - 0.5) + 0.12 * (min(hz, 1.0) - 0.5) - 0.42 * max(edge, 0.0) * st + 0.34 * max(-edge, 0.0); // how dark the washes lie
  let j = 0.20 * (A.r - 0.5) + 0.12 * (A.g - 0.5); let w1 = smoothstep(0.17, 0.29, t + j); let w2 = smoothstep(0.39, 0.49, t + j * 1.4); let w3 = smoothstep(0.62, 0.72, t + j * 1.6); // three washes, one over the other, each with its own edge
  let gr = green * smoothstep(0.30, 0.58, 0.55 * mid.r + 0.45 * big + 0.22 * (1.0 - st)); let c0 = mix(BONE, SAND, smoothstep(0.35, 0.7, big)); let c1 = mix(WASHC, LEAF, gr * 0.8); let c2 = mix(SLATE, MOSS, gr * 0.75);
  var c = mix(c0, c1, w1 * 0.9); c = mix(c, c2, w2 * 0.88); c = mix(c, mix(DEEP, SLATE, 0.14), w3 * 0.86); c *= 1.0 - 0.22 * (w1 * (1.0 - w1) + w2 * (1.0 - w2)); // a wash dries darker at its edge
  c = mix(c, LIGHT, 0.75 * smoothstep(0.25, 0.8, edge) * smoothstep(0.35, 0.6, A.g + 0.2 * (0.5 - t))); // paper left bare along a cliff's top
  let ink = smoothstep(0.60, 0.76, 0.66 * A.g + 0.50 * t) * st; c = mix(c, DEEP, ink * 0.80); // the strokes down the rock
  let dens = clamp(1.25 * (t - 0.12) + 0.45 * gr, 0.0, 0.9) * (1.0 - 0.85 * st); c = mix(c, mix(MOSS, DEEP, 0.55), stip(A.a, dens) * 0.72); // the stipple: tiny lines, dense where the wash is dark
  return c;
}
@fragment fn fsVl(i: VlOut) -> @location(0) vec4<f32> {
  let v = cam.eye.xyz - i.w; let d = length(v); let m = d / cam.eye.w; let n = normalize(i.n); let zf = i.r.w; let hz = clamp((i.w.z - zf) / max(i.e.x, 1.0), 0.0, 1.2); let s = i.a.x; let u = i.a.y; let g = grainAt(i.p.xy); let floorE = i.e.w; let onFloor = 1.0 - smoothstep(floorE - 1.5, floorE + 0.6, abs(u) + 1.2 * (textureSampleLevel(ltex, lsam, vec2<f32>(s, u) / 11.0, 0.0).r - 0.5));
  let face = abs(dot(n, v / d)); var thin = 1.0; let hazeN = textureSampleLevel(ltex, lsam, vec2<f32>(s, u) / vec2<f32>(420.0, 260.0) + vec2<f32>(0.0, 0.004 * lnd.fw.w * 0.5), 0.0).r; let rimBack = smoothstep(1.0, 1.05, hz) * step(floorE + 1.0, abs(u));
  let green = mix(clamp(i.e.z * 1.35, 0.0, 1.0), 0.18, smoothstep(0.97, 1.01, hz)); var c = rock(s, i.a.z, n, i.a.w, hz, green, m, face);
  let sil = smoothstep(0.80, 0.97, 1.0 - face) * smoothstep(0.08, 0.3, 1.0 - n.z); c = mix(c, DEEP, 0.55 * sil); // the land that turns away from the eye ends in a dark stroke
  if (onFloor > 0.0) { // the floor: pale ground, its grass a green wash, the road, the river
    let A = paint2(vec2<f32>(s, u), vec2<f32>(8.0, 8.0), m, face); let b = textureSampleLevel(ltex, lsam, vec2<f32>(s, u) / vec2<f32>(95.0, 60.0), 0.0).r; var f = mix(mix(BONE, SAND, 0.6), LEAF, smoothstep(0.38, 0.62, b + 0.25 * (A.r - 0.5)) * (0.45 + 0.4 * i.e.z)); f = mix(f, MOSS, 0.55 * smoothstep(0.55, 0.72, b + 0.3 * (A.r - 0.5))); f = mix(f, mix(MOSS, DEEP, 0.5), 0.7 * stip(A.a, clamp(1.5 * (b - 0.30), 0.03, 0.8)));
    let bed = abs(u - i.r.x); let hw = i.r.y; thin = mix(1.0, mix(0.30, 1.0, smoothstep(hw, hw + 22.0, bed)), onFloor); f = mix(f, mix(MOSS, DEEP, 0.35), 0.75 * smoothstep(hw + 3.6, hw + 1.0, bed + 4.0 * (A.r - 0.5))); c = mix(c, f, onFloor);
    let rd = abs(u - i.r.z); let rw = max(1.75, 0.9 * m); let onRoad = 1.0 - smoothstep(rw - 0.7 * m, rw + 0.7 * m, rd); c = mix(c, mix(vec3<f32>(0.90, 0.875, 0.81), SAND, A.r * 0.5), onRoad * 0.9); c = mix(c, DEEP, 0.45 * smoothstep(rw + 1.6 * m, rw + 0.6 * m, rd) * smoothstep(rw - 0.6 * m, rw + 0.4 * m, rd) * smoothstep(0.35, 0.6, A.g));
    let wt = 1.0 - smoothstep(hw - 0.8 * m, hw + 0.8 * m, bed + 0.5 * (A.r - 0.5)); // the river
    if (wt > 0.0) { let vr = reflect(-v / d, vec3<f32>(0.0, 0.0, 1.0)); let rp = textureSampleLevel(ltex, lsam, vec2<f32>(u / 70.0, s / 26.0 - 0.02 * lnd.fw.w), 0.0); let k = normalize(vr + vec3<f32>(0.0, 0.0, 0.10 * (rp.r - 0.5))); var rf = skyAt(vec3<f32>(k.xy, max(k.z, 0.012)), false); let shade = smoothstep(0.35, 1.0, bed / hw); let fr = pow(1.0 - clamp(v.z / d, 0.0, 1.0), 1.6); rf = mix(mix(vec3<f32>(0.56, 0.63, 0.65), rf, 0.35), rf, fr); rf = mix(rf, rf * vec3<f32>(0.66, 0.71, 0.72), 0.75 * shade); rf = mix(rf, WASHC, 0.35 * smoothstep(0.55, 0.75, rp.r) * (0.3 + shade)); c = mix(c, rf, wt); }
    c = mix(c, DEEP, 0.55 * smoothstep(2.4 * m, 0.5 * m, abs(bed - hw)) * smoothstep(0.30, 0.55, A.r));
  }
  c = veil(c, mistAt(i.w, zf, hazeN, thin), skyLow(i.w - cam.eye.xyz)); return vec4<f32>(tone(c * (1.0 - 0.05 * bru.p.z * (1.0 - g))), 1.0);
}

// ---- The scrub and the grass: "tiny lines that provide a slight grass look to the ground" (Dec 24), and round dabs where the picture has its green. Each stands at its own place of the ground. The far ones draw first
struct DbOut { @builtin(position) p: vec4<f32>, @location(0) q: vec2<f32>, @location(1) @interpolate(flat) k: vec4<f32>, @location(2) @interpolate(flat) m: vec3<f32>, @location(3) @interpolate(flat) l: vec3<f32> }
@vertex fn vsDb(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> DbOut { // land.js strews them once, as a row joins the ring
  var o: DbOut; o.p = vec4<f32>(2.0, 2.0, 2.0, 1.0); let nd = u32(lnd.no.x); let r = u32(lnd.no.w) - 1u - ii / nd; let row = drawnRow(r); let k = ring(row); let at0 = 2u * (k * nd + ii % nd); let D = ldb[at0]; if (D.w <= 0.0) { return o; } let K = ldb[at0 + 1u];
  let ahead = 4.0 * (f32(row) - lnd.up.w); let a1 = smoothstep(250.0, 370.0, ahead); let a2 = smoothstep(620.0, 880.0, ahead); var sz = D.w * mix(1.0, 1.45, a1) * mix(1.0, 1.5, a2); if ((row & 1u) == 1u) { sz *= 1.0 - a1; } else if ((row & 3u) == 2u) { sz *= 1.0 - a2; } // farther on fewer rows draw: those that will not draw shrink away first, and the others grow, so nothing jumps
  let grass = K.y > 0.5; if (grass) { sz *= 1.0 - smoothstep(260.0, 420.0, ahead); } if (sz < 0.05) { return o; } let v = cam.eye.xyz - D.xyz; let d = length(v); let f1 = fract(K.x * 57.31); let f2 = fract(K.x * 131.7); var up = vec3<f32>(0.0, 0.0, 1.0); let side = normalize(cross(up, v)); let q = vec2<f32>(f32(vi & 1u), f32(vi >> 1u)) * 2.0 - 1.0;
  var wx = sz * mix(0.8, 1.35, f1); var wh = sz * mix(0.6, 0.95, f2); if (grass) { wh = sz; wx = max(0.10, 0.75 * d / cam.eye.w); let a = (f1 - 0.5) * 1.1; up = up * cos(a) + side * sin(a); }
  let at = D.xyz + up * wh * select(0.45, 0.8, grass) + v / d * min(1.2 * sz, 0.4 * d); o.p = cam.vp * vec4<f32>(at + side * q.x * wx + up * q.y * wh, 1.0); o.q = q; o.k = vec4<f32>(K.x, K.y, 0.0, wh * cam.eye.w / d);
  let S = lra[3u * k + 1u]; let R = lra[3u * k]; let n = textureSampleLevel(ltex, lsam, vec2<f32>(R.x, K.z) / vec2<f32>(420.0, 260.0) + vec2<f32>(0.0, 0.002 * lnd.fw.w), 0.0).r; o.m = vec3<f32>(mistAt(D.xyz, S.x, n, 1.0), f2); o.l = skyLow(-v); return o;
}
@fragment fn fsDb(i: DbOut) -> @location(0) vec4<f32> {
  var a = 1.0; var c = DEEP; let g = grainAt(i.p.xy);
  if (i.k.y > 0.5) { a = (1.0 - smoothstep(0.35, 1.0, abs(i.q.x) / (0.35 + 0.65 * (1.0 - 0.5 * (i.q.y + 1.0))))) * (1.0 - smoothstep(0.8, 1.0, abs(i.q.y))) * 0.62; c = mix(MOSS, DEEP, 0.45 + 0.4 * i.m.z); }
  else { let t = textureSampleLevel(ltex, lsam, i.q * vec2<f32>(0.115, 0.095) + vec2<f32>(i.k.x * 7.3, i.k.x * 3.1 + i.m.z), max(0.0, 4.6 - log2(max(i.k.w, 1.0)))); let r = length(i.q * vec2<f32>(1.0, 0.95)); a = 1.0 - smoothstep(0.52, 0.66, r + 0.55 * (0.62 - t.b) + 0.3 * (t.r - 0.5)); if (a < 0.02) { discard; }
    let lt = 0.60 * i.q.y - 0.34 * i.q.x + 0.7 * (t.b - 0.45) + 0.5 * (t.r - 0.5) + 0.10 * (i.k.x - 0.5); c = mix(mix(DEEP, MOSS, 0.12), mix(SLATE, MOSS, 0.75), smoothstep(-0.22, -0.10, lt)); c = mix(c, LEAF, smoothstep(0.10, 0.20, lt) * 0.85); c = mix(c, LIGHT, smoothstep(0.40, 0.50, lt) * 0.40); c = mix(c, DEEP, 0.55 * smoothstep(0.80, 0.45, a) ); a *= 0.95; }
  return vec4<f32>(tone(veil(c, i.m.xy, i.l) * (1.0 - 0.05 * bru.p.z * (1.0 - g))), a);
}
