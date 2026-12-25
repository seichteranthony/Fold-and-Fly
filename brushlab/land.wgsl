// The painted land and its sky (brushlab/land.js holds the slices). It goes after brush.wgsl in one module. Tony, 2026-12-25, with a sketch of the valley's major lines: "The screenshot should be a habdfull of fades and colors
// blotched between the lines I've shown in blue. [...] The fill of those is more traditional watercolor wash look", "As you go higher more color fades in" and "Make it look like a brush drawn landscape in few strokes."
// So a few long brush strokes stand on the valley's own edges (the rims, the cliffs' tops, the stream's banks, the road), and between them lie a few washes: transparent paint over white paper, dark under a line and fading out.
// Every mark takes its place from the ground itself (its station along the valley and its way across it), so the paint holds to the land. Its size follows the distance in steps that blend, so a blotch stays a blotch on the screen.
struct Land {
  rt: vec4<f32>,  // the view's right, times the tangent of half its width; the first drawn row
  up: vec4<f32>,  // its up, times the tangent of half its height; the eye's row (with its part)
  fw: vec4<f32>,  // its way; the game time (s)
  sg: vec4<f32>,  // the drawn rows' steps: rows that go on by 1, and by 2; the columns; the ring's rows
  sun: vec4<f32>, // the way to the sun or the moon; its radius (tangent)
  mst: vec4<f32>, // the mist: how thick at the floor (a m), how high it reaches (m), the far haze (m), how strong its clouds are
  fl: vec4<f32>,  // the floor's height under the eye, the depth there, 1 the sun or 2 the moon, how much color (0 to 1: it comes with the height)
  no: vec4<f32>,  // the major lines, the middle column, the floor's columns a side, the drawn rows
}
@group(0) @binding(40) var<uniform> lnd: Land;
@group(0) @binding(41) var<storage, read> lva: array<vec4<f32>>; // a point: x, y, z, its way across the valley (m)
@group(0) @binding(42) var<storage, read> lqa: array<vec4<f32>>; // its normal's x and y, its share of the wall's height, its way along the ground from the axis (m)
@group(0) @binding(43) var<storage, read> lra: array<vec4<f32>>; // 7 a row: station, the stream's middle, its half width, the road's middle; the floor's height, the depth, farm, trees; the floor's half widths, the axis's turn; then on the left, and then on the right, how far along the ground the four edges lie, and how strong each is
@group(0) @binding(44) var ltex: texture_2d<f32>;
@group(0) @binding(45) var lsam: sampler;
@group(0) @binding(46) var<storage, read> lea: array<vec4<f32>>; // the major lines' points: x, y, z and how strong
fn stip(v: f32, d: f32) -> f32 { return smoothstep(d + 0.06, d - 0.06, v) * smoothstep(0.0, 0.05, d); } // the tiny lines that show at the darkness d
fn paint2(q: vec2<f32>, sz: vec2<f32>, m: f32, flat: f32) -> vec4<f32> { // the paint at q (m), one picture of it sz m wide and high, seen where a pixel is m meters: two sizes blend, so its marks keep about one size on the screen
  let l = log2(max(m, 0.004) / 0.03); let a = floor(l); let f = l - a; let k = exp2(a); let lv = log2(max(m * 256.0 / (min(sz.x, sz.y) * k), 1.0)) + 0.5 * log2(1.0 / clamp(flat, 0.06, 1.0));
  return mix(textureSampleLevel(ltex, lsam, q / (sz * k) + vec2<f32>(0.37, 0.19) * a, lv), textureSampleLevel(ltex, lsam, q / (sz * 2.0 * k) + vec2<f32>(0.37, 0.19) * (a + 1.0), max(0.0, lv - 1.0)), smoothstep(0.0, 1.0, f));
}
// ---- The paint: thin layers over white paper, each of which takes its part of the light. With no height there is only grey ink. As the eye climbs the blue comes first, then the green and the ochre, then the warm reds
const WHITE = vec3<f32>(0.982, 0.970, 0.942);
const P_GREY = vec3<f32>(0.95, 0.88, 0.80); const P_BLUE = vec3<f32>(1.25, 0.78, 0.44); const P_GREEN = vec3<f32>(0.95, 0.46, 1.05); const P_OCHRE = vec3<f32>(0.13, 0.40, 1.05); const P_RUST = vec3<f32>(0.26, 0.86, 1.15); const P_ROSE = vec3<f32>(0.08, 0.60, 0.46);
fn mixPaint(grey: f32, blue: f32, green: f32, ochre: f32, rust: f32, rose: f32) -> vec3<f32> {
  let C = lnd.fl.w; let a = smoothstep(0.0, 0.45, C); let b = smoothstep(0.15, 0.70, C); let c = smoothstep(0.40, 1.0, C); let g = grey + 0.42 * (blue * (1.0 - a) + 0.7 * green * (1.0 - b)) + 0.10 * (ochre * (1.0 - b) + rust * (1.0 - c));
  return WHITE * exp(-(g * P_GREY + blue * a * P_BLUE + green * b * P_GREEN + ochre * b * P_OCHRE + rust * c * P_RUST + rose * c * P_ROSE));
}
fn blot(n: f32, at: f32, soft: f32) -> vec2<f32> { // a blotch of wet paint where the wash n is over at: how much paint lies there (it fades inward), and the darker rim where it dried
  let x = n - at; return vec2<f32>(smoothstep(-0.008, 0.012, x) * mix(1.0, 0.45, smoothstep(0.0, soft, x)), smoothstep(-0.008, 0.004, x) * smoothstep(0.034, 0.006, x));
}

