// The renderer's shader: each stick as two half lines from its joints to its middle, read straight from the particle engine's buffers.
// The joints blend between the two newest steps (cam.a.x). A stick with a break since home (mrk: a glued end broken, or the stick snapped)
// is red; otherwise its color warms toward amber as its glue bends, full at the break bend (cam.a.y radians). A snapped stick's halves
// stay on their joints and turn with them. A stick with a cracked end lies at its own length, at most, from its glued end, aimed at the
// joint it left, with nothing across the gap (Tony's call 1A at build 114). With both ends cracked it lies at its own length, at most,
// in the middle between its joints. A stick that pushes spans its joints, so the drawing needs no number of its own.
// The world (the ground and the tree's capsules) is lit triangles from a vertex buffer the CPU makes once (vsW, fsW), and the ground's meter lines are lines (vsL, fsL: build 132).
// A flap's spar has its own rest direction at its root, turned by its flap's angle (build 132, particle/frame.wgsl's flapEnds): its color shows its bend from there.
// Build 147: the paper squares draw too (vsP, fsP), so the paper hides the sticks behind it. The Skeleton button draws the sticks alone, as every build before did.
// Build 148: a square shows while one of its edges is glued, and each loose corner has its own place, on the sheet that the step turns on its hinge (particle/frame.wgsl's papS).
// Build 149: a square with no glued edge shows too, where it flies or where it rests on the ground.
struct Cam {
  vp: mat4x4<f32>,
  a: vec4<f32>,   // the blend between the two newest steps, the glue's break bend (rad), where the flaps start in sqr (vec4s), and the vec4s from there to the spars' rows (particle/engine.js's sqrAt)
  fa: vec4<f32>,  // the newest step's flaps, as the step takes them (FBF.LAYOUT.step's words 28-37): cos a - 1 and sin a for the wing's left and its right
  fb: vec4<f32>,  // the tail, the fins
  fm: vec4<f32>,  // the wing's spar at the split between its halves, and (z, build 205) that split's rib. Build 147, for the paper: w the count of sticks (a square's marks follow the sticks' in mrk)
  eye: vec4<f32>, // the eye's place, and the pixels a meter takes at a meter from it
  floor: vec4<f32>, // the shift of the ground and its lines (build 135): none at home and in a throw. In a cruise the floor's picture follows the plane: whole meters along x and y, and a set depth under the plane's smoothed height. w: how far the lines reach each way from their middle (m)
  gnd: vec4<f32>,  // build 198: the ground's vertices at the world's start (render.js's worldMesh: its mesh, then the far field), then 1 in dark mode (turned), and how far the night closes in round the campfire (close), and where the paper squares' counts start in mrk (feathers)
  pat: vec4<f32>,  // build 199: in the valley, the ground mesh's square (x0, y0, x1, y1), where the terrain draws nothing (fsT): the mesh is the step's own ground there
  fog: vec4<f32>,  // build 199: the terrain's fog to the sky, from x m to y m from the eye
  sun: vec4<f32>,  // build 216: the way to the still light behind the camera that casts the plane's shadow (a unit vector: render.js's LAMP; build 223: it turns with the plane's heading), and lights nothing else; w 1 while the paper casts its shadow's outline
  shu: vec4<f32>,  // where a point p of the world lies on the shadow's picture (smap): across it at dot(p, shu.xyz) + shu.w (0 to 1)
  shv: vec4<f32>,  // and down it
  shc: vec4<f32>,  // x: the plane's middle along the way to that light (m): only what lies under it takes the shadow; y: the outline's half width (px); z: how strong it shows; w: the way to the disc in the sky, its z
  orb: vec4<f32>,  // the disc in the sky: x 0 none, 1 the sun, 2 the moon; y its size (the tangent of its radius); z, w the way to it, its x and its y
  fire: vec4<f32>, // a fire's place in the world, and how far its light reaches (m; 0: none, or it is day)
  firt: vec4<f32>, // its clock (s), how strong it shows (0 to 1: it comes with the night), the picture's size (px)
  grate: vec4<f32>, // a light out of a grate (proc/stirling.js): its place in the world, and how far it reaches (m; 0: none, or it is day)
  gray: vec4<f32>,  // the way that the grate looks (a unit vector), and 1 where the plane's feathers keep their own colors in dark mode (worn)
  grax: vec4<f32>,  // the way to its right (a unit vector), and 1 where the critters keep their own colors in dark mode (litFigure)
}
@group(0) @binding(0) var<uniform> cam: Cam;
// Dark mode (render/tone.js; Tony, 2026-12-15: "This game will require a dark mode with inverted white/black for all graphical features.", and 2026-12-24: it "doesn't mute pizazz"): black and white change places, and each color keeps its hue and its full strength. Every color that a picture gets goes through this one place, here and in the brush (its tone)
fn turnedBy(c: vec3<f32>, dark: f32) -> vec3<f32> {
  if (dark < 0.5) { return c; } let d = (c + 1.0 - max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b))) * 0.93 + 0.045; let l = (d.r + d.g + d.b) / 3.0; return clamp(vec3<f32>(l * 1.03) + (d - l) * 1.7, vec3<f32>(0.0), vec3<f32>(1.0));
}
fn turned(c: vec3<f32>) -> vec3<f32> { return lit(c, cam.gnd.y); }
@group(0) @binding(1) var<storage, read> pos: array<vec4<f32>>; // 2 a joint: the place's high part, its low part (a line needs only the high part)
@group(0) @binding(2) var<storage, read> old: array<vec4<f32>>; // 3 a joint: the place a step before (high, low), then its velocity
@group(0) @binding(3) var<storage, read> lnk: array<vec4<u32>>;
@group(0) @binding(4) var<storage, read> lne: array<vec4<f32>>;
@group(0) @binding(5) var<storage, read> trn: array<vec4<f32>>; // 2 a joint: the turn, then its last step
@group(0) @binding(6) var<storage, read> mrk: array<u32>;       // a stick's breaks since home (bit 0 its glued end i, bit 1 its end j, bit 2 snapped)
@group(0) @binding(7) var<storage, read_write> ends: array<vec4<f32>>; // the accept test's copy of each stick's drawn points (endsC), 4 vec4s a stick
@group(0) @binding(8) var<storage, read> sqr: array<vec4<u32>>; // the paper squares, then the flaps: a word for each stick (4 a vec4), the joints' gear words (build 176), then a row for each spar: its crease's axis (f32 bits), and its surface with its rib
@group(0) @binding(9) var<storage, read> pap: array<vec4<f32>>;  // build 148: each paper square's flap (the particle engine's pap, 6 vec4s a square from build 149): (its sheet's way from its hinge in the world, its kind), (its point's velocity, a cosine), (its way a step before, a sine). A loose square (build 149): (its middle from its first corner's joint, its kind), (its velocity), (its middle a step before), E1, (its spin, the step's time), E2
@group(0) @binding(10) var<storage, read> psd: array<f32>;      // build 147: a word a paper square, 1 or -1: its outside against the cross product of its diagonals (render.js's sides)
@group(0) @binding(11) var<storage, read_write> pout: array<vec4<f32>>; // the accept test's copy of each square's picture (paperC), 5 vec4s a square: its four corners (the first's w: 1 while its paper shows; the second's: its kind), then its first triangle's outside
@group(0) @binding(12) var<storage, read> rst: array<vec4<f32>>; // build 148: each joint's rest place (the particle engine's rst), for a loose corner's place on its sheet
struct Shows { // build 150: the numbers of the kernels that say what shows (visS, visR; build 153: visJ, visP)
  stamp: u32,  // the step that the drawn frame shows
  grace: u32,  // steps: a thing that did not show for this long may leave the step (FBF.LEAVE.grace)
  nq: u32,     // the paper squares
  nj: u32,     // build 153: the joints
  piece: u32,  // build 153: the piece that this frame looks at: its label (its least joint) plus 1, or 0 for none (proc/leave.js's turn)
  gone: u32,   // build 153: where the pieces' table keeps its word a joint for a part that left the step (particle/frame.wgsl's pcG)
  pad0: u32,
  pad1: u32,
}
@group(0) @binding(13) var<uniform> vu: Shows;
@group(0) @binding(14) var<storage, read_write> vis: array<u32>;  // build 150: 2 words a paper square: the step of the newest drawn frame in which it was loose (0: it is not loose), and the step of the newest one in which it showed
@group(0) @binding(15) var<storage, read_write> vout: array<u32>; // build 150: the draw's answer for the page (LAYOUT.shows), 4 words: the first loose square that did not show for the grace, plus 1 (0: none), the loose squares, those that did not show for the grace, the frame's step. Build 153, 4 words more, for the piece that the frame looks at (visP): its label plus 1 when it is a part that did not show for the grace (0: no leave), the newest step at which one of its joints showed, its joints (0: it is no part that can leave), and the label plus 1 that the frame looked at
@group(0) @binding(16) var<storage, read_write> visj: array<u32>; // build 153: a word a joint: the step of the newest drawn frame in which the joint showed (0: none yet)
@group(0) @binding(17) var<storage, read> pcs: array<u32>;        // build 153: the particle engine's pieces (particle/frame.wgsl's pcs): each joint's piece (its least joint), and after 3 words a joint the plane's label. vu.gone: where its word a joint for a part that left starts
struct Aim { // build 208: the numbers of the camera's aim (aimC)
  k: vec4<u32>, // the newest step that the frame draws, the steps since the draw before, 1 where the anchor starts anew, the summaries that the particle engine keeps (FBF.LAYOUT.sumSlots)
  at: vec4<f32>, // the plane's place that the page made this frame's view for (proc/nav.js's at), and the anchor's spring (rad/s of game time)
  j: vec4<f32>,  // build 241: the balance point's jumps that the page took out of that place (proc/nav.js's J, m), and the newest step that it counted them for (u32 bits)
  s: vec4<u32>,  // build 241: x the newest step that sets the plane somewhere (a home, a cruise's start; 0xFFFFFFFF: none), where the view cuts. Build 289: y 1 where the newest slot is a pair, two steps in one (proc/clock.js's two)
}
@group(0) @binding(18) var<uniform> aim: Aim;
@group(0) @binding(19) var<storage, read> sums: array<vec4<f32>>; // the particle engine's summaries: 9 vec4s a step, with the plane's balance point in words 1 to 3, its velocity in 4 to 6 and the step's time in 12
@group(0) @binding(20) var<storage, read_write> anc: array<vec4<f32>>; // the anchor, 3 vec4s: its place, and the game time from the drawn moment to the newest step's end; its velocity; the plane's place at the draw before
@group(0) @binding(21) var<storage, read_write> camw: Cam; // the camera's numbers, as the page wrote them
@group(0) @binding(22) var smap: texture_2d<f32>; // build 216: the paper as the sun sees it (vsS): 1 where paper stops the light
@group(0) @binding(23) var ssam: sampler;
fn shadowLine(w: vec3<f32>) -> f32 { // build 216 (Tony, 2026-12-24, 00:54: "We need a shadow boundary vector from a high noon sun or just off so that we cast a shadow just behind us, generally, for depth feeling. Not filled just the outline for now, respecting the current wing coverage and stuff but no stick shadows. Paper."):
  // and, 01:04: "It's gotta be  chasing light so we can see it when moving."): how strong the outline of the paper's shadow shows at the world's point w. The light stands still behind the camera (render.js's LAMP). The point goes along the light's way onto the shadow's picture, and eight looks round it, a line's half width away on the screen, find an edge: some see paper, and some see none. So the line follows the ground, it is as wide everywhere on the screen, and where one paper lies over another there is no line
  let q = vec2<f32>(dot(w, cam.shu.xyz) + cam.shu.w, dot(w, cam.shv.xyz) + cam.shv.w); let dx = dpdx(q) * cam.shc.y; let dy = dpdy(q) * cam.shc.y;
  if (cam.sun.w < 0.5 || q.x < 0.0 || q.x > 1.0 || q.y < 0.0 || q.y > 1.0 || dot(w, cam.sun.xyz) > cam.shc.x) { return 0.0; }
  var lo = 1.0; var hi = 0.0;
  for (var i = 0u; i < 8u; i++) { let t = 0.7853982 * f32(i); let a = textureSampleLevel(smap, ssam, q + cos(t) * dx + sin(t) * dy, 0.0).r; lo = min(lo, a); hi = max(hi, a); }
  return smoothstep(0.3, 0.7, hi - lo) * cam.shc.z;
}

