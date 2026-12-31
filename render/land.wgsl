// The painted land and its sky (render/land.js holds the slices). It goes after brush.wgsl in one module. Tony, 2026-12-25, with a sketch of the valley's major lines: "The screenshot should be a habdfull of fades and colors
// blotched between the lines I've shown in blue. [...] The fill of those is more traditional watercolor wash look", "As you go higher more color fades in" and "Make it look like a brush drawn landscape in few strokes."
// So a few long brush strokes stand on the valley's own edges (the rims, the cliffs' tops, the stream's banks, the road), and between them lie a few washes: transparent paint over white paper, dark under a line and fading out.
// Every mark takes its place from the ground itself (its station along the valley and its way across it), so the paint holds to the land. Its size follows the distance in steps that blend, so a blotch stays a blotch on the screen.
struct Land {
  rt: vec4<f32>,  // the view's right, times the tangent of half its width; the first drawn row
  up: vec4<f32>,  // its up, times the tangent of half its height; the eye's row (with its part)
  fw: vec4<f32>,  // its way; the game time (s)
  sg: vec4<f32>,  // the drawn rows' steps on each side of the eye's: rows that go on by 1, and by 2; the columns; the ring's rows
  sun: vec4<f32>, // the way to the sun or the moon; its radius (tangent)
  mst: vec4<f32>, // the mist: how thick at the floor (a m), how high it reaches (m), the far haze (m), how strong its clouds are
  fl: vec4<f32>,  // the floor's height under the eye, the depth there, 1 the sun or 2 the moon, how much color (0 to 1: it comes with the height)
  no: vec4<f32>,  // the major lines, the middle column, the floor's columns a side, the drawn rows
  lit: vec4<f32>, // the way to the sun over the ground (a unit vector), the tangent of its height, how much day it is (0 to 1)
  mo: vec4<f32>,  // where the finer land goes over into the coarser one (ptAt), by the rows from the eye: from which row on, and one over how many rows, before the second step of the columns, and the same before the third
  st: vec4<f32>,  // the first row that the valley has; the stipple: the least px between two points, the most points, the eye's height over the ground
  an: vec4<f32>,  // where the strokes hang (hang): a station and a way across the valley (m), and the cosine and the sine of a turn. All 0, 0, 1, 0: on the ground. The eye's own: with the camera
  av: vec4<f32>,  // the season (0 cherry blossom, 1 summer, 2 autumn, 3 winter, and round again), how much night it is (0 to 1: land.js's night); the world's scale: the world's meters in one of the valley's; px of the picture a px of the washes' own picture
  kp: mat4x4<f32>, // the camera of the washes' picture that shows now (keyAt)
  kk: vec4<f32>,  // the row that lies at the start of the ring (ring), how many strips it has, 1 while what shows lies whole in each picture of the washes that shows; which strips are there (a bit each)
  kq: mat4x4<f32>, // the camera of the one that goes out while that one comes in (all 0: there is none)
  kl: vec4<f32>,  // how much farther than the picture the stipple reaches at the side that the view turns to (a share of half its width, + to the right), how far the other one has come in (0 to 1); the eye's row: its place among the drawn ones, and its number (drawnRow)
  gc: vec4<f32>,  // the farmyard's gravel (gravelAt): the middle of a ball round it and its radius (m), how many strips
  gl: vec4<f32>,  // the yard's lamp: its place and how far its light reaches (m)
  gv: array<vec4<f32>, 12>, // two a strip: from where to where its middle runs, then the radius of a ring round there (0: none) and how far it goes to each side
  pt: array<vec4<f32>, 4>, // two a tunnel's end near the eye (works.js): its place on the road and 1 (0: none), then the way into the rock and the world's scale
  kc: array<vec4<f32>, 37>, // for each column of a side (by its number from the middle one, 73 of them), the two that stay next to it when every second one draws, the inner one times 128 and the outer one; then the same for every fourth (land.js's kept)
}
fn gravelAt(p: vec2<f32>) -> f32 { // how far (m) p lies from the edge of the farmyard's gravel: under 0 on it
  if (distance(p, lnd.gc.xy) > lnd.gc.z) { return 1e3; } var d = 1e3; for (var i = 0u; i < u32(lnd.gc.w); i++) { let G = lnd.gv[2u * i]; let r = lnd.gv[2u * i + 1u]; let e = G.zw - G.xy; let t = clamp(dot(p - G.xy, e) / max(dot(e, e), 1e-6), 0.0, 1.0); d = min(d, abs(distance(p, G.xy + t * e) - r.x) - r.y); } return d;
}
// ---- Where the strokes hang. Tony, 2026-12-25, 15:09: "Make a setting, I wanna try brush stokes that anchor with the camera instead of the ground, so it's more of a static painting of a scene morphing than flying through a painted landscape." With it on, a stroke's start, its bristles and its finish keep their places before the eye.
// Only the strokes do that (17:58: "The stipple, still strokes means strokes, the stipple stays still with the ground. Same for washes when high."). The points, the washes and their pigment lie on the ground in both ways, and so does the scene: where the lines run, the colors, the shadows

@group(0) @binding(40) var<uniform> lnd: Land;
@group(0) @binding(41) var<storage, read> lva: array<vec4<f32>>; // a point: x, y, z, its way across the valley (m)
@group(0) @binding(42) var<storage, read> lqa: array<vec4<f32>>; // its normal's x and y, its share of the wall's height, its way along the ground from the axis (m)
@group(0) @binding(43) var<storage, read> lra: array<vec4<f32>>; // 7 a row: station, the stream's middle, its half width, the road's middle; the floor's height, the depth, farm, trees; the floor's half widths, the axis's turn, half the road's width across the valley (under 0: it is in a tunnel); then on the left, and then on the right, how far along the ground the four edges lie, and how strong each is
@group(0) @binding(44) var ltex: texture_2d<f32>;
@group(0) @binding(45) var lsam: sampler;
@group(0) @binding(46) var<storage, read> lea: array<vec4<f32>>; // the major lines' points: x, y, z and how strong
// ---- The light. Tony, 2026-12-25: "do like a shadow line as the sun rolls around the valley end every 10 minutes." Each row of the valley casts the shadow of its own edges on the side where the sun stands. So the line comes down the far wall, crosses the floor and goes up the other wall, as on a sundial
fn litAt(k: u32, P: vec3<f32>) -> f32 { // how far (m, over the ground) the point P of row k lies outside the shadow; under 0: in it
  let nl = u32(lnd.no.x); let th = lra[8u * k + 2u].z; let n = vec2<f32>(-cos(th), sin(th)); let sn = dot(lnd.lit.xy, n); let sd = select(-1.0, 1.0, sn > 0.0); let fall = lnd.lit.z / max(abs(sn), 0.06); var top = -1e5;
  for (var e = 0u; e < 4u; e++) { let E = lea[k * nl + 2u * e + select(1u, 0u, sd > 0.0)].xyz; let du = dot(E.xy - P.xy, n) * sd; if (du > 0.5) { top = max(top, E.z - du * fall); } }
  return min((P.z - top) / (max(fall, 0.0) + 0.12), 40.0);
}
fn litOn(n: vec3<f32>) -> f32 { return 34.0 * (dot(n, normalize(vec3<f32>(lnd.lit.xy, max(lnd.lit.z, 0.10)))) - 0.02); } // on the mountain a side is in the shade when it turns away from the light (n: its normal)
fn hang(q: vec2<f32>) -> vec2<f32> { let r = q - lnd.an.xy; return vec2<f32>(r.x * lnd.an.z + r.y * lnd.an.w, r.y * lnd.an.z - r.x * lnd.an.w); } // the place q (its station and its way across, m) as the strokes have it
fn stip(v: f32, d: f32) -> f32 { return smoothstep(d + 0.06, d - 0.06, v) * smoothstep(0.0, 0.05, d); } // the tiny lines that show at the darkness d
fn paint2(q: vec2<f32>, sz: vec2<f32>, m: f32, flat: f32) -> vec4<f32> { // the paint at q (m), one picture of it sz m wide and high, seen where a pixel is m meters: two sizes blend, so its marks keep about one size on the screen
  let l = log2(max(m, 0.004) / 0.03); let a = floor(l); let f = l - a; let k = exp2(a); let lv = log2(max(lnd.av.w * m * 256.0 / (min(sz.x, sz.y) * k), 1.0)) + 0.5 * log2(1.0 / clamp(flat, 0.06, 1.0));
  return mix(textureSampleLevel(ltex, lsam, q / (sz * k) + vec2<f32>(0.37, 0.19) * a, lv), textureSampleLevel(ltex, lsam, q / (sz * 2.0 * k) + vec2<f32>(0.37, 0.19) * (a + 1.0), max(0.0, lv - 1.0)), smoothstep(0.0, 1.0, f));
}
fn grainOn(q: vec2<f32>, m: f32, flat: f32) -> f32 { // how much a wash gains or loses at q (m) where its pigment settled. It lies on the ground, so it moves with the land and the white paper has none of it. Up to build lab 4 one grain lay still over the whole screen, white paper too (Tony, 2026-12-25, 15:07: "The paper grain feels like a dirty screen kinda.")
  return 1.0 + 0.34 * (0.5 - paint2(q, vec2<f32>(23.0, 23.0), m, flat).g) * smoothstep(0.03, 0.20, flat);
}
// ---- The paint: thin layers over white paper, each of which takes its part of the light. With no height there is only grey ink. As the eye climbs the river's blue comes first, then the green and the ochre, then the warm reds.
// Tony, 2026-12-25, 19:55: "Too much blue off the river." So blue is the river's alone: the land's shadows and the dark under its lines are grey ink with green, ochre and rust in it, and only the far haze keeps a little of it
const WHITE = vec3<f32>(0.982, 0.970, 0.942);
const P_GREY = vec3<f32>(0.91, 0.88, 0.84); const P_BLUE = vec3<f32>(1.25, 0.78, 0.44); const P_GREEN = vec3<f32>(0.95, 0.46, 1.05); const P_OCHRE = vec3<f32>(0.13, 0.40, 1.05); const P_RUST = vec3<f32>(0.26, 0.86, 1.15); const P_ROSE = vec3<f32>(0.08, 0.60, 0.46);
// ---- The seasons. Tony, 2026-12-25: "The dart phase will start in cherry blossoms then whatever time we land on rolls." How much of each season it is now: blossom, summer, autumn, winter. Together 1, so one goes over into the next
fn seasons() -> vec4<f32> { let a = abs(fract(0.25 * lnd.av.x) * 4.0 - vec4<f32>(0.0, 1.0, 2.0, 3.0)); return max(1.0 - min(a, 4.0 - a), vec4<f32>(0.0)); }
fn mixPaint(grey0: f32, blue: f32, green0: f32, ochre0: f32, rust0: f32, rose: f32) -> vec3<f32> {
  let W = seasons(); let green = green0 * dot(W, vec4<f32>(1.0, 1.20, 0.30, 0.06)); let ochre = ochre0 * dot(W, vec4<f32>(1.0, 0.80, 1.15, 0.22)) + green0 * dot(W, vec4<f32>(0.0, 0.0, 0.62, 0.05)); let rust = rust0 * dot(W, vec4<f32>(1.0, 0.80, 1.45, 0.30)) + 0.16 * W.z * green0; let grey = grey0 + 0.10 * W.w * (green0 + ochre0); // the grass and the dry sands go with them. In winter the land is mostly bare paper
  let C = lnd.fl.w; let a = smoothstep(0.0, 0.45, C); let b = smoothstep(0.15, 0.70, C); let c = smoothstep(0.40, 1.0, C); let g = grey + 0.42 * (blue * (1.0 - a) + 0.7 * green * (1.0 - b)) + 0.10 * (ochre * (1.0 - b) + rust * (1.0 - c));
  return WHITE * exp(-(g * P_GREY + blue * a * P_BLUE + green * b * P_GREEN + ochre * b * P_OCHRE + rust * c * P_RUST + rose * c * P_ROSE));
}
fn blot(n: f32, at: f32, soft: f32) -> vec2<f32> { // a blotch of wet paint where the wash n is over at: how much paint lies there (it fades inward), and the darker rim where it dried
  let x = n - at; return vec2<f32>(smoothstep(-0.008, 0.012, x) * mix(1.0, 0.45, smoothstep(0.0, soft, x)), smoothstep(-0.008, 0.004, x) * smoothstep(0.034, 0.006, x));
}

