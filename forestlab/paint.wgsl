// The forest in brush. It goes after land.wgsl in one module, so it paints with the plane's ink, the land's paper, washes and mist. forestlab/paint.js fills its tables.
// The rules (spec 5.1 and Tony, 2026-12-25): "Make it look like a brush drawn landscape in few strokes.", "Close to the ground, to preserve the white primary, it should be more stipple point with the close geometry on strokes.", "As you go higher more color fades in.",
// "yeah like the game. The stipple grasses, the shaded sands." So wood is ink on white paper, leaves and blossom are a few dabs with a hint of their color, and the color comes with the height, by the land's own rule (lnd.fl.w).
// The tables at the bindings 60 to 68 come from the growth on the CPU (forestlab/store.js). The painter only reads them. The draws: the far trees, each a crown and a trunk. The lines of the trees ahead, each limb one stroke. Their dabs.
struct Wood { m: vec4<f32> } // the crowns' map: its corner (m), 1 over its size, 1 where there is one
@group(0) @binding(60) var<uniform> wdu: Wood;
@group(0) @binding(61) var<storage, read> wpn: array<vec4<f32>>; // 2 a point of a line: its place and its radius (m); its way along its stroke (m), the stroke's length (under 0 at its last point, 0: no line), 8 times what it is and its kind, its seed
@group(0) @binding(62) var<storage, read> wpg: array<vec4<f32>>; // the pages to draw, far ones first: the first of 32 lines, or of 16 dabs; how far their pass has grown (0 to 1); how much of it the next pass has taken over; the bark's detail
@group(0) @binding(63) var<storage, read> wtr: array<vec4<f32>>; // 3 a tree: its foot and its height; its crown's radius, its trunk's, its kind, its seed; its lean (m a m), where its crown begins, how open it stands
@group(0) @binding(64) var<storage, read> wsp: array<vec2<f32>>; // the far trees to draw, far ones first: the tree, and how much of it shows
@group(0) @binding(65) var<storage, read> wdb: array<vec4<f32>>; // 2 a dab: its place and its size (m); its seed, how high it sits in the crown (0 to 1), its kind, 0
@group(0) @binding(66) var wat: texture_2d<f32>; // the dabs' shapes
@group(0) @binding(67) var wmp: texture_2d<f32>; // the crowns from above: shade, fallen blossom
@group(0) @binding(68) var wsm: sampler;
const HINT = 0.20; // how much of its color a crown keeps near the ground
const MISTAT = 14.0; // m past which the mist starts among trees
fn wooded(p: vec2<f32>) -> vec2<f32> { let q = (p - wdu.m.xy) * wdu.m.z; if (wdu.m.w < 0.5 || min(q.x, q.y) <= 0.0 || max(q.x, q.y) >= 1.0) { return vec2<f32>(0.0); } let e = min(min(q.x, q.y), min(1.0 - q.x, 1.0 - q.y)); return textureSampleLevel(wmp, wsm, q, 0.0).rg * smoothstep(0.0, 0.08, e); }
// How much of a stroke of the river or the road, at the place P, shows past the crowns that stand near the eye (0: none). A crown is an ellipsoid from its first limb to its top, as forestlab/woods.js's cover has it, and as thick as its leaves of the season, so bare crowns hide nothing. It asks the trees and not their paint: on Tony's phone the time is out before the crowns nearby get theirs
@group(0) @binding(74) var<storage, read> whd: array<vec4<f32>>; // paint.js's hides: how many crowns; then 2 a crown, near ones first: its middle and 1 over its radius; 1 over its half height, how thick it is (1 a m)
fn crowned(P: vec3<f32>) -> f32 {
  let e = cam.eye.xyz; let v = P - e; let l = length(v); let n = u32(whd[0].x); var t = 0.0;
  for (var i = 0u; i < n; i++) { let A = whd[2u * i + 1u]; let B = whd[2u * i + 2u]; let k = vec3<f32>(A.w, A.w, B.x); let o = (e - A.xyz) * k; let d = v * k; let a = dot(d, d); let b = dot(o, d); let D = b * b - a * (dot(o, o) - 1.0); if (D <= 0.0) { continue; } let r = sqrt(D); t += max(0.0, min(1.0, (r - b) / a) - max(0.0, (-b - r) / a)) * l * B.y; if (t > 0.6) { return 0.0; } }
  return 1.0 - smoothstep(0.12, 0.60, t);
}
const BROWN = vec3<f32>(0.135, 0.105, 0.085);
// A crown's color goes with the season (land.wgsl's seasons): cherry blossom, then green, then the reds and the golds, then bare twigs. Tony's kinds: cherry, elm, birch, oak. The colors of the last three seasons are Claude's pick
fn hint(kind: i32, W: vec4<f32>) -> vec3<f32> {
  if (kind == 0) { return W.x * P_ROSE + W.y * (0.85 * P_GREEN + 0.05 * P_RUST) + W.z * (0.75 * P_RUST + 0.40 * P_ROSE); }
  if (kind == 1) { return W.x * (0.75 * P_GREEN + 0.10 * P_OCHRE) + W.y * (1.05 * P_GREEN + 0.08 * P_OCHRE) + W.z * (0.95 * P_OCHRE + 0.12 * P_GREEN); }
  if (kind == 2) { return W.x * (0.45 * P_GREEN + 0.55 * P_OCHRE) + W.y * (0.75 * P_GREEN + 0.35 * P_OCHRE) + W.z * 1.20 * P_OCHRE; }
  return W.x * (0.65 * P_GREEN + 0.30 * P_RUST) + W.y * (0.95 * P_GREEN + 0.22 * P_RUST) + W.z * (0.80 * P_RUST + 0.35 * P_OCHRE) + W.w * 0.80 * P_RUST;
}
fn leaves(kind: i32, W: vec4<f32>) -> f32 { return dot(W, vec4<f32>(1.0, 1.0, 0.82, select(0.03, 0.20, kind == 3))); } // how many of its leaves a crown has. An oak keeps some dry ones in winter
fn tint(kind: i32, W: vec4<f32>) -> vec3<f32> { return hint(kind, W) * mix(HINT * dot(W, vec4<f32>(select(1.0, 1.7, kind == 0), 1.0, 1.5, 1.0)), 1.0, smoothstep(0.0, 0.7, lnd.fl.w)); } // a hint of its color near the ground, all of it from high up
fn leafy(tin: vec3<f32>, much: f32, grey: f32) -> vec3<f32> { return WHITE * exp(-nightly(much * tin + grey * mix(1.0, 0.45, lnd.fl.w) * P_GREY)); } // the paint of a crown: tin its color now (tint)
fn mistOf(w: vec3<f32>) -> vec2<f32> { return mistAt(w, lnd.fl.x, 0.5, 1.0); }