const AIM_CUT = 2.0; // m: a move of the plane that only a set makes (proc/nav.js's CUT)
const SUMV = 15u; // a summary's vec4s (FBF.LAYOUT.sum; particle/frame.wgsl)
fn aimJump(s: u32) -> vec4<f32> { // build 241 (Tony, 2026-12-25, 17:29: "View never jumps."): how far the plane's balance point jumped in step s, because a part came off or joined: the move past the plane's own, in a step whose summary names another generation of the pieces (word 24). w: 1 where the step is a set
  let a = SUMV * (s % aim.k.w); let b = SUMV * ((s + aim.k.w - 1u) % aim.k.w); let ga = bitcast<u32>(sums[a + 6u].x); let gb = bitcast<u32>(sums[b + 6u].x); let d = sums[a].yzw - sums[b].yzw;
  if (s == aim.s.x || dot(d, d) > AIM_CUT * AIM_CUT) { return vec4<f32>(0.0, 0.0, 0.0, 1.0); }
  return vec4<f32>(select(d - 0.5 * sums[a + 3u].x * (sums[a + 1u].xyz + sums[b + 1u].xyz), vec3<f32>(0.0), ga == gb), 0.0);
}
@compute @workgroup_size(1) fn aimC() { // build 208: the view follows the plane where this frame draws it. The plane's balance point blends over the newest slot as its joints do, an anchor follows it on a critically damped spring in game time
  // (the exact step of proc/nav.js's ease), and the view moves by the way from the page's own guess to that anchor. The GPU alone knows how long the newest steps were: in a hit they are up to 32 times shorter than the page counts
  // Build 289 (Tony, 2026-12-27: "The plane is juddering in flight rn. Just the plane."): the joints blend over the newest slot, and a slot can be two steps long (build 287's pairs). So the balance point blends from the slot's start too, and the slot's time is that of both steps
  let N = aim.k.w; let two = aim.s.y == 1u; let o1 = SUMV * (aim.k.x % N); let om = SUMV * ((aim.k.x + N - 1u) % N); let o0 = select(om, SUMV * ((aim.k.x + N - 2u) % N), two); let al = camw.a.x; let w = aim.at.w;
  var b1 = sums[o1].yzw; let v1 = sums[o1 + 1u].xyz; let d1 = sums[o1 + 3u].x + select(0.0, sums[om + 3u].x, two); var b0 = sums[o0].yzw;
  // build 241: the place less all jumps of the balance point, the page's count (aim.j) and those of the steps that the page does not know yet
  var J = aim.j.xyz; var anew = aim.k.z == 1u; let kc = bitcast<u32>(aim.j.w); var last = vec4<f32>(0.0, 0.0, 0.0, 1.0); if (aim.k.x > 0u) { last = aimJump(aim.k.x); } if (two) { let q = aimJump(aim.k.x - 1u); last = vec4<f32>(last.xyz + q.xyz, max(last.w, q.w)); }
  for (var i = 0u; i < min(aim.k.x - min(kc, aim.k.x), N - 2u); i++) { let q = aimJump(aim.k.x - i); J += q.xyz; if (q.w > 0.5 && i < aim.k.y) { anew = true; } }
  if (last.w > 0.5) { b0 = b1 - d1 * v1; } else { b0 += last.xyz; } // a set: the plane had no step before it
  b0 -= J; b1 -= J; let g = mix(b0, b1, al); var dt = anc[0].w - (1.0 - al) * d1; // the game time since the draw before: from its moment to its newest step's end, the steps since, less the way back from the newest step's end to this moment
  for (var i = 0u; i < min(aim.k.y, N - 2u); i++) { dt += sums[SUMV * ((aim.k.x - i) % N) + 3u].x; }
  var x = anc[0].xyz; var v = anc[1].xyz; let g0 = anc[2].xyz;
  if (anew || distance(g, g0) > AIM_CUT) { v = v1; x = g - (2.0 / w) * v1; }
  else if (dt > 0.0) { let sl = (g - g0) / dt; let ex = exp(-w * dt); let y = x - g0 + (2.0 / w) * sl; let z = v - sl; let t = dt * (z + w * y); x = g - (2.0 / w) * sl + ex * (y + t); v = sl + ex * (z - w * t); }
  anc[0] = vec4<f32>(x, (1.0 - al) * d1); anc[1] = vec4<f32>(v, 0.0); anc[2] = vec4<f32>(g, 0.0);
  let d = x + (2.0 / w) * v - aim.at.xyz;
  camw.vp[3] = camw.vp * vec4<f32>(-d, 1.0); camw.eye = vec4<f32>(camw.eye.xyz + d, camw.eye.w);
}

struct VOut {
  @builtin(position) p: vec4<f32>,
  @location(0) c: vec4<f32>,
}

fn qrot(q: vec4<f32>, v: vec3<f32>) -> vec3<f32> { let t = 2.0 * cross(q.xyz, v); return v + q.w * t + cross(q.xyz, t); }
fn flapEnds(k: u32, e0: vec3<f32>) -> array<vec3<f32>, 2> { // stick k's rest direction at each end now: its own, and at a flap spar's root end its own turned about the crease by its group's angle
  var er = array<vec3<f32>, 2>(e0, e0); let base = u32(cam.a.z); let w = sqr[base + (k >> 2u)][k & 3u] & 0xffffu;
  if (w != 0u) {
    let t = sqr[base + u32(cam.a.w) + (w >> 1u) - 1u]; let ax = bitcast<vec3<f32>>(t.xyz);
    var cs = cam.fm.xy; let g = t.w & 7u; let r = f32(t.w >> 3u) - 64.0; // (build 205: its surface and its rib, as particle/frame.wgsl's flapCS)
    if (g == 2u) { cs = cam.fb.xy; } else if (g == 3u) { cs = cam.fb.zw; } else if (r < cam.fm.z) { cs = cam.fa.xy; } else if (r > cam.fm.z) { cs = cam.fa.zw; }
    let v = e0 + cs.x * e0 + cs.y * cross(ax, e0);
    if ((w & 1u) != 0u) { er[1] = v; } else { er[0] = v; }
  }
  return er;
}
fn legUp(j: u32) -> vec3<f32> { return vec3<f32>(0.0, 0.0, mix(old[3u * j + 1u].w, pos[2u * j + 1u].w, cam.a.x)); } // build 212: how far the ground bends joint j's leg (particle/frame.wgsl's press): its wheel or pin stands on the ground while the plane sinks on its springy wires. 0 for every other joint
fn stickEnds(k: u32) -> array<vec3<f32>, 4> { // stick k as the page draws it: (end i, the middle of i's half, the middle of j's half, end j), its joints blended between the two newest steps
  let lk = lnk[k]; let m = mrk[k]; let L = bitcast<f32>(lk.z);
  let pa = mix(old[3u * lk.x].xyz, pos[2u * lk.x].xyz, cam.a.x) + legUp(lk.x);
  let pb = mix(old[3u * lk.y].xyz, pos[2u * lk.y].xyz, cam.a.x) + legUp(lk.y);
  if ((m & 4u) != 0u) { let er = flapEnds(k, lne[3u * k].xyz); let hl = 0.5 * L; return array<vec3<f32>, 4>(pa, pa + hl * qrot(trn[2u * lk.x], er[0]), pb - hl * qrot(trn[2u * lk.y], er[1]), pb); } // a snapped stick: each half along its joint's turn
  var qa = pa; var qb = pb;
  if ((m & 3u) != 0u) { // a cracked end: the stick's own length at most, from its glued end toward the joint it left, or in the middle with both ends cracked
    let dv = pb - pa; let l = length(dv); let u = dv / max(l, 1e-12); let d = min(l, L);
    if ((m & 3u) == 1u) { qa = pb - d * u; } else if ((m & 3u) == 2u) { qb = pa + d * u; } else { let c = 0.5 * (pa + pb); qa = c - 0.5 * d * u; qb = c + 0.5 * d * u; }
  }
  let mid = 0.5 * (qa + qb);
  return array<vec3<f32>, 4>(qa, mid, mid, qb);
}

fn acrossV(t: u32, half: u32, tip: bool) -> VOut { // build 221: paper tie t's vertex, when a stick lies across its bare square along it (particle/frame.wgsl's ACROSS): from corner to corner, and where its glue let go in the middle between them at its own length, in red as every damaged stick. Else every vertex of it at one point off the view
  let nS = u32(cam.fm.w); let lk = lnk[nS + t]; let m = mrk[nS + (t >> 1u)]; var o: VOut; o.p = vec4<f32>(2.0, 2.0, 2.0, 1.0); o.c = vec4<f32>(0.17, 0.21, 0.19, 1.0);
  if (m < 256u || ((m >> 9u) & 1u) != (t & 1u)) { return o; }
  let pa = mix(old[3u * lk.x].xyz, pos[2u * lk.x].xyz, cam.a.x); let pb = mix(old[3u * lk.y].xyz, pos[2u * lk.y].xyz, cam.a.x); let c = 0.5 * (pa + pb); var h = 0.5 * (pb - pa);
  if ((m & 1024u) != 0u) { h = h * min(1.0, 0.5 * bitcast<f32>(lk.z) / max(length(h), 1e-12)); o.c = vec4<f32>(0.9, 0.08, 0.06, 1.0); }
  o.p = cam.vp * vec4<f32>(select(select(c - h, c + h, half == 1u), c, tip), 1.0);
  return o;
}
@vertex fn vs(@builtin(vertex_index) vi: u32) -> VOut { // 4 vertices a stick: its half at joint i (to the middle), then its half at joint j (from the middle). Build 221: past the sticks, the paper's ties
  let k = vi >> 2u; let half = (vi >> 1u) & 1u; let tip = (vi & 1u) == half; // tip: the vertex at the middle
  if (k >= u32(cam.fm.w)) { return acrossV(k - u32(cam.fm.w), half, tip); }
  let lk = lnk[k]; let p = stickEnds(k);
  let e = normalize(pos[2u * lk.y].xyz - pos[2u * lk.x].xyz);
  let er = flapEnds(k, lne[3u * k].xyz); // a link's rest direction (3 vec4s a link: particle/frame.wgsl), each end's own
  let at = select(select(p[0], p[3], half == 1u), select(p[1], p[2], half == 1u), tip);
  let bend = max(length(qrot(trn[2u * lk.x], er[0]) - e), length(qrot(trn[2u * lk.y], er[1]) - e));
  let st = clamp(bend / cam.a.y, 0.0, 1.0);
  let ink = vec3<f32>(0.17, 0.21, 0.19);
  let warm = vec3<f32>(0.85, 0.6, 0.2);
  let red = vec3<f32>(0.9, 0.08, 0.06);
  var o: VOut;
  o.p = cam.vp * vec4<f32>(at, 1.0);
  if ((mrk[k] & 64u) != 0u) { o.p = vec4<f32>(2.0, 2.0, 2.0, 1.0); } // build 152: a stick of a part that left the step (particle/frame.wgsl's B_GONE) draws no more: every vertex of it at one point off the view
  o.c = vec4<f32>(select(mix(ink, warm, st), red, mrk[k] != 0u), 1.0);
  return o;
}

struct WOut {
  @builtin(position) p: vec4<f32>,
  @location(0) c: vec3<f32>,
  @location(1) w: vec3<f32>,
}
@vertex fn vsW(@builtin(vertex_index) vi: u32, @location(0) p: vec3<f32>, @location(1) n: vec3<f32>, @location(2) c: vec3<f32>) -> WOut { // the world: a light from above and in front, and a soft fill. The ground's
  // triangles are the first cam.gnd.x vertices (build 198, render.js's worldMesh: the mesh near home, and the far field around it), and only they take the floor's shift
  var o: WOut;
  o.w = p + select(vec3<f32>(0.0), cam.floor.xyz, f32(vi) < cam.gnd.x);
  o.p = cam.vp * vec4<f32>(o.w, 1.0);
  o.c = c * (0.55 + 0.45 * max(0.0, dot(n, normalize(vec3<f32>(-0.3, -0.5, 0.8)))));
  return o;
}
@fragment fn fsW(i: WOut) -> @location(0) vec4<f32> {
  return vec4<f32>(turned(mix(i.c, vec3<f32>(0.13, 0.12, 0.1), shadowLine(i.w))), 1.0);
}
struct TOut {
  @builtin(position) p: vec4<f32>,
  @location(0) c: vec3<f32>,
  @location(1) w: vec3<f32>,
}
@vertex fn vsT(@location(0) p: vec3<f32>, @location(1) n: vec3<f32>, @location(2) c: vec3<f32>) -> TOut { // build 199: the valley's terrain (render.js's tiles), lit as the world is
  var o: TOut;
  o.p = cam.vp * vec4<f32>(p, 1.0);
  o.c = c * (0.55 + 0.45 * max(0.0, dot(n, normalize(vec3<f32>(-0.3, -0.5, 0.8)))));
  o.w = p;
  return o;
}
@fragment fn fsT(i: TOut) -> @location(0) vec4<f32> { // nothing over the ground mesh's square (the mesh draws the step's own ground there), and a fog to the sky's color with the distance
  let line = shadowLine(i.w);
  if (i.w.x > cam.pat.x && i.w.x < cam.pat.z && i.w.y > cam.pat.y && i.w.y < cam.pat.w) { discard; return vec4<f32>(0.0); }
  let f = smoothstep(cam.fog.x, cam.fog.y, distance(i.w, cam.eye.xyz));
  return vec4<f32>(turned(mix(mix(i.c, vec3<f32>(0.13, 0.12, 0.1), line), vec3<f32>(0.95, 0.9, 0.84), f)), 1.0);
}
struct OOut {
  @builtin(position) p: vec4<f32>,
  @location(0) q: vec2<f32>,
}
@vertex fn vsO(@builtin(vertex_index) vi: u32) -> OOut { // build 216 (Tony, 2026-12-24, 01:08: "It's just the shadow and a thing on a big orbit in the sky that is occluded by the horizon plus a little"): the sun's or the moon's square, farther off than everything else, so the ground and the plane hide it
  var o: OOut; let k = vi % 6u; o.q = 1.15 * vec2<f32>(select(-1.0, 1.0, k == 1u || k == 2u || k == 4u), select(-1.0, 1.0, k == 2u || k == 4u || k == 5u));
  let d = vec3<f32>(cam.orb.zw, cam.shc.w); let a = normalize(cross(d, select(vec3<f32>(0.0, 0.0, 1.0), vec3<f32>(0.0, 1.0, 0.0), abs(d.z) > 0.99))); let b = cross(a, d);
  o.p = cam.vp * vec4<f32>(cam.eye.xyz + 100.0 * (d + cam.orb.y * (o.q.x * a + o.q.y * b)), 1.0); o.p.z = 0.999999 * o.p.w;
  if (cam.orb.x < 0.5) { o.p = vec4<f32>(2.0, 2.0, 2.0, 1.0); }
  return o;
}
@fragment fn fsO(i: OOut) -> @location(0) vec4<f32> { // a disc, or the crescent that a second disc leaves of it, in one flat color: a stand-in until the brush draws them
  let r = length(i.q); let e = max(fwidth(r), 1e-4); let m = length(i.q - vec2<f32>(0.42, 0.18)); let n = max(fwidth(m), 1e-4);
  let moon = cam.orb.x > 1.5; let full = 1.0 - smoothstep(1.0 - e, 1.0 + e, r);
  return vec4<f32>(turned(select(vec3<f32>(0.93, 0.5, 0.22), vec3<f32>(0.42, 0.47, 0.58), moon)), full * select(1.0, smoothstep(0.86 - n, 0.86 + n, m), moon));
}
struct LOut {
  @builtin(position) p: vec4<f32>,
  @location(0) w: vec3<f32>,
}
@vertex fn vsL(@location(0) p: vec3<f32>, @location(1) p2: vec3<f32>) -> LOut { // the ground's lines a meter apart, so a glide shows its motion over it (build 131: a stand-in until the valley's floor). Build 132 draws them as
  // lines: the ground's own shader drew them at build 131, with a derivative and a quotient in every pixel of the ground
  // Build 135: a line that crosses the eye's plane is cut here, 0.1 m in front of the eye, with its other end (p2). The software GPU drew no line with an end behind the eye, so the cut is not left to a GPU
  var o: LOut; var q = p + cam.floor.xyz; let r = p2 + cam.floor.xyz; var c = cam.vp * vec4<f32>(q, 1.0); let c2 = cam.vp * vec4<f32>(r, 1.0);
  if (c.w < 0.1 && c2.w > 0.1) { let t = (0.1 - c.w) / (c2.w - c.w); q = mix(q, r, t); c = mix(c, c2, t); }
  o.p = c;
  o.w = q;
  return o;
}
@fragment fn fsL(i: LOut) -> @location(0) vec4<f32> { // a line is a pixel wide, and it fades where a meter of the ground takes less than two pixels: cam.eye.w / d pixels across the view at the distance d,
  // times the eye's height over d for the ground seen at a low angle. Build 135: it also fades over the outer 30% of the lines' field (cam.floor.w m each way from its middle), so the field's end
  // shows on no screen: a dense screen still drew the lines at a quarter of their strength there
  let v = cam.eye.xyz - i.w; let d = max(length(v), 1e-3); let px = cam.eye.w * abs(v.z) / (d * d);
  let rim = max(abs(i.w.x - cam.floor.x), abs(i.w.y - cam.floor.y)); let edge = clamp((cam.floor.w - rim) / (0.3 * cam.floor.w), 0.0, 1.0);
  return vec4<f32>(turned(vec3<f32>(0.55, 0.62, 0.45) * 0.9136 * 0.78), clamp(1.0 - 2.0 / max(px, 1e-6), 0.0, 1.0) * edge);
}