// ---- The night. Tony, 2026-12-24: "Night changes view distance and tge trees are darker while dark mode does the dark mode thing and doesn't mute pizazz." So the paper keeps its color. What lies far off goes into it all the way, not only nearly, and it does so much sooner (land.js's NIGHT). The trees get darker on the screen in light mode and in dark mode alike: more paint on white paper, and less paint on black paper
fn lost(m: f32) -> f32 { return m * mix(0.88, 1.0, lnd.av.y); } // how much of the far haze m covers what stands in it
fn stays(m: f32) -> f32 { return 1.0 - lnd.av.y * smoothstep(0.70, 0.97, m); } // and what still shows of a tree there: at night none is left as a pale shape before the sky
fn nightly(p: vec3<f32>) -> vec3<f32> { return select(p * (1.0 + 0.6 * lnd.av.y) + 1.05 * lnd.av.y * vec3<f32>(0.92, 0.95, 1.16), p * (1.0 - 0.62 * lnd.av.y), bru.s.w > 0.5); } // the paint p of a tree: its own color laid on thicker, over a wash of dark olive
// ---- The sky: warm paper, a wash of cloud, the far hills, the sun
fn skyLow(d: vec3<f32>) -> vec3<f32> { // the sky's color at the horizon that way, which the mist takes too
  let h = normalize(d.xy + vec2<f32>(1e-6, 0.0)); let s = normalize(lnd.sun.xy + vec2<f32>(1e-6, 0.0)); let g = 0.5 + 0.5 * dot(h, s); let w = pow(max(g, 0.0), 22.0) * lnd.fl.w * (1.0 - lnd.av.y);
  let dusk = 1.0 - lnd.lit.w; return mix(vec3<f32>(0.962, 0.952, 0.925) * mix(vec3<f32>(1.0), mix(vec3<f32>(0.80, 0.80, 0.80), vec3<f32>(0.70, 0.75, 0.82), lnd.fl.w), dusk * (1.0 - 0.6 * g * g)), vec3<f32>(0.985, 0.880, 0.745) * mix(vec3<f32>(1.0), vec3<f32>(0.96, 0.84, 0.80), dusk), w * clamp(1.2 - 2.2 * abs(lnd.sun.z), 0.0, 1.0));
}
fn ridge(a: f32, k: f32, s: f32) -> f32 { return textureSampleLevel(ltex, lsam, vec2<f32>(a * k, s), 1.0).r * 0.7 + 0.3 * textureSampleLevel(ltex, lsam, vec2<f32>(a * k * 4.0 + 0.3, s + 0.41), 1.0).r; }
fn hill(az: f32, f: f32) -> f32 { return (0.050 - 0.017 * f) * ridge(az, 3.0 + 2.0 * f, 0.13 + 0.27 * f) * 1.6 - 0.018 - 0.002 * f; } // how high the far hills f stand that way
fn sunOn(d: vec3<f32>, c: vec4<f32>) -> vec4<f32> { // the sun or the moon that way, over the sky's paint c. It moves on all the time, so it is no part of the paint that stays
  let near = dot(d, lnd.sun.xyz); if (lnd.fl.z < 0.5 || near < cos(1.2 * lnd.sun.w)) { return c; } let e = d.z; let r = acos(clamp(near, -1.0, 1.0)) / lnd.sun.w; // (most of the sky ends here, before its angle to the sun is worked out)
  let az = atan2(d.x, d.y) / 6.2831853; let q = vec2<f32>(az * 2.0 + 0.0004 * lnd.fw.w, e * 1.45 + 0.21); let n = 0.7 * textureSampleLevel(ltex, lsam, q, 1.6).r + 0.3 * textureSampleLevel(ltex, lsam, q * vec2<f32>(2.0, 2.2) + 0.3, 1.0).r; let px = 1.0 / (lnd.sun.w * cam.eye.w); let ed = r + 0.05 * (n - 0.5); var disc = 1.0 - smoothstep(1.0 - 2.0 * px, 1.0 + 3.0 * px, ed);
  let red = WHITE * exp(-(0.80 + 0.40 * (n - 0.5) + 0.25 * smoothstep(0.84, 1.0, ed) - 0.35 * smoothstep(-0.3, 1.0, (lnd.sun.z - e) / lnd.sun.w)) * vec3<f32>(0.22, 1.95, 2.35)); if (e < 0.07) { for (var i = 0; i < 3; i++) { disc *= 1.0 - (1.0 - lnd.av.y) * smoothstep(-1.5, 1.5, (hill(az, f32(i)) - e) * cam.eye.w); } }
  if (lnd.fl.z < 1.5) { return vec4<f32>(mix(c.rgb, red, disc), c.a * (1.0 - disc)); }
  // the moon: a crescent of thin blue ink, laid on in one round pull, full along its back and dry toward its two ends. It goes down into the haze
  let mx = normalize(cross(lnd.sun.xyz, vec3<f32>(0.0, 0.0, 1.0))); let my = cross(mx, lnd.sun.xyz); let p = vec2<f32>(dot(d, mx), dot(d, my)) / lnd.sun.w; let bite = length(p - vec2<f32>(0.46, 0.20)) + 0.05 * (n - 0.5); let horn = abs(atan2(-0.20 * p.x + 0.46 * p.y, -0.46 * p.x - 0.20 * p.y)); let hair = textureSampleLevel(ltex, lsam, vec2<f32>(0.10 * horn * sign(p.y) + 0.3, 0.9 * r), 0.0).b;
  let ink = disc * smoothstep(0.86 - 2.0 * px, 0.86 + 3.0 * px, bite) * mix(1.0, smoothstep(0.30, 0.62, hair), smoothstep(0.9, 2.0, horn)) * smoothstep(0.0, 0.05, e); return vec4<f32>(mix(c.rgb, WHITE * exp(-(0.95 + 0.7 * (hair - 0.5) + 0.35 * smoothstep(0.86, 1.0, ed)) * vec3<f32>(1.25, 1.02, 0.72)), 0.94 * ink), c.a * (1.0 - ink));
}
fn skyAt(d: vec3<f32>, hills: bool) -> vec4<f32> { // white paper with a few wide washes, each with one wet edge. w: how dense the tiny lines under a cloud stand there (fsPut draws them)
  let e = d.z; let az = atan2(d.x, d.y) / 6.2831853; let low = skyLow(d); let C = lnd.fl.w; let q = vec2<f32>(az * 2.0 + 0.0004 * lnd.fw.w, e * 1.45 + 0.21); let T = textureSampleLevel(ltex, lsam, q, 1.6); let U = textureSampleLevel(ltex, lsam, q * vec2<f32>(2.0, 2.2) + 0.3, 1.0); let n = 0.7 * T.r + 0.3 * U.r; let n2 = 0.7 * T.b + 0.3 * U.b;
  let toSun = length(d - lnd.sun.xyz); let band = smoothstep(0.03, 0.12, e) * (1.0 - smoothstep(0.42, 0.85, e)); let a = vec2<f32>(smoothstep(0.40, 0.75, n), 0.5 * blot(n, 0.55, 0.3).y) * band; let b = vec2<f32>(smoothstep(0.42, 0.80, n2), 0.0) * smoothstep(0.05, 0.20, e); let near = exp(-5.5 * toSun);
  let warm = C * (1.0 - lnd.av.y); let peach = warm * (0.62 * near + 0.20 * a.x * smoothstep(0.50, 0.10, toSun)); let rose = warm * (0.26 * b.x * exp(-1.6 * toSun) + 0.12 * near); let blue = C * 0.34 * smoothstep(0.10, 0.45, e) * smoothstep(0.25, 0.65, 0.65 * T.b + 0.35 * U.r) * smoothstep(0.2, 0.7, toSun); let dusk = (1.0 - lnd.lit.w) * (0.45 + 0.55 * smoothstep(0.0, 0.5, e)) * (1.0 - 0.75 * near) * (0.75 + 0.5 * n); let grey = (mix(0.10, 0.045, C) * a.x + 0.05 * a.y) * (1.0 - 0.5 * near) + 0.42 * dusk;
  var c = WHITE * exp(-(peach * vec3<f32>(0.02, 0.26, 0.62) + rose * P_ROSE + (blue + 0.62 * C * dusk) * P_BLUE + grey * P_GREY)); c = mix(low, c, smoothstep(0.0, 0.12, e));
  var hat = 0.85 * smoothstep(0.55, 0.75, n) * band * smoothstep(0.16, 0.45, toSun);
  if (lnd.fl.z > 0.5) { let r = acos(clamp(dot(d, lnd.sun.xyz), -1.0, 1.0)) / lnd.sun.w; c = mix(c, c * vec3<f32>(1.0, 0.90, 0.78), select(0.8, 0.0, lnd.fl.z > 1.5) * exp(-1.4 * max(r - 1.0, 0.0))); }
  if (hills && e < 0.07) { for (var i = 0; i < 3; i++) { let f = f32(i); let h = hill(az, f); let m = smoothstep(-1.5, 1.5, (h - e) * cam.eye.w); let foot = smoothstep(0.0, 0.045, h - e); let k = (0.20 + 0.16 * f) * (1.0 - foot) * (0.8 + 0.5 * T.r); let there = m * (1.0 - lnd.av.y); c = mix(c, low * exp(-k * mix(P_GREY, P_BLUE, C)), there); hat *= 1.0 - there; } }
  return vec4<f32>(c, hat);
}
struct SkOut { @builtin(position) p: vec4<f32>, @location(0) d: vec3<f32> }
@vertex fn vsSk(@builtin(vertex_index) vi: u32) -> SkOut { let q = vec2<f32>(f32((vi << 1u) & 2u), f32(vi & 2u)) * 2.0 - 1.0; var o: SkOut; o.p = vec4<f32>(q, 0.9999995, 1.0); o.d = lnd.fw.xyz + q.x * lnd.rt.xyz + q.y * lnd.up.xyz; return o; }
@fragment fn fsSk(i: SkOut) -> @location(0) vec4<f32> { return skyAt(normalize(i.d), true); }
// ---- The washes' own picture. Paint is soft, so the land's washes and the sky are painted in a picture of half the size (land.js's WASH). The ink stays at full size: the strokes, the outlines, the points, and the tiny lines under a cloud.
// Up to build lab 8 all of it was painted anew for each picture, 2.2 to 3.6 ms on Tony's phone. But the washes lie on the ground, so they hold still there while the eye moves. So now the painter paints a strip or two of eight in a picture, for the place where the eye is about to be (land.js's keys).
// When the eight are done they come in over the eight before them, while the next eight are painted: each point of the land looks up its own paint in them (keyAt), and the sky looks up its own way. So the paint moves with the land to the pixel, and only its fine grain is a few pictures old. What moves by itself, the plane's shadow, is laid on in each picture
@group(0) @binding(48) var wtex: texture_2d<f32>; // the washes' picture that comes in
@group(0) @binding(55) var wold: texture_2d<f32>; // and the one that goes out
fn into(m: mat4x4<f32>, P: vec4<f32>) -> vec3<f32> { let c = m * P; return vec3<f32>(c.xy * vec2<f32>(0.5, -0.5) + 0.5 * c.w, c.w); } // the place of P in a washes' picture (0 to 1 each way once its x and y are over its z)
struct Key { q: vec2<f32>, o: f32 } // a place in a washes' picture, and how far outside it the point lies
fn keyOf(k: vec3<f32>) -> Key { let r = k.xy / max(k.z, 1e-3); let q = clamp(r, vec2<f32>(0.0), vec2<f32>(1.0)); let o = abs(r - q); return Key(q, select(max(o.x, o.y), 9.0, k.z <= 1e-3)); }
fn paintAt(t: texture_2d<f32>, q: vec2<f32>) -> vec4<f32> { return textureSampleLevel(t, ssam, q, 0.0); }
fn keyAt(k: vec3<f32>, l: vec3<f32>) -> vec4<f32> { // the paint at the place k of the washes' picture that comes in, and at the place l of the one that goes out (into)
  let t = lnd.kl.y; if (lnd.kk.z > 0.5) { let b = paintAt(wtex, k.xy / k.z); if (t >= 1.0) { return b; } return mix(paintAt(wold, l.xy / l.z), b, t); } // most of the time each of them holds all that shows
  let K = keyOf(k); let q = K.q; let have = u32(lnd.kk.w); let all = (1u << u32(lnd.kk.y)) - 1u; var bare = smoothstep(0.10, 0.25, K.o); if (have == all && t < 1.0) { // where one of them does not reach, the other one is there alone
    let M = keyOf(l); let a = t * (1.002 - smoothstep(0.0, 0.03, K.o)); let b = (1.0 - t) * (1.002 - smoothstep(0.0, 0.03, M.o)); let w = a / max(a + b, 1e-6); bare = min(bare, smoothstep(0.10, 0.25, M.o)); return mix(mix(paintAt(wold, M.q), paintAt(wtex, q), w), vec4<f32>(WHITE, 0.0), bare); }
  if (have != all) { let y = q.y * lnd.kk.y; let j = min(floor(y), lnd.kk.y - 1.0); let n = u32(j); if (((have >> n) & 1u) == 0u) { bare = 1.0; } else { let f = y - j + 0.7 * (textureSampleLevel(ltex, lsam, q * vec2<f32>(1.3, 1.9), 1.0).r - 0.5); if (n > 0u && ((have >> (n - 1u)) & 1u) == 0u) { bare = max(bare, 1.0 - smoothstep(0.30, 0.50, f)); } if (((have >> (n + 1u)) & 1u) == 0u && j < lnd.kk.y - 1.0) { bare = max(bare, smoothstep(0.50, 0.70, f)); } } } // while the paint still comes, it ends in a wet edge
  if (bare >= 1.0) { return vec4<f32>(WHITE, 0.0); } // no paint there yet: white paper. Just past the border, as in a quick turn, the border's paint runs on
  return mix(paintAt(wtex, q), vec4<f32>(WHITE, 0.0), bare);
}
struct PuOut { @builtin(position) p: vec4<f32>, @location(0) d: vec3<f32>, @location(1) k: vec3<f32>, @location(2) l: vec3<f32> }
@vertex fn vsPu(@builtin(vertex_index) vi: u32) -> PuOut { let q = vec2<f32>(f32((vi << 1u) & 2u), f32(vi & 2u)) * 2.0 - 1.0; let d = lnd.fw.xyz + q.x * lnd.rt.xyz + q.y * lnd.up.xyz; return PuOut(vec4<f32>(q, 0.9999995, 1.0), d, into(lnd.kp, vec4<f32>(d, 0.0)), into(lnd.kq, vec4<f32>(d, 0.0))); }
@fragment fn fsPut(i: PuOut) -> @location(0) vec4<f32> { // the sky, where no land is
  let d = normalize(i.d); let W = sunOn(d, keyAt(i.k, i.l)); return vec4<f32>(tone(W.rgb), 1.0);
}
@fragment fn fsHat(i: PuOut) -> @location(0) vec4<f32> { // the tiny lines under a cloud. They are ink, so they come at the picture's full size
  let c = keyAt(i.k, i.l); if (c.a < 0.012) { discard; return vec4<f32>(0.0); } // build 344: most of the sky has none, and there the paint alone says so
  let d = normalize(i.d); let W = sunOn(d, c); let hs = textureSampleLevel(ltex, lsam, vec2<f32>(atan2(d.x, d.y) * 9.0718 + d.z * 2.0, d.z * 11.0), 0.3).a; return vec4<f32>(tone(vec3<f32>(0.56, 0.575, 0.59)), 0.20 * stip(hs, W.a) * laidAt(i.p).a);
}
// ---- The land and the sky as this picture shows them. They are soft, so they lie together in a picture of the washes' own size first, with the plane's shadow and the far crowns, and the picture itself takes that as it is (Tony, 2026-12-26: "Yeah we need to optimize some shit up or use cheaper things to achieve the effects.").
// Up to brush game 4 each px of the picture looked up its paint by itself, so the same washes cost four times as many look-ups. The ink stays at the full size: outlines, lines, trunks, points and the plane
@group(0) @binding(49) var wback: texture_2d<f32>;
struct BkOut { @builtin(position) p: vec4<f32>, @location(0) q: vec2<f32> }
@vertex fn vsBk(@builtin(vertex_index) vi: u32) -> BkOut { let q = vec2<f32>(f32((vi << 1u) & 2u), f32(vi & 2u)); return BkOut(vec4<f32>(q * 2.0 - 1.0, 0.9999995, 1.0), vec2<f32>(q.x, 1.0 - q.y)); }
@fragment fn fsBk(i: BkOut) -> @location(0) vec4<f32> { return vec4<f32>(textureSampleLevel(wback, ssam, i.q, 0.0).rgb, 1.0); }
fn laidAt(p: vec4<f32>) -> vec4<f32> { return textureSampleLevel(wback, ssam, p.xy / bru.v.xy, 0.0); } // the paint that lies at the px p. a: how much of the land's ink shows there, because the trees' crowns that stand before it are in that picture already
// Tony, 2026-12-26: "road/ruver strokes should not draw where tge treeshide it. It's fine if a little color of the stream winds under the trees, but no/few hard lines through tree cover." So the strokes of the river and the road, and their rocks, end where a crown stands before them. Far crowns are paint in the picture above (thin: here). The crowns nearby hide by their place and their size, painted or not (forestlab/paint.wgsl's crowned)
fn thin(a: f32) -> f32 { return smoothstep(0.50, 0.92, a); }
fn drawnRow(r: u32) -> u32 { let e = f32(r) - lnd.kl.z; let d = abs(e) - lnd.sg.x; let k = min(abs(e), lnd.sg.x) + 2.0 * clamp(d, 0.0, lnd.sg.y) + 4.0 * max(d - lnd.sg.y, 0.0); return u32(max(lnd.kl.w + select(k, -k, e < 0.0), lnd.st.x)); } // the drawn rows stand close round the eye's, and farther apart on both sides. One before the valley's first row lies on it
fn ring(k: u32) -> u32 { let m = k - u32(lnd.kk.x); let n = u32(lnd.sg.w); return select(m, m - n, m >= n); } // the place of row k in the ring of rows. kk.x: the last row before the drawn ones that lies at its start (land.js). A phone's GPU has no division of whole numbers: with one here (up to build 343) the place of one point took 400 of its instructions
// The land draws in pieces of 10 rows by 12 columns (land.js's pieces), all of them in at most three draws: one for each step of the columns, an instance a piece. id: 256 times the piece's place along the valley, and its place across it. vi: 16 times the row in it, and the column.
// The far land's triangles are smaller than a px, so from sg.x rows off the eye's on only every second column draws, and from sg.x + sg.y rows on every fourth. A column that does not draw in a row goes onto the one before it, so a finer piece meets a coarser one with no gap. The road's two edges, and the edges between floor, wall and desert, keep their own columns
// The valley's head, the mountain at the stations under 0, has rows of its own behind the ring's (land.js's HS): row n of them lies at the place sg.w + n, up to row 200 one each 4 m. A piece from the number 1024 on is one of the head: 64 times its step (0, 1, 2: each row, every second, every fourth), and its first row over 10. Its rows count up the valley, so a piece takes them from its last one on, and its triangles face up as all the others
fn pieceAt(id: u32, vi: u32) -> vec2<u32> { // the ring's row and the column
  if (id >= 262144u) { let q = (id >> 8u) - 1024u; return vec2<u32>(u32(lnd.sg.w) + (q & 63u) * 10u + ((10u - (vi >> 4u)) << (q >> 6u)), (id & 255u) * 12u + (vi & 15u)); }
  let r = (id >> 8u) * 10u + (vi >> 4u); let c = (id & 255u) * 12u + (vi & 15u); let off = abs(f32(r) - lnd.kl.z); if (off < lnd.sg.x) { return vec2<u32>(ring(drawnRow(r)), c); }
  let far = off >= lnd.sg.x + lnd.sg.y; let st = select(2u, 4u, far); let mid = i32(lnd.no.y); let d = i32(c & (0u - st)) - mid; var e = abs(d); if (e == 20 || e == 28) { e += 1; } else if (e == 10) { e = 9; } else if (far && (e == 4 || e == 44)) { e += 2; } return vec2<u32>(ring(drawnRow(r)), u32(mid + select(e, -e, d < 0)));
}
// Tony, 2026-12-31: "make the LODs blend a little better overall." Where the land gets coarser, the points that will not draw there any more go over to where the coarser land lies, over the rows just before it (lnd.mo). So nothing jumps when the eye comes nearer. The coarser land begins that many rows from the drawn rows' middle one, which goes on by four rows at a time, and the way over ends four rows earlier
struct Pt { k: u32, c: u32, p: vec3<f32>, m: f32, i: vec3<u32>, w: vec3<f32>, r: vec2<u32> } // the row in the tables and the column of a corner of a piece, and where it lies; how far it has gone over, to which three points of the tables (lva) and how much of each; and the two rows whose numbers it takes by as much
fn pointOf(k: u32, c: u32) -> vec3<f32> { return lva[k * u32(lnd.sg.z) + c].xyz; }
fn ptAt(id: u32, vi: u32) -> Pt {
  let at = pieceAt(id, vi); let nc = u32(lnd.sg.z); var o = Pt(at.x, at.y, pointOf(at.x, at.y), 0.0, vec3<u32>(0u), vec3<f32>(0.0), vec2<u32>(at.x)); if (id >= 262144u) { return o; } // (the mountain's rows are as fine as their block)
  let r = (id >> 8u) * 10u + (vi >> 4u); let k = drawnRow(r); let far = abs(f32(k) - lnd.up.w); let off = abs(f32(r) - lnd.kl.z); if (off >= lnd.sg.x + lnd.sg.y) { return o; } let two = off >= lnd.sg.x; let m = min(select((far - lnd.mo.x) * lnd.mo.y, (far - lnd.mo.z) * lnd.mo.w, two), 1.0); if (m <= 0.0) { return o; }
  let mid = u32(lnd.no.y); let d = max(at.y, mid) - min(at.y, mid); let i = d + select(0u, 73u, two); let v = u32(lnd.kc[i >> 2u][i & 3u]); let left = at.y >= mid; let a = select(mid - (v & 127u), mid + (v >> 7u), left); let b = select(mid - (v >> 7u), mid + (v & 127u), left); let t = f32(at.y - a) / f32(max(b - a, 1u)); // the two columns round it that stay
  let h = select(1u, 2u, two); if (select((k & 1u) == 0u, (k & 3u) == 2u, two) || k < u32(lnd.st.x) + h) { if (a == b) { return o; } o.i = vec3<u32>(at.x * nc + a, at.x * nc + b, 0u); o.w = vec3<f32>(1.0 - t, t, 0.0); } // a row that stays
  else { let ka = ring(k - h); let kb = ring(k + h); o.r = vec2<u32>(ka, kb); if (t > 0.5) { o.i = vec3<u32>(kb * nc + b, ka * nc + b, ka * nc + a); o.w = vec3<f32>(0.5, t - 0.5, 1.0 - t); } else { o.i = vec3<u32>(ka * nc + a, kb * nc + a, kb * nc + b); o.w = vec3<f32>(0.5, 0.5 - t, t); } } // one that lies between two of them, on the triangle that will draw there
  o.m = m; o.p = mix(o.p, o.w.x * lva[o.i.x].xyz + o.w.y * lva[o.i.y].xyz + o.w.z * lva[o.i.z].xyz, m); return o;
}
fn wayOf(o: Pt) -> f32 { let w = lva[o.k * u32(lnd.sg.z) + o.c].w; if (o.m <= 0.0) { return w; } return mix(w, o.w.x * lva[o.i.x].w + o.w.y * lva[o.i.y].w + o.w.z * lva[o.i.z].w, o.m); } // how far it lies across the valley
fn slopeOf(o: Pt) -> vec4<f32> { let q = lqa[o.k * u32(lnd.sg.z) + o.c]; if (o.m <= 0.0) { return q; } return mix(q, o.w.x * lqa[o.i.x] + o.w.y * lqa[o.i.y] + o.w.z * lqa[o.i.z], o.m); } // its normal, its share of the wall, its way along the ground
fn rowOf(o: Pt, j: u32) -> vec4<f32> { let r = lra[8u * o.k + j]; if (o.r.x == o.r.y) { return r; } return mix(r, 0.5 * (lra[8u * o.r.x + j] + lra[8u * o.r.y + j]), o.m); } // its row's numbers
struct LaOut { @builtin(position) p: vec4<f32>, @location(0) k: vec3<f32>, @location(1) l: vec3<f32> } // where its paint lies in the washes' picture that comes in, and in the one that goes out
@vertex fn vsLa(@builtin(vertex_index) vi: u32, @location(0) id: u32) -> LaOut { let P = vec4<f32>(ptAt(id, vi).p, 1.0); return LaOut(cam.vp * P, into(lnd.kp, P), into(lnd.kq, P)); }
@fragment fn fsLa(i: LaOut) -> @location(0) vec4<f32> { PX = i.p; return vec4<f32>(tone(keyAt(i.k, i.l).rgb), 1.0); } // the land: its paint
// The few pieces that the plane's shadow falls on lay the shadow over it, and those at a tunnel's end leave its mouth open
struct LsOut { @builtin(position) p: vec4<f32>, @location(0) k: vec3<f32>, @location(1) s: vec4<f32>, @location(2) l: vec3<f32>, @location(4) g: vec3<f32> } // s: its place on the plane's shadow's picture, 1 or more where it lies over the plane, how dark the shadow is there
fn landAt(P: vec3<f32>) -> LsOut { let q = vec4<f32>(P, 1.0); var o: LsOut; o.g = P; o.p = cam.vp * q; o.k = into(lnd.kp, q); o.l = into(lnd.kq, q); o.s = vec4<f32>(dot(P, cam.shu.xyz) + cam.shu.w, dot(P, cam.shv.xyz) + cam.shv.w, 1.0 + dot(P, cam.sun.xyz) - cam.shc.x, 0.25 * cam.shc.z / 0.7 * mix(0.20, 0.55, smoothstep(12.0, 60.0, distance(P, cam.eye.xyz))) * step(0.5, cam.sun.w)); return o; }
fn shaded(k: vec3<f32>, l: vec3<f32>, s: vec4<f32>) -> vec4<f32> { // the paint with the plane's own shadow over it: a soft edge, and darker as it gets smaller, so it shows the height from far up too
  var c = keyAt(k, l).rgb; let q = s.xy; if (s.z < 1.0 && s.w > 0.0 && min(q.x, q.y) > 0.0 && max(q.x, q.y) < 1.0) { let e = 0.0035; c *= exp(-s.w * (textureSampleLevel(smap, ssam, q + vec2<f32>(e, e), 0.0).r + textureSampleLevel(smap, ssam, q + vec2<f32>(-e, e), 0.0).r + textureSampleLevel(smap, ssam, q + vec2<f32>(e, -e), 0.0).r + textureSampleLevel(smap, ssam, q - vec2<f32>(e, e), 0.0).r) * P_GREY); }
  return vec4<f32>(tone(c), 1.0);
}
struct LhOut { @builtin(position) p: vec4<f32>, @location(0) k: vec3<f32>, @location(1) s: vec4<f32>, @location(2) l: vec3<f32>, @location(4) g: vec3<f32> }
@vertex fn vsLh(@builtin(vertex_index) vi: u32, @location(0) id: u32) -> LhOut { let P = ptAt(id, vi).p; let o = landAt(P); return LhOut(o.p, o.k, o.s, o.l, P); }
fn bored(p: vec3<f32>) -> bool { // does the point lie in the mouth of a tunnel? The land leaves off there, so one sees and flies in, and also where the stone front stands (5.3 m to each side, 7.5 m high). proc/road.js's TUBE: 3.6 m to each side, and its arch begins 2.2 m up
  for (var i = 0u; i < 4u; i += 2u) { let P = lnd.pt[i]; if (P.w < 0.5) { continue; } let D = lnd.pt[i + 1u]; let v = (p - P.xyz) / D.z; let a = dot(v.xy, D.xy); let b = abs(v.y * D.x - v.x * D.y); if (a > -0.75 && a < 0.5 && b < 5.2 && v.z > 0.3 && v.z < 7.3) { return true; } if (a > -0.6 && a < 6.0 && v.z > select(-1.0, 0.06, a < 0.1) && b < 3.6 && (v.z < 2.2 || b * b + (v.z - 2.2) * (v.z - 2.2) < 12.96)) { return true; } } return false;
}
fn opened(p: vec3<f32>) -> bool { return (lnd.pt[0].w > 0.5 && distance(p, lnd.pt[0].xyz) < 8.0 * lnd.pt[1].z) || (lnd.pt[2].w > 0.5 && distance(p, lnd.pt[2].xyz) < 8.0 * lnd.pt[3].z); } // is it the end of one of the two tunnels that stand open?
@fragment fn fsLh(i: LhOut) -> @location(0) vec4<f32> { PX = i.p; PG = vec4<f32>(i.g, 1.0); if (bored(i.g)) { discard; return vec4<f32>(0.0); } return shaded(i.k, i.l, i.s); } // the others have no discard, so the GPU skips what they hide
@vertex fn vsDp(@builtin(vertex_index) vi: u32, @location(0) id: u32) -> @builtin(position) vec4<f32> { return cam.vp * vec4<f32>(ptAt(id, vi).p, 1.0); } // the land's depth alone
@fragment fn fsDp() {}
struct DhOut { @builtin(position) p: vec4<f32>, @location(0) g: vec3<f32> }
@vertex fn vsDh(@builtin(vertex_index) vi: u32, @location(0) id: u32) -> DhOut { let P = ptAt(id, vi).p; return DhOut(cam.vp * vec4<f32>(P, 1.0), P); }
@fragment fn fsDh(i: DhOut) { if (bored(i.g)) { discard; } }
// ---- The mist: it lies on the valley's floor and thins upward, so each ridge's foot is lost in it and its top stands clear
fn mistAt(w: vec3<f32>, zf: f32, n: f32, thin: f32) -> vec2<f32> { // how much mist lies between the eye and w, and how much of the far haze
  let v = w - cam.eye.xyz; let d = length(v); let H = lnd.mst.y; let hp = max(0.0, w.z - zf + lnd.mst.w * (n - 0.5)); let he = max(0.0, cam.eye.z - lnd.fl.x); let a = exp(-hp / H); let b = exp(-he / H); let m = select((a - b) * H / (he - hp), a, abs(he - hp) < 0.5) * mix(0.25, 2.1, smoothstep(0.42, 0.68, n));
  return vec2<f32>(1.0 - exp(-lnd.mst.x * thin * max(0.0, d - MISTAT) * m), 1.0 - exp(-pow(d / lnd.mst.z, 1.5 + 1.1 * lnd.av.y))); // at night it is a wall more than a slope: what is near stays clear
}
fn veil(c: vec3<f32>, m: vec2<f32>, low: vec3<f32>) -> vec3<f32> { // the color c seen through the mist m, with the sky's color low behind it
  let l = dot(c, vec3<f32>(0.3, 0.5, 0.2)); let far = mix(c, mix(vec3<f32>(0.39, 0.43, 0.46), vec3<f32>(0.93, 0.93, 0.90), smoothstep(0.05, 0.95, l)), 0.80 * smoothstep(0.0, 0.42, m.y)); // the far land goes grey first, with a little blue, then into the light
  return mix(mix(far, low, lost(m.y)), mix(vec3<f32>(0.980, 0.970, 0.945), low, 0.20 + 0.65 * m.y), m.x);
}