// ---- The sky: warm paper, a wash of cloud, the far hills, the sun
fn skyLow(d: vec3<f32>) -> vec3<f32> { // the sky's color at the horizon that way, which the mist takes too
  let h = normalize(d.xy + vec2<f32>(1e-6, 0.0)); let s = normalize(lnd.sun.xy + vec2<f32>(1e-6, 0.0)); let g = 0.5 + 0.5 * dot(h, s); let w = pow(g, 22.0) * lnd.fl.w * select(1.0, 0.15, lnd.fl.z > 1.5);
  return mix(vec3<f32>(0.962, 0.952, 0.925), vec3<f32>(0.985, 0.880, 0.745), w * clamp(1.2 - 2.2 * abs(lnd.sun.z), 0.0, 1.0));
}
fn ridge(a: f32, k: f32, s: f32) -> f32 { return textureSampleLevel(ltex, lsam, vec2<f32>(a * k, s), 1.0).r * 0.7 + 0.3 * textureSampleLevel(ltex, lsam, vec2<f32>(a * k * 4.0 + 0.3, s + 0.41), 1.0).r; }
fn skyAt(d: vec3<f32>, hills: bool) -> vec3<f32> { // white paper with a few wide washes, each with one wet edge
  let e = d.z; let az = atan2(d.x, d.y) / 6.2831853; let low = skyLow(d); let C = lnd.fl.w; let q = vec2<f32>(az * 2.0 + 0.0004 * lnd.fw.w, e * 1.45 + 0.21); let T = textureSampleLevel(ltex, lsam, q, 1.6); let U = textureSampleLevel(ltex, lsam, q * vec2<f32>(2.0, 2.2) + 0.3, 1.0); let n = 0.7 * T.r + 0.3 * U.r; let n2 = 0.7 * T.b + 0.3 * U.b;
  let toSun = length(d - lnd.sun.xyz); let band = smoothstep(0.03, 0.12, e) * (1.0 - smoothstep(0.42, 0.85, e)); let a = vec2<f32>(smoothstep(0.40, 0.75, n), 0.5 * blot(n, 0.55, 0.3).y) * band; let b = vec2<f32>(smoothstep(0.42, 0.80, n2), 0.0) * smoothstep(0.05, 0.20, e); let near = exp(-5.5 * toSun);
  let peach = C * (0.62 * near + 0.20 * a.x * smoothstep(0.50, 0.10, toSun)); let rose = C * (0.26 * b.x * exp(-1.6 * toSun) + 0.12 * near); let blue = C * 0.34 * smoothstep(0.10, 0.45, e) * smoothstep(0.25, 0.65, 0.65 * T.b + 0.35 * U.r) * smoothstep(0.2, 0.7, toSun); let grey = (mix(0.10, 0.045, C) * a.x + 0.05 * a.y) * (1.0 - 0.5 * near);
  var c = WHITE * exp(-(peach * vec3<f32>(0.02, 0.26, 0.62) + rose * P_ROSE + blue * P_BLUE + grey * P_GREY)); c = mix(low, c, smoothstep(0.0, 0.12, e));
  if (n > 0.54 && band > 0.0) { let hs = textureSampleLevel(ltex, lsam, vec2<f32>(az * 57.0 + e * 2.0, e * 11.0), 0.3).a; c = mix(c, vec3<f32>(0.56, 0.575, 0.59), 0.20 * band * smoothstep(0.16, 0.45, toSun) * stip(hs, 0.85 * smoothstep(0.55, 0.75, n))); }
  if (lnd.fl.z > 0.5) { let r = acos(clamp(dot(d, lnd.sun.xyz), -1.0, 1.0)) / lnd.sun.w; let px = 1.0 / (lnd.sun.w * cam.eye.w); let ed = r + 0.05 * (n - 0.5); let disc = 1.0 - smoothstep(1.0 - 2.0 * px, 1.0 + 3.0 * px, ed); let moon = lnd.fl.z > 1.5; c = mix(c, c * vec3<f32>(1.0, 0.90, 0.78), select(0.8, 0.0, moon) * exp(-1.4 * max(r - 1.0, 0.0)));
    let red = WHITE * exp(-(0.80 + 0.40 * (n - 0.5) + 0.25 * smoothstep(0.84, 1.0, ed) - 0.35 * smoothstep(-0.3, 1.0, (lnd.sun.z - e) / lnd.sun.w)) * vec3<f32>(0.22, 1.95, 2.35)); c = mix(c, select(red, vec3<f32>(0.80, 0.84, 0.88), moon), disc); }
  if (hills && e < 0.07) { for (var i = 0; i < 3; i++) { let f = f32(i); let h = (0.050 - 0.017 * f) * ridge(az, 3.0 + 2.0 * f, 0.13 + 0.27 * f) * 1.6 - 0.018 - 0.002 * f; let m = smoothstep(-1.5, 1.5, (h - e) * cam.eye.w); let foot = smoothstep(0.0, 0.045, h - e); let k = (0.20 + 0.16 * f) * (1.0 - foot) * (0.8 + 0.5 * T.r); c = mix(c, low * exp(-k * mix(P_GREY, P_BLUE, C)), m); } }
  return c;
}
struct SkOut { @builtin(position) p: vec4<f32>, @location(0) d: vec3<f32> }
@vertex fn vsSk(@builtin(vertex_index) vi: u32) -> SkOut { let q = vec2<f32>(f32((vi << 1u) & 2u), f32(vi & 2u)) * 2.0 - 1.0; var o: SkOut; o.p = vec4<f32>(q, 0.9999995, 1.0); o.d = lnd.fw.xyz + q.x * lnd.rt.xyz + q.y * lnd.up.xyz; return o; }
@fragment fn fsSk(i: SkOut) -> @location(0) vec4<f32> { let g = grainAt(i.p.xy); return vec4<f32>(tone(skyAt(normalize(i.d), true) * (1.0 - 0.045 * bru.p.z * (1.0 - g))), 1.0); }