struct GOut {
  @builtin(position) p: vec4<f32>,
  @location(0) a: f32,
}
@vertex fn vsG(@builtin(instance_index) t: u32, @location(0) q: vec4<f32>) -> GOut { // build 213: the ghosts of the missing legs (render.js's ghosts), a line for each wire: its ends in the world, and w how strong it shows. Three copies a pixel apart make a line two pixels wide
  let s = vec2<f32>(length(vec3<f32>(cam.vp[0].x, cam.vp[1].x, cam.vp[2].x)), length(vec3<f32>(cam.vp[0].y, cam.vp[1].y, cam.vp[2].y))) / cam.eye.w; // a pixel across the view and up it, in clip space
  var o: GOut; o.p = cam.vp * vec4<f32>(q.xyz, 1.0); o.p = vec4<f32>(o.p.xy + o.p.w * s * vec2<f32>(f32(t & 1u), f32(t >> 1u)), o.p.zw); o.a = q.w;
  return o;
}
@fragment fn fsG(i: GOut) -> @location(0) vec4<f32> { return vec4<f32>(turned(vec3<f32>(0.97, 0.98, 1.0)), i.a); }

struct COut { @builtin(position) p: vec4<f32>, @location(0) c: vec4<f32> }
@vertex fn vsC(@builtin(instance_index) t: u32, @location(0) q: vec4<f32>) -> COut { // build 214: the spider's crane and its web string (render.js's crane), as lines two pixels wide, as the ghosts are. q: a place in the world, and w what the line is there and how strong it shows: 0 to 1 a stick of the crane, 2 to 3 the web,
  // and 4 to 5 a strand's end on the plane: q.x is its joint's number then, and the joint stands where this frame draws it
  let s = vec2<f32>(length(vec3<f32>(cam.vp[0].x, cam.vp[1].x, cam.vp[2].x)), length(vec3<f32>(cam.vp[0].y, cam.vp[1].y, cam.vp[2].y))) / cam.eye.w;
  let w = q.w - select(0.0, 4.0, q.w >= 6.0); var x = q.xyz; var o: COut; o.c = vec4<f32>(0.3, 0.24, 0.16, w);
  if (w >= 2.0) { o.c = vec4<f32>(0.98, 0.99, 1.0, w - 2.0); } if (w >= 4.0) { let j = u32(q.x + 0.5); x = mix(old[3u * j].xyz, pos[2u * j].xyz, cam.a.x); o.c.w = w - 4.0; }
  o.p = cam.vp * vec4<f32>(x, 1.0); o.p = vec4<f32>(o.p.xy + o.p.w * s * vec2<f32>(f32(t & 1u), f32(t >> 1u)), o.p.zw);
  return o;
}
@fragment fn fsC(i: COut) -> @location(0) vec4<f32> { PX = i.p; return vec4<f32>(turned(i.c.rgb), i.c.a); }