// ---- The land: washes between the major lines
struct VlOut {
  @builtin(position) p: vec4<f32>,
  @location(0) w: vec3<f32>,
  @location(1) n: vec4<f32>, // its normal, and half the road's width across the valley (m)
  @location(2) a: vec4<f32>, // station, way across, way along the ground, the wall's share
  @location(3) r: vec4<f32>, // the stream's middle and half width, the road's middle, the floor's height
  @location(4) e: vec4<f32>, // the depth, farm, trees, the floor's half width on this side
  @location(5) l: vec4<f32>, // how far along the ground this side's four edges lie
  @location(6) s: vec4<f32>, // and how strong each is
  @location(7) k: vec4<f32>, // the sky's color at the horizon behind it, and how far it lies outside the shadow (m)
  @location(8) q: vec3<f32>, // what the road is there (roadOff), a meter across the valley as m across the road, and how the stream bends (1: all of a bend to the left)
}
@vertex fn vsVl(@builtin(vertex_index) vi: u32, @location(0) id: u32) -> VlOut {
  let at = ptAt(id, vi); let k = at.k; let P = vec4<f32>(at.p, wayOf(at)); let Q = slopeOf(at); let R = rowOf(at, 0u); let S = rowOf(at, 1u); let T = rowOf(at, 2u); let left = f32(at.c) >= lnd.no.y; let h = select(5u, 3u, left); var o: VlOut;
  o.p = cam.vp * vec4<f32>(P.xyz, 1.0); o.w = P.xyz; o.n = vec4<f32>(Q.xy, sqrt(max(0.0, 1.0 - dot(Q.xy, Q.xy))), T.w); o.a = vec4<f32>(R.x, P.w, Q.w, Q.z); o.r = vec4<f32>(R.yzw, S.x); o.e = vec4<f32>(S.yzw, select(T.y, T.x, left)); o.l = rowOf(at, h); o.s = rowOf(at, h + 1u); o.q = rowOf(at, 7u).xyz; o.k = vec4<f32>(skyLow(P.xyz - cam.eye.xyz), 0.0); if (k >= u32(lnd.sg.w)) { o.k.w = mix(litAt(u32(lnd.sg.w), P.xyz), litOn(o.n.xyz), clamp(-R.x / 80.0, 0.0, 1.0)); } else { o.k.w = litAt(k, P.xyz); } return o;
}
struct Sh { on: f32, rim: f32, glow: f32 } // how much a place lies in the valley's shadow, the wet edge inside the shadow's line, and the warm light just outside it
fn shadeOf(k: f32, m: f32, n: f32) -> Sh { let l = k / m + 70.0 * bru.s.x * (n - 0.5); let D = lnd.lit.w; let S = bru.s.x; var o: Sh; o.on = 1.0 - D * smoothstep(-2.0 * S, 2.0 * S, l); o.rim = D * step(l, 0.0) * exp(min(l, 0.0) / (15.0 * S)); o.glow = D * step(0.0, l) * exp(-max(l, 0.0) / (70.0 * S)); return o; }
fn planeShade(w: vec3<f32>) -> f32 { // the plane's own shadow on the ground, with a soft edge
  let q = vec2<f32>(dot(w, cam.shu.xyz) + cam.shu.w, dot(w, cam.shv.xyz) + cam.shv.w); if (cam.sun.w < 0.5 || q.x < 0.0 || q.x > 1.0 || q.y < 0.0 || q.y > 1.0 || dot(w, cam.sun.xyz) > cam.shc.x) { return 0.0; }
  let e = 0.0035; return 0.25 * cam.shc.z / 0.7 * (textureSampleLevel(smap, ssam, q + vec2<f32>(e, e), 0.0).r + textureSampleLevel(smap, ssam, q + vec2<f32>(-e, e), 0.0).r + textureSampleLevel(smap, ssam, q + vec2<f32>(e, -e), 0.0).r + textureSampleLevel(smap, ssam, q - vec2<f32>(e, e), 0.0).r);
}
// The mountain's ink. Tony's look: "black brush on white paper", landscapes of ink with "mountains that fade into mist", "Make it look like a brush drawn landscape in few strokes." So its paper stays white where snow lies and at its foot, where the mist is. The ink is dark right under each ledge and on the side that turns from the light, and it runs down the slope in long wet pulls. Claude's numbers
fn mountInk(i: VlOut, n: vec3<f32>, A: vec4<f32>, big: vec4<f32>, wash: vec4<f32>, steep: f32, b1: f32, m: f32) -> mat2x3<f32> { // the paints of a place on it: grey, green, ochre; rust, rose, 0
  let h = (i.w.z - i.r.w) / lnd.av.z; let t = -i.a.x; let u = i.a.y; let lv = max(0.0, log2(max(lnd.av.w * m * 256.0 / (30.0 * lnd.av.z), 1.0)));
  let ta = textureSampleLevel(ltex, lsam, vec2<f32>(t + 0.12 * i.a.z, 0.45 * i.a.z) / vec2<f32>(118.0, 420.0), lv); let tb = textureSampleLevel(ltex, lsam, vec2<f32>(u + 0.10 * h, h) / vec2<f32>(104.0, 520.0) + 0.37, lv); let W = mix(ta, tb, smoothstep(500.0, 560.0, t) * smoothstep(150.0, 70.0, abs(u)) * smoothstep(700.0, 670.0, t)); let run = 0.62 * W.b + 0.38 * W.r; // pulls that run down the slope: on the arms it falls to the axis, on the headwall down the valley
  let lit = dot(n, normalize(vec3<f32>(lnd.lit.xy, max(lnd.lit.z, 0.35)))); let away = smoothstep(0.46, -0.12, lit + 0.55 * (run - 0.5) + 0.25 * (A.r - 0.5));
  let deep = max(max(wash.x, wash.y), max(wash.z, wash.w)); let snow = smoothstep(185.0, 285.0, h + 120.0 * (big.b - 0.5) + 70.0 * (run - 0.5)) * (1.0 - 0.75 * smoothstep(0.50, 0.85, steep)); let bone = smoothstep(0.56, 0.74, run + 0.30 * (steep - 0.45)) * smoothstep(0.15, 0.45, steep) * max(smoothstep(80.0, 180.0, h), smoothstep(385.0, 430.0, t));
  let foot = smoothstep(2.0, 74.0, h - 10.0 * (big.r - 0.5)); var grey = away * (0.18 + 0.62 * run) + 0.85 * deep * (0.20 + 1.25 * run) + 0.62 * bone; grey *= mix(1.0, 0.40, snow) * mix(0.22, 1.0, foot); grey += 0.05 * A.b;
  let low = 1.0 - smoothstep(70.0, 165.0, h + 40.0 * (A.r - 0.5)); let rock = foot * (1.0 - snow); return mat2x3<f32>(vec3<f32>(grey, low * (0.62 * b1 + 0.10) + 0.10 * deep * rock, rock * (0.16 + 0.42 * deep * run)), vec3<f32>(rock * (0.10 * away + 0.40 * deep * smoothstep(0.35, 0.65, big.r)), 0.07 * snow + 0.05 * rock, 0.0));
}
@fragment fn fsVl(i: VlOut) -> @location(0) vec4<f32> { return vec4<f32>(landPaint(i), 0.0); }
// The road is not the same all along (proc/road.js's wear, build 389). Tony, 2026-12-31: "Make the road less consistent, it's got areas less clearly defined and a shifting surface coloration in those areas like it's washed out gravel. Some segments are two irregular brown mud lines wheel tracks."
const TRACK = 0.74; // m from the road's middle to a wheel track's (land.js's RUT)
fn trackOff(s: f32, d: f32) -> f32 { let T = textureSampleLevel(ltex, lsam, vec2<f32>(s / 71.0, 0.37 + 0.31 * step(0.0, d)), 0.0); let B = textureSampleLevel(ltex, lsam, vec2<f32>(s / 19.0, 0.13 + 0.43 * step(0.0, d)), 0.0); return abs(abs(d) - TRACK - 0.55 * (T.r - 0.5)) - 0.10 - 0.42 * B.b; } // how far (m) the place d m from the road's middle lies outside a track of mud: each of the two winds and swells by itself
fn roadOff(s: f32, d: f32, hw: f32, worn: f32) -> f32 { // how far (m) the place d m from the road's middle lies outside the gravel or the mud: under 0 on it
  let e = abs(d) - hw; if (worn > 0.0) { let N = textureSampleLevel(ltex, lsam, vec2<f32>(s / 34.0, d / 26.0 + 0.2), 0.0); return e + worn * (2.6 * (N.r - 0.42) + 0.5 * (N.g - 0.5)); } if (worn < 0.0) { return mix(e, trackOff(s, d), smoothstep(0.0, 0.8, -worn)); } return e;
}
fn landPaint(i: VlOut) -> vec3<f32> {
  let v = cam.eye.xyz - i.w; let d = length(v); let m = d / cam.eye.w; let mw = m * lnd.av.w; let n = normalize(i.n.xyz); let zf = i.r.w; let s = i.a.x; let u = i.a.y; let w = abs(i.a.z); let face = abs(dot(n, v / d));
  let hq = vec2<f32>(s, i.a.z); let A = paint2(hq, vec2<f32>(84.0, 84.0), m, face); let big = textureSampleLevel(ltex, lsam, vec2<f32>(s, i.a.z) / vec2<f32>(520.0, 330.0), 0.0); // the blotches' two washes, and a slow change of color over the whole land
  let loose = 7.0 * (A.r - 0.5) * clamp(m / 0.12, 0.5, 4.0); let steep = smoothstep(0.12, 0.55, 1.0 - n.z); let lit = dot(n, normalize(vec3<f32>(-0.55, -0.45, 0.70))); let shade = smoothstep(0.75, 0.05, lit);
  var grey = 0.0; var blue = 0.0; var green = 0.0; var ochre = 0.0; var rust = 0.0; var rose = 0.0;
  // under each edge: a dark wash that starts at the line and fades out below it
  let under = i.l - vec4<f32>(w + loose * 0.35); let fall = vec4<f32>(13.0, 20.0, 20.0, 22.0) * (0.55 + 0.9 * A.b); let cut = smoothstep(vec4<f32>(-0.6), vec4<f32>(0.9), under); let wash = i.s * cut * exp(-max(under, vec4<f32>(0.0)) / fall); let dark = max(max(wash.x, wash.y), max(wash.z, wash.w)); let deep = dark * (0.35 + 0.65 * max(steep, 0.5 * shade)) * (0.70 + 0.75 * (A.b - 0.35));
  grey += 0.95 * deep; rust += 0.50 * deep * smoothstep(0.45, 0.75, big.b); green += 0.55 * deep * (1.0 - 0.6 * smoothstep(0.45, 0.75, big.b)); ochre += 0.35 * deep;
  // between the edges: bare paper along the line, then a blotch or two
  let above = vec4<f32>(w + loose * 0.5) - i.l; let bare = smoothstep(vec4<f32>(0.15), vec4<f32>(0.5), vec4<f32>(i.s.xyz, 1.0)) * smoothstep(vec4<f32>(-0.5), vec4<f32>(0.5), above) * (1.0 - smoothstep(vec4<f32>(1.0), vec4<f32>(9.0), above)); let open = (1.0 - max(max(bare.x, bare.y), max(bare.z, bare.w))) * (1.0 - 0.8 * dark);
  let tr = clamp(i.e.z * 1.6, 0.25, 1.0); let b1 = vec2<f32>(smoothstep(0.34, 0.74, A.r + 0.45 * (big.r - 0.5)), 0.0) * open; let b2 = blot(A.b + 0.45 * (big.b - 0.5), 0.57, 0.30) * open; let rim = step(1.0, i.a.w) * smoothstep(0.0, 6.0, above.w);
  green += tr * (0.80 * b1.x) * (1.0 - 0.55 * rim); ochre += 0.50 * b2.x + 0.30 * b2.y + 0.10 * open; rust += 0.16 * b2.x * smoothstep(0.5, 0.8, big.r) + 0.10 * b2.y; rose += rim * 0.18 * open * big.r; grey += 0.07 * b1.x * shade + 0.05 * open * A.b + 0.10 * shade * open * (0.4 + A.r);
  // the mountain at the valley's head: white paper with a few pulls of ink (mountInk). It comes in over the first 110 m from the valley's start
  let mt = smoothstep(10.0, 110.0, -s); if (mt > 0.0) { let I = mountInk(i, n, A, big, wash, steep, b1.x, m); grey = mix(grey, I[0].x, mt); green = mix(green, I[0].y, mt); ochre = mix(ochre, I[0].z, mt); rust = mix(rust, I[1].x, mt); rose = mix(rose, I[1].y, mt); }
  // the floor: the stream is blue, darkest along its banks, the road is bare paper, and green lies between them
  let floorE = i.e.w; let onFloor = 1.0 - smoothstep(floorE - 1.5 - 16.0 * mt, floorE + 1.0 + 5.0 * mt, abs(u) + 1.5 * (A.r - 0.5)); let rx = (u - i.r.z) * i.q.y; let rh = i.n.w * i.q.y; let worn = i.q.x; let out = max(worn, 0.0); var way = 0.0; if (abs(rx) < rh + 2.0 + mw) { let soft = 0.6 * mw + 0.45 * out; way = (1.0 - smoothstep(-soft, soft, roadOff(s, rx, rh, worn))) * (1.0 - smoothstep(78.0, 96.0, -s)); } // how much of the road lies there
  var St = vec3<f32>(i.r.xy, i.q.z); if (onFloor > 0.0 && abs(u - i.r.x) < i.r.y + 7.0 + mw) { St = streamAt(s, St); }
  if (onFloor > 0.0) { let bed = abs(u - St.x) / max(St.y, 0.1); let wet = 1.0 - smoothstep(1.0 - 0.6 * mw, 1.0 + 0.6 * mw, bed); let yard = gravelAt(i.w.xy) / lnd.av.z; let rd = 1.0 - smoothstep(-0.6 * mw, 0.6 * mw, yard); let dry = onFloor * (1.0 - max(wet, max(rd, way))); let bank = exp(-max(0.0, bed - 1.0) * St.y / 4.5);
    let glen = 1.0 - smoothstep(330.0, 450.0, -s); let on = onFloor * (1.0 - mt * smoothstep(0.10, 0.35, steep)) * mix(wet, 1.0, glen); grey = mix(grey, 0.0, on); blue = mix(blue, 0.0, on); green = mix(green, 0.0, on); ochre = mix(ochre, 0.0, on); rust = mix(rust, 0.0, on); rose = mix(rose, 0.0, on);
    let low = dry * glen; green += low * (0.62 * b1.x + 0.55 * bank * (0.4 + A.b)); ochre += low * (0.40 * b2.x + 0.25 * b2.y + 0.12); ochre += on * rd * 0.14; } if (way > 0.0) { let q = 1.0 - way; grey *= q; blue *= q; green *= q; ochre = ochre * q + 0.14 * way; rust *= q; rose *= q; } // the road is bare paper wherever it runs, also on a wall
  let lamp = lnd.av.y * exp(-3.0 * pow(distance(i.w.xy, lnd.gl.xy) / lnd.gl.z, 2.0)); // the pool of light under the yard's lamp at night
  // the valley's shadow: a thin wash of grey ink over all of it, darkest along its line, and a warm light where the sun has just come
  var sh = shadeOf(i.k.w, m, A.b); sh.on *= 1.0 - mt; sh.rim *= 1.0 - mt; sh.glow *= 1.0 - mt; let keep = mix(1.0, 0.75, sh.on); green *= keep; ochre *= keep; rust *= keep; rose *= keep; let thin = mix(0.60, 1.0, smoothstep(0.0, 0.5, lnd.fl.w)); grey += thin * (sh.on * (0.34 + 0.22 * A.b + 0.20 * A.r) + sh.rim * (0.40 + 0.42 * A.r)); ochre += 0.30 * sh.glow; rose += 0.24 * sh.glow;
  // near the eye the paper stays white, and points and strokes do the work (Tony, 2026-12-25: "Close to the ground, to preserve the white primary, it should be more stipple point with the close geometry on strokes.")
  let up = smoothstep(0.0, 0.5, lnd.fl.w); let far = mix(0.10, 1.0, mix(smoothstep(3.8, 6.6, log(max(d, 1.0))), smoothstep(35.0, 150.0, d), up)); grey = grey * far; blue *= far; green *= far; ochre *= far; rust *= far; rose *= far;
  let Wn = seasons(); let wd = wooded(i.w.xy); grey += 0.22 * (1.0 - 0.7 * Wn.w) * wd.x * (0.5 + A.r);
  let gran = grainOn(hq, m, face);  var c = mixPaint(grey * gran, blue * gran, green * gran, ochre * gran, rust * gran, rose) * exp(-(0.42 * Wn.x * wd.y * P_ROSE + 0.55 * Wn.z * smoothstep(0.35, 0.65, 0.5 * A.g + 0.5 * big.r) * max(wd.x, wd.y) * (0.6 * P_OCHRE + 0.5 * P_RUST)) * (0.3 + A.b) - 0.62 * lamp * (0.7 + 0.6 * A.r) * vec3<f32>(0.02, 0.24, 0.78)); // the paint settles in the paper's hollows. What lies under the trees: blossom, then the leaves of autumn
  if (way > 0.0 && worn != 0.0) { c = roadOn(c, way, s, rx, worn, m, mw, face); }
  if (onFloor > 0.0) { c = waterOn(c, onFloor * smoothstep(1.3, 0.7, (i.w.z - zf) / lnd.av.z), s, u - St.x, max(St.y, 0.1), St.z, m, mw, face, thin * (0.30 * sh.on + 0.30 * sh.rim), wd.x * (1.0 - 0.7 * Wn.w)); }
  let hz = textureSampleLevel(ltex, lsam, vec2<f32>(s, u) / vec2<f32>(420.0, 260.0) + vec2<f32>(0.0, 0.002 * lnd.fw.w), 0.0).r; return veil(c, mistAt(i.w, zf, hz, 1.0), i.k.rgb);
}
const P_MUD = vec3<f32>(0.70, 0.99, 1.24); const P_SAND = vec3<f32>(0.15, 0.30, 0.62); const P_SILT = vec3<f32>(0.60, 0.57, 0.52); const P_CLAY = vec3<f32>(0.34, 0.56, 0.78);
fn roadOn(c: vec3<f32>, on: f32, s: f32, x: f32, worn: f32, m: f32, mw: f32, face: f32) -> vec3<f32> { // the colors of a washed-out road and of its mud, over the paper c. They stand near the ground too, where the land's own paint is thin
  let up = smoothstep(0.0, 0.5, lnd.fl.w);
  if (worn < 0.0) { let W = paint2(vec2<f32>(s, x), vec2<f32>(26.0, 2.6), max(m, 0.02), face); let T = textureSampleLevel(ltex, lsam, vec2<f32>(s / 57.0, 0.71 + 0.29 * step(0.0, x)), 0.0); let e = -trackOff(s, x) - 0.40 * (1.0 - smoothstep(0.0, 0.85, -worn)); // long streaks along each track, and a slow change from dry to wet. Where the mud begins its tracks are thin
    let rim = exp(-max(e, 0.0) / 0.06); let wet = smoothstep(0.50, 0.72, T.b) * smoothstep(0.02, 0.16, e); let dry = smoothstep(0.52, 0.30, T.r); let k = smoothstep(0.05, 0.45, -worn) * on * smoothstep(-0.02 - 0.6 * mw, 0.02 + 0.6 * mw, e) * (0.30 + 0.55 * W.r + 0.28 * rim * (1.0 - dry) + 0.42 * wet) * (1.0 - 0.62 * dry * W.b) * mix(0.85, 1.10, up); return c * exp(-k * P_MUD); } // brown, darker where it dried along its edge and where water stands in it, thin where it is dry
  let q = vec2<f32>(s + 1.3 * x, x); let A = textureSampleLevel(ltex, lsam, q / vec2<f32>(31.0, 12.0), 0.0); let B = textureSampleLevel(ltex, lsam, vec2<f32>(s - 1.9 * x, x) / vec2<f32>(17.0, 9.0) + 0.45, 0.0); let G = paint2(vec2<f32>(s, x), vec2<f32>(7.0, 7.0), max(m, 0.02), face); // washes that run off the road at a slant, as the water did, and the gravel's grain
  let sand = smoothstep(0.40, 0.66, A.r); let silt = smoothstep(0.52, 0.74, B.b); let clay = smoothstep(0.56, 0.78, A.b); let rill = smoothstep(0.60, 0.70, B.r) * smoothstep(0.80, 0.70, B.r); let k = worn * on * mix(0.80, 1.0, up) * (0.45 + 1.1 * smoothstep(0.30, 0.75, G.g));
  return c * exp(-k * (0.08 * P_SILT + 0.42 * sand * P_SAND + 0.26 * silt * (1.0 - 0.4 * sand) * P_SILT + 0.24 * clay * P_CLAY + 0.20 * rill * P_SILT));
}
// ---- The river's own water. Tony, 2026-12-26: "The river needs some love." Up to brush game 7 it was a thin grey wash near the ground, so it read as a second road. Now it is water at every height: one wet wash of blue, dark where it pooled along the banks, with long soft streaks down the stream, and bare paper where the light lies on it.
// Blue stays the river's alone (Tony, 2026-12-25: "Too much blue off the river."). It gets deeper as the eye climbs, as every color does. How much of it is there near the ground is Claude's pick
const P_DEEP = vec3<f32>(1.32, 0.98, 0.62);
// Tony, 2026-12-31: "close up its like a bowl but near it looks flat. Give it some water flowing shape to it". Up to build 405 both banks had the same broad dark rim, which reads as the two sides of a bowl, and from farther off it was under a px wide. Now the water has the shape that a stream has, and the same one from any height. It runs deep and dark under the outer bank of each bend, goes over to the other side between two bends, and lies pale and shallow on the inside. Long pulls of the brush run with it: they stand close where the water is fast and wide apart where it is slow (flowAt). Claude's numbers
fn streamAt(s: f32, by: vec3<f32>) -> vec3<f32> { // the stream at the station s: its middle, half its width, its bend. From the four rows round it, so its banks are as smooth far off, where only every fourth row draws. by: as the triangle has it (the mountain's rows lie elsewhere)
  let k = s / 4.0; if (k < f32(u32(lnd.st.x)) + 1.0) { return by; } let a = floor(k); let f = k - a; let k0 = 8u * ring(u32(a) - 1u); let k1 = 8u * ring(u32(a)); let k2 = 8u * ring(u32(a) + 1u); let k3 = 8u * ring(u32(a) + 2u); let A = lra[k0].yz; let B = lra[k1].yz; let C = lra[k2].yz; let D = lra[k3].yz;
  return vec3<f32>(B + 0.5 * f * (C - A + f * (2.0 * A - 5.0 * B + 4.0 * C - D + f * (3.0 * (B - C) + D - A))), mix(lra[k1 + 7u].z, lra[k2 + 7u].z, f));
}
fn flowAt(v: f32, bend: f32) -> f32 { return v + 0.32 * bend * (1.0 - v * v); } // which line of the current runs at v, the share of the way from the stream's middle to its left bank: from -1 to 1 like v, and close together at the outer bank
fn waterOn(c: vec3<f32>, on: f32, s: f32, x: f32, hw: f32, bend: f32, m: f32, mw: f32, face: f32, dark: f32, wood: f32) -> vec3<f32> { // over the land's paint c. x: m from the stream's middle, hw: half its width, dark: the grey of a shadow on it, wood: how much of a crown hangs over it
  let cov = smoothstep(0.10, 0.45, wood); /* under a crown only some color of it winds on, with no edge */ let e0 = hw - abs(x); if (e0 < -0.6 - 2.0 * mw) { return c; } let v = clamp(x / hw, -1.0, 1.0); let q = flowAt(v, bend); let ml = log2(max(m, 0.004) / 0.03);
  let lv = max(0.0, log2(max(mw * 256.0 / (2.9 * hw), 1.0)) + 0.5 * log2(1.0 / clamp(face, 0.06, 1.0))); let P = textureSampleLevel(ltex, lsam, vec2<f32>(s / 74.0, 0.34 * q), lv); let N = paint2(vec2<f32>(s, q * hw), vec2<f32>(38.0, 3.4), max(m, 0.015), face); // the long pulls, a few to the stream's width, that stay the same from any distance; and the fine ones between them, which come in near the eye
  let e = e0 + 0.30 * (N.g - 0.5); let wet = on * smoothstep(-0.6 * mw - 0.01 - 0.35 * cov, 0.6 * mw + 0.01 + 0.7 * cov, e); if (wet <= 0.0) { return c; } // its edge wanders by a hand
  let up = smoothstep(0.0, 0.55, lnd.fl.w); let fine = 1.0 - smoothstep(0.5, 3.5, ml); let turn = abs(bend); let side = -v * sign(bend); // side: 1 at the outer bank, -1 at the inner one
  let mid = 0.52 * turn; let off = side - mid; let deep = exp(-off * off / select(0.42, mix(0.34, 0.16, turn), off > 0.0)); let shoal = smoothstep(0.10, 1.0, -side) * turn; // where the channel runs, and the shallow water inside the bend
  let run = smoothstep(0.40, 0.66, P.r + 0.16 * (N.r - 0.5) * fine); let glint = smoothstep(0.56, 0.70, P.b + 0.22 * (N.b - 0.5) * fine) * (1.0 - 0.6 * deep * turn); // the darker pulls and the ones where the light lies on it
  let rim = exp(-max(e, 0.0) / max(0.07, 1.4 * mw)) * (0.35 + 0.9 * N.r) * (1.0 - cov) * mix(0.6, select(0.10, 1.0, side > 0.0), turn); // the thin line where the wash dried: at the bank that the water cuts, and hardly where it lies shallow
  let ink = (0.30 + 0.62 * deep) * (0.62 + 0.62 * run) * (1.0 - 0.80 * glint) * (1.0 - 0.62 * shoal); let blue = mix(0.34, 0.58, up) * ink; let cold = mix(0.20, 0.36, up) * (0.62 * deep * turn * (0.4 + run) + 0.7 * rim);
  return mix(c, WHITE * exp(-(blue * P_BLUE + cold * P_DEEP + dark * P_GREY + 0.30 * wood * (0.4 + N.b) * P_GREEN)), wet);
}

