// The wings' bend, larger than it is (render/flex.js; spec 5.1). Tony, 2026-12-11: "In the final graphics the crease and deflection will be visually amplified." And 2026-12-29: "this is overrepresentation is flight feel stuff not destruction look stuff."
// The brush draws the plane from a copy of the engine's joints, and these kernels bend each half of a wing or a tail in that copy: flexA adds up how the air pulls at each half and lets a spring follow it, flexJ writes the copy, and flexS moves the ends of the sticks that loadC (brush.wgsl) found from the engine's own joints, so a load is read from the true ones. They write nothing that a step reads.
@group(0) @binding(0) var<storage, read> pos: array<vec4<f32>>;
@group(0) @binding(1) var<storage, read> old: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read> adn: array<vec4<f32>>; // the air of the newest step (particle/frame.wgsl): 0 to 2 the plane's frame by columns, and each panel's force on the plane (N, the world's axes)
@group(0) @binding(3) var<storage, read> tab: array<vec2<f32>>; // the design's table: a panel each, then a joint each, then a joint each on the trailing edges (render/flex.js's hems). Its half plus 1 (0: it does not bend), and how far it lies from the middle along the span (m)
@group(0) @binding(4) var<storage, read_write> sta: array<vec4<f32>>; // 0 the plane's way up, then a half each: how far its end is bent (a share of its length), how fast that changes (1/s), and last the plane's way to the right
@group(0) @binding(5) var<storage, read_write> vps: array<vec4<f32>>; // the copy, as pos
@group(0) @binding(6) var<storage, read_write> vol: array<vec4<f32>>; // and as old
@group(0) @binding(7) var<storage, read_write> way: array<vec4<f32>>; // how far each joint of the copy stands off its own place (m)
struct Flex { n: vec4<f32>, k: vec4<f32>, h: array<vec4<f32>, HALVES>, g: array<vec4<f32>, 3>, } // n: the joints, the panels, the sticks, the game time since the picture before (s). k: one over the plane's weight (1/N), the bend for the pull (ONE's), its most, 1: start at rest. h: a half's root (m from the middle), its length (m), how much of its bend shows (0 to 1), 0. g (build 318): how a finger's pull bends the edge of the wing, the tail and the fins (proc/grip.js's BEND)
@group(0) @binding(8) var<uniform> flx: Flex;
@group(0) @binding(9) var<storage, read_write> ldw: array<vec4<f32>>; // brush.wgsl's: 6 a stick, the first four its points
@group(0) @binding(10) var<storage, read> lnk: array<vec4<u32>>;
@compute @workgroup_size(1) fn flexA() {
  let up = adn[2].xyz; sta[0] = vec4<f32>(up, 0.0); sta[1u + HALVES] = vec4<f32>(adn[0].xyz, 0.0); var M: array<f32, HALVES>; for (var i = 0u; i < u32(flx.n.y); i++) { let t = tab[i]; if (t.x > 0.0) { let h = u32(t.x) - 1u; M[h] += dot(adn[AIRH + AIRD * i + 6u].xyz, up) * max(0.0, t.y - flx.h[h].x); } } // the air's turn at each root (Nm)
  for (var h = 0u; h < HALVES; h++) { let b = flx.h[h].y; if (!(b > 0.0)) { sta[1u + h] = vec4<f32>(0.0); continue; }
    let to = flx.k.z * tanh(flx.k.y * M[h] * flx.k.x / (b * flx.k.z)); var x = sta[1u + h].x; var v = sta[1u + h].y; if (flx.k.w > 0.5) { x = to; v = 0.0; } // as a beam under an even load: in proportion to the turn at its root. Its most is soft
    let w = sqrt(9.81 / (ONE * b)); let dt = 0.25 * min(flx.n.w, 0.06); for (var i = 0; i < 4; i++) { v = (v + dt * w * w * (to - x)) / (1.0 + 2.0 * DAMP * w * dt + w * w * dt * dt); x += dt * v; } sta[1u + h] = vec4<f32>(x, v, 0.0, 0.0); } // a wing that its own weight's worth of pull bends so far swings so fast, so a long wing is slower
}
fn beam(t: f32) -> f32 { if (t <= 0.0) { return 0.0; } if (t > 1.0) { return 1.0 + 4.0 / 3.0 * (t - 1.0); } return t * t * (6.0 - 4.0 * t + t * t) / 3.0; } // a beam's bend under an even load, held at 0: 1 at its end
@compute @workgroup_size(64) fn flexJ(@builtin(global_invocation_id) gi: vec3<u32>) {
  let j = gi.x; if (j >= u32(flx.n.x)) { return; } let t = tab[u32(flx.n.y) + j]; var d = vec3<f32>(0.0); if (t.x > 0.0) { let h = u32(t.x) - 1u; let H = flx.h[h]; if (H.y > 0.0) { d = (sta[1u + h].x * H.y * H.z * beam((t.y - H.x) / H.y)) * sta[0].xyz; } }
  var w = 0.0; let e = tab[u32(flx.n.y) + u32(flx.n.x) + j]; if (e.x > 0.0) { let c = u32(e.x) - 1u; let b = flx.g[c]; let u = (e.y - b.x) * b.y; let q = clamp((abs(u) - 1.0) / min(MOST, max(OUT, SQ * b.y)) + 1.0, 0.0, 1.3); let m = select(b.w, b.z, u > 0.0) * q * q; w = 10.0 * e.x + m; d -= m * select(sta[0].xyz, sta[1u + HALVES].xyz, c == 2u); } // a pull down takes the outer end of the edge down, more and more toward its tip, and a fin's toward -x
  way[j] = vec4<f32>(d, 0.0); let v = vec4<f32>(d, 0.0); vps[2u * j] = pos[2u * j] + v; vps[2u * j + 1u] = pos[2u * j + 1u]; vol[3u * j] = vec4<f32>(old[3u * j].xyz + d, w); /* (which edge it is on and how far a finger's pull bends it: brush.wgsl's strokeC leaves the edge's own ink out there) */ vol[3u * j + 1u] = old[3u * j + 1u]; vol[3u * j + 2u] = old[3u * j + 2u];
}
@compute @workgroup_size(64) fn flexS(@builtin(global_invocation_id) gi: vec3<u32>) {
  let k = gi.x; if (k >= u32(flx.n.z) || ldw[6u * k + 4u].w < 0.0) { return; } let a = way[lnk[k].x]; let b = way[lnk[k].y]; let m = 0.5 * (a + b); let o = 6u * k; ldw[o] += a; ldw[o + 1u] += b; ldw[o + 2u] += m; ldw[o + 3u] += m; // (its two ends, and the two places in its middle, which stand apart where it is snapped)
}