// ---- The birds (build 237). Outside our drawing a bird is a cartoon on cut paper that lies over the page; each part of it that touches something of ours turns into brush strokes in the drawing (Tony, 2026-12-25: "cartoon paper cutouts ... to the standard line art of our drawing", "just the individual feather, etc.")
// The cutout: its mesh (render/bird.js) goes into a small picture of its own (vsB, fsB), and then that picture lies over the page with its ink edge, its rim of paper and its shadow (vsQ, fsQ)
struct BOut { @builtin(position) p: vec4<f32>, @location(0) c: vec4<f32>, @location(1) n: vec3<f32>, @location(2) w: vec3<f32>, @location(3) @interpolate(flat) cut: f32 } // cut (build 369): 1 for cut paper, 0 for what is of our drawing
fn birdAt(g: vec4<f32>) -> vec3<f32> { // where a bird that holds on counts its places from: g.xy: two joints of the plane plus 1 (0: none), g.z: the share of the way from the first to the second, so its beak stays on the part that this frame draws
  if (g.x < 0.5) { return vec3<f32>(0.0); } let a = u32(g.x + 0.5) - 1u; let b = u32(g.y + 0.5) - 1u;
  return mix(mix(old[3u * a].xyz, pos[2u * a].xyz, cam.a.x), mix(old[3u * b].xyz, pos[2u * b].xyz, cam.a.x), g.z);
}
fn birdMid(m: vec4<f32>, all: f32) -> vec2<f32> { return select(m.xy / max(m.w, 1e-6), vec2<f32>(0.0), all > 0.5); } // where a picture's place counts from: the bird's middle on the screen, or the screen's own middle for a picture as large as the screen (mid.w 1, build 279: a bird that reaches past the eye)
struct BTurn { x: vec4<f32>, y: vec4<f32>, z: vec4<f32> } // build 251: a bird's turn and size, and its place, in rows: a mesh stays in the bird's own frame, and its vertices name their row of the table in their fourth byte of color
@group(0) @binding(29) var<uniform> birdTurn: array<BTurn, 64>;
@vertex fn vsB(@location(0) q0: vec3<f32>, @location(1) out0: vec4<f32>, @location(2) n0: vec4<f32>, @location(3) c: vec4<f32>, @location(4) g: vec4<f32>, @location(5) mid: vec4<f32>, @location(6) crop: vec4<f32>) -> BOut { // each bird two times: its colors, and its ink, the same mesh g.w px wider and a little deeper,
  // so a line shows round each part. mid: the bird's place; crop: the middle of its picture from there and its half size, in shares of the screen's half (none: straight onto the screen, for what a bird carries: it is of our drawing)
  let T = birdTurn[u32(c.a * 255.0 + 0.5)]; let turn = transpose(mat3x3<f32>(T.x.xyz, T.y.xyz, T.z.xyz)); let size = length(T.x.xyz); let q = turn * q0 + vec3<f32>(T.x.w, T.y.w, T.z.w); let out = turn * out0.xyz / size; let n = turn * n0.xyz / size;
  let base0 = birdAt(g); var x = q + base0; let e = cam.eye.xyz;
  if (g.w > 0.0) { let d = distance(x, e); let px = d / cam.eye.w; let l = length(out); x += (g.w * px / max(l, 1e-6)) * out * step(0.5, l); x += (select(2.0, 10.0, dot(out, n) > 0.5) * g.w * px / d) * (x - e); }
  let m = cam.vp * vec4<f32>(mid.xyz + base0, 1.0); var o: BOut; o.p = cam.vp * vec4<f32>(x, 1.0); if (crop.z > 0.0) { o.p = vec4<f32>((o.p.xy - (birdMid(m, mid.w) + crop.xy) * o.p.w) / crop.zw, o.p.zw); } o.c = vec4<f32>(c.rgb, g.w); o.n = n; o.w = e - x; o.cut = step(1e-9, crop.z); return o;
}
@fragment fn fsZ() {} // build 331: the bird itself, for the depth alone
@fragment fn fsB(i: BOut) -> @location(0) vec4<f32> { // flat color with one step of shade, as a cartoon has it
  if (i.c.a > 0.0) { return vec4<f32>(ours(vec3<f32>(0.10, 0.095, 0.09), i.cut), 1.0); }
  var n = normalize(i.n); n = select(-n, n, dot(n, i.w) >= 0.0); let l = dot(n, normalize(vec3<f32>(-0.35, -0.5, 0.8)));
  return vec4<f32>(ours(i.c.rgb * mix(0.74, 1.04, smoothstep(0.02, 0.06, l)), i.cut), 1.0);
}
fn ours(c: vec3<f32>, cut: f32) -> vec3<f32> { if (cut > 0.5) { return kept(c); } return turned(c); }
@group(0) @binding(24) var birdPic: texture_2d<f32>;
@group(0) @binding(25) var birdSam: sampler;
@group(0) @binding(26) var birdNoise: texture_2d<f32>; // smooth noise of 256 by 256 for the paper's grain and the brush's hairs: the brush lab's own (render/brush.js's noise)
struct QOut { @builtin(position) p: vec4<f32>, @location(0) @interpolate(linear) q: vec2<f32>, @location(1) @interpolate(flat) t: vec4<f32>, @location(2) @interpolate(flat) w: vec4<f32>, @location(3) @interpolate(flat) z: vec4<f32>, @location(4) @interpolate(flat) f: f32 }
fn birdCard(vi: u32, g: vec4<f32>, mid: vec4<f32>, crop: vec4<f32>, tile: vec4<f32>, w: vec4<f32>, z: vec4<f32>) -> QOut { // tile: the picture's place in birdPic (its corner and its size, 0 to 1). w: the widths of the ink edge, of the paper's rim and of the shadow's soft edge, and how far the shadow falls (px). z: the picture's size on the screen (px), the bird's span (px), its seed
  let c = vec2<f32>(f32(vi & 1u), f32(vi >> 1u)); let m = cam.vp * vec4<f32>(mid.xyz + birdAt(g), 1.0); var o: QOut; o.p = vec4<f32>(2.0, 2.0, 2.0, 1.0); if (m.w <= 0.0 && mid.w < 0.5) { return o; }
  o.p = vec4<f32>(birdMid(m, mid.w) + crop.xy + crop.zw * (2.0 * c - 1.0), select(0.0, clamp(m.z / m.w, 0.0, 1.0), m.w > 0.0), 1.0); o.q = vec2<f32>(c.x, 1.0 - c.y) * z.xy; o.t = tile; o.w = w; o.z = z; o.f = 1.0 - (mid.w - step(0.5, mid.w)) / 0.4; return o; // (build 331: as deep as the bird's middle, for fsN. The paper itself lies over everything that is there before it). f: how much of the picture shows (a hit's mark at night with no lantern). mid.w has it: 0.4 of what is gone, on top of the 1 for a picture as large as the screen
}
@vertex fn vsQ(@builtin(vertex_index) vi: u32, @location(4) g: vec4<f32>, @location(5) mid: vec4<f32>, @location(6) crop: vec4<f32>, @location(7) tile: vec4<f32>, @location(8) w: vec4<f32>, @location(9) z: vec4<f32>) -> QOut { return birdCard(vi, g, mid, crop, tile, w, z); }
fn birdN(u: f32, v: f32) -> f32 { return textureSampleLevel(birdNoise, birdSam2, vec2<f32>(u, v) * 0.00390625, 0.0).r; }
@group(0) @binding(27) var birdSam2: sampler; // it repeats; birdSam does not
const FAR = 32.0; // how far the pictures of the distance reach (their own px, 2 of the bird's picture each)
struct DOut { @builtin(position) p: vec4<f32>, @location(0) @interpolate(flat) t: vec4<f32>, @location(1) @interpolate(flat) n: i32 }
@vertex fn vsD(@builtin(vertex_index) vi: u32, @location(0) t: vec4<f32>, @location(1) r: vec4<f32>) -> DOut { var o: DOut; o.p = vec4<f32>(4.0 * f32(vi & 1u) - 1.0, 4.0 * f32(vi >> 1u) - 1.0, 0.0, 1.0); o.t = t; o.n = i32(r.x); return o; } // over one bird's tile. t: the tile's corner and size (px of birdPic). r.x: how far this bird's rim and shadow reach (at most FAR)
fn birdHas(x: f32, y: f32, t: vec4<f32>, S: vec2<f32>) -> f32 { if (x < t.x || x > t.x + t.z) { return 0.0; } return textureSampleLevel(birdPic, birdSam, vec2<f32>(x, y) / S, 0.0).a; }
@fragment fn fsD(i: DOut) -> @location(0) vec4<f32> { // first along the rows: how far the nearest covered place lies, 1 at FAR or more. Build 251: from the place itself outward, and it stops at the first one that it meets, so a covered place reads once in place of 49 times
  let S = vec2<f32>(textureDimensions(birdPic)); let q = 2.0 * i.p.xy; for (var k = 0; k <= i.n; k++) { let f = 2.0 * f32(k); var a = birdHas(q.x + f, q.y, i.t, S); if (k > 0) { a = max(a, birdHas(q.x - f, q.y, i.t, S)); } if (a > 0.02) { return vec4<f32>(min(1.0, max(0.0, f32(k) + 0.5 - a) / FAR), 0.0, 0.0, 1.0); } }
  return vec4<f32>(1.0, 0.0, 0.0, 1.0);
}
@fragment fn fsE(i: DOut) -> @location(0) vec4<f32> { // then down the columns: the straight distance, until no further row can be nearer. Build 252: no row past the texture's end, since a read there gives 0, which is a bird: a picture as high as its texture had a black line under it
  let c = vec2<i32>(i.p.xy); let lo = i32(0.5 * i.t.y); let hi = min(i32(0.5 * (i.t.y + i.t.w)), i32(textureDimensions(birdPic).y) - 1); var d = FAR * FAR; for (var k = 0; k <= i.n; k++) { let kk = f32(k * k); if (kk >= d) { break; }
    if (c.y + k <= hi) { let x = textureLoad(birdPic, c + vec2<i32>(0, k), 0).r * FAR; if (x < FAR - 0.1) { d = min(d, x * x + kk); } } if (k > 0 && c.y - k >= lo) { let x = textureLoad(birdPic, c - vec2<i32>(0, k), 0).r * FAR; if (x < FAR - 0.1) { d = min(d, x * x + kk); } } }
  return vec4<f32>(min(1.0, sqrt(d) / FAR), 0.0, 0.0, 1.0);
}
@group(0) @binding(28) var birdFar: texture_2d<f32>;
fn birdTop(i: QOut) -> f32 { return FAR * i.z.x / (0.5 * i.t.z * f32(textureDimensions(birdPic).x)); } // the farthest that the picture of the distance knows (px on the screen)
fn birdOff(i: QOut, q: vec2<f32>) -> f32 { // how far a point lies from the bird on the screen (px)
  let h = 0.5 / vec2<f32>(textureDimensions(birdFar)); let v = textureSampleLevel(birdFar, birdSam, clamp(i.t.xy + i.t.zw * q / i.z.xy, i.t.xy + h, i.t.xy + i.t.zw - h), 0.0).r; return select(v * birdTop(i), 1e5, v > 0.99);
}
fn birdRim(i: QOut, own: vec2<f32>, top: f32) -> f32 { return min(0.8 * top, i.w.y * (0.80 + 0.40 * birdN(own.x * 0.045, own.y * 0.045))); } // how far the paper reaches past the bird (px): the scissors' cut is not quite even
@fragment fn fsN(i: QOut) { // build 331: where the bird's paper lies, for the depth alone (no color). The crew draws after the birds, so one who sits behind a bird showed through it
  if (textureSampleLevel(birdPic, birdSam, i.t.xy + i.t.zw * i.q / i.z.xy, 0.0).a < 0.5 && birdOff(i, i.q) > birdRim(i, i.q * 400.0 / i.z.z + i.z.w * 37.0, 0.94 * birdTop(i))) { discard; }
}
@fragment fn fsQ(i: QOut) -> @location(0) vec4<f32> {
  let q = i.q; let own = q * 400.0 / i.z.z + i.z.w * 37.0; // the bird's own paper: 400 parts to its span, so the cut and the grain keep to the bird at any distance
  let col = textureSampleLevel(birdPic, birdSam, i.t.xy + i.t.zw * q / i.z.xy, 0.0); let g = 0.6 * birdN(own.x * 2.1, own.y * 2.1) + 0.4 * birdN(own.x * 5.3 + 11.0, own.y * 5.3); if (col.a > 0.998) { return vec4<f32>(col.rgb / col.a * (0.93 + 0.13 * g), 1.0) * i.f; } let d = birdOff(i, q); // (build 252: inside the bird that is all, half of the reads: a giant fills a large part of the screen)
  let top = 0.94 * birdTop(i); let r = birdRim(i, own, top);
  let ink = max(col.a, clamp(i.w.x - d + 0.5, 0.0, 1.0)); let a = max(ink, clamp(r - d + 0.5, 0.0, 1.0));
  let sh = 0.58 * (1.0 - smoothstep(0.0, min(top, r + i.w.z), birdOff(i, q - i.w.w * vec2<f32>(0.5, 0.87)))) + 0.22 * (1.0 - smoothstep(r - 1.0, max(r, min(top, r + 0.55 * i.w.z)), d)); // its shadow falls down and to the right, and a little lies all round where the paper is close over the page
  var c = vec3<f32>(0.985, 0.962, 0.905) * (0.97 + 0.05 * g) * (1.0 - 0.16 * smoothstep(r - 2.2 * i.w.x, r, d) * step(i.w.x, d) * 0.5); c = kept(mix(c, vec3<f32>(0.085, 0.08, 0.075), ink)); /* its own colors have their light in the picture already (fsB) */ c = mix(c, col.rgb / max(col.a, 1e-3) * (0.93 + 0.13 * g), col.a);
  return vec4<f32>(c * a, a + (1.0 - a) * min(sh, 0.62)) * i.f;
}
// The splats (build 349; Tony, 2026-12-30: "to combat the numbers we handle them as splats"): a bird of which there are many, as one flat cutout out of the stored pictures of its kind (render/render.js's sheet: five sides of it by three beats of its wings). The bird's way ahead picks the side here, for each view on its own, and turns the picture as it climbs, dives or leans. Its ink edge, its rim of paper and its shadow are those of the other birds
struct ManyOut { @builtin(position) p: vec4<f32>, @location(0) @interpolate(linear) q: vec2<f32>, @location(1) @interpolate(flat) c: vec4<f32>, @location(2) @interpolate(flat) w: vec4<f32>, @location(3) @interpolate(flat) s: vec4<f32> }
const SIDES9 = 5.0; const BEATS9 = 3.0; const CELL9 = 1.3; // the sides and the beats in a sheet, and how wide a cell is, in spans of the bird: render/render.js's SHEET
@vertex fn vsMany(@builtin(vertex_index) vi: u32, @location(0) a: vec4<f32>, @location(1) f: vec4<f32>, @location(2) k: vec4<f32>) -> ManyOut { // a: its place and its span (m); f: its way ahead (a unit vector) and the beat (0 up, 1 level, 2 down); k: how far it leans to its right (rad)
  var o: ManyOut; o.p = vec4<f32>(2.0, 2.0, 2.0, 1.0); let m = cam.vp * vec4<f32>(a.xyz, 1.0); let e = cam.eye.xyz - a.xyz; let d = length(e); if (m.w < 0.3 * a.w || m.w < 0.1) { return o; }
  let rx = normalize(vec3<f32>(cam.vp[0].x, cam.vp[1].x, cam.vp[2].x)); let ry = normalize(vec3<f32>(cam.vp[0].y, cam.vp[1].y, cam.vp[2].y)); let h = normalize(f.xy + vec2<f32>(1e-5, 0.0)); let ex = dot(e.xy, h); let ey = dot(e.xy, vec2<f32>(h.y, -h.x));
  let az = atan2(abs(ey), ex) / 3.14159265; let col = floor(az * (SIDES9 - 1.0) + 0.5); let mir = select(-1.0, 1.0, ey >= 0.0); let th = atan2(-rx.z, ry.z) + mir * asin(clamp(f.z, -0.9, 0.9)) * sin(az * 3.14159265) + k.x * cos(az * 3.14159265);
  let S = birdScreen.x; let sp = a.w * cam.eye.w / d; let Z = CELL9 * sp; let edge = max(1.3 * S, 0.0085 * sp); let rim = max(2.6 * S, 0.026 * sp); let soft = max(2.6 * S, 0.022 * sp); let fall = max(2.6 * S, 0.022 * sp); let H = 0.5 * CELL9 * sp + edge + rim + soft + fall;
  let q = H * (2.0 * vec2<f32>(f32(vi & 1u), f32(vi >> 1u)) - 1.0); let c = cos(th); let n = sin(th); o.p = vec4<f32>(m.xy / m.w + 2.0 * vec2<f32>(c * q.x - n * q.y, n * q.x + c * q.y) / birdScreen.yz, clamp(m.z / m.w, 0.0, 1.0), 1.0);
  o.q = vec2<f32>(mir * q.x, q.y); o.c = vec4<f32>(col / SIDES9, f.w / BEATS9, 1.0 / SIDES9, 1.0 / BEATS9); o.w = vec4<f32>(edge, edge + rim, soft, Z); let g = fall * vec2<f32>(0.5, -0.87); o.s = vec4<f32>(mir * (c * g.x + n * g.y), c * g.y - n * g.x, 0.0, 0.0); return o;
}
fn splatOff(i: ManyOut, q: vec2<f32>) -> f32 { // how far a point lies from the bird on the screen (px): what its sheet knows, and past the cell's edge as much more
  let u = vec2<f32>(0.5 + q.x / i.w.w, 0.5 - q.y / i.w.w); let h = 0.75 / (i.c.zw * vec2<f32>(textureDimensions(birdFar))); let v = clamp(u, h, 1.0 - h); let far = textureSampleLevel(birdFar, birdSam, i.c.xy + i.c.zw * v, 0.0).r; let top = FAR * i.w.w / (0.5 * i.c.z * f32(textureDimensions(birdPic).x)); return far * top + length(u - v) * i.w.w;
}
@fragment fn fsMany(i: ManyOut) -> @location(0) vec4<f32> {
  let u = vec2<f32>(0.5 + i.q.x / i.w.w, 0.5 - i.q.y / i.w.w); var col = vec4<f32>(0.0); if (all(abs(u - 0.5) < vec2<f32>(0.49))) { col = textureSampleLevel(birdPic, birdSam, i.c.xy + i.c.zw * u, 0.0); } if (col.a > 0.998) { return vec4<f32>(kept(col.rgb), 1.0); }
  let d = splatOff(i, i.q); if (d > i.w.y + i.w.z + length(i.s.xy)) { return vec4<f32>(0.0); } let ink = max(col.a, clamp(i.w.x - d + 0.5, 0.0, 1.0)); let a = max(ink, clamp(i.w.y - d + 0.5, 0.0, 1.0)); let sh = 0.5 * (1.0 - smoothstep(0.0, i.w.y + i.w.z, splatOff(i, i.q - i.s.xy)));
  let c = kept(mix(mix(vec3<f32>(0.965, 0.943, 0.887), vec3<f32>(0.085, 0.08, 0.075), ink), col.rgb / max(col.a, 1e-3), col.a)); return vec4<f32>(c * a, a + (1.0 - a) * sh);
}
// The strokes: ribbons that face the eye, the brush lab's own stroke (render/brush.wgsl's vsK and fsK) in plain ink. An instance is one piece of a stroke
struct KIn {
  @location(0) a: vec4<f32>, // its start, and its width there (m)
  @location(1) b: vec4<f32>, // its end, and its width there
  @location(2) p: vec4<f32>, // the point before its start on the same stroke, and 1 where there is one
  @location(3) n: vec4<f32>, // the point after its end, and 1 where there is one
  @location(4) u: vec4<f32>, // how far along the whole stroke it starts and ends (m), the stroke's length (m), its seed
  @location(5) c: vec4<f32>, // w: how dry the brush is
  @location(6) g: vec4<f32>, // birdAt's, and the part that the stroke stands for, or a mark's paint
}
@group(0) @binding(30) var<uniform> birdScreen: vec4<f32>; // the view's scale (its width over 1080 px) and its size (px)
struct KOut { @builtin(position) p: vec4<f32>, @location(0) @interpolate(linear) q: vec4<f32>, @location(1) @interpolate(flat) l: vec4<f32>, @location(2) @interpolate(flat) m: vec4<f32>, @location(3) @interpolate(flat) k: vec4<f32> }
@vertex fn vsV(@builtin(vertex_index) vi: u32, i: KIn) -> KOut {
  var o: KOut; o.p = vec4<f32>(2.0, 2.0, 2.0, 1.0); let base0 = birdAt(i.g); let pa3 = i.a.xyz + base0; let pb3 = i.b.xyz + base0; let S = birdScreen.x; let half = vec2<f32>(0.5, -0.5) * birdScreen.yz; let ea = cam.eye.xyz - pa3; let eb = cam.eye.xyz - pb3; let da = length(ea); let db = length(eb);
  let A = cam.vp * vec4<f32>(pa3, 1.0); let B = cam.vp * vec4<f32>(pb3, 1.0); let near = 0.03; if (A.w < near || B.w < near) { return o; }
  let pa = half * A.xy / A.w; let pb = half * B.xy / B.w; let d = pb - pa; let L = max(length(d), 1e-3); let x = d / L; let y = vec2<f32>(-x.y, x.x); let ha = 0.5 * max(i.a.w * cam.eye.w / da, 1.6 * S); let hb = 0.5 * max(i.b.w * cam.eye.w / db, 1.6 * S);
  var ma = vec2<f32>(0.0); var mb = vec2<f32>(0.0);
  if (i.p.w > 0.5) { let C = cam.vp * vec4<f32>(i.p.xyz + base0, 1.0); if (C.w > near) { let e = pa - half * C.xy / C.w; let l = length(e); if (l > 0.3) { let h = e / l + x; if (length(h) > 0.4) { ma = normalize(vec2<f32>(dot(h, x), dot(h, y))); } } } }
  if (i.n.w > 0.5) { let C = cam.vp * vec4<f32>(i.n.xyz + base0, 1.0); if (C.w > near) { let e = half * C.xy / C.w - pb; let l = length(e); if (l > 0.3) { let h = e / l + x; if (length(h) > 0.4) { mb = normalize(vec2<f32>(dot(h, x), dot(h, y))); } } } }
  let room = 1.5 * max(ha, hb) + 2.0 * S; let along = mix(-room, L + room, f32(vi & 1u)); let side = f32(vi >> 1u) * 2.0 - 1.0; let q = pa + x * along + y * side * room; let f = clamp(along / L, 0.0, 1.0); let w = mix(A.w, B.w, f);
  o.p = vec4<f32>(q / half * w, mix(A.z, B.z, f), w); o.q = vec4<f32>(along, side * room, mix(i.u.x, i.u.y, along / L), 0.0); o.l = vec4<f32>(L, ha, hb, S); o.m = vec4<f32>(ma, mb); o.k = vec4<f32>(i.u.z, i.u.w, i.c.w, i.g.w); return o;
}
fn birdGrain(p: vec2<f32>, S: f32) -> f32 { let q = p / S; let a = 0.6 * birdN(q.x * 0.36, q.y * 0.36) + 0.4 * birdN(q.x * 0.11 + 31.0, q.y * 0.7); return clamp((a - 0.5) * 1.9 + 0.5, 0.0, 1.0); }
@fragment fn fsV(i: KOut) -> @location(0) vec4<f32> {
  let S = i.l.w; let x = i.q.x; let L = i.l.x; let len = max(i.k.x, 1e-4); let u = i.q.z / len; let seed = i.k.y; // u: 0 to 1 along the stroke
  if (dot(i.m.xy, i.m.xy) > 0.5 && dot(i.m.xy, i.q.xy) < 0.0) { discard; return vec4<f32>(0.0); } if (dot(i.m.zw, i.m.zw) > 0.5 && dot(i.m.zw, i.q.xy - vec2<f32>(L, 0.0)) >= 0.0) { discard; return vec4<f32>(0.0); }
  let g = birdGrain(i.p.xy, S); let row = seed * 7.3; var h = mix(i.l.y, i.l.z, clamp(x / L, 0.0, 1.0)); let y = i.q.y + (birdN(u * 9.0, row) - 0.5) * select(0.0, 0.22, i.k.z > 0.1) * h; let un = clamp(u, 0.0, 1.0);
  if (i.k.z > 0.1) { h *= (smoothstep(0.0, 0.30, un) * 0.62 + 0.38) * (1.0 - smoothstep(0.60, 1.0, un) * 0.72) * (1.0 + 0.34 * (birdN(u * 11.0 + 91.0, row + 3.0) - 0.5)); } h = max(h, 0.35 * S);
  let ex = max(max(-x, x - L), 0.0); let B = length(vec2<f32>(ex, y)) / h; let soft = 1.0 / max(h, 0.5); var a = (1.0 - smoothstep(1.0 - soft * 0.9, 1.0 + soft * 0.6, B)) * min(1.0, h * 1.3); if (a <= 0.003) { discard; return vec4<f32>(0.0); }
  let v = clamp(y / h, -1.0, 1.0) * 0.5 + 0.5; let br = 0.62 * birdN(u * 14.0 + seed * 17.3, v * 10.0 + seed * 3.1) + 0.38 * birdN(u * 52.0 + seed * 5.0, v * 23.0 + 31.0); let dr = i.k.z * (0.15 + 0.75 * smoothstep(0.35, 1.0, un)) * clamp(h / (2.2 * S), 0.25, 1.0);
  a *= smoothstep(dr - 0.16, dr + 0.16, br + 0.12); a = clamp(a * (0.92 + 0.15 * smoothstep(0.55, 0.95, B) + 0.1 * (br - 0.5)) * 1.04, 0.0, 1.0); a = 0.3 * (clamp(2.0 * a, 0.0, 1.0) * g + clamp(2.0 * a - 1.0, 0.0, 1.0) * (1.0 - g)) + 0.7 * a; // the paper's grain takes the ink on its peaks first
  let paint = floor(i.k.w / 100.0); a *= select(1.0, fract(i.k.w), paint > 1.5); // build 243: a mark's own paint (render/bird.js's RED and INK) and how strong it is. A bird's strokes are plain ink
  return vec4<f32>(turned(select(vec3<f32>(0.085, 0.075, 0.07), vec3<f32>(0.76, 0.13, 0.07), paint == 2.0)) * a, a);
}