// ---- The outlines: where the land turns away from the eye, its far side stands out past its edge by a stroke's width, in ink
struct HuOut { @builtin(position) p: vec4<f32>, @location(0) c: vec3<f32>, @location(1) k: vec3<f32>, @location(2) g: vec3<f32> }
@vertex fn vsHu(@builtin(vertex_index) vi: u32, @location(0) id: u32) -> HuOut {
  let nc = u32(lnd.sg.z); let at = ptAt(id, vi); let k = at.k; let c = at.c; let P = vec4<f32>(at.p, wayOf(at)); let Q = slopeOf(at); let R = rowOf(at, 0u); let S = rowOf(at, 1u); var o: HuOut; let v = cam.eye.xyz - P.xyz; let d = length(v); let n = vec3<f32>(Q.xy, sqrt(max(0.0, 1.0 - dot(Q.xy, Q.xy))));
  let nw = textureSampleLevel(ltex, lsam, hang(vec2<f32>(R.x, Q.w)) / vec2<f32>(150.0, 110.0), 2.0); var h = clamp(1.1 * cam.eye.w / d, 2.6 * bru.s.x, 13.0 * bru.s.x) * smoothstep(0.22, 0.60, nw.r) * smoothstep(0.02, 0.12, Q.z) * smoothstep(900.0, 600.0, d) * smoothstep(0.985, 0.90, n.z); // it swells and thins, and in places it leaves off
  let mid = u32(lnd.no.y); let fc = u32(lnd.no.z); let side = select(mid - fc, mid + fc, c > mid); if (max(c, mid) - min(c, mid) <= fc || distance(P.xyz, lva[k * nc + side].xyz) < 0.02) { h = 0.0; } // the road, its bank and its cut have their own strokes. Their faces are narrower than an outline, so it would turn them over
  let q = cam.vp * vec4<f32>(P.xyz, 1.0); let t = (cam.vp * vec4<f32>(P.xyz + n * 0.02 * d, 1.0)); let e = toPx(t) - toPx(q); let l = length(e); o.p = q; if (q.w > 0.5 && t.w > 0.5 && l > 1e-3) { o.p = q + vec4<f32>(e / l * h * vec2<f32>(2.0, -2.0) / bru.v.xy * q.w, 0.0, 0.0); }
  let m = mistAt(P.xyz, S.x, textureSampleLevel(ltex, lsam, vec2<f32>(R.x, P.w) / vec2<f32>(420.0, 260.0) + vec2<f32>(0.0, 0.002 * lnd.fw.w), 0.0).r, 1.0); o.c = veil(mix(vec3<f32>(0.075, 0.075, 0.085), vec3<f32>(0.24, 0.28, 0.33), m.y), m, skyLow(-v)); o.k = vec3<f32>(R.x, Q.w, h); o.g = P.xyz; return o;
}
@fragment fn fsHu(i: HuOut) -> @location(0) vec4<f32> { PX = i.p; let S = bru.s.x; if (i.k.z < 0.6 * S || bored(i.g)) { discard; return vec4<f32>(0.0); } let W = laidAt(i.p); return vec4<f32>(mix(W.rgb, tone(i.c), W.a), 1.0); }

