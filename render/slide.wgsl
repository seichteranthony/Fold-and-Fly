// The picture of a slide (build 292, anew in build 293; proc/slide.js, render/slide.js). The steps fly the small plane, and the picture shows the bigger one on its way. So the brush draws a copy of the engine's places, turns, marks and paper flags for as long as the slide lasts, and these kernels put the bigger plane into that copy. They write nothing that a step reads.
// A joint of the outer half stands where the steps have its like, plus the way that the half went. Its like may itself be a place that another joint takes, so all is read first (slideG) and then written (slideJ, slideP).
// tab, the page's numbers for this frame, 32 bits each: 0 the picture's own joints, 1 the sticks and squares, 2 the sticks, 3 how many joints of the plane carry the picture, 4-11 those joints, 12-14 their mean place in the design (m), 15 what falls: 0 nothing, 1 it begins to fall in this frame, 2 it falls. 16, 17 how far it fell (m) and for how long the wind let it keep its speed (in slots), and 18, 19 the same a slot before.
// From 32 on 12 numbers a joint: the joint, what it is (0 a place of the design on the plane, 1 a joint that rides, 2 a place that falls), the joint that it rides with, 0, its place or its way in the design now (m, 3), 0, and a slot before (3), 0. Then a number a part: the lowest 2 bits 0 it shows as the steps have it, 1 it shows whole, 2 it does not show, 3 it shows as the part in the other bits stands
@group(0) @binding(0) var<storage, read_write> pos: array<vec4<f32>>;
@group(0) @binding(1) var<storage, read_write> old: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read_write> trn: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read_write> mrk: array<u32>;
@group(0) @binding(4) var<storage, read_write> pap: array<vec4<f32>>;
@group(0) @binding(5) var<storage, read> tab: array<u32>;
@group(0) @binding(6) var<storage, read_write> tmp: array<vec4<f32>>; // what is read first: 0-3 the place of the design's own origin and its turn as the joints that carry the picture have it, now and a slot before; 4-7 the same at the moment when something began to fall; then 6 a joint, one a part (its mark), and 6 a square (its paper)
const HEAD = 32u;
fn f3(o: u32) -> vec3<f32> { return vec3<f32>(bitcast<f32>(tab[o]), bitcast<f32>(tab[o + 1u]), bitcast<f32>(tab[o + 2u])); }
fn f1(o: u32) -> f32 { return bitcast<f32>(tab[o]); }
fn partAt() -> u32 { return 8u + 6u * tab[0]; }
fn paperAt() -> u32 { return partAt() + tab[1]; }
fn qmul(a: vec4<f32>, b: vec4<f32>) -> vec4<f32> { return vec4<f32>(a.w * b.xyz + b.w * a.xyz + cross(a.xyz, b.xyz), a.w * b.w - dot(a.xyz, b.xyz)); }
fn qrot(q: vec4<f32>, v: vec3<f32>) -> vec3<f32> { let t = 2.0 * cross(q.xyz, v); return v + q.w * t + cross(q.xyz, t); }
fn qexp(w: vec3<f32>) -> vec4<f32> { let a = length(w); return vec4<f32>(select(0.5, sin(0.5 * a) / max(a, 1e-9), a > 1e-6) * w, cos(0.5 * a)); }
fn carrier() { // the mean place and the mean turn of the joints that carry the picture: what has no joint in the steps hangs on them as if it were built there
  let n = tab[3]; var a = vec3<f32>(0.0); var b = vec3<f32>(0.0); var q = vec4<f32>(0.0); var p = vec4<f32>(0.0); let j0 = tab[4]; let o = pos[2u * j0].xyz; let q0 = trn[2u * j0];
  for (var i = 0u; i < n; i++) { let j = tab[4u + i]; a += (pos[2u * j].xyz - o) + pos[2u * j + 1u].xyz; b += (old[3u * j].xyz - o) + old[3u * j + 1u].xyz; let t = trn[2u * j]; let u = qmul(qexp(-trn[2u * j + 1u].xyz), t); q += select(-t, t, dot(t, q0) >= 0.0); p += select(-u, u, dot(u, q0) >= 0.0); }
  let R0 = normalize(q); let R1 = normalize(p); let k = 1.0 / f32(n); let m = f3(12u); tmp[0] = vec4<f32>(o + (k * a - qrot(R0, m)), 0.0); tmp[1] = R0; tmp[2] = vec4<f32>(o + (k * b - qrot(R1, m)), 0.0); tmp[3] = R1;
  if (tab[15] == 1u) { tmp[4] = tmp[0]; tmp[5] = R0; tmp[6] = vec4<f32>(tmp[0].xyz - tmp[2].xyz, 0.0); }
}
@compute @workgroup_size(64) fn slideG(@builtin(global_invocation_id) gi: vec3<u32>) { // reads: the first thread the carrier, and each its joint and its part
  let i = gi.x; if (i == 0u) { carrier(); }
  if (i < tab[0]) { let t = HEAD + 12u * i; if (tab[t + 1u] == 1u) { let s = tab[t + 2u]; let o = 8u + 6u * i; tmp[o] = pos[2u * s]; tmp[o + 1u] = pos[2u * s + 1u]; tmp[o + 2u] = old[3u * s]; tmp[o + 3u] = old[3u * s + 1u]; tmp[o + 4u] = trn[2u * s]; tmp[o + 5u] = trn[2u * s + 1u]; } }
  if (i < tab[1]) { let c = tab[HEAD + 12u * tab[0] + i]; if ((c & 3u) == 3u) { let s = c >> 2u; tmp[partAt() + i] = vec4<f32>(bitcast<f32>(mrk[s] & 0x7fffu), f32(mrk[tab[1] + s] >> 12u), 0.0, 0.0); let nS = tab[2]; if (i >= nS) { for (var e = 0u; e < 6u; e++) { tmp[paperAt() + 6u * (i - nS) + e] = pap[6u * (s - nS) + e]; } } } }
}
@compute @workgroup_size(64) fn slideJ(@builtin(global_invocation_id) gi: vec3<u32>) { // a thread a joint of the picture's own
  if (gi.x >= tab[0]) { return; } let t = HEAD + 12u * gi.x; let j = tab[t]; let kind = tab[t + 1u]; let w = pos[2u * j].w; let R0 = tmp[1]; let R1 = tmp[3]; let a = f3(t + 4u); let b = f3(t + 8u);
  if (kind == 1u) { let o = 8u + 6u * gi.x; pos[2u * j] = vec4<f32>(tmp[o].xyz + qrot(R0, a), tmp[o].w); pos[2u * j + 1u] = tmp[o + 1u]; old[3u * j] = vec4<f32>(tmp[o + 2u].xyz + qrot(R1, b), tmp[o + 2u].w); old[3u * j + 1u] = tmp[o + 3u]; trn[2u * j] = tmp[o + 4u]; trn[2u * j + 1u] = tmp[o + 5u]; return; }
  if (kind == 2u) { let H = tmp[5]; pos[2u * j] = vec4<f32>(tmp[4].xyz + qrot(H, a) + tmp[6].xyz * f1(17u) - vec3<f32>(0.0, 0.0, f1(16u)), w); old[3u * j] = vec4<f32>(tmp[4].xyz + qrot(H, b) + tmp[6].xyz * f1(19u) - vec3<f32>(0.0, 0.0, f1(18u)), 0.0); trn[2u * j] = H; }
  else { pos[2u * j] = vec4<f32>(tmp[0].xyz + qrot(R0, a), w); old[3u * j] = vec4<f32>(tmp[2].xyz + qrot(R1, b), 0.0); trn[2u * j] = R0; }
  pos[2u * j + 1u] = vec4<f32>(0.0); old[3u * j + 1u] = vec4<f32>(0.0); trn[2u * j + 1u] = vec4<f32>(0.0);
}
@compute @workgroup_size(64) fn slideP(@builtin(global_invocation_id) gi: vec3<u32>) { // a thread a part
  let p = gi.x; if (p >= tab[1]) { return; } let c = tab[HEAD + 12u * tab[0] + p]; let k = c & 3u; if (k == 0u) { return; } let nS = tab[2];
  // Build 345: and what it is made of, in the upper 20 bits of its count (proc/loot.js; a stick's bit there: proc/ants.js): a part that rides has its own, and a new square what the page names (its material and 1, over the lowest 2 bits; 0: as the steps have it)
  let mat = select(c >> 2u, u32(tmp[partAt() + p].y) + 1u, k == 3u); if (mat != 0u && k != 2u) { let at = tab[1] + p; mrk[at] = (mrk[at] & 0xfffu) | ((mat - 1u) << 12u); }
  if (p < nS) { if (k == 3u) { mrk[p] = bitcast<u32>(tmp[partAt() + p].x); } else { mrk[p] = select(96u, 0x40000000u, k == 1u); } return; } // (bit 30: a stick with no load on its glue, which the brush takes as at rest)
  let q = p - nS; if (k == 3u) { mrk[p] = bitcast<u32>(tmp[partAt() + p].x); for (var i = 0u; i < 6u; i++) { pap[6u * q + i] = tmp[paperAt() + 6u * q + i]; } return; }
  mrk[p] = select(255u, 0u, k == 1u); if (k == 1u) { for (var i = 0u; i < 6u; i++) { pap[6u * q + i] = vec4<f32>(0.0); } }
}