struct HOut { @builtin(position) p: vec4<f32>, @location(0) q: vec2<f32>, @location(1) @interpolate(flat) k: u32 }
@vertex fn vsH(@builtin(vertex_index) vi: u32, @location(0) a: vec4<f32>, @location(1) b: vec4<f32>, @location(2) x: vec4<f32>, @location(3) y: vec4<f32>) -> HOut { return wheelAt(vi, a, b, x, y); }
fn wheelAt(vi: u32, a: vec4<f32>, b: vec4<f32>, x: vec4<f32>, y: vec4<f32>) -> HOut { // build 216 (Tony, 2026-12-24, 01:15: "All kinds of wheels are drawn out of order and pop through."; builds 165 to 215 laid them
  // over the picture as elements of the page): the wheels of the legs and the hamster's wheels as short cylinders in the world, so the paper and the sticks hide them. An instance a wheel (proc/main.js's wheelsDraw). a: its joint, or -1; its kind (0 a leg's wheel, 1 a hamster's, 2 the pale one of a leg that is
  // not there yet); its radius and half its width (m). b: its middle from the joint in the design's frame, or in the world with no joint, and how far its face is turned (rad). x and y: with no joint, the plane's ways to its right and ahead. 156 vertices: two faces of two triangles, and a rim of 24 pieces
  var o: HOut; let kind = u32(a.y); var c = b.xyz; var ax = x.xyz; var ay = y.xyz;
  if (a.x >= 0.0) { let j = u32(a.x); let q = trn[2u * j]; c = mix(old[3u * j].xyz, pos[2u * j].xyz, cam.a.x) + legUp(j) + qrot(q, b.xyz); ax = qrot(q, vec3<f32>(1.0, 0.0, 0.0)); ay = qrot(q, vec3<f32>(0.0, 1.0, 0.0)); }
  let ham = kind == 1u; let axle = a.w * select(ax, ay, ham); let u = a.z * select(ay, ax, ham); let v = a.z * cross(ax, ay); // a leg's wheel turns about the span, and a hamster's about the hull
  let k = vi % 6u; let one = k == 1u || k == 2u || k == 4u; let two = k == 2u || k == 4u || k == 5u;
  if (vi < 12u) {
    let q = vec2<f32>(select(-1.0, 1.0, one), select(-1.0, 1.0, two)); c += select(-1.0, 1.0, vi >= 6u) * axle + q.x * u + q.y * v;
    o.q = vec2<f32>(cos(b.w) * q.x + sin(b.w) * q.y, cos(b.w) * q.y - sin(b.w) * q.x); o.k = kind;
  } else { let t = 0.2617994 * f32((vi - 12u) / 6u + select(0u, 1u, one)); c += select(-1.0, 1.0, two) * axle + cos(t) * u + sin(t) * v; o.q = vec2<f32>(t, select(0.0, 1.0, two)); o.k = kind + 4u; }
  o.p = cam.vp * vec4<f32>(c, 1.0); return o;
}
@fragment fn fsH(i: HOut) -> @location(0) vec4<f32> { PX = i.p; let c = wheelInk(i); return vec4<f32>(turned(c.rgb), c.a); }
fn wheelInk(i: HOut) -> vec4<f32> { // a leg's wheel is ink with a light hub. A hamster's is an open wheel in greys: a rim, eight spokes and a hub
  let r = length(i.q); let e = fwidth(r); let kind = i.k & 3u; let band = i.k >= 4u; let f = abs(fract(atan2(i.q.y, i.q.x) / 0.7853982) - 0.5) * 0.7853982 * r; // f: the way across to the next spoke, as a share of the radius
  if (!band && r > 1.0) { discard; return vec4<f32>(0.0); }
  if (kind == 1u) {
    if (band) { return vec4<f32>(0.35, 0.35, 0.34, 1.0); }
    if (r > 0.82) { return vec4<f32>(0.424, 0.424, 0.408, 1.0); }
    if (r < 0.14) { return vec4<f32>(0.824, 0.824, 0.8, 1.0); }
    if (r > 0.19 && f > max(0.03, 0.6 * e)) { discard; return vec4<f32>(0.0); }
    return vec4<f32>(0.541, 0.541, 0.522, 1.0);
  }
  return vec4<f32>(select(vec3<f32>(0.957, 0.945, 0.918), vec3<f32>(0.114, 0.106, 0.094), band || r > 0.2), select(1.0, 0.4, kind == 2u));
}

// ---- A fire's light at night (Tony, 2026-12-26: "fire should cast light a night in a way that looks interesting in our art style.", "Cheaply.", and on 2026-12-27 to the drawing: "Build it"). One light.
// Where the fire reaches, each color comes back as it is by day, in a dim warm wash that thins with the square of the way. Tony, 2026-12-29, to its first form: "It's too weirdly bright and not an intimate backdrop for a simple card game or other parked activities." Every painter's color goes through lit
var<private> PX: vec4<f32>; // the fragment's own place on the screen: a painter that sets it takes the light
var<private> CAST: f32 = 1.0; // how much of the fire's light comes to it: under 1 where a stick of the plane stands before the flame (glow.wgsl)
var<private> PG: vec4<f32>; // on the ground: its own place in the world, and 1. The ground's triangles are so large that the depth alone puts it too far off
fn fromEye(p: vec4<f32>) -> vec3<f32> { // the way from the eye to what the fragment shows (m)
  if (PG.w > 0.5) { return PG.xyz - cam.eye.xyz; } let n = vec2<f32>(p.x / cam.firt.z * 2.0 - 1.0, 1.0 - p.y / cam.firt.w * 2.0); let rx = vec3<f32>(cam.vp[0].x, cam.vp[1].x, cam.vp[2].x); let ry = vec3<f32>(cam.vp[0].y, cam.vp[1].y, cam.vp[2].y); let rz = vec3<f32>(cam.vp[0].w, cam.vp[1].w, cam.vp[2].w); return (rz + rx * n.x / dot(rx, rx) + ry * n.y / dot(ry, ry)) / p.w; }
fn fireAt(d: vec3<f32>, R: f32) -> f32 { // how strong a fire's light is (1 at the fire) at the way d from it. R: how far it reaches (m)
  let l = length(d); if (l > 1.8 * R) { return 0.0; }
  let beat = floor(cam.firt.x * 5.0); let w = d.xy / max(length(d.xy), 1e-4); let ray = 0.6 * penN(w * 22.0 + vec2<f32>(0.0, beat * 0.09)) + 0.4 * penN(w * 7.0 + 3.0); // the brush's rays, soft, in the glow's last part
  let s = l / (0.30 * R * (1.0 + 0.06 * (penN(vec2<f32>(beat * 1.7, 3.0)) - 0.5))); let g = 1.0 / (1.0 + s * s); return max(0.0, g - 0.085 + 0.10 * (ray - 0.5) * smoothstep(0.55, 0.15, g)); } // it thins with the square of the way
fn bars(d: vec3<f32>) -> f32 { // what a grate of five bars lets through toward d: a fan of light with the bars' shadows in it, which soften with the way, and little of it elsewhere
  let a = atan2(dot(d, cam.grax.xyz), dot(d, cam.gray.xyz)); let soft = 0.05 + 0.35 * length(d); let u = abs(fract(a / 0.35 + 0.5) - 0.5); return mix(0.10, 0.85 * (1.0 - 0.80 * smoothstep(0.36 - soft, 0.36 + 0.5 * soft, u)), 1.0 - smoothstep(0.86, 1.06, abs(a))); }
const UPRIGHT = 1.7; // Tony, 2026-12-31: "Campfire is meant to still showcase the plane being repaired in the background." At the camp (gnd.z) the light falls flat along the ground and straight on what stands up, so it reaches that much farther there (Claude's number), and the ground keeps its small glow
fn fireOn(e: vec3<f32>) -> vec3<f32> { // how much of the day's own color comes back there (0 to 1), how strong the light of the fire and of the grate is (1 at a fire), and the grate's share of it, which the sticks before the fire do not stop (CAST)
  var b = 0.0; var g = 0.0; if (cam.fire.w > 0.0) { b = fireAt(e + (cam.eye.xyz - cam.fire.xyz), cam.fire.w * select(1.0 + UPRIGHT * cam.gnd.z, 1.0, PG.w > 0.5)); } if (cam.grate.w > 0.0) { let d = e + (cam.eye.xyz - cam.grate.xyz); g = fireAt(d, cam.grate.w) * bars(d); b += g; }
  return vec3<f32>(cam.firt.y * smoothstep(0.0, 0.16, b), b, g / max(b, 1e-4)); }
fn warm(c: vec3<f32>, b: f32) -> vec3<f32> { // the fire's light on a color. At the camp (gnd.z): embers far off, amber near, and the ground is earth, darker than what lies or sits on it, so a sheet of paper on it shows. A fire on the plane in the open night is a plain orange wash
  let t = mix(mix(vec3<f32>(0.10, 0.045, 0.03), vec3<f32>(0.46, 0.21, 0.09), smoothstep(0.0, 0.34, b)), vec3<f32>(1.0, 0.66, 0.34), smoothstep(0.24, 0.80, b)) * select(vec3<f32>(1.0), vec3<f32>(0.62, 0.58, 0.55), PG.w > 0.5);
  return c * mix(mix(vec3<f32>(0.84, 0.42, 0.17), vec3<f32>(1.0, 0.76, 0.45), smoothstep(0.0, 0.7, b)), t, cam.gnd.z); }
fn close(n: vec3<f32>, dark: f32) -> vec3<f32> { // at the camp the night closes in round the fire (gnd.z, 0 to 1): what the fire does not reach sinks into the dark, in light mode and in dark mode
  return n * mix(vec3<f32>(1.0), select(vec3<f32>(0.085, 0.085, 0.11), vec3<f32>(0.32, 0.32, 0.36), dark > 0.5), cam.gnd.z); }
fn ember(c: vec3<f32>, dark: f32) -> vec3<f32> { return c * vec3<f32>(0.085, 0.085, 0.11) * select(0.9, 0.35, dark > 0.5) * cam.gnd.z; } // what the night at the camp leaves of a color, and the fire's light comes on top
fn byDay(c: vec3<f32>, dark: f32) -> vec3<f32> { return close(turnedBy(c, dark), dark); } // a color with no fire near: the same for all of a stroke, so its corners can bring it (build 344)
fn lit(c: vec3<f32>, dark: f32) -> vec3<f32> { return litBy(byDay(c, dark), c, dark); }
fn kept(c: vec3<f32>) -> vec3<f32> { return litBy(close(c, cam.gnd.y), c, cam.gnd.y); } // build 369 (Tony, 2026-12-30, 11:17Z, on a white crow in dark mode: "Inverted bird colors, not so much."): the birds' cut paper keeps its own colors in dark mode. The night and a fire's light still act on it. Their brush strokes are ink of our drawing, so they turn
fn worn(c: vec3<f32>, dark: f32) -> vec3<f32> { if (cam.gray.w > 0.5) { return litBy(close(c, dark), c, dark); } return lit(c, dark); } // build 374 (Tony, 2026-12-30, 14:30Z, on the plane's feathers in dark mode: "Make it a setting."): what the plane wears of feathers, in its own colors or turned (proc/opts.js's O.hues)
fn litBy(n: vec3<f32>, c: vec3<f32>, dark: f32) -> vec3<f32> { if (cam.fire.w + cam.grate.w <= 0.0 || PX.w <= 0.0) { return n; } let f = fireOn(fromEye(PX)); return mix(n, ember(c, dark) + warm(c, f.y) * mix(vec3<f32>(0.68, 0.62, 0.59), vec3<f32>(1.0), max(CAST, f.z)), f.x); }
fn litFigure(c: vec3<f32>, n: vec2<f32>, glow: bool, own: bool) -> vec3<f32> { // own (build 375; Tony, 2026-12-30, 15:12Z, on the crew in dark mode: "Keep colors again, a setting."): a critter's own paint, which keeps its colors where the player wants it so (cam.grax.w). The ink line round it is of our drawing, so it turns. A figure or a shot: inside the light its side toward the fire is warm, and the other side is in the dark. A flame and a spark (glow) are the light's own colors. n: the way out from the stroke's middle on the screen, y up
  if (glow) { return c; } let was = close(select(turnedBy(c, cam.gnd.y), c, own && cam.grax.w > 0.5), cam.gnd.y); if (cam.fire.w + cam.grate.w <= 0.0) { return was; } let f = fireOn(fromEye(PX)); let a = cam.vp * vec4<f32>(select(cam.grate.xyz, cam.fire.xyz, cam.fire.w > 0.0), 1.0); let s = (a.xy / a.w * 0.5 + 0.5) * cam.firt.zw; let to = s - vec2<f32>(PX.x, cam.firt.w - PX.y);
  let side = dot(n, to / max(length(to), 1.0)); return mix(was, mix(c * vec3<f32>(0.13, 0.10, 0.11) + 0.008, 1.25 * warm(c, f.y + 0.12), smoothstep(-0.55, 0.45, side + 0.25 * f.y)), f.x); }