// ---- The major lines: long strokes of a full brush on the valley's own edges. Tony, 2026-12-25, on the first ones: "Your strokes are a little rough and don't flow or have brush effect starts and finishes." So each line is a smooth curve through its rows, and one stroke after the other runs along it: pressed at its start, and dry and thin where it lifts off, over the start of the next
struct LnOut {
  @builtin(position) p: vec4<f32>,
  @location(0) @interpolate(linear) a: vec4<f32>,  // px across the line, with the hand's slow drift; its half width (px); how much its width swells there; the octave of its bristles
  @location(1) s: vec4<f32>,                       // the station (m), px a meter along it, how strong its edge is, how little mist lies before it
  @location(2) @interpolate(flat) e: vec4<f32>,    // the line's number, the length of its strokes (m), 0 a cliff, 1 the stream's bank, 2 the road's edge, 3 a wheel's track; its shift along the line
}
const NLN = 14u; // the major lines (land.js's NL)
fn lineW(e: u32) -> f32 { if (e < 2u) { return 0.9; } if (e < 6u) { return 0.75; } if (e < 8u) { return 1.0; } if (e < 10u) { return 0.30; } if (e < 12u) { return 0.27; } return 0.17; } // the last two: the road's wheel tracks
fn lnPt(q: vec3<f32>, e: u32) -> vec4<f32> { let v = cam.eye.xyz - q; let d = length(v); let bank = e >= 8u; let near = min(1.0, d / 40.0); return cam.vp * vec4<f32>(q + vec3<f32>(0.0, 0.0, select(0.25, 0.05, bank)) * near + v / d * min(near * (1.0 + 3.0 * max(0.9 * lineW(e), 2.4 * bru.s.x * d / cam.eye.w)), 0.3 * d), 1.0); } // a line's point, a little nearer to the eye than its edge
fn eyeZ() -> f32 { return cam.vp[0].z * cam.eye.x + cam.vp[1].z * cam.eye.y + cam.vp[2].z * cam.eye.z + cam.vp[3].z; } // the depth's number of the eye's own place in clip space, where x, y and w are 0: so a point that goes toward the eye by the share t of its way has the clip place c (1 - t), and this times t in its z
fn slope(c: vec4<f32>, d: vec3<f32>) -> vec2<f32> { let g = vec4<f32>(cam.vp[0].xyw, 0.0) * d.x + vec4<f32>(cam.vp[1].xyw, 0.0) * d.y + vec4<f32>(cam.vp[2].xyw, 0.0) * d.z; return (g.xy - c.xy * (g.z / c.w)) / c.w * vec2<f32>(0.5, -0.5) * bru.v.xy; } // how fast (px a m) the point at the clip place c moves over the screen when it goes the way d
// Build 344: from one drawn row to the next a line has 4 parts near the eye and 2 farther off (an instance from FEW on), where 2 leave less than a px out. What changes slowly along it (its drift, its swell, the mist) comes from its corners, and a px far outside its ink ends at once
const FEW = 65536u; const BACK = 131072u; const FAR0 = 1048576u; // (an instance from BACK on counts its rows from the first one on: those behind the eye, so the far ones come first there too)
@vertex fn vsLn(@builtin(vertex_index) vi: u32, @builtin(instance_index) i0: u32) -> LnOut { // an instance a piece of a line, from one drawn row to the next, as a strip. The far ones draw first
  var o: LnOut; o.p = vec4<f32>(2.0, 2.0, 2.0, 1.0); let head = i0 >= FAR0; let few = head || (i0 & FEW) != 0u; let ii = select(i0 & (FEW - 1u), i0 & (FAR0 - 1u), head); let q0 = u32((f32(ii) + 0.5) * (1.0 / 14.0)); let e = ii - NLN * q0; let last = u32(lnd.no.w); let r = select(last - 1u - min(q0, last - 1u), min(q0, last - 1u), !head && (i0 & BACK) != 0u); let lv = max(i0 >> 20u, 1u) - 1u; let n0 = u32(lnd.sg.w); // head: a piece of a line on the mountain, up the valley's head from its row q0 (each row, every second or every fourth: lv)
  let ka = select(ring(drawnRow(r)), n0 + ((q0 + 1u) << lv), head); let kb = select(ring(drawnRow(r + 1u)), n0 + (q0 << lv), head); if (ka == kb) { return o; } let a = lea[ka * NLN + e]; let b = lea[kb * NLN + e]; if (max(a.w, b.w) < 0.08) { return o; }
  let kp = select(ring(drawnRow(select(r - 1u, r, r == 0u))), n0 + min((q0 + 2u) << lv, 200u), head); let kn = select(ring(drawnRow(min(r + 2u, last))), n0 + ((max(q0, 1u) - 1u) << lv), head); let P = lea[kp * NLN + e].xyz; let N = lea[kn * NLN + e].xyz; let sa = lra[8u * ka].x; let sb = lra[8u * kb].x; let sp = lra[8u * kp].x; let sn = lra[8u * kn].x; let ds = sb - sa; let ta = (b.xyz - P) * (ds / max(sb - sp, 1.0)); let tb = (N - a.xyz) * (ds / max(sn - sa, 1.0));
  let t = f32(vi >> 1u) * select(0.25, 0.5, few); let side = f32(vi & 1u) * 2.0 - 1.0; let t2 = t * t; let t3 = t2 * t; let ba = b.xyz - a.xyz; let h1 = 3.0 * t2 - 2.0 * t3; var q = a.xyz + h1 * ba + (t3 - 2.0 * t2 + t) * ta + (t3 - t2) * tb; let dq = ((6.0 * t - 6.0 * t2) * ba + (3.0 * t2 - 4.0 * t + 1.0) * ta + (3.0 * t2 - 2.0 * t) * tb) / ds;
  let bank = e >= 8u; let S = bru.s.x; let v = cam.eye.xyz - q; let d = length(v); let near = min(1.0, d * 0.025); let W = lineW(e); let c0 = cam.vp * vec4<f32>(q.xy, q.z + select(0.25, 0.05, bank) * near, 1.0); if (c0.w < 0.3) { return o; }
  let to = min(near * (1.0 + 3.0 * max(0.9 * W, 2.4 * S * d / cam.eye.w)) / d, 0.3); let c = vec4<f32>(c0.xy * (1.0 - to), c0.z * (1.0 - to) + eyeZ() * to, c0.w * (1.0 - to)); if (c.w < 0.3) { return o; } // the point goes that far toward the eye
  let g = slope(c0, dq); let ppm = max(length(g), 1e-3); let x = g / ppm; let ks = mix(a.w, b.w, t) * select(1.0, 0.62 * (1.0 - smoothstep(55.0, 130.0, d)), e >= 12u);
  let h = clamp(0.8 * W * cam.eye.w / d, 2.1 * S * W, 13.0 * S * W) * sqrt(clamp(ks, 0.0, 1.0)) * mix(0.72, 1.0, 1.0 - x.x * x.x); let room = 1.9 * h + max(1.5 * S, 1.1); o.p = c + vec4<f32>(vec2<f32>(-x.y, x.x) * (side * room) * vec2<f32>(2.0, -2.0) / bru.v.xy * c.w, 0.0, 0.0); let s = mix(sa, sb, t) - select(lnd.an.x, 0.0, e >= 10u); let fe = f32(e); // the road's strokes lie on the road (Tony, 2026-12-26: "Road detail strokes should be fixed"), also where the land's strokes hang on the camera
  let drift = (textureSampleLevel(ltex, lsam, vec2<f32>(s / 260.0, 0.11 * fe + 0.07), 0.0).r - 0.5) * 1.1 * h; let swell = 0.50 + 0.25 * (textureSampleLevel(ltex, lsam, vec2<f32>(s / 190.0, 0.13 * fe + 0.31), 0.0).b - 0.5); o.a = vec4<f32>(side * room + drift, h, swell, log2(clamp(0.020 * ppm / S, 1e-4, 64.0)));
  let hz = textureSampleLevel(ltex, lsam, vec2<f32>(mix(sa, sb, t), mix(lra[8u * ka].y, lra[8u * kb].y, t)) / vec2<f32>(420.0, 260.0) + vec2<f32>(0.0, 0.002 * lnd.fw.w), 0.0).r; let mm = mistAt(q, mix(lra[8u * ka + 1u].x, lra[8u * kb + 1u].x, t), hz, 1.0); let lift = (1.0 - mm.x * 0.95) * (1.0 - mm.y * mix(0.80, 1.0, lnd.av.y));
  var k = ks; if (bank) { k *= crowned(q); } if (bank && e < 10u) { let M = mix(0.5 * (lea[ka * NLN + 10u].xyz + lea[ka * NLN + 11u].xyz), 0.5 * (lea[kb * NLN + 10u].xyz + lea[kb * NLN + 11u].xyz), t); if (M.z > q.z + 0.3 && distance(M.xy, q.xy) < 1.4 * lnd.av.z * mix(lra[8u * ka + 2u].w, lra[8u * kb + 2u].w, t)) { k = 0.0; } } /* no bank shows through the road over it */ o.s = vec4<f32>(s, ppm, smoothstep(0.08, 0.45, k), lift); let kd = select(select(select(0.0, 1.0, bank), 2.0, e >= 10u), 3.0, e >= 12u); o.e = vec4<f32>(fe, select(select(select(170.0, 21.0, bank), 58.0, e >= 10u), 13.0, e >= 12u) * (0.85 + 0.3 * hash1(fe + 3.0)), kd, 0.61 * fe); return o;
}
@fragment fn fsLn(i: LnOut) -> @location(0) vec4<f32> { PX = i.p;
  let S = bru.s.x; let e = i.e.x; let h0 = i.a.y; let y = i.a.x; let ppm = i.s.y; let rut = i.e.z > 2.5; let len = i.e.y; let c = i.s.x / len + i.e.w; let id = floor(c); let t = c - id; let h = max(h0 * (i.a.z + 0.80 * smoothstep(0.0, 0.10, t) * (1.0 - smoothstep(0.20, 1.0, t))), 0.4 * S); var a = 0.0;
  if (abs(y) < max(1.5 * h, 0.45 * h + 0.75 * h0) + 0.75) { let sd = hash1(id * 7.1 + e * 3.7); let sq = hash1((id - 1.0) * 7.1 + e * 3.7); let oc = floor(i.a.w); let f = smoothstep(0.0, 1.0, i.a.w - oc); let u0 = i.s.x * exp2(oc); // the bristles keep about one size on the screen: two sizes blend
    let br = mix(hairs(u0, y, h, sd * 40.0), hairs(2.0 * u0, y, h, sd * 40.0), f); let px = len * ppm; let tail = clamp(0.45 * px, 4.0 * h, 60.0 * h); let op = 0.02 + 0.14 * sq;
    let end = select(1.02 + 0.14 * sd, 0.38 + 0.55 * sd, rut); a = brush(t * px - 1.05 * h, (end - t) * px, y - 0.6 * h * (sd - 0.5), h, tail, br, sd * 9.0, 0.02 + 0.10 * t); if (t < op && !rut) { a = max(a, brush(1e5, (op - t) * px, y - 0.9 * h * (sq - 0.5), 0.62 * h0, min(tail, 0.45 * px), br, sq * 9.0, 0.12)); }
    if (i.e.z == 1.0) { a *= mix(0.10, 1.0, smoothstep(0.36, 0.50, textureSampleLevel(ltex, lsam, vec2<f32>(i.s.x / 47.0, 0.11 * e + 0.53), 0.0).b)); } // the stream's banks leave off in places: there the wash's own edge is the bank
    a *= i.s.z * i.s.w * 0.92; if (a >= 0.004) { let w = laidAt(i.p).a; return vec4<f32>(tone(mix(vec3<f32>(0.075, 0.075, 0.085), vec3<f32>(0.24, 0.28, 0.33), 1.0 - i.s.w)), min(0.96 * a, 1.0) * select(w, thin(w), i.e.z > 0.5)); } }
  discard; return vec4<f32>(0.0);
}

