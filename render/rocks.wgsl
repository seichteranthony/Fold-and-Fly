
// ---- The rocks (rocks.js holds their places). It goes after land.wgsl in the same module. Tony, 2026-12-26: "Rocks for the stream and edge and road edge." Each is a small stone of 21 flat faces, painted as in an ink picture: white paper on top, a wash and short dry strokes on the faces that look away from the light, a few ink lines where faces meet, and one line round it that presses and lifts
struct RkIn { @location(0) a: vec4<f32>, @location(1) b: vec4<f32> } // its foot and its radius (m); its own number, its height (m), its turn, 1 in the stream
fn rkPt(R: RkIn, ring: u32, k0: u32) -> vec3<f32> { // a corner, from its foot (m): of the ring in the ground (0), of the ring round its shoulders (1), or its top (2)
  let k = f32(k0 % 7u); let s = R.b.x; let r = R.a.w; let H = R.b.y; var q: vec3<f32>; if (ring == 2u) { q = vec3<f32>(0.42 * r * (hash1(s + 3.1) - 0.5), 0.42 * r * (hash1(s + 5.3) - 0.5), H); }
  else { let u = hash1(s + 1.7 * k + 11.0 * f32(ring)); let v = hash1(s * 1.3 + 2.9 * k + 23.0 * f32(ring)); let a = 0.8975979 * (k + 0.5 * f32(ring) + 0.55 * (u - 0.5)); let d = r * select(0.92 + 0.30 * v, 0.58 + 0.42 * v, ring == 1u); q = vec3<f32>(cos(a) * d, sin(a) * d, select(-0.25 * r, H * (0.48 + 0.40 * hash1(s * 0.7 + 4.1 * k)), ring == 1u)); }
  q.x *= 1.0 + 0.55 * hash1(s + 7.7); let c = cos(R.b.z); let e = sin(R.b.z); return vec3<f32>(q.x * c - q.y * e, q.x * e + q.y * c, q.z);
}
fn rkAt(vi: u32) -> array<vec2<u32>, 3> { let i = (vi / 9u) % 7u; let t = (vi % 9u) / 3u; let j = i + 1u; if (t == 0u) { return array<vec2<u32>, 3>(vec2<u32>(0u, i), vec2<u32>(0u, j), vec2<u32>(1u, i)); } if (t == 1u) { return array<vec2<u32>, 3>(vec2<u32>(0u, j), vec2<u32>(1u, j), vec2<u32>(1u, i)); } return array<vec2<u32>, 3>(vec2<u32>(1u, i), vec2<u32>(1u, j), vec2<u32>(2u, 0u)); } // the three corners of the face of the vertex vi
struct RkOut {
  @builtin(position) p: vec4<f32>,
  @location(0) w: vec3<f32>,                       // its place from the rock's foot (m)
  @location(1) b: vec3<f32>,                       // its place in the face
  @location(2) @interpolate(flat) n: vec3<f32>,    // the face's normal
  @location(3) @interpolate(flat) e: vec3<f32>,    // how strong the ink is on each of its three edges (across from the corner of that number)
  @location(4) @interpolate(flat) k: vec4<f32>,    // the rock's number, its radius (px), 1 in the stream, its radius (m)
  @location(5) @interpolate(flat) m: vec3<f32>,    // the mist and the far haze before it, and how much of it shows past the crowns
}
fn rkInk(s: f32, a: vec2<u32>, b: vec2<u32>) -> f32 { let key = f32((a.y % 7u) + (b.y % 7u)) + 9.0 * f32(a.x + b.x); let on = hash1(s * 1.9 + 3.3 * key); return select(0.0, 0.35 + 0.65 * on, on > select(0.62, 0.38, a.x + b.x >= 3u)) * select(1.0, 0.0, a.x + b.x == 0u); } // the edge between two corners: both faces beside it get the same answer
@vertex fn vsRk(@builtin(vertex_index) vi: u32, R: RkIn) -> RkOut {
  let F = rkAt(vi); let c = vi % 3u; let A = rkPt(R, F[0].x, F[0].y); let B = rkPt(R, F[1].x, F[1].y); let C = rkPt(R, F[2].x, F[2].y); var q = array<vec3<f32>, 3>(A, B, C); var o: RkOut; let P = R.a.xyz + q[c]; let d = distance(P, cam.eye.xyz);
  o.p = cam.vp * vec4<f32>(P, 1.0); o.w = q[c]; o.b = vec3<f32>(select(0.0, 1.0, c == 0u), select(0.0, 1.0, c == 1u), select(0.0, 1.0, c == 2u)); o.n = normalize(cross(B - A, C - A)); let s = R.b.x; o.e = vec3<f32>(rkInk(s, F[1], F[2]), rkInk(s, F[2], F[0]), rkInk(s, F[0], F[1])); o.k = vec4<f32>(s, R.a.w * cam.eye.w / d, R.b.w, R.a.w); if (c == 0u) { o.m = vec3<f32>(mistAt(R.a.xyz, lnd.fl.x, 0.5, 1.0), crowned(R.a.xyz)); } return o; // flat: a face takes its first corner's
}
@fragment fn fsRk(i: RkOut) -> @location(0) vec4<f32> { PX = i.p;
  let S = bru.s.x; let s = i.k.x; let gx = dpdx(i.b); let gy = dpdy(i.b); let n = i.n; let r = i.k.w; let lit = dot(n, normalize(vec3<f32>(-0.55, -0.45, 0.70)));
  let u = vec2<f32>(atan2(i.w.y, i.w.x) * r, i.w.z); let T = textureSampleLevel(ltex, lsam, u / (3.1 * r) + 0.13 * s, 0.5); let big = i.k.y / (22.0 * S); // its wash has one size on every rock
  let dark = smoothstep(0.55, -0.25, lit); let wet = i.k.z * smoothstep(0.17 * r, 0.04 * r, i.w.z); let foot = smoothstep(0.30 * r, 0.0, i.w.z);
  let grey = dark * (0.22 + 0.62 * smoothstep(0.25, 0.75, T.r)) + 0.35 * wet + 0.16 * foot * (0.4 + T.b); var c = mixPaint(grey, 0.0, 0.10 * foot * smoothstep(0.5, 0.8, T.b), 0.16 + 0.10 * T.b, 0.10 * T.r, 0.0);
  let hs = textureSampleLevel(ltex, lsam, vec2<f32>(u.x + 0.35 * u.y, u.y) * vec2<f32>(0.42, 0.20) / max(r, 0.05) + 0.31 * s, log2(max(24.0 * S / i.k.y, 1.0))).a; var a = 0.85 * stip(hs, clamp(0.75 * dark - 0.05 + 0.4 * wet, 0.0, 0.8)) * smoothstep(5.0, 14.0, i.k.y / S); // the short dry strokes on its dark side
  for (var k = 0; k < 3; k++) { let w = i.e[k]; if (w <= 0.0) { continue; } let d = i.b[k] / max(length(vec2<f32>(gx[k], gy[k])), 1e-6); let t = i.b[(k + 1) % 3]; let swell = 0.35 + 0.65 * sin(3.1416 * clamp(0.15 + 0.8 * t, 0.0, 1.0)); let h = clamp(0.055 * i.k.y, 0.4 * S, 2.0 * S) * w * swell; a = max(a, smoothstep(h + 0.55, h - 0.55, d) * (0.55 + 0.45 * smoothstep(0.30, 0.55, T.g)) * smoothstep(4.0, 11.0, i.k.y / S)); }
  c = mix(c, vec3<f32>(0.085, 0.085, 0.095), min(a, 0.92)); let W = laidAt(i.p); return vec4<f32>(mix(W.rgb, tone(veil(c, i.m.xy, skyLow(i.w + vec3<f32>(0.0, 0.0, 1e-3)))), thin(W.a) * i.m.z), 1.0);
}
struct RoOut { @builtin(position) p: vec4<f32>, @location(0) @interpolate(flat) m: vec3<f32> }
@vertex fn vsRo(@builtin(vertex_index) vi: u32, R: RkIn) -> RoOut { // the line round it: its far faces, a stroke's width larger than the rock. The width goes from corner to corner, so the line presses and lifts
  let F = rkAt(vi)[vi % 3u]; let q = rkPt(R, F.x, F.y); let P = R.a.xyz + q; var c = cam.vp * vec4<f32>(P, 1.0); let mid = cam.vp * vec4<f32>(R.a.xyz + vec3<f32>(0.0, 0.0, 0.4 * R.b.y), 1.0); let S = bru.s.x; let px = R.a.w * cam.eye.w / max(mid.w, 0.1); let g = toPx(c) - toPx(mid); let w = clamp(0.105 * px, 1.0 * S, 4.6 * S) * (0.35 + 1.15 * hash1(R.b.x + 5.9 * f32(F.y % 7u) + 3.0 * f32(F.x)));
  let o = g / max(length(g), 1e-3) * w * vec2<f32>(2.0, -2.0) / bru.v.xy * c.w; c = vec4<f32>(c.xy + o, c.zw); if (vi % 3u != 0u) { return RoOut(c, vec3<f32>(0.0)); } return RoOut(c, vec3<f32>(mistAt(R.a.xyz, lnd.fl.x, 0.5, 1.0), crowned(R.a.xyz)));
}
@fragment fn fsRo(i: RoOut) -> @location(0) vec4<f32> { PX = i.p; let W = laidAt(i.p); return vec4<f32>(mix(W.rgb, tone(veil(vec3<f32>(0.075, 0.075, 0.085), i.m.xy, vec3<f32>(0.962, 0.952, 0.925))), thin(W.a) * i.m.z), 1.0); }
struct RwOut { @builtin(position) p: vec4<f32>, @location(0) q: vec2<f32>, @location(1) @interpolate(flat) k: vec3<f32> } // its place on the water round the rock, in the rock's radii, x down the stream
@vertex fn vsRw(@builtin(vertex_index) vi: u32, R: RkIn) -> RwOut { // the water's lines round a rock in the stream: one round its front that opens down the stream, and two in its lee
  var o: RwOut; o.p = vec4<f32>(2.0, 2.0, 2.0, 1.0); let r = R.a.w; let d = distance(R.a.xyz, cam.eye.xyz); let px = r * cam.eye.w / d; if (R.b.w <= 0.0 || px < 9.0 * bru.s.x) { return o; } let q = vec2<f32>(select(-2.0, 6.0, (vi & 1u) == 1u), select(-2.1, 2.1, vi > 1u)); let c = cos(R.b.z); let e = sin(R.b.z); var P = R.a.xyz + vec3<f32>((q.x * c - q.y * e) * r, (q.x * e + q.y * c) * r, 0.0); P.z = max(P.z, meshZ(P.xy)) + 0.015 + 0.004 * d; o.p = cam.vp * vec4<f32>(P, 1.0); o.q = q; o.k = vec3<f32>(R.b.x, px, smoothstep(9.0, 20.0, px / bru.s.x) * crowned(R.a.xyz)); return o;
}
@fragment fn fsRw(i: RwOut) -> @location(0) vec4<f32> { PX = i.p;
  let S = bru.s.x; let q = i.q; let s = i.k.x; let t = lnd.fw.w; let el = 1.0 + 0.55 * hash1(s + 7.7); let wob = 0.07 * sin(2.3 * q.x - 3.1 * t + s) + 0.03 * sin(5.1 * q.x - 5.3 * t); let front = length(vec2<f32>(min(q.x, 0.0) / el, q.y)) - (1.20 + 0.17 * max(q.x, 0.0) + wob * smoothstep(-0.5, 1.0, q.x)); let lee = abs(q.y + 0.35 * wob) - (0.42 - 0.05 * q.x + 0.9 * wob);
  let fx = length(vec2<f32>(dpdx(front), dpdy(front))); let lx = length(vec2<f32>(dpdx(lee), dpdy(lee))); let sd = select(0.0, 1.0, q.y > 0.0); let long = 2.6 + 2.4 * hash1(s + sd * 3.0); let h1 = 1.15 * S * smoothstep(-el * 1.3, 0.2, q.x) * smoothstep(long, 0.6, q.x); let h2 = 0.95 * S * smoothstep(1.5, 2.4, q.x) * smoothstep(5.2, 3.0, q.x) * step(0.35, hash1(s + 9.0 + sd));
  let a1 = smoothstep(h1 + 0.6, h1 - 0.6, abs(front) / max(fx, 1e-6)) * smoothstep(0.05, 0.4, h1); let a2 = smoothstep(h2 + 0.6, h2 - 0.6, abs(lee) / max(lx, 1e-6)) * smoothstep(0.05, 0.4, h2); let a = 0.78 * i.k.z * max(a1, a2); if (a < 0.01) { discard; } return vec4<f32>(tone(mix(vec3<f32>(0.13, 0.15, 0.18), vec3<f32>(0.05, 0.09, 0.15), lnd.fl.w)), a * thin(laidAt(i.p).a));
}