struct UOut { @builtin(position) p: vec4<f32>, @location(0) @interpolate(linear) q: vec2<f32>, @location(1) @interpolate(flat) s: vec4<f32>, @location(2) @interpolate(flat) c: vec4<f32>, @location(3) @interpolate(flat) m: vec4<f32>, @location(4) @interpolate(flat) u: vec4<f32> }
@vertex fn vsU(@builtin(vertex_index) vi: u32, @location(0) a: vec4<f32>, @location(1) b: vec4<f32>, @location(2) c: vec4<f32>, @location(3) k: vec4<f32>) -> UOut { // the first gun: a stroke with round ends that faces the eye, for the critter, his gun, the shots and their hits (proc/gunner.js's strokes). a and b: its ends and their radii (m), c: its color,
  // k: the joint that carries it, whose turn its ends then follow (-1: they stand in the world), its least radius (px), how strong the end a shows, and how far behind its place it hides (m: an outline stands behind what it goes round). Six vertices
  var o: UOut; var pa = a.xyz; var pb = b.xyz; if (k.x >= 0.0) { let j = u32(k.x + 0.5); let q = trn[2u * j]; let x = mix(old[3u * j].xyz, pos[2u * j].xyz, cam.a.x); pa = x + qrot(q, pa); pb = x + qrot(q, pb); }
  let s = vec2<f32>(length(vec3<f32>(cam.vp[0].x, cam.vp[1].x, cam.vp[2].x)), length(vec3<f32>(cam.vp[0].y, cam.vp[1].y, cam.vp[2].y))) / cam.eye.w; let A = cam.vp * vec4<f32>(pa, 1.0); let B = cam.vp * vec4<f32>(pb, 1.0); // s: a pixel in clip space
  let away = k.w * normalize(pa - cam.eye.xyz); let Z = cam.vp * vec4<f32>(select(pa, pb, vi == 1u || vi == 2u || vi == 4u) + away, 1.0);
  if (A.w < 0.01 || B.w < 0.01) { o.p = vec4<f32>(0.0, 0.0, -1.0, 1.0); return o; }
  let ra = max(a.w * cam.eye.w / A.w, k.y); let rb = max(b.w * cam.eye.w / B.w, k.y); let d = (B.xy / B.w - A.xy / A.w) / s; let l = length(d); let u = select(vec2<f32>(1.0, 0.0), d / l, l > 1e-3); let r = max(ra, rb) + 1.0;
  let far = vi == 1u || vi == 2u || vi == 4u; let up = select(-r, r, vi == 2u || vi == 4u || vi == 5u); let E = select(A, B, far); let e = u * select(-r, r, far) + vec2<f32>(-u.y, u.x) * up;
  o.p = vec4<f32>(E.xy + e * s * E.w, E.w * Z.z / Z.w, E.w); o.q = vec2<f32>(select(-r, l + r, far), up); o.s = vec4<f32>(l, ra, rb, k.z); o.c = c; o.u = vec4<f32>(u, 0.0, 0.0); var h = pa; if (k.x >= 0.0) { let j = u32(k.x + 0.5); h = mix(old[3u * j].xyz, pos[2u * j].xyz, cam.a.x); } let H = cam.vp * vec4<f32>(h, 1.0); o.m = vec4<f32>(A.xy / A.w / s, H.xy / max(H.w, 0.01) / s, ); o.u.z = 0.001 * cam.eye.w / A.w; o.u.w = a.w * 1000.0; return o;
}
fn penH(p: vec2<f32>) -> f32 { let q = fract(p * vec2<f32>(0.1031, 0.1030) + 0.137); let d = q + dot(q, q.yx + 33.33); return fract((d.x + d.y) * d.x * 7.13); }
fn penN(p: vec2<f32>) -> f32 { let i = floor(p); let f = fract(p); let w = f * f * (3.0 - 2.0 * f); return mix(mix(penH(i), penH(i + vec2<f32>(1.0, 0.0)), w.x), mix(penH(i + vec2<f32>(0.0, 1.0)), penH(i + vec2<f32>(1.0, 1.0)), w.x), w.y); }
// ---- An ant of the Hundred (proc/ants.js). Tony, 2026-12-28: "The ants should nust be little caligraphy 8s with checks across", and 2026-12-29: "Let's make the ants look better. Mind the perf." So one ant is one stroke's worth of work: its whole picture is made here, from distances
fn inked(p: vec2<f32>, a: vec2<f32>, b: vec2<f32>, wa: f32, wb: f32, s: f32) -> f32 { let d = b - a; let t = clamp(dot(p - a, d) / dot(d, d), 0.0, 1.0); let w = max(mix(wa, wb, t), 0.6 * s); return smoothstep(w + s, w - s, distance(p, a + d * t)); } // a line from a to b that is wa and wb wide to each side at its ends, with a soft edge s
fn antInk(p: vec2<f32>, s: f32, g: f32) -> vec2<f32> { // the ink of an ant of the length 1 that looks along x, at the place p from its middle, and how far p lies outside its 8 (less than 0: in a loop). s: half a pixel in these lengths, g: its gait (rad)
  // The 8 is one line that crosses itself in the middle, a big loop behind and a small one ahead, from a pen that is wide on one slant and fine on the other. The checks are its legs, with a knee each. An ant of fewer than some 16 px has straight legs and no feelers
  let c = select(vec2<f32>(0.31, 0.29), vec2<f32>(0.49, 0.36), p.x < 0.0); let q = p / c; let f = q.x * q.x * (q.x * q.x - 1.0) + q.y * q.y; let v = vec2<f32>((4.0 * q.x * q.x - 2.0) * q.x, 2.0 * q.y) / c; let l = length(v); let d = f / max(l, 0.9); let n = abs(dot(v, vec2<f32>(0.825, 0.565))) / max(l, 1e-4);
  let pen = max(0.020 + 0.036 * n * sqrt(n), 0.8 * s); var a = smoothstep(pen + s, pen - s, abs(d)); let side = select(-1.0, 1.0, p.y < 0.0); let m = vec2<f32>(p.x, abs(p.y)); let near = s < 0.032;
  if (m.y < 0.5 + s) { for (var i = 0; i < 3; i++) { let k = f32(i - 1); let w = 0.05 * side * sin(g + 2.1 * k); let foot = vec2<f32>(0.30 * k - 0.02 + w, select(0.40, 0.43, i == 1)); if (near) { let knee = vec2<f32>(0.13 * k + 0.5 * w, select(0.23, 0.26, i == 1)); a = max(a, max(inked(m, vec2<f32>(0.045 * k, 0.0), knee, 0.026, 0.022, s), inked(m, knee, foot, 0.022, 0.010, s))); } else { a = max(a, 0.85 * inked(m, vec2<f32>(0.06 * k, 0.1), foot, 0.024, 0.012, s)); } } }
  if (near && p.x > 0.28) { let z = 0.03 * sin(0.7 * g + side); let e = vec2<f32>(0.41, 0.12 + z); a = max(a, max(inked(m, vec2<f32>(0.32, 0.05), e, 0.015, 0.012, s), inked(m, e, vec2<f32>(0.53, 0.10 + 2.0 * z), 0.012, 0.007, s))); } return vec2<f32>(a, d);
}
fn figure(i: UOut, sw: f32) -> vec4<f32> {
  let t = clamp(i.q.x / max(i.s.x, 1e-3), 0.0, 1.0); let e = vec2<f32>(i.q.x - t * i.s.x, i.q.y); let d = length(e); let r = mix(i.s.y, i.s.z, t); let mode = floor(0.5 * sw);
  if (mode < 0.5) { let v = i.c.w * mix(sw, 1.0, t) * clamp(r + 0.5 - d, 0.0, 1.0); if (v < 0.02) { discard; return vec4<f32>(0.0); } return vec4<f32>(i.c.xyz, v); }
  let k = sw - 2.0 * mode; let mm = i.u.z; let X = i.u.xy; let Y = vec2<f32>(-X.y, X.x); let P = (i.m.xy + X * i.q.x + Y * i.q.y - i.m.zw) / mm; let n = (X * e.x + Y * e.y) / max(r, 0.5); let low = dot(n, vec2<f32>(0.55, -0.83)); // P: the place on the figure (mm on its picture, y up); n: the way out from the stroke's middle
  if (mode > 5.5) { // a soap bubble in one stroke: a thin brush line round it, the film's colors in patches along the rim, and a light in it. k: which bubble it is
    let q = d / max(r, 0.5); let a = atan2(n.y, n.x); let T = vec2<f32>(3.0 * cos(a), 3.0 * sin(a)) + 17.0 * k; let w = max(1.1, 0.05 * r) * (0.55 + 0.9 * penN(T * 0.6)); let rim = clamp(w - abs(d - (r - w)), 0.0, 1.0) * (0.35 + 0.65 * smoothstep(0.25, 0.6, penN(T * 0.9 + 7.0)));
    let h = 6.2832 * (penN(T * 0.35 + 3.0) + 0.8 * q + 0.3 * k); let hue = vec3<f32>(0.80, 0.80, 0.86) + vec3<f32>(0.17, 0.12, 0.12) * vec3<f32>(cos(h), cos(h - 2.1), cos(h - 4.2)); let ring = smoothstep(0.60, 0.93, q + 0.10 * (penN(P * 0.35) - 0.5)) * smoothstep(0.30, 0.62, penN(T * 0.8 + 29.0) + 0.12);
    let glint = clamp(1.4 - length((vec2<f32>(dot(e.x * X + e.y * Y, vec2<f32>(0.6, 0.8)), dot(e.x * X + e.y * Y, vec2<f32>(-0.8, 0.6))) / max(r, 0.5) - vec2<f32>(0.62, 0.30)) * vec2<f32>(9.0, 4.2)), 0.0, 1.0); let film = 0.13 + 0.62 * ring; let c = mix(mix(hue, vec3<f32>(1.0), glint), i.c.xyz, rim); let v = i.c.w * clamp(r + 0.5 - d, 0.0, 1.0) * max(max(film, 0.95 * glint), rim); if (v < 0.02) { discard; return vec4<f32>(0.0); } return vec4<f32>(c, v); }
  if (mode > 4.5) { // an ant: a short stroke along its middle, whose half width is 0.46 of the ant's length. k: its gait. Clean paper lies in its loops and just around them, so ants on top of each other stay apart
    let L = r / 0.46; let s = 0.55 / L; let a = antInk(vec2<f32>((i.q.x - 0.5 * i.s.x) / clamp(5.0 * i.s.x, 0.45 * L, L), i.q.y / L), s, 6.2832 * k); let o = max(a.x, smoothstep(0.055 + s, 0.055 - s, a.y)) * i.c.w; if (o < 0.03) { discard; return vec4<f32>(0.0); } return vec4<f32>(mix(vec3<f32>(0.988, 0.976, 0.953), i.c.xyz, a.x), o); }
  let v = i.c.w * clamp(r + 0.5 - d, 0.0, 1.0); if (mode > 3.5) { if (v < 0.02) { discard; return vec4<f32>(0.0); } return vec4<f32>(i.c.xyz * mix(1.05, 0.80, smoothstep(0.30, 0.36, low * min(1.0, d / max(r, 1.0)) - 0.25 + k)), v); } // flat color with one step of shade, as the birds' cartoon has it
  if (d > r + 0.5 + select(0.0, 0.4 * k * mm, mode < 1.5)) { discard; return vec4<f32>(0.0); } let g = 0.6 * penN(P * 3.1) + 0.4 * penN(P * 7.7 + 19.0); // (build 344: the grain, the dear part, comes last, where the stroke is)
  if (mode < 1.5) { // the brush's line round the figure: k mm wide where it is widest, thick below and to the right, thin above, and it wavers
    let w = k * (0.34 + 0.66 * smoothstep(-0.7, 0.9, low)) * (0.62 + 0.76 * penN(P * 0.33 + 5.0)); let R = r - (k - w) * mm; let dry = smoothstep(0.30, 0.52, g + 0.42 * smoothstep(0.25, 0.75, penN(P * 0.21 + 40.0)) ); let v1 = i.c.w * clamp(max(R, r - k * mm + 0.9) + 0.5 - d, 0.0, 1.0) * mix(0.72, 1.0, dry); if (v1 < 0.02) { discard; return vec4<f32>(0.0); } return vec4<f32>(i.c.xyz, v1); }
  if (v < 0.02) { discard; return vec4<f32>(0.0); }
  if (mode < 2.5) { // the paper with a wash: the color sinks in below and to the right, with a wet edge
    let a = low * min(1.0, d / max(r, 1.0)) + 0.5 * (penN(P * 0.28 + 11.0) - 0.5) - (0.9 - 1.1 * k); let wash = smoothstep(-0.10, 0.16, a) * (0.80 + 0.20 * smoothstep(0.5, 0.1, a)) * (0.80 + 0.35 * g); return vec4<f32>(mix(vec3<f32>(0.972, 0.955, 0.915) * (0.97 + 0.04 * g), i.c.xyz, clamp(wash, 0.0, 1.0)), v); }
  // one press of a full brush: dark at its edge, with dry streaks along it toward its end
    let y = e.y / max(r, 0.5); let row = penN(vec2<f32>(i.q.x / mm * 0.16 + i.u.w * 3.7, y * 5.0 + i.u.w * 9.1)); let gap = smoothstep(0.0, 0.16, row + 0.35 * g - k * (0.30 + 0.45 * t)); let deep = mix(0.80, 1.12, 0.6 * row + 0.4 * g); return vec4<f32>(mix(i.c.xyz, vec3<f32>(0.93, 0.91, 0.87), (1.0 - gap) * 0.75) / deep, v);
}
@fragment fn fsU(i: UOut) -> @location(0) vec4<f32> { // 16 on top of the end's number: a stroke that glows (a flame, a spark), and 32: a critter's own paint
  PX = i.p; let own = i.s.w >= 32.0; let sw = select(i.s.w, i.s.w - 32.0, own); let glow = sw >= 16.0; let t = clamp(i.q.x / max(i.s.x, 1e-3), 0.0, 1.0); let e = vec2<f32>(i.q.x - t * i.s.x, i.q.y); let X = i.u.xy; let c = figure(i, select(sw, sw - 16.0, glow)); return vec4<f32>(litFigure(c.rgb, (X * e.x + vec2<f32>(-X.y, X.x) * e.y) / max(mix(i.s.y, i.s.z, t), 0.5), glow, own), c.a);
}

