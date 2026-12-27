// The picture of a body that slides out or in (build 292; proc/slide.js, render/slide.js). The steps fly a plane that does not have it. So the brush draws a copy of the engine's places, turns, marks and paper flags for as long as the slide lasts, and this kernel puts the body into that copy. It writes nothing that a step reads.
// tab: the page's numbers for this frame, 32 bits each: 0 the joints that slide, 1 the sticks and squares, 2 the sticks, 3 how many joints of the plane carry the body, 4-11 those joints, 12-14 their mean place in the design (m). From 16 on 8 numbers a joint that slides: the joint, its place in the design now (m, 3), 0, and its place a slot before (3).
// Then one number a part: 0 it shows as the steps have it, 1 it shows as a part of the body that slides, 2 it does not show
@group(0) @binding(0) var<storage, read_write> pos: array<vec4<f32>>;
@group(0) @binding(1) var<storage, read_write> old: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read_write> trn: array<vec4<f32>>;
@group(0) @binding(3) var<storage, read_write> mrk: array<u32>;
@group(0) @binding(4) var<storage, read_write> pap: array<vec4<f32>>;
@group(0) @binding(5) var<storage, read> tab: array<u32>;
fn f3(o: u32) -> vec3<f32> { return vec3<f32>(bitcast<f32>(tab[o]), bitcast<f32>(tab[o + 1u]), bitcast<f32>(tab[o + 2u])); }
fn qmul(a: vec4<f32>, b: vec4<f32>) -> vec4<f32> { return vec4<f32>(a.w * b.xyz + b.w * a.xyz + cross(a.xyz, b.xyz), a.w * b.w - dot(a.xyz, b.xyz)); }
fn qrot(q: vec4<f32>, v: vec3<f32>) -> vec3<f32> { let t = 2.0 * cross(q.xyz, v); return v + q.w * t + cross(q.xyz, t); }
fn qexp(w: vec3<f32>) -> vec4<f32> { let a = length(w); return vec4<f32>(select(0.5, sin(0.5 * a) / a, a > 1e-6) * w, cos(0.5 * a)); }
var<private> A: array<vec3<f32>, 2>; // the place of the design's own origin as the joints that carry the body have it, now and a slot before
var<private> R: array<vec4<f32>, 2>; // and their turn
fn carrier() { // the mean place and the mean turn of the joints that carry the body: it hangs on them as if it were built there
  let n = tab[3]; var a = vec3<f32>(0.0); var b = vec3<f32>(0.0); var q = vec4<f32>(0.0); var p = vec4<f32>(0.0); let j0 = tab[4]; let o = pos[2u * j0].xyz; let q0 = trn[2u * j0];
  for (var i = 0u; i < n; i++) { let j = tab[4u + i]; a += (pos[2u * j].xyz - o) + pos[2u * j + 1u].xyz; b += (old[3u * j].xyz - o) + old[3u * j + 1u].xyz; let t = trn[2u * j]; let u = qmul(qexp(-trn[2u * j + 1u].xyz), t); q += select(-t, t, dot(t, q0) >= 0.0); p += select(-u, u, dot(u, q0) >= 0.0); }
  R[0] = normalize(q); R[1] = normalize(p); let k = 1.0 / f32(n); let m = f3(12u); A[0] = o + (k * a - qrot(R[0], m)); A[1] = o + (k * b - qrot(R[1], m));
}
@compute @workgroup_size(64) fn slideJ(@builtin(global_invocation_id) gi: vec3<u32>) { // a thread a joint that slides. It reads only joints that stay
  if (gi.x >= tab[0]) { return; } let t = 16u + 8u * gi.x; let j = tab[t]; carrier(); let w = pos[2u * j].w;
  pos[2u * j] = vec4<f32>(A[0] + qrot(R[0], f3(t + 1u)), w); pos[2u * j + 1u] = vec4<f32>(0.0); old[3u * j] = vec4<f32>(A[1] + qrot(R[1], f3(t + 5u)), 0.0); old[3u * j + 1u] = vec4<f32>(0.0); trn[2u * j] = R[0]; trn[2u * j + 1u] = vec4<f32>(0.0);
}
@compute @workgroup_size(64) fn slideP(@builtin(global_invocation_id) gi: vec3<u32>) { // a thread a part
  let p = gi.x; if (p >= tab[1]) { return; } let k = tab[16u + 8u * tab[0] + p]; if (k == 0u) { return; } let nS = tab[2];
  if (p < nS) { mrk[p] = select(96u, 0x40000000u, k == 1u); return; } // (bit 30: a stick with no load on its glue, which the brush takes as at rest)
  let q = p - nS; mrk[p] = select(255u, 0u, k == 1u); if (k == 1u) { for (var i = 0u; i < 6u; i++) { pap[6u * q + i] = vec4<f32>(0.0); } }
}
