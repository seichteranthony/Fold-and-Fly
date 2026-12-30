
// ---- The rocks (rocks.js holds their places). It goes after land.wgsl in the same module. Tony, 2026-12-26: "Rocks for the stream and edge and road edge." Each is a small stone of 21 flat faces, painted as in an ink picture: white paper on top, a wash and short dry strokes on the faces that look away from the light, a few ink lines where faces meet, and one line round it that presses and lifts
struct RkIn { @location(0) a: vec4<f32>, @location(1) b: vec4<f32>, @location(2) c: vec4<f32> } // its foot and its radius (m); its own number, its height (m), its turn, how long it is over its width (under 0 on dry land); in the stream, the banks beside it (rocks.js's banks)
fn rkPt(R: RkIn, ring: u32, k0: u32) -> vec3<f32> { // a corner, from its foot (m): of the ring in the ground (0), of the ring round its shoulders (1), or its top (2)
  let k = f32(k0 % 7u); let s = R.b.x; let r = R.a.w; let H = R.b.y; var q: vec3<f32>; if (ring == 2u) { q = vec3<f32>(0.42 * r * (hash1(s + 3.1) - 0.5), 0.42 * r * (hash1(s + 5.3) - 0.5), H); }
  else { let u = hash1(s + 1.7 * k + 11.0 * f32(ring)); let v = hash1(s * 1.3 + 2.9 * k + 23.0 * f32(ring)); let a = 0.8975979 * (k + 0.5 * f32(ring) + 0.55 * (u - 0.5)); let d = r * select(0.92 + 0.30 * v, 0.58 + 0.42 * v, ring == 1u); q = vec3<f32>(cos(a) * d, sin(a) * d, select(-0.25 * r, H * (0.48 + 0.40 * hash1(s * 0.7 + 4.1 * k)), ring == 1u)); }
  q.x *= abs(R.b.w); let c = cos(R.b.z); let e = sin(R.b.z); return vec3<f32>(q.x * c - q.y * e, q.x * e + q.y * c, q.z);
}
// Build 344: a kernel works each rock out once a picture: its corners, the mist before it and the crowns that hide it. Up to build 343 each of the 126 corners of its faces did so anew, and the driver runs each twice
const RKN = 17u;
@group(0) @binding(80) var<storage, read> rki: array<vec4<f32>>; // 3 a rock of this picture, as RkIn has them
@group(0) @binding(81) var<storage, read_write> rkw: array<vec4<f32>>; // RKN a rock: its 15 corners from its foot (the 7 in the ground, the 7 of its shoulders, its top), each with how wide the line round it is there; the mist and the far haze before it, and how much of it shows past the crowns; the sky's color low behind it
@group(0) @binding(82) var<storage, read> rkr: array<vec4<f32>>;
@compute @workgroup_size(16) fn rockC(@builtin(global_invocation_id) gi: vec3<u32>) { // a thread a rock
  let i = gi.x; if (3u * i + 2u >= arrayLength(&rki)) { return; } let R = RkIn(rki[3u * i], rki[3u * i + 1u], rki[3u * i + 2u]); let o = RKN * i;
  for (var c = 0u; c < 15u; c++) { let ring = select(select(1u, 2u, c == 14u), 0u, c < 7u); let k = c - 7u * ring; rkw[o + c] = vec4<f32>(rkPt(R, ring, k), 0.35 + 1.15 * hash1(R.b.x + 5.9 * f32(k) + 3.0 * f32(ring))); }
  rkw[o + 15u] = vec4<f32>(mistAt(R.a.xyz, lnd.fl.x, 0.5, 1.0), crowned(R.a.xyz), 0.0); rkw[o + 16u] = vec4<f32>(skyLow(R.a.xyz - cam.eye.xyz), 0.0);
}
fn rkAt(vi: u32) -> vec3<u32> { // the three corners of the face of the vertex vi, by their numbers in rkw. No division of whole numbers: a phone's GPU has none
  let i = u32((f32(vi) + 0.5) / 9.0); let v = vi - 9u * i; let j = select(i + 1u, 0u, i == 6u); if (v < 3u) { return vec3<u32>(i, j, 7u + i); } if (v < 6u) { return vec3<u32>(j, 7u + j, 7u + i); } return vec3<u32>(7u + i, 7u + j, 14u);
}
fn rkOwn(vi: u32) -> u32 { return vi - 3u * u32((f32(vi) + 0.5) / 3.0); } // which corner of its face the vertex vi is
struct RkOut {
  @builtin(position) p: vec4<f32>,
  @location(0) w: vec3<f32>,                       // its place from the rock's foot (m)
  @location(1) b: vec3<f32>,                       // its place in the face
  @location(2) @interpolate(flat) n: vec3<f32>,    // the face's normal
  @location(3) @interpolate(flat) e: vec3<f32>,    // how strong the ink is on each of its three edges (across from the corner of that number)
  @location(4) @interpolate(flat) k: vec4<f32>,    // the rock's number, its radius (px), 1 in the stream, its radius (m)
  @location(5) @interpolate(flat) m: vec4<f32>,    // the mist and the far haze before it, how much of it shows past the crowns; how dark the face is
  @location(6) @interpolate(flat) l: vec4<f32>,    // the sky's color low behind it, which the mist takes; the size of its short strokes' picture
  @location(7) @interpolate(flat) f: vec4<f32>,    // how far its short strokes and its ink have come, one over 3.1 of its radii (1/m), and the short strokes' own scale (1/m)
}
fn rkInk(s: f32, a: u32, b: u32) -> f32 { let ra = select(select(1u, 2u, a == 14u), 0u, a < 7u); let rb = select(select(1u, 2u, b == 14u), 0u, b < 7u); let key = f32(a - 7u * ra + b - 7u * rb) + 9.0 * f32(ra + rb); let on = hash1(s * 1.9 + 3.3 * key); return select(0.0, 0.35 + 0.65 * on, on > select(0.62, 0.38, ra + rb >= 3u)) * select(1.0, 0.0, ra + rb == 0u); } // the edge between two corners: both faces beside it get the same answer
@vertex fn vsRk(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32, R: RkIn) -> RkOut {
  let F = rkAt(vi); let c = rkOwn(vi); let o0 = RKN * ii; let g = select(select(F.z, F.y, c == 1u), F.x, c == 0u); let q = rkr[o0 + g].xyz; var o: RkOut; let P = R.a.xyz + q; o.p = cam.vp * vec4<f32>(P, 1.0); o.w = q; o.b = vec3<f32>(select(0.0, 1.0, c == 0u), select(0.0, 1.0, c == 1u), select(0.0, 1.0, c == 2u));
  let A = rkr[o0 + F.x].xyz; let s = R.b.x; o.n = normalize(cross(rkr[o0 + F.y].xyz - A, rkr[o0 + F.z].xyz - A)); o.e = vec3<f32>(rkInk(s, F.y, F.z), rkInk(s, F.z, F.x), rkInk(s, F.x, F.y)); o.k = vec4<f32>(s, R.a.w * cam.eye.w / distance(P, cam.eye.xyz), select(0.0, 1.0, R.b.w > 0.0), R.a.w); let S = bru.s.x; let px = o.k.y / S; o.m = vec4<f32>(rkr[o0 + 15u].xyz, smoothstep(0.55, -0.25, dot(o.n, normalize(vec3<f32>(-0.55, -0.45, 0.70))))); o.l = vec4<f32>(rkr[o0 + 16u].xyz, log2(max(24.0 / px, 1.0)));
  o.f = vec4<f32>(0.85 * smoothstep(5.0, 14.0, px), smoothstep(4.0, 11.0, px), 1.0 / (3.1 * R.a.w), 1.0 / max(R.a.w, 0.05)); return o;
}
@fragment fn fsRk(i: RkOut) -> @location(0) vec4<f32> { PX = i.p; // build 344: what is one number for a face or for a rock comes from its corners
  let S = bru.s.x; let s = i.k.x; let gx = dpdx(i.b); let gy = dpdy(i.b); let r = i.k.w; let u = vec2<f32>(atan2(i.w.y, i.w.x) * r, i.w.z); let T = textureSampleLevel(ltex, lsam, u * i.f.z + 0.13 * s, 0.5); // its wash has one size on every rock
  let dark = i.m.w; let wet = i.k.z * smoothstep(0.17 * r, 0.04 * r, i.w.z); let foot = smoothstep(0.30 * r, 0.0, i.w.z);
  let grey = dark * (0.22 + 0.62 * smoothstep(0.25, 0.75, T.r)) + 0.35 * wet + 0.16 * foot * (0.4 + T.b); var c = mixPaint(grey, 0.0, 0.10 * foot * smoothstep(0.5, 0.8, T.b), 0.16 + 0.10 * T.b, 0.10 * T.r, 0.0);
  var a = 0.0; let hd = clamp(0.75 * dark - 0.05 + 0.4 * wet, 0.0, 0.8); if (hd > 0.0 && i.f.x > 0.0) { a = i.f.x * stip(textureSampleLevel(ltex, lsam, vec2<f32>(u.x + 0.35 * u.y, u.y) * vec2<f32>(0.42, 0.20) * i.f.w + 0.31 * s, i.l.w).a, hd); } // the short dry strokes on its dark side
  if (i.f.y > 0.0) { let hw = clamp(0.055 * i.k.y, 0.4 * S, 2.0 * S); let dry = i.f.y * (0.55 + 0.45 * smoothstep(0.30, 0.55, T.g)); for (var k = 0; k < 3; k++) { let w = i.e[k]; if (w <= 0.0) { continue; } let d = i.b[k] / max(length(vec2<f32>(gx[k], gy[k])), 1e-6); if (d > hw * w + 0.55) { continue; } let t = i.b[(k + 1) % 3]; let h = hw * w * (0.35 + 0.65 * sin(3.1416 * clamp(0.15 + 0.8 * t, 0.0, 1.0))); a = max(a, rise(h - d, 0.90909) * dry); } }
  c = mix(c, vec3<f32>(0.085, 0.085, 0.095), min(a, 0.92)); let W = laidAt(i.p); return vec4<f32>(mix(W.rgb, tone(veil(c, i.m.xy, i.l.xyz)), thin(W.a) * i.m.z), 1.0);
}
struct RoOut { @builtin(position) p: vec4<f32>, @location(0) @interpolate(flat) m: vec3<f32> }
@vertex fn vsRo(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32, R: RkIn) -> RoOut { // the line round it: its far faces, a stroke's width larger than the rock. The width goes from corner to corner, so the line presses and lifts
  let F = rkAt(vi); let c0 = rkOwn(vi); let q = rkr[RKN * ii + select(select(F.z, F.y, c0 == 1u), F.x, c0 == 0u)]; var c = cam.vp * vec4<f32>(R.a.xyz + q.xyz, 1.0); let mid = cam.vp * vec4<f32>(R.a.xyz + vec3<f32>(0.0, 0.0, 0.4 * R.b.y), 1.0); let S = bru.s.x; let px = R.a.w * cam.eye.w / max(mid.w, 0.1); let g = toPx(c) - toPx(mid); let w = clamp(0.105 * px, 1.0 * S, 4.6 * S) * q.w;
  let o = g / max(length(g), 1e-3) * w * vec2<f32>(2.0, -2.0) / bru.v.xy * c.w; c = vec4<f32>(c.xy + o, c.zw); return RoOut(c, rkr[RKN * ii + 15u].xyz);
}
@fragment fn fsRo(i: RoOut) -> @location(0) vec4<f32> { PX = i.p; let W = laidAt(i.p); return vec4<f32>(mix(W.rgb, tone(veil(vec3<f32>(0.075, 0.075, 0.085), i.m.xy, vec3<f32>(0.962, 0.952, 0.925))), thin(W.a) * i.m.z), 1.0); }
struct RwOut { @builtin(position) p: vec4<f32>, @location(0) q: vec2<f32>, @location(1) @interpolate(flat) k: vec3<f32>, @location(2) @interpolate(flat) l: vec4<f32>, @location(3) @interpolate(flat) e: vec2<f32>, @location(4) @interpolate(flat) g: vec2<f32>, @location(5) @interpolate(flat) b: vec4<f32> } // its place on the water round the rock, in the rock's radii, x down the stream. l: how long each side of its front line runs, and whether each side of its lee has a line. e: one over how long the rock is, and how long. g: how far its waves have run, and how high they stand now. b: the banks
@vertex fn vsRw(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32, R: RkIn) -> RwOut { // the water's lines round a rock in the stream: one round its front that opens down the stream, and two in its lee
  var o: RwOut; o.p = vec4<f32>(2.0, 2.0, 2.0, 1.0); let r = R.a.w; let d = distance(R.a.xyz, cam.eye.xyz); let px = r * cam.eye.w / d; if (R.b.w <= 0.0 || px < 9.0 * bru.s.x) { return o; } let q = vec2<f32>(select(-2.0, 6.0, (vi & 1u) == 1u), select(-2.3, 2.3, vi > 1u)); let c = cos(R.b.z); let e = sin(R.b.z); var P = R.a.xyz + vec3<f32>((q.x * c - q.y * e) * r, (q.x * e + q.y * c) * r, 0.0); P.z = max(P.z, meshZ(P.xy)) + 0.015 + 0.004 * d; o.p = cam.vp * vec4<f32>(P, 1.0); o.q = q; let s = R.b.x; o.k = vec3<f32>(s, px, 0.78 * smoothstep(9.0, 20.0, px / bru.s.x) * rkr[RKN * ii + 15u].z);
  let el = R.b.w; o.b = R.c; o.e = vec2<f32>(1.0 / el, el); let go = lnd.fw.w * (3.4 + 1.6 * hash1(s + 12.0)); o.g = vec2<f32>(go, 0.85 + 0.30 * sin(0.45 * go + 7.0 * hash1(s + 14.0))); o.l = vec4<f32>(2.6 + 2.4 * hash1(s), 2.6 + 2.4 * hash1(s + 3.0), step(0.35, hash1(s + 9.0)), step(0.35, hash1(s + 10.0))); return o;
}
@fragment fn fsRw(i: RwOut) -> @location(0) vec4<f32> { PX = i.p;
  let S = bru.s.x; let q = i.q; let s = i.k.x + 2.1 * smoothstep(-1.1, 0.8, q.x) * smoothstep(0.7, 1.0, q.y); let wob = 0.13 * (i.g.y * sin(3.1 * q.x - i.g.x + s) + 0.34 * sin(5.3 * q.x + 1.2 * i.g.x + 2.0 * s)); /* build 362 (Tony, 2026-12-30, 01:37: "the rock ripples need to wiggle some. Like in the water"): the waves of the river's own lines (land.wgsl's vsWv) run down them, small at the rock's front and wide behind it. Up to build 361 they moved by half as much, and only behind it */ let front = length(vec2<f32>(min(q.x, 0.0) * i.e.x, q.y)) - (1.20 + 0.17 * max(q.x, 0.0) + wob * mix(0.45, 1.0, smoothstep(-0.8, 1.0, q.x))); let lee = abs(q.y + 0.95 * wob) - (0.42 - 0.05 * q.x + 0.45 * wob);
  let y1 = abs(front) / max(length(vec2<f32>(dpdx(front), dpdy(front))), 1e-6); let y2 = abs(lee) / max(length(vec2<f32>(dpdx(lee), dpdy(lee))), 1e-6); let bank = min(i.b.x + i.b.y * q.x - q.y, q.y - i.b.z - i.b.w * q.x); if (min(y1, y2) > 1.15 * S + 0.6 || bank <= 0.0) { discard; return vec4<f32>(0.0); } // build 344: the open water between its lines
  let sd = q.y > 0.0; let h1 = 1.15 * S * smoothstep(-i.e.y * 1.3, 0.2, q.x) * smoothstep(select(i.l.x, i.l.y, sd), 0.6, q.x); let h2 = 0.95 * S * smoothstep(1.5, 2.4, q.x) * smoothstep(5.2, 3.0, q.x) * select(i.l.z, i.l.w, sd);
  let a = i.k.z * smoothstep(0.0, 0.3, bank) * max(rise(h1 - y1, 0.8333333) * smoothstep(0.05, 0.4, h1), rise(h2 - y2, 0.8333333) * smoothstep(0.05, 0.4, h2)); if (a < 0.01) { discard; return vec4<f32>(0.0); } return vec4<f32>(tone(mix(vec3<f32>(0.13, 0.15, 0.18), vec3<f32>(0.05, 0.09, 0.15), lnd.fl.w)), a * thin(laidAt(i.p).a));
}