@fragment fn fs(i: VOut) -> @location(0) vec4<f32> {
  return vec4<f32>(turned(i.c.rgb), i.c.a);
}

// ---- The paper (build 147, spec 4.1): each paper square as two triangles on its four corners, in front of its own sticks for an eye on its outside (vsP). It hides what is
// behind it, so a stick under the paper shows only from the paper's inside (Tony: "Only draw what is exposed, no exray though the clean flat wing").
// Build 148 (Tony: "they can flap with one stuck edge or more"): a square shows while one of its edges is glued. A corner whose two edges are both loose is a loose corner, and it has
// its own place: on the sheet that the step turns on its hinge (particle/frame.wgsl's papS; test/cpu_step.js's paperCorners is this code's reference). Every other corner is its joint.
fn pjoint(j: u32) -> vec3<f32> { return mix(old[3u * j].xyz, pos[2u * j].xyz, cam.a.x); } // a joint as the sticks draw it: blended between the two newest steps
fn pglued(m: u32, e: u32, k: u32, nS: u32) -> f32 { // edge e of a square with the peeled edges m, on stick k: 1 while it holds the paper (frame.wgsl's glued; a free edge has no stick and holds none)
  if (k == 0xffffffffu) { return 0.0; }
  return select(0.0, 1.0, ((m >> e) & 1u) == 0u && (mrk[min(k, nS - 1u)] & 36u) == 0u); // 36: the stick snapped (4) or severed (32)
}
struct Paper { c0: vec3<f32>, c1: vec3<f32>, c2: vec3<f32>, c3: vec3<f32>, on: f32, K: u32, }
fn pidx(c: vec4<u32>, q: u32) -> u32 { return select(select(select(c.x, c.y, q == 1u), c.z, q == 2u), c.w, q == 3u); } // corner q's joint, with no vector indexed at run time
fn pget(P: Paper, q: u32) -> vec3<f32> { return select(select(select(P.c0, P.c1, q == 1u), P.c2, q == 2u), P.c3, q == 3u); } // corner q's place
fn pown(s: u32, q: u32, c: vec4<u32>, i: u32, Pi: vec3<f32>, a: vec3<f32>, a0: vec3<f32>, d: vec3<f32>) -> vec3<f32> { // loose corner q's own place: from its hinge's first joint (i, at Pi), along the hinge (a now, a0 at rest)
  // by its rest place there, and along the sheet's way d by its rest distance from the hinge's line
  let w = rst[pidx(c, q)].xyz - rst[i].xyz; let al = dot(w, a0);
  return Pi + al * a + length(w - al * a0) * d;
}
fn paperOf(s: u32) -> Paper { // square s's four corners as the page draws them, 1 while its paper shows, and its kind (0 no loose corner, 1 + e a flap on its glued edge e, 5 + q a fold with the loose corner q)
  let c = sqr[6u * s]; let ed = sqr[6u * s + 1u]; let nS = u32(cam.fm.w); let m = mrk[nS + s]; let st = pap[6u * s];
  var o: Paper; o.c0 = pjoint(c.x); o.c1 = pjoint(c.y); o.c2 = pjoint(c.z); o.c3 = pjoint(c.w); o.K = u32(st.w + 0.5);
  o.on = select(0.0, 1.0, o.K != 11u && pglued(m, 0u, ed.x, nS) + pglued(m, 1u, ed.y, nS) + pglued(m, 2u, ed.z, nS) + pglued(m, 3u, ed.w, nS) > 0.0); // build 152: kind 11 shows nothing: a square that left the step, by itself or with its part (particle/frame.wgsl's papS)
  if (o.K >= 1u && o.K <= 8u) {
    let flap = o.K < 5u; let e = select(o.K - 5u, o.K - 1u, flap);
    let i = pidx(c, select((e + 1u) & 3u, e, flap)); let j = pidx(c, select((e + 3u) & 3u, (e + 1u) & 3u, flap));
    let Pi = pjoint(i); let hv = pjoint(j) - Pi; let hl = length(hv); let a = select(vec3<f32>(1.0, 0.0, 0.0), hv / max(hl, 1e-30), hl > 1e-12);
    let r0 = rst[j].xyz - rst[i].xyz; let a0 = r0 / max(length(r0), 1e-30);
    let mm = mix(pap[6u * s + 2u].xyz, st.xyz, cam.a.x); let mp = mm - dot(mm, a) * a; let ml = length(mp); let d = select(st.xyz, mp / max(ml, 1e-30), ml > 1e-12); // the sheet's way between its two newest, square to the hinge
    let q1 = select(e, (e + 2u) & 3u, flap); let p1 = pown(s, q1, c, i, Pi, a, a0, d);
    if (q1 == 0u) { o.c0 = p1; } else if (q1 == 1u) { o.c1 = p1; } else if (q1 == 2u) { o.c2 = p1; } else { o.c3 = p1; }
    if (flap) {
      let q2 = (e + 3u) & 3u; let p2 = pown(s, q2, c, i, Pi, a, a0, d);
      if (q2 == 0u) { o.c0 = p2; } else if (q2 == 1u) { o.c1 = p2; } else if (q2 == 2u) { o.c2 = p2; } else { o.c3 = p2; }
    }
  }
  if (o.K == 9u || o.K == 10u) { // build 149, a loose square (it flies, or it rests on the ground): its middle between its two newest places, its frame turned back by its spin over the rest of
    // the step, and each corner by its rest place in that frame (test/cpu_step.js's paperCorners)
    let r0 = rst[c.x].xyz; let r1 = rst[c.y].xyz; let r2 = rst[c.z].xyz; let r3 = rst[c.w].xyz; let cen0 = 0.25 * (r0 + r1 + r2 + r3);
    let f1 = r1 - r0; let F1 = f1 / max(length(f1), 1e-30); let t3 = r3 - r0; let f2 = t3 - dot(t3, F1) * F1; let F2 = f2 / max(length(f2), 1e-30);
    let Cm = pjoint(c.x) + mix(pap[6u * s + 2u].xyz, st.xyz, cam.a.x); let sp = pap[6u * s + 4u]; let rot = ((1.0 - cam.a.x) * sp.w) * sp.xyz; let E1s = pap[6u * s + 3u].xyz; let E2s = pap[6u * s + 5u].xyz;
    let e1 = E1s - cross(rot, E1s); let E1 = e1 / max(length(e1), 1e-30); let e2 = E2s - cross(rot, E2s); let e2p = e2 - dot(e2, E1) * E1; let E2 = e2p / max(length(e2p), 1e-30);
    o.c0 = Cm + dot(r0 - cen0, F1) * E1 + dot(r0 - cen0, F2) * E2; o.c1 = Cm + dot(r1 - cen0, F1) * E1 + dot(r1 - cen0, F2) * E2;
    o.c2 = Cm + dot(r2 - cen0, F1) * E1 + dot(r2 - cen0, F2) * E2; o.c3 = Cm + dot(r3 - cen0, F1) * E1 + dot(r3 - cen0, F2) * E2;
    o.on = 1.0;
  }
  return o;
}
fn prot(K: u32) -> u32 { return select(0u, 1u, K >= 5u && K <= 8u && ((K - 5u) & 1u) == 0u); } // a fold on the diagonal from corner 1 to corner 3 takes the triangles (1, 2, 3) and (1, 3, 0), so its crease is their shared side
fn pside(P: Paper, s: u32, first: bool) -> vec3<f32> { // the outside of one of the square's two triangles: (r, r + 1, r + 2) or (r, r + 2, r + 3), r from prot
  let r = prot(P.K); let A = pget(P, r); let B = pget(P, (r + select(2u, 1u, first)) & 3u); let C = pget(P, (r + select(3u, 2u, first)) & 3u);
  let nv = cross(B - A, C - A);
  return (psd[s] / max(length(nv), 1e-20)) * nv;
}
struct POut {
  @builtin(position) p: vec4<f32>,
  @location(0) c: vec3<f32>,
  @location(1) q: vec2<f32>, // build 262: the place on the square, for its feathers: across the plane's length, and along it from the front (0) to the tail (1)
  @location(2) @interpolate(flat) v: u32, // what it is made of (proc/loot.js's KINDS; 0: paper)
}
// ---- The feathers that the plane wears (build 262; Tony, 2026-12-26: "I'll put you in charge of loot feather color"). Three feathers make a square, side by side, with their tips to the tail, in the colors of the bird that left them: a starling's is dark with a green and violet shine and pale tips, a merlin's blue gray with dark bars, a raven's black
// with a blue shine, a falcon's slate with cream bars, a bald eagle's brown with a white end, a golden eagle's gold with brown bars, a pelican's white with a black end, a magpie's black with a green shine and a white end, a woodpecker's black with white spots and a red end, an owl's sand with brown bars, gray dust and a cream end, a jay's bright blue with fine black bars and a pale blue end, a peacock's green with a golden shine and an eye of copper, blue and violet near its end, a goose's brown, darker toward a wide cream end. Colors: Claude's. small: how much of a feather a pixel takes, so far away only its color stays
fn plume(v: u32, q: vec2<f32>, small: f32) -> vec3<f32> {
  let x = clamp(q.x, 0.0, 0.9999) * 3.0; let lane = floor(x); let f = (x - lane) * 2.0 - 1.0; let y = clamp(q.y, 0.0, 1.0) + 0.03 * (lane - 1.0) * (lane - 1.0); let vee = y - 0.16 * abs(f); // vee: along a barb, which runs from the shaft back to the edge
  let sheen = 0.5 + 0.5 * sin(5.0 * vee + 2.1 * lane + 1.4 * f); let bar = smoothstep(0.32, 0.62, sin(26.0 * vee + 0.6)); let tip = smoothstep(0.70, 0.76, vee);
  var a = vec3<f32>(0.0); var m = vec3<f32>(0.0); // its color here, and its mean
  if (v == 1u) { a = mix(mix(vec3<f32>(0.10, 0.27, 0.22), vec3<f32>(0.27, 0.15, 0.36), sheen), vec3<f32>(0.86, 0.80, 0.62), 0.9 * smoothstep(0.78, 0.84, vee) * smoothstep(0.75, 0.45, abs(f))); m = vec3<f32>(0.21, 0.23, 0.31); }
  else if (v == 2u) { a = mix(mix(vec3<f32>(0.50, 0.60, 0.70), vec3<f32>(0.25, 0.31, 0.39), bar), vec3<f32>(0.90, 0.89, 0.84), 0.85 * smoothstep(0.84, 0.88, vee)); m = vec3<f32>(0.45, 0.53, 0.61); }
  else if (v == 3u) { a = mix(vec3<f32>(0.09, 0.10, 0.14), vec3<f32>(0.24, 0.30, 0.52), 0.75 * sheen * smoothstep(1.0, 0.2, abs(f))); m = vec3<f32>(0.13, 0.15, 0.24); }
  else if (v == 4u) { a = mix(vec3<f32>(0.34, 0.41, 0.48), vec3<f32>(0.90, 0.82, 0.64), bar * smoothstep(0.10, 0.34, abs(f))); m = vec3<f32>(0.52, 0.54, 0.54); }
  else if (v == 5u) { a = mix(vec3<f32>(0.33, 0.22, 0.14) + 0.07 * sheen, vec3<f32>(0.98, 0.97, 0.93), smoothstep(0.42, 0.50, vee + 0.03 * sin(9.0 * f))); m = vec3<f32>(0.70, 0.64, 0.58); }
  else if (v == 8u) { a = mix(mix(vec3<f32>(0.10, 0.11, 0.17), vec3<f32>(0.10, 0.38, 0.36), 0.8 * sheen * smoothstep(1.0, 0.3, abs(f))), vec3<f32>(0.97, 0.95, 0.89), smoothstep(0.62, 0.69, vee + 0.02 * sin(9.0 * f))); m = vec3<f32>(0.40, 0.45, 0.46); }
  else if (v == 9u) { let sp = smoothstep(0.30, 0.42, abs(f)) * smoothstep(0.80, 0.70, abs(f)) * smoothstep(0.24, 0.34, abs(fract(4.0 * vee) - 0.5) * 2.0) * step(vee, 0.60); a = mix(mix(vec3<f32>(0.13, 0.13, 0.16) + 0.05 * sheen, vec3<f32>(0.95, 0.93, 0.87), sp), vec3<f32>(0.80, 0.22, 0.16), smoothstep(0.66, 0.73, vee + 0.02 * sin(9.0 * f))); m = vec3<f32>(0.36, 0.26, 0.26); }
  else if (v == 10u) { let dust = smoothstep(0.35, 0.10, length(vec2<f32>(f, fract(5.0 * vee + 0.5 * lane) - 0.5) * vec2<f32>(1.0, 1.3))); a = mix(mix(mix(vec3<f32>(0.87, 0.67, 0.39) + 0.05 * sheen, vec3<f32>(0.55, 0.39, 0.23), 0.8 * bar * step(vee, 0.72)), vec3<f32>(0.70, 0.68, 0.65), 0.55 * dust), vec3<f32>(0.97, 0.94, 0.86), smoothstep(0.78, 0.85, vee + 0.02 * sin(9.0 * f))); m = vec3<f32>(0.78, 0.63, 0.44); }
  else if (v == 11u) { let fine = smoothstep(0.45, 0.75, sin(52.0 * vee + 0.8 * abs(f))); a = mix(mix(vec3<f32>(0.22, 0.51, 0.81) + 0.10 * sheen, vec3<f32>(0.07, 0.11, 0.22), 0.85 * fine * step(vee, 0.80) * smoothstep(0.05, 0.25, abs(f))), vec3<f32>(0.62, 0.82, 0.96), smoothstep(0.82, 0.88, vee + 0.02 * sin(9.0 * f))); m = vec3<f32>(0.25, 0.45, 0.68); }
  else if (v == 12u) { let r = length(vec2<f32>(1.05 * f, 5.6 * (vee - 0.68))); let barb = smoothstep(0.2, 0.8, sin(60.0 * vee - 4.0 * abs(f))); a = mix(vec3<f32>(0.12, 0.48, 0.36), vec3<f32>(0.42, 0.66, 0.30), 0.55 * sheen + 0.25 * barb); a = mix(a, vec3<f32>(0.85, 0.58, 0.18), smoothstep(0.98, 0.88, r)); a = mix(a, vec3<f32>(0.18, 0.69, 0.77), smoothstep(0.72, 0.62, r)); a = mix(a, vec3<f32>(0.11, 0.18, 0.53), smoothstep(0.44, 0.34, r)); m = vec3<f32>(0.28, 0.55, 0.40); }
  else if (v == 13u) { let brim = smoothstep(0.70, 0.80, vee + 0.02 * sin(9.0 * f)); a = mix(mix(vec3<f32>(0.58, 0.46, 0.34) + 0.05 * sheen, vec3<f32>(0.34, 0.26, 0.20), smoothstep(0.15, 0.72, vee)), vec3<f32>(0.94, 0.88, 0.77), brim); m = vec3<f32>(0.55, 0.45, 0.35); }
  else if (v == 7u) { a = mix(vec3<f32>(0.93, 0.92, 0.88) + 0.04 * sheen, vec3<f32>(0.13, 0.13, 0.16), smoothstep(0.60, 0.68, vee + 0.02 * sin(9.0 * f))); m = vec3<f32>(0.68, 0.67, 0.65); }
  else { a = mix(mix(vec3<f32>(0.90, 0.67, 0.22), vec3<f32>(0.98, 0.83, 0.42), sheen), vec3<f32>(0.45, 0.27, 0.10), 0.85 * max(bar * step(vee, 0.62), tip)); m = vec3<f32>(0.80, 0.58, 0.24); }
  a *= 0.96 + 0.08 * sin(90.0 * vee); let edge = max(smoothstep(0.90, 0.99, abs(f)), smoothstep(0.93, 0.985, y + 0.17 * f * f)); a = mix(a, 0.42 * m, 0.75 * edge); // its barbs, and the shade in which it lies on the next one
  let bright = v == 1u || v == 3u || v == 8u || v == 9u; a = mix(a, select(vec3<f32>(0.20, 0.15, 0.11), vec3<f32>(0.52, 0.50, 0.50), bright), smoothstep(0.10, 0.05, abs(f)) * step(y, 0.93)); // its shaft
  return mix(a, m, smoothstep(0.22, 0.60, small));
}
fn pcorner(t: u32, flip: bool) -> u32 { // the corner at vertex t of a square: the triangles (0, 1, 2) and (0, 2, 3), or (0, 2, 1) and (0, 3, 2) where the outside lies on the other side
  if (t == 0u || t == 3u) { return 0u; }
  if (t == 1u) { return select(1u, 2u, flip); }
  if (t == 2u) { return select(2u, 1u, flip); }
  if (t == 4u) { return select(2u, 3u, flip); }
  return select(3u, 2u, flip);
}
@vertex fn vsP(@builtin(vertex_index) vi: u32) -> POut { return paperV(vi, true); }
fn feathers(s: u32) -> u32 { return (mrk[u32(cam.gnd.w) + s] >> 12u) & 15u; } // what square s is made of: its count of builds and its material (particle/frame.wgsl's cntAt). Build 347: the page says where these words start. Up to build 346 the shader worked it out from the length of an array
fn plumeAt(s: u32, a: f32, b: f32) -> vec2<f32> { // the place (a, b) of square s, from its first corner to its second and to its fourth, for its feathers: the way of the square that runs along the plane at rest
  let c = sqr[6u * s]; let y0 = rst[c.x].y; let y1 = rst[c.y].y; let y2 = rst[c.z].y; let y3 = rst[c.w].y; let du = y1 + y2 - y0 - y3; let dw = y2 + y3 - y0 - y1; if (abs(du) > abs(dw)) { return vec2<f32>(b, select(a, 1.0 - a, du > 0.0)); } return vec2<f32>(a, select(b, 1.0 - b, dw > 0.0));
}
fn paperV(vi: u32, all: bool) -> POut { // (all: with the paper that hangs loose, which the brush draws bent: brush.wgsl's vsCu)
  // 6 vertices a square: two triangles on its corners, wound so that the paper's outside is their front face. A corner that is a joint is
  // the joint itself, so squares that share a joint meet there with no gap. The renderer draws the front faces with a depth bias toward the eye and the back faces with one away from it (render.js):
  // a stick in the paper's own plane then lies behind the paper from the outside and in front of it from the inside. Each triangle has its own shade, so a fold shows its crease
  let s = vi / 6u; let t = vi % 6u; let P = paperOf(s);
  var o: POut;
  if (P.on < 0.5 || (!all && P.K != 0u)) { o.p = vec4<f32>(2.0, 2.0, 2.0, 1.0); o.c = vec3<f32>(0.0); o.q = vec2<f32>(0.0); o.v = 0u; return o; } // no paper: its six vertices at one point outside the view, so it draws nothing
  var flip = psd[s] < 0.0;
  if (P.K == 10u) { flip = cross(P.c1 - P.c0, P.c3 - P.c0).z < 0.0; } // build 149: a square at rest on the ground has its upper face as its front face, so the front faces' bias holds it in front of the ground whichever side lies up (the eye never stands under the ground). Its shade still goes by its own outside
  let r = prot(P.K); let ci = (pcorner(t, flip) + r) & 3u; let first = t < 3u;
  let n = pside(P, s, first);
  let mid = (pget(P, r) + pget(P, (r + select(2u, 1u, first)) & 3u) + pget(P, (r + select(3u, 2u, first)) & 3u)) / 3.0;
  let lit = normalize(vec3<f32>(-0.3, -0.5, 0.8)); // the world's light (vsW)
  let d = dot(n, lit);
  let out = dot(n, cam.eye.xyz - mid) >= 0.0; // the eye stands on the paper's outside
  let sh = select(0.80 + 0.10 * max(0.0, -d), 0.90 + 0.10 * max(0.0, d), out); // its outside is clean white in the light, and its inside a shade darker
  o.p = cam.vp * vec4<f32>(pget(P, ci), 1.0);
  o.c = vec3<f32>(0.98, 0.97, 0.94) * sh;
  o.v = feathers(s); o.q = vec2<f32>(0.0); if (o.v != 0u) { o.v |= s << 4u; }
  if (o.v != 0u) { o.q = plumeAt(s, select(0.0, 1.0, ci == 1u || ci == 2u), select(0.0, 1.0, ci >= 2u)); }
  return o;
}
@fragment fn fsP(i: POut) -> @location(0) vec4<f32> {
  let small = 3.0 * fwidth(i.q.x) + 1.5 * fwidth(i.q.y); if (i.v != 0u) { return vec4<f32>(worn(plume(i.v & 15u, i.q, small) * i.c.x / 0.94, cam.gnd.y), 1.0); }
  return vec4<f32>(turned(i.c), 1.0);
}
@vertex fn vsS(@builtin(vertex_index) vi: u32) -> @builtin(position) vec4<f32> { // build 216: the paper as the sun sees it: each square that shows, as the page draws it (its holes, its flaps, its loose squares in the air), from straight along the sun's way. No stick
  let P = paperOf(vi / 6u); if (P.on < 0.5 || P.K == 10u) { return vec4<f32>(2.0, 2.0, 2.0, 1.0); } // (10: it lies on the ground)
  let p = pget(P, (pcorner(vi % 6u, false) + prot(P.K)) & 3u);
  return vec4<f32>(2.0 * (dot(p, cam.shu.xyz) + cam.shu.w) - 1.0, 1.0 - 2.0 * (dot(p, cam.shv.xyz) + cam.shv.w), 0.5, 1.0);
}
@fragment fn fsS() -> @location(0) vec4<f32> { return vec4<f32>(1.0); }
@compute @workgroup_size(64) fn paperC(@builtin(global_invocation_id) gi: vec3<u32>) { // the accept test: each square's corners, whether its paper shows, its kind and its first triangle's outside, as the vertex shader has them
  let s = gi.x;
  if (5u * s + 4u >= arrayLength(&pout)) { return; }
  let P = paperOf(s);
  pout[5u * s] = vec4<f32>(P.c0, P.on); pout[5u * s + 1u] = vec4<f32>(P.c1, f32(P.K)); pout[5u * s + 2u] = vec4<f32>(P.c2, 0.0); pout[5u * s + 3u] = vec4<f32>(P.c3, 0.0);
  pout[5u * s + 4u] = vec4<f32>(pside(P, s, true), 0.0);
}