// ---- Pass 0: "a fading in blob and a strike"
// On Tony's phone these trees took 11 to 18 ms of a picture of 18 to 29 (lab 4, 2026-12-26): each was one box round its crown and its trunk, more than half of it empty, at the full size. So now a tree is two tight shapes.
// Its crown is a wash, and paint is soft: the crowns paint in a picture of their own at half the size (paint.js's sheet), as the land's washes do, and fsPt lays it over the land. Its trunk is ink, so it stays at the full size: a strip along it, after the crowns.
// A crown that stands before a trunk still hides it: beside the crowns' paint their picture keeps how near the nearest crown stands (nearOf).
struct Far { P: vec2<f32>, foot: vec2<f32>, top: vec2<f32>, r: vec2<f32>, c: vec4<f32>, k: vec4<f32>, m: vec2<f32>, d: f32, on: bool } // a far tree on the screen (px): its crown's middle, from there its trunk's foot and its top, the crown's half width and half height; the middle's place; its kind, its seed, its trunk's half width; its mist; how far it stands (m)
fn farOf(e: vec2<f32>) -> Far {
  let t = 3u * u32(e.x); let A = wtr[t]; let B = wtr[t + 1u]; let L = wtr[t + 2u]; let S = bru.s.x; let zc = 0.5 * (L.z + A.w); let mid = A.xyz + vec3<f32>(L.xy * zc, zc); let v = cam.eye.xyz - mid; let d = length(v); let near = v / d * min(B.x, 0.4 * d); let c = cam.vp * vec4<f32>(mid + near, 1.0); let f = cam.vp * vec4<f32>(A.xyz, 1.0); let tp = cam.vp * vec4<f32>(A.xyz + vec3<f32>(L.xy * A.w, A.w), 1.0);
  let P = toPx(c); let Fp = toPx(f) - P; let F = cam.eye.w / d; let down = abs(v.z) / d; let rx = max(B.x * F, 1.6 * S); let ry = max(max(0.5 * (A.w - L.z) * sqrt(max(0.0, 1.0 - down * down)) * F, B.x * down * F), 1.6 * S); return Far(P, Fp, mix(Fp, toPx(tp) - P, 0.86), vec2<f32>(rx, ry), c, vec4<f32>(B.z, B.w, B.y * F, 0.0), mistOf(mid), d, min(c.w, min(f.w, tp.w)) >= 0.5);
}
fn nearOf(d: f32) -> f32 { return clamp(1.0 - log2(max(d, 8.0) / 8.0) / 6.0, 0.01, 1.0); } // 1 at 8 m, 0.01 at 490 m and more. 0: no crown
fn farAt(n: f32) -> f32 { return 8.0 * exp2(6.0 * (1.0 - n)); } // and back
struct BlOut { @builtin(position) p: vec4<f32>, @location(0) @interpolate(linear) e: vec2<f32>, @location(1) @interpolate(flat) r: vec4<f32>, @location(2) @interpolate(flat) k: vec4<f32>, @location(3) @interpolate(flat) l: vec3<f32>, @location(4) @interpolate(flat) t: vec4<f32> }
struct BlTo { @location(0) c: vec4<f32>, @location(1) d: vec4<f32> }
const RIM = array<vec2<f32>, 8>(vec2<f32>(-0.4142, -1.0), vec2<f32>(0.4142, -1.0), vec2<f32>(-1.0, -0.4142), vec2<f32>(1.0, -0.4142), vec2<f32>(-1.0, 0.4142), vec2<f32>(1.0, 0.4142), vec2<f32>(-0.4142, 1.0), vec2<f32>(0.4142, 1.0)); // the corners round a circle of 1, as a strip
@vertex fn vsBl(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> BlOut {
  let e = wsp[ii]; let much = fract(e.x) / 0.998; var o: BlOut; o.p = vec4<f32>(2.0, 2.0, 2.0, 1.0); if (much < 0.01) { return o; } let T = farOf(e); if (!T.on) { return o; } let q = 1.25 * RIM[vi]; // behind its number: how much of the blob is there (paint.js's crowns)
  o.p = vec4<f32>((T.P + q * T.r) * vec2<f32>(2.0, -2.0) / bru.v.xy * T.c.w, T.c.z, T.c.w); o.e = q; o.r = vec4<f32>(T.r, smoothstep(0.0, 1.0, much) * (1.0 - 0.48 * T.m.y) * stays(T.m.y), nearOf(T.d)); if (o.r.z < 0.004) { o.p = vec4<f32>(2.0, 2.0, 2.0, 1.0); return o; } o.k = vec4<f32>(T.k.xy, T.m); o.l = skyLow(vec3<f32>(lnd.fw.xy, 0.0)); let W = seasons(); o.t = vec4<f32>(tint(i32(T.k.x), W), leaves(i32(T.k.x), W)); return o; // t: the crown's color now, and how many of its leaves are there
}
@fragment fn fsBl(i: BlOut) -> BlTo { let c = blobOf(i); return BlTo(vec4<f32>(tone(c.rgb), c.a), vec4<f32>(i.r.w)); }
fn blobOf(i: BlOut) -> vec4<f32> { // the blob: one wash, dark along its wet edge and toward its foot
  let S = bru.s.x; let sd = i.k.y; let e = i.e; let at = vec2<f32>(fract(sd * 0.00137), fract(sd * 0.0091)); let T = textureSampleLevel(ltex, lsam, at + e * 0.19, 1.0); let U = textureSampleLevel(ltex, lsam, at.yx + e * 0.47, 1.0); let big = smoothstep(36.0 * S, 130.0 * S, i.r.x); let V = textureSampleLevel(ltex, lsam, at + e * 1.15, 0.0); let n = mix(0.6 * T.r + 0.4 * U.b, 0.36 * T.r + 0.30 * U.b + 0.34 * V.g, big); let l = length(e); // big: a crown nearby is a loose wash with a torn edge and light places in it, and no dark line round it
  let edge = 0.98 + 1.5 * (n - 0.5) - l - 1.2 * smoothstep(1.10, 1.25, l); let soft = max(0.16 * big, clamp(1.6 * max(S, 0.6 * lnd.av.w) / min(i.r.x, i.r.y), 0.02, 0.7)); let in0 = smoothstep(-0.5 * soft, 0.5 * soft, edge); if (in0 <= 0.0) { discard; return vec4<f32>(0.0); }
  let rim = in0 * smoothstep(0.17, 0.02, edge) * smoothstep(6.0 * S, 16.0 * S, i.r.x) * (1.0 - 0.8 * big); let low = smoothstep(-0.2, 0.9, e.y + 1.4 * (U.r - 0.5)); var c = leafy(i.t.xyz, 0.95 * (0.6 + 0.8 * T.b), 0.16 + 0.42 * low + 0.35 * rim); var a = in0 * (0.34 + 0.30 * low + 0.42 * rim) * mix(1.0, 0.45 + 0.85 * smoothstep(0.34, 0.62, 0.5 * V.b + 0.5 * U.g), big);
  if (i.t.w < 0.75) { let bare = smoothstep(0.75, 0.25, i.t.w); let f = vec2<f32>(e.x, 0.95 - e.y); let tw = smoothstep(0.50, 0.66, textureSampleLevel(ltex, lsam, at + vec2<f32>(atan2(f.x, f.y) * 3.1, length(f) * 0.16), 0.0).b); a = in0 * mix(a, (0.07 + 0.36 * tw * smoothstep(1.05, 0.30, l)) * (1.0 - 0.85 * big), bare); c = mix(c, WHITE * exp(-nightly((0.35 + 0.95 * tw) * vec3<f32>(0.80, 0.86, 0.92) + 0.6 * i.t.w * i.t.xyz)), bare); } // winter: a haze of twigs that fan out from the trunk
  c = veil(c, i.k.zw, i.l); return vec4<f32>(c, min(a * (1.0 + 0.35 * lnd.av.y), 0.96) * i.r.z);
}
@group(0) @binding(69) var wfar: texture_2d<f32>; // the crowns' own picture: their paint, and in its alpha how much of the land they hide
@group(0) @binding(70) var wfnr: texture_2d<f32>; // how near the nearest crown stands there (nearOf)
@group(0) @binding(72) var wfa0: texture_2d<f32>; // and the same two of the crowns' picture before it, which goes over into the new one in a few pictures
@group(0) @binding(73) var wfn0: texture_2d<f32>;
struct PtOut { @builtin(position) p: vec4<f32>, @location(0) a: vec4<f32>, @location(1) b: vec4<f32>, @location(2) d: vec3<f32>, @location(3) g: vec2<f32> } // the way through a px in the clip space of the crowns' picture, and in that of the one before it; that way in the world, and how far the eye has moved along it since each of them. All go evenly over the screen, so the three corners bring them (build 344)
@vertex fn vsPt(@builtin(vertex_index) vi: u32) -> PtOut { let q = vec2<f32>(f32(vi & 1u) * 4.0 - 1.0, f32(vi >> 1u) * 4.0 - 1.0); let d = lnd.fw.xyz + q.x * lnd.rt.xyz + q.y * lnd.up.xyz; return PtOut(vec4<f32>(q, 0.5, 1.0), wpt[3] + q.x * wpt[1] + q.y * wpt[2], wpt[8] + q.x * wpt[6] + q.y * wpt[7], d, vec2<f32>(dot(d, wpt[4].yzw), dot(d, wpt[9].yzw))); } // over the land and the sky in their own picture (land.js's wash), so the plane is in front of it
// The crowns' own picture stays for some pictures while time is short, and each crown goes along with its own trunk: the place of a crown in it follows from how far off that crown stands. Up to brush game 3 all of them went along as if they stood 70 m off. So the near ones slid off their trunks and jumped back with each new picture
@group(0) @binding(71) var<uniform> wpt: array<vec4<f32>, 10>; // for the newest crowns' picture, and then for the one before it: the eye in the clip space of the picture that the crowns were painted for, and there 1 m on to the right, up and ahead (as this picture has them: lnd.rt, lnd.up, lnd.fw); 1 (-1: the crowns' picture is new in this picture; in the one before it: how far the new one has come in, 0 to 1), and the eye's way since then (m) (paint.js's laid)
struct Ray { a: vec4<f32>, l: f32, go: f32, uv: vec2<f32> } // the way through a px, in that clip space; 1 over the length of its vector; how far the eye has moved along it (m); its place in the picture (0 to 1 each way)
fn rayAt(uv: vec2<f32>, k: u32) -> Ray { let q = uv * vec2<f32>(2.0, -2.0) + vec2<f32>(-1.0, 1.0); let d = lnd.fw.xyz + q.x * lnd.rt.xyz + q.y * lnd.up.xyz; let l = 1.0 / length(d); return Ray(wpt[k + 3u] + q.x * wpt[k + 1u] + q.y * wpt[k + 2u], l, dot(d, wpt[k + 4u].yzw) * l, uv); }
fn oldAt(r: Ray, d: f32, k: u32) -> vec2<f32> { let c = wpt[k] + r.a * (max(d, 1.0) * r.l); return c.xy / max(c.w, 1e-3) * vec2<f32>(0.5, -0.5) + 0.5; } // where the point d m off on that way lies in the crowns' picture
fn nearAt(t: texture_2d<f32>, uv: vec2<f32>) -> f32 { let s = vec2<f32>(textureDimensions(t)); return textureLoad(t, vec2<i32>(clamp(uv * s, vec2<f32>(0.0), s - 1.0)), 0).r; }
@fragment fn fsPt(i: PtOut) -> @location(0) vec4<f32> {
  let uv = i.p.xy / ceil(bru.v.xy / lnd.av.w); let l = 1.0 / length(i.d); var c: vec4<f32>; if (wpt[4].x < 0.0) { c = textureSampleLevel(wfar, wsm, uv, 0.0); } else { c = textureSampleLevel(wfar, wsm, crownAt(wfnr, Ray(i.a, l, i.g.x * l, uv), 0u), 0.0); } // under 0: new in this picture
  if (wpt[9].x < 1.0) { c = mix(textureSampleLevel(wfa0, wsm, crownAt(wfn0, Ray(i.b, l, i.g.y * l, uv), 5u), 0.0), c, wpt[9].x); } return c;
}
fn crownAt(t: texture_2d<f32>, r: Ray, k: u32) -> vec2<f32> { // the place in the crowns' picture of what shows on the way r: first as if a near crown stood there, then as far off as the crown that is there
  let a = nearAt(t, oldAt(r, 30.0, k)); let d = select(150.0, farAt(a), a > 0.0); let b = nearAt(t, oldAt(r, d - r.go, k)); return oldAt(r, select(d, farAt(b), b > 0.0) - r.go, k);
}
struct StOut { @builtin(position) p: vec4<f32>, @location(0) @interpolate(linear) q: vec4<f32>, @location(1) @interpolate(flat) c: vec4<f32>, @location(2) @interpolate(flat) k: vec4<f32>, @location(3) @interpolate(flat) i: vec3<f32>, @location(4) @interpolate(flat) l: vec3<f32>, @location(5) @interpolate(linear) at: vec2<f32> } // at: its place in the crowns' picture
@vertex fn vsSt(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> StOut { var o = strikeAt(vi, ii); let uv = o.p.xy / o.p.w * vec2<f32>(0.5, -0.5) + 0.5; o.at = select(oldAt(rayAt(uv, 0u), farAt(o.c.w), 0u), uv, wpt[4].x < 0.0); return o; }
@vertex fn vsS1(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> StOut { return strikeAt(vi, ii); } // for the small viewport, which has no crowns' picture
fn strikeAt(vi: u32, ii: u32) -> StOut { // the strike: the trunk in one pull of the brush, up from the foot
  let e = wsp[ii]; var o: StOut; o.p = vec4<f32>(2.0, 2.0, 2.0, 1.0); if (e.y < 0.01) { return o; } let T = farOf(e); if (!T.on) { return o; } let S = bru.s.x; let ab = T.top - T.foot; let l = max(length(ab), 1e-3); let x = ab / l; let up = f32(vi >> 1u); let y = (f32(vi & 1u) * 2.0 - 1.0) * (max(T.k.z * mix(2.5, 0.3, up), 0.55 * S) + 0.6 * S + 0.8); /* its foot spreads into two roots (strikeOf) */ let q = T.foot + ab * up + vec2<f32>(-x.y, x.x) * y;
  let low = skyLow(vec3<f32>(lnd.fw.xy, 0.0)); o.p = vec4<f32>((T.P + q) * vec2<f32>(2.0, -2.0) / bru.v.xy * T.c.w, T.c.z, T.c.w); o.q = vec4<f32>(l * up, y, q / T.r); o.c = vec4<f32>(l, T.k.z, e.y * (1.0 - 0.48 * T.m.y) * stays(T.m.y), nearOf(1.02 * T.d)); o.k = vec4<f32>(T.k.xy, T.m); o.i = veil(BROWN, T.m, low); o.l = low; return o;
}
@fragment fn fsSt(i: StOut) -> @location(0) vec4<f32> {
  let K = strikeOf(i); var st = K.a; if (st <= 0.0) { discard; return vec4<f32>(0.0); } let at = i.at; let nr = nearAt(wfnr, at); if (nr > i.c.w && i.c.y < 14.0 * bru.s.x) { let all = 1.0 - textureSampleLevel(wfar, wsm, at, 0.0).a; st *= mix(1.0, mix(max(all, 0.45), all, clamp((nr - i.c.w) * 9.0, 0.0, 1.0)), smoothstep(14.0 * bru.s.x, 7.0 * bru.s.x, i.c.y)); } // behind a crown: just behind the nearest one half of it shows, far behind it what all of them let through
  return vec4<f32>(tone(K.rgb), st);
}
fn strikeOf(i: StOut) -> vec4<f32> { // the pull of the brush: its ink and how much of it lies there
  let S = bru.s.x; let kind = i32(i.k.x); let sd = i.k.y; let u = i.q.x; let un = u / i.c.x; let foot = exp(-max(u, 0.0) / max(1.2 * i.c.y, S)); let h = max(i.c.y * (1.0 - 0.7 * un) * (1.0 + 0.95 * foot), 0.55 * S); if (abs(i.q.y) > h + 0.6 * S + 0.6) { return vec4<f32>(0.0); } // (beside its ink)
  let y = i.q.y + 1.2 * S * (tex(u * 0.35 / S, sd) - 0.5); let vee = smoothstep(0.0, 1.0, (0.62 * h - 0.55 * u - abs(y)) / 1.2) * smoothstep(1.6 * S, 3.0 * S, i.c.y); let br = tex(u * 0.035 / S + sd, y / h * 4.0);
  let st = smoothstep(h + 0.6, h - 0.6, abs(y)) * smoothstep(0.95 * un * un - 0.25, 0.95 * un * un + 0.15, br) * min(1.0, i.c.y / (0.30 * S)) * mix(1.0, 0.45, smoothstep(0.1, 0.5, 0.98 - length(i.q.zw))) * i.c.z * (1.0 - vee); /* vee: the paper between its roots */ if (st < 0.006) { return vec4<f32>(0.0); }
  let opened = smoothstep(select(2.6, 1.4, kind == 2) * S, select(6.0, 3.6, kind == 2) * S, h); if (opened <= 0.0) { return vec4<f32>(i.i, st); } let skin = smoothstep(0.9 * S + 0.7, 0.9 * S - 0.7, h - abs(y)); return vec4<f32>(mix(i.i, veil(WHITE * exp(-nightly(select(0.34, 0.06, kind == 2) * (0.4 + 1.2 * br * step(y, 0.0)) * P_GREY)), i.k.zw, i.l), opened * (1.0 - skin)), st);
}

// ---- Passes 1 to 4: the lines. A stroke is a smooth curve through its points, as wide as the wood there. It draws itself from its root to its tip as its pass comes in. Thin wood is a pull of ink. As it comes near, the stroke opens: two lines with white paper between them, then the bark
struct LmOut {
  @builtin(position) p: vec4<f32>,
  @location(0) @interpolate(linear) y: vec2<f32>, // px across the stroke, its half width there (px)
  @location(1) u: vec4<f32>,                      // the way along the stroke (m), the wood's radius (m), the eye's way round it (turns), the height over the foot
  @location(2) m: vec2<f32>,                      // the mist
  @location(3) @interpolate(flat) k: vec4<f32>,   // what it is, its kind, its seed, one over the stroke's length (1/m)
  @location(4) @interpolate(flat) g: vec4<f32>,   // how far it has grown, the bark's detail, the side of the light (-1 to 1), how thin it is (1: as wide as it draws)
  @location(5) b: f32,                            // how much of it shows past the crowns that stand before it
  @location(6) c: vec3<f32>,                      // its ink in the mist
  @location(7) n: vec3<f32>,                      // and as it shows with no fire near (draw.wgsl's byDay)
  @location(8) @interpolate(flat) s: vec3<f32>,   // the sky behind it
  @location(9) @interpolate(flat) w: vec3<f32>,   // its hairs' measure, from which half width on it opens (px), and one over how much more it takes until it stands open
}
@vertex fn vsLm(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> LmOut {
  var o: LmOut; o.p = vec4<f32>(2.0, 2.0, 2.0, 1.0); let pg = wpg[ii]; let i = 2u * (u32(pg.x) + vi / 6u); let c = vi % 6u; let Q = wpn[i + 1u]; if (Q.y <= 0.0) { return o; } let A = wpn[i]; let B = wpn[i + 2u]; let R = wpn[i + 3u]; let S = bru.s.x;
  let ca = cam.vp * vec4<f32>(A.xyz, 1.0); let cb = cam.vp * vec4<f32>(B.xyz, 1.0); if (min(ca.w, cb.w) < 0.12) { return o; } let ab = B.xyz - A.xyz; var ta = ab; var tb = ab; if (Q.x > 0.0) { ta = 0.5 * (B.xyz - wpn[i - 2u].xyz); } if (R.y > 0.0) { tb = 0.5 * (wpn[i + 4u].xyz - A.xyz); }
  let t = f32(c >> 1u) * 0.5; let side = f32(c & 1u) * 2.0 - 1.0; let t2 = t * t; let t3 = t2 * t; let P = (2.0 * t3 - 3.0 * t2 + 1.0) * A.xyz + (t3 - 2.0 * t2 + t) * ta + (3.0 * t2 - 2.0 * t3) * B.xyz + (t3 - t2) * tb; let dq = (6.0 * t2 - 6.0 * t) * (A.xyz - B.xyz) + (3.0 * t2 - 4.0 * t + 1.0) * ta + (3.0 * t2 - 2.0 * t) * tb;
  let v = cam.eye.xyz - P; let d = length(v); let q = cam.vp * vec4<f32>(P, 1.0); let q1 = cam.vp * vec4<f32>(P + 0.02 * d * normalize(dq), 1.0); let g = toPx(q1) - toPx(q); let l = length(g); let x = select(vec2<f32>(0.0, -1.0), g / max(l, 1e-4), l > 0.02); let y = vec2<f32>(-x.y, x.x);
  let what = floor(Q.z / 8.0); let kind = Q.z - 8.0 * what; let r = mix(A.w, B.w, t); let u = mix(Q.x, abs(R.x), t); let len = Q.y; let trunk = what < 0.5; let gone = pg.y * len * 1.02; let tip = select(clamp((gone - u) / (0.30 * len + 0.05), 0.0, 1.0), 1.0, trunk); let w = r * cam.eye.w / d; let least = 0.62 * S; let h = max(w, least) * sqrt(tip); let room = h + 1.2 * S;
  o.p = vec4<f32>((toPx(q) + y * side * room) * vec2<f32>(2.0, -2.0) / bru.v.xy * q.w, q.z, q.w); o.y = vec2<f32>(side * room, h); let out = normalize(vec3<f32>(v.xy, 0.001)); let ax = normalize(dq); let ref0 = normalize(cross(ax, select(vec3<f32>(0.0, 0.0, 1.0), vec3<f32>(1.0, 0.0, 0.0), abs(ax.z) > 0.8))); let ref1 = cross(ax, ref0); let vn = v / d; o.u = vec4<f32>(u, r, atan2(dot(vn, ref1), dot(vn, ref0)) / 6.2831853, select(9.0, select(u - 0.06, 1.71 * u - 0.30, u < 0.3333), trunk));
  let across = normalize(cross(vn, ax)); let sy = sign(dot(toPx(cam.vp * vec4<f32>(P + across * 0.02 * d, 1.0)) - toPx(q), y)); o.m = mistOf(P); o.s = skyLow(vec3<f32>(lnd.fw.xy, 0.0)); o.c = veil(BROWN, o.m, o.s); o.n = byDay(o.c, bru.s.w); o.k = vec4<f32>(what, kind, Q.w, 1.0 / max(len, 1e-4)); { let birch = kind == 2.0; let thin = select(3.4, 2.0, birch) * S; o.w = vec3<f32>(0.03 * exp2(round(log2(max(h / max(r, 1e-4), 1.0)))) / S, select(thin, 1e9, what == 3.0), 1.0 / (select(8.0, 5.0, birch) * S - thin)); } /* (a root is a pull of ink, however near) */ o.b = 1.0; { let c = o.p.xy / o.p.w * vec2<f32>(0.5, -0.5) + 0.5; if (all(abs(c - 0.5) < vec2<f32>(0.6))) { let ray = rayAt(c, 0u); let n = nearOf(d); let at = select(oldAt(ray, d, 0u), ray.uv, wpt[4].x < 0.0); o.b = 1.0 - 0.75 * textureSampleLevel(wfar, wsm, at, 0.0).a * clamp((nearAt(wfnr, at) - n) * 9.0, 0.0, 1.0); } } // a near crown's wash lies over the trunks and the limbs behind it
  o.g = vec4<f32>(select(1.0, smoothstep(0.0, 0.6, pg.y), trunk), pg.w, clamp(1.6 * sy * dot(across, vec3<f32>(normalize(lnd.sun.xy + vec2<f32>(1e-6, 0.0)), 0.25)), -1.0, 1.0), min(1.0, w / least)); return o;
}
struct Mk { f: vec2<f32>, h: vec4<f32> }
fn cellOf(a: f32, u: f32, n: f32, c: f32, sd: f32) -> Mk { let q = vec2<f32>(a * n, u / c); let i = floor(q); let w = i.x - n * floor(i.x / n); return Mk(q - i - 0.5, hash3(i32(w), i32(i.y), i32(sd) + i32(n))); } // the bark's marks: n places round the trunk, one each c m along it
fn cut(a: f32, u: f32, r: f32, n: f32, c: f32, sd: f32, half: f32, px: f32, fill: f32) -> f32 { // a short pull of ink across the trunk
  let M = cellOf(a, u + min(0.4 * c, 0.02) * sin(6.2831853 * a * 3.0), n, c, sd); if (M.h.w > fill) { return 0.0; } let w = 6.2831853 * r / n; let L = w * (0.18 + 0.30 * M.h.x); let x = (M.f.x + 0.3 * (M.h.y - 0.5)) * w / L; let y = (M.f.y + 0.6 * (M.h.z - 0.5)) * c + 0.25 * half * sin(9.0 * x); let t = half * (0.5 + M.h.y) * sqrt(max(0.0, 1.0 - x * x)); return smoothstep(t + 0.6 * px, t - 0.6 * px, abs(y)) * min(1.0, 1.6 * t / px);
}
fn crack(a: f32, u: f32, r: f32, n: f32, c: f32, sd: f32, half: f32, px: f32, fill: f32, turn: f32) -> f32 { // a pull along it
  let b = a + turn * u + 0.013 * sin(u * 6.0 + 9.0 * a) + 0.004 * sin(u * 15.0); let M = cellOf(b, u + c * hash1(floor((b - floor(b)) * n) * 3.7 + sd), n, c, sd); if (M.h.w > fill) { return 0.0; } let w = 6.2831853 * r / n; let y = M.f.y / (0.26 + 0.22 * M.h.x); let x = (M.f.x + 0.35 * (M.h.y - 0.5)) * w; let t = half * (0.5 + M.h.z) * sqrt(max(0.0, 1.0 - y * y)); return smoothstep(t + 0.6 * px, t - 0.6 * px, abs(x)) * min(1.0, 1.6 * t / px);
}
fn soft01(x: f32) -> f32 { let t = clamp(x, 0.0, 1.0); return t * t * (3.0 - 2.0 * t); } // smoothstep over a way that is known: no division
@fragment fn fsLm(i: LmOut) -> @location(0) vec4<f32> { // build 362: what is one number for the stroke or for the picture comes from its corners, and a pixel works out only what can show in it: the edge lines at the edge, the moss and the dry streaks at the foot, and the angle round the trunk where there is bark
  let S = bru.s.x; let h = i.y.y; if (h < 0.05) { discard; return vec4<f32>(0.0); } if (abs(i.y.x) > h + 0.7 + min(0.175 * h, 1.2 * S)) { discard; return vec4<f32>(0.0); } let what = i32(i.k.x); let sd = i.k.z; let u = i.u.x; let y = i.y.x + (tex(u * 21.0 + sd, sd * 1.7) - 0.5) * min(0.35 * h, 2.4 * S); // the hand's slow drift
  let e = h - abs(y); var a = soft01((e + 0.7) * 0.7142857); if (a < 0.004) { discard; return vec4<f32>(0.0); } let br = hairs(u * i.w.x, y, h, sd); let un = clamp(u * i.k.w, 0.0, 1.0); // e: px in from its edge
  let dry = select(0.02 + 0.34 * un * un, 0.10 + 0.25 * un, what == 2) + 0.25 * i.m.x; let pull = soft01(((br - 0.5) * 1.8 + 0.71 - dry) * 3.125); let wide = soft01((h - i.w.y) * i.w.z); // one pull of the brush: full at its root, dry toward its tip
  if (wide <= 0.0) { let k = a * pull * i.g.w * select(0.94, 0.80, what > 2) * i.g.x; if (k < 0.02) { discard; return vec4<f32>(0.0); } return vec4<f32>(litBy(i.n, i.c, bru.s.w), k * i.b); }
  let kind = i32(i.k.y); let r = i.u.y; let px = max(r, 1e-4) / h; let v = clamp(y / h, -1.0, 1.0); let lit = v * i.g.z; let foreshort = sqrt(max(0.0, 1.0 - v * v));
  var line = 0.0; if (e < 5.1 * S + 0.7) { let dark = lit < 0.0; let wl = select(1.25, 2.5, dark) * S * (0.55 + 0.9 * tex(u * 13.0 + 7.0 * sd, select(3.0, 9.0, dark))) * mix(1.0, 1.35, smoothstep(10.0 * S, 60.0 * S, h)); line = soft01((wl + 0.7 - e) * 0.7142857) * select(soft01((tex(u * 9.0 + sd * 3.0, 51.0) - 0.30) * 8.333333), 1.0, dark); } // its two lines. The one toward the light leaves off in places
  // the shade: one dry pull of thin ink down the side away from the light, and the ring of dark at the foot
  let sw = soft01((-0.05 - lit - 0.55 * (br - 0.5)) * 1.754386) * (1.0 - 0.65 * soft01((tex(u * 5.0 + sd, v * 9.0 + 77.0) - 0.30) * 3.125)); var grey = 0.0; var bark = 0.0; let det = smoothstep(9.0 * S, 26.0 * S, h) * i.g.y;
  // the bark: a few pulls of the brush on the trunk alone. Tony, 2026-12-26: "The tree bark detail has a lot more lines than really needed." Up to brush game 7 each kind had two nets of fine marks, on its limbs too: some 60 on a meter of trunk. Now it is 2 to 8
  let on = det > 0.01 && what == 0 && foreshort > 0.10; let mossy = det > 0.0 && u < 1.1 && lit < 0.1 && (what == 0 || what == 3); var at = 0.0; if (on || mossy) { at = i.u.z + asin(v) / 6.2831853; }
  if (kind == 0) { grey = 0.11 + 0.50 * sw; if (on) { bark = cut(at, u, r, 3.0, 0.36, sd, 0.0105, px, 0.72); } } // cherry: a smooth dark skin with a line across here and there
  else if (kind == 1) { grey = 0.05 + 0.44 * sw; if (on) { bark = crack(at, u, r, 3.0, 1.05, sd, 0.0125, px, 0.75, 0.09); } } // elm: long ridges that lean
  else if (kind == 2) { grey = 0.26 * sw; if (what == 0) { grey += 0.30 * smoothstep(0.7, 0.0, u); } if (on) { bark = max(cut(at, u, r, 2.0, 0.62, sd + 9.0, 0.030, px, 0.70), cut(at, u, r, 3.0, 0.40, sd, 0.0080, px, 0.55)); } } // birch: white, with the scars of old limbs and a few short black lines
  else if (kind == 3) { grey = 0.07 + 0.50 * sw; if (on) { bark = crack(at, u, r, 4.0, 0.95, sd, 0.0155, px, 0.72, 0.0); } } // oak: deep furrows
  else { grey = 0.03 + 0.40 * sw; if (on) { bark = crack(at, u, r, 3.0, 1.60, sd, 0.0085, px, 0.70, 0.02); } } // dead wood: bare and pale, with long cracks
  if (on) { bark *= det * mix(0.35, 1.0, max(sw, soft01((0.35 - lit) * 1.176471))) * smoothstep(0.10, 0.45, foreshort); } var moss = 0.0; if (mossy) { moss = det * soft01((1.1 - u) * 0.9090909) * soft01((tex(u * 60.0 + sd, at * 160.0) - 0.52) * 5.555556) * soft01((0.1 - lit) * 1.666667); }
  let body = veil(WHITE * exp(-nightly(grey * (0.86 + 0.28 * br) * P_GREY + 0.10 * P_OCHRE * f32(kind != 2) + 0.45 * moss * P_GREEN + 0.25 * lnd.fl.w * (0.4 + grey) * P_RUST)), i.m, i.s);
  let c = mix(mix(i.c, body, wide), i.c, clamp(max(line, 0.92 * bark), 0.0, 1.0)); a *= mix(max(pull, 0.0), 1.0, wide) * i.g.x * i.b; if (i.u.w < 1.5 * r) { a *= smoothstep(-0.10, 0.75, i.u.w / (1.15 * r) + 0.95 * (tex(v * 0.55 + sd * 0.37, sd * 1.1 + 5.0) - 0.5)); } /* the trunk leaves off at the ground in dry streaks, and its roots go on (forestlab/tree.js's fourth) */ if (a < 0.02) { discard; return vec4<f32>(0.0); } return vec4<f32>(tone(c), a);
}

// ---- The dabs: blossom and leaves. A few large washes first, one a limb, then the branches' clumps, then the sprays at the twigs with each petal and leaf
// Build 362 (Tony, 2026-12-29, 19:57: "some stiff is first pass and needs optimization stuff more than cut."): a dab's paint comes from its corners. Up to build 349 each pixel worked out the paint, the mist and the sky behind it anew, also where the dab is empty: 384 instructions a pixel, 2.2 ms a picture near a wood
struct DbOut { @builtin(position) p: vec4<f32>, @location(0) q: vec4<f32>, // where in the dab, and its place in the shapes' picture
  @location(1) @interpolate(flat) k: vec4<f32>, @location(2) @interpolate(flat) e: vec4<f32>, // how much of it is there, the shapes' level, how strong its ink is, and what the mist leaves of it. How strong its wash is (-1: a spray has none), how much its marks count, and where the wash's edge has its noise
  @location(3) @interpolate(flat) a: vec3<f32>, @location(4) @interpolate(flat) b: vec3<f32>, @location(5) @interpolate(flat) c: vec3<f32>, @location(6) @interpolate(flat) d: vec3<f32> } // a mark's color at the tone g: a + g (b + g c). d: the wash's color, and a spray's ink
fn dabPaint(tin: vec3<f32>, much: f32, grey: f32, m: vec2<f32>, low: vec3<f32>) -> vec3<f32> { return tone(veil(leafy(tin, much, grey), m, low)); }
@vertex fn vsDb(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> DbOut {
  var o: DbOut; o.p = vec4<f32>(2.0, 2.0, 2.0, 1.0); let pg = wpg[ii]; let i = 2u * (u32(pg.x) + vi / 4u); let c = vi % 4u; let A = wdb[i]; if (A.w <= 0.0) { return o; } let B = wdb[i + 1u]; let lv = pg.w; let kind = i32(B.z); let h = hash1(B.x * 0.37 + 0.1); let turn = smoothstep(0.55 * h, 0.55 * h + 0.45, pg.y); let v = cam.eye.xyz - A.xyz; let d = length(v); if (turn <= 0.0 || d < 0.9 || (lv < 2.5 && pg.z >= 0.999 && d < 2.0)) { return o; } // (so near, nothing of it shows any more: k.x and fsDb's wash)
  let W = seasons(); let all = leaves(kind, W); let there = select(all, clamp(10.0 * (1.1 * all - hash1(B.x * 0.71 + 3.3)), 0.0, 1.0), lv > 2.5); if (there < 0.02) { return o; } // the leaves that fell. A wash of many gets thinner, a spray goes as a whole
  let q = cam.vp * vec4<f32>(A.xyz, 1.0); if (q.w < 0.4) { return o; } let S = bru.s.x; let r = A.w * cam.eye.w / d * mix(0.55, 1.0, turn) * mix(1.0, 0.9, pg.z); if (r < 0.8 * S) { return o; } let k = vec2<f32>(f32(c & 1u), f32(c >> 1u)) * 2.0 - 1.0; let a = select(6.2831853 * h, 0.5 * (h - 0.5), kind == 2) + 0.45 * atan2(v.y, v.x); let x = vec2<f32>(cos(a), sin(a)); let s = vec2<f32>(k.x * x.x - k.y * x.y, k.x * x.y + k.y * x.x) * vec2<f32>(1.0, 0.86); // it turns a little as the eye goes by
  let g = turn * smoothstep(0.9, 2.4, d) * there; if (g <= 0.0) { return o; } o.p = vec4<f32>((toPx(q) + s * r) * vec2<f32>(2.0, -2.0) / bru.v.xy * q.w, q.z, q.w); let near = lv > 2.5; let row = select(kind, 1, kind == 0 && hash1(B.x * 0.53 + 1.9) > W.x); let at = vec2<f32>((floor(h * 3.99) + select(4.0, 0.0, near)) / 8.0, f32(row) / 4.0); o.q = vec4<f32>(k, at + (k * 0.485 + 0.5) * vec2<f32>(0.125, 0.25));
  let m = mistOf(A.xyz); let left = 1.0 - pg.z; let low = 1.0 - B.y; o.k = vec4<f32>(g, clamp(6.0 - log2(r), 0.0, 4.0), smoothstep(14.0 * S, 34.0 * S, r), (1.0 - 0.7 * m.y) * stays(m.y)); // left: what the next pass has not taken over
  o.e = vec4<f32>(select(g * mix(0.05, 0.10, low) * mix(0.40, 1.0, left) * smoothstep(2.0, 5.0, d), -1.0, near), g * left * smoothstep(7.0 * S, 18.0 * S, r), at + vec2<f32>(B.y, 0.0)); /* the crown's blob is its wash now */ let tin = tint(kind, W); let sky = skyLow(vec3<f32>(lnd.fw.xy, 0.0)); var P: array<vec3<f32>, 3>;
  for (var t = 0; t < 3; t++) { let z = 0.5 * f32(t); if (near) { P[t] = dabPaint(tin, 0.35 + z, select(0.03 + 0.10 * z, 0.20 + 0.75 * z * z, row != 0) + 0.25 * low * (1.0 - z), m, sky); } else { P[t] = dabPaint(tin, 0.55 + 0.8 * z, 0.12 + 0.55 * low * z, m, sky); } } // the color at the tones 0, 1/2 and 1, and the parabola through them
  o.a = P[0]; o.b = 4.0 * P[1] - 3.0 * P[0] - P[2]; o.c = 2.0 * P[0] + 2.0 * P[2] - 4.0 * P[1]; if (near) { o.d = tone(veil(BROWN, m, sky)); } else { o.d = dabPaint(tin, 0.9, 0.15 + 0.35 * low, m, sky); } return o;
}
@fragment fn fsDb(i: DbOut) -> @location(0) vec4<f32> {
  let T = textureSampleLevel(wat, wsm, i.q.zw, i.k.y); let cov = smoothstep(0.44, 0.56, T.r) * step(T.g * 0.8, i.k.x); let C = i.a + T.g * (i.b + T.g * i.c); var a = 0.0; var y = 0.0; // y: the share of the wash's color, or of the ink
  if (i.e.x < 0.0) { let ink = T.b * i.k.z; a = max(0.92 * cov, 0.8 * ink) * i.k.x; y = 0.85 * ink; }
  else { let l = length(i.q.xy); let s = cov * i.e.y; if (s <= 0.0 && l >= 1.0) { discard; return vec4<f32>(0.0); } let n = textureSampleLevel(ltex, lsam, i.q.xy * 0.13 + i.e.zw, 1.0).r; a = max(smoothstep(0.0, 0.10, 0.86 + 1.2 * (n - 0.5) - l) * smoothstep(1.0, 0.86, l) * i.e.x, 0.80 * s); y = 1.0 - s; }
  a *= i.k.w; if (a < 0.01) { discard; return vec4<f32>(0.0); } return vec4<f32>(mix(C, i.d, y), a);
}