// ---- The mist: it lies on the valley's floor and thins upward, so each ridge's foot is lost in it and its top stands clear
fn mistAt(w: vec3<f32>, zf: f32, n: f32, thin: f32) -> vec2<f32> { // how much mist lies between the eye and w, and how much of the far haze
  let v = w - cam.eye.xyz; let d = length(v); let H = lnd.mst.y; let hp = max(0.0, w.z - zf + lnd.mst.w * (n - 0.5)); let he = max(0.0, cam.eye.z - lnd.fl.x); let a = exp(-hp / H); let b = exp(-he / H); let m = select((a - b) * H / (he - hp), a, abs(he - hp) < 0.5) * mix(0.25, 2.1, smoothstep(0.42, 0.68, n));
  return vec2<f32>(1.0 - exp(-lnd.mst.x * thin * max(0.0, d - 125.0) * m), 1.0 - exp(-pow(d / lnd.mst.z, 1.5)));
}
fn veil(c: vec3<f32>, m: vec2<f32>, low: vec3<f32>) -> vec3<f32> { // the color c seen through the mist m, with the sky's color low behind it
  let l = dot(c, vec3<f32>(0.3, 0.5, 0.2)); let far = mix(c, mix(vec3<f32>(0.36, 0.43, 0.49), vec3<f32>(0.93, 0.93, 0.90), smoothstep(0.05, 0.95, l)), 0.80 * smoothstep(0.0, 0.42, m.y)); // the far land goes blue grey first, then into the light
  return mix(mix(far, low, m.y * 0.88), mix(vec3<f32>(0.980, 0.970, 0.945), low, 0.20 + 0.65 * m.y), m.x);
}