// ---- The water's wiggles. Tony, 2026-12-25, 18:52: "Add some wiggles to the river that follow the stroke rule and the river." and 19:56: "The river marks should wiggle." Short wavy strokes of thin ink between the stream's banks. Each runs along the stream through its bends, and it belongs to the water, which drifts slowly down the valley, also with the still strokes: up to build 405 those took it along with the camera, so it raced over the stream as fast as the plane flew.
// There are seven sizes of them, each twice as long as the last. A size shows where its strokes come out at the right length on the screen, so they come and go softly, one size into the next. None goes round a tight bend
struct WvOut {
  @builtin(position) p: vec4<f32>,
  @location(0) @interpolate(linear) y: f32,        // px across the stroke
  @location(1) @interpolate(linear) t: vec2<f32>,  // the share of its length from its start, and its half width (px)
  @location(2) @interpolate(flat) h: vec3<f32>,    // its length (px), its own number, how much of it shows
  @location(3) c: f32,                             // how much mist and haze lie before it, and the road over it: the share that is left
}
const WVS = 36u; // the pieces of a stroke
@group(0) @binding(54) var<storage, read> wva: array<vec4<f32>>; // 2 a stroke (land.js's wiggles): the station where it starts, its length (m), its place between the banks (0 the left one), how much of it shows; its length (px), how far it swings (shares of the stream's width), two numbers of its own
struct Wv { m: vec3<f32>, d: vec3<f32>, r: vec4<f32> } // the point of the stream at the share g from its left bank, the way across it from bank to bank, and its row's numbers
fn wvRow(k: f32, g: f32) -> Wv { let i = ring(u32(max(k, lnd.st.x))); let nl = u32(lnd.no.x); let a = lea[i * nl + 8u].xyz; let b = lea[i * nl + 9u].xyz; let q = 1.0 - 2.0 * g; let v = q - 0.32 * lra[8u * i + 7u].z * (1.0 - q * q); return Wv(mix(a, b, 0.5 - 0.5 * v), b - a, lra[8u * i]); } // (it runs along a line of the current, as the wash's pulls do: flowAt)
@vertex fn vsWv(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> WvOut {
  var o: WvOut; o.p = vec4<f32>(2.0, 2.0, 2.0, 1.0); let S = bru.s.x; let N = wva[2u * ii]; let K = wva[2u * ii + 1u]; let s0 = N.x; let L = N.y; let g = N.z; let px = K.x; let amp = K.y; let h1 = K.z; let h2 = K.w;
  let t = f32(vi >> 1u) / f32(WVS); let side = f32(vi & 1u) * 2.0 - 1.0; let s = s0 + t * L; let k = s / 4.0; let f = fract(k); let R0 = wvRow(floor(k) - 1.0, g); let R1 = wvRow(floor(k), g); let R2 = wvRow(floor(k) + 1.0, g); let R3 = wvRow(floor(k) + 2.0, g);
  let w0 = 6.2831853 * (1.2 + 1.1 * h1); let e = 0.012; var q: array<vec3<f32>, 2>; let go = lnd.fw.w * (0.42 + 0.22 * h2); let sway = 0.80 + 0.35 * sin(0.8 * go + 7.0 * h1); // its waves go along with the water and change their shape slowly on the way. Tony, 2026-12-31: "river looks flowing too fast. It's a lazy stream, not racing worms on a track." Up to build 405 they ran down each stroke eight times as fast
  for (var n = 0; n < 2; n++) { let x = f + f32(n) * e * L / 4.0; let tt = t + f32(n) * e; let x2 = x * x; let x3 = x2 * x; let ta = 0.5 * (R2.m - R0.m); let tb = 0.5 * (R3.m - R1.m); let ph = w0 * tt + 6.2831853 * h2 - go; q[n] = (2.0 * x3 - 3.0 * x2 + 1.0) * R1.m + (x3 - 2.0 * x2 + x) * ta + (3.0 * x2 - 2.0 * x3) * R2.m + (x3 - x2) * tb + mix(R1.d, R2.d, x) * amp * (sway * sin(ph) + 0.34 * sin(1.7 * (ph + 1.7 * go) + 9.0 * h1)); }
  let c = lnPt(q[0], 10u); let c1 = lnPt(q[1], 10u); if (min(c.w, c1.w) < 0.3) { return o; } let gx = toPx(c1) - toPx(c); let x = gx / max(length(gx), 1e-3); let y = vec2<f32>(-x.y, x.x); let d = length(cam.eye.xyz - q[0]);
  let h = clamp(0.19 * cam.eye.w * lnd.av.z / d, 0.80 * S, 2.6 * S) * mix(0.75, 1.0, 1.0 - x.x * x.x); let room = 1.9 * h + 2.0 * S; o.p = c + vec4<f32>(y * side * room * vec2<f32>(2.0, -2.0) / bru.v.xy * c.w, 0.0, 0.0); o.y = side * room; o.t = vec2<f32>(t, h); o.h = vec3<f32>(px, (40.0 * fract(h1 + 3.0 * h2) + 7.0 * h1 + 0.1) * select(1.0, -1.0, fract(h1 * 7.3 + 0.2) > 0.62), N.w); // under 0: a stroke of light
  let r = mix(R1.r, R2.r, f); let over = mix(lra[8u * ring(u32(max(floor(k), 0.0))) + 2u].w, lra[8u * ring(u32(max(floor(k), 0.0) + 1.0)) + 2u].w, f); /* half the road's way across the valley: it goes over at a slant */ let zf = mix(lra[8u * ring(u32(max(floor(k), 0.0))) + 1u].x, lra[8u * ring(u32(max(floor(k), 0.0) + 1.0)) + 1u].x, f); let hz = textureSampleLevel(ltex, lsam, vec2<f32>(s, r.y) / vec2<f32>(420.0, 260.0) + vec2<f32>(0.0, 0.002 * lnd.fw.w), 0.0).r; let mm = mistAt(q[0], zf, hz, 1.0);
  o.c = (1.0 - 0.95 * mm.x) * (1.0 - mix(0.80, 1.0, lnd.av.y) * mm.y) * smoothstep(0.1, 1.2, abs(r.y + r.z * (1.0 - 2.0 * g) - r.w) - over) * crowned(q[0]); return o; // under a bridge it ends, and behind a crown
}
@fragment fn fsWv(i: WvOut) -> @location(0) vec4<f32> { PX = i.p;
  let px = i.h.x; let t = i.t.x; let h = i.t.y * (0.62 + 0.55 * smoothstep(0.0, 0.18, t) * (1.0 - smoothstep(0.35, 1.0, t))); let a = i.h.z * i.c * 0.80 * brush(t * px - h, (1.0 - t) * px, i.y, h, 0.42 * px, hairs(t * 3.0, i.y, h, abs(i.h.y)), abs(i.h.y), 0.03 + 0.10 * t); if (a < 0.004) { discard; return vec4<f32>(0.0); }
  return vec4<f32>(tone(select(vec3<f32>(0.10, 0.20, 0.34), vec3<f32>(1.0, 0.995, 0.98), i.h.y < 0.0)), a * thin(laidAt(i.p).a)); // a deeper pull of the river's blue, or a pull of white where the light lies on a wave
}

// ---- The ground near the eye. The place's station and its way across come from the rows round it
struct At { s: f32, u: f32, k: f32, c: u32 } // the station, the way across the valley, the row (with its part), and the column before it in that row
struct Two { a: u32, b: u32, f: f32 } // the two rows round a place, by the places that they have in the tables, and its part from the one to the other
fn rowsAt(kf: f32) -> Two { let n = u32(lnd.sg.w); if (kf < 0.0) { let q = min(-kf, 199.0); return Two(n + u32(q) + 1u, n + u32(q), 1.0 - fract(q)); } let k = u32(kf); return Two(ring(k), ring(k + 1u), fract(kf)); } // under 0: on the mountain
fn whereAt(p: vec2<f32>) -> At {
  let nc = u32(lnd.sg.z); let mid = u32(lnd.no.y); var kf = lnd.up.w; if (kf >= 0.0) { kf = max(kf, 1.0); } var o: At; for (var n = 0; n < 4; n++) { let k = rowsAt(kf).a; let A = lva[k * nc + mid]; let th = lra[8u * k + 2u].z; let v = p - A.xy; let ds = dot(v, vec2<f32>(sin(th), cos(th))) / lnd.av.z; o.u = A.w + dot(v, vec2<f32>(-cos(th), sin(th))) / lnd.av.z; o.s = lra[8u * k].x + ds; kf = o.s / 4.0; }
  // far from the axis the rows turn (proc/ground.js's lies), and there the place lies beside the piece of a row and not on its plane
  o.k = kf; let k0 = rowsAt(kf).a; o.c = colAt(k0, o.u); let th = lra[8u * k0 + 2u].z; let T = vec2<f32>(sin(th), cos(th)); let M = lva[k0 * nc + mid].xy; if (max(abs(dot(lva[k0 * nc + o.c].xy - M, T)), abs(dot(lva[k0 * nc + o.c + 1u].xy - M, T))) < 0.02) { return o; }
  for (var n = 0; n < 5; n++) { let k = rowsAt(kf).a; let c = colAt(k, o.u); let A = lva[k * nc + c]; let B = lva[k * nc + c + 1u]; let t2 = lra[8u * k + 2u].z; let W = vec2<f32>(sin(t2), cos(t2)); let e = B.xy - A.xy; let v = p - A.xy; let d = e.x * W.y - e.y * W.x; if (abs(d) < 1e-6) { break; } let t = (v.x * W.y - v.y * W.x) / d; let ds = dot(v - t * e, W) / lnd.av.z; o.u = A.w + t * (B.w - A.w); o.s = lra[8u * k].x + ds; kf = o.s / 4.0; o.c = c; } o.k = kf; return o;
}
fn litNear(kf: f32, P: vec3<f32>, n: vec3<f32>) -> f32 { if (kf < 0.0) { return mix(litAt(ring(0u), P), litOn(n), clamp(-kf / 20.0, 0.0, 1.0)); } let k = u32(kf); return mix(litAt(ring(k), P), litAt(ring(k + 1u), P), fract(kf)); } // litAt between two rows
fn colAt(k: u32, u: f32) -> u32 { let nc = u32(lnd.sg.z); var lo = 0u; var hi = nc - 2u; let up = lva[k * nc + nc - 1u].w > lva[k * nc].w; for (var n = 0; n < 8; n++) { let m = (lo + hi + 1u) >> 1u; let w = lva[k * nc + m].w; if (select(w >= u, w <= u, up)) { lo = m; } else { hi = m - 1u; } if (lo >= hi) { break; } } return lo; }
struct Gr { p: vec3<f32>, n: vec3<f32>, way: f32, share: f32 } // a place on the ground, its normal, its way along the ground from the axis, its share of the wall
fn groundAt(a: At) -> Gr { // the place on the very triangle that draws there: a piece between two rows splits from its first corner in the one to its last one in the other
  let nc = u32(lnd.sg.z); let R2 = rowsAt(a.k); let f = R2.f; let ka = R2.a * nc; let kb = R2.b * nc; var c = 0u; { var hi = nc - 2u; for (var n = 0; n < 8 && c < hi; n++) { let m = (c + hi + 1u) >> 1u; if (mix(lva[ka + m].w, lva[kb + m].w, f) <= a.u) { c = m; } else { hi = m - 1u; } } } // the column between the two rows. Up to build 405 the search began at the first row's column and took six steps at the most. Beside a bridge the road's columns lie more than that apart from row to row, so there all points of a stripe came to lie on one line
  let u0 = lva[ka + c].w; let u1 = lva[ka + c + 1u].w; let v0 = lva[kb + c].w; let v1 = lva[kb + c + 1u].w; let up = a.u <= u0 + f * (v1 - u0); let t = select(clamp((mix(u1, v1, f) - a.u) / max(u1 - u0, 1e-6), 0.0, 1.0 - f), clamp((a.u - mix(u0, v0, f)) / max(v1 - v0, 1e-6), 0.0, f), up);
  let i0 = select(ka + c + 1u, kb + c, up); let w = select(vec3<f32>(t, f, 1.0 - f - t), vec3<f32>(1.0 - f, t, f - t), up); let P = w.x * lva[ka + c].xyz + w.y * lva[kb + c + 1u].xyz + w.z * lva[i0].xyz; let Q = w.x * lqa[ka + c] + w.y * lqa[kb + c + 1u] + w.z * lqa[i0]; return Gr(P, vec3<f32>(Q.xy, sqrt(max(0.0, 1.0 - dot(Q.xy, Q.xy)))), Q.w, Q.z);
}
// ---- The stipple: "Stipple point washes anchored with the ground (rotation too)", with "dense and dark areas", and "tiny lines that provide a slight grass look to the ground" (Tony, Dec 24). Each point belongs to a cell of a grid on the ground, so it never slides. There is a grid for each size of cell, 1 cm to 8 m, each twice the last.
// A point shows where the ground is dark enough for its own number, and where its grid's cells come out at the right size on the screen. So points come and go one by one, and their number a square centimeter of the screen depends on the darkness alone
struct Dot { p: vec4<f32>, q: vec4<f32> } // its place, its radius (m); its tip from there (m), its ink
@group(0) @binding(50) var<storage, read_write> dtw: array<Dot>;
@group(0) @binding(51) var<storage, read> dtr: array<Dot>;
@group(0) @binding(52) var<storage, read_write> dtn: array<atomic<u32>, 5>; // the draw's own numbers: 6 corners a point, 1, 0, 0, 0. All points of a set are one long list of triangles, because a GPU packs few vertices of many small copies
@group(0) @binding(53) var<storage, read> grd: array<vec4<i32>>; // the tiles of 8 by 8 cells that the eye can see (land.js's grids): a tile's first cell, and its grid: its cells are 2 to that power m wide
fn hash3(a: i32, b: i32, c: i32) -> vec4<f32> { var v = vec4<u32>(bitcast<u32>(a), bitcast<u32>(b), bitcast<u32>(c), 77u) * 1664525u + 1013904223u; v.x += v.y * v.w; v.y += v.z * v.x; v.z += v.x * v.y; v.w += v.y * v.z; v = v ^ (v >> vec4<u32>(16u)); v.x += v.y * v.w; v.y += v.z * v.x; v.z += v.x * v.y; v.w += v.y * v.z; return vec4<f32>(v >> vec4<u32>(8u)) / 16777216.0; }
@compute @workgroup_size(1) fn zeroC() { atomicStore(&dtn[0], 0u); atomicStore(&dtn[1], 1u); atomicStore(&dtn[2], 0u); atomicStore(&dtn[3], 0u); atomicStore(&dtn[4], 0u); }
@compute @workgroup_size(8, 8) fn stipC(@builtin(workgroup_id) wi: vec3<u32>, @builtin(local_invocation_id) li: vec3<u32>) { // a thread a cell, a group a tile
  let G = grd[wi.x]; let cx = G.x + i32(li.x); let cy = G.y + i32(li.y); let R = hash3(cx, cy, G.z); let g = exp2(f32(G.z)); let p = (vec2<f32>(f32(cx), f32(cy)) + 0.06 + 0.88 * R.xy) * g; let S = bru.s.x;
  { let v = p - cam.eye.xy; let h = max(lnd.st.w, 0.2); let d = sqrt(dot(v, v) + h * h); let x = log2(lnd.st.y * S * d / cam.eye.w / sqrt(clamp(h / d, 0.10, 1.0)) / g); let F = normalize(lnd.fw.xy); let R2 = vec2<f32>(F.y, -F.x); let wide = abs(dot(lnd.rt.xy, R2)) + abs(dot(lnd.up.xy, R2)); let a = dot(v, F); // a first look, as if the ground were flat: most cells end here
    if (a < -2.0 * g - h * max(0.0, -lnd.fw.z) || d > 135.0 || abs(x) > 1.7 || abs(dot(v, R2)) > (1.25 + max(0.0, lnd.kl.x * sign(dot(v, R2)))) * wide * (max(a, 0.0) + h) + 2.0 * g || R.z > 1.35 * max(0.12, 1.35 - abs(x)) * exp2(-2.0 * x)) { return; } }
  let A = whereAt(p); if (A.k < -198.0) { return; } let Gd = groundAt(A); let P = Gd.p; if (bored(P)) { return; } let c = cam.vp * vec4<f32>(P, 1.0); if (c.w < 0.05 || abs(c.x) > (1.04 + max(0.0, lnd.kl.x * sign(c.x))) * c.w || abs(c.y) > 1.04 * c.w) { return; }
  let v = cam.eye.xyz - P; let d = length(v); let need = lnd.st.y * S * d / cam.eye.w / sqrt(clamp(abs(dot(Gd.n, v)) / d, 0.10, 1.0)); let x = log2(need / g); let part = max(0.0, 1.0 - abs(x)) * exp2(-2.0 * x) * (1.0 - smoothstep(45.0, 130.0, d)); if (part <= 0.0) { return; }
  // how dark the ground is here
  let R2 = rowsAt(A.k); let k = R2.a; let W0 = lra[8u * k]; let W1 = lra[8u * R2.b]; let fr = R2.f; let r = mix(W0, W1, fr); let left = A.u > 0.0; let h = 8u * k + select(5u, 3u, left); let el = lra[h]; let es = lra[h + 1u]; let w = abs(Gd.way);
  let t1 = textureSampleLevel(ltex, lsam, vec2<f32>(A.s, A.u) / vec2<f32>(61.0, 43.0), 0.0); let t2 = textureSampleLevel(ltex, lsam, vec2<f32>(A.s, A.u) / vec2<f32>(11.0, 8.0) + 0.3, 0.0); let clump = 0.45 * t1.r + 0.35 * t2.b + 0.20 * textureSampleLevel(ltex, lsam, vec2<f32>(A.s, A.u) / vec2<f32>(2.7, 2.1) + 0.6, 0.0).r;
  let under = el - vec4<f32>(w); let fall = vec4<f32>(6.0, 9.0, 9.0, 10.0); let wash = es * step(vec4<f32>(0.0), under) * exp(-max(under, vec4<f32>(0.0)) / fall); let deep = max(max(wash.x, wash.y), max(wash.z, wash.w)) * smoothstep(0.02, 0.25, Gd.share + 0.2 * (1.0 - Gd.n.z));
  let bed = abs(A.u - r.y) - r.z; let W0a = lra[8u * k + 2u].w; let W1a = lra[8u * R2.b + 2u].w; let RQ = mix(lra[8u * k + 7u].xy, lra[8u * R2.b + 7u].xy, fr); let rx = (A.u - r.w) * RQ.y; let rh = mix(W0a, W1a, fr) * RQ.y; var gone = abs(rx) - rh; if (gone < 2.0) { gone = roadOff(A.s, rx, rh, RQ.x); } let rd = min(gone, gravelAt(p) / lnd.av.z); if (min(bed, rd) < 0.12 || (min(W0a, W1a) < 0.0 && max(W0a, W1a) > 0.0 && abs(A.u - r.w) < 24.0)) { return; } /* nor where the rock stands upright at a tunnel's end */ /* Tony, 2026-12-26: "No stipple on river or road." The water's edge wanders by a hand */ let sh = shadeOf(litNear(A.k, P, Gd.n), d / cam.eye.w, 0.5); let own = planeShade(P);
  var dark = 0.035 + 0.62 * smoothstep(0.55, 0.82, clump) + 0.75 * deep + 0.55 * exp(-max(bed, 0.0) / 0.45) + 0.40 * exp(-max(rd, 0.0) / 0.30) + 0.40 * sh.on + 0.65 * sh.rim; var grass = smoothstep(0.35, 0.65, clump) * smoothstep(0.75, 0.92, Gd.n.z);
  let wd = wooded(P.xy); let Wn = seasons(); let petal = max(Wn.x * wd.y, 0.55 * Wn.z * wd.x) * smoothstep(0.30, 0.62, t2.r); dark = clamp(max(max(dark, 0.95 * own), max(0.75 * (1.0 - 0.7 * Wn.w) * wd.x * smoothstep(0.30, 0.75, clump), 0.8 * petal)), 0.0, 1.0); let fell = fract(R.w * 7.31) < 1.3 * petal; if (fell) { grass = 0.0; }
  let px = d / cam.eye.w; let len = mix(0.004, 0.030, grass * (1.0 - 0.8 * own)) * (0.6 + 0.8 * R.w); let much = dark * part / (1.0 + len / px / (9.0 * S)); let on = much - R.z; if (on <= 0.0) { return; } let grow = smoothstep(0.0, 0.22, on / max(much, 1e-3)); // a long blade takes the ink of several points
  let i = atomicAdd(&dtn[0], 6u) / 6u; if (i >= u32(lnd.st.z)) { atomicSub(&dtn[0], 6u); return; }
  let a = 6.2831853 * R.x; let rad = clamp((0.0011 + 0.0008 * R.y) / px, 0.95 * S, 2.3 * S) * mix(0.8, 1.25, dark) * px * (0.35 + 0.65 * grow) * select(1.0, 1.7, fell); dtw[i] = Dot(vec4<f32>(P, rad), vec4<f32>(0.35 * len * cos(a), 0.35 * len * sin(a), max(len, 0.8 * rad), (0.55 + 0.40 * dark) * select(1.0, -1.0, fell)));
}
struct DtOut { @builtin(position) p: vec4<f32>, @location(0) @interpolate(linear) q: vec2<f32>, @location(1) @interpolate(flat) k: vec4<f32> }
@vertex fn vsDt(@builtin(vertex_index) vx: u32) -> DtOut { // a point, or a blade of grass from its foot to its tip
  let vi = vx & 3u; let D = dtr[vx >> 2u]; var o: DtOut; let v = cam.eye.xyz - D.p.xyz; let d = length(v); let near = v / d * (0.004 + 0.004 * d); let a = cam.vp * vec4<f32>(D.p.xyz + near, 1.0); let b = cam.vp * vec4<f32>(D.p.xyz + near + D.q.xyz, 1.0); let r = D.p.w * cam.eye.w / d; let A = toPx(a); let g = toPx(b) - A; let l = length(g); let x = select(vec2<f32>(0.0, -1.0), g / l, l > 0.01); let y = vec2<f32>(-x.y, x.x);
  let t = f32(vi & 1u); let side = f32(vi >> 1u) * 2.0 - 1.0; let room = r + 1.0; let q = vec2<f32>(mix(-room, l + room, t), side * room); let P = A + x * q.x + y * q.y; o.p = vec4<f32>(P * vec2<f32>(2.0, -2.0) / bru.v.xy * a.w, a.z, a.w); o.q = q; o.k = vec4<f32>(l, r, D.q.w, 0.0); return o;
}
@fragment fn fsDt(i: DtOut) -> @location(0) vec4<f32> { PX = i.p; let t = clamp(i.q.x / max(i.k.x, 1e-3), 0.0, 1.0); let r = i.k.y * mix(1.0, 0.45, t * step(1.5 * i.k.y, i.k.x)); let e = length(vec2<f32>(i.q.x - clamp(i.q.x, 0.0, i.k.x), i.q.y)); let a = smoothstep(r + 0.6, r - 0.6, e) * abs(i.k.z); if (a < 0.01) { discard; return vec4<f32>(0.0); } let W = seasons(); return vec4<f32>(tone(select(mix(INK, mix(vec3<f32>(0.15, 0.24, 0.13), vec3<f32>(0.25, 0.18, 0.11), max(W.z, W.w)), 0.7 * lnd.fl.w), mix(vec3<f32>(0.93, 0.56, 0.64), vec3<f32>(0.74, 0.40, 0.15), step(W.x, W.z)), i.k.z < 0.0)), a * laidAt(i.p).a); } // under 0: a petal or a leaf that fell from a tree
