// ---- The farmyard (yard.js builds it from proc/farm.js's list). It goes after rocks.wgsl in the same module. Tony, 2026-12-29: "give me a proper modern farm yard."
// It is painted as the rest of the land is: each wall and each roof is one flat wash that lies in the land's own soft picture, and over it stand the lines in ink, each a stroke of the plane's own brush (brush.wgsl's ribbon and stroked): a roof is one line round it that starts and ends at a corner
struct YdIn { @location(0) p: vec4<f32>, @location(1) n: vec4<f32>, @location(2) q: vec4<f32> } // its place and its paint's number; its normal and its own number; its place on its face from the lower left corner, and the face's size (m)
struct YdOut {
  @builtin(position) p: vec4<f32>,
  @location(0) w: vec3<f32>,
  @location(1) n: vec3<f32>,
  @location(2) q: vec2<f32>,
  @location(3) @interpolate(flat) k: vec4<f32>, // the face's size (m), its paint, its own number
  @location(4) m: vec2<f32>,                    // the mist and the far haze before it
}
fn spotOf(p: vec4<f32>) -> vec4<f32> { if (p.w > 18.5 && opened(p.xyz)) { return vec4<f32>(2.0, 2.0, 2.0, 1.0); } return cam.vp * vec4<f32>(p.xyz, 1.0); } // a face's corner in the picture. The dark spot in a tunnel's end goes once the end is open (works.js)
@vertex fn vsYd(I: YdIn) -> YdOut { var o: YdOut; o.p = spotOf(I.p); o.w = I.p.xyz; o.n = I.n.xyz; o.q = I.q.xy; o.k = vec4<f32>(I.q.zw, I.p.w, I.n.w); o.m = mistAt(I.p.xyz, lnd.fl.x, 0.5, 1.0); return o; }
@vertex fn vsYh(@location(0) p: vec4<f32>) -> @builtin(position) vec4<f32> { return spotOf(p); } // its depth alone: it hides the ink and the crowns behind it
const LIT = vec3<f32>(1.0, 0.80, 0.43); // a lit window at night. It is light and not paint, so dark mode does not turn it
fn yardOf(i: YdOut) -> vec4<f32> { // the wash of a face, and how much of a lit window it is
  let v = cam.eye.xyz - i.w; let d = length(v); let m = d / cam.eye.w; let n0 = normalize(i.n); let face = abs(dot(n0, v / d)); let n = n0; let q = i.q; let size = abs(i.k.xy); let kind = u32(i.k.z + 0.5); let own = i.k.w; let night = lnd.av.y; let W = seasons();
  let T = paint2(q + vec2<f32>(7.3, 3.9) * select(own, 0.0, kind > 16u), vec2<f32>(13.0, 13.0), m, face); let lit = dot(n, normalize(vec3<f32>(-0.55, -0.45, 0.70))); let shade = smoothstep(0.62, -0.30, lit); let k = mix(0.62, 1.0, smoothstep(0.0, 0.6, lnd.fl.w)); // a building keeps some color near the ground too, as a blossom does
  let e = min(min(q.x, size.x - q.x), min(q.y, size.y - q.y)); let rim = select(0.0, exp(-max(e, 0.0) / max(0.10, 1.7 * m)), i.k.x > 0.0); let eave = select(0.0, smoothstep(0.85, 0.0, size.y - q.y), i.k.x > 0.0 && abs(n.z) < 0.2); let foot = smoothstep(0.7, 0.0, q.y) * step(abs(n.z), 0.2); // the darker edge where a wash dried, the shade under the eave, and the ground's color on the wall's foot
  let pull = textureSampleLevel(ltex, lsam, vec2<f32>(q.x / 2.3, q.y / 17.0) + 0.37 * own, log2(max(256.0 * m / 2.3, 1.0))).r; // a roof's wash runs down it in pulls of the brush
  var g = shade * (0.16 + 0.42 * T.r) + 0.30 * eave * (0.4 + T.b) + 0.10 * foot * T.b + 0.10 * rim; var A = vec3<f32>(0.0); var glow = 0.0; let snow = 1.0 - 0.80 * W.w * smoothstep(0.35, 0.75, n.z);
  switch kind {
    case 1u: { g = (0.46 + 0.80 * pull + 0.35 * shade + 0.30 * rim) * snow; } // the house's roof: dark metal
    case 2u: { g += 0.05; A = 0.22 * P_OCHRE * (0.6 + T.r); } // the shop's walls: sand-colored steel
    case 3u: { g = (0.16 + 0.42 * pull + 0.30 * shade + 0.22 * rim) * snow; } // a roof of bare metal, and the bins
    case 4u: { g = 0.10 + 0.55 * shade * (0.4 + 0.6 * T.r) + 0.25 * eave; A = (0.72 + 0.55 * T.r + 0.35 * rim) * vec3<f32>(0.20, 0.98, 1.10); } // the barn's red
    case 5u: { g += 0.12; A = (0.5 + 0.4 * T.r) * vec3<f32>(0.22, 0.42, 0.72); } // wood
    case 6u: { g = 0.05 + 0.40 * shade + 0.18 * rim; A = (0.34 + 0.62 * T.r) * vec3<f32>(0.10, 0.32, 0.92); } // hay
    case 7u, 16u: { let s = fract(0.9 * q.x / max(size.x, 0.1) + 0.55 * q.y / max(size.y, 0.1) + 0.31 * own); g = 1.55 - 0.85 * smoothstep(0.10, 0.02, abs(s - 0.5) - 0.07) + 0.3 * T.r; glow = select(0.0, night * step(0.36, hash1(own * 3.7 + 1.0)), kind == 7u); } // a window's glass, with the sky in it. Six of ten in the house, the garage and the shop are lit at night (16: those that stay dark)
    case 8u: { g = 1.25 + 0.55 * smoothstep(0.0, size.y, q.y) + 0.35 * T.r; } // an opening: it is dark inside
    case 9u: { g = 1.35 + 0.30 * pull; } // the solar panels
    case 10u: { g = 1.75 + 0.3 * T.r; } // rubber
    case 11u: { g = 0.06 + 0.2 * shade; A = (0.7 + 0.8 * T.r) * P_GREEN * dot(W, vec4<f32>(1.0, 1.1, 0.6, 0.1)); } // what grows in the garden
    case 12u: { g = 0.16 + 0.45 * shade; A = 1.05 * P_GREEN; } // the tractor
    case 13u: { g = 0.12 + 0.62 * shade + 0.2 * T.r; } // the pickup
    case 14u: { g = 0.14 + 0.26 * T.r + 0.26 * shade; } // the porch's screens, and the flue's stone
    case 15u: { g = 0.1; glow = night; } // the yard's lamp
    case 17u: { let D = 1.0 - exp(-max(own, 0.0) / 13.0); let R = paint2(q, vec2<f32>(9.0, 9.0), m, face); g = mix(0.16, 0.74, D) * (0.55 + 0.95 * R.r) + 0.30 * smoothstep(0.55, 0.75, R.b) * D + 0.14 * smoothstep(1.4, 0.0, min(q.y, 15.7 - q.y)); A = 0.10 * P_OCHRE * (1.0 - D); } // a tunnel's rock. own: how far (m) its nearer end is, so the light goes with it
    case 18u: { let D = 1.0 - exp(-max(own, 0.0) / 13.0); let R = paint2(q, vec2<f32>(11.0, 11.0), m, face); let side = smoothstep(1.5, 2.1, abs(q.y)); g = 0.36 * D * (0.7 + 0.6 * R.r) + side * (0.10 + 0.34 * D) * (0.5 + R.b); } // its floor: the road's bare paper in the half dark
    case 19u: { g = 1.05 + 0.4 * T.r; } // its end from afar
    default: { }
  }
  g += select(0.22, -0.10, cam.gnd.y > 0.5) * night * (1.0 - 0.6 * smoothstep(0.35, 0.75, n.z)); g = max(g, 0.0); var c = WHITE * exp(-(g * P_GREY + k * A)); c *= exp(-0.55 * planeShade(i.w) * P_GREY); return vec4<f32>(veil(c, i.m, skyLow(-v)), glow * (1.0 - lost(i.m.y)) * (1.0 - 0.9 * i.m.x));
}
@fragment fn fsYd(i: YdOut) -> @location(0) vec4<f32> { let c = yardOf(i); return vec4<f32>(mix(tone(c.rgb), LIT, c.a), 1.0); } // into the land's own picture (land.js's back)
@fragment fn fsYw(i: YdOut) -> @location(0) vec4<f32> { let c = yardOf(i); return vec4<f32>(mix(c.rgb, LIT, c.a), 1.0); } // and into the small viewport's washes, which turn dark later
// ---- Its lines
// Build 344: a kernel works each line out once a picture for each eye: its place on the screen, the mist and the crowns before it. Up to build 343 each corner of its strip did so, and the driver runs each corner twice: 1900 instructions a corner for 4000 lines
struct YsRow { s: Stroke, f: vec4<f32>, g: vec4<f32> } // the stroke as its eye sees it (brush.wgsl's seenAs). f: the mist and the haze before its start, and before its end. g: how much of it shows at its start and at its end; how much thinner its outline is; its ink
@group(0) @binding(83) var<storage, read> ysi: array<vec4<f32>>; // 6 a line (yard.js's line): brush.wgsl's Stroke: its two ends with its width (m), the points before and after, its way along the whole line. The sixth: what it is (0 an outline, 1 a finer line, and 10 for each step of its ink's color), the size of the thing it draws (m), how strong it is, and for a round thing's side its radius (under 0: the other side; over 100: it runs to the top of a cone)
@group(0) @binding(84) var<storage, read_write> ysw: array<YsRow>;
@group(0) @binding(85) var<storage, read> ysr: array<YsRow>;
struct YsOut {
  @builtin(position) p: vec4<f32>,
  @location(0) @interpolate(linear) q: vec4<f32>, @location(1) @interpolate(flat) l: vec4<f32>, @location(2) @interpolate(flat) m: vec4<f32>, @location(3) @interpolate(flat) k: vec4<f32>, // brush.wgsl's SOut
  @location(4) f: vec3<f32>,                      // the mist and the haze before it, and how much of it shows
  @location(5) @interpolate(flat) t: f32,         // its ink
}
@compute @workgroup_size(64) fn yardC(@builtin(global_invocation_id) gi: vec3<u32>) { // a thread a line
  let i = gi.x; let o = 6u * i; if (o + 5u >= arrayLength(&ysi)) { return; } ysw[i].s.a.w = 0.0; let A = ysi[o]; let B = ysi[o + 1u]; let K = ysi[o + 5u]; var a = A.xyz; var b = B.xyz; let mid = 0.5 * (a + b); let d = distance(mid, cam.eye.xyz); let S = bru.s.x; let show = K.z * smoothstep(2.6, 6.5, K.y * cam.eye.w / (d * S)); if (show < 0.02) { return; } // a detail comes in when it is some px large
  if (K.w != 0.0) { let cone = abs(K.w) > 100.0; let r = abs(K.w) - select(0.0, 100.0, cone); let ax = select(normalize(b - a), vec3<f32>(0.0, 0.0, 1.0), cone); let v = cam.eye.xyz - a; let h = v - ax * dot(v, ax); let l = length(h); if (l < 1.02 * r) { return; } let e = h / l; let f = r * (e * (r / l) + cross(ax, e) * sign(K.w) * sqrt(1.0 - (r / l) * (r / l))); a += f; if (!cone) { b += f; } } // the side of a round thing lies where the eye's way touches it
  let near = vec3<f32>(0.035 + 0.0035 * d); a += (cam.eye.xyz - a) / max(distance(a, cam.eye.xyz), 0.1) * min(near, vec3<f32>(0.3 * d)); b += (cam.eye.xyz - b) / max(distance(b, cam.eye.xyz), 0.1) * min(near, vec3<f32>(0.3 * d)); // it stands a little before its own wall
  let fine = fract(K.x * 0.1) > 0.05; let R = seenAs(Stroke(vec4<f32>(a, A.w), vec4<f32>(b, B.w), ysi[o + 2u], ysi[o + 3u], ysi[o + 4u], vec4<f32>(select(K_INK, K_WIRE, fine), 0.0, 0.0, 0.0))); if (R.a.w <= 0.0) { return; } if (any(abs(0.5 * (R.a.xy + R.b.xy)) > 0.5 * bru.v.xy + abs(0.5 * (R.b.xy - R.a.xy)) + 24.0 * S)) { return; } // (not in the picture. toPx counts from its middle)
  let thin2 = select(clamp(0.4 * A.w * cam.eye.w / (d * S), 0.5, 1.0), 1.0, fine); /* from afar its outline gets thinner than the plane's may */ ysw[i] = YsRow(R, vec4<f32>(mistAt(a, lnd.fl.x, 0.5, 1.0), mistAt(b, lnd.fl.x, 0.5, 1.0)), vec4<f32>(show * mix(vec2<f32>(0.4), vec2<f32>(1.0), vec2<f32>(crowned(a), crowned(b))), thin2, floor(K.x * 0.1))); // a crown before it takes most of a line, and its leaves the rest
}
@vertex fn vsYs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> YsOut {
  let r = spread(ysr[ii].s, vi); let g = ysr[ii].g; let f = ysr[ii].f; let far = (vi & 1u) == 1u; var o: YsOut; o.p = r.p; o.q = r.q; o.l = r.l * vec4<f32>(1.0, g.z, g.z, 1.0); o.m = r.m; o.k = r.k; o.f = vec3<f32>(select(f.xy, f.zw, far), select(g.x, g.y, far)); o.t = g.w; return o;
}
@fragment fn fsYs(i: YsOut) -> @location(0) vec4<f32> { PX = i.p;
  if (pastCorner(i.m, i.q.xy, i.l.x)) { discard; return vec4<f32>(0.0); } var c = 0.0; let ppm = abs(i.l.w); if (i.k.z == K_INK) { let u = i.q.z; let row = i.k.y * 7.3; c = min(inkOf(vec4<f32>(i.q.x / i.l.x, i.q.y * sign(i.l.w) + (tex(u * 5.0, row) - 0.5) * 2.6 * bru.s.x, u, 1.0 + 0.20 * (tex(u * 9.0 + 91.0, row + 3.0) - 0.5)), vec4<f32>(i.l.xyz, ppm), vec4<f32>(i.k.xy, 0.0, hairOf(ppm))), 0.97); } else { c = min(wireOf(SOut(i.p, i.q, i.l, i.m, i.k)).a, 0.97); }
  let lift = (1.0 - 0.95 * i.f.x) * (1.0 - i.f.y * mix(0.80, 1.0, lnd.av.y)); var ink = vec3<f32>(0.075, 0.075, 0.085); if (i.t == 1.0) { ink = vec3<f32>(0.27, 0.20, 0.15); } else if (i.t == 2.0) { ink = vec3<f32>(0.42, 0.37, 0.25); } else if (i.t == 3.0) { ink = vec3<f32>(0.36, 0.36, 0.37); } else if (i.t == 4.0) { ink = WHITE; } // ink, wood, straw, a thin grey, and bare paper on a dark wall
  let a = c * i.f.z * lift; if (a < 0.004) { discard; return vec4<f32>(0.0); } return vec4<f32>(tone(mix(ink, vec3<f32>(0.24, 0.28, 0.33), select(1.0 - lift, 0.0, i.t == 4.0))), a * thin(laidAt(i.p).a));
}