// ---- The land: washes between the major lines
struct VlOut {
  @builtin(position) p: vec4<f32>,
  @location(0) w: vec3<f32>,
  @location(1) n: vec3<f32>,
  @location(2) a: vec4<f32>, // station, way across, way along the ground, the wall's share
  @location(3) r: vec4<f32>, // the stream's middle and half width, the road's middle, the floor's height
  @location(4) e: vec4<f32>, // the depth, farm, trees, the floor's half width on this side
  @location(5) l: vec4<f32>, // how far along the ground this side's four edges lie
  @location(6) s: vec4<f32>, // and how strong each is
}
fn drawnRow(r: u32) -> u32 { let a = u32(lnd.sg.x); let b = u32(lnd.sg.y); return u32(lnd.rt.w) + min(r, a) + 2u * min(max(r, a) - a, b) + 4u * (max(r, a + b) - a - b); }
fn ring(k: u32) -> u32 { return k % u32(lnd.sg.w); }
@vertex fn vsVl(@builtin(vertex_index) vi: u32) -> VlOut {
  let nc = u32(lnd.sg.z); let k = ring(drawnRow(vi / nc)); let c = vi % nc; let P = lva[k * nc + c]; let Q = lqa[k * nc + c]; let R = lra[7u * k]; let S = lra[7u * k + 1u]; let T = lra[7u * k + 2u]; let left = f32(c) >= lnd.no.y; let h = 7u * k + select(5u, 3u, left); var o: VlOut;
  o.p = cam.vp * vec4<f32>(P.xyz, 1.0); o.w = P.xyz; o.n = vec3<f32>(Q.xy, sqrt(max(0.0, 1.0 - dot(Q.xy, Q.xy)))); o.a = vec4<f32>(R.x, P.w, Q.w, Q.z); o.r = vec4<f32>(R.yzw, S.x); o.e = vec4<f32>(S.yzw, select(T.y, T.x, left)); o.l = lra[h]; o.s = lra[h + 1u]; return o;
}
@fragment fn fsVl(i: VlOut) -> @location(0) vec4<f32> {
  let v = cam.eye.xyz - i.w; let d = length(v); let m = d / cam.eye.w; let n = normalize(i.n); let zf = i.r.w; let s = i.a.x; let u = i.a.y; let w = abs(i.a.z); let g = grainAt(i.p.xy); let face = abs(dot(n, v / d));
  let A = paint2(vec2<f32>(s, i.a.z), vec2<f32>(84.0, 84.0), m, face); let big = textureSampleLevel(ltex, lsam, vec2<f32>(s, i.a.z) / vec2<f32>(520.0, 330.0), 0.0); // the blotches' two washes, and a slow change of color over the whole land
  let loose = 7.0 * (A.r - 0.5) * clamp(m / 0.12, 0.5, 4.0); let steep = smoothstep(0.12, 0.55, 1.0 - n.z); let lit = dot(n, normalize(vec3<f32>(-0.55, -0.45, 0.70))); let shade = smoothstep(0.75, 0.05, lit);
  var grey = 0.0; var blue = 0.0; var green = 0.0; var ochre = 0.0; var rust = 0.0; var rose = 0.0;
  // under each edge: a dark wash that starts at the line and fades out below it
  let under = i.l - vec4<f32>(w + loose * 0.35); let fall = vec4<f32>(13.0, 20.0, 20.0, 22.0) * (0.55 + 0.9 * A.b); let cut = smoothstep(vec4<f32>(-0.6), vec4<f32>(0.9), under); let wash = i.s * cut * exp(-max(under, vec4<f32>(0.0)) / fall); let dark = max(max(wash.x, wash.y), max(wash.z, wash.w)); let deep = dark * (0.35 + 0.65 * max(steep, 0.5 * shade)) * (0.70 + 0.75 * (A.b - 0.35));
  grey += 0.62 * deep; blue += 1.65 * deep * mix(1.0, 0.65, big.b); rust += 0.55 * deep * smoothstep(0.45, 0.75, big.b); green += 0.25 * deep;
  // between the edges: bare paper along the line, then a blotch or two
  let above = vec4<f32>(w + loose * 0.5) - i.l; let nearUp = min(min(select(99.0, above.x, above.x > 0.0 && i.s.x > 0.3), select(99.0, above.y, above.y > 0.0 && i.s.y > 0.3)), min(select(99.0, above.z, above.z > 0.0 && i.s.z > 0.3), select(99.0, above.w, above.w > 0.0))); let open = smoothstep(1.0, 9.0, nearUp) * (1.0 - 0.8 * dark);
  let tr = clamp(i.e.z * 1.6, 0.25, 1.0); let b1 = vec2<f32>(smoothstep(0.34, 0.74, A.r + 0.45 * (big.r - 0.5)), 0.0) * open; let b2 = blot(A.b + 0.45 * (big.b - 0.5), 0.57, 0.30) * open; let rim = step(1.0, i.a.w) * smoothstep(0.0, 6.0, above.w);
  green += tr * (0.80 * b1.x) * (1.0 - 0.55 * rim); blue += 0.16 * b1.x * shade; ochre += 0.50 * b2.x + 0.30 * b2.y + 0.10 * open; rust += 0.16 * b2.x * smoothstep(0.5, 0.8, big.r) + 0.10 * b2.y; rose += rim * 0.18 * open * big.r; grey += 0.05 * open * A.b + 0.10 * shade * open * (0.4 + A.r);
  // the floor: the stream is bare paper with a blue wash along its banks, the road is bare paper, and green lies between them
  let floorE = i.e.w; let onFloor = 1.0 - smoothstep(floorE - 1.5, floorE + 1.0, abs(u) + 1.5 * (A.r - 0.5));
  if (onFloor > 0.0) { let bed = abs(u - i.r.x) / max(i.r.y, 0.1); let wet = 1.0 - smoothstep(1.0 - 0.6 * m, 1.0 + 0.6 * m, bed); let rd = 1.0 - smoothstep(1.75 - 0.6 * m, 1.75 + 0.6 * m, abs(u - i.r.z)); let dry = onFloor * (1.0 - max(wet, rd)); let bank = exp(-max(0.0, bed - 1.0) * i.r.y / 4.5);
    let on = onFloor; grey = mix(grey, 0.0, on); blue = mix(blue, 0.0, on); green = mix(green, 0.0, on); ochre = mix(ochre, 0.0, on); rust = mix(rust, 0.0, on); rose = mix(rose, 0.0, on);
    green += dry * (0.62 * b1.x + 0.55 * bank * (0.4 + A.b)); blue += dry * 0.30 * bank * A.r; ochre += dry * (0.40 * b2.x + 0.25 * b2.y + 0.12); let edge = smoothstep(0.35, 1.0, bed + 0.35 * (A.r - 0.5)); blue += on * wet * (0.10 + 0.42 * edge * (0.5 + A.b)); grey += on * wet * 0.10 * edge; ochre += on * rd * 0.14; }
  let gran = 1.0 + 0.30 * (0.5 - g); var c = mixPaint(grey * gran, blue * gran, green * gran, ochre * gran, rust * gran, rose); // the paint settles in the paper's hollows
  let hz = textureSampleLevel(ltex, lsam, vec2<f32>(s, u) / vec2<f32>(420.0, 260.0) + vec2<f32>(0.0, 0.002 * lnd.fw.w), 0.0).r; c = veil(c, mistAt(i.w, zf, hz, 1.0), skyLow(-v)); return vec4<f32>(tone(c * (1.0 - 0.04 * bru.p.z * (1.0 - g))), 1.0);
}