// ---- What shows (build 150; spec 5.4, Tony's call 2A: "Till its offscreen then it disappears"). After each drawn frame, with the frame's own view and the frame's own corners (paperOf), visS
// says for each loose paper square (kind 9 in the air, 10 at rest) whether one of its corners or its middle lies in the view, and it keeps the step of the newest frame in which the square showed. visR
// finds the first loose square that did not show for the grace. The page reads that answer with the frame's answer and sends the leave as an input (proc/leave.js), so a replay repeats it.
// The table vis is the view's history. It is no part of the flight's state: a flight that goes back to an older step starts a square's time off the screen again.
fn inView(p: vec3<f32>) -> bool { let c = cam.vp * vec4<f32>(p, 1.0); return c.w > 0.0 && abs(c.x) <= c.w && abs(c.y) <= c.w && c.z >= 0.0 && c.z <= c.w; } // the point lies in the view's volume, as the rasterizer clips it
@compute @workgroup_size(64) fn visS(@builtin(global_invocation_id) gi: vec3<u32>) { // a thread a square
  let s = gi.x;
  if (s >= vu.nq) { return; }
  let K = u32(pap[6u * s].w + 0.5);
  if (K != 9u && K != 10u) { vis[2u * s] = 0u; vis[2u * s + 1u] = 0u; return; } // not loose (or it left the step: kind 11)
  let P = paperOf(s); let was = vis[2u * s]; let seen = vis[2u * s + 1u];
  let show = inView(P.c0) || inView(P.c1) || inView(P.c2) || inView(P.c3) || inView(0.25 * (P.c0 + P.c1 + P.c2 + P.c3)); // a corner in the view, or the middle (a square near the eye can hold the whole view between its corners)
  vis[2u * s] = vu.stamp;
  if (show || was == 0u || seen > vu.stamp) { vis[2u * s + 1u] = vu.stamp; } // it shows. Or it came loose since the frame before, or the flight went back to an older step: its time off the screen starts now
}
var<workgroup> vw: array<vec4<u32>, 64>;
@compute @workgroup_size(64) fn visR(@builtin(local_invocation_index) li: u32) { // one workgroup: each thread looks at every 64th square
  var c = 0xffffffffu; var loose = 0u; var off = 0u;
  for (var s = li; s < vu.nq; s += 64u) {
    if (vis[2u * s] != vu.stamp || vu.stamp == 0u) { continue; }
    loose++;
    if (vu.stamp - vis[2u * s + 1u] >= vu.grace) { off++; c = min(c, s); }
  }
  vw[li] = vec4<u32>(c, loose, off, 0u);
  workgroupBarrier();
  for (var h = 32u; h > 0u; h = h >> 1u) {
    if (li < h) { let a = vw[li]; let b = vw[li + h]; vw[li] = vec4<u32>(min(a.x, b.x), a.y + b.y, a.z + b.z, 0u); }
    workgroupBarrier();
  }
  if (li == 0u) { let r = vw[0]; vout[0] = select(r.x + 1u, 0u, r.x == 0xffffffffu); vout[1] = r.y; vout[2] = r.z; vout[3] = vu.stamp; }
}
// Build 153, what shows for a cut part (spec 5.4; Tony's call A at build 148). visJ keeps, for each joint, the step of the newest drawn frame in which the joint lay in the view, as the frame drew it.
// The page names one piece a frame, in turn (proc/leave.js's turn, from its own read of the pieces). visP takes the newest of those steps over that piece's joints, by the pieces as the GPU
// holds them now. A piece that is a part (its label is its own least joint), not the plane and not gone, and that did not show for the grace, may leave: the page sends its leave as an input.
// The table visj is the view's history, as vis is: no part of the flight's state. The page clears both when the flight goes to another step (render.js's forget).
@compute @workgroup_size(64) fn visJ(@builtin(global_invocation_id) gi: vec3<u32>) { // a thread a joint
  let j = gi.x;
  if (j >= vu.nj) { return; }
  let seen = visj[j];
  if (inView(pjoint(j)) || seen == 0u || seen > vu.stamp) { visj[j] = vu.stamp; } // it shows. Or it has no time yet, or the flight went back to an older step: its time off the screen starts now
}
@compute @workgroup_size(64) fn visP(@builtin(local_invocation_index) li: u32) { // one workgroup: each thread looks at every 64th joint
  let n = vu.nj; let ask = vu.piece; let named = ask != 0u && ask <= n;
  var newest = 0u; var cnt = 0u;
  if (named) { for (var j = li; j < n; j += 64u) { if (pcs[j] == ask - 1u) { cnt++; newest = max(newest, visj[j]); } } }
  vw[li] = vec4<u32>(newest, cnt, 0u, 0u);
  workgroupBarrier();
  for (var h = 32u; h > 0u; h = h >> 1u) {
    if (li < h) { let a = vw[li]; let b = vw[li + h]; vw[li] = vec4<u32>(max(a.x, b.x), a.y + b.y, 0u, 0u); }
    workgroupBarrier();
  }
  if (li == 0u) {
    var part = false; // a part that can leave: a piece's own least joint, not the plane's, and not gone already
    if (named) { let r = ask - 1u; part = pcs[r] == r && pcs[3u * n] != r && pcs[vu.gone + r] == 0u; }
    let t = vw[0]; let off = part && t.y > 0u && vu.stamp >= t.x && vu.stamp - t.x >= vu.grace;
    vout[4] = select(0u, ask, off); vout[5] = t.x; vout[6] = select(0u, t.y, part); vout[7] = ask;
  }
}

@compute @workgroup_size(64) fn endsC(@builtin(global_invocation_id) gi: vec3<u32>) { // the accept test: each stick's drawn points (stickEnds), the same as the vertex shader places them
  let k = gi.x;
  if (4u * k + 3u >= arrayLength(&ends)) { return; }
  let p = stickEnds(k);
  ends[4u * k] = vec4<f32>(p[0], 0.0); ends[4u * k + 1u] = vec4<f32>(p[1], 0.0); ends[4u * k + 2u] = vec4<f32>(p[2], 0.0); ends[4u * k + 3u] = vec4<f32>(p[3], 0.0);
}
