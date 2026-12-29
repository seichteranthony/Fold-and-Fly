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
@vertex fn vsYd(I: YdIn) -> YdOut { var o: YdOut; o.p = cam.vp * vec4<f32>(I.p.xyz, 1.0); o.w = I.p.xyz; o.n = I.n.xyz; o.q = I.q.xy; o.k = vec4<f32>(I.q.zw, I.p.w, I.n.w); o.m = mistAt(I.p.xyz, lnd.fl.x, 0.5, 1.0); return o; }
@vertex fn vsYh(@location(0) p: vec4<f32>) -> @builtin(position) vec4<f32> { return cam.vp * vec4<f32>(p.xyz, 1.0); } // its depth alone: it hides the ink and the crowns behind it
const LIT = vec3<f32>(1.0, 0.80, 0.43); // a lit window at night. It is light and not paint, so dark mode does not turn it
fn yardOf(i: YdOut) -> vec4<f32> { // the wash of a face, and how much of a lit window it is
  let v = cam.eye.xyz - i.w; let d = length(v); let m = d / cam.eye.w; let n0 = normalize(i.n); let face = abs(dot(n0, v / d)); let n = n0; let q = i.q; let size = abs(i.k.xy); let kind = u32(i.k.z + 0.5); let own = i.k.w; let night = lnd.av.y; let W = seasons();
  let T = paint2(q + vec2<f32>(7.3, 3.9) * own, vec2<f32>(13.0, 13.0), m, face); let lit = dot(n, normalize(vec3<f32>(-0.55, -0.45, 0.70))); let shade = smoothstep(0.62, -0.30, lit); let k = mix(0.62, 1.0, smoothstep(0.0, 0.6, lnd.fl.w)); // a building keeps some color near the ground too, as a blossom does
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
    default: { }
  }
  g += select(0.22, -0.10, cam.gnd.y > 0.5) * night * (1.0 - 0.6 * smoothstep(0.35, 0.75, n.z)); g = max(g, 0.0); var c = WHITE * exp(-(g * P_GREY + k * A)); c *= exp(-0.55 * planeShade(i.w) * P_GREY); return vec4<f32>(veil(c, i.m, skyLow(-v)), glow * (1.0 - lost(i.m.y)) * (1.0 - 0.9 * i.m.x));
}
@fragment fn fsYd(i: YdOut) -> @location(0) vec4<f32> { let c = yardOf(i); return vec4<f32>(mix(tone(c.rgb), LIT, c.a), 1.0); } // into the land's own picture (land.js's back)
@fragment fn fsYw(i: YdOut) -> @location(0) vec4<f32> { let c = yardOf(i); return vec4<f32>(mix(c.rgb, LIT, c.a), 1.0); } // and into the small viewport's washes, which turn dark later
// ---- Its lines
struct YsIn { @location(0) a: vec4<f32>, @location(1) b: vec4<f32>, @location(2) p: vec4<f32>, @location(3) n: vec4<f32>, @location(4) u: vec4<f32>, @location(5) k: vec4<f32> } // brush.wgsl's Stroke: its two ends with its width (m), the points before and after, its way along the whole line. k: what it is (0 an outline, 1 a finer line, and 10 for each step of its ink's color), the size of the thing it draws (m), how strong it is, and for a round thing's side its radius (under 0: the other side; over 100: it runs to the top of a cone)
struct YsOut {
  @builtin(position) p: vec4<f32>,
  @location(0) @interpolate(linear) q: vec4<f32>, @location(1) @interpolate(flat) l: vec4<f32>, @location(2) @interpolate(flat) m: vec4<f32>, @location(3) @interpolate(flat) k: vec4<f32>, // brush.wgsl's SOut
  @location(4) f: vec3<f32>,                      // the mist and the haze before it, and how much of it shows
  @location(5) @interpolate(flat) t: f32,         // its ink
}
@vertex fn vsYs(@builtin(vertex_index) vi: u32, I: YsIn) -> YsOut {
  var o: YsOut; o.p = vec4<f32>(2.0, 2.0, 2.0, 1.0); var a = I.a.xyz; var b = I.b.xyz; let mid = 0.5 * (a + b); let d = distance(mid, cam.eye.xyz); let S = bru.s.x; let show = I.k.z * smoothstep(2.6, 6.5, I.k.y * cam.eye.w / (d * S)); if (show < 0.02) { return o; } // a detail comes in when it is some px large
  if (I.k.w != 0.0) { let cone = abs(I.k.w) > 100.0; let r = abs(I.k.w) - select(0.0, 100.0, cone); let ax = select(normalize(b - a), vec3<f32>(0.0, 0.0, 1.0), cone); let v = cam.eye.xyz - a; let h = v - ax * dot(v, ax); let l = length(h); if (l < 1.02 * r) { return o; } let e = h / l; let f = r * (e * (r / l) + cross(ax, e) * sign(I.k.w) * sqrt(1.0 - (r / l) * (r / l))); a += f; if (!cone) { b += f; } } // the side of a round thing lies where the eye's way touches it
  let near = vec3<f32>(0.035 + 0.0035 * d); a += (cam.eye.xyz - a) / max(distance(a, cam.eye.xyz), 0.1) * min(near, vec3<f32>(0.3 * d)); b += (cam.eye.xyz - b) / max(distance(b, cam.eye.xyz), 0.1) * min(near, vec3<f32>(0.3 * d)); // it stands a little before its own wall
  let fine = fract(I.k.x * 0.1) > 0.05; let s = Stroke(vec4<f32>(a, I.a.w), vec4<f32>(b, I.b.w), I.p, I.n, I.u, vec4<f32>(select(K_INK, K_WIRE, fine), 0.0, 0.0, 0.0)); let r = ribbon(s, vi); let thin2 = select(clamp(0.4 * I.a.w * cam.eye.w / (d * S), 0.5, 1.0), 1.0, fine); o.p = r.p; o.q = r.q; o.l = r.l * vec4<f32>(1.0, thin2, thin2, 1.0); /* from afar its outline gets thinner than the plane's may */ o.m = r.m; o.k = r.k; let P = select(a, b, (vi & 1u) == 1u); o.f = vec3<f32>(mistAt(P, lnd.fl.x, 0.5, 1.0), show * mix(0.4, 1.0, crowned(P))); /* a crown before it takes most of a line, and its leaves the rest */ o.t = floor(I.k.x * 0.1); return o;
}
@fragment fn fsYs(i: YsOut) -> @location(0) vec4<f32> { PX = i.p;
  let c = stroked(SOut(i.p, i.q, i.l, i.m, i.k)); let lift = (1.0 - 0.95 * i.f.x) * (1.0 - i.f.y * mix(0.80, 1.0, lnd.av.y)); var ink = vec3<f32>(0.075, 0.075, 0.085); if (i.t == 1.0) { ink = vec3<f32>(0.27, 0.20, 0.15); } else if (i.t == 2.0) { ink = vec3<f32>(0.42, 0.37, 0.25); } else if (i.t == 3.0) { ink = vec3<f32>(0.36, 0.36, 0.37); } else if (i.t == 4.0) { ink = WHITE; } // ink, wood, straw, a thin grey, and bare paper on a dark wall
  let a = c.a * i.f.z * lift; if (a < 0.004) { discard; } return vec4<f32>(tone(mix(ink, vec3<f32>(0.24, 0.28, 0.33), select(1.0 - lift, 0.0, i.t == 4.0))), a * thin(laidAt(i.p).a));
}