// ---- The outlines: where the land turns away from the eye, its far side stands out past its edge by a stroke's width, in ink
struct HuOut { @builtin(position) p: vec4<f32>, @location(0) c: vec3<f32>, @location(1) k: vec3<f32> }
@vertex fn vsHu(@builtin(vertex_index) vi: u32) -> HuOut {
  let nc = u32(lnd.sg.z); let k = ring(drawnRow(vi / nc)); let c = vi % nc; let P = lva[k * nc + c]; let Q = lqa[k * nc + c]; let R = lra[7u * k]; let S = lra[7u * k + 1u]; let T = lra[7u * k + 2u]; var o: HuOut; let v = cam.eye.xyz - P.xyz; let d = length(v); let n = vec3<f32>(Q.xy, sqrt(max(0.0, 1.0 - dot(Q.xy, Q.xy))));
  let nw = textureSampleLevel(ltex, lsam, vec2<f32>(R.x, Q.w) / vec2<f32>(150.0, 110.0), 2.0); var h = clamp(1.5 * cam.eye.w / d, 3.0 * bru.s.x, 20.0 * bru.s.x) * smoothstep(0.22, 0.60, nw.r) * smoothstep(0.02, 0.12, Q.z) * smoothstep(900.0, 600.0, d) * smoothstep(0.985, 0.90, n.z); // it swells and thins, and in places it leaves off
  let q = cam.vp * vec4<f32>(P.xyz, 1.0); let t = (cam.vp * vec4<f32>(P.xyz + n * 0.02 * d, 1.0)); let e = toPx(t) - toPx(q); let l = length(e); o.p = q; if (q.w > 0.5 && t.w > 0.5 && l > 1e-3) { o.p = q + vec4<f32>(e / l * h * vec2<f32>(2.0, -2.0) / bru.v.xy * q.w, 0.0, 0.0); }
  let m = mistAt(P.xyz, S.x, textureSampleLevel(ltex, lsam, vec2<f32>(R.x, P.w) / vec2<f32>(420.0, 260.0) + vec2<f32>(0.0, 0.002 * lnd.fw.w), 0.0).r, 1.0); o.c = veil(mix(vec3<f32>(0.075, 0.075, 0.085), vec3<f32>(0.24, 0.28, 0.33), m.y), m, skyLow(-v)); o.k = vec3<f32>(R.x, Q.w, h); return o;
}
@fragment fn fsHu(i: HuOut) -> @location(0) vec4<f32> { let S = bru.s.x; if (i.k.z < 0.6 * S) { discard; } let g = grainAt(i.p.xy); return vec4<f32>(tone(i.c * (1.0 + 0.25 * (0.5 - g))), 1.0); }

// ---- The major lines: long strokes of a full brush on the valley's own edges
struct LnOut {
  @builtin(position) p: vec4<f32>,
  @location(0) @interpolate(linear) q: vec4<f32>,  // px along the piece and across it, the station (m), how strong
  @location(1) @interpolate(flat) l: vec4<f32>,    // the piece's length (px), its half widths at its ends (px), the line's number
  @location(2) @interpolate(flat) m: vec4<f32>,    // the ways that halve its corners
  @location(3) @interpolate(flat) k: vec4<f32>,    // the mist, the far haze, px a meter, 0
  @location(4) @interpolate(flat) c: vec3<f32>,
}
fn lnPt(q: vec3<f32>, e: u32) -> vec4<f32> { let v = cam.eye.xyz - q; let d = length(v); let bank = e >= 8u; return cam.vp * vec4<f32>(q + vec3<f32>(0.0, 0.0, select(0.25, 0.05, bank)) + v / d * min(1.0 + 3.0 * max(0.9 * lineW(e), 2.4 * bru.s.x * d / cam.eye.w), 0.3 * d), 1.0); } // a line's point, a little nearer to the eye than its edge
fn lineW(e: u32) -> f32 { if (e < 2u) { return 1.0; } if (e < 6u) { return 0.85; } if (e < 8u) { return 1.0; } if (e < 10u) { return 0.45; } return 0.30; }
@vertex fn vsLn(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> LnOut { // an instance a piece of a line, from one drawn row to the next. The far ones draw first
  var o: LnOut; o.p = vec4<f32>(2.0, 2.0, 2.0, 1.0); let nl = u32(lnd.no.x); let last = u32(lnd.no.w); let r = last - 1u - ii / nl; let e = ii % nl; let ka = ring(drawnRow(r)); let kb = ring(drawnRow(r + 1u)); let a = lea[ka * nl + e]; let b = lea[kb * nl + e]; if (max(a.w, b.w) < 0.08) { return o; }
  let S = bru.s.x; let ea = cam.eye.xyz - a.xyz; let eb = cam.eye.xyz - b.xyz; let da = length(ea); let db = length(eb); let A = lnPt(a.xyz, e); let B = lnPt(b.xyz, e); let near = 0.5; if (A.w < near || B.w < near) { return o; }
  let ra = lra[7u * ka]; let rb = lra[7u * kb]; let pa = toPx(A); let pb = toPx(B); let dd = pb - pa; let L = max(length(dd), 1e-3); let x = dd / L; let y = vec2<f32>(-x.y, x.x); let W = lineW(e); let ha = clamp(0.9 * W * cam.eye.w / da, 2.4 * S * W, 15.0 * S * W) * sqrt(a.w); let hb = clamp(0.9 * W * cam.eye.w / db, 2.4 * S * W, 15.0 * S * W) * sqrt(b.w);
  var ma = vec2<f32>(0.0); var mb = vec2<f32>(0.0);
  if (r > 0u) { let C = lnPt(lea[ring(drawnRow(r - 1u)) * nl + e].xyz, e); if (C.w > near) { let t = pa - toPx(C); let l = length(t); if (l > 0.5) { let h = t / l + x; if (length(h) > 0.5) { ma = normalize(vec2<f32>(dot(h, x), dot(h, y))); } } } }
  if (r + 2u <= last) { let C = lnPt(lea[ring(drawnRow(r + 2u)) * nl + e].xyz, e); if (C.w > near) { let t = toPx(C) - pb; let l = length(t); if (l > 0.5) { let h = t / l + x; if (length(h) > 0.5) { mb = normalize(vec2<f32>(dot(h, x), dot(h, y))); } } } }
  let room = 1.6 * max(ha, hb) + 3.0 * S; let t = f32(vi & 1u); let side = f32(vi >> 1u) * 2.0 - 1.0; let along = mix(-room, L + room, t); let q = pa + x * along + y * side * room; let f = clamp(along / L, 0.0, 1.0); let w = mix(A.w, B.w, f); let z = mix(A.z, B.z, f);
  o.p = vec4<f32>(q * vec2<f32>(2.0, -2.0) / bru.v.xy * w, z, w); o.q = vec4<f32>(along, side * room, mix(ra.x, rb.x, along / L), mix(a.w, b.w, f)); o.l = vec4<f32>(L, ha, hb, f32(e)); o.m = vec4<f32>(ma, mb);
  let R1 = lra[7u * ka + 1u]; let hz = textureSampleLevel(ltex, lsam, vec2<f32>(ra.x, ra.y) / vec2<f32>(420.0, 260.0) + vec2<f32>(0.0, 0.002 * lnd.fw.w), 0.0).r; o.k = vec4<f32>(mistAt(a.xyz, R1.x, hz, 1.0), L / max(rb.x - ra.x, 0.1), 0.0); o.c = skyLow(-ea); return o;
}
@fragment fn fsLn(i: LnOut) -> @location(0) vec4<f32> {
  let S = bru.s.x; let x = i.q.x; let L = i.l.x; let e = i.l.w; if (dot(i.m.xy, i.m.xy) > 0.5 && dot(i.m.xy, i.q.xy) < 0.0) { discard; } if (dot(i.m.zw, i.m.zw) > 0.5 && dot(i.m.zw, i.q.xy - vec2<f32>(L, 0.0)) >= 0.0) { discard; }
  let s = i.q.z; let far = clamp(1.0 / max(i.k.z, 0.05), 0.3, 6.0); let len = 150.0 + 60.0 * hash1(e + 3.0); let c = s / len + 0.61 * e; let id = floor(c); let t = c - id; let sd = hash1(id * 7.1 + e * 3.7); // one stroke of the hand after the other along the line
  let g = grainAt(i.p.xy); var y = i.q.y; y += (tex(s * 0.45 / far, e * 9.0) - 0.5) * 3.0 * S; var h = mix(i.l.y, i.l.z, clamp(x / L, 0.0, 1.0)); let gap = 0.03 + 0.09 * sd; let press = smoothstep(0.0, 0.10, t) * (1.0 - smoothstep(0.62, 1.0 - gap, t)) ; h *= 0.22 + 1.05 * press * (0.62 + 0.75 * tex(s * 0.10 / far + sd * 40.0, e * 5.0 + 3.0)); // it presses down, runs, and lifts off
  h *= 1.0 - smoothstep(1.0 - gap, 1.0 - 0.4 * gap, t); if (h < 0.25 * S) { discard; } let ex = max(max(-x, x - L), 0.0); let b = length(vec2<f32>(ex, y)) / h; let soft = 1.0 / max(h, 0.5); var a = (1.0 - smoothstep(1.0 - soft * 0.9, 1.0 + soft * 0.7, b)) * min(1.0, h * 1.2); if (a <= 0.004) { discard; }
  let v = clamp(y / h, -1.0, 1.0) * 0.5 + 0.5; let br = 0.6 * tex(s * 1.1 / far + e * 17.3, v * 11.0 + e * 3.1) + 0.4 * tex(s * 4.6 / far + e * 5.0, v * 24.0 + 31.0); let dr = 0.50 * smoothstep(0.35, 0.95, t) + 0.10; a *= smoothstep(dr - 0.18, dr + 0.18, br + 0.14); // the brush runs dry toward its end
  a = 0.55 * (clamp(2.0 * a, 0.0, 1.0) * g + clamp(2.0 * a - 1.0, 0.0, 1.0) * (1.0 - g)) + 0.45 * a; let lift = (1.0 - i.k.x * 0.95) * (1.0 - i.k.y * 0.80); a *= smoothstep(0.08, 0.45, i.q.w) * lift; if (a < 0.004) { discard; }
  return vec4<f32>(tone(mix(vec3<f32>(0.075, 0.075, 0.085), vec3<f32>(0.24, 0.28, 0.33), 1.0 - lift)), 0.96 * a);
}
