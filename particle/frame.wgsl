// M1's step on the GPU (spec 5.7): BDF2, solved joint by joint, with a coarse correction on fixed blocks (build 227: blkR to blkZ). The same algorithm as
// test/cpu_step.js (f64) and tools/frame_lab.py's step_ngs. Each kernel writes only its own joint, link, cell or node, every sum
// runs in a fixed order, and each kernel has its own bind group, so a step repeats bit for bit on one device.
// Quaternions are (x, y, z, w). A joint's 6 unknowns: its place (0-2), then its turn (3-5), which carries no mass.
// A place is two f32 numbers, a high part and a low part (about 48 bits): one f32 near 1 m rounds by 6e-8 m, and the stiff sticks
// turn that rounding into noise in the energy as large as the differences the solve must compare. So every stick vector and every
// move is formed from accurate differences (dif), and a place moves by an exact sum (mov).
// The glue's loss (spec 5.7) joins the step's glue terms: at the step's start glue0 writes each stick's rest directions at its ends and its
// twist's rest for the step into lne, and the glue's stiffness in the step is 1 + M times its own (glueF), M from its four relaxations.
// The world (spec 5.5, test/cpu_step.js): each slot first finds the contacts on its implicit Euler move (touchJ: a joint's planes, its 3
// nearest; touchS: a stick's point between its joints), and tdecide writes the slot's header into yb: a contact that comes in faster than
// the stop speed (its point's or the plane's middle's) makes the slot a substep of h / k, with the contacts found again on its own move; a
// slot with contacts runs by implicit Euler. The contacts join every energy, the start stops the carried shape at them as a rigid body
// (rstop), and the coarse correction holds each with its stiffness.
// yb holds, after the predicted places: the slot's header (4 vec4s), each joint's planes (7 vec4s: a count, then 3 of (normal, offset),
// (place at the slot's start, stiffness)), each stick's point (3 vec4s: (normal, offset), (place at the slot's start, stiffness), (t, 1 when
// it touches)). old holds, after its joints, the last slot's time and 1
// when it was a substep.
struct Step {
  t: vec4<f32>,    // the step h, 1 while the air acts (build 131), the leave (build 150: the number of what leaves the step in this step, plus 1, or 0), and 1 while the catch is on (a throw in the air: the first slot whose move reaches the ground holds the plane)
  acc: vec4<f32>,  // the keeper's acceleration on every joint
  kick: vec4<f32>, // a kick's velocity change on the marked joints; w: 1 when a kick acts, 2 a throw, 3 home, 4 a set at a pose (pre)
  n: vec4<u32>,    // joints, links, the step's number, the summary's slot
  wind: vec4<f32>, // the wind (m/s, in the world); w (build 156): each prop's pull (N) while the air acts
  pq: vec4<f32>,   // a set's pose: its turn
  pc: vec4<f32>,   // and its shift (m); w (build 158): the part that comes off the plane in this step, plus 1, or 0 (tpart)
  fa: vec4<f32>,   // the flaps (build 132), for each group of spars cos a - 1 and sin a of its angle a: the wing's left of the balance point, the wing's right
  fb: vec4<f32>,   // the tail, the fins
  fm: vec4<f32>,   // the wing's spar at the split between its halves (xy); z: 1 when a cut acts in this step (build 141), w: the place of its plane along the design's span (m)
  pr: vec4<f32>,   // build 167: x the trim's differential of the props' pull (-1 to 1: share); build 181: y the slow motion's least kind of slot; build 205: z the rib at the split between the wing's two halves (flapCS); w how wet the wing's paper is from the soap bubbles (wetK; proc/weigh.js's WING)
  fl: vec4<f32>,   // build 213, the float (airL; proc/keeper.js's carry): where it carries the design's own origin (m, in the world); w its share of the weight (0 to 1), below 0 while the throttle lets the plane go: then it holds the plane no more along the ground
  fq: vec4<f32>,   // the turn that it brings the plane to
  fk: vec4<f32>,   // its speed (m/s), its turn's rate (rad/s), how it slows near the goal (1/s), its grip on the speed (1/s)
  wq: vec4<f32>,   // build 214, the crane's string (webJ; proc/keeper.js's web): its tip (m, in the world); w its pull while its length stays (N)
  wc: vec4<f32>,   // the middle of its place on the plane (m, in the design); w how its pull grows with the speed at which it gets longer (N s/m)
  wm: vec4<f32>,   // where its pull acts as a whole: the middle of its strands (m, in the design); w 1 over the sum of the strands' shares
  wk: vec4<f32>,   // its most pull (N; 0: no string); 1 over the square of its strands' reach (1/m^2); (the first gun) the two joints of a gun's kick, a * 2048 + b + 1, or 0 (pre); 0
  pe: array<vec4<f32>, 2>, // build 215, the engines (airR; proc/keeper.js's engine): for each entry of the props' table, up to 8, its engine's pull past wind.w (N)
  fs: vec4<f32>,   // build 218, the spider's webs on what broke off, while the float carries the plane (webS, haulF, airL, webT; FBF.PHYS.reel): how a part slows near its place in the plane (1/s; 0: no float), its fastest turn (rad/s; build 239), its most speed (m/s), the webs' grip on that motion (1/s)
  ba: vec4<f32>,   // build 231, the chunk that the spider webs (proc/keeper.js's chunk): the low corner of its box (m, in the design); w (build 239): 1 while the listed sticks are free, 2 while every damaged stick is (webS)
  bb: vec4<f32>,   // the box's high corner; w 1 while she works on it (0: no chunk)
  hd: array<vec4<f32>, 4>, // build 237, the birds' two holds (proc/keeper.js's holds), 2 a hold: the part that a bird holds plus 1 (0: none), its place there (on a stick the share of the way from joint i to joint j, on a paper square its edge), the bird's most pull (N), 0 (build 262: in the first hold's place the material of the square that this step builds, proc/loot.js's MAT; grwS); then the load that the part takes from it in the step (N, in the world), 0. The first load's w and the second hold's two: the guns on the plane's places (gunAt; proc/weigh.js)
  fr: array<vec4<f32>, 2>, // build 239: up to 8 sticks, each as its number and 1 (0: none), which are free from this step on, or with a minus free no more (webS)
  rk: array<vec4<f32>, 3>, // (the last word, build 253: the size of the plane and its paper squares: proc/stands.js's word) build 243, the raven's stones (rockS): (the stone that starts in this step plus 1, 1 while one is in play, its mass (kg), its radius (m)), (its place (m, in the world), 0), (its speed (m/s), 0)
}
struct World {
  cap: array<vec4<f32>, 16>, // up to 8 capsules: (a, r), (b, 0). Build 208: the first one's last word holds the depth (m) from which the ground lets a joint that the spider built under it pass (FBF.SOLVE.touch.under)
  g: vec4<f32>,    // the ground's height, wood's contact stiffness, the ground's, the friction
  t: vec4<f32>,    // the margin (m), the slide speed (m/s), the stop speed (m/s), an impact's finest slot j (h / 2^j, FBF.SOLVE.touch.fine)
  n: vec4<u32>,    // capsules, 1 when the world is on, the wood's lines that stand near the plane's way (wod; 0: none); build 182: a paper seam's critical fails (of 65536 rolls)
  b: vec4<f32>,    // the glue's break bend (rad), the wood's moment at break (N m: rupture a^3 / 6), the glue's scatter (a share), a paper edge's grip as a peel energy (J/m^2: the glue's, proc/frame.js's peel)
  p: vec4<f32>,    // the glue's grip on a stick's end in pull (N: its strength times a^2 (4 + the end grain's share), Tony's call 1B at build 112), a broken end's tack (N), its fade (m), the glue's thickness (m: the tack's rise)
  q: vec4<f32>,    // build 148, for the paper's flaps: the paper's mass per area (kg/m^2), a stick's width (m); build 176: a wheel's rolling friction (PHYS.course.wheel); build 182: a paper seam's critical fail's share
  s: vec4<f32>,    // build 186: the push along its length at which a stick or a wire snaps (N: PHYS.build.pushSnap, Tony's A of 2026-12-16); build 190: overspeed's speed (m/s) and its charge's full time (us: 1 / cap s); build 205: a new stick's fit, times the break bend (offs)
  m: vec4<f32>,    // build 198: the ground's mesh (proc/world.js's MESH): its corner (x, y), its cell (m), and a wheel's radius (m: a wheel touches at its rim)
  mn: vec4<u32>,   // the mesh's cells a side, 1 when the world has the mesh, 1 when no ground lies outside it (build 199: the valley's); build 205: a new stick's fit, m of its length (f32 bits: offs)
  hm: array<vec4<f32>, MESHV>, // its heights over the ground's height (g.x) at the (cells + 1)^2 corners, row by row along y, 4 a vec4
}
const MESHV: u32 = 1057u; // build 198: (64 + 1)^2 heights, 4 a vec4 (particle/engine.js's worldData)
struct Disp {
  c: vec4<f32>,    // kg, kt, the whisker on the turns, 0
  e: vec4<f32>,    // 0, hot glue's loss (proc/frame.js's loss): each relaxation's stiffness over the glue's own, 0, 0
  s: vec4<u32>,    // joints, sticks, links, 0
  a: vec4<u32>,    // this dispatch's numbers (see particle/engine.js)
  b: vec4<u32>,
  u: vec4<u32>,
  v: vec4<u32>,
  w: vec4<u32>,
  r: vec4<f32>,    // hot glue's four relaxations (build 124, proc/frame.js's loss): each one's flow time (s), a decade apart
  k: vec4<u32>,    // build 253, the size that this list works on (proc/frame.js's sizes): its joints, its sticks, its paper squares and the air's panels, the first ones of each table. Every other part of the frame is not built while the plane has this size. s stays the whole frame's: where each table starts
}
@group(0) @binding(0) var<uniform> S: Step;
@group(0) @binding(1) var<uniform> D: Disp;
@group(0) @binding(2) var<storage, read_write> pos: array<vec4<f32>>;  // 2 a joint: the place's high part (w: 1 / mass), its low part
@group(0) @binding(3) var<storage, read_write> vel: array<vec4<f32>>;  // the velocities, w: 1 on the joints a touch kicks
@group(0) @binding(4) var<storage, read_write> old: array<vec4<f32>>;  // 3 a joint: the place a step before (high, low) and the velocity then (BDF2)
@group(0) @binding(5) var<storage, read_write> trn: array<vec4<f32>>;  // 2 a joint: the turn, and its last step as a rotation vector (w, build 208: the joint's way with the ground: 0 it touches; 1 the spider built it, and it may stand under the ground (under); 2 it is not in the step, and touches nothing)
@group(0) @binding(6) var<storage, read_write> yb: array<vec4<f32>>;   // 2 a joint: the predicted place (high, low)
@group(0) @binding(7) var<storage, read_write> qy: array<vec4<f32>>;   // the predicted turns
@group(0) @binding(8) var<storage, read_write> xc: array<vec4<f32>>;   // 2 a joint: the solve's place (high, w: 1 / mass; low)
@group(0) @binding(9) var<storage, read_write> qc: array<vec4<f32>>;   // the solve's turns
@group(0) @binding(10) var<storage, read_write> grd: array<vec4<f32>>; // 2 a joint: the step's gradient
@group(0) @binding(11) var<storage, read_write> dz: array<vec4<f32>>;  // 2 a joint: the coarse correction
@group(0) @binding(12) var<storage, read> lnk: array<vec4<u32>>;       // a link: its joints, its rest length (f32 bits), its kind (0 stick, 1 tie)
@group(0) @binding(13) var<storage, read> lne: array<vec4<f32>>;       // 3 a link: its rest direction (sticks), its stiffness; then a stick's glue for the step (glue0): its rest direction at end i and its twist's rest, at end j and 0
@group(0) @binding(14) var<storage, read> inc: array<u32>;             // each joint's links: link * 2 + the joint's end
@group(0) @binding(15) var<storage, read> swl: array<vec4<u32>>;       // the sweep's lanes, 64 a workgroup: (joint, the joint's first lane, its lanes, 0); no lanes: idle
@group(0) @binding(16) var<storage, read> blt: array<u32>;             // build 227: the coarse correction's tables (proc/blocks.js): each joint's block, the blocks, their edges with the links across, and the order of the solve
@group(0) @binding(17) var<storage, read_write> blm: array<vec4<f32>>; // and its numbers: each block's own piece and center, each joint's part in it, the blocks' matrices and right sides, the edges' stiffness and the matrices between two blocks
@group(0) @binding(28) var<storage, read_write> part: array<vec4<f32>>; // the reductions' partial sums
@group(0) @binding(29) var<storage, read_write> ctl: array<vec4<f32>>; // 0-2 a fit (the centers of x and y from joint 0's prediction, the turn), 3 the start's point, the coarse step's length and the round before's, 4-7 the objective's values
@group(0) @binding(30) var<storage, read_write> sum: array<vec4<f32>>; // the summaries
@group(0) @binding(31) var<storage, read_write> lnw: array<vec4<f32>>; // lne's buffer, for glue0 to write the step's glue
@group(0) @binding(32) var<uniform> Wd: World;
@group(0) @binding(33) var<storage, read_write> mrk: array<u32>;       // each stick's breaks since home (bit 0 end i broken, bit 1 end j broken, bit 2 snapped), then each paper square's peeled edges (bit e: edge e; build 148: bit 4 + e with it when the edge let go as a band's weaker line)
@group(0) @binding(34) var<storage, read> sqr: array<vec4<u32>>;       // each paper square (SQ vec4s): its corners, its edges' sticks (edge e from corner e to corner e + 1), then each edge's paper (after the squares: flapWord, gearOf, flapRow) direction at rest and the side of its stick's face that the paper covers (f32 bits: xyz, and w = 1 or -1) After the squares, the flaps (flapEnds): a word for each stick, 4 a vec4 (0, or a spar's root end at bit 0 and its row plus 1 from bit 1), then a row for each spar: the crease's axis (f32 bits) and its group
@group(0) @binding(35) var<storage, read> rst: array<vec4<f32>>;        // each joint's rest place (w: 1 / mass), for the way home
@group(0) @binding(36) var<storage, read> ast: array<vec4<f32>>;        // the air's tables (proc/air.js): each panel (AP vec4s), each joint's list, the lists' entries, the covering squares
@group(0) @binding(37) var<storage, read> amx: array<vec4<f32>>;        // for each pair of panels (row k, column j): the wash of j's horseshoe at k's bound vortex (xyz), and the lattice's matrix (w): the flow of j's horseshoe through k at its collocation point
@group(0) @binding(38) var<storage, read_write> adn: array<vec4<f32>>;  // the air in this slot: the body frame and the rigid motion (AH vec4s), then each panel (AD vec4s)
@group(0) @binding(39) var<storage, read_write> asw: array<f32>;        // asv's buffer, for the kernels that change the solved form (airY, airH)
@group(0) @binding(40) var<storage, read> asv: array<f32>;              // the solved form (row k, column j): for each body's panels the inverse of the lattice's matrix on them, and 0 for every other pair (build 240). A part of the state
@group(0) @binding(41) var<storage, read> amp: array<f32>;              // home's solved form, for the way home
@group(0) @binding(42) var<storage, read_write> pcs: array<u32>;        // the pieces (build 137; see pieA): each joint's piece, the search's two sets of labels, a header, a word a workgroup, a word a joint
@group(0) @binding(43) var<storage, read> agr: array<u32>;              // each panel's place in the solved form (build 145; build 240: the GPU keeps it): 0 in the plane's own block, 1 and a body's least joint in the block of a body that broke off, NONE while it is out of it. A part of the state
@group(0) @binding(44) var<storage, read_write> agw: array<u32>;        // agr's buffer, for airY and home (airH)
@group(0) @binding(45) var<storage, read_write> agv: array<f32>;      // build 146: each panel's circulation in the last step with the air, for the next step's flow between the bodies (a part of the state)
@group(0) @binding(46) var<storage, read_write> pap: array<vec4<f32>>; // build 148: each paper square's flap (papS), PPV vec4s a square: (the sheet's way from its hinge in the world, the square's kind), (its point's velocity, the cosine of its angle from its glued place), (its way a slot before, the sine of that angle), then a loose square's three rows (build 149, ploose). A part of the state
@group(0) @binding(47) var<storage, read> hom: array<u32>;              // build 156: home's image (proc/grown.js's image; all zeros: the whole plane). The marks (sticks, then paper squares), each joint's piece (from hmL), each joint's word in the gone table (hmG), the pieces' header (hmH, PCH words), and each panel's place in the solved form (hmA, a word a panel: agr)
@group(0) @binding(48) var<storage, read> jms: array<f32>;              // build 170: each joint's own weights (a prop and the hamster's wheel, a gear's wheel), then each link's share of its mass at each of its ends (a stick's half, a paper tie's quarter of its square's paper): proc/frame.js's lump and mshare
@group(0) @binding(49) var<storage, read_write> pcf: array<vec4<f32>>;        // build 187: the end's rigid correction by piece (see pfS): each piece's sums, its move, each term's energy along its line, its G and length
@group(0) @binding(50) var<storage, read> wod: array<vec4<f32>>;        // the wood near the plane's way (spec 5.4: "Only stuff we might hit enters the gpu physics sim, and only the part we will hit"): WODB balls, each round 16 lines (its middle, its radius), then Wd.n.z lines, each a capsule as those of Wd.cap: (a, r), (b, 0)
const WODB: u32 = 32u; // particle/engine.js's WOODN / 16
const WODN: u32 = 512u; const WODL: u32 = 1056u; // the lines at the most (WOODN), and where wod's limbs start: 2 vec4s for each of WODN places: (its spring and its mass where the line stands (N/m, kg), how far it bends there before it breaks (m), 0), (the way along it, and as whole numbers the place of the line under it plus 1 (0: none) and WODU times the place at which it breaks plus 1)
const WODU: f32 = 1024.0; const WSW: u32 = 16u; // wst's words a place
@group(0) @binding(51) var<storage, read_write> wst: array<atomic<u32>>; // the wood as it stands (Tony, 2026-12-26, on trees whose branches break: "2.", the weak wood): WSW words for each place: how far the line stands off its rest (m, f32 bits), 1 it broke here and 2 it is gone (it went with what broke); its speed (m/s), how many points press on it (the last search's); the push on it in the slot (N, in 1 / WODF), the count that the search makes; the line whose bend broke it, plus 1. Then the most that any of them stands off (m)
@group(0) @binding(52) var<storage, read_write> lst: array<atomic<u32>>; // build 373: at the least joint of each piece that is not the plane, the place past its last joint (airA and hist, each step; glueJ clears it). 0: not known. So a small piece's kernels read its own few joints, where one thread read all joints of the frame up to build 372
const WODF: f32 = 65536.0; const WODZ: f32 = 0.1; // the push's steps a N; the share of its critical damping that a swinging limb has (leaves in the air: Claude's number)

var<workgroup> wa: array<vec4<f32>, 64>;
var<workgroup> wb: array<vec4<f32>, 64>;
var<workgroup> wc: array<vec4<f32>, 64>;
var<workgroup> wd: array<vec4<f32>, 64>;
var<workgroup> wk: array<vec4<f32>, 448>; // the sweep's lanes' shares: 7 parts of 64 lanes, part m of lane i at 64 m + i

struct X2 { h: vec3<f32>, l: vec3<f32>, }
fn dif(a: X2, b: X2) -> vec3<f32> { return (a.h - b.h) + (a.l - b.l); } // a - b for nearby places, accurate to the f32 of the difference
fn mov(a: X2, d: vec3<f32>) -> X2 { // the place a moved by d: the sum's rounding goes into the low part (Knuth's two-sum)
  let t = a.l + d; let s = a.h + t; let bb = s - a.h;
  return X2(s, (a.h - (s - bb)) + (t - bb));
}
fn xP(j: u32) -> X2 { return X2(pos[2u * j].xyz, pos[2u * j + 1u].xyz); }
fn xC(j: u32) -> X2 { return X2(xc[2u * j].xyz, xc[2u * j + 1u].xyz); }
fn xY(j: u32) -> X2 { return X2(yb[2u * j].xyz, yb[2u * j + 1u].xyz); }
fn xM(j: u32) -> X2 { return X2(old[3u * j].xyz, old[3u * j + 1u].xyz); } // the place a step before
fn qmul(a: vec4<f32>, b: vec4<f32>) -> vec4<f32> { return vec4<f32>(a.w * b.xyz + b.w * a.xyz + cross(a.xyz, b.xyz), a.w * b.w - dot(a.xyz, b.xyz)); }
fn qconj(a: vec4<f32>) -> vec4<f32> { return vec4<f32>(-a.xyz, a.w); }
fn qrot(q: vec4<f32>, v: vec3<f32>) -> vec3<f32> { let t = 2.0 * cross(q.xyz, v); return v + q.w * t + cross(q.xyz, t); }
fn qmoved(q: vec4<f32>, v: vec3<f32>) -> vec3<f32> { let t = 2.0 * cross(q.xyz, v); return q.w * t + cross(q.xyz, t); } // qrot(q, v) - v, without the cancellation
fn qexp(r: vec3<f32>) -> vec4<f32> { // the turn r (a rotation vector) as a quaternion
  let th = length(r);
  var s = 0.5 - th * th / 48.0;
  if (th > 1e-4) { s = sin(0.5 * th) / th; }
  return vec4<f32>(s * r, cos(0.5 * th));
}
fn ang2(s: f32, w: f32) -> f32 { // 2 atan2(s, w) for w >= 0, built from atan: SwiftShader's atan2(-0, 1) gives pi, so a stick at rest twisted by 2 pi
  let a = abs(s);
  if (w >= a) { return select(0.0, 2.0 * atan(s / w), w > 0.0); }
  return sign(s) * (3.14159265 - 2.0 * atan(w / a));
}
fn qlog(a: vec4<f32>, b: vec4<f32>) -> vec3<f32> { // the turn from b to a, as a rotation vector
  var d = qmul(a, qconj(b));
  if (d.w < 0.0) { d = -d; }
  let sn = length(d.xyz);
  var f = 2.0;
  if (sn > 1e-30) { f = ang2(sn, d.w) / sn; }
  return f * d.xyz;
}
fn qmat(q: vec4<f32>) -> mat3x3<f32> { // columns
  let x = q.x; let y = q.y; let z = q.z; let w = q.w;
  return mat3x3<f32>(vec3<f32>(1.0 - 2.0 * (y * y + z * z), 2.0 * (x * y + w * z), 2.0 * (x * z - w * y)),
                     vec3<f32>(2.0 * (x * y - w * z), 1.0 - 2.0 * (x * x + z * z), 2.0 * (y * z + w * x)),
                     vec3<f32>(2.0 * (x * z + w * y), 2.0 * (y * z - w * x), 1.0 - 2.0 * (x * x + y * y)));
}
fn skew(v: vec3<f32>) -> mat3x3<f32> { return mat3x3<f32>(vec3<f32>(0.0, v.z, -v.y), vec3<f32>(-v.z, 0.0, v.x), vec3<f32>(v.y, -v.x, 0.0)); }
fn outer(a: vec3<f32>, b: vec3<f32>) -> mat3x3<f32> { return mat3x3<f32>(a * b.x, a * b.y, a * b.z); }
const I3 = mat3x3<f32>(vec3<f32>(1.0, 0.0, 0.0), vec3<f32>(0.0, 1.0, 0.0), vec3<f32>(0.0, 0.0, 1.0));

fn ev4(i: u32) -> vec4<f32> { return vec4<f32>(select(0.0, 1.0, i == 0u), select(0.0, 1.0, i == 1u), select(0.0, 1.0, i == 2u), select(0.0, 1.0, i == 3u)); } // the unit vector i, with no array indexed at run time
fn jac(pp: f32, rr: f32, pr: f32) -> vec3<f32> { // a Jacobi turn that takes the number pr between the numbers pp and rr of the diagonal to nothing: (t, c, s), t the turn's tangent
  if (pr == 0.0) { return vec3<f32>(0.0, 1.0, 0.0); } let th = (rr - pp) / (2.0 * pr); let t = select(-1.0, 1.0, th >= 0.0) / (abs(th) + sqrt(th * th + 1.0)); let c = inverseSqrt(t * t + 1.0); return vec3<f32>(t, c, t * c); }
fn horn(A: mat3x3<f32>, B: mat3x3<f32>) -> vec4<f32> { // the turn R that makes tr(R^T (A + B)) largest: Horn's quaternion by at most 8 Jacobi sweeps on his 4 by 4 matrix, as test/cpu_step.js's bestTurn (build 119:
  // Mueller's 12 steps left 0.06% of a turn, so the GPU's start sat 17 um from the CPU step's in a slot of h). The fit passes A exactly symmetric and B small: A then adds exactly nothing to the matrix's
  // first row, which takes B's precision, so a frame at rest gets no turn at all (build 106)
  let C = A + B; let c00 = C[0].x; let c11 = C[1].y; let c22 = C[2].z; let s01 = C[0].y + C[1].x; let s02 = C[2].x + C[0].z; let s12 = C[1].z + C[2].y; // C[c][r]: row r, column c
  let a = vec3<f32>((A[1].z - A[2].y) + (B[1].z - B[2].y), (A[2].x - A[0].z) + (B[2].x - B[0].z), (A[0].y - A[1].x) + (B[0].y - B[1].x)); // c21 - c12, c02 - c20, c10 - c01
  var d = vec4<f32>(c00 + c11 + c22, c00 - c11 - c22, -c00 + c11 - c22, -c00 - c11 + c22); var e = a; var h = vec3<f32>(s01, s02, s12); // his matrix: its diagonal, its places 01, 02, 03 and 12, 13, 23
  var v0 = ev4(0u); var v1 = ev4(1u); var v2 = ev4(2u); var v3 = ev4(3u);
  for (var sw = 0; sw < 8; sw++) { // build 373: a turn changes two rows and two columns, so it works on their numbers alone, and once a sweep turns by nothing that f32 holds, the matrix is done (4 to 5 sweeps). Up to build 372 each of 48 turns multiplied whole matrices, in one thread, three times in a step
    var big = 0.0; var q = vec3<f32>(0.0); var u = vec2<f32>(0.0); var w = vec2<f32>(0.0); var z = vec4<f32>(0.0);
    q = jac(d.x, d.y, e.x); big = max(big, abs(q.x)); d.x -= q.x * e.x; d.y += q.x * e.x; e.x = 0.0; u = vec2<f32>(e.y, e.z); w = vec2<f32>(h.x, h.y); e = vec3<f32>(e.x, q.y * u - q.z * w); h = vec3<f32>(q.z * u + q.y * w, h.z); z = q.y * v0 - q.z * v1; v1 = q.z * v0 + q.y * v1; v0 = z;
    q = jac(d.x, d.z, e.y); big = max(big, abs(q.x)); d.x -= q.x * e.y; d.z += q.x * e.y; e.y = 0.0; u = vec2<f32>(e.x, e.z); w = vec2<f32>(h.x, h.z); { let g = q.y * u - q.z * w; let k = q.z * u + q.y * w; e = vec3<f32>(g.x, e.y, g.y); h = vec3<f32>(k.x, h.y, k.y); } z = q.y * v0 - q.z * v2; v2 = q.z * v0 + q.y * v2; v0 = z;
    q = jac(d.x, d.w, e.z); big = max(big, abs(q.x)); d.x -= q.x * e.z; d.w += q.x * e.z; e.z = 0.0; u = vec2<f32>(e.x, e.y); w = vec2<f32>(h.y, h.z); e = vec3<f32>(q.y * u - q.z * w, e.z); h = vec3<f32>(h.x, q.z * u + q.y * w); z = q.y * v0 - q.z * v3; v3 = q.z * v0 + q.y * v3; v0 = z;
    q = jac(d.y, d.z, h.x); big = max(big, abs(q.x)); d.y -= q.x * h.x; d.z += q.x * h.x; h.x = 0.0; u = vec2<f32>(e.x, h.y); w = vec2<f32>(e.y, h.z); { let g = q.y * u - q.z * w; let k = q.z * u + q.y * w; e = vec3<f32>(g.x, k.x, e.z); h = vec3<f32>(h.x, g.y, k.y); } z = q.y * v1 - q.z * v2; v2 = q.z * v1 + q.y * v2; v1 = z;
    q = jac(d.y, d.w, h.y); big = max(big, abs(q.x)); d.y -= q.x * h.y; d.w += q.x * h.y; h.y = 0.0; u = vec2<f32>(e.x, h.x); w = vec2<f32>(e.z, h.z); { let g = q.y * u - q.z * w; let k = q.z * u + q.y * w; e = vec3<f32>(g.x, e.y, k.x); h = vec3<f32>(g.y, h.y, k.y); } z = q.y * v1 - q.z * v3; v3 = q.z * v1 + q.y * v3; v1 = z;
    q = jac(d.z, d.w, h.z); big = max(big, abs(q.x)); d.z -= q.x * h.z; d.w += q.x * h.z; h.z = 0.0; u = vec2<f32>(e.y, h.x); w = vec2<f32>(e.z, h.y); { let g = q.y * u - q.z * w; let k = q.z * u + q.y * w; e = vec3<f32>(e.x, g.x, k.x); h = vec3<f32>(g.y, k.y, h.z); } z = q.y * v2 - q.z * v3; v3 = q.z * v2 + q.y * v3; v2 = z;
    if (big < 1e-6) { break; }
  }
  var vb = v0; var nb = d.x; // the eigenvector of the largest eigenvalue (the first on a tie)
  if (d.y > nb) { vb = v1; nb = d.y; }
  if (d.z > nb) { vb = v2; nb = d.z; }
  if (d.w > nb) { vb = v3; nb = d.w; }
  let sg = select(1.0, -1.0, vb.x < 0.0); // Horn's (w, x, y, z), as (x, y, z, w) with w >= 0
  return normalize(sg * vec4<f32>(vb.y, vb.z, vb.w, vb.x));
}

fn noise(k: u32, d: vec3<f32>) -> f32 { // the square of the rounding in a link's energy: its pull times an ulp of its length
  if ((brk(k) & B_SNAP) != 0u) { return 0.0; }
  let l = length(d); let dl = l - bitcast<f32>(lnk[k].z); let f = kAx(k, dl) * dl; let u = 1.19209290e-7 * l;
  return f * f * u * u;
}
fn armM(i: u32) -> f32 { return yb[yh() + 3u][i]; } // relaxation i in the step: a spring of up / (1 + hh / tau_i) toward its flow's guess, from the slot's header (tdecide, build 126)
fn glueM() -> f32 { let m = yb[yh() + 3u]; return m.x + m.y + m.z + m.w; } // the glue's four relaxations in the step together, M (proc/frame.js's glueF): one read for each link in a sweep, as before build 124
fn glueF() -> f32 { return 1.0 + glueM(); } // the glue's stiffness in the step, its loss joined in
const B_I = 1u; const B_J = 2u; const B_SNAP = 4u; // a stick's breaks (mrk, and in the step's glue): its glued end i broken, its end j broken, the stick snapped (it holds nothing)
const B_PI = 8u; const B_PJ = 16u; // in mrk only: a glued end that let go in pull (with B_I or B_J), for the counts
const B_GONE = 64u; // in mrk only (build 152): a stick of a part that left the step (pieL). The page draws it no more, and the step's glue masks it out (glue0)
const B_OFF = 128u; // in mrk only (build 189, offs): a stick that is not whole and stands too far off its design to glue. A mend of it does nothing (grwS), and the spider takes it off instead (proc/spider.js)
const B_SEV = 32u; // in mrk only: a cracked stick whose tack faded out, so its link severed (build 128): in the step it holds nothing, as B_SNAP (glue0), and the page draws it as a cracked stick
// Build 231 (Tony, 2026-12-24, 22:11: "Rather than webbing the whole plane, the spider webs and fixes the largest near chunk. There was a prototype with spec in build 94.", and 23:44: "She webs right quick as the joints go below a critical amount."): the spider's webs in the air. Build 94 ran a web along each broken member of a
// loose part and reeled it in. Here each damaged stick with a joint in the chunk's box gets the mark B_WEB (webS), and in the step a web takes the place of its tack and its push (tackF, tackE): it holds the stick's two joints at a length that comes near the stick's own at a set speed (glue0 writes that length's way off into the
// place of the twist's rest, which a cracked stick does not have). It pulls and pushes both joints alike, so it does not push the plane, and the solve holds it against the air's load. test/cpu_step.js has the same in f64
// Build 235 (Tony, 2026-12-25, 10:23: "it is still kinda building everything twice ... the motion should propagatethrough the structure as er go such that a "curled up/rolled up" wing unwinds from the root without breaking off or losing all its paper twice."): the same webs on the ground, while the float carries the plane. Up to build 234 the ground had webs of its own: a damaged stick that did not fit held nothing (offs), and each joint of the box went
// straight to its place in the plane (airL). So the moment the float began, a wing that hung on its cracks fell apart into its sound parts, and its paper went with it. Inside the solve the webs open every fold of it at once and the rest rides along, so a wing that is rolled up unrolls as one body
const B_WEB = 256u; // in mrk only: a web lies along this damaged stick
const B_FREE = 512u; // in mrk only (build 239; Tony, 2026-12-25, 12:59: "you start at the famage closest to the fuselage and each segment pulls the outer in without breaking cause it's rigged with webs"): a stick of the segment that she straightens while the float carries the plane. It holds nothing meanwhile, and no square at it does, so what lies beyond it is a piece of its own and goes home as one (haulF). Every other damaged stick has a web then, and it holds the stick as it stands (glue0)
const B_WB = 8u; const B_WK = 16u; // in the step's breaks (brk): a web holds it in this slot, and as a string, since its stick is folded far off its angle. From bit 8 on: the web's most pull, in 1/256 N. B_SEV in brk (build 234): the stick snapped or severed, so it holds no paper (glued), though a web or its own halves still hold its joints
// Build 234 (Tony, 2026-12-25, 06:54: "These are still smashing down to little lumps in a hard crash. ... The old nose crashes were almost perfect."): what broke still takes work. Up to build 231 a cracked end turned freely and a snapped stick held nothing, so after a hit each part swung on with all the speed that it had left, until the plane
// lay folded up. Build 226's solve lost that speed by its own error, and build 227's loses none. Hot glue does not snap: past its break bend a cracked end drags, it holds against its turn with the moment at which it broke, and it stays where it stops (B_DR). The two halves of a snapped stick push on each other while they fold (B_FD, with B_WB:
// the web's law with its push alone): the splinters hold a share of the wood's strength (PHYS.build.splinters), and with the break in the middle of the stick that moment pushes its joints apart by 2 M / sqrt(L^2 - l^2)
const B_DR = 64u; const B_FD = 128u; const B_LO = 1024u; // B_LO (build 239), without B_WB: the stick is free (with B_WB this bit is a part of the web's pull)
fn webbed(m: u32) -> bool { return (m & (B_WEB | B_GONE)) == B_WEB; }
fn loose4(m: vec4<u32>) -> bool { return any((m & vec4<u32>(B_FREE)) != vec4<u32>(0u)); } // build 239: is one of a square's four sticks free (m: their marks; proc/energy.js's loose)
fn floats() -> bool { return S.fs.x > 0.0; } // does the float carry the plane
fn webV(d: f32, b: f32) -> f32 { return select(1.0, WEB_CALM * (1.0 - clamp(S.fl.w, 0.0, 1.0)), floats() && !(abs(d) < WEB_CLOSE && b < WEB_BENT)); } // build 239 (test/cpu_step.js's webRest): how much of its pull a web has whose stick stands d (m) off its length and b (rad) off its angle: all in the air and near its fit. While the float carries the plane a web whose stick is far only holds it (0), and while the float still takes the weight it lets go of its pull by the same share
fn inBox(j: u32) -> bool { let r = rst[j].xyz; return all(r >= S.ba.xyz) && all(r <= S.bb.xyz); } // is joint j's rest place in the chunk's box
fn webX(k: u32, dl: f32) -> f32 { return dl - lne[3u * k + 1u].w; } // how far past the web's length in this slot the stretch dl is
fn webP(k: u32, x: f32) -> f32 { let br = brk(k); return f32(br >> 8u) * 0.00390625 * select(1.0, WEB_WEAK, x < 0.0 && (br & B_WK) != 0u) * select(1.0, 0.0, x > 0.0 && (br & B_FD) != 0u); } // the most that the web pulls with at x (above 0) or pushes with (below)
fn webC(b: f32, v: f32) -> u32 { return u32(floor(256.0 * select(1.0, v, v > 0.0) * min(WEB_PULL, WEB_SIDE / max(b, 1e-6)) + 0.5)) << 8u; } // and that number for a web whose stick stands b (rad) off its angle
fn webE(k: u32, x: f32) -> f32 { let y = abs(x); let P = webP(k, x); let xm = P / WEB_STIFF; return select(P * (y - 0.5 * xm), 0.5 * WEB_STIFF * x * x, y <= xm); }
fn lever(br: u32, l: f32) -> f32 { return select(l, sqrt(l * l + WEB_ARM * WEB_ARM), (br & B_WB) != 0u); } // build 259 (Tony, 2026-12-26, 11:43: "One of the solves in anvreak is still wrong. When the plane is broken it tells me the solves are wrong"): the lever of a stick's bend, from joint to joint: the stick's length l now, and under a web never less than the wood's width, since the web lies around the wood. A web holds a stick that folded up too. With the length alone as the lever, two joints that a crash pushed to 0.2 um of each other got 3.5e12 N/m from a web's small turn, and the rounding of that number spoiled the whole plane's coarse correction in each later step
fn endK(br: u32, b: u32, rr: f32) -> f32 { // how much of the glue's stiffness in the step (kg glueF()) an end has (b: B_I or B_J) whose stick stands sqrt(rr) off its rest: all while it is glued, a web's share, or none on a stick that holds nothing. Build 234: a cracked end that drags has the glue's own stiffness up to its break bend, and past it as much as gives that moment
  if ((br & b) == 0u) { return 1.0; }
  if ((br & B_DR) != 0u) { return min(1.0, Wd.b.x / sqrt(max(rr, 1e-20))) / glueF(); }
  return select(0.0, WEB_TURN, (br & (B_WB | B_FD)) == B_WB);
}
fn endE(br: u32, b: u32, rr: f32) -> f32 { // twice its energy over that stiffness
  if ((br & b) != 0u && (br & B_DR) != 0u) { let a = sqrt(rr); let m = Wd.b.x; return select(m * (2.0 * a - m), rr, a <= m) / glueF(); }
  return endK(br, b, rr) * rr;
}
fn endD(br: u32, b: u32, r0: vec3<f32>, s: vec3<f32>) -> f32 { // the change of endE when the way off its rest goes from r0 to r0 + s, from the step itself (build 196)
  let d = dot(s, 2.0 * r0 + s);
  if ((br & b) != 0u && (br & B_DR) != 0u) { let a = length(r0); let c = length(r0 + s); let m = Wd.b.x; if (a > m && c > m) { return 2.0 * m * d / ((a + c) * glueF()); } if (a <= m && c <= m) { return d / glueF(); } return endE(br, b, c * c) - endE(br, b, a * a); }
  return endK(br, b, 0.0) * d;
}
fn drags(p: vec3<f32>, b: vec3<f32>) -> vec3<f32> { let d = b - p; return p + d * max(0.0, 1.0 - Wd.b.x / max(length(d), 1e-12)); } // where a cracked end rests after a slot that ended at the bend b, from its rest p before: it gives way past the break bend, and it does not come back
fn freeIn(k: u32) -> bool { return (brk(k) & (B_WB | B_LO)) == B_LO; } // build 239: is stick k free in this step
fn brk(k: u32) -> u32 { return u32(lne[3u * k + 2u].w + 0.5); } // link k's breaks in this step (glue0 copies a stick's from mrk, and a tie has none: the paper never tears)
fn kOf(k: u32) -> f32 { let w = lne[3u * k].w; return select(w, w * lne[3u * k + 1u].x, k >= D.s.y); } // link k's stiffness in the step: a paper tie holds its share of its square's tension field (glue0)
fn kAx(k: u32, dl: f32) -> f32 { let tie = k >= D.s.y; return select(kOf(k), 0.0, (tie && dl < 0.0) || (!tie && dl > 0.0 && (brk(k) & (B_I | B_J)) != 0u) || (brk(k) & B_WB) != 0u); } // link k's stiffness at the stretch dl: a paper tie pulls but never pushes (Tony at build 117: paper holds no force under compression), and a stick with a cracked end holds push only (Tony's call 2A at build 112: cracked glue cannot pull)
fn kAxH(k: u32, dl: f32) -> f32 { if ((brk(k) & B_WB) != 0u) { return 0.0; } let w = 1.22070312e-4 * bitcast<f32>(lnk[k].z); let cracked = (brk(k) & (B_I | B_J)) != 0u; return kOf(k) * select(select(1.0, clamp(1.0 - dl / w, 0.0, 1.0), cracked), clamp(1.0 + dl / w, 0.0, 1.0), k >= D.s.y); } // the block's stiffness: a one-sided link's stiffness fades to nothing over 1024 ulps of its length past taut, so the rounding moves the block by about 0.1% and makes no jump between the GPU and the CPU step
const Q_NONE = 255u; // build 156: a paper square's mark when it is not built (proc/grown.js's image): no paper is there, as on a square that left (papS), and no edge of it counts as peeled (sum1)
const ACROSS = 256u; const OTHER = 512u; const SPLIT = 1024u; // build 221 (Tony, 2026-12-24, 09:57: "Put sticks across the diagonal as needed for the depapering process. ... This needs to not calc while it's dead. Let's actually just add a state to the existing paper calcs and draw the stick."): on a square with no paper (its low
// 8 bits all set) a stick across a diagonal: ACROSS, with OTHER when it runs between the corners 1 and 3 (none: 0 and 2), and SPLIT when its glue let go, so that it holds nothing. The square's two ties then hold as that stick does (proc/energy.js's share): each pulls with the stick's own stiffness, which lne keeps in x of the tie's first vec4, over the paper's
fn noPaper(m: u32) -> bool { return (m & 255u) == Q_NONE; }
fn lies(m: u32, w: u32) -> bool { return m >= ACROSS && ((m >> 9u) & 1u) == w; } // does the square of the mark m hold a stick along its tie w (proc/energy.js's lies)
fn hmL() -> u32 { return D.s.y + nQ(); } // where home's image holds each joint's piece (after the marks), then its gone table, its header for the pieces, and its lattice
fn hmG() -> u32 { return D.s.y + nQ() + D.s.x; }
fn hmH() -> u32 { return D.s.y + nQ() + 2u * D.s.x; }
fn hmA() -> u32 { return D.s.y + nQ() + 2u * D.s.x + PCH; }
const SQ = 6u; // a paper square's vec4s in sqr
const SUMV = 15u; // a summary's vec4s (FBF.LAYOUT.sum: 9 from build 181, 15 from build 243)
const LSLOTS = 64u; // build 181: FBF.LAYOUT.sumSlots, the GPU's ring of summaries (sum1 reads the slot before's balance point)
const NONE = 0xFFFFFFFFu; // a square's edge with no stick: a flap's strip has one, its edge 3, and it holds no paper (build 130; FBF.frame.NONE)
fn nQ() -> u32 { return (D.s.z - D.s.y) / 2u; } // the paper squares: two ties each, links nS + 2 s and nS + 2 s + 1 (tie A from corner 0 to 2, tie B from corner 1 to 3)
fn glued(m: u32, e: u32, b: u32) -> f32 { return select(0.0, 1.0, ((m >> e) & 1u) == 0u && (b & (B_SNAP | B_SEV)) == 0u); } // edge e of a square with the peeled edges m and its stick's breaks b: 1 while it holds the paper (a snapped or severed stick lets it go)
fn cntAt(p: u32) -> u32 { return D.s.y + nQ() + p; } // (a stick's word holds 4096 while it is five of the Hundred Ants. build 262: a paper square's word holds its material too, above the count's 12 bits: proc/loot.js. 0 there is plain paper) build 190: where mrk holds part p's count of builds (a stick k as k, a paper square s as sticks + s), after the marks. Home keeps them
fn poffAt(s: u32) -> u32 { return 2u * (D.s.y + nQ()) + s; } // build 192: where mrk holds paper square s's flag (1: overspeed would peel it again if it were patched now; over), after the counts
fn glueShare(k: u32, e: u32, c: u32) -> f32 { // glued end e of stick k: its strength's seeded scatter, 1 + s (2 u - 1) with u from a hash of the end (proc/frame.js's share, the same hash). Build 190: c, the stick's count of builds, joins the hash (0: the dice of before)
  var x = (dieOf(k) * 2u + e + 0x9e3779b9u) ^ (c * 0x85ebca6bu); x = x ^ (x >> 16u); x = x * 0x7feb352du; x = x ^ (x >> 15u); x = x * 0x846ca68bu; x = x ^ (x >> 16u);
  return 1.0 + Wd.b.z * (2.0 * (f32(x >> 9u) / 8388608.0) - 1.0);
}
fn wetK(k: u32) -> f32 { // how wet the paper of tie k is from the soap bubbles that cover it, 0 to 1 (proc/weigh.js's wetOf; proc/frame.js marks the ties of the paper that they can cover: 3 the tail's, from 4 on the wing's by their columns)
  let c = lnk[k].w; if (c < 3u) { return 0.0; } if (c == 3u) { return f32((u32(S.rk[0].y + 0.5) >> 13u) & 7u) / 7.0; }
  let w = u32(S.pr.w + 0.5); if (w == 0u) { return 0.0; } let x = c - 4u; let m = w & 63u; let h = (w >> 6u) & 31u; var r = 0u; if (x <= m) { r = (w >> 11u) & 7u; } if (x >= m) { r = max(r, (w >> 14u) & 7u); } if (x + h >= m && x <= m + h) { r = max(r, (w >> 17u) & 7u); } return f32(r) / 7.0;
}
fn waterK(k: u32) -> f32 { return select(WET_WING, WET_TAIL, lnk[k].w == 3u) * wetK(k); } // the water on the paper of tie k, in shares of its own mass (proc/weigh.js's soaked)
fn wetShare(s: u32) -> f32 { return sqrt(1.0 - WET_WEAK * wetK(D.s.y + 2u * s)); } // what is left of the share of square s's seams while it is wet: a seam tears by its square. For a bite, a stone and the peel. The search for overspeed (over) and new paper (shape) leave it out
fn seamShare(k: u32, e: u32, c: u32) -> f32 { // build 182: a paper seam's dice (edge e of tie k, the band's numbering), proc/frame.js's seam: the glue's scatter, or a critical fail (Wd.n.w rolls of 65536 at Wd.q.w). Build 190: c, its square's count of builds, joins the hash
  var x = (dieOf(k) * 2u + e + 0x9e3779b9u) ^ ((c & 0xFFFu) * 0x85ebca6bu); x = x ^ (x >> 16u); x = x * 0x7feb352du; x = x ^ (x >> 15u); x = x * 0x846ca68bu; x = x ^ (x >> 16u);
  return (1.0 + f32((c >> 16u) & 0xFFu) / 128.0) * select(1.0 + Wd.b.z * (2.0 * (f32(x >> 9u) / 8388608.0) - 1.0), Wd.q.w, (x & 0xFFFFu) < Wd.n.w); // (build 262: a feather's seams hold more than paper's)
}
fn tackF(k: u32, dl: f32) -> vec2<f32> { // a cracked stick's tack at its stretch dl (build 128: Tony's 2B at build 117 and his A at build 118; proc/energy.js's tack): its pull, and its stiffness for the
  // step's matrix. Each cracked end's glue string pulls with the tack T, rising over the glue's thickness t (ks = T (1 - t / F) / t) and fading to nothing at the fade F, the stretch shared between the cracked ends
  if ((brk(k) & B_WB) != 0u) { let x = webX(k, dl); let y = abs(x); let P = webP(k, x); if (y * WEB_STIFF <= P) { return vec2<f32>(WEB_STIFF * x, WEB_STIFF); } return vec2<f32>(P * sign(x), P / y); } // build 231: the web in its place
  let nc = f32(countOneBits(brk(k) & (B_I | B_J)));
  if (nc == 0.0 || dl <= 0.0) { return vec2<f32>(0.0); }
  let T = Wd.p.y; let F = Wd.p.z; let t = Wd.p.w; let g = dl / nc; let ks = T * (1.0 - t / F) / t;
  if (g <= t) { return vec2<f32>(ks * g, ks / nc); }
  let f = T * max(0.0, 1.0 - g / F); return vec2<f32>(f, f / dl); // fading, its own slope is negative: the matrix takes the pull over the stretch (build 227: with none a loose joint's step ran past the point where the stick closes, and the whole plane's correction was refused with it)
}
fn tackE(k: u32, dl: f32) -> f32 { // its energy: each cracked end's share of the stretch, at the tack's pull
  if ((brk(k) & B_WB) != 0u) { return webE(k, webX(k, dl)); }
  let nc = f32(countOneBits(brk(k) & (B_I | B_J)));
  if (nc == 0.0 || dl <= 0.0) { return 0.0; }
  let T = Wd.p.y; let F = Wd.p.z; let t = Wd.p.w; let x = min(dl / nc, F); let ks = T * (1.0 - t / F) / t;
  if (x <= t) { return nc * 0.5 * ks * x * x; }
  return nc * (0.5 * ks * t * t + T * ((x - t) - (x * x - t * t) / (2.0 * F)));
}
fn tackD(k: u32, dl: f32, dm: f32, du: f32) -> f32 { // the change of tackE from the stretch dl to dm = dl + du. Build 231: a web's within its even part from the step itself, so the rounding of two totals hides no tiny step (build 196)
  if ((brk(k) & B_WB) != 0u) { let x = webX(k, dl); let y = webX(k, dm); if (abs(x) * WEB_STIFF <= webP(k, x) && abs(y) * WEB_STIFF <= webP(k, y)) { return 0.5 * WEB_STIFF * du * (x + y); } }
  return tackE(k, dm) - tackE(k, dl);
}
fn linkE(k: u32, d: vec3<f32>, qi: vec4<f32>, qj: vec4<f32>) -> f32 { // one link's energy in the step (a stick's glue with its loss joined in, and a cracked stick's tack), d = x_j - x_i
  let lk = lnk[k]; let le = lne[3u * k]; let br = brk(k);
  if ((br & B_SNAP) != 0u) { return 0.0; } // a snapped stick holds nothing
  let l = length(d); let e = d / lever(br, l); let dl = l - bitcast<f32>(lk.z); // e: the way of its bends (build 259: under a web shorter than 1 where the stick is short)
  var E = 0.5 * kAx(k, dl) * dl * dl + tackE(k, dl);
  if (lk.w == 0u) {
    let ga = lne[3u * k + 1u]; let gb = lne[3u * k + 2u]; let gf = glueF();
    let ri = qrot(qi, ga.xyz) - e; let rj = qrot(qj, gb.xyz) - e;
    E += 0.5 * D.c.x * gf * (endE(br, B_I, dot(ri, ri)) + endE(br, B_J, dot(rj, rj)));
    var qr = qmul(qconj(qi), qj);
    if (qr.w < 0.0) { qr = -qr; }
    let tau = ang2(dot(qr.xyz, le.xyz), qr.w) - ga.w;
    if ((br & (B_I | B_J)) == 0u) { E += 0.5 * D.c.y * gf * tau * tau; } // the twist needs both ends glued
  }
  return E;
}
struct J6 { g1: vec3<f32>, g2: vec3<f32>, A: mat3x3<f32>, B: mat3x3<f32>, C: mat3x3<f32>, } // a joint's gradient (place, turn) and its block [[A, B], [B^T, C]]
fn addLink(k: u32, end: u32, d: vec3<f32>, qJ: vec4<f32>, qO: vec4<f32>, J: ptr<function, J6>) { // link k's share of its joint's gradient and 6 by 6 block; d = x_j - x_i; the joint sits at end (0: i, 1: j), O at the other
  let lk = lnk[k]; let le = lne[3u * k]; let br = brk(k);
  if ((br & B_SNAP) != 0u) { return; } // a snapped stick holds nothing
  let sg = select(-1.0, 1.0, end == 1u);
  let l = length(d); let e = d / l; let dl = l - bitcast<f32>(lk.z); let ka = kAx(k, dl); let tk = tackF(k, dl); let f = ka * dl + tk.x; // a cracked stick's tack joins its pull
  let Pe = I3 - outer(e, e);
  var Hpp = (kAxH(k, dl) + tk.y) * outer(e, e) + max(0.0, f / l) * Pe; // the pull, and its sideways stiffness in tension
  var gpos = sg * f * e;
  if (lk.w == 0u) {
    let gf = glueF(); let kg = D.c.x * gf; let kt = D.c.y * gf; let s = lever(br, l); let eb = d / s; let Pb = I3 - outer(eb, eb); let Q = (1.0 / s) * Pb; // the glue with its loss joined in: each end's rest direction for the step
    let bJ = select(B_I, B_J, end == 1u); let bO = select(B_J, B_I, end == 1u); // this joint's end and the other's
    let gvO = qrot(qO, lne[3u * k + 2u - end].xyz); let rO = gvO - eb;
    let gvJ = qrot(qJ, lne[3u * k + 1u + end].xyz); let rJ = gvJ - eb; let oJ = endK(br, bJ, dot(rJ, rJ)); let oO = endK(br, bO, dot(rO, rO));
    gpos += -sg * kg * oO * (Q * rO) - sg * kg * oJ * (Q * rJ); // both glued ends bend against the stick's direction
    Hpp += ((oO + oJ) * kg / (s * s)) * Pb;
    let gt = oJ * kg * cross(gvJ, rJ);
    (*J).B += (sg * kg * oJ) * (Q * skew(gvJ));
    var Htt = (oJ * kg) * (I3 - outer(gvJ, gvJ));
    var qi = qO; var qj = qJ;
    if (end == 0u) { qi = qJ; qj = qO; }
    var qr = qmul(qconj(qi), qj);
    if (qr.w < 0.0) { qr = -qr; }
    let tau = ang2(dot(qr.xyz, le.xyz), qr.w) - lne[3u * k + 1u].w;
    let t = normalize(qrot(qi, le.xyz) + qrot(qj, le.xyz));
    let tw = select(0.0, 1.0, (br & (B_I | B_J)) == 0u); let gtw = gt + sg * kt * tw * tau * t; // the twist, while both ends are glued
    Htt += (kt * tw) * outer(t, t);
    (*J).g2 += gtw; (*J).C += Htt;
  }
  (*J).g1 += gpos; (*J).A += Hpp;
}
fn grips(k: u32) -> bool { let br = brk(k); return (br & B_SNAP) == 0u && (k < D.s.y || (br & B_WB) != 0u || kOf(k) != 0.0); } // build 400: whether link k holds anything in this step: addLink adds nothing for a stick that is snapped or not built, nor for a tie whose paper holds nothing
fn stickC(k: u32) -> vec3<f32> { let lk = lnk[k]; return dif(xC(lk.y), xC(lk.x)); } // link k's vector x_j - x_i at the solve's places
fn addPoint(k: u32, end: u32, J: ptr<function, J6>) { // stick k's point's share of its joint's gradient and block (its weight on the joint's end). The caller has seen that it has one (hasPoint)
  let lk = lnk[k]; let T = pointT(k, movC(lk.x), movC(lk.y)); let w = pointW(k, end);
  (*J).g1 += w * T.g; (*J).A += (w * w) * T.H;
}
fn pointAt(k: u32, end: u32, dx: vec3<f32>) -> f32 { // stick k's point's energy with its joint (at end 0: i, 1: j) moved by dx
  let lk = lnk[k]; return pointT(k, movC(lk.x) + select(dx, vec3<f32>(0.0), end == 1u), movC(lk.y) + select(vec3<f32>(0.0), dx, end == 1u)).E;
}
fn addPlanes(J: u32, S6: ptr<function, J6>) { // joint J's planes at the solve's places
  let P = movC(J);
  let np = nplanes(J); for (var p = 0u; p < np; p++) { let T = planeT(J, p, P); (*S6).g1 += T.g; (*S6).A += T.H; }
}
fn inv3(M: mat3x3<f32>) -> mat3x3<f32> { // the inverse of a symmetric positive 3 by 3, scaled to a unit diagonal first
  let s = 1.0 / sqrt(max(vec3<f32>(M[0].x, M[1].y, M[2].z), vec3<f32>(1e-30)));
  let N = mat3x3<f32>(s.x * s * M[0], s.y * s * M[1], s.z * s * M[2]);
  let c0 = cross(N[1], N[2]); let c1 = cross(N[2], N[0]); let c2 = cross(N[0], N[1]);
  let Ni = (1.0 / dot(N[0], c0)) * transpose(mat3x3<f32>(c0, c1, c2));
  return mat3x3<f32>(s.x * s * Ni[0], s.y * s * Ni[1], s.z * s * Ni[2]);
}
fn solveJ(S6: J6) -> array<vec3<f32>, 2> { // the joint's Newton step: [[A, B], [B^T, C]] (dx, dtheta) = -(g1, g2)
  let Ai = inv3(S6.A); let Bt = transpose(S6.B);
  let th = inv3(S6.C - Bt * Ai * S6.B) * (-S6.g2 + Bt * (Ai * S6.g1));
  return array<vec3<f32>, 2>(Ai * (-S6.g1 - S6.B * th), th);
}
fn solveR(S6: J6) -> array<vec3<f32>, 2> { // build 362: solveJ's step for a whole plane or a piece as one rigid body on its contacts (rstop, rsolve), from the two factors of its matrix and not from A's inverse. Few contacts on a
  // leaning face (a rock, a limb, a bank) are some 1000 times as stiff as the plane's own weight in the way they leave free, and with A's inverse the f32 rounding took C - B^T A^-1 B under zero: the whole plane had no number any more
  let P = chol3(S6.A); let W = P * S6.B; let Wt = transpose(W); let R = chol3(S6.C - Wt * W); let y = P * S6.g1; let th = transpose(R) * (R * (Wt * y - S6.g2));
  return array<vec3<f32>, 2>(-1.0 * (transpose(P) * (y + W * th)), th);
}
const F_SUB = 2u; const F_TOUCH = 4u; const F_RS = 8u; const F_HOLD = 32u; const F_HIT = 64u; const F_J = 8u; const F_LOST = 65536u; /* (F_LOST, build 255: in the summary alone) */ const F_CALM = 131072u; /* (F_CALM, build 385: the page sent the step ready for all of the solve, and nothing touches: spare) */ // the slot's flags: an impact's slot shorter than h, contacts, BDF2 restarts (the slot's time changed), the catch holds the plane, build 208: a contact comes in faster than the stop speed; and from bit F_J the slot's j (h / 2^j)
fn held() -> bool { return (flags() & F_HOLD) != 0u; }
override TOUCH: bool = true; // false in the pipelines of the short list for free flight (sweepF, gradF, blkKF, blkDF; particle/engine.js's calm): they hold no contact code. Up to build 372 every step with a search for contacts ran both kernels of each pair, and the one for the other kind of slot returned at once: 33 dispatches of some 7 us on the phone. From build 373 on such a step runs the one with contact code alone, which looks at contacts only where a joint or a stick has one
fn yh() -> u32 { return 2u * D.s.x; } // the slot's header: (its time, the solve's step hh, flags, its contacts), (the plane's middle's velocity, the fastest approach), BDF2's weights (a0, a1, a2, w), and the glue's four relaxations' springs in the slot (armM)
fn yp(j: u32) -> u32 { return 2u * D.s.x + 4u + 7u * j; } // joint j's planes
fn ys(k: u32) -> u32 { return 9u * D.s.x + 4u + 3u * k; } // stick k's point
fn hstep() -> f32 { return yb[2u * D.s.x].y; } // the solve's step: variable-step BDF2's hh = dt / a0 (2/3 h at a steady step)
fn slotDt() -> f32 { return yb[2u * D.s.x].x; }
fn flags() -> u32 { return bitcast<u32>(yb[2u * D.s.x].z); }
fn crows() -> u32 { return bitcast<u32>(yb[2u * D.s.x].w); } // the slot's contacts, 255 at most
fn bw() -> vec4<f32> { return yb[2u * D.s.x + 2u]; } // BDF2's weights for the slot: a0 x+ + a1 x + a2 x- = dt v+ (w = dt / dt-: 3/2, -2, 1/2 at a steady step), and w. Build 175: implicit Euler's (1, -1, 0) in a slot of h that touches
fn vM(j: u32) -> vec3<f32> { return old[3u * j + 2u].xyz; } // joint j's velocity a slot before
fn ab(x: X2) -> vec3<f32> { return x.h + x.l; } // a place as one f32 vector (a contact's point: its rounding, 6e-8 m, is far below the margin)
// The air in the step (spec 6, build 131; test/cpu_step.js's airE and airG). yb holds 3 vec4s a joint after the sticks' points. From airJ to predict: the air's force on
// the joint at the slot's start (N) and its damping block C (N s/m, symmetric: xx, xy, xz, yy, yz, zz). From predict on: in place of the force, the move from y to xh, the place where the joint keeps
// its speed. The air's force falls as a joint speeds up along its paper's normal, F = F0 - C (v+ - v), and v+ - v = (x - xh) / hh, so the solve's objective gains (x - xh)^T C (x - xh) / (2 hh)
fn yair(j: u32) -> u32 { return 9u * D.s.x + 4u + 3u * D.s.y + 3u * j; } // joint j's 3 vec4s for the air
fn yfit(j: u32) -> u32 { return 12u * D.s.x + 4u + 3u * D.s.y + 3u * j; } // build 138: a part's own fit, at its least joint j: (its middle from that joint's prediction), (its predicted middle), its turn
fn ycar(j: u32) -> u32 { return 15u * D.s.x + 4u + 3u * D.s.y + 2u * j; } // build 138: joint j's own carry: (its move by its part's fit, 1), then that fit's turn. A joint of the plane holds w 0 and takes the plane's fit in ctl
fn airOn() -> bool { return S.t.y > 0.5; }
fn airPush(j: u32) -> vec3<f32> { if (!airOn()) { return vec3<f32>(0.0); } return pos[2u * j].w * yb[yair(j)].xyz; } // the air's force over the joint's mass, before predict
fn airC(j: u32) -> mat3x3<f32> { let o = yair(j); let a = yb[o].w; let b = yb[o + 1u]; let c = yb[o + 2u].x; return mat3x3<f32>(vec3<f32>(a, b.x, b.y), vec3<f32>(b.x, b.z, b.w), vec3<f32>(b.y, b.w, c)); }
fn airD(j: u32) -> vec3<f32> { return yb[yair(j)].xyz; } // xh - y, after predict
fn airE(j: u32, dy: vec3<f32>, hh: f32) -> f32 { let d = dy - airD(j); return (0.5 / hh) * dot(d, airC(j) * d); } // the damping's energy at x, dy = x - y
fn airDE(j: u32, dy: vec3<f32>, s: vec3<f32>, hh: f32) -> f32 { return (0.5 / hh) * dot(s, airC(j) * (2.0 * (dy - airD(j)) + s)); } // build 196: its change from x = y + dy to x + s, from the step itself (airC is symmetric)
struct TT { E: f32, g: vec3<f32>, H: mat3x3<f32>, Hs: mat3x3<f32>, } // Hs: the friction's secant stiffness in every sideways direction (the rigid stop's)
fn tangents(n: vec3<f32>) -> array<vec3<f32>, 2> { let e = select(vec3<f32>(1.0, 0.0, 0.0), vec3<f32>(0.0, 0.0, 1.0), abs(n.z) < 0.9); let t1 = normalize(cross(n, e)); return array<vec3<f32>, 2>(t1, cross(n, t1)); } // build 176: a fixed pair of directions in the plane of the normal n (test/cpu_step.js's tangents)
fn rounded(y: f32, eps: f32) -> vec3<f32> { if (y < eps) { return vec3<f32>(-y * y * y / (3.0 * eps * eps) + y * y / eps + eps / 3.0, -y / (eps * eps) + 2.0 / eps, -2.0 * y / (eps * eps) + 2.0 / eps); } return vec3<f32>(y, 1.0 / max(y, 1e-30), 0.0); } // build 176: the friction's rounded |slide| f0(y), f0'(y) / y and f0''(y)
fn frameFr() -> vec4<f32> { return vec4<f32>(Wd.g.w, Wd.g.w, 0.0, 0.0); } // build 176: the frame's friction, the same in every way (tterm's fr)
fn tterm(dP: vec3<f32>, n: vec3<f32>, s0: f32, k: f32, fr: vec4<f32>) -> TT { // one contact, its point moved by dP since the slot's start (where it sat s0 over its plane): its push k/2 min(0, s)^2 and its friction mu lam f0(|u|),
  // lam the push at the slot's start and u the point's sideways move (test/cpu_step.js's tterm). From the move, so the stiff push keeps the f32 rounding of a short move, not of a place. fr: the friction (touchJ): along the
  // rolling way, across it, and the way in the plane's tangents. Build 176: where the two differ (a wheel), a rolling part along the way and a side part across it, each lam mu f0(|its slide|); else mu lam f0(|u|)
  let s = s0 + dot(n, dP); let sn = min(s, 0.0); let lam = k * max(0.0, -s0); let mu = fr.y; let eps = Wd.t.y * slotDt(); // eps: the slide speed times the slot's time
  var u = dP; u -= dot(u, n) * n;
  if (fr.x != fr.y && (fr.z != 0.0 || fr.w != 0.0)) { // a wheel: it rolls along fa (fr.x) and grips across it, along sa = n x fa (mu)
    let tb = tangents(n); let fa = fr.z * tb[0] + fr.w * tb[1]; let sa = cross(n, fa); let ua = dot(u, fa); let uc = dot(u, sa); let A = rounded(abs(ua), eps); let C = rounded(abs(uc), eps);
    let aa = fr.x * lam * A.y; let ac = mu * lam * C.y; let Nn = select(0.0, k, s < 0.0) * outer(n, n);
    return TT(0.5 * k * sn * sn + lam * (fr.x * A.x + mu * C.x), k * sn * n + aa * ua * fa + ac * uc * sa, Nn + (fr.x * lam * A.z) * outer(fa, fa) + (mu * lam * C.z) * outer(sa, sa), Nn + aa * outer(fa, fa) + ac * outer(sa, sa));
  }
  let y = length(u);
  var f0 = y; var f1y = 1.0 / max(y, 1e-30); var df1 = 0.0;
  if (y < eps) { f0 = -y * y * y / (3.0 * eps * eps) + y * y / eps + eps / 3.0; f1y = -y / (eps * eps) + 2.0 / eps; df1 = -2.0 * y / (eps * eps) + 2.0 / eps; }
  let a = mu * lam * f1y; let b = mu * lam * (df1 - select(0.0, f1y, y > 0.0)); let hv = u / max(y, 1e-30);
  let Hs = select(0.0, k, s < 0.0) * outer(n, n) + a * (I3 - outer(n, n));
  return TT(0.5 * k * sn * sn + mu * lam * f0, k * sn * n + a * u, Hs + b * outer(hv, hv), Hs);
}
fn nplanes(j: u32) -> u32 { if (!TOUCH) { return 0u; } return bitcast<u32>(yb[yp(j)].x) & 7u; }
fn deep(j: u32) -> bool { return (bitcast<u32>(yb[yp(j)].x) & 8u) != 0u; } // build 208: touchJ found joint j, which the spider built, still under the ground
fn onLeg(j: u32, p: u32) -> bool { return (bitcast<u32>(yb[yp(j)].x) & 16u) != 0u && yb[yp(j) + 2u + 2u * p].x > 0.5; } // build 212: joint j is a wheel or a pin, and its plane p is the ground's, so its leg's spring stands between the ground and the frame
fn onTurf(j: u32, p: u32) -> bool { return yb[yp(j) + 2u + 2u * p].x > 1.5; } // build 284: joint j's plane p is the turf's blades, which give, so nothing stops there and no slot is short for it
fn planeFr(j: u32, p: u32) -> vec4<f32> { let c = yb[yp(j)]; let b = yb[yp(j) + 2u + 2u * p]; return vec4<f32>(c.y, c.z, b.y, b.z); } // build 176: joint j's friction on its plane p (touchJ's)
fn planeT(j: u32, p: u32, dP: vec3<f32>) -> TT { let a = yb[yp(j) + 1u + 2u * p]; let b = yb[yp(j) + 2u + 2u * p]; return tterm(dP, a.xyz, a.w, b.w, planeFr(j, p)); }
fn planesE(j: u32, dP: vec3<f32>) -> f32 { var E = 0.0; let np = nplanes(j); for (var p = 0u; p < np; p++) { E += planeT(j, p, dP).E; } return E; } // joint j's planes' energy with the joint moved by dP since the slot's start
fn hasPoint(k: u32) -> bool { return TOUCH && k < D.s.y && yb[ys(k) + 2u].y > 0.5; }
fn pointT(k: u32, dPi: vec3<f32>, dPj: vec3<f32>) -> TT { let a = yb[ys(k)]; let t = yb[ys(k) + 2u].x; return tterm((1.0 - t) * dPi + t * dPj, a.xyz, a.w, yb[ys(k) + 1u].w, frameFr()); } // stick k's point with its joints moved by dPi and dPj
fn movC(j: u32) -> vec3<f32> { return dif(xC(j), xP(j)); } // joint j's move since the slot's start, at the solve's place
fn pointW(k: u32, end: u32) -> f32 { let t = yb[ys(k) + 2u].x; return select(1.0 - t, t, end == 1u); } // the point's weight on the stick's end

const BURST_Q: f32 = 5.76e-4; const BURST_TOP: f32 = 25.0; // a quarter of a paper square (m^2: 48 mm a side), and the most speed that a burst gives a joint (m/s: Claude's number, so the step keeps its hold)
@compute @workgroup_size(64) fn pre(@builtin(global_invocation_id) gi: vec3<u32>) { // the step's input (S.kick.w): 1 a kick, the marked joints' velocities change; 3 home: every joint at rest (rst), still and
  // unturned, the breaks gone, the last slot a step of h; 2 a throw: home first, so that every throw starts from the same places (Tony's call 2A at build 106), then every joint at the velocity S.kick.xyz.
  // Build 119: a kick changes the velocities now and in BDF2's history (the momentum's change exact), and leaves the places' and the glue's history as they were (test/cpu_step.js's step). Home and a
  // throw start a new state: every joint as if it had always moved at its velocity, and the glue's history the bends now. They also end the catch's hold (build 120)
  let j = gi.x; let mode = S.kick.w;
  if (mode < 0.5) { return; }
  if (mode > 3.5) { // 4, a set (build 131, a glide's start): home first, then every joint at the pose (the turn S.pq, the shift S.pc) and at the velocity S.kick.xyz, as if it had always moved so
    if (j < D.s.y + nQ()) { mrk[j] = hom[j]; } // build 156: the marks of home's image (all zeros for the whole plane: every stick whole, and the paper glued on every edge)
    if (j >= D.s.x) { return; }
    let r = rst[j]; let V = select(S.kick.xyz, vec3<f32>(0.0), hom[hmG() + j] != 0u); let x = mov(X2(qrot(S.pq, r.xyz), vec3<f32>(0.0)), S.pc.xyz); let xm = mov(x, -S.t.x * V); // a joint that the image holds as not built stands still where the pose puts it
    pos[2u * j] = vec4<f32>(x.h, r.w); pos[2u * j + 1u] = vec4<f32>(x.l, 0.0); old[3u * j] = vec4<f32>(xm.h, 0.0); old[3u * j + 1u] = vec4<f32>(xm.l, 0.0); old[3u * j + 2u] = vec4<f32>(V, 0.0);
    trn[2u * j] = S.pq; trn[2u * j + 1u] = vec4<f32>(0.0, 0.0, 0.0, select(0.0, 2.0, hom[hmG() + j] != 0u));
    vel[j] = vec4<f32>(V, vel[j].w);
    if (j == 0u) { old[3u * D.s.x] = vec4<f32>(S.t.x, 0.0, 1.0, 0.0); }
    return;
  }
  if (mode > 1.5) {
    if (j < D.s.y + nQ()) { mrk[j] = hom[j]; } // home's image (build 156). The whole plane: every stick whole again, and the paper glued again on every edge
    if (j >= D.s.x) { return; }
    let r = rst[j]; let V = select(vec3<f32>(0.0), S.kick.xyz, mode < 2.5 && hom[hmG() + j] == 0u); let xm = mov(X2(r.xyz, vec3<f32>(0.0)), -S.t.x * V);
    pos[2u * j] = r; pos[2u * j + 1u] = vec4<f32>(0.0); old[3u * j] = vec4<f32>(xm.h, 0.0); old[3u * j + 1u] = vec4<f32>(xm.l, 0.0); old[3u * j + 2u] = vec4<f32>(V, 0.0);
    trn[2u * j] = vec4<f32>(0.0, 0.0, 0.0, 1.0); trn[2u * j + 1u] = vec4<f32>(0.0, 0.0, 0.0, select(0.0, 2.0, hom[hmG() + j] != 0u));
    vel[j] = vec4<f32>(V, vel[j].w);
    if (j == 0u) { old[3u * D.s.x] = vec4<f32>(S.t.x, 0.0, 1.0, 0.0); } // the last slot a step of h, the glue's history the bends now (the whole frame moving as one), and no hold
    return;
  }
  if (j >= D.s.x) { return; }
  let v = vel[j];
  if (S.wk.z < 0.0) { // an air burst (the fire, proc/fire.js): its pressure's push on each area, Pa s = 230 W^(2/3) / r for a charge of W kg of TNT, on the sticks and the paper that hang on this joint. So light paper flies and a heavy joint hardly moves
    let d = dif(X2(pos[2u * j].xyz, pos[2u * j + 1u].xyz), X2(S.kick.xyz, vec3<f32>(0.0))); let r = max(length(d), 0.01); var a = 0.0; let nS = D.s.y;
    for (var e = inc[j]; e < inc[j + 1u]; e++) { let k = inc[e] >> 1u; if (k < nS) { a += select(5.04e-5, 0.0, (mrk[k] & 64u) != 0u); } else { a += select(BURST_Q, 0.0, noPaper(mrk[nS + ((k - nS) >> 1u)])); } }
    let u = min(BURST_TOP, 230.0 * pow(-S.wk.z, 2.0 / 3.0) / r * 0.5 * a * pos[2u * j].w) * d / r; vel[j] = vec4<f32>(v.xyz + u, v.w); old[3u * j + 2u] = vec4<f32>(old[3u * j + 2u].xyz + u, 0.0); return; // 0.5: a sheet at any angle to the blast
  }
  let two = u32(S.wk.z + 0.5); if (select(v.w > 0.5, j == ((two - 1u) >> 11u) || j == ((two - 1u) & 2047u), two > 0u)) { vel[j] = vec4<f32>(v.xyz + S.kick.xyz, v.w); // (the first gun: a gun's kick moves the two joints that the step names)
    old[3u * j + 2u] = vec4<f32>(old[3u * j + 2u].xyz + S.kick.xyz, 0.0); }
}

fn segSeg(p: vec3<f32>, q: vec3<f32>, a: vec3<f32>, b: vec3<f32>) -> vec3<f32> { // the closest points of the segments p-q and a-b: (s along p-q, t along a-b, the distance), Ericson's (the lab's seg_seg)
  let d1 = q - p; let d2 = b - a; let r = p - a; let A = dot(d1, d1); let e = dot(d2, d2); let f = dot(r, d2); let c = dot(d1, r); let bb = dot(d1, d2); let den = A * e - bb * bb; let tiny = 1e-20;
  var s = 0.0;
  if (den > tiny) { s = clamp((bb * f - c * e) / den, 0.0, 1.0); }
  var t = (bb * s + f) / e;
  if (t < 0.0) { s = clamp(-c / max(A, tiny), 0.0, 1.0); } else if (t > 1.0) { s = clamp((bb - c) / max(A, tiny), 0.0, 1.0); }
  t = clamp(t, 0.0, 1.0);
  if (A <= tiny) { s = 0.0; t = clamp(f / e, 0.0, 1.0); }
  return vec3<f32>(s, t, length(p + d1 * s - (a + d2 * t)));
}
fn capA(c: u32) -> vec4<f32> { if (c < Wd.n.x) { return Wd.cap[2u * c]; } return wod[WODB + 2u * (c - Wd.n.x)]; } // capsule c's start and its radius: the scene's own first (Wd.cap), then the wood's lines (wod)
fn capB(c: u32) -> vec3<f32> { if (c < Wd.n.x) { return Wd.cap[2u * c + 1u].xyz; } return wod[WODB + 2u * (c - Wd.n.x) + 1u].xyz; } // and its end
fn fromCap(x: X2, c: u32) -> vec3<f32> { return (x.h - capA(c).xyz) + x.l; } // build 184: a place's way from capsule c's start, from its high and low parts (the scene's numbers are f32 from build 183)
fn capRel(p: vec3<f32>, c: u32) -> vec3<f32> { let d = capB(c) - capA(c).xyz; return p - clamp(dot(p, d) / dot(d, d), 0.0, 1.0) * d; } // build 184: p (from capsule c's start) from its nearest point on the axis.
// So a contact's height over a capsule holds the f32 rounding of a few cm, not of a place: build 183's heights from f32 places held up to 1e-7 m, 0.08 N at the tree's stiffness
fn wodFar(g: u32, p: vec3<f32>, m: f32) -> bool { let G = wod[g]; let q = p - G.xyz; let far = G.w + m; return dot(q, q) > far * far; } // do all 16 lines of ball g lie past m from p
fn lineFar(c: u32, p: vec3<f32>, m: f32) -> bool { let A = capA(c); let q = capRel(p - A.xyz, c); let far = A.w + m; return dot(q, q) > far * far; } // and does this one: p's own way to its axis
fn woodNear(k: u32, a: vec3<f32>, h: vec3<f32>, m: f32) -> u32 { // which of the lines 32 k to 32 k + 31 do not lie past m from the way from a - h to a + h (a stick, or with no h a joint), a bit each. The searches look at the far lines here first, and take only the near ones through the whole test, so 64 threads that each have other lines near them stay in step
  var b = 0u; let e = min(Wd.n.z, 32u * k + 32u); let l = length(h); for (var w = 32u * k; w < e; w++) { if ((w & 15u) == 0u && wodFar(w >> 4u, a, l + m)) { w += 15u; continue; } let c = Wd.n.x + w; if (lineFar(c, a, l + m)) { continue; } let A = capA(c); if (l == 0.0 || segSeg(a - h, a + h, A.xyz, capB(c)).z < A.w + m) { b |= 1u << (w & 31u); } } return b;
}
fn wsF(s: u32, i: u32) -> f32 { return bitcast<f32>(atomicLoad(&wst[WSW * s + i])); }
fn wsV(s: u32, i: u32) -> vec3<f32> { return vec3<f32>(wsF(s, i), wsF(s, i + 1u), wsF(s, i + 2u)); }
fn woodOff() -> f32 { if (Wd.n.z == 0u) { return 0.0; } return bitcast<f32>(atomicLoad(&wst[WSW * WODN])); } // how far off its rest any line stands or swings in a step (m): the far tests take the lines at rest
struct Limb { s: u32, gone: bool, u: vec3<f32>, v: vec3<f32>, du: vec3<f32>, w: f32, ax: vec3<f32> } // a line of wood that gives: its place plus 1 (0: the wood stands still), how far it stands off its rest and its speed, how far it swings by itself in the slot, how far a newton that presses in the slot moves it (m/N, as many times as points press on it), the way along it
fn limbOf(c: u32, dt: f32) -> Limb { // capsule c as a limb. Its bend is one spring and one mass at the line's own place (forestlab/bend.js works them out from the wood between there and the trunk), by implicit Euler over the slot. The contact's plane takes its swing and its give (giveK), so the solve and the limb find the same push: a trunk's give is nothing, a twig's nearly all
  var L = Limb(0u, false, vec3<f32>(0.0), vec3<f32>(0.0), vec3<f32>(0.0), 0.0, vec3<f32>(0.0)); if (c < Wd.n.x) { return L; } L.s = u32(wod[WODB + 2u * (c - Wd.n.x) + 1u].w + 0.5); if (L.s == 0u) { return L; }
  let s = L.s - 1u; if (atomicLoad(&wst[WSW * s + 3u]) != 0u) { L.gone = true; return L; } let R = wod[WODL + 2u * s]; L.ax = wod[WODL + 2u * s + 1u].xyz; L.u = wsV(s, 0u); L.v = wsV(s, 4u);
  let a = dt * R.x / R.y; let den = 1.0 + dt * 2.0 * WODZ * sqrt(R.x / R.y) + dt * a; L.du = (dt / den) * (L.v - a * L.u); L.w = max(1.0, f32(atomicLoad(&wst[WSW * s + 7u]))) * dt * dt / (R.y * den); return L;
}
fn giveW(L: Limb, n: vec3<f32>) -> f32 { let c = dot(n, L.ax); return L.w * (1.0 - c * c); } // the limb gives across itself, not along
fn giveK(w: f32) -> f32 { return Wd.g.y / (1.0 + Wd.g.y * w); } // the wood's stiffness and the limb's give in one spring
fn softOf(L: Limb, w: f32, n: vec3<f32>, v: vec3<f32>) -> f32 { // the mark of a contact with a limb: its place plus 1, and a half more for a limb so light that to take it along in one whole slot pushes with less than what snaps a stick of 0.1 m in its middle: then it is no hit, and the slot stays whole
  if (L.s == 0u) { return 0.0; } let h = S.t.x; let soft = max(0.0, -dot(n, v - L.v)) * h < w * (4.0 * Wd.b.y / 0.1); return f32(L.s) + select(0.0, 0.5, soft);
}
fn faceOut(rel: vec3<f32>, mv: vec3<f32>) -> vec3<f32> { let l = length(rel); if (l > 1e-12) { return rel / l; } return -mv / max(length(mv), 1e-12); } // a contact's normal: from the axis toward the point (rel: its way from its axis point), or against the move
fn mh(i: u32, j: u32) -> f32 { let k = j * (Wd.mn.x + 1u) + i; return Wd.hm[k >> 2u][k & 3u]; } // build 198: the mesh's height at corner (i, j)
fn mtri(i: u32, j: u32, up: bool) -> array<vec3<f32>, 3> { // build 198 (proc/world.js's tri): cell (i, j)'s lower or upper triangle, x and y from the mesh's corner, z over the ground's height. A cell splits along its diagonal from (i, j) to (i + 1, j + 1)
  let d = Wd.m.z; let x = f32(i) * d; let y = f32(j) * d; let ha = mh(i, j);
  if (up) { return array<vec3<f32>, 3>(vec3<f32>(x, y, ha), vec3<f32>(x + d, y + d, mh(i + 1u, j + 1u)), vec3<f32>(x, y + d, mh(i, j + 1u))); }
  return array<vec3<f32>, 3>(vec3<f32>(x, y, ha), vec3<f32>(x + d, y, mh(i + 1u, j)), vec3<f32>(x + d, y + d, mh(i + 1u, j + 1u)));
}
fn triNear(p: vec3<f32>, a: vec3<f32>, b: vec3<f32>, c: vec3<f32>) -> vec4<f32> { // build 198 (proc/world.js's closest): the point of the triangle nearest to p (Ericson's ClosestPtPointTriangle); w: 1 when it lies inside the face
  let ab = b - a; let ac = c - a; let ap = p - a; let d1 = dot(ab, ap); let d2 = dot(ac, ap);
  if (d1 <= 0.0 && d2 <= 0.0) { return vec4<f32>(a, 0.0); }
  let bp = p - b; let d3 = dot(ab, bp); let d4 = dot(ac, bp);
  if (d3 >= 0.0 && d4 <= d3) { return vec4<f32>(b, 0.0); }
  let vc = d1 * d4 - d3 * d2;
  if (vc <= 0.0 && d1 >= 0.0 && d3 <= 0.0) { return vec4<f32>(a + d1 / (d1 - d3) * ab, 0.0); }
  let cp = p - c; let d5 = dot(ab, cp); let d6 = dot(ac, cp);
  if (d6 >= 0.0 && d5 <= d6) { return vec4<f32>(c, 0.0); }
  let vb = d5 * d2 - d1 * d6;
  if (vb <= 0.0 && d2 >= 0.0 && d6 <= 0.0) { return vec4<f32>(a + d2 / (d2 - d6) * ac, 0.0); }
  let va = d3 * d6 - d5 * d4;
  if (va <= 0.0 && d4 - d3 >= 0.0 && d5 - d6 >= 0.0) { let w = (d4 - d3) / ((d4 - d3) + (d5 - d6)); return vec4<f32>(b + w * (c - b), 0.0); }
  let dn = 1.0 / (va + vb + vc); return vec4<f32>(a + ab * (vb * dn) + ac * (vc * dn), 1.0);
}
fn meshPl(p: vec3<f32>, r: f32, far: f32) -> vec4<f32> { // build 198 (proc/world.js's meshPlane): the mesh's plane for a ball of radius r at p (x and y from the mesh's corner, z over the ground's height): (normal, p's height over the
  // plane). far (build 373): how far over the ground a plane still counts for the one who asks. A ball that stands higher over the tallest corner near it gets w 1e28, and the others look only at the cells that such a plane can lie in, the same planes as before. Up to build 372 each joint worked through all 18 triangles around it in each search, also 50 m up. Above the ground: square to the way from the nearest point of the triangles in the 3 by 3 cells around p, or the face's own plane when that point lies inside a face. Under it: the face
  // of the triangle under p. w is 1e30 outside the mesh (the flat ground there)
  let N = Wd.mn.x; let u = p.x / Wd.m.z; let v = p.y / Wd.m.z;
  if (Wd.mn.y == 0u || !(u >= 0.0 && v >= 0.0 && u < f32(N) && v < f32(N))) { return vec4<f32>(0.0, 0.0, 1.0, 1e30); }
  let i = min(u32(floor(u)), N - 1u); let j = min(u32(floor(v)), N - 1u);
  let R = far + r; let a = R / Wd.m.z; let i0 = max(select(i - 1u, 0u, i == 0u), u32(max(u - a, 0.0))); let i1 = min(min(N - 1u, i + 1u), u32(u + a)); let j0 = max(select(j - 1u, 0u, j == 0u), u32(max(v - a, 0.0))); let j1 = min(min(N - 1u, j + 1u), u32(v + a));
  var top = -1e30; for (var jj = j0; jj <= j1 + 1u; jj++) { for (var ii = i0; ii <= i1 + 1u; ii++) { top = max(top, mh(ii, jj)); } } if (p.z - top > R) { return vec4<f32>(0.0, 0.0, 1.0, 1e28); }
  let T = mtri(i, j, u - f32(i) < v - f32(j));
  let nf = normalize(cross(T[1] - T[0], T[2] - T[0])); let hz = p.z - (T[0].z - (nf.x * (p.x - T[0].x) + nf.y * (p.y - T[0].y)) / nf.z);
  if (hz < 0.0) { return vec4<f32>(nf, dot(nf, p - T[0]) - r); }
  var best = 1e30; var q = vec3<f32>(0.0); var fq = vec3<f32>(0.0, 0.0, 1.0); var inside = 0.0;
  for (var jj = j0; jj <= j1; jj++) { for (var ii = i0; ii <= i1; ii++) { for (var t = 0u; t < 2u; t++) {
    let U = mtri(ii, jj, t == 1u); let c = triNear(p, U[0], U[1], U[2]); let e = p - c.xyz; let d2 = dot(e, e);
    if (d2 < best) { best = d2; q = c.xyz; inside = c.w; fq = normalize(cross(U[1] - U[0], U[2] - U[0])); }
  } } }
  let d = sqrt(best);
  if (inside > 0.5 || !(d > 1e-9)) { return vec4<f32>(fq, dot(fq, p - q) - r); }
  return vec4<f32>((p - q) / d, d - r);
}
fn groundZ(xw: f32, yw: f32) -> f32 { // build 198 (proc/world.js's heightAt): the ground's height under (x, y) in the world: the mesh's triangle there, or the flat ground outside it
  if (Wd.mn.y == 0u) { return Wd.g.x; }
  let N = Wd.mn.x; let u = (xw - Wd.m.x) / Wd.m.z; let v = (yw - Wd.m.y) / Wd.m.z;
  if (!(u >= 0.0 && v >= 0.0 && u < f32(N) && v < f32(N))) { return select(Wd.g.x, -1e30, Wd.mn.z == 1u); } // build 199: no ground outside the valley's mesh
  let i = min(u32(floor(u)), N - 1u); let j = min(u32(floor(v)), N - 1u); let fu = u - f32(i); let fv = v - f32(j); let ha = mh(i, j); let hc = mh(i + 1u, j + 1u);
  if (fu >= fv) { let hb = mh(i + 1u, j); return Wd.g.x + (ha + fu * (hb - ha) + fv * (hc - hb)); }
  let hd = mh(i, j + 1u); return Wd.g.x + (ha + fv * (hd - ha) + fu * (hc - hd));
}
fn slotMove(j: u32, dt: f32) -> vec3<f32> { return dt * vel[j].xyz + dt * dt * (S.acc.xyz + airPush(j)); } // a joint's implicit Euler move over dt, with the air's push (test/cpu_step.js's pull)
const NEAR: f32 = 0.01; // build 373: the first search of a step (D.a.x 0) keeps, for each joint and each stick with nothing within its reach and this much more (m), how far that is. The step's later searches start from the same place, so while they reach no farther they end at once
// Build 373: what the searches found, for the kernels that work through the contacts in one workgroup (tdecide, rstop, rsolve, press). Each of the searches' workgroups leaves a mask of its joints or its sticks with a contact (ymk: four halves of 16 bits as whole numbers), and tdecide makes the list from them (ycl: its length, then a vec4
// each: the row, as rowPt numbers them, in their order). Up to build 372 each of these kernels read through all joints and all sticks, up to 84 reads one after the other, four to seven times in a step
fn ymk(w: u32) -> u32 { return 17u * D.s.x + 4u + 3u * D.s.y + w; } // the mask of workgroup w: the joints' first, then the sticks'
fn ycl() -> u32 { return ymk(jgs() + (D.s.y + 63u) / 64u); } // the list
fn jgs() -> u32 { return (D.s.x + 63u) / 64u; }
fn mark(li: u32, w: u32, on: bool) { let m = umask(li, on); if (li == 0u) { yb[ymk(w)] = vec4<f32>(vec4<u32>(m.x & 0xffffu, m.x >> 16u, m.y & 0xffffu, m.y >> 16u)); } }
fn maskAt(w: u32) -> vec2<u32> { let m = vec4<u32>(yb[ymk(w)] + 0.5); return vec2<u32>(m.x | (m.y << 16u), m.z | (m.w << 16u)); }
@compute @workgroup_size(64) fn touchJ(@builtin(local_invocation_index) li: u32, @builtin(workgroup_id) wg: vec3<u32>) { if (spare(li)) { return; } let j = 64u * wg.x + li; if (j < D.s.x) { planesOf(j); } mark(li, wg.x, j < D.s.x && nplanes(j) > 0u); }
fn planesOf(j: u32) { // a joint's planes on the slot's move (D.a.x 0: the step's implicit Euler move over h; 1: a substep's own move, only in a substep; 2 (build 180): after a round, the slot's
  // move and the solve's own move so far, from the slot's start to xc, both: the floor's reach): the ground's and the capsules', its 3 nearest by gap
  var dt = S.t.x;
  if (D.a.x == 1u) { if ((flags() & F_SUB) == 0u) { return; } dt = slotDt(); }
  if (D.a.x == 2u) { dt = slotDt(); }
  let o = yp(j);
  if (Wd.n.y == 0u || trn[2u * j + 1u].w > 1.5) { yb[o] = vec4<f32>(0.0, 0.0, 0.0, select(0.0, yb[o].w, D.a.x == 2u)); return; } // (w: its piece, as below) build 208: a joint that is not in the step touches nothing. Before, a part that had left on the ground still touched it, and kept the plane's slots on the ground's way while it lay in the ground's mesh
  let xa = ab(xP(j)); let mv = slotMove(j, dt); let ya = xa + mv; let mg = Wd.t.x; let re = D.a.x == 2u; let xs = select(xa, ab(xC(j)), re); // xs: the solve's place (the slot's start when not a round's search)
  let hp = max(distance(xa, ya), select(0.0, distance(xa, xs), re)); let hop = hp + woodOff(); // how far the joint may go in this slot, for the far tests (build 373: the longer of its two moves, where it was their sum)
  let h0 = yb[o]; if (D.a.x != 0u && (bitcast<u32>(h0.x) & 7u) == 0u && hop <= yb[o + 1u].x) { return; } // build 373: nothing lies within its reach (NEAR)
  let xp = xP(j); let sG = (xp.h.z - Wd.g.x) + xp.l.z; // build 183: the joint's height over the ground from its place's high and low parts, so that the stiff push holds the f32 rounding of a height of a few mm and not of a place.
  // xa's rounding (up to 3e-8 m with the ground 0.49 m below the middle) and the ground's own (the CPU step held it in f64) times the ground's stiffness put about 1 mN on each wheel, and the end's rigid
  // correction turned that into a rigid move up to 30% off the CPU step's on the wheels
  var g0 = 1e30; var g1 = 1e30; var g2 = 1e30; var p0 = vec4<f32>(0.0); var p1 = vec4<f32>(0.0); var p2 = vec4<f32>(0.0); var k0 = 0.0; var k1 = 0.0; var k2 = 0.0; var q0 = 0.0; var q1 = 0.0; var q2 = 0.0; // q: 1 for the ground's plane
  let gk = gearOf(j); let rw = select(0.0, Wd.m.w, gk == 1u); // build 198: a wheel touches at its rim, its radius out from its joint
  var dp = 0u; // build 208: 8 for a joint that the ground lets pass (deep reads it)
  let nk = (Wd.n.z + 31u) / 32u; var k = 0u; var near = 0u; var clr = true; let far = max(mg, TURF_TOP) + hp + NEAR; // clr: nothing is near (NEAR)
  for (var c = 0u; ; c++) { // the ground first, then the capsules in order, then the wood's near lines in order; each kept in order of gap, ties in this order
    var cc = c - 1u; if (c > Wd.n.x) { while (near == 0u && k < nk) { near = woodNear(k, xa, vec3<f32>(0.0), rw + mg + hop + NEAR); k++; } if (near == 0u) { break; } cc = Wd.n.x + 32u * (k - 1u) + firstTrailingBit(near); near &= near - 1u; clr = false; }
    else if (c > 0u) { if (lineFar(cc, xa, rw + mg + hop + NEAR)) { continue; } clr = false; } // build 373: the scene's own capsules (two trees near home) as the wood's lines
    var g = 1e30; var pl = vec4<f32>(0.0); var kk = 0.0; var qw = 0.0; var tf = vec2<f32>(0.0); var gt = 1e30;
    if (c == 0u) { // the ground: its mesh (build 198), or the flat ground outside it. pl: (normal, the joint's height over the plane at the slot's start)
      let mp = meshPl(vec3<f32>((xp.h.x - Wd.m.x) + xp.l.x, (xp.h.y - Wd.m.y) + xp.l.y, sG), rw, far); // sG: the joint's height over the ground's height (build 183)
      if (select(mp.w, select(1e30, xa.z - Wd.g.x - rw, Wd.mn.z == 0u), mp.w > 1e29) <= far) { clr = false; }
      if (mp.w < 1e29) { g = mp.w + min(0.0, min(dot(mp.xyz, mv), dot(mp.xyz, xs - xa))); pl = mp; } else if (Wd.mn.z == 0u) { g = min(min(xa.z, ya.z), xs.z) - Wd.g.x - rw; pl = vec4<f32>(0.0, 0.0, 1.0, sG - rw); } // build 199: no ground outside the valley's mesh
      if (gk == 0u && g < 1e29) { tf = turfAt(pl.w, -dot(pl.xyz, mv), select(0.0, -dot(pl.xyz, xs - xa), re), give(dot(pl.xyz, vel[j].xyz), TURF_BACK)); gt = g - tf.x; g += TURF_SOIL; pl.w += TURF_SOIL; } // build 284 (test/cpu_step.js's touch): a joint of the frame meets the turf's blades first, and the hard soil TURF_SOIL under the drawn ground. A wheel and a pin stand on the drawn ground
      kk = select(Wd.g.z, legK(pl.xyz, vel[j].xyz), gk != 0u); // build 212: the ground pushes a wheel or a pin through its leg's spring
      let way = trn[2u * j + 1u].w; if (g < 1e29 && way > 0.0 && way < 1.5 && pl.w < -Wd.cap[1].w) { dp = 8u; let r = 1.0 - way; if (gk != 0u && r >= 0.05) { kk = kk * r * r; } else { g = 1e30; tf.y = 0.0; } } // build 208 (test/cpu_step.js's touch): the ground lets a joint that the spider built under it pass, until the plane has carried it out. Before, the ground pushed it out at once: a wheel built 30 mm deep left at 16 m/s and threw the plane into the air. Build 212: a new leg takes the weight slowly (way falls from 1 to 0 in PHYS.build.gear.rise, commit), so it lifts the plane onto it
    }
    if (tf.y > 0.0) { g0 = gt; p0 = vec4<f32>(pl.xyz, pl.w - TURF_SOIL - tf.x); k0 = tf.y; q0 = 2.0; } // the first plane found, so it takes the first place
    if (c > 0u) { let Lb = limbOf(cc, dt); if (Lb.gone) { continue; } // the limb's own frame: the wood at rest, and the joint's way less the limb's
      let A = capA(cc); let B = capB(cc); let r = A.w + rw; let x0 = xa - Lb.u; var d = segSeg(x0, ya - Lb.u - Lb.du, A.xyz, B).z; if (re) { d = min(d, segSeg(x0, xs - Lb.u - Lb.du, A.xyz, B).z); }
      if (d < r + mg) { let rel = capRel(fromCap(xp, cc) - Lb.u, cc); let nv = faceOut(rel, mv); let w = giveW(Lb, nv); g = d - r; pl = vec4<f32>(nv, dot(nv, rel) - r - dot(nv, Lb.du)); kk = giveK(w); qw = -softOf(Lb, w, nv, vel[j].xyz); } }
    if (!(g < mg)) { continue; }
    let qq = select(qw, 1.0, c == 0u); // 1 the ground, under 0 a limb (softOf)
    if (g < g0) { g2 = g1; p2 = p1; k2 = k1; q2 = q1; g1 = g0; p1 = p0; k1 = k0; q1 = q0; g0 = g; p0 = pl; k0 = kk; q0 = qq; }
    else if (g < g1) { g2 = g1; p2 = p1; k2 = k1; q2 = q1; g1 = g; p1 = pl; k1 = kk; q1 = qq; }
    else if (g < g2) { g2 = g; p2 = pl; k2 = kk; q2 = qq; }
  }
  let cnt = select(0u, 1u, g0 < 1e29) + select(0u, 1u, g1 < 1e29) + select(0u, 1u, g2 < 1e29); let go = select(mv, xs - xa, re); wodCount(q0, p0, go); wodCount(q1, p1, go); wodCount(q2, p2, go);
  let mu = Wd.g.w; let mc = select(mu, 0.5 * mu, gk == 2u); let ma = select(mc, Wd.q.z, gk == 1u); let tq = trn[2u * j]; // build 176 (test/cpu_step.js's frOf): a wheel rolls along its way with the rolling friction and
  // grips across it with the frame's; the tail's pin drags at half the frame's friction (build 94); every other joint grips with the frame's
  let d0 = select(vec2<f32>(0.0), rollWay(tq, p0.xyz), gk == 1u && g0 < 1e29); let d1 = select(vec2<f32>(0.0), rollWay(tq, p1.xyz), gk == 1u && g1 < 1e29); let d2 = select(vec2<f32>(0.0), rollWay(tq, p2.xyz), gk == 1u && g2 < 1e29);
  if (cnt == 0u) { p0 = vec4<f32>(select(-1.0, hop + NEAR, clr && dp == 0u), 0.0, 0.0, 0.0); } // build 373: with no plane, how far it is clear (below 0: it is not)
  yb[o] = vec4<f32>(bitcast<f32>(cnt | dp | select(0u, 16u, gk != 0u)), ma, mc, select(0.0, h0.w, re)); /* (w: after a round, the joint's piece stays, as hist wrote it: lineP takes it) */ // the joint's planes, the friction along a wheel's rolling way and across it; each plane as (normal, the joint's height over it at the slot's start), (1 for the ground's plane and softOf's mark under 0 for a limb's, the rolling way in
  // the plane's tangents, stiffness)
  yb[o + 1u] = p0; yb[o + 2u] = vec4<f32>(q0, d0, k0); yb[o + 3u] = p1; yb[o + 4u] = vec4<f32>(q1, d1, k1);
  yb[o + 5u] = p2; yb[o + 6u] = vec4<f32>(q2, d2, k2);
}
fn wodCount(q: f32, p: vec4<f32>, go: vec3<f32>) { if (q < 0.0 && p.w + dot(p.xyz, go) < 0.0) { atomicAdd(&wst[WSW * (u32(-q) - 1u) + 11u], 1u); } } // one more point presses on the limb, by the search's own move
fn give(v: f32, V: f32) -> f32 { let q = max(0.0, v) / V; let u = q * q; return 1.0 / (1.0 + u * u); } // build 284 (test/cpu_step.js's give): a spring's push while it springs out at v m/s, over its push at rest: half of it at V
fn turfAt(h: f32, way: f32, wz: f32, back: f32) -> vec2<f32> { // build 284 (test/cpu_step.js's turf): the blades under a joint that stands h over the drawn ground, by their push's tangent in the slot: how far over the drawn ground that spring ends, and its stiffness (0: the joint does not reach them)
  let d = TURF_TOP - h; if (!(d + max(0.0, max(way, wz)) > 0.0)) { return vec2<f32>(0.0); }
  let e = clamp(d + 0.5 * way, 1e-4, TURF_TOP + TURF_SOIL); let u = e * e / (TURF_D0 * TURF_D0);
  return vec2<f32>(TURF_TOP - e * 2.0 * u / (1.0 + 3.0 * u), TURF_K * (1.0 + 3.0 * u) * back);
}
fn legK(n: vec3<f32>, v: vec3<f32>) -> f32 { return Wd.cap[3].w * give(dot(n, v), Wd.cap[5].w); } // build 212 (test/cpu_step.js's legK): a leg's stiffness in this slot (N/m). It gives back less the faster it springs out (v, its joint's velocity at the slot's start), so a hard landing does not throw the plane
fn rollWay(q: vec4<f32>, n: vec3<f32>) -> vec2<f32> { // build 176 (test/cpu_step.js's frOf): a wheel's rolling way on a plane of normal n, in the plane's tangents: n x its axle, the design's span way turned as its joint (q, at the slot's
  // start) and laid on the plane; (0, 0) when its axle stands square to the plane, so that it grips as the frame
  var a = qrot(q, vec3<f32>(1.0, 0.0, 0.0)); a -= dot(a, n) * n; let al = length(a); if (!(al > 1e-6)) { return vec2<f32>(0.0); }
  let f = cross(n, a / al); let tb = tangents(n); return vec2<f32>(dot(f, tb[0]), dot(f, tb[1]));
}
@compute @workgroup_size(64) fn touchS(@builtin(local_invocation_index) li: u32, @builtin(workgroup_id) wg: vec3<u32>) { if (spare(li)) { return; } let k = 64u * wg.x + li; if (k < D.s.y) { pointOf(k); } mark(li, jgs() + wg.x, k < D.s.y && hasPoint(k)); }
fn pointOf(k: u32) { // a stick's point on the nearest capsule that meets it between its joints on the slot's move (5 samples of the move), as touchJ
  var dt = S.t.x;
  if (D.a.x == 1u) { if ((flags() & F_SUB) == 0u) { return; } dt = slotDt(); }
  if (D.a.x == 2u) { dt = slotDt(); } // build 180: after a round, the slot's move and the solve's own move so far (touchJ)
  let o = ys(k); let clear = select(-1.0, yb[o + 1u].x, D.a.x != 0u && yb[o + 2u].y < 0.5); if (clear > 1e29) { return; } // build 373 (NEAR): how far the step's first search found nothing near this stick. 1e30: it has no body
  yb[o + 2u] = vec4<f32>(0.0);
  if (Wd.n.y == 0u || (mrk[k] & (B_SNAP | B_SEV | B_FREE | B_GONE)) != 0u) { yb[o + 1u] = vec4<f32>(1e30, 0.0, 0.0, 0.0); return; } // (build 247: B_GONE: a stick that is not built, or of a part that left, touches nothing, as its joints do from build 208 on) // a snapped or severed stick has no body between its joints (nor one that is free for now, build 239): each half folds away at its glue's break moment over L / 2 (about 0.2 N), against about 7 N for the snap
  let lk = lnk[k]; let xi = ab(xP(lk.x)); let xj = ab(xP(lk.y)); let mi = slotMove(lk.x, dt); let mj = slotMove(lk.y, dt); let mg = Wd.t.x;
  var bg = 1e30; var bc = 0u; var bt = 0.0;
  let xm = 0.5 * (xi + xj); let hop = max(max(length(mi), length(mj)), select(0.0, max(distance(ab(xC(lk.x)), xi), distance(ab(xC(lk.y)), xj)), D.a.x == 2u)) + woodOff(); // how far the stick may go in this slot, for the far tests
  if (hop <= clear) { return; } let nk = (Wd.n.z + 31u) / 32u; var kw = 0u; var near = 0u; var clr = true; let hl = 0.5 * length(xj - xi);
  for (var e = 0u; ; e++) {
    var c = e; if (e >= Wd.n.x) { while (near == 0u && kw < nk) { near = woodNear(kw, xm, 0.5 * (xj - xi), mg + hop + NEAR); kw++; } if (near == 0u) { break; } c = Wd.n.x + 32u * (kw - 1u) + firstTrailingBit(near); near &= near - 1u; }
    else if (lineFar(c, xm, hl + mg + hop + NEAR)) { continue; } clr = false; // build 373: up to build 372 each stick took 5 to 10 samples on each of the 8 capsules near home, wherever it flew
    let Lb = limbOf(c, dt); if (Lb.gone) { continue; } let i0 = xi - Lb.u; let j0 = xj - Lb.u;
    let Ar = capA(c); let A = Ar.xyz; let B = capB(c); let r = Ar.w; var dm = 1e30; var tm = 0.0;
    for (var f = 0u; f < 5u; f++) { let fr = 0.25 * f32(f); let w = segSeg(i0 + fr * (mi - Lb.du), j0 + fr * (mj - Lb.du), A, B); if (w.z < dm) { dm = w.z; tm = w.x; } }
    if (D.a.x == 2u) { let ci = ab(xC(lk.x)) - xi; let cj = ab(xC(lk.y)) - xj; for (var f = 0u; f < 5u; f++) { let fr = 0.25 * f32(f); let w = segSeg(i0 + fr * (ci - Lb.du), j0 + fr * (cj - Lb.du), A, B); if (w.z < dm) { dm = w.z; tm = w.x; } } } // the solve's move's 5 samples
    if (dm < r + mg && tm > 0.02 && tm < 0.98 && dm - r < bg) { bg = dm - r; bc = c; bt = tm; }
  }
  if (bg > 1e29) { yb[o + 1u] = vec4<f32>(select(-1.0, hop + NEAR, clr), 0.0, 0.0, 0.0); return; }
  let Lb = limbOf(bc, dt); let mp = (1.0 - bt) * mi + bt * mj; let rel = capRel((1.0 - bt) * fromCap(xP(lk.x), bc) + bt * fromCap(xP(lk.y), bc) - Lb.u, bc); let nv = faceOut(rel, mp); // build 184: from the joints' high and low parts
  let w = giveW(Lb, nv); let pl = vec4<f32>(nv, dot(nv, rel) - capA(bc).w - dot(nv, Lb.du)); let q = softOf(Lb, w, nv, (1.0 - bt) * vel[lk.x].xyz + bt * vel[lk.y].xyz); wodCount(-q, pl, select(mp, (1.0 - bt) * (ab(xC(lk.x)) - xi) + bt * (ab(xC(lk.y)) - xj), D.a.x == 2u));
  yb[o] = pl; yb[o + 1u] = vec4<f32>(0.0, 0.0, 0.0, giveK(w)); yb[o + 2u] = vec4<f32>(bt, 1.0, q, 0.0); // (normal, the point's height over its plane at the slot's start), (0, stiffness), (t, 1, softOf's mark of a limb)
}
var<workgroup> wu: array<u32, 64>;
var<workgroup> wflag: u32;
var<workgroup> wopen: atomic<u32>; // build 193: the sweep's joints that wait for another length after a pass
override STUDY: u32 = 0u; // build 195: the accept test's study of the sweep's cost (its profile): 1 ends after the lanes' links, 2 after the joints' steps, 0 (the game's) runs the whole sweep
var<workgroup> wsw: array<vec4<f32>, 128>; // build 194: two parts for each of 64 lanes (part m of lane i at 64 m + i)
var<workgroup> wt: array<array<vec4<f32>, 7>, 64>; // build 392: a lane's own share, in seven parts
// Build 392: where some lanes that stand side by side make one sum (a joint's links in the sweep, in grad and in airJ, an edge's links in blkK, a block's joints and edges in blkD), they add up in a tree: in the turn s (1, 2, 4, ...) the lane at place o in its group gives what it has to the lane at o - s, when o is an odd multiple of s, and is done.
// So a group of m lanes takes log2 m turns, and its first lane has the sum. Each lane gives once, into a place of its own, so one barrier a turn is enough. Up to build 391 the first lane added all of the others up, one after the other: up to 21 in the sweep, whose workgroups spent a third of their work on that. The sums run in another order, so they move in their last digits.
// The turns go on until the workgroup's largest group is done (the tables hold its count of lanes: particle/engine.js's gather, proc/blocks.js's most)
fn nLk() -> u32 { return D.k.y + 2u * D.k.z; } // build 253: this size's links, and the link of the frame that a list's place t stands for: the size's sticks, then the ties of its squares
fn lkAt(t: u32) -> u32 { return select(t, t - D.k.y + D.s.y, t >= D.k.y); }
fn past(k: u32) -> bool { return select(k >= D.k.y, k >= D.s.y + 2u * D.k.z, k >= D.s.y); } // build 253: link k is of a part that only a larger size of the plane has. It is not built, so it holds nothing (from build 255 on its own numbers say so: glue0), and the loops over a joint's links (the sweep, the gradient) save the time to read it. Not in the coarse correction: with this line in blkK's loop the correction came out as garbage on Tony's phone in builds 253 and 254. His log of build 255 proves it: each change of those builds ran alone there, and only that line was wrong (docs/FBF_history.md)
fn flies() -> bool { return S.wk.w > 0.5 && S.wk.w < 1.5; } // build 247: the step's input: the plane flies free (proc/keeper.js's calm at 1), so the step takes its own short list of kernels (particle/engine.js's calm): no search for contacts, the start at the carried shape, and the whole of one coarse correction
// Build 385 (Tony, 2026-12-29: "It's really jarring how the speed drops too near trees. It should just be adding fairly simple collision geometry when it's close enough to need to be ready for a hit."): the input at 3 is a step that is ready for a hit. The page decides 6 steps ahead, so near a tree it sent all of the
// solve, some 9 ms a step on his phone, whether the plane then touched anything or not. Now the step itself knows: while no contact comes in it, and none came in the QUIET slots before it, it stands at F_CALM and takes the one round of a step that rolls. The kernels of its first sweep and of its second round (D.s.w is not 0: particle/engine.js's spare) return at once.
// The first contact ends that within the same slot (tdecide), also one that the first round itself finds
const QUIET: f32 = 8.0; // Claude's: more slots than the page's answers take (6 steps), so what follows a contact is the page's to say again. old[3n].w counts them, below 0 (commit)
fn spare(li: u32) -> bool { if (D.s.w == 0u) { return false; } return (uflags(li) & F_CALM) != 0u; } // for a kernel with barriers: the same for the whole workgroup
fn spared() -> bool { return D.s.w != 0u && (flags() & F_CALM) != 0u; } // for one without
fn rests() -> bool { return D.s.w != 0u && blm[D.s.w - 1u].x > 0.5; } // and for one that has no header but the blocks' numbers: blkK puts the word there
fn urests(li: u32) -> bool { if (D.s.w == 0u) { return false; } if (li == 0u) { wany = u32(blm[D.s.w - 1u].x + 0.5); } return workgroupUniformLoad(&wany) != 0u; }
fn rolls(fl: u32) -> bool { return (fl & F_CALM) != 0u || (S.wk.w > 1.5 && S.wk.w < 2.5 && (fl & (F_SUB | F_HIT | F_HOLD)) == 0u); } // build 247: the input at 2 (the plane rolls or rests), in a slot with no impact (fl: its flags). It too starts at the carried shape and takes the whole of its correction, as the searches did in each such slot of the study's landings and rolls, so their kernels return at once
fn uflags(li: u32) -> u32 { if (li == 0u) { wflag = flags(); } return workgroupUniformLoad(&wflag); } // the slot's flags, the same for the whole workgroup (a storage read is not uniform)
fn shareAt(d: vec3<f32>, vm: vec3<f32>, v2: f32, k2: f32) -> f32 { // build 326 (test/cpu_step.js's shareAt; Tony, 2026-12-29: "It's really jarring how the speed drops too near trees."): the share of the plane's mass that comes on behind a contact, which lies d from its middle: 1 / (1 + b2 / k2), b the way at which the plane's middle passes the contact. All of it for a nose, a fifth for a wing's tip: there the plane swings round the
  // contact and flies on. Up to build 323 the whole of the middle's speed counted at every contact, so a wing's tip that brushed a trunk took 176 slots, and an outer wing 411
  if (!(v2 > 1e-12) || !(k2 > 1e-12)) { return 1.0; } let a = dot(d, vm); let b2 = max(0.0, dot(d, d) - a * a / v2); return k2 / (k2 + b2);
}
@compute @workgroup_size(64) fn tdecide(@builtin(local_invocation_index) li: u32) { // the slot's header from the contacts touchJ and touchS found (D.a.x 0: the step's move: the slot's kind; 1: a substep's own contacts, only in a substep; 2 (build 180): a round's contacts; 3 (build 247): 0 in a step that flies free, where no search ran and nothing touches)
  let n = D.k.x; let nS = D.k.y; let free = D.a.x == 3u; let mode = select(D.a.x, 0u, free); let fl0 = uflags(li);
  if (mode == 1u && (fl0 & F_SUB) == 0u) { return; }
  if (D.s.w != 0u && (fl0 & F_CALM) != 0u) { return; }
  if (Wd.n.z > 0u) { for (var s = li; s < WODN; s += 64u) { atomicStore(&wst[WSW * s + 7u], atomicExchange(&wst[WSW * s + 11u], 0u)); } } // the search's count of the points on each limb, for the next search's planes
  var mv = vec4<f32>(0.0); var mx = vec4<f32>(0.0); let main = pcs[3u * D.s.x]; let x0 = xP(min(main, D.s.x - 1u)); // x0: the plane's lowest joint, from which its places are taken, so that f32 holds them
  for (var j = li; j < n; j += 256u) { // build 208 (test/cpu_step.js's step): the plane's own middle. Build 373: four joints a turn, so that their reads wait for memory together
    let q = min(vec4<u32>(j, j + 64u, j + 128u, j + 192u), vec4<u32>(n - 1u)); let on = vec4<u32>(pcs[q.x], pcs[q.y], pcs[q.z], pcs[q.w]) == vec4<u32>(main); let has = vec4<u32>(j, j + 64u, j + 128u, j + 192u) < vec4<u32>(n);
    let p0 = pos[2u * q.x]; let l0 = pos[2u * q.x + 1u]; let v0 = vel[q.x]; let p1 = pos[2u * q.y]; let l1 = pos[2u * q.y + 1u]; let v1 = vel[q.y]; let p2 = pos[2u * q.z]; let l2 = pos[2u * q.z + 1u]; let v2 = vel[q.z]; let p3 = pos[2u * q.w]; let l3 = pos[2u * q.w + 1u]; let v3 = vel[q.w];
    if (on.x && has.x) { let m = 1.0 / p0.w; mv += vec4<f32>(m * v0.xyz, m); let d = dif(X2(p0.xyz, l0.xyz), x0); mx += m * vec4<f32>(d, dot(d, d)); }
    if (on.y && has.y) { let m = 1.0 / p1.w; mv += vec4<f32>(m * v1.xyz, m); let d = dif(X2(p1.xyz, l1.xyz), x0); mx += m * vec4<f32>(d, dot(d, d)); }
    if (on.z && has.z) { let m = 1.0 / p2.w; mv += vec4<f32>(m * v2.xyz, m); let d = dif(X2(p2.xyz, l2.xyz), x0); mx += m * vec4<f32>(d, dot(d, d)); }
    if (on.w && has.w) { let m = 1.0 / p3.w; mv += vec4<f32>(m * v3.xyz, m); let d = dif(X2(p3.xyz, l3.xyz), x0); mx += m * vec4<f32>(d, dot(d, d)); }
  }
  wa[li] = mv; wb[li] = mx;
  workgroupBarrier();
  for (var s = 32u; s > 0u; s = s >> 1u) {
    if (li < s) { wa[li] += wa[li + s]; wb[li] += wb[li + s]; }
    workgroupBarrier();
  }
  let vm = wa[0].xyz / wa[0].w; let xm = wb[0].xyz / wa[0].w; let k2 = wb[0].w / wa[0].w - dot(xm, xm); let v2 = dot(vm, vm); // xm: the plane's middle from x0; k2: the square of how far its mass lies from there (shareAt)
  workgroupBarrier();
  let gJ = (n + 63u) / 64u; let gT = gJ + (nS + 63u) / 64u; let jg = jgs(); var cnt = 0u; // each lane a workgroup of the searches (their masks): the joints', then the sticks'
  var fast = -1e30; var gnd = 0.0; var hard = 0.0; var dm = 1e30; var fo = -1e30; var bj = NONE; var bx = vec3<f32>(0.0); var bn = vec3<f32>(0.0); // gnd: a joint's plane is the ground's; fo, bj, bx, bn (build 181; build 208: of the plane's own): the lane's fastest contact, its approach, joint, place and normal
  for (var w = li; w < gT && !free; w += 64u) { let joint = w < gJ; var m = maskAt(select(jg + w - gJ, w, joint)); let a0 = 64u * select(w - gJ, w, joint);
    for (var u = nextLabel(&m); u < 64u; u = nextLabel(&m)) { // dm: the longest slot each approaching contact allows (build 122), its height over its plane at the slot's start, or one margin within the margin, over its approach
      if (joint) {
        let e = a0 + u; let np = nplanes(e); cnt += np;
        let mine = onPlane(e);
        for (var p = 0u; p < np; p++) {
          if (onTurf(e, p)) { continue; } if (onLeg(e, p)) { gnd = 1.0; continue; } hard = 1.0; // build 212: a leg takes the ground softly, so its contact is no hit and its slot stays whole
          let q = -yb[yp(e) + 2u + 2u * p].x; if (fract(max(q, 0.0)) > 0.25) { continue; } // a light limb is no hit (softOf)
          let a = yb[yp(e) + 1u + 2u * p]; var va = -dot(a.xyz, vel[e].xyz); if (mine) { va = max(va, -dot(a.xyz, vm) * shareAt(dif(xP(e), x0) - xm, vm, v2, k2)); } if (q > 0.0) { va += dot(a.xyz, wsV(u32(q) - 1u, 4u)); } // build 208: the plane's middle's speed counts for the plane's own contacts alone. Before, a square that only lay on the ground took the plane's speed, and it made every slot an impact's while the plane flew on
          if (mine && va > fo) { fo = va; bj = e; bx = ab(xP(e)); bn = a.xyz; }
          fast = max(fast, va); gnd = max(gnd, yb[yp(e) + 2u + 2u * p].x); if (va > 0.0) { dm = min(dm, max(a.w, Wd.t.x) / va); }
        }
      } else {
        let k = a0 + u;
        cnt += 1u; hard = 1.0; let lk = lnk[k]; let mine = onPlane(lk.x);
        let q = yb[ys(k) + 2u].z; if (fract(q) > 0.25) { continue; }
        let t = yb[ys(k) + 2u].x; let a = yb[ys(k)]; var va = -dot(a.xyz, (1.0 - t) * vel[lk.x].xyz + t * vel[lk.y].xyz); if (mine) { va = max(va, -dot(a.xyz, vm) * shareAt((1.0 - t) * dif(xP(lk.x), x0) + t * dif(xP(lk.y), x0) - xm, vm, v2, k2)); } if (q > 0.0) { va += dot(a.xyz, wsV(u32(q) - 1u, 4u)); }
        if (mine && va > fo) { fo = va; bj = select(lk.y, lk.x, t < 0.5); bx = (1.0 - t) * ab(xP(lk.x)) + t * ab(xP(lk.y)); bn = a.xyz; }
        fast = max(fast, va); if (va > 0.0) { dm = min(dm, max(a.w, Wd.t.x) / va); }
      }
    }
  }
  wu[li] = cnt; wa[li] = vec4<f32>(fast, gnd, dm, bitcast<f32>(bj)); wb[li] = vec4<f32>(bx, fo); wc[li] = vec4<f32>(bn, hard);
  workgroupBarrier();
  if (cnt > 0u) { var o = ycl() + 1u; for (var l = 0u; l < li; l++) { o += wu[l]; } // the list: each lane's rows after those of the lanes before it
    for (var w = li; w < gT; w += 64u) { let joint = w < gJ; var m = maskAt(select(jg + w - gJ, w, joint)); let a0 = 64u * select(w - gJ, w, joint);
      for (var u = nextLabel(&m); u < 64u; u = nextLabel(&m)) { if (!joint) { yb[o] = vec4<f32>(f32(3u * D.s.x + a0 + u), 0.0, 0.0, 0.0); o++; continue; } let np = nplanes(a0 + u); for (var p = 0u; p < np; p++) { yb[o] = vec4<f32>(f32(3u * (a0 + u) + p), 0.0, 0.0, 0.0); o++; } } } }
  workgroupBarrier();
  for (var s = 32u; s > 0u; s = s >> 1u) { // the slot's sums: the count, the fastest approach, the ground's, the least slot; build 284 (test/cpu_step.js's hard): whether it touches something that does not give, wood or the soil; build 181: its fastest contact of the plane's own, the first one of equals
    if (li < s) { let a = wa[li]; let b = wa[li + s]; let better = wb[li + s].w > wb[li].w; let h = max(wc[li].w, wc[li + s].w); wu[li] += wu[li + s]; wa[li] = vec4<f32>(max(a.x, b.x), max(a.y, b.y), min(a.z, b.z), select(a.w, b.w, better)); if (better) { wb[li] = wb[li + s]; wc[li] = vec4<f32>(wc[li + s].xyz, h); } else { wc[li].w = h; } }
    workgroupBarrier();
  }
  if (li == 0u) {
    let stiff = wc[0].w > 0.5; let total = wu[0]; let fastest = wa[0].x; let ground = wa[0].y; let dmin = wa[0].z; yb[ycl()] = vec4<f32>(f32(total), 0.0, 0.0, 0.0);
    let rows = min(total, 255u); var hd = yb[yh()];
    if (mode == 0u) {
      let h = S.t.x; let any = total > 0u; let hold = old[3u * D.s.x].w > 0.5 || (S.t.w > 0.5 && ground > 0.5); // the catch (Tony's call A at build 119): with the catch on, the first slot whose move reaches the ground holds the plane, and so does every slot after it until home
      let impact = any && fastest > Wd.t.z && !hold; var dt = h; var jj = 0u; // an impact's slot (build 122, proc/world.js's slotOf): h / 2^j for the least j, at most fine, within the longest slot every approaching contact allows
      if (impact) { let fine = u32(Wd.t.w); loop { if (dt <= dmin || jj >= fine) { break; } dt = 0.5 * dt; jj++; } }
      let jl = u32(old[3u * D.s.x].y + 0.5); let jr = select(0u, jl - 1u, jl >= 1u && jl <= u32(Wd.t.w) && !hold); // build 180 (test/cpu_step.js's step), the floor's reach: after an impact's substeps the slot's time grows back at most twofold a slot
      if (jr > jj) { jj = jr; dt = h; for (var q = 0u; q < jj; q++) { dt = 0.5 * dt; } }
      let js = min(u32(max(S.pr.y, 0.0) + 0.5), u32(Wd.t.w)); if (js > jj && !hold && (!any || impact)) { jj = js; dt = h; for (var q = 0u; q < jj; q++) { dt = 0.5 * dt; } } // build 181 (Tony, 2026-12-17: "this time we are doing the slowmo by changing the timestep"): the slow motion's least kind, h / 2^js, which proc/clock.js sets from the time's scale, so a frame keeps its few slots. Build 182: not in a slot that rests on a contact with no impact, which keeps implicit Euler at h (build 175): the splat of build 181 slid on BDF2's short slots, its jitter read as hits, and the slow motion never let go
      let bl = 0u; // build 181: the slot's fastest contact, for the CPU's guess at a hit's loss (proc/slowmo.js) and the camera's view of the hit (proc/nav.js). Build 208: the plane's own fastest. Before, a lost part's hit turned the camera to that part, and it held the slow motion
      let so = S.n.w * SUMV; let hit = wb[bl].w > -1e29; sum[so + 6u].y = bitcast<f32>(select(NONE, bitcast<u32>(wa[bl].w), hit)); sum[so + 6u].z = select(0.0, max(wb[bl].w, 0.0), hit); sum[so + 7u] = vec4<f32>(select(vec3<f32>(0.0), wb[bl].xyz, hit), 0.0); sum[so + 8u] = vec4<f32>(select(vec3<f32>(0.0), wc[bl].xyz, hit), 0.0); // words 25-26, 28-30, 32-34: its joint (NONE: none), its approach (m/s), its place and its plane's normal; sum2 writes 27 and 31
      let euler = any && !hold && jj == 0u && stiff; let kd = select(jj, u32(Wd.t.w) + 1u, euler); // build 175 (test/cpu_step.js's step): a slot of h whose move touches is implicit Euler, and an impact's substeps and every slot that touches nothing are BDF2. Build 284: and so is a slot that touches only what gives, the legs' wires and the turf: such a contact lasts many slots, and implicit Euler took a wreck's wobble out within 0.2 s. kd: the slot's kind, j for BDF2 at h / 2^j, fine + 1 for implicit Euler at h
      let restart = !hold && kd != u32(old[3u * D.s.x].y + 0.5); // BDF2 restarts wherever the slot's step changes (the last slot's kind: its time or its way), so w is 1 in every BDF2 slot; a held slot is BDF2's at h
      let w = select(dt / old[3u * D.s.x].x, 1.0, euler || hold || restart); let a0 = select((1.0 + 2.0 * w) / (1.0 + w), 1.0, euler); // build 287: w, the slot's time over the slot's before, for variable-step BDF2 (test/cpu_step.js's bdf): a slot of two steps (far) beside one of a single step. Else it is 1, as the kinds that differ restart
      let fl = select(0u, F_SUB, jj > 0u) | select(0u, F_TOUCH, any) | select(0u, F_RS, restart) | select(0u, F_HOLD, hold) | select(0u, F_HIT, impact) | select(0u, F_CALM, S.wk.w > 2.5 && !any && !hold && old[3u * D.s.x].w < 0.5 - QUIET) | (kd << F_J);
      hd = vec4<f32>(dt, dt / a0, bitcast<f32>(fl), bitcast<f32>(rows));
      yb[yh() + 3u] = D.e.y / (vec4<f32>(1.0) + (dt / a0) / D.r); // each of the glue's relaxations as a spring in the slot, up / (1 + hh / tau_i): once a slot, where each link in each sweep computed it before (build 126)
      yb[yh() + 1u] = vec4<f32>(vm, fastest); yb[yh() + 2u] = select(vec4<f32>(a0, -(1.0 + w), w * w / (1.0 + w), w), vec4<f32>(1.0, -1.0, 0.0, 1.0), euler); // BDF2's weights (3/2, -2, 1/2 at a steady step), or implicit Euler's (x+ - x = dt v+)
    } else { hd.z = bitcast<f32>((bitcast<u32>(hd.z) & ~(F_TOUCH | select(0u, F_CALM, total > 0u))) | select(0u, F_TOUCH, total > 0u)); hd.w = bitcast<f32>(rows); }
    yb[yh()] = hd;
  }
}

fn lastOf(j: u32) { let L = pcs[j]; if (L != pcs[3u * D.s.x] && !gone(j)) { atomicMax(&lst[L], j + 1u); } } // joint j of a piece that is not the plane (lst)
@compute @workgroup_size(64) fn hist(@builtin(global_invocation_id) gi: vec3<u32>) { // BDF2's restart (test/cpu_step.js's step, build 122): wherever the slot's time changes, its history
  // becomes each joint moving at its own velocity over the slot's own time, with its turn's last step scaled to it. The slot's weights (tdecide) already take the slot before as this slot's time
  let j = gi.x;
  if (j >= D.s.x) { return; }
  lastOf(j); yb[yp(j)].w = f32(pcs[j]); // build 234: its piece, for glue0 right after this (a snapped stick's halves push within one piece alone). The free word of the joint's row of planes: glueJ takes it at the slot's end
  if ((flags() & F_RS) == 0u) { return; }
  let v = vel[j].xyz; let xm = mov(xP(j), -slotDt() * v);
  old[3u * j] = vec4<f32>(xm.h, 0.0); old[3u * j + 1u] = vec4<f32>(xm.l, 0.0); old[3u * j + 2u] = vec4<f32>(v, 0.0);
  let w = trn[2u * j + 1u]; trn[2u * j + 1u] = vec4<f32>((slotDt() / old[3u * D.s.x].x) * w.xyz, w.w);
}

@compute @workgroup_size(64) fn predict(@builtin(global_invocation_id) gi: vec3<u32>) { // the predicted places (with the keeper's pull) and turns
  let j = gi.x;
  if (j >= D.s.x) { return; }
  let hh = hstep(); let dt = slotDt(); let x = xP(j); let v = vel[j].xyz; let b = bw();
  let dy = (b.z / b.x) * dif(x, xM(j)) - (dt / (b.x * b.x)) * (b.y * v + b.z * vM(j)); // BDF2's y = -(a1 x + a2 x-) / a0 - dt / a0^2 (a1 v + a2 v-), as a move from x (4/3 x - 1/3 x- + 8/9 h v - 2/9 h v- at a steady step)
  let hold = held() || gone(j); let on = airOn() && !hold; let o = yair(j); let a0 = yb[o]; // build 152: a joint of a part that left is held as the catch holds the plane: where it is, with no pull, no air and no turn
  let dm = dy + hh * hh * (S.acc.xyz + select(vec3<f32>(0.0), pos[2u * j].w * a0.xyz, on)); // the air's push at the slot's start joins the pull (airJ wrote it)
  let y = mov(x, select(dm, vec3<f32>(0.0), hold)); // the catch holds the plane where it is, with no pull
  yb[2u * j] = vec4<f32>(y.h, 0.0); yb[2u * j + 1u] = vec4<f32>(y.l, 0.0);
  if (on) { yb[o] = vec4<f32>((dt / b.x) * v + (b.z / b.x) * dif(x, xM(j)) - dm, a0.w); } // the air's damping for the solve: from y to the place where the joint keeps its speed, xh = (dt v - a1 x - a2 x-) / a0, beside its block
  else { yb[o] = vec4<f32>(0.0); yb[o + 1u] = vec4<f32>(0.0); yb[o + 2u] = vec4<f32>(0.0); } // no air, or a held plane: no damping
  qy[j] = normalize(qmul(qexp(select(b.w * trn[2u * j + 1u].xyz, vec3<f32>(0.0), hold)), trn[2u * j])); // each turn where its last slot's turn points, scaled to this slot's time (b.w: the slot's time over the slot's before); held, where it is
}

fn flapWord(k: u32) -> u32 { return sqr[SQ * nQ() + (k >> 2u)][k & 3u] & 0xffffu; } // stick k's flap word (build 132): 0, or for a spar its root end at bit 0 and its row in the table plus 1 above it. The words and the rows sit in sqr after the squares
fn numOf(p: u32) -> u32 { return sqr[SQ * nQ() + (p >> 2u)][p & 3u] >> 16u; } // build 253: the number that part p (a stick, or past the sticks a square) rolls its glue's dice with: its place in the design's own order (proc/frame.js's num)
fn dieOf(k: u32) -> u32 { if (k < D.s.y) { return numOf(k); } let t = k - D.s.y; return D.s.y + 2u * numOf(D.s.y + (t >> 1u)) + (t & 1u); } // the number that link k (a stick, or a tie of a square) rolls its dice with (proc/frame.js's die). Build 259: for a stick across a square too, which counts as a tie. Builds 253 to 255 took its number as a square's, so its glue had another strength than the CPU step's
fn placeOf(p: u32) -> u32 { if (p == NONE) { return NONE; } return select(D.s.y + numOf(p), numOf(p), p < D.s.y); } // its place among all parts in the design's own order, for a rule that takes the first of two equal parts
fn gearAt() -> u32 { return SQ * nQ() + (D.s.y + nQ() + 3u) / 4u; } // build 176: the joints' gear words in sqr, after the flap words (particle/engine.js's sqrAt)
fn gearOf(j: u32) -> u32 { return (sqr[gearAt() + (j >> 6u)][(j >> 4u) & 3u] >> (2u * (j & 15u))) & 3u; } // joint j's way on the ground (proc/frame.js's gearKind): 0 the frame, 1 a wheel, 2 the tail's pin; 2 bits a joint, 64 a vec4
fn wireOf(k: u32) -> bool { let lk = lnk[k]; return gearOf(lk.x) != 0u || gearOf(lk.y) != 0u; } // build 212: stick k is a wire of the gear (proc/frame.js's wire): every stick at a wheel or a pin is one, and no other
fn flapRow(w: u32) -> vec4<u32> { return sqr[gearAt() + (D.s.x + 63u) / 64u + (w >> 1u) - 1u]; } // a spar's row: its crease's axis (xyz, as f32), and its surface with its rib (w), after the gear words
fn flapCS(w: u32) -> vec2<f32> { // a spar's cos a - 1 and sin a in this slot, by its row's word: its surface in the low 3 bits (0 the wing, 2 the tail, 3 the fins), its rib plus 64 above them.
  // Build 205 (FBF.FLAP.pair): a wing's spar left of the split takes the left half's angle, one right of it the right half's, and the one at the split its own
  let g = w & 7u; if (g == 2u) { return S.fb.xy; } if (g == 3u) { return S.fb.zw; }
  let r = f32(w >> 3u) - 64.0; if (r < S.pr.z) { return S.fa.xy; } if (r > S.pr.z) { return S.fa.zw; } return S.fm.xy;
}
fn flapEnds(k: u32, e0: vec3<f32>) -> array<vec3<f32>, 2> { // stick k's rest direction at each end in this slot (build 132, test/cpu_step.js's setFlap): its own, and at a flap spar's root end its own turned
  // about the crease by its group's angle, e0 + (cos a - 1) e0 + sin a (axis x e0): the crease is square to the spar
  var er = array<vec3<f32>, 2>(e0, e0); let w = flapWord(k);
  if (w != 0u) {
    let t = flapRow(w); let ax = bitcast<vec3<f32>>(t.xyz); let cs = flapCS(t.w);
    let v = e0 + cs.x * e0 + cs.y * cross(ax, e0);
    if ((w & 1u) != 0u) { er[1] = v; } else { er[0] = v; }
  }
  return er;
}
fn flapJoin(k: u32, oEnd: u32, r0: vec3<f32>) -> array<vec4<f32>, 2> { // build 168 (test/cpu_step.js's flapJoin): a flap spar's join takes its flap's angle in this slot. A new tip stands along the root
  // end's turned way (flapEnds) and turns with it; a new root stands along the tip's own way and turns back. oEnd: the stick's end on the plane (0: lnk.x, 1: lnk.y). Returns the rest way from
  // that end to the new joint (xyz) with w 1 for a flap spar (0: none, the way as it is), and the turn from that end's joint to the new one
  var out = array<vec4<f32>, 2>(vec4<f32>(r0, 0.0), vec4<f32>(0.0, 0.0, 0.0, 1.0)); let w = flapWord(k);
  if (w == 0u) { return out; }
  let t = flapRow(w); let ax = bitcast<vec3<f32>>(t.xyz); let cs = flapCS(t.w); let c2 = sqrt(max(0.0, 1.0 + 0.5 * cs.x)); let sh = 0.5 * cs.y / max(c2, 1e-6); // cos and sin of half the angle
  if ((w & 1u) == oEnd) { out[0] = vec4<f32>(r0 + cs.x * r0 + cs.y * cross(ax, r0), 1.0); out[1] = vec4<f32>(sh * ax, c2); } else { out[0] = vec4<f32>(r0, 1.0); out[1] = vec4<f32>(-sh * ax, c2); }
  return out;
}
fn bendsOf(d: vec3<f32>, qi: vec4<f32>, qj: vec4<f32>, e0: vec3<f32>, er: array<vec3<f32>, 2>) -> array<vec4<f32>, 2> { // a stick's glued ends' bends in their joints' turned frames, b = e0 - R(q)^T e with each end's own rest
  // direction (flapEnds), and its twist: (b_i, tau), (b_j, 0)
  let e = normalize(d);
  var qr = qmul(qconj(qi), qj);
  if (qr.w < 0.0) { qr = -qr; }
  return array<vec4<f32>, 2>(vec4<f32>(er[0] - qrot(qconj(qi), e), ang2(dot(qr.xyz, e0), qr.w)), vec4<f32>(er[1] - qrot(qconj(qj), e), 0.0));
}
fn webTo(d0: f32) -> f32 { return sign(d0) * max(0.0, abs(d0) - slotDt() * clamp(WEB_NEAR * abs(d0), WEB_LEAST, WEB_MOST)); } // build 231: how far off its length a web lets its two joints stand at this slot's end: d0 now, less what it reels in
fn webTurn(b: vec3<f32>, v: f32) -> vec3<f32> { let l = length(b); return b * select(0.0, max(0.0, 1.0 - WEB_SWING * v * slotDt() / l), l > 0.0); } // and how far off its angle a cracked end may bend
fn webTie(k: u32, t: u32, m: vec4<u32>) { // build 231 (test/cpu_step.js's webRest): the web along a diagonal (tie k = D.s.y + t) of a square whose paper holds nothing there, while a stick on its border has a web: a chunk cracked off along straight parallel sticks could else swing sideways on them, as paper is what holds that in a whole plane. m: its four sticks' marks. A corner stands when one of its square's sticks does Build 253: and not on a square that a plane of this size never has (the step's word 127, proc/stands.js's word), since a whole plane has no paper there
  let has = u32(S.rk[2].w + 0.5) >> 4u; if ((has > 0u && (t >> 1u) >= has) || !(webbed(m.x) || webbed(m.y) || webbed(m.z) || webbed(m.w))) { return; }
  let v = (m & vec4<u32>(B_GONE)) == vec4<u32>(0u); if (!select((v.x || v.w) && (v.y || v.z), (v.y || v.x) && (v.w || v.z), (t & 1u) == 1u)) { return; }
  let lk = lnk[k]; let L = bitcast<f32>(lk.z); let d0 = length(dif(xP(lk.y), xP(lk.x))) - L; if (!(abs(d0) < WEB_SKEW * L) || (floats() && yb[yp(lk.x)].w != yb[yp(lk.y)].w)) { return; } // (build 235: while the float carries the plane no web lies between two pieces)
  var b = 2.0 * abs(d0) / L; if (floats()) { // build 235: while the float carries the plane this web pulls the less the further its two joints' turns stand off its way, as a stick's web does. By its length alone it held with all of its pull across a fold, since a fold changes a diagonal's length by little, and it broke the frame beside it. In the air that pull lifts a folded part against its weight
    let cr = sqr[SQ * (t >> 1u)]; let ed = sqr[SQ * (t >> 1u) + 1u]; let w = select(edgeWay(cr.x, ed.x) + edgeWay(cr.y, ed.y), edgeWay(cr.y, ed.y) + edgeWay(cr.z, ed.z), (t & 1u) == 1u) / L; let u = dif(xP(lk.y), xP(lk.x)) / (d0 + L); b = max(b, max(length(qrot(trn[2u * lk.x], w) - u), length(qrot(trn[2u * lk.y], w) - u))); } // w: the diagonal's way in the design
  let pv = webV(d0, b); lnw[3u * k + 1u].w = select(webTo(d0), d0, pv == 0.0); lnw[3u * k + 2u].w = f32(webC(b, pv) | B_WB);
}
fn edgeWay(c: u32, q: u32) -> vec3<f32> { let l = lnk[q]; return (select(-1.0, 1.0, l.x == c) * bitcast<f32>(l.z)) * lnw[3u * q].xyz; } // a square's edge in the design, from its corner c on, by its stick q
@compute @workgroup_size(64) fn glue0(@builtin(global_invocation_id) gi: vec3<u32>) { // the step's glue, its loss joined in (test/cpu_step.js's glueRest): each stick's rest directions at its ends, e0 - sum m_i s~_i / (1 + M), and its twist's rest, sum m_i s~_i / (1 + M), with s~_i the guess at each relaxation's flow and m_i its spring in the step (armM)
  if (gi.x >= nLk()) { return; }
  let k = lkAt(gi.x);
  if (k >= D.s.y) { // a paper tie has no glue and no breaks (the paper never tears: Tony at build 111): its share of its square's tension field (proc/energy.js's share: each half of its strips holds while both of its edges are glued), for every kernel of the step (kOf)
    let t = k - D.s.y; let s = t / 2u; let m = mrk[D.s.y + s]; let ed = sqr[SQ * s + 1u];
    let m4 = vec4<u32>(mrk[ed.x], mrk[ed.y], mrk[ed.z], select(mrk[min(ed.w, D.s.y - 1u)], B_GONE, ed.w == NONE)); // its four sticks' marks
    if (loose4(m4)) { lnw[3u * k + 1u] = vec4<f32>(0.0); lnw[3u * k + 2u] = vec4<f32>(0.0); return; } // build 239: a square at a stick that is free holds nothing, and no web lies in it
    if (m >= ACROSS) { lnw[3u * k + 1u] = vec4<f32>(select(lnw[3u * k].x, 0.0, (m & SPLIT) != 0u), 0.0, 0.0, 0.0); lnw[3u * k + 2u] = vec4<f32>(0.0); if ((m & SPLIT) != 0u) { webTie(k, t, m4); } return; } // build 221: a stick across
    let a = vec4<f32>(glued(m, 0u, mrk[ed.x]), glued(m, 1u, mrk[ed.y]), glued(m, 2u, mrk[ed.z]), select(glued(m, 3u, mrk[min(ed.w, D.s.y - 1u)]), 0.0, ed.w == NONE)); // a strip's free edge holds nothing
    let sh = select(0.5 * (a.x * a.w + a.y * a.z), 0.5 * (a.x * a.y + a.z * a.w), (t & 1u) == 0u); // tie A: edges 0 and 1, and 2 and 3. Tie B: edges 0 and 3, and 1 and 2
    lnw[3u * k + 1u] = vec4<f32>(sh, 0.0, 0.0, 0.0); lnw[3u * k + 2u] = vec4<f32>(0.0); if (sh == 0.0) { webTie(k, t, m4); }
    return;
  }
  let lk = lnk[k]; let e0 = lnw[3u * k].xyz; let M = glueM(); let er = flapEnds(k, e0);
  let b = bendsOf(dif(xP(lk.y), xP(lk.x)), trn[2u * lk.x], trn[2u * lk.y], e0, er);
  var r = array<vec4<f32>, 2>(vec4<f32>(0.0), vec4<f32>(0.0)); // sum m_i s~_i / (1 + M): the bend the glue's one spring of 1 + M pulls toward
  let moved = old[3u * D.s.x].z > 0.5 || held() || (flags() & F_RS) != 0u;
  for (var i = 0u; i < 4u; i++) { // hot glue's flow in each of its four relaxations (build 124, test/cpu_step.js's glueRest): each glued end's bend and the twist have a flow s_i that relaxes toward them,
    // ds_i/dt = (b - s_i) / tau_i, kept in old after the joints and the last slot with the flow a slot before. BDF2's guess at each flow, s~_i = -(a1 s_i + a2 s_i-) / a0 ((4 s_i - s_i-) / 3 at a
    // steady step; build 175: s_i in a slot of h that touches, by implicit Euler's weights), from the flow's own history: a kick and a pressed point's stop leave it as it was. After a fresh start, home or a throw (the last slot's z) each flow is the bends now; a held slot
    // (the catch) holds each flow where it is; where BDF2 restarts, each flow a slot before is the flow at its own rate over the slot's time
    let w = bw(); let g = 3u * D.s.x + 1u + 16u * k + 4u * i; var s0 = array<vec4<f32>, 2>(old[g], old[g + 1u]); var s1 = array<vec4<f32>, 2>(old[g + 2u], old[g + 3u]);
    if (old[3u * D.s.x].z > 0.5) { s0 = b; s1 = b; }
    else if (held()) { s1 = s0; }
    else if ((flags() & F_RS) != 0u) { let q = slotDt() / D.r[i]; s1 = array<vec4<f32>, 2>(s0[0] - q * (b[0] - s0[0]), s0[1] - q * (b[1] - s0[1])); }
    if (moved) { old[g] = s0[0]; old[g + 1u] = s0[1]; old[g + 2u] = s1[0]; old[g + 3u] = s1[1]; } // the flow and its history as the slot takes them (marks moves them on at the slot's end). Build 400: only where they changed. Up to build 399 each step wrote all of them again, 0.5 MB, also where they were what stood there
    let c = armM(i) / (1.0 + M); r[0] += c * (-(w.y * s0[0] + w.z * s1[0]) / w.x); r[1] += c * (-(w.y * s0[1] + w.z * s1[1]) / w.x);
  }
  lnw[3u * k + 1u] = vec4<f32>(er[0] - r[0].xyz, r[0].w); lnw[3u * k + 2u] = vec4<f32>(er[1] - r[1].xyz, f32((mrk[k] & 7u) | select(0u, B_SNAP, (mrk[k] & (B_SEV | B_FREE | B_GONE)) != 0u) | select(0u, B_LO, (mrk[k] & B_FREE) != 0u))); // w: the stick's breaks, for every kernel of the step (brk): a severed stick holds nothing, as a snapped one, and one that is free holds nothing either (build 239). Build 255: nor does one that is not built. The lists of a smaller size do not come here for the sticks of a larger one, so what the last step on the whole frame wrote stays: a new joint must not hang on them
  if ((mrk[k] & (B_FREE | B_GONE)) != 0u) { return; }
  if (webbed(mrk[k])) { // build 231: a web along it: how far off the stick's length its two joints stand at this slot's end, and its breaks: a snapped or severed one has both ends off
    let m = mrk[k]; let d0 = length(dif(xP(lk.y), xP(lk.x))) - bitcast<f32>(lk.z); let bm = max(length(b[0].xyz), length(b[1].xyz)); let v = webV(d0, bm); let off = (m & (B_SNAP | B_SEV)) != 0u; let l = d0 + bitcast<f32>(lk.z); let c = l / lever(B_WB, l); // build 259: the bends that the web turns back are those of the law's way (lever): c of the unit way
    if (off || (m & B_I) != 0u) { lnw[3u * k + 1u] = vec4<f32>(er[0] - webTurn(mix(er[0], b[0].xyz, c), v), 0.0); } if (off || (m & B_J) != 0u) { lnw[3u * k + 2u] = vec4<f32>(er[1] - webTurn(mix(er[1], b[1].xyz, c), v), 0.0); }
    lnw[3u * k + 1u].w = select(webTo(d0), d0, v == 0.0); lnw[3u * k + 2u].w = f32(webC(bm, v) | B_WB | select(0u, B_WK, bm > WEB_FOLD && v > 0.0) | select(m & 3u, 3u | B_SEV, off));
  } else { // build 234: what broke still takes work
    let m = mrk[k]; let g = 3u * D.s.x + 1u + 16u * k; let L = bitcast<f32>(lk.z); let l = length(dif(xP(lk.y), xP(lk.x)));
    if ((m & (B_SNAP | B_SEV | B_GONE)) == B_SNAP && l < L && yb[yp(lk.x)].w == yb[yp(lk.y)].w) { lnw[3u * k + 1u].w = l - L; lnw[3u * k + 2u].w = f32((u32(floor(256.0 * min(Wd.s.x, Wd.cap[15].w / sqrt((L - l) * (L + l))) + 0.5)) << 8u) | B_WB | B_FD | B_SEV | 3u); } // a snapped stick's halves, from its length now, while its joints are of one piece (test/cpu_step.js's webRest)
    else if ((m & (B_SNAP | B_SEV)) == 0u && (m & (B_I | B_J)) != 0u) { // a cracked end's rest is where it stopped: the first relaxation's flow holds it, since a cracked end has no other use for its flows (marks)
      if ((m & B_I) != 0u) { lnw[3u * k + 1u] = vec4<f32>(er[0] - old[g].xyz, lnw[3u * k + 1u].w); }
      lnw[3u * k + 2u] = vec4<f32>(select(lnw[3u * k + 2u].xyz, er[1] - old[g + 1u].xyz, (m & B_J) != 0u), f32((m & 7u) | B_DR));
    }
  }
}

@compute @workgroup_size(64) fn fitA(@builtin(local_invocation_index) li: u32, @builtin(workgroup_id) wg: vec3<u32>) { // a fit's sums by workgroup: the mass, its moments about joint 0's prediction, sum m x' x'^T, and the moves to the prediction:
  // sum m u and sum m u x'^T, u = y - x. From the moves, the shift and the turn round off like the moves (micrometers), not like the places (a meter), so a resting plane gains no momentum (build 106)
  let j = wg.x * 64u + li; let main = pcs[3u * D.s.x]; // build 138: the plane's own joints, about the prediction of the plane's least joint (joint 0 while the plane is whole). fitP fits every other piece
  var a = vec4<f32>(0.0); var b = vec4<f32>(0.0); var c = vec4<f32>(0.0); var d = vec4<f32>(0.0); var e = vec4<f32>(0.0); var f = vec4<f32>(0.0);
  if (j < D.s.x && pcs[j] == main) {
    let p = xY(main); let m = 1.0 / xc[2u * j].w; let x = dif(xC(j), p); let u = dif(xY(j), xC(j));
    a = vec4<f32>(m, m * x); b = vec4<f32>(m * u.x * x.x, m * u.x * x.y, m * u.x * x.z, m * u.y * x.x); c = vec4<f32>(m * u.y * x.y, m * u.y * x.z, m * u.z * x.x, m * u.z * x.y); d = vec4<f32>(m * u.z * x.z, m * u);
    e = vec4<f32>(m * x.x * x.x, m * x.y * x.y, m * x.z * x.z, m * x.x * x.y); f = vec4<f32>(m * x.x * x.z, m * x.y * x.z, 0.0, 0.0); // sum m x' x'^T, for the rigid stop's inertia
  }
  wa[li] = a; wb[li] = b; wc[li] = c; wd[li] = d; wk[li] = e; wk[64u + li] = f;
  workgroupBarrier();
  for (var s = 32u; s > 0u; s = s >> 1u) {
    if (li < s) { wa[li] += wa[li + s]; wb[li] += wb[li + s]; wc[li] += wc[li + s]; wd[li] += wd[li + s]; wk[li] += wk[li + s]; wk[64u + li] += wk[64u + li + s]; }
    workgroupBarrier();
  }
  if (li == 0u) { part[wg.x * 6u] = wa[0]; part[wg.x * 6u + 1u] = wb[0]; part[wg.x * 6u + 2u] = wc[0]; part[wg.x * 6u + 3u] = wd[0]; part[wg.x * 6u + 4u] = wk[0]; part[wg.x * 6u + 5u] = wk[64u]; }
}

@compute @workgroup_size(64) fn fitB(@builtin(local_invocation_index) li: u32) { // the fit: the centers and the best turn, from fitA's sums
  let nw = (D.k.x + 63u) / 64u;
  var a = vec4<f32>(0.0); var b = vec4<f32>(0.0); var c = vec4<f32>(0.0); var d = vec4<f32>(0.0); var e = vec4<f32>(0.0); var f = vec4<f32>(0.0);
  if (li < nw) { a = part[li * 6u]; b = part[li * 6u + 1u]; c = part[li * 6u + 2u]; d = part[li * 6u + 3u]; e = part[li * 6u + 4u]; f = part[li * 6u + 5u]; }
  wa[li] = a; wb[li] = b; wc[li] = c; wd[li] = d; wk[li] = e; wk[64u + li] = f;
  workgroupBarrier();
  for (var s = 32u; s > 0u; s = s >> 1u) {
    if (li < s) { wa[li] += wa[li + s]; wb[li] += wb[li + s]; wc[li] += wc[li + s]; wd[li] += wd[li + s]; wk[li] += wk[li + s]; wk[64u + li] += wk[64u + li + s]; }
    workgroupBarrier();
  }
  if (li == 0u) {
    let M = wa[0].x; let cx = wa[0].yzw / M; let cu = wd[0].yzw / M; let cy = cx + cu; // the centers: cy from cx and the moves' center
    let X = mat3x3<f32>(vec3<f32>(wk[0].x, wk[0].w, wk[64].x), vec3<f32>(wk[0].w, wk[0].y, wk[64].y), vec3<f32>(wk[64].x, wk[64].y, wk[0].z)) - M * outer(cx, cx); // sum m x' x'^T about cx: exactly symmetric
    let U = mat3x3<f32>(vec3<f32>(wb[0].x, wb[0].w, wc[0].z), vec3<f32>(wb[0].y, wc[0].x, wc[0].w), vec3<f32>(wb[0].z, wc[0].y, wd[0].x)) - M * outer(cu, cx); // columns: sum m u x'^T about the centers
    ctl[0] = vec4<f32>(cx, f32(pcs[3u * D.s.x])); ctl[1] = vec4<f32>(cy, 0.0); ctl[2] = horn(X, U); // the turn that best carries x onto y (sum m y' x'^T = X + U about the centers). ctl[0].w: the joint whose prediction the sums run about (fref)
    let tr = X[0].x + X[1].y + X[2].z; let I = tr * I3 - X; ctl[8] = vec4<f32>(I[0], M); ctl[9] = vec4<f32>(I[1], 0.0); ctl[10] = vec4<f32>(I[2], 0.0); // the shape's inertia about its middle
  }
}

const LEAN = 1e-8; // build 239 (test/cpu_step.js's LEAN): how strongly a part's own fit leans to no turn (m^2, against its joints' places about their middle)
struct FS { a: vec4<f32>, b: vec4<f32>, c: vec4<f32>, d: vec4<f32>, e: vec4<f32>, f: vec4<f32> } // a part's sums (fitA's terms)
fn fitT(S: FS, j: u32, p: X2) -> FS { let m = 1.0 / xc[2u * j].w; let x = dif(xC(j), p); let u = dif(xY(j), xC(j)); // and joint j's terms, about p
  return FS(S.a + vec4<f32>(m, m * x), S.b + vec4<f32>(m * u.x * x.x, m * u.x * x.y, m * u.x * x.z, m * u.y * x.x), S.c + vec4<f32>(m * u.y * x.y, m * u.y * x.z, m * u.z * x.x, m * u.z * x.y), S.d + vec4<f32>(m * u.z * x.z, m * u), S.e + vec4<f32>(m * x.x * x.x, m * x.y * x.y, m * x.z * x.z, m * x.x * x.y), S.f + vec4<f32>(m * x.x * x.z, m * x.y * x.z, 0.0, 0.0)); }
fn fitS(S: FS, r: u32, p: X2) { // the fit of the part whose least joint is r, from its sums about p
  let M = S.a.x; let c0 = S.a.yzw / M; let cu = S.d.yzw / M; let cx = c0 + dif(p, xY(r)); let cy = cx + cu; // cx, cy: from the prediction of its least joint (fitC)
  let X = mat3x3<f32>(vec3<f32>(S.e.x, S.e.w, S.f.x), vec3<f32>(S.e.w, S.e.y, S.f.y), vec3<f32>(S.f.x, S.f.y, S.e.z)) - M * outer(c0, c0) + (LEAN * M) * I3;
  let U = mat3x3<f32>(vec3<f32>(S.b.x, S.b.w, S.c.z), vec3<f32>(S.b.y, S.c.x, S.c.w), vec3<f32>(S.b.z, S.c.y, S.d.x)) - M * outer(cu, c0);
  let o = yfit(r); yb[o] = vec4<f32>(cx, 0.0); yb[o + 1u] = vec4<f32>(cy, 0.0); yb[o + 2u] = horn(X, U); // a lone joint, or joints on one line: more than one turn fits as well, and LEAN takes the least one
}
const SPAN: u32 = 48u; // build 373: the joints of a part that lie within so many places of its least one are one thread's work, and those of a wider part the whole workgroup's
@compute @workgroup_size(64) fn fitP(@builtin(local_invocation_index) li: u32, @builtin(workgroup_id) wg: vec3<u32>) { // a part's own fit (build 138; test/cpu_step.js's fitCarry): the sums of each piece that is not the plane, fitA's terms about the place of its least joint, and fitB's fit for them. A piece's joints lie at or after its least joint.
  // (build 239: about the place of its least joint, so a lone joint's sums are exactly zero. About its prediction they were the rounding's, and it got any turn.) Build 152: a part that left has no fit. Up to build 372 the thread of its least joint read all joints of the frame, one after the other, twice in each step in which a part had broken off
  let r = 64u * wg.x + li; let n = D.s.x; var past = 0u; if (r < n && pcs[r] == r && r != pcs[3u * n] && !gone(r)) { let l = atomicLoad(&lst[r]); past = select(D.k.x, min(l, D.k.x), l > 0u); }
  let wide = past > r + SPAN; let Z = vec4<f32>(0.0);
  if (past > r && !wide) { let p = xC(r); var S1 = FS(Z, Z, Z, Z, Z, Z); for (var j = r; j < past; j++) { if (pcs[j] == r) { S1 = fitT(S1, j, p); } } fitS(S1, r, p); }
  var lm = umask(li, wide);
  loop {
    let t = nextLabel(&lm); if (t == 64u) { break; } let L = 64u * wg.x + t; let p = xC(L); var S1 = FS(Z, Z, Z, Z, Z, Z);
    for (var j = li; j < D.k.x; j += 64u) { if (pcs[j] == L) { S1 = fitT(S1, j, p); } }
    wa[li] = S1.a; wb[li] = S1.b; wc[li] = S1.c; wd[li] = S1.d; wk[li] = S1.e; wk[64u + li] = S1.f;
    workgroupBarrier();
    for (var s = 32u; s > 0u; s = s >> 1u) {
      if (li < s) { wa[li] += wa[li + s]; wb[li] += wb[li + s]; wc[li] += wc[li + s]; wd[li] += wd[li + s]; wk[li] += wk[li + s]; wk[64u + li] += wk[64u + li + s]; }
      workgroupBarrier();
    }
    if (li == 0u) { fitS(FS(wa[0], wb[0], wc[0], wd[0], wk[0], wk[64]), L, p); }
    workgroupBarrier();
  }
}
@compute @workgroup_size(64) fn fitC(@builtin(global_invocation_id) gi: vec3<u32>) { // each joint's own carry (build 138): a part's joint takes the move that its part's fit gives its place, and that fit's turn
  let j = gi.x; let n = D.s.x;
  if (j >= n) { return; }
  let r = pcs[j]; let o = ycar(j);
  if (gone(j)) { yb[o] = vec4<f32>(0.0, 0.0, 0.0, 1.0); yb[o + 1u] = vec4<f32>(0.0, 0.0, 0.0, 1.0); return; } // build 152: a joint of a part that left: its own carry is no move and no turn
  if (r == pcs[3u * n]) { yb[o] = vec4<f32>(0.0); yb[o + 1u] = vec4<f32>(0.0, 0.0, 0.0, 1.0); return; } // a joint of the plane: the plane's fit, in ctl
  let cx = yb[yfit(r)].xyz; let cy = yb[yfit(r) + 1u].xyz; let q = yb[yfit(r) + 2u];
  yb[o] = vec4<f32>(cy - cx + qmoved(q, dif(xC(j), xY(r)) - cx), 1.0); yb[o + 1u] = q;
}
fn fref() -> u32 { return u32(ctl[0].w); } // the joint whose prediction the plane's fit runs about: the plane's least joint (fitB)
fn carried(x: X2) -> vec3<f32> { // the move that carries the place x with the plane's fit in ctl: cy + R (x - cx) - x
  let v = dif(x, xY(fref())) - ctl[0].xyz;
  return ctl[1].xyz - ctl[0].xyz + qmoved(ctl[2], v);
}
fn ownFit(j: u32) -> bool { return yb[ycar(j)].w > 0.5; } // joint j is of a part that broke off, with its own fit (fitC)
fn startD(j: u32, b: f32) -> vec3<f32> { // the start's place of joint j at b, as a move from its place: on the line from the shape carried rigidly toward y, to y. Each piece is carried by its own fit (build 138)
  let x = xP(j); let cr = yb[ycar(j)]; let r = select(carried(x), cr.xyz, cr.w > 0.5);
  return r + b * (dif(xY(j), x) - r);
}
fn startQ(j: u32, b: f32) -> vec4<f32> {
  let qr = normalize(qmul(select(ctl[2], yb[ycar(j) + 1u], yb[ycar(j)].w > 0.5), trn[2u * j]));
  return normalize(qmul(qexp(b * qlog(qy[j], qr)), qr));
}
struct SJ { r: vec3<f32>, y: vec3<f32>, q: vec4<f32>, w: vec3<f32> } // build 373: what startD and startQ need of a joint at every b: its carried move, its way to y less that, its carried turn, and the turn from there to its prediction
fn startJ(j: u32) -> SJ { let x = xP(j); let cr = yb[ycar(j)]; let own = cr.w > 0.5; let r = select(carried(x), cr.xyz, own); let qr = normalize(qmul(select(ctl[2], yb[ycar(j) + 1u], own), trn[2u * j])); return SJ(r, dif(xY(j), x) - r, qr, qlog(qy[j], qr)); }
fn atD(J: SJ, b: f32) -> vec3<f32> { return J.r + b * J.y; } // startD at b
fn atQ(J: SJ, b: f32) -> vec4<f32> { return normalize(qmul(qexp(b * J.w), J.q)); } // startQ at b
@compute @workgroup_size(64) fn startG(@builtin(local_invocation_index) li: u32, @builtin(workgroup_id) wg: vec3<u32>) { // G at the start's D.a.y points (evenly spaced, at most 7), and the rounding's spread in slot 7: each thread one link and one joint's inertia
  let fl = uflags(li); if (rolls(fl)) { return; }
  let t = wg.x * 64u + li; let hh = hstep();
  var a = vec4<f32>(0.0); var b = vec4<f32>(0.0); var a2 = vec4<f32>(0.0); var b2 = vec4<f32>(0.0); // build 208 (test/cpu_step.js's step): the plane's sums, and (a2, b2) those of what broke off: each takes its own point, as they share no link and no contact
  if (t < nLk()) {
    let k = lkAt(t); let lk = lnk[k]; let d0 = dif(xP(lk.y), xP(lk.x));
    let pt = hasPoint(k); let Ji = startJ(lk.x); let Jj = startJ(lk.y);
    for (var p = 0u; p < D.a.y; p++) {
      let bb = f32(p) / f32(D.a.y - 1u); let si = atD(Ji, bb); let sj = atD(Jj, bb);
      var E = linkE(k, d0 + sj - si, atQ(Ji, bb), atQ(Jj, bb));
      if (pt) { E += pointT(k, si, sj).E; }
      if (p < 4u) { a[p] += E; } else { b[p - 4u] += E; }
    }
    b.w += noise(k, d0 + atD(Jj, 1.0) - atD(Ji, 1.0));
    if (pt) { let si = atD(Ji, 1.0); let sj = atD(Jj, 1.0); let T = pointT(k, si, sj); let u = 1.19209290e-7 * max(length(si), length(sj)); b.w += dot(T.g, T.g) * u * u; } // a contact's push times an ulp of its point's move
    if (ownFit(lk.x)) { a2 = a; b2 = b; a = vec4<f32>(0.0); b = vec4<f32>(0.0); }
  }
  if (t < D.k.x) {
    let mi = 0.5 / (pos[2u * t].w * hh * hh); let dx = dif(xP(t), xY(t)); let np = nplanes(t); var c = vec4<f32>(0.0); var d = vec4<f32>(0.0); let Jt = startJ(t); let Ca = airC(t); let xh = airD(t);
    for (var p = 0u; p < D.a.y; p++) {
      let sd = atD(Jt, f32(p) / f32(D.a.y - 1u)); let dy = dx + sd; let da = dy - xh; var E = mi * dot(dy, dy) + (0.5 / hh) * dot(da, Ca * da); // (airE)
      if (np > 0u) { E += planesE(t, sd); }
      if (p < 4u) { c[p] = E; } else { d[p - 4u] = E; }
    }
    for (var p = 0u; p < np; p++) { let sd = atD(Jt, 1.0); let T = planeT(t, p, sd); let u = 1.19209290e-7 * length(sd); d.w += dot(T.g, T.g) * u * u; }
    if (ownFit(t)) { a2 += c; b2 += d; } else { a += c; b += d; }
  }
  wa[li] = a; wb[li] = b; wc[li] = a2; wd[li] = b2;
  workgroupBarrier();
  for (var s = 32u; s > 0u; s = s >> 1u) {
    if (li < s) { wa[li] += wa[li + s]; wb[li] += wb[li + s]; wc[li] += wc[li + s]; wd[li] += wd[li + s]; }
    workgroupBarrier();
  }
  if (li == 0u) { part[wg.x * 4u] = wa[0]; part[wg.x * 4u + 1u] = wb[0]; part[wg.x * 4u + 2u] = wc[0]; part[wg.x * 4u + 3u] = wd[0]; }
}
@compute @workgroup_size(64) fn startW(@builtin(global_invocation_id) gi: vec3<u32>) { // the start: each joint at the chosen point
  let j = gi.x;
  if (j >= D.s.x) { return; }
  let b = select(select(ctl[3].x, ctl[17].y, ownFit(j)), 0.0, flies() || rolls(flags())); let x = mov(xP(j), startD(j, b)); // build 208: what broke off at its own point. Build 247: a step that flies free starts at the carried shape
  xc[2u * j] = vec4<f32>(x.h, pos[2u * j].w); xc[2u * j + 1u] = vec4<f32>(x.l, 0.0); qc[j] = startQ(j, b);
}

@compute @workgroup_size(64) fn pick(@builtin(local_invocation_index) li: u32) { // the sums of startG (D.a.y points): the start's least G (the first, in order). Builds 187 and 188: the coarse correction and the end's
  // rigid correction pick their lengths in pickP, a piece at a time
  if (rolls(uflags(li))) { return; }
  let nw = (max(nLk(), D.k.x) + 63u) / 64u;
  var a = vec4<f32>(0.0); var b = vec4<f32>(0.0); var a2 = vec4<f32>(0.0); var b2 = vec4<f32>(0.0);
  for (var w = li; w < nw; w += 64u) { a += part[w * 4u]; b += part[w * 4u + 1u]; a2 += part[w * 4u + 2u]; b2 += part[w * 4u + 3u]; }
  wa[li] = a; wb[li] = b; wc[li] = a2; wd[li] = b2;
  workgroupBarrier();
  for (var s = 32u; s > 0u; s = s >> 1u) {
    if (li < s) { wa[li] += wa[li + s]; wb[li] += wb[li + s]; wc[li] += wc[li + s]; wd[li] += wd[li + s]; }
    workgroupBarrier();
  }
  if (li == 0u) { // build 208: the plane's point into ctl[3].x with its sums in ctl[4] and ctl[5], the point of what broke off into ctl[17].y with its sums in ctl[16] and ctl[17]
    var c = ctl[3]; c.x = leastAt(wa[0], wb[0]); ctl[3] = c; ctl[4] = wa[0]; ctl[5] = wb[0]; ctl[16] = wc[0]; ctl[17] = vec4<f32>(wd[0].x, leastAt(wc[0], wd[0]), wd[0].zw);
  }
}
fn leastAt(a: vec4<f32>, b: vec4<f32>) -> f32 { // the point of the least G of the start's D.a.y sums (a, b; the last word: the rounding's spread), and among the ties the point nearest y (the free motion)
  var G = array<f32, 8>(a.x, a.y, a.z, a.w, b.x, b.y, b.z, b.w);
  let tie = 2.0 * sqrt(G[7]); // two of the f32 rounding's spreads: values closer than this are a tie
  var low = G[0]; for (var p = 1u; p < D.a.y; p++) { low = min(low, G[p]); }
  var best = 0u; for (var p = 0u; p < D.a.y; p++) { if (G[p] <= low + tie) { best = p; } }
  return f32(best) / f32(D.a.y - 1u);
}
fn stamp() -> f32 { return f32((S.n.z & 0xffffu) + 1u); } // build 255: the step's own number for ctl[18], from 1 on
@compute @workgroup_size(64) fn lineW(@builtin(global_invocation_id) gi: vec3<u32>) { // a correction at each piece's chosen length
  if (spared()) { return; } // (its correction is that of the round before)
  let j = gi.x;
  if (j >= D.s.x) { return; }
  var al = 0.0; // build 188: each joint at its piece's own length (pickP's), in a round's line (D.a.x 1) and in the end's rigid correction's (D.a.x 2: in a slot that touches and does not hold); a gone joint none
  if (!gone(j) && (D.a.x == 1u || (flags() & (F_TOUCH | F_HOLD)) == F_TOUCH)) { if (D.a.x == 1u && (flies() || rolls(flags()))) { al = 1.0; } else { al = pcf[pfG(pcs[j]) + 2u].x; } } // (build 247: a step that flies free takes the whole of its correction)
  if (D.a.x == 1u && dz[2u * j].w > 0.5) { ctl[18] = vec4<f32>(stamp()); } // build 255: this step threw a correction away (blkZ)
  if (al > 0.0) { let x = mov(xC(j), al * dz[2u * j].xyz); xc[2u * j] = vec4<f32>(x.h, xc[2u * j].w); xc[2u * j + 1u] = vec4<f32>(x.l, 0.0); qc[j] = normalize(qmul(qexp(al * dz[2u * j + 1u].xyz), qc[j])); }
}

fn linkD(k: u32, end: u32, d: vec3<f32>, dx: vec3<f32>, dq: vec4<f32>, qJ: vec4<f32>, qO: vec4<f32>) -> f32 { // build 196: link k's energy change (linkE's terms) when its joint (at end 0: i, 1: j) moves by dx and turns by dq,
  // from qJ to dq qJ; d = x_j - x_i. Each term's change comes from the step itself, so it keeps the step's own precision. Two linkE totals each hold the rounding of the stretch and of the turns (f32: about an ulp of the
  // length, and of a turn), and their difference hid a step near the joint's rest: the sweep's tries then failed at random (the software GPU's count at build 196: 2.7 passes a workgroup in the cruise and 3.1 at home, where one pass is enough)
  let lk = lnk[k]; let br = brk(k);
  if ((br & B_SNAP) != 0u) { return 0.0; } // a snapped stick holds nothing
  let u = select(-dx, dx, end == 1u); let dn = d + u; let l = length(d); let ln = length(dn);
  let du = dot(u, d + dn) / (l + ln); // the length's change, without the cancellation
  let dl = l - bitcast<f32>(lk.z); let dm = dl + du; let ka = kAx(k, dl); let kn = kAx(k, dm); // the stretch before the step and after it
  var dE = select(0.5 * (kn * dm * dm - ka * dl * dl), 0.5 * ka * du * (dl + dm), ka == kn) + tackD(k, dl, dm, du);
  if (lk.w == 0u) {
    let le = lne[3u * k]; let gf = glueF(); let s = lever(br, l); let sn = lever(br, ln); let e = d / s; let de = (u - (dot(u, d + dn) / (s + sn)) * e) / sn; // the stick's direction, and its change
    let bJ = select(B_I, B_J, end == 1u); let bO = select(B_J, B_I, end == 1u);
    let gvJ = qrot(qJ, lne[3u * k + 1u + end].xyz); let rJ = gvJ - e; let sJ = qmoved(dq, gvJ) - de; let rO = qrot(qO, lne[3u * k + 2u - end].xyz) - e;
    dE += 0.5 * D.c.x * gf * (endD(br, bJ, rJ, sJ) + endD(br, bO, rO, -de)); // each glued end's bend: the joint's rJ changes by sJ, the other's rO by -de
    var qi = qO; var qj = qJ; var dq1 = vec4<f32>(dq.xyz, -dot(dq.xyz, dq.xyz) / (1.0 + dq.w)); // dq - 1, without the cancellation
    if (end == 0u) { qi = qJ; qj = qO; dq1 = vec4<f32>(-dq.xyz, dq1.w); } // conj(dq) - 1 at end i
    let q0 = qmul(qconj(qi), qj); let sg = select(1.0, -1.0, q0.w < 0.0); let qr = sg * q0; let dr = sg * qmul(qmul(qconj(qi), dq1), qj); // the turn of q_j against q_i (w >= 0), and its change
    let a = dot(qr.xyz, le.xyz); let da = dot(dr.xyz, le.xyz);
    let tau = ang2(a, qr.w) - lne[3u * k + 1u].w; let dtau = ang2(da * qr.w - a * dr.w, a * a + qr.w * qr.w + a * da + qr.w * dr.w); // the twist, and its change: the angle from the old turn to the new
    if ((br & (B_I | B_J)) == 0u) { dE += 0.5 * D.c.y * gf * dtau * (2.0 * tau + dtau); } // the twist needs both ends glued
  }
  return dE;
}
fn packJ(S: J6, e: f32, li: u32) { // a lane's share of its joint's sums, in 7 parts of wk (A and C are symmetric)
  wk[li] = vec4<f32>(S.g1, e); wk[64u + li] = vec4<f32>(S.g2, S.A[0].x);
  wk[128u + li] = vec4<f32>(S.A[1].y, S.A[2].z, S.A[1].x, S.A[2].x); wk[192u + li] = vec4<f32>(S.A[2].y, S.C[0].x, S.C[1].y, S.C[2].z);
  wk[256u + li] = vec4<f32>(S.C[1].x, S.C[2].x, S.C[2].y, S.B[0].x); wk[320u + li] = vec4<f32>(S.B[0].y, S.B[0].z, S.B[1].x, S.B[1].y);
  wk[384u + li] = vec4<f32>(S.B[1].z, S.B[2].x, S.B[2].y, S.B[2].z);
}
@compute @workgroup_size(64) fn sweep(@builtin(local_invocation_index) li: u32, @builtin(workgroup_id) wg: vec3<u32>) { // one color: whole joints packed in a workgroup, a lane a link. Each joint's lanes add their shares up, its first lane takes the Newton step on the joint's six unknowns, and keeps the longest of the lengths 1, 1/2, 1/4 and the fourth (the first D.a.z) that does not raise the joint's energy (build 196: its change, from the step itself)
  if (spare(li)) { return; }
  let L = swl[(D.a.x + wg.x) * 64u + li]; let J = L.x; let lead = L.y; let m = L.z & 255u; let live = m > 0u; let k = (L.w & LINK) >> 1u; let end = L.w & 1u; // build 373: a lane's own link stands in its last word (grad's laneOf). Up to build 372 it came by two more reads, one after the other, and once more in each try
  let has = live && L.w != NONE && !past(k); let lk = lnk[k]; let O = select(lk.y, lk.x, end == 1u);
  let hh = hstep();
  let Z = mat3x3<f32>(vec3<f32>(0.0), vec3<f32>(0.0), vec3<f32>(0.0));
  var S6 = J6(vec3<f32>(0.0), vec3<f32>(0.0), Z, Z, Z);
  var q = vec4<f32>(0.0, 0.0, 0.0, 1.0); var pts = 0.0; // pts: 1 when the lane's stick touches at a point
  if (live) {
    q = qc[J];
    if (has) { addLink(k, end, stickC(k), q, qc[O], &S6); if (hasPoint(k)) { pts = 1.0; addPoint(k, end, &S6); } } // build 196: the joint's energy here no more (the tries take its change, lenD)
    if (li == lead) { addPlanes(J, &S6); } // the joint's own planes, once
  }
  if (STUDY == 1u) { // build 195: the study's end after the lanes' links. The sum keeps every number of the share, so that the shader keeps all their work
    let u = dot(S6.g1 + S6.g2 + S6.A[0] + S6.A[1] + S6.A[2] + S6.B[0] + S6.B[1] + S6.B[2] + S6.C[0] + S6.C[1] + S6.C[2], vec3<f32>(1.0));
    if (live && u == 1.0e30) { xc[2u * J].w = u; }
    return;
  }
  // build 392: the lanes' shares in packJ's 7 parts (A and C are symmetric; part 0's w: the joint's points, for kinkLen) add up in a tree (wt)
  let lw = live && li == lead; let o = li - lead; let most = swl[(D.a.x + wg.x) * 64u].z >> 8u;
  var p0 = vec4<f32>(S6.g1, pts); var p1 = vec4<f32>(S6.g2, S6.A[0].x); var p2 = vec4<f32>(S6.A[1].y, S6.A[2].z, S6.A[1].x, S6.A[2].x); var p3 = vec4<f32>(S6.A[2].y, S6.C[0].x, S6.C[1].y, S6.C[2].z); var p4 = vec4<f32>(S6.C[1].x, S6.C[2].x, S6.C[2].y, S6.B[0].x); var p5 = vec4<f32>(S6.B[0].y, S6.B[0].z, S6.B[1].x, S6.B[1].y); var p6 = vec4<f32>(S6.B[1].z, S6.B[2].x, S6.B[2].y, S6.B[2].z);
  for (var s = 1u; s < most; s *= 2u) { let at = o & (2u * s - 1u);
    if (at == s) { let g = &wt[li]; (*g)[0] = p0; (*g)[1] = p1; (*g)[2] = p2; (*g)[3] = p3; (*g)[4] = p4; (*g)[5] = p5; (*g)[6] = p6; }
    workgroupBarrier();
    if (at == 0u && o + s < m) { let g = &wt[li + s]; p0 += (*g)[0]; p1 += (*g)[1]; p2 += (*g)[2]; p3 += (*g)[3]; p4 += (*g)[4]; p5 += (*g)[5]; p6 += (*g)[6]; }
  }
  if (lw) { // the joint's block with its inertia and the whisker on its turn; its step goes in its first lane's parts 0 and 1
    let dy = dif(xC(J), xY(J)); let w = xc[2u * J].w; let mi = 1.0 / (w * hh * hh);
    var T = J6(p0.xyz, p1.xyz, mat3x3<f32>(vec3<f32>(p1.w, p2.z, p2.w), vec3<f32>(p2.z, p2.x, p3.x), vec3<f32>(p2.w, p3.x, p2.y)),
      mat3x3<f32>(vec3<f32>(p4.w, p5.x, p5.y), vec3<f32>(p5.z, p5.w, p6.x), vec3<f32>(p6.y, p6.z, p6.w)),
      mat3x3<f32>(vec3<f32>(p3.y, p4.x, p4.y), vec3<f32>(p4.x, p3.z, p4.z), vec3<f32>(p4.y, p4.z, p3.w)));
    let Ca = (1.0 / hh) * airC(J); // the air's damping block (build 131): its gradient C (x - xh) / hh and its block C / hh
    T.g1 += mi * dy + Ca * (dy - airD(J)); T.A += mi * I3 + Ca; T.C += D.c.z * I3;
    let st = solveJ(T);
    wt[li][0] = vec4<f32>(st[0], 0.0); wt[li][1] = vec4<f32>(st[1], kinkLen(J, st[0], p0.w > 0.5)); // build 179: the fourth length in part 1's w (build 196: part 0's w free)
  }
  workgroupBarrier();
  if (STUDY == 2u) { if (lw && dot(wt[li][0] + wt[li][1], vec4<f32>(1.0)) == 1.0e30) { xc[2u * J].w = 0.0; } return; } // build 195: the study's end after the joints' steps
  var open = live; // build 193: the lane's joint takes no length yet
  for (var p = 0u; p < D.a.z; p++) { // build 193: the step's lengths one at a time (1, 1/2, 1/4, then the fourth), a pass each, until each joint of the workgroup takes one or has tried them all.
    // In free flight the first length takes in nearly every try (the CPU step: 648718 of 648720), so a sweep runs one pass, where it worked out all four lengths before. The sums keep their order
    var e1 = 0.0;
    if (open) { e1 = lenD(J, k, end, O, has, lenOf(p, wt[lead][1].w), wt[lead][0].xyz, wt[lead][1].xyz, q, li == lead, pts > 0.5); } // the lane's link at the pass's length
    for (var s = 1u; s < most; s *= 2u) { let at = o & (2u * s - 1u); if (at == s) { wt[li][0].x = e1; } workgroupBarrier(); if (at == 0u && o + s < m) { e1 += wt[li + s][0].x; } } // (in a tree. The first lane gives nothing, so its step stays in its place)
    if (open && li == lead) { if (pickAt(J, li, hh, q, lenOf(p, wt[li][1].w), e1)) { wt[li][1].w = -1.0; } else { atomicAdd(&wopen, 1u); } } // build 194: part 1's w below 0 when the joint is done
    workgroupBarrier();
    if (open) { open = wt[lead][1].w >= 0.0; }
    if (li == 0u) { wflag = atomicExchange(&wopen, 0u); }
    if (workgroupUniformLoad(&wflag) == 0u) { break; } // no joint of the workgroup waits for another length
  }
}
fn lenOf(p: u32, a4: f32) -> f32 { return select(select(select(a4, 0.25, p == 2u), 0.5, p == 1u), 1.0, p == 0u); } // build 193: the step's length in pass p: 1, 1/2, 1/4, then the fourth (build 179)
fn lenD(J: u32, k: u32, end: u32, O: u32, has: bool, al: f32, dx0: vec3<f32>, dt: vec3<f32>, q: vec4<f32>, lead: bool, pts: bool) -> f32 { // build 196 (build 193's lenE): a lane's share of joint J's energy change at the length al of its step (dx0, dt):
  // its link k (has: when it has one), the term's change from the step itself (linkD), its stick's point, and at the joint's first lane its planes (these two each as two totals: a contact's own rounding, for now)
  let dx = al * dx0; let dq = qexp(al * dt);
  var E = 0.0;
  if (has) { E += linkD(k, end, stickC(k), dx, dq, q, qc[O]); if (pts) { E += pointAt(k, end, dx) - pointAt(k, end, vec3<f32>(0.0)); } }
  if (lead && nplanes(J) > 0u) { let P = movC(J); E += planesE(J, P + dx) - planesE(J, P); }
  return E;
}
fn pickAt(J: u32, li: u32, hh: f32, q: vec4<f32>, al: f32, e1: f32) -> bool { // build 193 (build 192's pickLen at one length): joint J's first lane: true when its energy at the length al of its step (dx, dt in wt's
  // parts 0 and 1) does not rise (build 196: its change, from the step itself): its lanes' sum e1, its inertia's and its air's; then the step at al goes into the solve's place and turn
  var E = e1;
  let dx = wt[li][0].xyz; let dt = wt[li][1].xyz;
  let x = xC(J); let dy = dif(x, xY(J)); let c = 0.5 / (xc[2u * J].w * hh * hh);
  let s = al * dx;
  E += c * dot(s, 2.0 * dy + s) + airDE(J, dy, s, hh); // build 196: the inertia's change and the air's, from the step itself
  if (!(E <= 0.0)) { return false; } // build 196: no rise (the change, where build 195 held two totals)
  if (al > 0.0) { let xn = mov(x, al * dx); xc[2u * J] = vec4<f32>(xn.h, xc[2u * J].w); xc[2u * J + 1u] = vec4<f32>(xn.l, 0.0); qc[J] = normalize(qmul(qexp(al * dt), q)); }
  return true;
}
fn kinkOf(u0: vec3<f32>, t0: vec3<f32>, n: vec3<f32>, fr: vec4<f32>) -> f32 { // build 179 (test/cpu_step.js's kinkOf): a contact that slides (its move u0 from the slot's start, sideways on the normal n, at least eps), under a step t0
  // of its point: the length of the step at which its slide comes nearest to none, where its friction's energy turns. A wheel's two ways each on their own. 1e30 when it does not slide, or the step takes it farther
  let eps = Wd.t.y * slotDt(); let u = u0 - dot(u0, n) * n; let t = t0 - dot(t0, n) * n; var a = 1e30;
  if (fr.x != fr.y && (fr.z != 0.0 || fr.w != 0.0)) {
    let tb = tangents(n); let fa = fr.z * tb[0] + fr.w * tb[1]; let sa = cross(n, fa); let ua = dot(u, fa); let ta = dot(t, fa); let uc = dot(u, sa); let tc = dot(t, sa);
    if (abs(ua) >= eps && ua * ta < 0.0) { a = min(a, -ua / ta); }
    if (abs(uc) >= eps && uc * tc < 0.0) { a = min(a, -uc / tc); }
    return a;
  }
  let ut = dot(u, t); let tt = dot(t, t);
  if (dot(u, u) < eps * eps || !(ut < 0.0) || !(tt > 0.0)) { return a; }
  return -ut / tt;
}
fn kinkLen(J: u32, dx: vec3<f32>, pts: bool) -> f32 { // (pts, build 373: a stick of the joint touches at a point. Up to build 372 one lane read through all links of every joint for it, one after the other, in each color of each sweep) build 179 (test/cpu_step.js's kinkLen): the fourth length of joint J's step dx: where the first of its contacts' slides turns, when that comes before a quarter of the step, else an eighth.
  // Along a slide the friction is a steady force with no stiffness in its own block, so Newton's step runs far past the slide's turn where the friction is strong against the joint's inertia (build 178's
  // nosedive: a 35 mg joint pressed with some 200 N stepped some 33 m past it, and stood where it was). Its planes, and its sticks' points (its share of the step, by the point's weight on it)
  let np = nplanes(J); if (np == 0u && !pts) { return 0.125; } var a = 1e30; let P = movC(J);
  for (var p = 0u; p < np; p++) { let c = yb[yp(J) + 1u + 2u * p]; a = min(a, kinkOf(P, dx, c.xyz, planeFr(J, p))); }
  for (var e = select(inc[J + 1u], inc[J], pts); e < inc[J + 1u]; e++) {
    let k = inc[e] >> 1u; if (!hasPoint(k)) { continue; }
    let lk = lnk[k]; let t = yb[ys(k) + 2u].x; a = min(a, kinkOf((1.0 - t) * movC(lk.x) + t * movC(lk.y), pointW(k, inc[e] & 1u) * dx, yb[ys(k)].xyz, frameFr()));
  }
  return select(0.125, a, a < 0.25);
}

// Build 373: the kernels that add something up over the links of each joint take a lane a link, as the sweep does (particle/engine.js's gather; the workgroups after the sweep's in swl, from D.a.y on). Up to build 372 a joint's thread took its links one after the other, up to 21, and each waits for memory some three times: 0.2 ms a run of grad on the phone
const LINK: u32 = 0xffffffu; const HOLDS: u32 = 0x40000000u; // a lane's last word: the link's entry (inc), and a bit when it is a glued stick that is no wire of the gear (glueJ)
fn laneOf(wg: u32, li: u32) -> vec4<u32> { let T = swl[(D.a.y + wg) * 64u + li]; return vec4<u32>(T.x, T.y, T.z & 255u, T.w); } // (the joint, its first lane, its lanes, the last word; no lanes: idle, no last word: a joint with no link)
fn mostOf(wg: u32) -> u32 { return swl[(D.a.y + wg) * 64u].z >> 8u; } // the most lanes of one joint in the workgroup, for the sums' turns (wt)
@compute @workgroup_size(64) fn grad(@builtin(local_invocation_index) li: u32, @builtin(workgroup_id) wg: vec3<u32>) { // the step's gradient at each joint
  if (spare(li)) { return; }
  if (D.a.x == 2u) { if ((uflags(li) & F_TOUCH) == 0u) { return; } } // D.a.x 2: for the end's rigid correction, which only a slot that touches takes
  let T = laneOf(wg.x, li); let J = T.x; let live = T.z > 0u; let Z = mat3x3<f32>(vec3<f32>(0.0), vec3<f32>(0.0), vec3<f32>(0.0)); var S6 = J6(vec3<f32>(0.0), vec3<f32>(0.0), Z, Z, Z); var pts = 0.0; // pts: how many of the joint's sticks touch at a point, for blkD
  if (live && T.w != NONE) { let k = (T.w & LINK) >> 1u; if (!past(k)) { let end = T.w & 1u; let lk = lnk[k]; addLink(k, end, stickC(k), qc[J], qc[select(lk.y, lk.x, end == 1u)], &S6); if (hasPoint(k)) { pts = 1.0; addPoint(k, end, &S6); } } }
  let o = li - T.y; let most = mostOf(wg.x); var p0 = vec4<f32>(S6.g1, pts); var p1 = vec4<f32>(S6.g2, 0.0);
  for (var s = 1u; s < most; s *= 2u) { let at = o & (2u * s - 1u); if (at == s) { wsw[li] = p0; wsw[64u + li] = p1; } workgroupBarrier(); if (at == 0u && o + s < T.z) { p0 += wsw[li + s]; p1 += wsw[64u + li + s]; } } // (in a tree: wt)
  if (!live || o != 0u) { return; }
  S6.g1 = p0.xyz; S6.g2 = p1.xyz; pts = p0.w; addPlanes(J, &S6); // the joint's first lane has them all, then its planes
  let hh = hstep(); let mi = 1.0 / (xc[2u * J].w * hh * hh); let dy = dif(xC(J), xY(J));
  grd[2u * J] = vec4<f32>(S6.g1 + mi * dy + (1.0 / hh) * (airC(J) * (dy - airD(J))), pts); grd[2u * J + 1u] = vec4<f32>(S6.g2, 0.0);
}

fn rowPt(r: u32, R: mat3x3<f32>, cx: vec3<f32>) -> array<vec4<f32>, 3> { // contact r on the carried shape: (its point from the carried shape's middle, its height at the slot's start), (normal, stiffness), (its carried move, 1 when it is a contact),
  // r runs over every joint's planes (3 a joint), then every stick's point
  let n = D.s.x;
  if (r < 3u * n) {
    let j = r / 3u; let p = r - 3u * j;
    if (p >= nplanes(j) || !onPlane(j)) { return array<vec4<f32>, 3>(vec4<f32>(0.0), vec4<f32>(0.0), vec4<f32>(0.0)); } // build 138: the plane's own contacts. A part that touches has no rigid stop of its own yet
    let a = yb[yp(j) + 1u + 2u * p];
    return array<vec4<f32>, 3>(vec4<f32>(R * (dif(xP(j), xY(fref())) - cx), a.w), vec4<f32>(a.xyz, yb[yp(j) + 2u + 2u * p].w), vec4<f32>(carried(xP(j)), 1.0));
  }
  let k = r - 3u * n;
  if (!hasPoint(k) || !onPlane(lnk[k].x)) { return array<vec4<f32>, 3>(vec4<f32>(0.0), vec4<f32>(0.0), vec4<f32>(0.0)); }
  let lk = lnk[k]; let t = yb[ys(k) + 2u].x; let a = yb[ys(k)];
  let mv = (1.0 - t) * carried(xP(lk.x)) + t * carried(xP(lk.y));
  return array<vec4<f32>, 3>(vec4<f32>(R * ((1.0 - t) * dif(xP(lk.x), xY(fref())) + t * dif(xP(lk.y), xY(fref())) - cx), a.w), vec4<f32>(a.xyz, yb[ys(k) + 1u].w), vec4<f32>(mv, 1.0));
}
fn rowFr(r: u32) -> vec4<f32> { if (r < 3u * D.s.x) { let j = r / 3u; return planeFr(j, r - 3u * j); } return frameFr(); } // build 176: contact r's friction (rowPt's order): a joint's plane's, or the frame's at a stick's point
var<workgroup> wv: array<vec4<f32>, 2>;
@compute @workgroup_size(64) fn rstop(@builtin(local_invocation_index) li: u32) { // the start's rigid stop (test/cpu_step.js's rigidStop): the plane's carried shape moved as a rigid body to the least G over rigid moves, the inertia's pull back
  // and each contact's push and friction (tterm, as in G), by 8 Newton steps on the move's 6 unknowns (a shift and a turn about the carried shape's middle), the friction's secant stiffness in the matrix; the move joins the fit in ctl
  if ((uflags(li) & F_TOUCH) == 0u) { return; }
  let hh = hstep(); let R = qmat(ctl[2]); let cx = ctl[0].xyz; let cy = ctl[1].xyz; let M = ctl[8].w;
  let Ix = mat3x3<f32>(ctl[8].xyz, ctl[9].xyz, ctl[10].xyz); let Ic = R * Ix * transpose(R);
  let nr = u32(yb[ycl()].x + 0.5); let Z = mat3x3<f32>(vec3<f32>(0.0), vec3<f32>(0.0), vec3<f32>(0.0)); // nr: the slot's contacts (tdecide's list): each lane takes every 64th
  if (li == 0u) { wv[0] = vec4<f32>(0.0); wv[1] = vec4<f32>(0.0); }
  workgroupBarrier();
  for (var it = 0u; it < 8u; it++) {
    let wt = wv[0].xyz; let wr = wv[1].xyz; var S6 = J6(vec3<f32>(0.0), vec3<f32>(0.0), Z, Z, Z);
    for (var e = li; e < nr; e += 64u) {
      let r = u32(yb[ycl() + 1u + e].x + 0.5); let c = rowPt(r, R, cx);
      if (c[2].w < 0.5) { continue; }
      let lv = c[0].xyz; let T = tterm(c[2].xyz + wt + cross(wr, lv), c[1].xyz, c[0].w, c[1].w, rowFr(r)); // the point's move since the slot's start: carried, then shifted and turned
      let Mr = mat3x3<f32>(vec3<f32>(0.0, -lv.z, lv.y), vec3<f32>(lv.z, 0.0, -lv.x), vec3<f32>(-lv.y, lv.x, 0.0)); let HM = T.Hs * Mr; // Mr: the point's move for a turn, Mr wr = wr x lv
      S6.g1 += T.g; S6.g2 += cross(lv, T.g); S6.A += T.Hs; S6.B += HM; S6.C += transpose(Mr) * HM;
    }
    packJ(S6, 0.0, li);
    workgroupBarrier();
    for (var s = 32u; s > 0u; s = s >> 1u) {
      if (li < s) { for (var q = 0u; q < 7u; q++) { wk[64u * q + li] += wk[64u * q + li + s]; } }
      workgroupBarrier();
    }
    if (li == 0u) {
      let p0 = wk[0]; let p1 = wk[64]; let p2 = wk[128]; let p3 = wk[192]; let p4 = wk[256]; let p5 = wk[320]; let p6 = wk[384]; let mh = M / (hh * hh);
      var T = J6(p0.xyz + mh * wt, p1.xyz + ((1.0 / (hh * hh)) * Ic) * wr, mat3x3<f32>(vec3<f32>(p1.w, p2.z, p2.w), vec3<f32>(p2.z, p2.x, p3.x), vec3<f32>(p2.w, p3.x, p2.y)) + mh * I3,
        mat3x3<f32>(vec3<f32>(p4.w, p5.x, p5.y), vec3<f32>(p5.z, p5.w, p6.x), vec3<f32>(p6.y, p6.z, p6.w)),
        mat3x3<f32>(vec3<f32>(p3.y, p4.x, p4.y), vec3<f32>(p4.x, p3.z, p4.z), vec3<f32>(p4.y, p4.z, p3.w)) + (1.0 / (hh * hh)) * Ic);
      let st = solveR(T); wv[0] = vec4<f32>(wt + st[0], 0.0); wv[1] = vec4<f32>(wr + st[1], 0.0);
    }
    workgroupBarrier();
  }
  if (li == 0u) { ctl[1] = vec4<f32>(cy + wv[0].xyz, 0.0); ctl[2] = normalize(qmul(qexp(wv[1].xyz), ctl[2])); } // the fit carries the shape and then stops it
}
// Build 183 (Tony's A, 2026-12-17): the end's rigid correction (test/cpu_step.js's rigidEnd). In the whole splat's crumpled plane every coarse correction was refused: the levels' rest stiffness, turned
// by each cell's best fit, no longer matched sticks that the crash had turned within their cells, and its correction stretched them. The sweeps alone move the whole plane too slowly, so each slot
// ended where it began, the plane's weight held by the solve that stopped short, and the friction (mu times the floor's springs) let it slide on for seconds. After the last sweep: grad (the step's
// gradient), rsum (the plane's sums), rsolve (its six rigid unknowns on G, rstop's Newton with the other terms' force), rdz (the move as a correction), and the coarse correction's own line
// (lineG, pick with D.a.x 2, lineW with D.a.x 2: the length in ctl[3].w, its G in ctl[14] and ctl[15]). In a slot that does not touch, or a held one, it moves nothing
// Build 187 (Tony's A, 2026-12-17, 13:36): the correction for each piece (test/cpu_step.js's rigidMove and alongPieces). A piece of two joints or more takes its own shift and turn about its own
// middle, from its own sums and its own contacts, and its own length on its own line: the pieces share no link and no contact, so G is a sum over them. Build 186's nosedive left the nose's
// piece (2.5 g) to slide at 1.4 m/s for 3 s, where its friction stops it in 0.3 s. pcf holds, by each piece's label L (its least joint): its sums (rsum, 4 vec4s from pfS), its move (rsolve,
// 3 vec4s from pfW: the shift and its joints, the turn, the middle from joint L), each link's and each joint's energy along the line (lineP, 2 vec4s each from pfE), and its G along the line
// and its length (pickP, 3 vec4s from pfG). The plane's own also go to ctl (11 to 15, and 3.w), as build 183's. rsum, rsolve and pickP run a workgroup for each joint: L's acts when L is a label
fn pfS(L: u32) -> u32 { return 4u * L; }
fn pfW(L: u32) -> u32 { return 4u * D.s.x + 3u * L; }
fn pfE(t: u32) -> u32 { return 7u * D.s.x + 2u * t; }
fn pfG(L: u32) -> u32 { return 9u * D.s.x + 2u * D.s.z + 3u * L; }
var<workgroup> wlm: array<atomic<u32>, 2>; var<workgroup> wlm2: vec2<u32>; var<workgroup> wjn: u32;
fn uleaders(li: u32, base: u32) -> vec2<u32> { // build 188: the pieces' labels (their least joints, in the step) among the joints base to base + 63, as a mask, the same for the whole workgroup: a workgroup
  // takes each of its labels in turn, so a slot runs n / 64 workgroups, where build 187 ran one for each joint (0.35 ms a step in free flight on the phone)
  let L = base + li; return umask(li, L < D.s.x && pcs[L] == L && !gone(L));
}
fn umask(li: u32, on: bool) -> vec2<u32> { // (build 373) the lanes with on, as a mask, the same for the whole workgroup
  if (li < 2u) { atomicStore(&wlm[li], 0u); }
  workgroupBarrier();
  if (on) { atomicOr(&wlm[li >> 5u], 1u << (li & 31u)); }
  workgroupBarrier();
  if (li == 0u) { wlm2 = vec2<u32>(atomicLoad(&wlm[0]), atomicLoad(&wlm[1])); }
  return workgroupUniformLoad(&wlm2);
}
fn nextLabel(m: ptr<function, vec2<u32>>) -> u32 { // the mask's next label (its place among the 64), and the mask without it; 64 when none is left
  if ((*m).x != 0u) { let t = firstTrailingBit((*m).x); (*m).x = (*m).x & ((*m).x - 1u); return t; }
  if ((*m).y != 0u) { let t = firstTrailingBit((*m).y); (*m).y = (*m).y & ((*m).y - 1u); return 32u + t; }
  return 64u;
}
fn ujoints(li: u32, L: u32) -> f32 { if (li == 0u) { wjn = u32(pcf[pfW(L)].w); } return f32(workgroupUniformLoad(&wjn)); } // piece L's joints (rsum's count), the same for the whole workgroup
fn rowX(r: u32, r0: X2, cx: vec3<f32>, L: u32) -> array<vec4<f32>, 3> { // build 183: contact r on the shape now (xc), as rowPt on the carried shape: (its point from the piece's middle cx, its height at the slot's start),
  // (normal, stiffness), (its move since the slot's start, 1 when it is a contact). r0: the piece's least joint now, the levers' origin. Build 187: piece L's contacts alone
  let n = D.s.x;
  if (r < 3u * n) {
    let j = r / 3u; let p = r - 3u * j;
    if (p >= nplanes(j) || pcs[j] != L) { return array<vec4<f32>, 3>(vec4<f32>(0.0), vec4<f32>(0.0), vec4<f32>(0.0)); }
    let a = yb[yp(j) + 1u + 2u * p];
    return array<vec4<f32>, 3>(vec4<f32>(dif(xC(j), r0) - cx, a.w), vec4<f32>(a.xyz, yb[yp(j) + 2u + 2u * p].w), vec4<f32>(dif(xC(j), xP(j)), 1.0));
  }
  let k = r - 3u * n;
  if (!hasPoint(k) || pcs[lnk[k].x] != L) { return array<vec4<f32>, 3>(vec4<f32>(0.0), vec4<f32>(0.0), vec4<f32>(0.0)); }
  let lk = lnk[k]; let t = yb[ys(k) + 2u].x; let a = yb[ys(k)];
  let mv = (1.0 - t) * dif(xC(lk.x), xP(lk.x)) + t * dif(xC(lk.y), xP(lk.y));
  return array<vec4<f32>, 3>(vec4<f32>((1.0 - t) * dif(xC(lk.x), r0) + t * dif(xC(lk.y), r0) - cx, a.w), vec4<f32>(a.xyz, yb[ys(k) + 1u].w), vec4<f32>(mv, 1.0));
}
@compute @workgroup_size(64) fn rsum(@builtin(local_invocation_index) li: u32, @builtin(workgroup_id) wg: vec3<u32>) { // build 187: piece L's sums for the end's rigid correction (workgroup L): its mass, its first and
  // second moments about its least joint L, the step's gradient (grd) and its turn's share about L (the lever times the force, and each joint's own turn's), and its joints (into pfW(L)'s w)
  if ((uflags(li) & (F_TOUCH | F_HOLD)) != F_TOUCH) { return; }
  var lm = uleaders(li, 64u * wg.x);
  loop {
  let t = nextLabel(&lm); if (t == 64u) { break; } let L = 64u * wg.x + t; // build 188: each label of the workgroup's 64 joints in turn
  let r0 = xC(L);
  var a = vec4<f32>(0.0); var b = vec4<f32>(0.0); var c = vec4<f32>(0.0); var d = vec4<f32>(0.0); var e = 0.0;
  for (var j = li; j < D.k.x; j += 64u) {
    if (pcs[j] != L || gone(j)) { continue; }
    let m = 1.0 / xc[2u * j].w; let r = dif(xC(j), r0); let g = grd[2u * j].xyz; let tq = cross(r, g) + grd[2u * j + 1u].xyz;
    a += vec4<f32>(m, m * r); b += vec4<f32>(m * r.x * r.x, m * r.y * r.y, m * r.z * r.z, m * r.x * r.y); c += vec4<f32>(m * r.x * r.z, m * r.y * r.z, g.x, g.y); d += vec4<f32>(g.z, tq); e += 1.0;
  }
  wa[li] = a; wb[li] = b; wc[li] = c; wd[li] = d; wk[li] = vec4<f32>(e, 0.0, 0.0, 0.0);
  workgroupBarrier();
  for (var s = 32u; s > 0u; s = s >> 1u) {
    if (li < s) { wa[li] += wa[li + s]; wb[li] += wb[li + s]; wc[li] += wc[li + s]; wd[li] += wd[li + s]; wk[li] += wk[li + s]; }
    workgroupBarrier();
  }
  if (li == 0u) { let o = pfS(L); pcf[o] = wa[0]; pcf[o + 1u] = wb[0]; pcf[o + 2u] = wc[0]; pcf[o + 3u] = wd[0]; pcf[pfW(L)] = vec4<f32>(0.0, 0.0, 0.0, wk[0].x); }
  workgroupBarrier();
  }
}
var<workgroup> wr6: array<vec4<f32>, 4>;
@compute @workgroup_size(64) fn rsolve(@builtin(local_invocation_index) li: u32, @builtin(workgroup_id) wg: vec3<u32>) { // build 187: piece L's six unknowns (test/cpu_step.js's rigidNewton with F0): its middle and inertia
  // from rsum's sums, every term's force on the rigid move (the gradient's sums less its contacts' own share at no move), and 8 Newton steps on the least G over its rigid moves with each of its
  // contacts' push and friction at its moved point (tterm), the friction's secant stiffness in the matrix (rstop's), and the sweep's whisker on each joint's turn (D.c.z times its joints), so a
  // piece on a line (a lone stick) has a turn to solve too. Its shift, turn and middle into pcf at pfW(L); the plane's into ctl[11], ctl[12] and ctl[13] too. A lone joint's sweep is its whole solve
  if ((uflags(li) & (F_TOUCH | F_HOLD)) != F_TOUCH) { return; }
  var lm = uleaders(li, 64u * wg.x);
  loop {
  let t0 = nextLabel(&lm); if (t0 == 64u) { break; } let L = 64u * wg.x + t0; // build 188: each label of the workgroup's 64 joints in turn
  let nj = ujoints(li, L);
  if (nj < 2.0) { continue; }
  if (li == 0u) {
    let o = pfS(L); let A0 = pcf[o]; let B0 = pcf[o + 1u]; let C0 = pcf[o + 2u]; let D0 = pcf[o + 3u];
    let M = A0.x; let cx = A0.yzw / M; let F = vec3<f32>(C0.z, C0.w, D0.x); let T = D0.yzw - cross(cx, F); // the middle from the least joint, and the turn's share about the middle
    let S = mat3x3<f32>(vec3<f32>(B0.x, B0.w, C0.x), vec3<f32>(B0.w, B0.y, C0.y), vec3<f32>(C0.x, C0.y, B0.z)) - M * mat3x3<f32>(cx * cx.x, cx * cx.y, cx * cx.z); // sum m r' r'^T about the middle
    wr6[0] = vec4<f32>(cx, M); wr6[1] = vec4<f32>(F, 0.0); wr6[2] = vec4<f32>(T, 0.0); wr6[3] = vec4<f32>(S[0].x + S[1].y + S[2].z, 0.0, 0.0, 0.0);
    wv[0] = vec4<f32>(0.0); wv[1] = vec4<f32>(0.0);
    wa[0] = vec4<f32>(S[0], 0.0); wb[0] = vec4<f32>(S[1], 0.0); wc[0] = vec4<f32>(S[2], 0.0); // S, for lane 0 below
  }
  workgroupBarrier();
  let hh = hstep(); let r0 = xC(L); let cx = wr6[0].xyz; let M = wr6[0].w; let nr = u32(yb[ycl()].x + 0.5); let Z = mat3x3<f32>(vec3<f32>(0.0), vec3<f32>(0.0), vec3<f32>(0.0)); let wk6 = nj * D.c.z;
  for (var it = 0u; it < 8u; it++) {
    let wt = wv[0].xyz; let wr = wv[1].xyz; var S6 = J6(vec3<f32>(0.0), vec3<f32>(0.0), Z, Z, Z);
    for (var e = li; e < nr; e += 64u) {
      let r = u32(yb[ycl() + 1u + e].x + 0.5); let k = rowX(r, r0, cx, L);
      if (k[2].w < 0.5) { continue; }
      let lv = k[0].xyz; let T = tterm(k[2].xyz + wt + cross(wr, lv), k[1].xyz, k[0].w, k[1].w, rowFr(r)); // the point's move since the slot's start: now, then shifted and turned
      let Mr = mat3x3<f32>(vec3<f32>(0.0, -lv.z, lv.y), vec3<f32>(lv.z, 0.0, -lv.x), vec3<f32>(-lv.y, lv.x, 0.0)); let HM = T.Hs * Mr; // Mr: the point's move for a turn, Mr wr = wr x lv
      S6.g1 += T.g; S6.g2 += cross(lv, T.g); S6.A += T.Hs; S6.B += HM; S6.C += transpose(Mr) * HM;
    }
    packJ(S6, 0.0, li);
    workgroupBarrier();
    for (var s = 32u; s > 0u; s = s >> 1u) {
      if (li < s) { for (var q = 0u; q < 7u; q++) { wk[64u * q + li] += wk[64u * q + li + s]; } }
      workgroupBarrier();
    }
    if (li == 0u) {
      let p0 = wk[0]; let p1 = wk[64]; let p2 = wk[128]; let p3 = wk[192]; let p4 = wk[256]; let p5 = wk[320]; let p6 = wk[384]; let mh = M / (hh * hh);
      if (it == 0u) { wr6[1] = vec4<f32>(wr6[1].xyz - p0.xyz, 0.0); wr6[2] = vec4<f32>(wr6[2].xyz - p1.xyz, 0.0); } // F0: every term but the contacts (their share at no move out)
      let S = mat3x3<f32>(wa[0].xyz, wb[0].xyz, wc[0].xyz); let Ic = wr6[3].x * I3 - S; // the inertia about the middle
      var T = J6(p0.xyz + mh * wt + wr6[1].xyz, p1.xyz + ((1.0 / (hh * hh)) * Ic) * wr + wr6[2].xyz, mat3x3<f32>(vec3<f32>(p1.w, p2.z, p2.w), vec3<f32>(p2.z, p2.x, p3.x), vec3<f32>(p2.w, p3.x, p2.y)) + mh * I3,
        mat3x3<f32>(vec3<f32>(p4.w, p5.x, p5.y), vec3<f32>(p5.z, p5.w, p6.x), vec3<f32>(p6.y, p6.z, p6.w)),
        mat3x3<f32>(vec3<f32>(p3.y, p4.x, p4.y), vec3<f32>(p4.x, p3.z, p4.z), vec3<f32>(p4.y, p4.z, p3.w)) + (1.0 / (hh * hh)) * Ic + wk6 * I3); // wk6: the whisker joins the matrix alone, as in the sweep
      let st = solveR(T); wv[0] = vec4<f32>(wt + st[0], 0.0); wv[1] = vec4<f32>(wr + st[1], 0.0);
    }
    workgroupBarrier();
  }
  if (li == 0u) { let o = pfW(L); pcf[o] = vec4<f32>(wv[0].xyz, nj); pcf[o + 1u] = wv[1]; pcf[o + 2u] = vec4<f32>(cx, 0.0); if (L == pcs[pcH()]) { ctl[11] = wv[0]; ctl[12] = wv[1]; ctl[13] = vec4<f32>(cx, 0.0); } }
  workgroupBarrier();
  }
}
@compute @workgroup_size(64) fn rdz(@builtin(global_invocation_id) gi: vec3<u32>) { // build 187: each piece's rigid move as a correction on its own line: each joint moved by its piece's shift and the turn about
  // its middle (to first order), and turned by the turn. A gone joint, a lone joint, and a slot that does not touch or a held one: no correction
  let j = gi.x;
  if (j >= D.s.x) { return; }
  var dp = vec3<f32>(0.0); var dt = vec3<f32>(0.0);
  if ((flags() & (F_TOUCH | F_HOLD)) == F_TOUCH && !gone(j)) {
    let L = pcs[j]; let w0 = pcf[pfW(L)];
    if (w0.w >= 2.0) { let wr = pcf[pfW(L) + 1u].xyz; dp = w0.xyz + cross(wr, dif(xC(j), xC(L)) - pcf[pfW(L) + 2u].xyz); dt = wr; }
  }
  dz[2u * j] = vec4<f32>(dp, 0.0); dz[2u * j + 1u] = vec4<f32>(dt, 0.0);
}
@compute @workgroup_size(64) fn lineP(@builtin(global_invocation_id) gi: vec3<u32>) { // build 187: each link's and each joint's energy along a correction at the lengths 0, 1, 1/2, ... (D.a.y points), its
  // rounding's spread in its last word, into pcf from pfE (the links, then the joints), for pickP's sums by piece. D.a.x 1 (build 188): a round's coarse correction, in every slot (lineP with
  // contacts, linePF without, as lineG and lineGF were); D.a.x 2: the end's rigid correction, in a slot that touches and does not hold
  let t = gi.x; let hh = hstep(); let fl = flags();
  if (D.a.x == 1u && rolls(fl)) { return; }
  if (D.a.x == 2u && (fl & (F_TOUCH | F_HOLD)) != F_TOUCH) { return; }
  if (t < nLk()) {
    var a = vec4<f32>(0.0); var b = vec4<f32>(0.0);
    let k = lkAt(t); let lk = lnk[k]; let d0 = stickC(k); let di = dz[2u * lk.x].xyz; let dj = dz[2u * lk.y].xyz; let dd = dj - di; let ti = dz[2u * lk.x + 1u].xyz; let tj = dz[2u * lk.y + 1u].xyz; let qi = qc[lk.x]; let qj = qc[lk.y]; let pt = hasPoint(k); let xi = movC(lk.x); let xj = movC(lk.y);
    for (var p = 0u; p < D.a.y; p++) {
      var al = 0.0;
      if (p > 0u) { al = 1.0 / f32(1u << (p - 1u)); }
      var E = linkE(k, d0 + al * dd, normalize(qmul(qexp(al * ti), qi)), normalize(qmul(qexp(al * tj), qj)));
      if (pt) { E += pointT(k, xi + al * di, xj + al * dj).E; }
      if (p < 4u) { a[p] += E; } else { b[p - 4u] += E; }
    }
    b.w += noise(k, d0);
    if (pt) { let T = pointT(k, xi, xj); let u = 1.19209290e-7 * max(length(xi), length(xj)); b.w += dot(T.g, T.g) * u * u; }
    pcf[pfE(k)] = a; pcf[pfE(k) + 1u] = vec4<f32>(b.xy, yb[yp(lk.x)].w, b.w); // (build 373: z, the piece of its first joint, as hist left it in the joint's row of planes)
  }
  if (t < D.k.x) {
    var a = vec4<f32>(0.0); var b = vec4<f32>(0.0);
    let mi = 0.5 / (xc[2u * t].w * hh * hh); let dx = dif(xC(t), xY(t)); let xa = movC(t); let np = nplanes(t); let dt = dz[2u * t].xyz; let Ca = airC(t); let xh = airD(t);
    for (var p = 0u; p < D.a.y; p++) {
      var al = 0.0;
      if (p > 0u) { al = 1.0 / f32(1u << (p - 1u)); }
      let dy = dx + al * dt; let da = dy - xh; var E = mi * dot(dy, dy) + (0.5 / hh) * dot(da, Ca * da); // (airE)
      if (np > 0u) { E += planesE(t, xa + al * dt); }
      if (p < 4u) { a[p] += E; } else { b[p - 4u] += E; }
    }
    for (var p = 0u; p < np; p++) { let T = planeT(t, p, xa); let u = 1.19209290e-7 * length(xa); b.w += dot(T.g, T.g) * u * u; }
    pcf[pfE(D.s.z + t)] = a; pcf[pfE(D.s.z + t) + 1u] = vec4<f32>(b.xy, yb[yp(t)].w, b.w);
  }
}
struct GG { a: vec4<f32>, b: vec4<f32> } // a piece's sums along its line
fn addG(S: GG, u: vec4<f32>, v: vec4<f32>, on: bool, L: f32) -> GG { let Z = vec4<f32>(0.0); let c = on && v.z == L; return GG(S.a + select(Z, u, c), S.b + select(Z, vec4<f32>(v.xy, 0.0, v.w), c)); } // and one term (lineP's), when it is of piece L
fn addG4(S: GG, o: vec4<u32>, on: vec4<bool>, L: f32) -> GG { // four of them, in their order
  let u0 = pcf[o.x]; let v0 = pcf[o.x + 1u]; let u1 = pcf[o.y]; let v1 = pcf[o.y + 1u]; let u2 = pcf[o.z]; let v2 = pcf[o.z + 1u]; let u3 = pcf[o.w]; let v3 = pcf[o.w + 1u];
  return addG(addG(addG(addG(S, u0, v0, on.x, L), u1, v1, on.y, L), u2, v2, on.z, L), u3, v3, on.w, L);
}
@compute @workgroup_size(64) fn pickP(@builtin(local_invocation_index) li: u32, @builtin(workgroup_id) wg: vec3<u32>) { // build 187: piece L's G along its line (lineP's terms: its links, each by its first joint, and its
  // joints), and its longest length that does not raise its own G past its own tie, into pcf at pfG(L). D.a.x 1 (build 188): a round's coarse correction, every piece (a lone joint too), the plane's
  // length into ctl[3].y (its last round's into ctl[3].z) and its G sums into ctl[6] and ctl[7], as pick's were. D.a.x 2 (build 187): the end's rigid correction, in a slot that touches and does not
  // hold, the plane's length into ctl[3].w and its G sums into ctl[14] and ctl[15]; in any other slot the plane's length 0
  let rigid = D.a.x == 2u; let fl = uflags(li); if (!rigid && rolls(fl)) { return; }
  if (rigid && (fl & (F_TOUCH | F_HOLD)) != F_TOUCH) { if (li == 0u && wg.x == 0u) { var c = ctl[3]; c.w = 0.0; ctl[3] = c; } return; }
  var lm = uleaders(li, 64u * wg.x);
  loop {
  let t0 = nextLabel(&lm); if (t0 == 64u) { break; } let L = 64u * wg.x + t0; // each label of the workgroup's 64 joints in turn
  var S2 = GG(vec4<f32>(0.0), vec4<f32>(0.0)); let fL = f32(L); let nl = nLk(); let nj = D.k.x;
  for (var t = li; t < nl; t += 256u) { let q = vec4<u32>(t, t + 64u, t + 128u, t + 192u); let l = min(q, vec4<u32>(nl - 1u)); S2 = addG4(S2, vec4<u32>(pfE(lkAt(l.x)), pfE(lkAt(l.y)), pfE(lkAt(l.z)), pfE(lkAt(l.w))), q < vec4<u32>(nl), fL); } // four terms a turn, in their order. Up to build 372 a turn took one, by three reads that waited for each other
  for (var t = li; t < nj; t += 256u) { let q = vec4<u32>(t, t + 64u, t + 128u, t + 192u); let l = min(q, vec4<u32>(nj - 1u)); S2 = addG4(S2, vec4<u32>(pfE(D.s.z + l.x), pfE(D.s.z + l.y), pfE(D.s.z + l.z), pfE(D.s.z + l.w)), q < vec4<u32>(nj), fL); }
  wa[li] = S2.a; wb[li] = S2.b;
  workgroupBarrier();
  for (var s = 32u; s > 0u; s = s >> 1u) {
    if (li < s) { wa[li] += wa[li + s]; wb[li] += wb[li + s]; }
    workgroupBarrier();
  }
  if (li == 0u) {
    let G = array<f32, 8>(wa[0].x, wa[0].y, wa[0].z, wa[0].w, wb[0].x, wb[0].y, wb[0].z, wb[0].w);
    let tie = 2.0 * sqrt(G[7]); var al = 0.0; // two of the f32 rounding's spreads: values closer than this are a tie
    for (var p = 1u; p < D.a.y; p++) { if (G[p] <= G[0] + tie) { al = 1.0 / f32(1u << (p - 1u)); break; } }
    let o = pfG(L); let pv = pcf[o + 2u]; pcf[o] = wa[0]; pcf[o + 1u] = wb[0]; // the lengths (build 188): x this line's (lineW's), y a round's, z the round before's, w the end's, so after a slot
    if (rigid) { pcf[o + 2u] = vec4<f32>(al, pv.y, pv.z, al); } else { pcf[o + 2u] = vec4<f32>(al, al, pv.y, pv.w); } // z holds round 1's and y round 2's (as ctl[3] for the plane), for the accept test
    if (L == pcs[pcH()]) {
      var c = ctl[3];
      if (rigid) { ctl[14] = wa[0]; ctl[15] = wb[0]; c.w = al; } else { ctl[6] = wa[0]; ctl[7] = wb[0]; c.z = c.y; c.y = al; } // z: the round before's step, as pick kept it for the accept test's check
      ctl[3] = c;
    }
  }
  workgroupBarrier();
  }
}
// Build 230 (Tony, 2026-12-24, 22:01: "I want it to shatter clean kinda without breaking the bulk so much in a light crash", and 22:23: "some splintering was desirable to keep the carnage feel and blow some panels around"): the glue at a
// joint is one lump (glueJ). While no end there let go, each holds PHYS.build.glue.whole times its strength. With a crack, each end that is left holds cracked times. So a sound joint takes more, a joint that starts to go goes whole, and the load leaves its neighbors.
// When all of its ends let go, the joint holds no paper (peel). (Build 234. In builds 230 and 231 60% of them did it. In a hard crash that took the plane's strength away with its paper: Tony's nose crash of the whole plane tore 369 squares, against 242 at build 226.) The free word of the joint's row of planes in yb holds it from glueJ to the slot's end: twice the count of its ends that let go, and 1 more when all did
fn offAt(j: u32) -> u32 { return u32(yb[yp(j)].w + 0.5) >> 1u; } // how many ends at joint j let go
fn thruAt(j: u32) -> bool { return (u32(yb[yp(j)].w + 0.5) & 1u) == 1u; } // every end at joint j let go
fn holdOf(j: u32) -> f32 { return select(Wd.cap[11].w, Wd.cap[13].w, offAt(j) > 0u); } // how many times its strength each glued end at joint j holds
@compute @workgroup_size(64) fn glueJ(@builtin(local_invocation_index) li: u32, @builtin(workgroup_id) wg: vec3<u32>) { // a lane a link (grad), just before marks: from the marks at the slot's start (test/cpu_step.js's glueJ). A snapped or a severed stick counts at both of its joints, a wire of the gear at none
  let T = laneOf(wg.x, li); let live = T.z > 0u; var c = 0u; // 1 for an end that holds, 65536 for one that let go
  if (live && T.w != NONE && (T.w & HOLDS) != 0u) { let m = mrk[(T.w & LINK) >> 1u]; if ((m & B_GONE) == 0u) { c = select(1u, 65536u, (m & (B_SNAP | B_SEV | (1u << (T.w & 1u)))) != 0u); } }
  wu[li] = c;
  workgroupBarrier();
  if (!live || li != T.y) { return; }
  for (var l = li + 1u; l < li + T.z; l++) { c += wu[l]; } let off = c >> 16u; atomicStore(&lst[T.x], 0u); yb[yp(T.x)].w = f32(2u * off + select(0u, 1u, off > 0u && (c & 0xffffu) == 0u));
}
@compute @workgroup_size(64) fn marks(@builtin(global_invocation_id) gi: vec3<u32>) { // the breaks at the slot's end, kept until the plane goes home (spec 5.2): a glued end whose bend passes its
  // break bend (each end's own: the glue's scatter, Tony's call 3A at build 121) breaks, a stick's pull lets go of its weaker glued end past the glue's grip, and a stick snaps when a contact between its joints bends it past the
  // wood's strength, the push at the point times t (1 - t) L on a stick held at its joints, or (build 186) when its push along its length passes 60 N. First each stick's glue flows move on to the slot's end (build 124)
  let k = gi.x;
  if (k >= D.k.y) { if (k - D.k.y < D.k.z) { peel(k - D.k.y); } return; } // after the sticks, the paper's squares
  let lk = lnk[k]; let e0 = lne[3u * k].xyz;
  let b = bendsOf(dif(xP(lk.y), xP(lk.x)), trn[2u * lk.x], trn[2u * lk.y], e0, flapEnds(k, e0)); let m0 = mrk[k]; let g0 = 3u * D.s.x + 1u + 16u * k; let p0 = old[g0].xyz; let p1 = old[g0 + 1u].xyz;
  for (var i = 0u; i < 4u; i++) { // each flow at the slot's end (test/cpu_step.js's flow): s_i+ = (tau_i s~_i + hh b+) / (tau_i + hh), BDF2 on ds_i/dt = (b - s_i) / tau_i with the bends b+ at the end and s~_i from the flow as glue0 left it
    let w = bw(); let hh = hstep(); let tau = D.r[i]; let g = 3u * D.s.x + 1u + 16u * k + 4u * i; let s0 = array<vec4<f32>, 2>(old[g], old[g + 1u]); let s1 = array<vec4<f32>, 2>(old[g + 2u], old[g + 3u]);
    old[g] = (tau * (-(w.y * s0[0] + w.z * s1[0]) / w.x) + hh * b[0]) / (tau + hh); old[g + 1u] = (tau * (-(w.y * s0[1] + w.z * s1[1]) / w.x) + hh * b[1]) / (tau + hh); old[g + 2u] = s0[0]; old[g + 3u] = s0[1];
  }
  if ((m0 & B_I) != 0u) { old[g0] = vec4<f32>(drags(p0, b[0].xyz), old[g0].w); } // build 234: the first flow of a cracked end is where it rests. At the crack that is the design's own angle, so the glue goes on with the moment at which it broke
  if ((m0 & B_J) != 0u) { old[g0 + 1u] = vec4<f32>(drags(p1, b[1].xyz), 0.0); }
  marksOf(k, lk, b); let mn = mrk[k] & ~m0;
  if ((mn & B_I) != 0u) { old[g0] = vec4<f32>(vec3<f32>(0.0), old[g0].w); }
  if ((mn & B_J) != 0u) { old[g0 + 1u] = vec4<f32>(0.0); }
}
fn bitten(k: u32) -> vec2<f32> { // build 237: a bird's hold on part k (a stick, or the sticks' count plus a square): the beak's place there and its most pull (N; 0: no bird holds it)
  for (var h = 0u; h < 2u; h++) { let p = S.hd[2u * h]; if (p.x > 0.5 && u32(p.x + 0.5) == k + 1u) { return p.yz; } } return vec2<f32>(0.0);
}
fn biteOf(k: u32, m: u32, left: vec2<f32>, t: f32, F: f32) -> u32 { // build 237 (test/cpu_step.js's biteOf): what a beak's pull F breaks on stick k, whose glued ends have left (rad) to go to their break bend. The stick is a beam between two joints that stand, on the glue's springs. The pull at the share t of its length bends it, and its ends with it.
  // The pull grows until something gives: an end's glue at its bend, or the wood under the beak at its moment. Once one end lets go, the other holds the stick as a lever, and that takes far less
  let L = bitcast<f32>(lnk[k].z); let kg = D.c.x * glueF(); let g = array<bool, 2>((m & B_I) == 0u, (m & B_J) == 0u); let one = vec2<f32>(t, 1.0 - t) * (L / kg); // one: an end's bend for each N when it alone holds the stick
  if (g[0] && g[1]) {
    let c = 2.0 / (lne[3u * k].w * Wd.q.y * Wd.q.y); let a = c * L * t * (1.0 - t) * vec2<f32>(2.0 - t, 1.0 + t); // c = L / (6 E I), with E I = (E A) a^2 / 12; a: the free beam's end angles for each N
    let p = 1.0 + 2.0 * c * kg; let q = c * kg; let u = vec2<f32>(p * a.x - q * a.y, p * a.y - q * a.x) / (p * p - q * q); let w = L * t * (1.0 - t) - kg * ((1.0 - t) * u.x + t * u.y); // u: the glue's bends for each N, w: the wood's moment under the beak
    let fi = max(left.x, 0.0) / u.x; let fj = max(left.y, 0.0) / u.y; let fw = Wd.b.y / w; if (F < min(min(fi, fj), fw)) { return 0u; } if (fw < min(fi, fj)) { return B_SNAP; }
    if (fi <= fj) { return B_I | select(0u, B_J, F * one.y >= left.y); } return B_J | select(0u, B_I, F * one.x >= left.x);
  }
  return select(0u, B_I, g[0] && F * one.x >= left.x) | select(0u, B_J, g[1] && F * one.y >= left.y);
}
fn biteEdges(s: u32, m: u32, a: vec4<f32>, t: f32, F: f32) -> u32 { // build 237 (test/cpu_step.js's biteEdges): the edges of paper square s that a beak's pull F peels in the slot (a: 1 for each that is glued). Kendall's peel at a right angle: a pull takes an edge off when it passes the glue's peel energy times the width that it peels at once. The edge in the beak
  // comes off along its whole length. An edge next to a loose one peels from their corner, a stick's width at a time, and at most two edges share the pull. So the paper comes off like a sticker, from the beak's edge to the far one
  let ed = sqr[SQ * s + 1u]; let g = u32(t + 0.5) & 3u; var o = 0u;
  for (var e = 0u; e < 4u; e++) {
    if (a[e] < 0.5) { continue; } let next = a[(e + 1u) & 3u] < 0.5 || a[(e + 3u) & 3u] < 0.5; if (e != g && !next) { continue; }
    let sh = wetShare(s) * seamShare(D.s.y + 2u * s + (e >> 1u), e & 1u, mrk[cntAt(D.s.y + s)]); if (F >= Wd.b.w * sh * sh * select(bitcast<f32>(lnk[ed[e]].z), 2.0 * Wd.q.y, next)) { o |= 1u << e; }
  }
  return o;
}
// An air burst (the fire, proc/fire.js) comes in two steps. In the first it breaks (word 70 below 0 and no kick): its pressure gives each part the push Pa s times its area, at any angle half of it, and what holds that part must take the energy that it then has. In the second it pushes (pre)
fn burstAt(x: vec3<f32>) -> f32 { return 115.0 * pow(-S.wk.z, 2.0 / 3.0) / max(length(x - S.kick.xyz), 0.01); } // Pa s at a place in the world
fn bursts() -> bool { return S.wk.z < 0.0 && S.kick.w < 0.5; }
const BURST_I: f32 = 1.28; const BURST_P: f32 = 0.49; // Pa s: what a matchstick's two glued ends bear (their break energy, 0.09 mJ, against the stick's own 0.09 g on 1 cm^2), and what a paper square's four edges bear (its peel energy, 12 mJ, against 0.05 g on 23 cm^2)
fn marksOf(k: u32, lk: vec4<u32>, b: array<vec4<f32>, 2>) { // the breaks of stick k at the slot's end, from its bends b there
  let hot = u32(S.rk[1].w + 0.5); if (hot > 0u && S.rk[0].x < 0.5 && (lk.x == hot - 1u || lk.y == hot - 1u) && !wireOf(k) && (mrk[k] & (B_FREE | B_GONE | B_SNAP | B_SEV)) == 0u) { mrk[k] = mrk[k] | select(B_J, B_I, lk.x == hot - 1u); } // the fire (proc/fire.js): the glue at this joint melted, so each end there lets go
  if (bursts() && (mrk[k] & (B_FREE | B_GONE | B_SNAP | B_SEV)) == 0u) { let p = burstAt(0.5 * (pos[2u * lk.x].xyz + pos[2u * lk.y].xyz)); let c0 = mrk[cntAt(k)]; mrk[k] = mrk[k] | select(0u, B_I, p >= BURST_I * glueShare(k, 0u, c0)) | select(0u, B_J, p >= BURST_I * glueShare(k, 1u, c0)) | select(0u, B_I | B_J | B_SEV, p >= 2.0 * BURST_I * max(glueShare(k, 0u, c0), glueShare(k, 1u, c0))); } // twice the push, and no thread of the glue holds on either
  var m = mrk[k]; if ((m & (B_FREE | B_GONE)) != 0u) { return; } // build 239: a stick that is free holds nothing, so nothing of it breaks. Build 259: nor of one that is not built. From build 255 on such a stick holds nothing, so a new joint turns a little on its first stick. Its other sticks then counted as broken before she built them, and a cruise that only grew showed breaks
  if (webbed(m)) { // build 231 (test/cpu_step.js's breaks): a stick with a web along it. Past its reach the web tears. An end that is still glued lets go when it bends too far
    if (length(dif(xP(lk.y), xP(lk.x))) - bitcast<f32>(lk.z) >= 1.2 * WEB_REACH) { mrk[k] = (m & ~B_WEB) | B_SEV; return; }
    if ((m & (B_SNAP | B_SEV)) == 0u) { let c0 = mrk[cntAt(k)];
      if ((m & B_I) == 0u && length(b[0].xyz) >= Wd.b.x * glueShare(k, 0u, c0) * holdOf(lk.x)) { m = m | B_I; }
      if ((m & B_J) == 0u && length(b[1].xyz) >= Wd.b.x * glueShare(k, 1u, c0) * holdOf(lk.y)) { m = m | B_J; }
      mrk[k] = m; }
    return;
  }
  if ((m & (B_SNAP | B_SEV)) != 0u) { return; } // a snapped or severed stick breaks no more
  let nc = countOneBits(m & (B_I | B_J));
  if (nc > 0u && length(dif(xP(lk.y), xP(lk.x))) - bitcast<f32>(lk.z) >= f32(nc) * Wd.p.z) { mrk[k] = m | B_SEV; return; } // the tack fades to nothing at the fade's stretch on each cracked end (6 cm), and the link severs (build 128)
  let cn = mrk[cntAt(k)]; // build 190: the stick's count of builds, for its dice
  let wire = wireOf(k); // build 212: a wire of the gear is glued along the frame's sticks, so its ends hold
  let hi = holdOf(lk.x); let hj = holdOf(lk.y); // build 230: by the glue that is left at each joint
  if (!wire && (m & B_I) == 0u && length(b[0].xyz) >= Wd.b.x * glueShare(k, 0u, cn) * hi) { m = m | B_I; } // the bend test (Tony's call 3A at build 121): a glued end breaks at the same bend at any rate (test/cpu_step.js's brkOf)
  if (!wire && (m & B_J) == 0u && length(b[1].xyz) >= Wd.b.x * glueShare(k, 1u, cn) * hj) { m = m | B_J; }
  if (!wire && (m & (B_I | B_J)) != (B_I | B_J)) { let bt = bitten(k); if (bt.y > 0.0) { m = m | biteOf(k, m, vec2<f32>(Wd.b.x * glueShare(k, 0u, cn) * hi - length(b[0].xyz), Wd.b.x * glueShare(k, 1u, cn) * hj - length(b[1].xyz)), bt.x, bt.y); } } // build 237: a beak on it
  if (!wire && (m & (B_I | B_J)) == 0u) { // both ends still glued: the pull lets go of the weaker end past its grip (Tony's call 1B at build 112: the glue wraps each end one stick width deep), each end's own (the glue's scatter)
    let si = glueShare(k, 0u, cn) * hi; let sj = glueShare(k, 1u, cn) * hj;
    if (lne[3u * k].w * (length(dif(xP(lk.y), xP(lk.x))) - bitcast<f32>(lk.z)) >= Wd.p.x * min(si, sj)) { m = m | select(B_J | B_PJ, B_I | B_PI, si <= sj); }
  }
  if (hasPoint(k)) { // the push at the slot's end: the point's height from its move since the slot's start (the step before, in old)
    let a = yb[ys(k)]; let t = yb[ys(k) + 2u].x; let kc = yb[ys(k) + 1u].w;
    let dP = (1.0 - t) * dif(xP(lk.x), X2(old[3u * lk.x].xyz, old[3u * lk.x + 1u].xyz)) + t * dif(xP(lk.y), X2(old[3u * lk.y].xyz, old[3u * lk.y + 1u].xyz));
    let F = kc * max(0.0, -(a.w + dot(a.xyz, dP)));
    if (F * t * (1.0 - t) * bitcast<f32>(lk.z) >= Wd.b.y) { m = m | B_SNAP; }
  }
  if (lne[3u * k].w * (bitcast<f32>(lk.z) - length(dif(xP(lk.y), xP(lk.x)))) >= Wd.s.x) { m = m | B_SNAP; } // build 186 (Tony's A of 2026-12-16, 22:54): its push along its length, k (L - l), past 60 N, a glued stick's and a cracked one's alike
  mrk[k] = m;
}

@compute @workgroup_size(64) fn offs(@builtin(global_invocation_id) gi: vec3<u32>) { // build 189 (Tony's A of 2026-12-17, 16:39; test/cpu_step.js's offs and offTest), a thread a stick after marks: a stick
  // that is not whole, with both of its joints in the step, gets B_OFF when, glued now at its design's angles and length (as a mend glues it, or a join between two joints of the plane), an end's
  // bend would pass its break bend, its twist the smaller of them, its pull its grip, or its push the snap (each as marks tests them), and it loses B_OFF when none would. A whole stick and a stick
  // with a gone joint have none. Build 188's mends glued the tail's fin post back 41 degrees off and 3.75 mm long (814 N): the jolt cracked every stick at its joint in the next slot
  let k = gi.x;
  if (k >= D.s.y) { return; }
  let m = mrk[k] & ~B_OFF; let lk = lnk[k];
  if (m == 0u || gone(lk.x) || gone(lk.y)) { mrk[k] = m; return; }
  let e0 = lne[3u * k].xyz; let d = dif(xP(lk.y), xP(lk.x)); let b = bendsOf(d, trn[2u * lk.x], trn[2u * lk.y], e0, flapEnds(k, e0));
  let mi = select(0u, 1u, (m & B_GONE) == 0u && (m & (B_SNAP | B_SEV | B_I)) != 0u); let mj = select(0u, 1u, (m & B_GONE) == 0u && (m & (B_SNAP | B_SEV | B_J)) != 0u); // build 230: other ends at the joint are off too, so after this mend its glue still has a crack, and the new end holds cracked times its strength (glueJ)
  let si = glueShare(k, 0u, mrk[cntAt(k)] + 1u) * select(1.0, Wd.cap[13].w, offAt(lk.x) > mi); let sj = glueShare(k, 1u, mrk[cntAt(k)] + 1u) * select(1.0, Wd.cap[13].w, offAt(lk.y) > mj); let bb = Wd.b.x; let f = lne[3u * k].w * (length(d) - bitcast<f32>(lk.z)); // build 190: si and sj, the dice of its next build
  let fr = (m & B_GONE) != 0u; let u = select(1.0, Wd.s.w, fr); // build 205: a new stick may stand further off (PHYS.spider.fit): she pulls its two joints to it
  let off = length(b[0].xyz) >= u * bb * si || length(b[1].xyz) >= u * bb * sj || abs(b[0].w) >= u * bb * min(si, sj) || select(f >= Wd.p.x * min(si, sj) || -f >= Wd.s.x, abs(length(d) - bitcast<f32>(lk.z)) >= bitcast<f32>(Wd.mn.w), fr);
  mrk[k] = select(m, m | B_OFF, off); // (builds 218 to 234: and while the float carried the plane its link let go)
}

// ---- the raven's stones (build 243; spec 12.10): test/cpu_step.js's rocks has the reasons. ----
// A stone is a ball with its own mass. At the slot's end it falls through the slot and meets the frame's sticks and paper on the way that both go, the first of them first, at most RKH in a slot. A part holds with its strength F over one stick's width, so it takes that work to break. A stone that brings more
// breaks it and flies on, slower. One that brings less stops there and pushes with at most F. The push goes into the part's joints as a kick does. The stones' state lies at the end of old, 4 vec4s each: (the place's high part, the mass), (its low part, the radius), (the speed, 0), (0 none 1 it falls 2 it lies, its hits, the last part plus 1, the push of its hits)
// Build 248 (spec 12.11): a falcon's fists go the same way, as a ball with the falcon's own mass behind it. The bird carries it, so no gravity pulls on it, and it ends (2) after the slots that the bird gives it: the number beside its speed, 0 for a stone
const RKN = 3u; const RKH = 96u; const RKF = 0.4; const RKR = 0.26; // the stones at once, a stone's hits in a slot, its friction on wood and paper, how far past the stone (m) a part's middle may stand and still meet it in a slot
fn rkAt(i: u32) -> u32 { return 3u * D.s.x + 1u + 16u * D.s.y + 4u * i; }
struct Meet { t: f32, n: vec3<f32>, m: u32, j: vec4<u32>, w: vec4<f32> } // when in the slot (a share; 2: not at all), the way from the part to the stone, the part's joints and their weights at the place
var<workgroup> rkS: array<vec4<f32>, 6>; // the stone in the slot: (place at its start, high; mass), (low; radius), (its place now, from there; the share of the slot that went by), (its speed now; 1 while it falls), (its hits, the last part, the push, 0), (the gravity that it falls by; the slots that a fist has left, 0: a stone)
var<workgroup> rkD: array<u32, 128>; // the parts that it met in the slot, a bit each (4096 parts at the most: particle/engine.js holds a design to it)
var<workgroup> rkGo: u32; // 1 while the stone may meet one more
var<workgroup> rkB: array<vec4<f32>, 5>; // the plane as one body: (its middle from the stone's start, its mass), its inertia's inverse
fn rkPlane(c: vec4<u32>, sp: X2, t: f32, z: vec3<f32>) -> vec4<f32> { // a square's plane at the share t of the slot: its normal and the height of z over it
  let a = mix(dif(xM(c.x), sp), dif(xP(c.x), sp), t); let b = mix(dif(xM(c.y), sp), dif(xP(c.y), sp), t); let e = mix(dif(xM(c.z), sp), dif(xP(c.z), sp), t); let f = mix(dif(xM(c.w), sp), dif(xP(c.w), sp), t);
  let n = normalize(cross(e - a, f - b)); return vec4<f32>(n, dot(n, z - 0.25 * (a + b + e + f)));
}
fn rkMeet(id: u32, sp: X2, t0: f32, dt: f32, r: f32, p: vec3<f32>, v: vec3<f32>) -> Meet { // where in the slot the stone at p with the speed v meets the part id (a stick k as k, a square s as sticks + s)
  var M = Meet(2.0, vec3<f32>(0.0), 0u, vec4<u32>(0u), vec4<f32>(0.0)); let q = p + (1.0 - t0) * dt * v; let m = mrk[id];
  if (id < D.s.y) {
    if ((m & (B_FREE | B_SNAP | B_SEV | B_GONE)) != 0u || (m & 3u) == 3u) { return M; }
    let lk = lnk[id]; let R = r + 0.5 * Wd.q.y; let i0 = dif(xM(lk.x), sp); let i1 = dif(xP(lk.x), sp); let j0 = dif(xM(lk.y), sp); let j1 = dif(xP(lk.y), sp); let A = mix(i0, i1, t0); let B = mix(j0, j1, t0);
    let far = 0.5 * (A + B) - p; if (dot(far, far) > (RKR + r) * (RKR + r)) { return M; }
    let Q = q - 0.5 * (1.0 - t0) * (i1 - i0 + j1 - j0); let g = segSeg(p, Q, A, B); if (g.z >= R) { return M; } // Q: its place at the slot's end as the stick sees it
    let W = Q - p; let u = max(0.0, g.x - sqrt(R * R - g.z * g.z) / max(length(W), 1e-12)); let P = p + u * W; let d = B - A; let x = clamp(dot(d, P - A) / dot(d, d), 0.0, 1.0); let nv = P - A - x * d; let l = length(nv);
    if (!(l > 1e-9)) { return M; } let n = nv / l; if (dot(W, n) >= 0.0) { return M; }
    return Meet(t0 + (1.0 - t0) * u, n, 2u, vec4<u32>(lk.x, lk.y, 0u, 0u), vec4<f32>(1.0 - x, x, 0.0, 0.0));
  }
  let s = id - D.s.y; if (m >= ACROSS || noPaper(m) || pkind(pglue(s)) != 0u) { return M; }
  let c = sqr[SQ * s]; let far = mix(dif(xM(c.x), sp), dif(xP(c.x), sp), t0) - p; if (dot(far, far) > (RKR + 0.1 + r) * (RKR + 0.1 + r)) { return M; } // (its first corner, so a wider way than for its middle)
  let F0 = rkPlane(c, sp, t0, p); let F1 = rkPlane(c, sp, 1.0, q); let sd = select(-1.0, 1.0, F0.w >= 0.0); let h0 = sd * F0.w; let h1 = sd * F1.w; if (h1 >= r || h0 <= h1) { return M; }
  let u = clamp((h0 - r) / (h0 - h1), 0.0, 1.0); let t = t0 + (1.0 - t0) * u; let z = p + u * (q - p); let n = sd * rkPlane(c, sp, t, z).xyz;
  let a = mix(dif(xM(c.x), sp), dif(xP(c.x), sp), t); let b = mix(dif(xM(c.y), sp), dif(xP(c.y), sp), t); let e = mix(dif(xM(c.z), sp), dif(xP(c.z), sp), t); let f = mix(dif(xM(c.w), sp), dif(xP(c.w), sp), t);
  for (var h = 0u; h < 2u; h++) { // which of the square's two halves the stone's middle stands over
    let e1 = select(e, b, h == 0u) - a; let e2 = select(f, e, h == 0u) - a; let d = z - a; let k = cross(e1, e2); let l = dot(k, k); let y = dot(cross(d, e2), k) / l; let g = dot(cross(e1, d), k) / l;
    if (y >= 0.0 && g >= 0.0 && y + g <= 1.0) { return Meet(t, n, 4u, c, select(vec4<f32>(1.0 - y - g, 0.0, y, g), vec4<f32>(1.0 - y - g, y, g, 0.0), h == 0u)); }
  }
  var o4 = array<vec3<f32>, 4>(a, b, e, f); var be = 4u; var bx = 0.0; var bd = r * r; let fn0 = sd * n; // build 245: the middle passes beside the square, but the stone is wide enough: it meets the nearest place of the square's rim
  for (var k = 0u; k < 4u; k++) { let g = o4[(k + 1u) & 3u] - o4[k]; let d = z - o4[k]; let x = clamp(dot(g, d) / dot(g, g), 0.0, 1.0); let w = d - x * g; let y = dot(w, fn0); let l = dot(w, w) - y * y; if (l < bd) { bd = l; be = k; bx = x; } }
  if (be > 3u) { return M; } let hr = sqrt(max(0.0, r * r - bd)); if (h1 >= hr) { return M; } let u2 = clamp((h0 - hr) / (h0 - h1), 0.0, 1.0); let t2 = t0 + (1.0 - t0) * u2; let j0 = c[be]; let j1 = c[(be + 1u) & 3u];
  let nv = p + u2 * (q - p) - (1.0 - bx) * mix(dif(xM(j0), sp), dif(xP(j0), sp), t2) - bx * mix(dif(xM(j1), sp), dif(xP(j1), sp), t2); let l = length(nv); if (!(l > 1e-9)) { return M; }
  var w4 = vec4<f32>(0.0); w4[be] = 1.0 - bx; w4[(be + 1u) & 3u] = bx; return Meet(t2, nv / l, 4u, c, w4);
}
const WIREF = 3.0; // N: a gear leg's wire bends for good at about this push
fn rkStick(k: u32, x: f32) -> vec3<f32> { // the pull (N) at which stick k gives at the share x of its length, the mark that it gets, and how stiff it stands there (test/cpu_step.js's rockStick; biteOf's beam from rest). A wire of the gear bends and does not break
  let m = mrk[k]; let L = bitcast<f32>(lnk[k].z); let kg = D.c.x * (1.0 + 4.0 * D.e.y); let cn = mrk[cntAt(k)]; let t = clamp(x, 0.1, 0.9); let S1 = lne[3u * k].w * Wd.q.y * Wd.q.y / (4.0 * L * L * t * t * (1.0 - t) * (1.0 - t)); if (wireOf(k)) { return vec3<f32>(WIREF, 0.0, S1); } let left = Wd.cap[11].w * Wd.b.x * vec2<f32>(glueShare(k, 0u, cn), glueShare(k, 1u, cn));
  if ((m & B_I) != 0u) { return vec3<f32>(left.y * kg / ((1.0 - t) * L), 3.0, S1); } if ((m & B_J) != 0u) { return vec3<f32>(left.x * kg / (t * L), 3.0, S1); }
  let c = 2.0 / (lne[3u * k].w * Wd.q.y * Wd.q.y); let y = c * L * t * (1.0 - t); let p = 1.0 + 2.0 * c * kg; let q = c * kg; let u = y * vec2<f32>(p * (2.0 - t) - q * (1.0 + t), p * (1.0 + t) - q * (2.0 - t)) / (p * p - q * q);
  let w = L * t * (1.0 - t) - kg * ((1.0 - t) * u.x + t * u.y); let fg = min(left.x / u.x, left.y / u.y); let fw = Wd.b.y / w; return select(vec3<f32>(fg, 3.0, S1), vec3<f32>(fw, 4.0, S1), fw < fg);
}
fn rkPaper(s: u32) -> f32 { // the pull (N) at which the paper of square s comes off along all of its glued edges
  let g = pglue(s); let ed = sqr[SQ * s + 1u]; let cn = mrk[cntAt(D.s.y + s)]; var F = 0.0;
  for (var e = 0u; e < 4u; e++) { if (((g >> e) & 1u) == 0u) { continue; } let sh = wetShare(s) * seamShare(D.s.y + 2u * s + (e >> 1u), e & 1u, cn); F += Wd.b.w * sh * sh * bitcast<f32>(lnk[ed[e]].z); } return F;
}
fn rkHit(id: u32, dt: f32) { // the stone meets the part id: what breaks, and the push on both
  let sp = X2(rkS[0].xyz, rkS[1].xyz); let ms = rkS[0].w; let t0 = rkS[2].w; let vm = rkS[3].xyz + 0.5 * (1.0 - t0) * dt * rkS[5].xyz; let M = rkMeet(id, sp, t0, dt, rkS[1].w, rkS[2].xyz, vm); if (M.t > 1.5) { return; }
  let s = (M.t - t0) * dt; let p = rkS[2].xyz + s * vm; var v = rkS[3].xyz + s * rkS[5].xyz; rkS[2] = vec4<f32>(p, M.t); rkS[3] = vec4<f32>(v, 1.0);
  var u = v; var K = 0.0; for (var e = 0u; e < M.m; e++) { u -= M.w[e] * vel[M.j[e]].xyz; K += M.w[e] * M.w[e] * pos[2u * M.j[e]].w; } let un = -dot(u, M.n); if (un <= 0.0) { return; } // u: the stone's speed as the part sees it, un: how fast it comes in
  if (onPlane(M.j.x)) { let rn = cross(p - rkB[0].xyz, M.n); K = 1.0 / rkB[0].w + dot(rn, mat3x3<f32>(rkB[1].xyz, rkB[2].xyz, rkB[3].xyz) * rn); } // the plane behind the part takes the push as one body, a lost piece as the part's own joints
  let mu = 1.0 / (1.0 / ms + K); let stick = id < D.s.y; var G = vec3<f32>(0.0, 15.0, 0.0); if (stick) { G = rkStick(id, M.w.y); } else { G.x = rkPaper(id - D.s.y); }
  let ua = length(u); let cs = un / ua; let R1 = rkS[1].w + 0.5 * Wd.q.y; let D1 = select(1.0, R1 * (1.0 - sqrt(max(0.0, 1.0 - cs * cs))), stick); let tc = select(dt, min(dt, 2.0 * R1 * cs / ua), stick); let bends = stick && G.z * D1 < G.x; let F = select(G.x, G.z * D1 * 2.0 / 3.0, bends); // D1: how far a stick has to go aside for the stone to pass it, tc: how long the two touch
  let W = F * min(Wd.q.y, D1); let broke = !bends && G.y > 0.5 && 0.5 * mu * un * un > W; let J = select(min(mu * un, F * tc), mu * (un - sqrt(max(0.0, un * un - 2.0 * W / mu))), broke);
  if (broke) { rkS[4].w = 1.0; let m0 = mrk[id]; let m1 = m0 | u32(G.y); mrk[id] = m1; if (stick) { let g0 = 3u * D.s.x + 1u + 16u * id; let mn = m1 & ~m0; if ((mn & B_I) != 0u) { old[g0] = vec4<f32>(vec3<f32>(0.0), old[g0].w); } if ((mn & B_J) != 0u) { old[g0 + 1u] = vec4<f32>(0.0); } } } // (marks: an end that cracks now drags from the design's own angle)
  let ut = u + un * M.n; let ul = length(ut); let q = J * M.n - select(0.0, min(RKF * J, mu * ul) / max(ul, 1e-9), ul > 1e-9) * ut; // ut: how it slides along the part
  v += q / ms; rkS[3] = vec4<f32>(v, 1.0); for (var e = 0u; e < M.m; e++) { let j = M.j[e]; let g = M.w[e] * pos[2u * j].w * q; vel[j] = vec4<f32>(vel[j].xyz - g, vel[j].w); old[3u * j + 2u] = vec4<f32>(old[3u * j + 2u].xyz - g, old[3u * j + 2u].w); } // as a kick's: the speed now, and in BDF2's history
  rkS[4] = vec4<f32>(rkS[4].x + 1.0, f32(id + 1u), rkS[4].z + J, rkS[4].w);
}
@compute @workgroup_size(64) fn rockS(@builtin(local_invocation_index) li: u32) { // one workgroup after over, in a step while a stone is in play, and on the way home, which takes them away
  let dt = old[3u * D.s.x].x; let np = D.s.y + nQ();
  for (var i = 0u; i < RKN; i++) {
    let o = rkAt(i);
    if (li == 0u) {
      if (S.kick.w > 1.5) { for (var c = 0u; c < 4u; c++) { old[o + c] = vec4<f32>(0.0); } }
      if (u32(S.rk[0].x + 0.5) == i + 1u) { old[o] = vec4<f32>(S.rk[1].xyz, S.rk[0].z); old[o + 1u] = vec4<f32>(0.0, 0.0, 0.0, S.rk[0].w); old[o + 2u] = vec4<f32>(S.rk[2].xyz, S.rk[1].w); old[o + 3u] = vec4<f32>(1.0, 0.0, 0.0, 0.0); }
      let c = old[o + 3u]; rkS[0] = old[o]; rkS[1] = old[o + 1u]; rkS[2] = vec4<f32>(0.0); rkS[3] = vec4<f32>(old[o + 2u].xyz, select(0.0, 1.0, c.x > 0.5 && c.x < 1.5)); rkS[4] = vec4<f32>(c.y, c.z, c.w, 0.0); let lf = old[o + 2u].w; rkS[5] = vec4<f32>(select(S.acc.xyz, vec3<f32>(0.0), lf > 0.5), lf); rkGo = select(0u, 1u, rkS[3].w > 0.5);
    }
    rkD[li] = 0u; rkD[li + 64u] = 0u; workgroupBarrier();
    let on = rkS[3].w > 0.5; let sp = X2(rkS[0].xyz, rkS[1].xyz); var a = vec4<f32>(0.0); var b = vec4<f32>(0.0); var c = vec4<f32>(0.0);
    if (on) { for (var j = li; j < D.s.x; j += 64u) { if (!onPlane(j) || gone(j)) { continue; } let m = 1.0 / pos[2u * j].w; let q = dif(xP(j), sp); a += m * vec4<f32>(q, 1.0); b += m * vec4<f32>(q * q, q.x * q.y); c += m * vec4<f32>(q.x * q.z, q.y * q.z, 0.0, 0.0); } }
    wa[li] = a; wb[li] = b; wc[li] = c; workgroupBarrier();
    for (var s = 32u; s > 0u; s = s >> 1u) { if (li < s) { wa[li] += wa[li + s]; wb[li] += wb[li + s]; wc[li] += wc[li + s]; } workgroupBarrier(); }
    if (li == 0u && on) { let M = max(wa[0].w, 1e-12); let q = wa[0].xyz / M; let d = wb[0].xyz - M * q * q; let xy = -(wb[0].w - M * q.x * q.y); let xz = -(wc[0].x - M * q.x * q.z); let yz = -(wc[0].y - M * q.y * q.z);
      let I = inv3(mat3x3<f32>(vec3<f32>(d.y + d.z, xy, xz), vec3<f32>(xy, d.x + d.z, yz), vec3<f32>(xz, yz, d.x + d.y))); rkB[0] = vec4<f32>(q, M); rkB[1] = vec4<f32>(I[0], 0.0); rkB[2] = vec4<f32>(I[1], 0.0); rkB[3] = vec4<f32>(I[2], 0.0); }
    workgroupBarrier();
    for (var h = 0u; h < RKH; h++) {
      if (workgroupUniformLoad(&rkGo) == 0u) { break; } var bt = 1.0e9; var bi = NONE; let r = rkS[1].w; let t0 = rkS[2].w; let p = rkS[2].xyz; let vm = rkS[3].xyz + 0.5 * (1.0 - t0) * dt * rkS[5].xyz;
      for (var id = li; id < np; id += 64u) { if (((rkD[id >> 5u] >> (id & 31u)) & 1u) != 0u) { continue; } let t = rkMeet(id, sp, t0, dt, r, p, vm).t; if (t > 1.5) { continue; } let c4 = floor(2048.0 * t + 0.5); if (c4 < bt || (c4 == bt && placeOf(id) < placeOf(bi))) { bt = c4; bi = id; } } // in 2048ths of the slot: parts that meet at one joint come in their own order, and no rounding picks
      ovr[li] = bt; ovi[li] = bi; workgroupBarrier();
      for (var s = 32u; s > 0u; s = s >> 1u) { if (li < s) { let t2 = ovr[li + s]; let i2 = ovi[li + s]; if (t2 < ovr[li] || (t2 == ovr[li] && placeOf(i2) < placeOf(ovi[li]))) { ovr[li] = t2; ovi[li] = i2; } } workgroupBarrier(); }
      if (li == 0u) { let id = ovi[0]; if (id == NONE) { rkGo = 0u; } else { rkD[id >> 5u] = rkD[id >> 5u] | (1u << (id & 31u)); rkHit(id, dt); } }
      workgroupBarrier(); storageBarrier();
    }
    var push = vec4<f32>(0.0); let sl = (1.0 - rkS[2].w) * dt; let e = rkS[2].xyz + sl * (rkS[3].xyz + 0.5 * sl * rkS[5].xyz); let ve = rkS[3].xyz + sl * rkS[5].xyz; // build 245: what broke off and lies in the stone's way goes with it: each joint that the stone has inside takes its speed, by its own mass
    if (on && rkS[4].w > 0.5) { for (var j = li; j < D.s.x; j += 64u) { if (gone(j)) { continue; } let nv = e - dif(xP(j), sp); let l = length(nv); if (l >= rkS[1].w - 2.0 * Wd.q.y || l < 1e-6) { continue; } let n = nv / l; let un = -dot(n, ve - vel[j].xyz); if (un <= 0.0) { continue; }
      let im = pos[2u * j].w; let q = un / (1.0 / rkS[0].w + im) * n; push += vec4<f32>(q, 0.0); vel[j] = vec4<f32>(vel[j].xyz - im * q, vel[j].w); old[3u * j + 2u] = vec4<f32>(old[3u * j + 2u].xyz - im * q, old[3u * j + 2u].w); } }
    wa[li] = push; workgroupBarrier(); for (var s = 32u; s > 0u; s = s >> 1u) { if (li < s) { wa[li] += wa[li + s]; } workgroupBarrier(); } storageBarrier();
    if (li == 0u && on) {
      let s = (1.0 - rkS[2].w) * dt; let v = rkS[3].xyz; var x = mov(sp, rkS[2].xyz + s * (v + 0.5 * s * rkS[5].xyz)); var w = v + s * rkS[5].xyz + wa[0].xyz / rkS[0].w; let lf = max(0.0, rkS[5].w - 1.0); var k = select(1.0, 2.0, rkS[5].w > 0.5 && lf < 0.5);
      let z = groundZ(x.h.x + x.l.x, x.h.y + x.l.y) + rkS[1].w; if (Wd.n.y > 0u && x.h.z + x.l.z <= z) { x = X2(vec3<f32>(x.h.xy, z), vec3<f32>(x.l.xy, 0.0)); w = vec3<f32>(0.0); k = 2.0; } // on the ground it lies still (a fist that is done keeps its speed, for the bird)
      old[o] = vec4<f32>(x.h, rkS[0].w); old[o + 1u] = vec4<f32>(x.l, rkS[1].w); old[o + 2u] = vec4<f32>(w, lf); old[o + 3u] = vec4<f32>(k, rkS[4].xyz);
    }
    workgroupBarrier();
  }
}

fn stress(t: u32) -> f32 { let lt = lnk[t]; let d = bitcast<f32>(lt.z); return max(0.0, 2.0 * lne[3u * t].w * (length(dif(xP(lt.y), xP(lt.x))) - d) / d); } // a paper tie's strips' stress (N/m): 2 k (l - d) / d on its square's diagonal d in pull, and none in push (Tony at build 117)
var<workgroup> ovr: array<f32, 64>; var<workgroup> ovi: array<u32, 64>; var<workgroup> ovn: array<u32, 64>;
const WIND = 1.25; const GALE = 0.57; // proc/loot.js's (test/unit_loot.js holds them together)
fn ovPart(w: u32) -> u32 { return w; } // where part holds the squares' workgroups' answers, a vec4 each: the most past its limit, its seam (below 0: none), how many flags
@compute @workgroup_size(64) fn over(@builtin(local_invocation_index) li: u32, @builtin(workgroup_id) wg: vec3<u32>) { // build 190 (Tony, 2026-12-16, 21:25 to 21:41; test/cpu_step.js's over), one workgroup after press: overspeed. While
  // the air acts, a glued paper seam of the plane lets go when its square's airspeed (the mean velocity of its four corners, less the wind) passes Wd.s.y times the seam's dice, one seam at a
  // time: the charge (pcs's header + 8) fills with the slots' game time in whole microseconds up to Wd.s.z, and when it is full the seam most past its limit lets go (the lowest seam on a tie)
  // and the charge empties. Its edge's bit is a peel's, so the summary counts it and the pieces' search starts, and papS flaps the square, or lets it fly when its last seam goes.
  // Build 191 (Tony's A of 2026-12-17, 21:55): the air's pull on a square is shared by the seams that still hold it, so each seam's limit is times sqrt(held seams / seams when whole).
  // Build 192 (Tony's answer of 2026-12-17, 22:08: the spider skips paper that would peel again): each square that is not whole, with its four corners on the plane, gets the paper's flag
  // (poffAt) when one of its seams, patched now with the dice of its next build and whole (no zip), would stand past its limit; from the marks before this slot's seam lets go. Their count
  // goes into the summary's word 35, so the page reads the structure again when it changes (proc/main.js's watch). With the air off there are none
  // Build 221: the flag's bit 1 (2) stands for a square that is out of its shape: new paper on it would let go at once (shape), with the air on or off. Its bit 2 (4): a bare square whose corner stood off its shape by the part Wd.cap[9].w of what paper takes needs a stick across (Tony: "as needed"). It stays until something is on the square
  let P0 = poffAt(0u); let air = airOn();
  let H = pcH(); let full = u32(Wd.s.z); let c = select(pcs[H + 8u], min(full, pcs[H + 8u] + u32(round(yb[yh()].x * 1.0e6))), air); let go = air && c >= full;
  var br = 0.0; var bi = NONE; var nf = 0u;
  // Build 400: a thread a square, and over1 takes the most past its limit. Up to build 399 one workgroup took all squares of the frame, 13 of them a thread, one after the other: 0.18 ms on Tony's phone (his log of build 396)
  for (var s = 64u * wg.x + li; s < nQ(); s = NONE) {
    let m = mrk[D.s.y + s]; let cr = sqr[SQ * s]; let was = mrk[P0 + s] & 4u; mrk[P0 + s] = 0u;
    if ((m == 0u && !go) || !(onHere(cr.x) && onHere(cr.y) && onHere(cr.z) && onHere(cr.w))) { continue; } // the plane's paper only: debris keeps its paper until it leaves
    let sp = length(0.25 * (vel[cr.x].xyz + vel[cr.y].xyz + vel[cr.z].xyz + vel[cr.w].xyz) - S.wind.xyz); let ed = sqr[SQ * s + 1u]; let cn = mrk[cntAt(D.s.y + s)]; let lim = Wd.s.y * select(1.0, WIND + GALE * f32((cn >> 16u) & 255u) / SEAM, (cn & 0xF000u) != 0u); // build 341: feathers stand more speed, the better the more (proc/loot.js's windOf)
    if (m != 0u) { // build 192: the paper's flag
      var f = select(0u, 2u, shape(s, select(15u, 7u, ed.w == NONE), cn + 1u) != 0u || thruAt(cr.x) || thruAt(cr.y) || thruAt(cr.z) || thruAt(cr.w)); // build 230: a joint with no glued end left holds no new paper either
      for (var e = 0u; e < 4u; e++) { if (air && ed[e] != NONE && sp / (lim * seamShare(D.s.y + 2u * s + (e >> 1u), e & 1u, cn + 1u)) >= 1.0) { f |= 1u; } }
      if (m == Q_NONE) { let t0 = lnk[D.s.y + 2u * s]; let t1 = lnk[D.s.y + 2u * s + 1u]; f |= select(was, 4u, max(far(t0.x, t0.y, bitcast<f32>(t0.z)), far(t1.x, t1.y, bitcast<f32>(t1.z))) >= Wd.b.x * Wd.cap[9].w); }
      mrk[P0 + s] = f; nf += min(f, 1u);
    }
    if (go && (m & 15u) != 15u) {
      var gw = 0u; var g = 0u;
      for (var e = 0u; e < 4u; e++) { let k = ed[e]; if (k == NONE) { continue; } gw += 1u; if (((m >> e) & 1u) == 0u && (mrk[k] & (B_SNAP | B_SEV)) == 0u) { g += 1u; } } // its seams when whole (4, or 3 on a flap's strip), and those that hold now
      let zip = sqrt(f32(g) / f32(gw));
      for (var e = 0u; e < 4u; e++) {
        let k = ed[e];
        if (k == NONE || ((m >> e) & 1u) != 0u || (mrk[k] & (B_SNAP | B_SEV)) != 0u) { continue; } // a seam that holds (glued)
        let r = sp / (lim * zip * seamShare(D.s.y + 2u * s + (e >> 1u), e & 1u, cn));
        if (r >= 1.0 && r > br) { br = r; bi = 4u * s + e; }
      }
    }
  }
  ovr[li] = br; ovi[li] = bi; ovn[li] = nf; workgroupBarrier();
  for (var w = 32u; w > 0u; w = w >> 1u) {
    if (li < w) { let r2 = ovr[li + w]; let i2 = ovi[li + w]; if (r2 > ovr[li] || (r2 == ovr[li] && i2 < ovi[li])) { ovr[li] = r2; ovi[li] = i2; } ovn[li] = ovn[li] + ovn[li + w]; }
    workgroupBarrier();
  }
  if (li == 0u) { part[ovPart(wg.x)] = vec4<f32>(ovr[0], select(f32(ovi[0]), -1.0, ovi[0] == NONE), f32(ovn[0]), 0.0); }
}
@compute @workgroup_size(64) fn over1(@builtin(local_invocation_index) li: u32) { // build 400: over's end, one workgroup: the one seam that lets go, and the charge. A lane a workgroup of over (13 in the frame, and never more than 64: a frame holds 4096 parts)
  let H = pcH(); let air = airOn(); let full = u32(Wd.s.z); var p = vec4<f32>(0.0, -1.0, 0.0, 0.0); if (li < (nQ() + 63u) / 64u) { p = part[ovPart(li)]; }
  ovr[li] = p.x; ovi[li] = select(u32(p.y + 0.5), NONE, p.y < 0.0); ovn[li] = u32(p.z + 0.5); workgroupBarrier();
  for (var w = 32u; w > 0u; w = w >> 1u) {
    if (li < w) { let r2 = ovr[li + w]; let i2 = ovi[li + w]; if (r2 > ovr[li] || (r2 == ovr[li] && i2 < ovi[li])) { ovr[li] = r2; ovi[li] = i2; } ovn[li] = ovn[li] + ovn[li + w]; }
    workgroupBarrier();
  }
  if (li == 0u) { var cc = select(pcs[H + 8u], min(full, pcs[H + 8u] + u32(round(yb[yh()].x * 1.0e6))), air); let b = ovi[0]; if (b != NONE) { let q = D.s.y + (b >> 2u); mrk[q] = mrk[q] | (1u << (b & 3u)); cc = 0u; } pcs[H + 8u] = cc; sum[S.n.w * SUMV + 8u].w = bitcast<f32>(ovn[0]); }
}

fn far(i: u32, j: u32, L: f32) -> f32 { return abs(length(dif(xP(j), xP(i))) - L) / L; } // how far the joints i and j stand off the length L, over L
fn freeSide(a: f32, r: f32, b: f32, A: f32, B: f32) -> f32 { // the length at rest of a strip's free side, from its spars a and b, its root r and its two diagonals (test/cpu_step.js's freeSide)
  let x0 = (a * a + r * r - A * A) / (2.0 * r); let x3 = r - (b * b + r * r - B * B) / (2.0 * r); return length(vec2<f32>(x3 - x0, sqrt(max(0.0, b * b - (r - x3) * (r - x3))) - sqrt(max(0.0, a * a - x0 * x0))));
}
fn shape(s: u32, held: u32, ct: u32) -> u32 { // build 221 (Tony, 2026-12-24, 09:57: "when a square deforms, at least two sides of the paper must have come loose."; test/cpu_step.js's shapeOf has the law): the sides of square s whose paper lets go because the square lost its shape, as bits. A side off its length by
  // the glue's break bend lets its own seam go (a strip's free side: the weaker of its two spars' seams). A corner off its angle by twice that bend lets the weaker of its two seams go. When that leaves one loose side alone, the weaker of its two neighbors goes too. held: the sides that hold the paper, as bits. ct: the count of the square's builds, for its seams' dice
  let c = sqr[SQ * s]; let ed = sqr[SQ * s + 1u]; let k0 = D.s.y + 2u * s; var sd = vec4<f32>(1.0); var L = array<f32, 6>(); var N = array<f32, 6>(); var go = 0u;
  for (var w = 0u; w < 2u; w++) { L[4u + w] = bitcast<f32>(lnk[k0 + w].z); N[4u + w] = length(dif(xP(c[w + 2u]), xP(c[w]))); }
  for (var e = 0u; e < 4u; e++) { let k = ed[e]; N[e] = length(dif(xP(c[(e + 1u) & 3u]), xP(c[e]))); if (k == NONE) { L[e] = freeSide(L[0], L[1], L[2], L[4], L[5]); } else { L[e] = bitcast<f32>(lnk[k].z); sd[e] = seamShare(k0 + (e >> 1u), e & 1u, ct); } }
  for (var e = 0u; e < 4u; e++) {
    let free = ed[e] == NONE; if (!(((held >> e) & 1u) == 1u || (free && (held & 5u) == 5u))) { continue; }
    if (abs(N[e] - L[e]) / L[e] >= Wd.b.x * select(sd[e], min(sd.x, sd.z), free)) { go |= select(1u << e, select(4u, 1u, sd.x <= sd.z), free); }
  }
  for (var q = 0u; q < 4u; q++) { // the corner q lies between the sides p and q, and it faces the diagonal between its two neighbors
    let p = (q + 3u) & 3u; let on = held & ~go; if (((on >> q) & 1u) == 0u || ((on >> p) & 1u) == 0u) { continue; }
    let w = 5u - (q & 1u); let u = (L[q] * L[q] + L[p] * L[p] - L[w] * L[w]) / (2.0 * L[q] * L[p]); let v = (N[q] * N[q] + N[p] * N[p] - N[w] * N[w]) / (2.0 * N[q] * N[p]);
    if (abs(v - u) >= 2.0 * Wd.b.x * min(sd[q], sd[p]) * sqrt(max(0.0, 1.0 - u * u))) { go |= 1u << select(p, q, sd[q] <= sd[p]); }
  }
  if (go != 0u) { let loose = 15u & ~(held & ~go); if (countOneBits(loose) == 1u) { let e = firstTrailingBit(loose); let a = (e + 1u) & 3u; let b = (e + 3u) & 3u; go |= 1u << select(b, a, sd[a] <= sd[b]); } }
  return go;
}
fn peel(s: u32) { // square s's glued edges at the slot's end (test/cpu_step.js's peelOf). Tony at build 110: the paper's outermost layer peels, and the glue left keeps its place. Kendall's peel: a pull P per
  // width that leaves the glue at the angle a peels at P (1 - cos a) = the peel energy. The pull across an edge comes from the strips of the ties' fields that meet it with their other edge glued, each half
  // a strip's stress (a pull: the paper holds no push), and a is the angle between the paper, from the edge to the far edge's middle, and its stick's glued face, turned by the turns at the stick's glued ends. The paper
  // covers the face's outside (Tony at build 111), so it peels only when it leaves the face outward, and a paper that turns the other way wraps around the stick's edge. A stick with no glue left
  // turns with the paper, and a snapped stick holds none. The inputs are the breaks at the slot's start (brk: glue0's copy), so no square reads a stick that this kernel writes
  let k = D.s.y + s; var m = mrk[k]; let ed = sqr[SQ * s + 1u];
  if (bursts() && !noPaper(m) && (m & 15u) != 15u) { let q = sqr[SQ * s]; if (burstAt(0.5 * (pos[2u * q.x].xyz + pos[2u * q.z].xyz)) >= BURST_P) { mrk[k] = m | 15u; return; } } // an air burst takes the paper off its sticks
  if (freeIn(ed.x) || freeIn(ed.y) || freeIn(ed.z) || (ed.w != NONE && freeIn(ed.w))) { return; } // build 239: a square at a stick that is free holds nothing, so nothing pulls on its glue
  if ((m & 15u) == 15u) {
    if ((m & (ACROSS | SPLIT)) == ACROSS) { // build 221 (test/cpu_step.js's acrossOf): the stick across. The pull of the square's tie that is longer than its rest is the stick's pull or its push, and past its weaker glued end's grip that end lets go
      let t0 = D.s.y + 2u * s; var P = 0.0; for (var w = 0u; w < 2u; w++) { let lt = lnk[t0 + w]; P = max(P, kOf(t0 + w) * (length(dif(xP(lt.y), xP(lt.x))) - bitcast<f32>(lt.z))); }
      let t = t0 + ((m >> 9u) & 1u); if (P >= Wd.p.x * min(glueShare(t, 0u, mrk[cntAt(k)]), glueShare(t, 1u, mrk[cntAt(k)]))) { mrk[k] = m | SPLIT; }
    }
    return;
  }
  let c = sqr[SQ * s];
  var a = vec4<f32>(glued(m, 0u, brk(ed.x)), glued(m, 1u, brk(ed.y)), glued(m, 2u, brk(ed.z)), select(glued(m, 3u, brk(min(ed.w, D.s.y - 1u))), 0.0, ed.w == NONE)); // a strip's free edge holds nothing, and has no glue to peel
  let tA = D.s.y + 2u * s; let sA = stress(tA); let sB = stress(tA + 1u);
  for (var e = 0u; e < 4u; e += 1u) {
    let st = min(ed[e], D.s.y - 1u); let b = brk(st);
    if (a[e] < 0.5 || (b & 3u) == 3u) { continue; }
    let P = 0.5 * (a[e ^ 1u] * sA + a[3u - e] * sB); // tie A's half with edge e ^ 1, tie B's half with edge 3 - e
    let lk = lnk[st]; let r = normalize(dif(xP(lk.y), xP(lk.x)));
    var v = 0.5 * (dif(xP(c[(e + 3u) & 3u]), xP(c[e])) + dif(xP(c[(e + 2u) & 3u]), xP(c[(e + 1u) & 3u])));
    v = normalize(v - dot(v, r) * r); // the paper's way from the edge
    let u4 = bitcast<vec4<f32>>(sqr[SQ * s + 2u + e]); let u0 = u4.xyz;
    var u = select(vec3<f32>(0.0), qrot(trn[2u * lk.x], u0), (b & B_I) == 0u) + select(vec3<f32>(0.0), qrot(trn[2u * lk.y], u0), (b & B_J) == 0u);
    u = normalize(u - dot(u, r) * r); // the glued face's way from the edge
    let nf = u4.w * cross(r, u); // the face's outside
    let sh = wetShare(s) * seamShare(D.s.y + 2u * s + (e >> 1u), e & 1u, mrk[cntAt(k)]); if (select(0.0, P * (1.0 - dot(v, u)), P > 0.0 && dot(v, nf) > 0.0) >= Wd.b.w * sh * sh) { m = m | (1u << e); } // build 182: each seam's own dice
  }
  { let bt = bitten(k); if (bt.y > 0.0) { m = m | biteEdges(s, m, a, bt.x, bt.y); } } // build 237: a beak on it
  // Build 148, the band (test/cpu_step.js's peelOf has the reasons): a square that holds by two edges that face each other, and by no other. The paper pulls along itself, so Kendall's peel keeps
  // its elastic part, P^2 / (2 E t) with E t = 2 k as in the ties' strips. P: the pull of the paper's most stretched line between the two edges, a diagonal (a tie's own strip) or a side from
  // corner to corner. The weaker glue line lets go, by the glue's seeded scatter (edge e is end e & 1 of the square's tie e >> 1), and its peel energy goes with the square of its share
  let ba = a.x * a.z * (1.0 - a.y) * (1.0 - a.w); let bb = a.y * a.w * (1.0 - a.x) * (1.0 - a.z);
  if (ba + bb > 0.5) {
    let e0 = select(1u, 0u, ba > 0.5); let e1 = e0 + 2u; let kT = lne[3u * tA].w; var P = max(sA, sB);
    for (var t = 1u; t < 4u; t += 2u) {
      let f = (e0 + t) & 3u; let st = ed[f];
      if (st == NONE) { continue; }
      let L = bitcast<f32>(lnk[st].z); P = max(P, 2.0 * kT * (length(dif(xP(c[(f + 1u) & 3u]), xP(c[f]))) - L) / L);
    }
    let s0 = seamShare(D.s.y + 2u * s + (e0 >> 1u), e0 & 1u, mrk[cntAt(k)]); let s1 = seamShare(D.s.y + 2u * s + (e1 >> 1u), e1 & 1u, mrk[cntAt(k)]); let sw = wetShare(s) * min(s0, s1); // build 182: the seams' dice
    if (P * P / (4.0 * kT) - Wd.b.w * sw * sw >= 0.0) { m = m | (17u << select(e1, e0, s0 <= s1)); } // bit e: the edge let go. Bit 4 + e: as a band's line, so the summary's count of peeled edges leaves it out (sum1)
  }
  for (var e = 0u; e < 4u; e += 1u) { if (ed[e] != NONE && (thruAt(c[e]) || thruAt(c[(e + 1u) & 3u]))) { m = m | (1u << e); } } // build 230: a joint with no glued end left holds no paper, so the two edges that meet there let go
  mrk[k] = m | shape(s, u32(a.x) | (u32(a.y) << 1u) | (u32(a.z) << 2u) | (u32(a.w) << 3u), mrk[cntAt(k)]); // build 221: and a square that lost its shape
}

// ---- The coarse correction on fixed blocks (build 227; Tony, 2026-12-22, 20:11: "I'm trying to integrate the expensive part the cpu is doing into what the GPU is doing."). proc/blocks.js makes the blocks and the tables once, from the
// design; test/cpu_step.js's coarse is the same in f64. Each block moves as a rigid body about its center: a shift t and a turn w, so its point at r from the center moves by t + w x r. In each round:
// - blkK adds up each edge's stiffness, on the turn and the shift of its later block against its earlier one, from the links that cross between the two as they are on and stand now, and writes the matrix between the two blocks
// - blkA adds up, in a frame in pieces, each block's links to joints that take no part
// - blkD adds up each block's own matrix (its joints' inertia, the air's damping, their contacts, and its edges) and its right side, the gradient's force on its shift and its turn
// - the blocks are solved together exactly, in packs (build 387): a workgroup holds all matrices of a few blocks that hang together, takes one block after the other out of them, and says what that takes from the blocks of the packs above
//   (blkP); then the answers, the highest pack first (blkU)
// - blkZ gives each joint its block's move. The line search takes the length, for each piece, as before.
// Numbers: D.b = where in blt the joints' blocks, the blocks, the edges and the edges' lanes start; D.v = in blm (from its second number on) the joints' part, the blocks' matrices (7 vec4s each), their right
// sides (2 each); D.w = the edges' stiffness (7 each), the matrices between two blocks (9 each), the count of blocks, the blocks' links to joints that take no part (7 each)
const DIAG = 0x40000000u; const FRESH = 0x80000000u; // a target's word (proc/blocks.js): a block's own matrix; a place that starts from zero
struct B3 { a: mat3x3<f32>, b: mat3x3<f32>, c: mat3x3<f32>, } // a symmetric 6 by 6 [[a, b], [b^T, c]], or its factor's inverse [[a, 0], [b, c]]
struct B4 { a: mat3x3<f32>, b: mat3x3<f32>, c: mat3x3<f32>, d: mat3x3<f32>, } // a 6 by 6 [[a, b], [c, d]]
const Z3 = mat3x3<f32>(vec3<f32>(0.0), vec3<f32>(0.0), vec3<f32>(0.0));
fn rd7(o: u32) -> B3 { let p = blm[o]; let q = blm[o + 1u]; let r = blm[o + 2u]; let s = blm[o + 3u]; let t = blm[o + 4u]; let u = blm[o + 5u]; let v = blm[o + 6u];
  return B3(mat3x3<f32>(p.xyz, q.xyz, r.xyz), mat3x3<f32>(s.xyz, t.xyz, u.xyz), mat3x3<f32>(vec3<f32>(p.w, q.w, r.w), vec3<f32>(s.w, t.w, u.w), v.xyz)); }
fn wr7(o: u32, M: B3) { blm[o] = vec4<f32>(M.a[0], M.c[0].x); blm[o + 1u] = vec4<f32>(M.a[1], M.c[0].y); blm[o + 2u] = vec4<f32>(M.a[2], M.c[0].z); blm[o + 3u] = vec4<f32>(M.b[0], M.c[1].x); blm[o + 4u] = vec4<f32>(M.b[1], M.c[1].y); blm[o + 5u] = vec4<f32>(M.b[2], M.c[1].z); blm[o + 6u] = vec4<f32>(M.c[2], 0.0); }
fn wr9(o: u32, M: B4) { blm[o] = vec4<f32>(M.a[0], M.d[0].x); blm[o + 1u] = vec4<f32>(M.a[1], M.d[0].y); blm[o + 2u] = vec4<f32>(M.a[2], M.d[0].z); blm[o + 3u] = vec4<f32>(M.b[0], M.d[1].x); blm[o + 4u] = vec4<f32>(M.b[1], M.d[1].y); blm[o + 5u] = vec4<f32>(M.b[2], M.d[1].z);
  blm[o + 6u] = vec4<f32>(M.c[0], M.d[2].x); blm[o + 7u] = vec4<f32>(M.c[1], M.d[2].y); blm[o + 8u] = vec4<f32>(M.c[2], M.d[2].z); }
fn bof(j: u32) -> u32 { return blt[D.b.x + j]; } // joint j's block
fn bctr(b: u32) -> u32 { return u32(blm[b].x); } // block b's center: a joint of its own piece (blkR)
fn bjoin(j: u32) -> bool { return blm[D.v.y + j].x > 0.5; } // joint j takes part: it is in the step, and its block belongs to its piece
fn blever(j: u32, c: u32) -> mat3x3<f32> { return skew(dif(xC(c), xC(j))); } // the matrix of w x r for a turn w, r joint j's place from the center c

@compute @workgroup_size(64) fn blkR(@builtin(global_invocation_id) gi: vec3<u32>) { // once a slot, a thread a block (test/cpu_step.js's pieceOfBlocks): the block's own piece: the plane's, if it holds one of its joints,
  // and else the one that holds most of its joints (the least label on a tie). Its center, that piece's first joint in the block, and which joints take part. A joint of another piece, or one that is not in the step, moves by its sweeps and its own rigid fit
  let b = gi.x;
  if (b >= D.w.z) { return; }
  let o = D.b.y + 4u * b; let j0 = blt[o]; let m = min(blt[o + 1u], 32u);
  let main = pcs[3u * D.s.x]; var lab: array<u32, 32>; var js: array<u32, 32>; var bn = 0u; var bl = NONE; var at = 0u; var mix = vec4<bool>(false);
  for (var i = 0u; i < m; i += 4u) { let q = min(vec4<u32>(i, i + 1u, i + 2u, i + 3u), vec4<u32>(m - 1u)); let j = vec4<u32>(blt[j0 + q.x], blt[j0 + q.y], blt[j0 + q.z], blt[j0 + q.w]); let g = pcG(); let l = select(vec4<u32>(pcs[j.x], pcs[j.y], pcs[j.z], pcs[j.w]), vec4<u32>(NONE), vec4<u32>(pcs[g + j.x], pcs[g + j.y], pcs[g + j.z], pcs[g + j.w]) != vec4<u32>(0u)); lab[q.x] = l.x; lab[q.y] = l.y; lab[q.z] = l.z; lab[q.w] = l.w; js[q.x] = j.x; js[q.y] = j.y; js[q.z] = j.z; js[q.w] = j.w; mix = mix | ((l != vec4<u32>(NONE)) & (l != vec4<u32>(main))); } // (build 373: four joints a turn)
  if (!any(mix)) { for (var i = m; i > 0u; i--) { if (lab[i - 1u] == main) { bn += 1u; at = js[i - 1u]; } } if (bn > 0u) { bn += 64u; bl = main; } } // build 400: a block with no joint of another piece, as all are in a whole plane
  else { for (var i = 0u; i < m; i++) { let l = lab[i]; if (l == NONE) { continue; } var c = select(0u, 64u, l == main); for (var q = 0u; q < m; q++) { if (lab[q] == l) { c++; } } if (c > bn || (c == bn && l < bl)) { bn = c; bl = l; at = js[i]; } } }
  var odd = 0.0; for (var i = 0u; i < m; i++) { blm[D.v.y + js[i]] = vec4<f32>(select(0.0, 1.0, bn > 0u && lab[i] == bl), 0.0, 0.0, 0.0); if (lab[i] != NONE && lab[i] != bl) { odd = 1.0; } }
  blm[b] = vec4<f32>(f32(at), f32(bn), 0.0, odd); // odd (build 382): 1 when a joint of another piece stands in the block (blkA)
}
@compute @workgroup_size(64) fn blkK(@builtin(local_invocation_index) li: u32, @builtin(workgroup_id) wg: vec3<u32>) { // the edges: whole edges packed in a workgroup, a lane a link (proc/blocks.js's lanes). A link's share is its own block at its joint in the later block, as that joint's sweep has it (addLink): a move of
  // both blocks as one costs a link nothing, so the matrix holds the frame's stiffness against bends alone. blkKF, with no contact code, is free flight's
  if (D.s.w != 0u) { let calm = (uflags(li) & F_CALM) != 0u; if (li == 0u && wg.x == 0u) { blm[D.s.w - 1u] = vec4<f32>(select(0.0, 1.0, calm), 0.0, 0.0, 0.0); } if (calm) { return; } } // build 385: and the word for the kernels of this round that have no header (rests)
  let t = D.b.w + 3u * (64u * wg.x + li); let e = blt[t]; let lead = blt[t + 1u]; let m = blt[t + 2u]; let live = m > 0u; let w = D.b.z + 5u * e;
  var K = B3(Z3, Z3, Z3); var cb = 0u; var q0 = 0u; var q1 = 0u; var one = 0.0; // one: links with one joint alone that takes part
  if (live) {
    cb = bctr(blt[w + 1u]); q0 = blt[w + 3u]; q1 = blt[w + 4u];
    for (var q = q0 + li - lead; q < q1; q += m) {
      let k = blt[q] >> 1u; let end = blt[q] & 1u; let lk = lnk[k]; let J = select(lk.x, lk.y, end == 1u); let O = select(lk.y, lk.x, end == 1u);
      if (!bjoin(J) || !bjoin(O)) { one += select(0.0, 1.0, (bjoin(J) || bjoin(O)) && grips(k)); continue; } if (hasPoint(k)) { one += 1024.0; } // (build 373: and 1024 for each link with a stick's point, so that the first lane looks through them only when there is one)
      var T = J6(vec3<f32>(0.0), vec3<f32>(0.0), Z3, Z3, Z3); addLink(k, end, stickC(k), qc[J], qc[O], &T);
      let X = blever(J, cb); let AX = T.A * X + T.B; K.a += T.A; K.b += AX; K.c += transpose(X) * AX + transpose(T.B) * X + T.C;
    }
  }
  let o = li - lead; let most = blt[D.u.x + wg.x]; // the edge's lanes add up in a tree (wt)
  var p0 = vec4<f32>(K.a[0], K.c[0].x); var p1 = vec4<f32>(K.a[1], K.c[0].y); var p2 = vec4<f32>(K.a[2], K.c[0].z); var p3 = vec4<f32>(K.b[0], K.c[1].x); var p4 = vec4<f32>(K.b[1], K.c[1].y); var p5 = vec4<f32>(K.b[2], K.c[1].z); var p6 = vec4<f32>(K.c[2], one);
  for (var s = 1u; s < most; s *= 2u) { let at = o & (2u * s - 1u);
    if (at == s) { let h = &wt[li]; (*h)[0] = p0; (*h)[1] = p1; (*h)[2] = p2; (*h)[3] = p3; (*h)[4] = p4; (*h)[5] = p5; (*h)[6] = p6; }
    workgroupBarrier();
    if (at == 0u && o + s < m) { let h = &wt[li + s]; p0 += (*h)[0]; p1 += (*h)[1]; p2 += (*h)[2]; p3 += (*h)[3]; p4 += (*h)[4]; p5 += (*h)[5]; p6 += (*h)[6]; }
  }
  if (!live || o != 0u) { return; }
  K = B3(mat3x3<f32>(p0.xyz, p1.xyz, p2.xyz), mat3x3<f32>(p3.xyz, p4.xyz, p5.xyz), mat3x3<f32>(vec3<f32>(p0.w, p1.w, p2.w), vec3<f32>(p3.w, p4.w, p5.w), p6.xyz)); wr7(D.w.x + 7u * e, K); let pts = floor(p6.w / 1024.0); blm[D.w.x + 7u * e + 6u].w = p6.w - 1024.0 * pts;
  let ca = bctr(blt[w]); let Xd = blever(cb, ca); let Xt = transpose(Xd); var M = B4((-1.0) * K.a, (-1.0) * K.b, (-1.0) * (Xt * K.a + transpose(K.b)), (-1.0) * (Xt * K.b + K.c)); // the earlier block's turn moves the later one's center: the matrix between the two
  if (TOUCH && pts > 0.5) { // a stick's contact point between the two blocks: its joints share its move
    for (var q = q0; q < q1; q++) { let k = blt[q] >> 1u; let end = blt[q] & 1u; if (!hasPoint(k)) { continue; } let lk = lnk[k]; let J = select(lk.x, lk.y, end == 1u); let O = select(lk.y, lk.x, end == 1u); if (!bjoin(J) || !bjoin(O)) { continue; }
      let pw = pointW(k, end); let H = (pw * (1.0 - pw)) * pointT(k, movC(lk.x), movC(lk.y)).Hs; let XJ = blever(J, cb); let XO = transpose(blever(O, ca)); let HX = H * XJ; M.a += H; M.b += HX; M.c += XO * H; M.d += XO * HX; }
  }
  wr9(D.w.y + 9u * blt[w + 2u], M);
}
@compute @workgroup_size(64) fn blkA(@builtin(global_invocation_id) gi: vec3<u32>) { // a frame in pieces: a link from the block to a joint that takes no part (blkR) holds the block as a link to a point that stands. blkK counted these links at each edge, so in a whole frame a thread reads its edges' counts alone
  // Build 382 (Tony, 2026-12-30, 10:09: "we keep exploding when we get fully repaired after a bad crash."): and so does a link to such a joint within the block (odd). Two pieces share no link, but the search for the pieces needs three steps after the spider glued two of them together, or a web joined them. Until then such a link pushed the
  // block, and its stiffness stood nowhere. With all of the solve the search along the correction kept its length small. With one round nothing did: the plane left that joint behind 300 times further in each step, and it flew apart
  if (spared()) { return; }
  let b = gi.x;
  if (b >= D.w.z) { return; }
  // Build 400: only a link that holds something counts (grips). Up to build 399 the links to parts that are not built counted too, 107 to 197 of them in each whole plane of the frame, and the threads added up zeros: 0.43 ms a run on Tony's phone (his log of build 396), a tenth of a step in free flight. And a thread asks for the counts of four edges at a time
  let o = D.b.y + 4u * b; let c0 = bctr(b); var K = B3(Z3, Z3, Z3); var any = 0.0; let q0 = blt[o + 2u]; let q1 = q0 + blt[o + 3u];
  for (var p = q0; p < q1; p += 4u) {
    let i = min(vec4<u32>(p, p + 1u, p + 2u, p + 3u), vec4<u32>(q1 - 1u)); let es = vec4<u32>(blt[i.x], blt[i.y], blt[i.z], blt[i.w]); let at = vec4<u32>(D.w.x + 6u) + 7u * (es >> vec4<u32>(1u)); let one = vec4<f32>(blm[at.x].w, blm[at.y].w, blm[at.z].w, blm[at.w].w);
    for (var u = 0u; u < min(4u, q1 - p); u++) {
    if (one[u] < 0.5) { continue; }
    let e = es[u] >> 1u; let late = (es[u] & 1u) == 1u; let w = D.b.z + 5u * e;
    for (var t = blt[w + 3u]; t < blt[w + 4u]; t++) {
      let k = blt[t] >> 1u; let end = select(1u - (blt[t] & 1u), blt[t] & 1u, late); let lk = lnk[k]; let J = select(lk.x, lk.y, end == 1u); let O = select(lk.y, lk.x, end == 1u);
      if (!bjoin(J) || bjoin(O) || !grips(k)) { continue; }
      var T = J6(vec3<f32>(0.0), vec3<f32>(0.0), Z3, Z3, Z3); addLink(k, end, stickC(k), qc[J], qc[O], &T);
      let X = blever(J, c0); let AX = T.A * X + T.B; K.a += T.A; K.b += AX; K.c += transpose(X) * AX + transpose(T.B) * X + T.C; any = 1.0;
    } }
  }
  if (blm[b].w > 0.5) { for (var i = blt[o]; i < blt[o] + blt[o + 1u]; i++) { let J = blt[i]; if (!bjoin(J)) { continue; }
    for (var e = inc[J]; e < inc[J + 1u]; e++) { let k = inc[e] >> 1u; let end = inc[e] & 1u; let lk = lnk[k]; let O = select(lk.y, lk.x, end == 1u); if (bof(O) != b || bjoin(O) || !grips(k)) { continue; }
      var T = J6(vec3<f32>(0.0), vec3<f32>(0.0), Z3, Z3, Z3); addLink(k, end, stickC(k), qc[J], qc[O], &T);
      let X = blever(J, c0); let AX = T.A * X + T.B; K.a += T.A; K.b += AX; K.c += transpose(X) * AX + transpose(T.B) * X + T.C; any = 1.0;
    } } }
  blm[b].z = any; if (any > 0.5) { wr7(D.w.w + 7u * b, K); }
}
@compute @workgroup_size(64) fn blkD(@builtin(local_invocation_index) li: u32, @builtin(workgroup_id) wg: vec3<u32>) { // each block's own matrix and right side, after grad and blkK. blkDF, with no contact code, is free flight's
  // Build 373: a lane a joint or an edge of the block (proc/blocks.js's own, at D.a.x), and the block's lanes add up. Up to build 372 a block's thread took its joints and its edges one after the other: 0.12 ms a run on the phone, and 0.40 in a slot with contacts, where it also read through every link of each joint for its points
  if (spare(li)) { return; }
  let o = D.a.x + 128u * wg.x + 2u * li; let it = blt[o]; let w = blt[o + 1u]; let m = (w >> 8u) & 255u; let live = m > 0u; let b = w >> 16u; let c0 = bctr(b); let on = live && blm[b].y >= 0.5; let hh = hstep();
  var A = Z3; var B = Z3; var C = Z3; var f = vec3<f32>(0.0); var g = vec3<f32>(0.0);
  if (on && (it & DIAG) == 0u) { let j = it;
    if (bjoin(j)) {
      let X = blever(j, c0); let Xt = transpose(X); var M = (1.0 / (xc[2u * j].w * hh * hh)) * I3 + (1.0 / hh) * airC(j);
      if (TOUCH) {
        let P = movC(j); let np = nplanes(j); for (var p = 0u; p < np; p++) { M += planeT(j, p, P).Hs; }
        for (var e = select(inc[j + 1u], inc[j], grd[2u * j].w > 0.5); e < inc[j + 1u]; e++) { let k = inc[e] >> 1u; if (!hasPoint(k)) { continue; } let lk = lnk[k]; let pw = pointW(k, inc[e] & 1u); let H = pointT(k, movC(lk.x), movC(lk.y)).Hs; M += (pw * pw) * H; // (grd's w: grad counted the joint's points)
          let i = select(lk.y, lk.x, (inc[e] & 1u) == 1u); if (bof(i) == b && bjoin(i)) { let N = (pw * (1.0 - pw)) * H; let NX = N * blever(i, c0); A += N; B += NX; C += Xt * NX; } }
      }
      let MX = M * X; A += M; B += MX; C += Xt * MX + D.c.z * I3;
      let g1 = grd[2u * j].xyz; f = -g1; g = -(grd[2u * j + 1u].xyz + Xt * g1);
    }
  } else if (on) { let e = (it & ~DIAG) >> 1u; let K = rd7(D.w.x + 7u * e); // an edge: as the later block, its stiffness as it is; as the earlier one, about its own center
    if ((it & 1u) == 1u) { A = K.a; B = K.b; C = K.c; } else { let X = blever(bctr(blt[D.b.z + 5u * e + 1u]), c0); let KX = K.a * X + K.b; A = K.a; B = KX; C = transpose(X) * KX + transpose(K.b) * X + K.c; }
  }
  let at0 = li - (w & 255u); let most = blt[D.u.y + wg.x]; var p7 = vec4<f32>(f, 0.0); var p8 = vec4<f32>(g, 0.0); // the block's lanes add up in a tree (wt)
  var p0 = vec4<f32>(A[0], C[0].x); var p1 = vec4<f32>(A[1], C[0].y); var p2 = vec4<f32>(A[2], C[0].z); var p3 = vec4<f32>(B[0], C[1].x); var p4 = vec4<f32>(B[1], C[1].y); var p5 = vec4<f32>(B[2], C[1].z); var p6 = vec4<f32>(C[2], 0.0);
  for (var s = 1u; s < most; s *= 2u) { let at = at0 & (2u * s - 1u);
    if (at == s) { let h = &wt[li]; (*h)[0] = p0; (*h)[1] = p1; (*h)[2] = p2; (*h)[3] = p3; (*h)[4] = p4; (*h)[5] = p5; (*h)[6] = p6; wa[li] = p7; wb[li] = p8; }
    workgroupBarrier();
    if (at == 0u && at0 + s < m) { let h = &wt[li + s]; p0 += (*h)[0]; p1 += (*h)[1]; p2 += (*h)[2]; p3 += (*h)[3]; p4 += (*h)[4]; p5 += (*h)[5]; p6 += (*h)[6]; p7 += wa[li + s]; p8 += wb[li + s]; }
  }
  if (!live || at0 != 0u) { return; }
  f = p7.xyz; g = p8.xyz;
  let md = D.v.z + 7u * b; let my = D.v.w + 2u * b;
  if (!on) { wr7(md, B3(I3, Z3, I3)); blm[my] = vec4<f32>(0.0); blm[my + 1u] = vec4<f32>(0.0); return; } // no joint of it is in the step
  var K = B3(mat3x3<f32>(p0.xyz, p1.xyz, p2.xyz), mat3x3<f32>(p3.xyz, p4.xyz, p5.xyz), mat3x3<f32>(vec3<f32>(p0.w, p1.w, p2.w), vec3<f32>(p3.w, p4.w, p5.w), p6.xyz));
  if (blm[b].z > 0.5) { let H = rd7(D.w.w + 7u * b); K.a += H.a; K.b += H.b; K.c += H.c; } // blkA's
  wr7(md, K); blm[my] = vec4<f32>(f, 0.0); blm[my + 1u] = vec4<f32>(g, 0.0);
}
fn chol3(A: mat3x3<f32>) -> mat3x3<f32> { // the inverse of A's Cholesky factor, a lower triangle P with P A P^T = 1. A pivot that the rounding took to nothing keeps a millionth of its own
  let i0 = 1.0 / sqrt(max(A[0].x, 1e-30)); let l1 = A[0].y * i0; let l2 = A[0].z * i0;
  let i1 = 1.0 / sqrt(max(A[1].y - l1 * l1, 1e-6 * A[1].y + 1e-30)); let l3 = (A[1].z - l2 * l1) * i1; let i2 = 1.0 / sqrt(max(A[2].z - l2 * l2 - l3 * l3, 1e-6 * A[2].z + 1e-30));
  return mat3x3<f32>(vec3<f32>(i0, -l1 * i0 * i1, (l1 * l3 * i1 - l2) * i0 * i2), vec3<f32>(0.0, i1, -l3 * i1 * i2), vec3<f32>(0.0, 0.0, i2));
}
// The solve (build 387; proc/blocks.js's packs): each block's row (its own matrix and the places to its later neighbors) is a part of one pack, and a pack's matrices fit into a workgroup's own memory. There the pack's blocks go, a level after the other with a barrier between: the rows' places times the
// inverse of their block's factor, and then what that takes from the pack's other matrices. What it takes from the blocks of the packs above goes out, to a place of its own, and those packs add it up as they come in. So nothing waits for the GPU's main memory between two levels, and the solve takes 3 to 7 dispatches.
// Up to build 386 (from build 373) each of the 26 or 27 levels of blocks was a dispatch down and one back up, and each of them waited for the one before: 0.92 to 1.20 ms a solve on Tony's phone, a quarter of a step in calm flight.
// All matrices of a pack stand as wr9 has a place: [[a, b], [c, d]]. A block's own is symmetric, so its c is free, and holds its right side: the force in the first column and the moment in the second. So the same code takes from both kinds, and no lane waits for another kind's. Its factor's inverse [[P, 0], [Q, R]] stands as a = P, b = Q, d = R, and
// beside it the right side times that, and in the end the block's answer
const OWNS = 0x80000000u; const FACS = 0x40000000u; const TURN = 0x10000u; // in a matrix's word: a block's own; one that no block of the pack changes, so its factor comes at once
var<workgroup> pm: array<array<vec4<f32>, 9>, PACK>; // the pack's matrices, 9 vec4s each
var<workgroup> pw: array<u32, PACK>; // each one's word: a block's own: the block (14 bits), how many places of its row have their neighbor in the pack (8), how many outside (8, after those); a place: its block's own matrix (8), its later neighbor's in the pack (8), or 255 for one outside, and TURN when its edge stands the other way (blkK's row is that neighbor's)
var<workgroup> pl: array<vec4<u32>, DEEP>; // the pack's levels: each one's first matrix, the one past its last, its first target's words, the word past them
struct Nine { p: vec4<f32>, q: vec4<f32>, r: vec4<f32>, s: vec4<f32>, t: vec4<f32>, u: vec4<f32>, v: vec4<f32>, w: vec4<f32>, x: vec4<f32>, }
fn open9(n: Nine) -> B4 { return B4(mat3x3<f32>(n.p.xyz, n.q.xyz, n.r.xyz), mat3x3<f32>(n.s.xyz, n.t.xyz, n.u.xyz), mat3x3<f32>(n.v.xyz, n.w.xyz, n.x.xyz), mat3x3<f32>(vec3<f32>(n.p.w, n.q.w, n.r.w), vec3<f32>(n.s.w, n.t.w, n.u.w), vec3<f32>(n.v.w, n.w.w, n.x.w))); }
fn shut9(M: B4) -> Nine { return Nine(vec4<f32>(M.a[0], M.d[0].x), vec4<f32>(M.a[1], M.d[0].y), vec4<f32>(M.a[2], M.d[0].z), vec4<f32>(M.b[0], M.d[1].x), vec4<f32>(M.b[1], M.d[1].y), vec4<f32>(M.b[2], M.d[1].z), vec4<f32>(M.c[0], M.d[2].x), vec4<f32>(M.c[1], M.d[2].y), vec4<f32>(M.c[2], M.d[2].z)); }
fn in9(o: u32) -> Nine { return Nine(blm[o], blm[o + 1u], blm[o + 2u], blm[o + 3u], blm[o + 4u], blm[o + 5u], blm[o + 6u], blm[o + 7u], blm[o + 8u]); }
fn out9(o: u32, n: Nine) { blm[o] = n.p; blm[o + 1u] = n.q; blm[o + 2u] = n.r; blm[o + 3u] = n.s; blm[o + 4u] = n.t; blm[o + 5u] = n.u; blm[o + 6u] = n.v; blm[o + 7u] = n.w; blm[o + 8u] = n.x; }
fn pk9(i: u32) -> Nine { let m = &pm[i]; return Nine((*m)[0], (*m)[1], (*m)[2], (*m)[3], (*m)[4], (*m)[5], (*m)[6], (*m)[7], (*m)[8]); }
fn put9(i: u32, n: Nine) { let m = &pm[i]; (*m)[0] = n.p; (*m)[1] = n.q; (*m)[2] = n.r; (*m)[3] = n.s; (*m)[4] = n.t; (*m)[5] = n.u; (*m)[6] = n.v; (*m)[7] = n.w; (*m)[8] = n.x; }
fn low3(L: mat3x3<f32>, v: vec3<f32>) -> vec3<f32> { return vec3<f32>(L[0].x * v.x, L[0].y * v.x + L[1].y * v.y, L[0].z * v.x + L[1].z * v.y + L[2].z * v.z); } // L v for a lower triangle L
fn low33(L: mat3x3<f32>, M: mat3x3<f32>) -> mat3x3<f32> { return mat3x3<f32>(low3(L, M[0]), low3(L, M[1]), low3(L, M[2])); }
fn up3(L: mat3x3<f32>, v: vec3<f32>) -> vec3<f32> { return vec3<f32>(L[0].x * v.x + L[0].y * v.y + L[0].z * v.z, L[1].y * v.y + L[1].z * v.z, L[2].z * v.z); } // L^T v
fn factors(M: B4) -> Nine { // a block's own matrix with its right side: its factor's inverse, and the right side times that
  let P = chol3(M.a); let W = low33(P, M.b); let R = chol3(M.d - transpose(W) * W); let Q = (-1.0) * low33(R, transpose(W) * P); return shut9(B4(P, Q, mat3x3<f32>(low3(P, M.c[0]), Q * M.c[0] + low3(R, M.c[1]), vec3<f32>(0.0)), R));
}
fn task(o: u32) -> vec4<u32> { return vec4<u32>(blt[o], blt[o + 1u], blt[o + 2u], blt[o + 3u]); } // (its target, with 256 for a block's own matrix, 512 for its factor after it, and 65536 x its pairs; the first two pairs; where the others start)
fn takes(r: vec4<u32>) -> Nine { // what the blocks that go take from a target, over its pairs of two places U and V of a block's row: U^T V. From a block's own (there V is U) also U^T times the right side of the block that goes, in its c
  let own = (r.x & 256u) != 0u; let n = r.x >> 16u; var w = r.y; var A = Z3; var B = Z3; var C = Z3; var E = Z3; var F = vec3<f32>(0.0);
  for (var k = 0u; k < n; k++) {
    if (k == 1u) { w = r.z; } else if (k > 1u) { w = blt[r.w + k - 2u]; }
    let U = open9(pk9(w & 255u)); let V = open9(pk9((w >> 8u) & 255u)); let z = &pm[w >> 16u]; let f = (*z)[6].xyz; let g = (*z)[7].xyz; let ta = transpose(U.a); let tb = transpose(U.b); let tc = transpose(U.c); let td = transpose(U.d);
    A += ta * V.a + tc * V.c; B += ta * V.b + tc * V.d; E += tb * V.b + td * V.d; F += ta * f + tc * g; C[0] += tb * select(V.a[0], f, own) + td * select(V.c[0], g, own); C[1] += tb * V.a[1] + td * V.c[1]; C[2] += tb * V.a[2] + td * V.c[2];
  }
  if (own) { C = mat3x3<f32>(F, C[0], vec3<f32>(0.0)); } return shut9(B4(A, B, C, E));
}
fn backs(li: u32, deep: u32) { // the pack's answers, its last level first: a block's answer stands in its right side's place, and then each row of a lower level that has a place for that block takes its part off its own right side. A row's later neighbors are all neighbors of each other, so no two of them stand on one level, and no two lanes write one right side
  for (var l = deep; l > 0u; l--) {
    let b = pl[l - 1u];
    for (var i = b.x + li; i < b.y; i += 64u) { let w = pw[i]; if (w < OWNS) { continue; }
      let L = open9(pk9(i)); let f = vec4<f32>(up3(L.a, L.c[0]) + transpose(L.b) * L.c[1], 0.0); let g = vec4<f32>(up3(L.d, L.c[1]), 0.0); pm[i][6] = f; pm[i][7] = g; let o = D.v.w + 2u * (w & 16383u); blm[o] = f; blm[o + 1u] = g; }
    workgroupBarrier();
    if (l == 1u) { break; }
    for (var i = li; i < b.x; i += 64u) { let w = pw[i]; let c = (w >> 8u) & 255u; if (w >= OWNS || c < b.x || c >= b.y) { continue; }
      let V = open9(pk9(i)); let x = &pm[c]; let f = (*x)[6].xyz; let g = (*x)[7].xyz; let y = &pm[w & 255u]; (*y)[6] -= vec4<f32>(V.a * f + V.b * g, 0.0); (*y)[7] -= vec4<f32>(V.c * f + V.d * g, 0.0); }
    workgroupBarrier();
  }
}
@compute @workgroup_size(64) fn blkP(@builtin(local_invocation_index) li: u32, @builtin(workgroup_id) wg: vec3<u32>) { // a level of packs on the way down, a workgroup a pack (D.a.x: the first one's head in blt). The one at the top goes back up at once
  if (urests(li)) { return; }
  let h = D.a.x + 8u * wg.x; let w0 = blt[h]; let m = w0 & 255u; let deep = (w0 >> 8u) & 255u; let s0 = blt[h + 1u]; let l0 = blt[h + 2u];
  if (li < deep) { pl[li] = task(l0 + 4u * li); }
  for (var i = li; i < m; i += 64u) { // the matrices as blkD and blkK have them, with what the packs below took from them (two of these a turn, so that one wait does for both)
    let s = s0 + 4u * i; let a = blt[s]; let w = blt[s + 2u]; let own = w >= OWNS; let b = select(a + 7u, D.v.w + 2u * (w & 16383u), own); pw[i] = w;
    var n = Nine(blm[a], blm[a + 1u], blm[a + 2u], blm[a + 3u], blm[a + 4u], blm[a + 5u], blm[a + 6u], blm[b], blm[b + 1u]); if (own) { let q = n.v; n.v = vec4<f32>(n.w.xyz, q.x); n.w = vec4<f32>(n.x.xyz, q.y); n.x = vec4<f32>(0.0, 0.0, 0.0, q.z); } else if ((w & TURN) != 0u) { let M = open9(n); n = shut9(B4(transpose(M.a), transpose(M.c), transpose(M.b), transpose(M.d))); }
    let c1 = blt[s + 5u]; for (var c = blt[s + 1u]; c < c1; c += 2u) { let y = in9(blt[c]); let z = in9(blt[c + 1u]); n.p += y.p + z.p; n.q += y.q + z.q; n.r += y.r + z.r; n.s += y.s + z.s; n.t += y.t + z.t; n.u += y.u + z.u; n.v += y.v + z.v; n.w += y.w + z.w; n.x += y.x + z.x; }
    if (own && (w & FACS) != 0u) { n = factors(open9(n)); }
    put9(i, n);
  }
  workgroupBarrier();
  for (var l = 0u; l < deep; l++) {
    let b = pl[l]; let first = task(b.z + 4u * li); // (the targets' words come while the rows are at work)
    for (var i = b.x + li; i < b.y; i += 64u) { let w = pw[i]; if (w >= OWNS) { continue; } let L = open9(pk9(w & 255u)); let M = open9(pk9(i)); put9(i, shut9(B4(low33(L.a, M.a), low33(L.a, M.b), L.b * M.a + low33(L.d, M.c), L.b * M.b + low33(L.d, M.d)))); } // the level's rows
    workgroupBarrier();
    for (var t = b.z + 4u * li; t < b.w; t += 256u) { var r = first; if (t >= b.z + 256u) { r = task(t); } // and what they take from the pack's later blocks
      let y = takes(r); let i = r.x & 255u; let z = pk9(i); var n = Nine(z.p - y.p, z.q - y.q, z.r - y.r, z.s - y.s, z.t - y.t, z.u - y.u, z.v - y.v, z.w - y.w, z.x - y.x); if ((r.x & 512u) != 0u) { n = factors(open9(n)); } put9(i, n); }
    workgroupBarrier();
  }
  if ((w0 >> 16u) != 0u) { backs(li, deep); return; }
  let g0 = blt[h + 3u]; let n = blt[h + 4u]; let c0 = blt[h + 5u]; let k0 = blt[h + 6u];
  for (var t = li; t < n; t += 64u) { let y = takes(task(g0 + 4u * t)); out9(c0 + 9u * t, Nine(-y.p, -y.q, -y.r, -y.s, -y.t, -y.u, -y.v, -y.w, -y.x)); } // what they take from the blocks of the packs above
  for (var i = li; i < m; i += 64u) { out9(k0 + 9u * i, pk9(i)); } // and the pack's matrices wait for the way back
}
@compute @workgroup_size(64) fn blkU(@builtin(local_invocation_index) li: u32, @builtin(workgroup_id) wg: vec3<u32>) { // a level of packs on the way back: their matrices, and off each right side what the answers outside of the pack make of its row
  if (urests(li)) { return; }
  let h = D.a.x + 8u * wg.x; let w0 = blt[h]; let m = w0 & 255u; let deep = (w0 >> 8u) & 255u; let s0 = blt[h + 1u]; let l0 = blt[h + 2u]; let k0 = blt[h + 6u];
  if (li < deep) { pl[li] = task(l0 + 4u * li); }
  for (var i = li; i < m; i += 64u) { let s = s0 + 4u * i; let w = blt[s + 2u]; let x = D.v.w + 2u * blt[s + 3u]; let f = blm[x].xyz; let g = blm[x + 1u].xyz; var n = in9(k0 + 9u * i); pw[i] = w;
    if (w < OWNS && ((w >> 8u) & 255u) == 255u) { let V = open9(n); n.v = vec4<f32>(V.a * f + V.b * g, 0.0); n.w = vec4<f32>(V.c * f + V.d * g, 0.0); } put9(i, n); }
  workgroupBarrier();
  for (var i = li; i < m; i += 64u) { let w = pw[i]; if (w < OWNS) { continue; } let j0 = i + 1u + ((w >> 14u) & 255u); let j1 = j0 + ((w >> 22u) & 255u); var f = pm[i][6]; var g = pm[i][7]; for (var j = j0; j < j1; j++) { f -= pm[j][6]; g -= pm[j][7]; } pm[i][6] = f; pm[i][7] = g; }
  workgroupBarrier();
  backs(li, deep);
}
@compute @workgroup_size(64) fn blkZ(@builtin(global_invocation_id) gi: vec3<u32>) { // each joint's correction: its block's move
  if (rests()) { return; }
  let i = gi.x;
  if (i >= D.s.x) { return; }
  if (!bjoin(i)) { dz[2u * i] = vec4<f32>(0.0); dz[2u * i + 1u] = vec4<f32>(0.0); return; }
  let b = bof(i); let y = D.v.w + 2u * b; let w = blm[y + 1u].xyz; let t = blm[y].xyz + cross(w, dif(xC(i), xC(bctr(b)))); let ok = dot(t, t) < 4.0 && dot(w, w) < 1e4; // ok (build 254): a move that is a number, and a possible one. A step with one round takes it with no line search, so another would cost the plane
  dz[2u * i] = vec4<f32>(select(vec3<f32>(0.0), t, ok), select(1.0, 0.0, ok)); dz[2u * i + 1u] = vec4<f32>(select(vec3<f32>(0.0), w, ok), 0.0); // (build 255: 1 in w for one that was thrown away: lineW stamps the step with it, and the summary's flags say so. In build 254 this guard threw away each correction on Tony's phone and said nothing)
}

@compute @workgroup_size(64) fn commit(@builtin(global_invocation_id) gi: vec3<u32>) { // the end: the shape where it best fits y, then the velocities and the turns' steps; the step before moves back
  let j = gi.x;
  if (j >= D.s.x) { return; }
  let h = S.t.x; let x = xP(j); let invm = pos[2u * j].w; let V = vel[j]; let q = trn[2u * j]; let c = xC(j); let fl = flags();
  var xn = c; var qn = qc[j];
  if ((fl & F_TOUCH) == 0u) { let cr = yb[ycar(j)]; let own = cr.w > 0.5; xn = mov(c, select(carried(c), cr.xyz, own)); qn = normalize(qmul(select(ctl[2], yb[ycar(j) + 1u], own), qc[j])); } // without contacts the solve's forces are internal: each piece's shape goes where it best fits y (build 138: a part by its own fit)
  let b = bw(); let hold = (fl & F_HOLD) != 0u; let vn = select((b.x * dif(xn, x) - b.z * dif(x, xM(j))) / slotDt(), vec3<f32>(0.0), hold); // BDF2: (a0 x+ + a1 x + a2 x-) / dt (implicit Euler: (x+ - x) / dt); held, no motion
  if (j == 0u) { old[3u * D.s.x] = vec4<f32>(slotDt(), f32((fl >> F_J) & 15u), 0.0, select(select(0.0, max(min(old[3u * D.s.x].w, 0.0) - 1.0, -QUIET), (fl & F_TOUCH) == 0u), 1.0, hold)); } // the slot's time and its kind (build 175: its step's way with its time), for the next slot (z 0: the glue keeps its own history now; w 1: the catch holds the plane, and below 0 (build 385) how many slots in a row touched nothing, at most QUIET)
  old[3u * j] = vec4<f32>(x.h, 0.0); old[3u * j + 1u] = vec4<f32>(x.l, pos[2u * j + 1u].w); old[3u * j + 2u] = vec4<f32>(select(V.xyz, vec3<f32>(0.0), hold), 0.0); // build 212: w beside a place's low part, how far the ground bends the joint's leg (press), for the draw
  pos[2u * j] = vec4<f32>(xn.h, invm); pos[2u * j + 1u] = vec4<f32>(xn.l, 0.0); vel[j] = vec4<f32>(vn, V.w);
  let way = trn[2u * j + 1u].w; trn[2u * j] = qn; trn[2u * j + 1u] = vec4<f32>(select(qlog(qn, q), vec3<f32>(0.0), hold), select(select(0.0, select(1.0, max(0.0, way - slotDt() * Wd.cap[7].w), (bitcast<u32>(yb[yp(j)].x) & 16u) != 0u), deep(j)), 2.0, way > 1.5)); // build 208: w, a joint out of the ground touches it as every joint does. Build 212: a new leg's share of the weight grows
}

var<workgroup> wpl: array<atomic<u32>, 256>; // press: a bit for each contact of the slot's list, 1 when its point is pressed into its plane
fn pressedJ(j: u32, p: u32) -> bool { let a = yb[yp(j) + 1u + 2u * p]; return a.w + dot(a.xyz, dif(xP(j), xM(j))) < 0.0; } // joint j's plane p past its plane at the slot's end (after commit: old holds the slot's start)
fn pressedS(k: u32) -> bool { let a = yb[ys(k)]; let t = yb[ys(k) + 2u].x; let lk = lnk[k]; return a.w + dot(a.xyz, (1.0 - t) * dif(xP(lk.x), xM(lk.x)) + t * dif(xP(lk.y), xM(lk.y))) < 0.0; }
fn stopAlong(i: u32, j: u32, wi: f32, wj: f32, nv: vec3<f32>, vw: f32) { // one pressed point: an impulse at the point along its plane's normal, shared by its joints' weights and masses, takes away its normal motion (vw: on a limb it takes the limb's own speed along the normal, m/s)
  // now, in BDF2's history (the velocity a slot before) and over the slot (the move: the history's place goes with it); j == i for a joint's own plane
  let mi = pos[2u * i].w; let mj = pos[2u * j].w; let one = i == j; let A = wi * wi * mi + select(wj * wj * mj, 0.0, one);
  let di = dif(xP(i), xM(i)); let dj = dif(xP(j), xM(j)); let vi = vel[i].xyz; let vj = vel[j].xyz; let hi = old[3u * i + 2u].xyz; let hj = old[3u * j + 2u].xyz;
  let lv = (vw - dot(nv, wi * vi + select(wj * vj, vec3<f32>(0.0), one))) / A; let lh = (vw - dot(nv, wi * hi + select(wj * hj, vec3<f32>(0.0), one))) / A; let ld = (vw * slotDt() - dot(nv, wi * di + select(wj * dj, vec3<f32>(0.0), one))) / A;
  vel[i] = vec4<f32>(vi + (wi * lv * mi) * nv, vel[i].w); old[3u * i + 2u] = vec4<f32>(hi + (wi * lh * mi) * nv, 0.0);
  let xi = mov(xP(i), -(di + (wi * ld * mi) * nv)); old[3u * i] = vec4<f32>(xi.h, 0.0); old[3u * i + 1u] = vec4<f32>(xi.l, 0.0);
  if (!one) {
    vel[j] = vec4<f32>(vj + (wj * lv * mj) * nv, vel[j].w); old[3u * j + 2u] = vec4<f32>(hj + (wj * lh * mj) * nv, 0.0);
    let xj = mov(xP(j), -(dj + (wj * ld * mj) * nv)); old[3u * j] = vec4<f32>(xj.h, 0.0); old[3u * j + 1u] = vec4<f32>(xj.l, 0.0);
  }
}
fn limbV(q: f32, n: vec3<f32>) -> f32 { if (q <= 0.0) { return 0.0; } return dot(n, wsV(u32(q) - 1u, 4u)); } // how fast the limb of softOf's mark q moves along n (m/s)
fn wodPush(q: f32, f: vec3<f32>) { let o = WSW * (u32(q) - 1u) + 8u; let g = vec3<i32>(round(f * WODF)); atomicAdd(&wst[o], bitcast<u32>(g.x)); atomicAdd(&wst[o + 1u], bitcast<u32>(g.y)); atomicAdd(&wst[o + 2u], bitcast<u32>(g.z)); }
@compute @workgroup_size(64) fn woodF(@builtin(global_invocation_id) gi: vec3<u32>) { // the push on each limb in the slot, before press, in a step with wood on the way: what each plane and each stick's point holds at the slot's end, back on the wood
  let i = gi.x; if (i == 0u) { atomicStore(&wst[WSW * WODN], 0u); } if ((flags() & (F_TOUCH | F_HOLD)) != F_TOUCH) { return; }
  if (i < D.s.x) { let dP = dif(xP(i), xM(i)); for (var p = 0u; p < nplanes(i); p++) { let b = yb[yp(i) + 2u + 2u * p]; if (b.x >= 0.0) { continue; } let a = yb[yp(i) + 1u + 2u * p]; let s = a.w + dot(a.xyz, dP); if (s < 0.0) { wodPush(-b.x, (b.w * s) * a.xyz); } } }
  if (i < D.s.y && hasPoint(i)) { let t = yb[ys(i) + 2u]; if (t.z > 0.0) { let lk = lnk[i]; let a = yb[ys(i)]; let s = a.w + dot(a.xyz, (1.0 - t.x) * dif(xP(lk.x), xM(lk.x)) + t.x * dif(xP(lk.y), xM(lk.y))); if (s < 0.0) { wodPush(t.z, (yb[ys(i) + 1u].w * s) * a.xyz); } } }
}
@compute @workgroup_size(64) fn woodV(@builtin(global_invocation_id) gi: vec3<u32>) { // each limb's swing over the slot (limbOf's implicit Euler, with the push), and where it breaks: a limb that stands farther off its rest than its weakest place bears breaks there, and all that hangs on that place is gone from the next slot on
  let s = gi.x; if (s >= WODN) { return; } let R = wod[WODL + 2u * s]; if (!(R.y > 0.0)) { return; } let Q = wod[WODL + 2u * s + 1u]; let o = WSW * s;
  let g = vec3<i32>(bitcast<i32>(atomicExchange(&wst[o + 8u], 0u)), bitcast<i32>(atomicExchange(&wst[o + 9u], 0u)), bitcast<i32>(atomicExchange(&wst[o + 10u], 0u))); let pl = u32(Q.w + 0.5);
  if (atomicLoad(&wst[o + 3u]) == 0u) {
    let dt = slotDt(); let a = dt * R.x / R.y; let den = 1.0 + dt * 2.0 * WODZ * sqrt(R.x / R.y) + dt * a; let f0 = vec3<f32>(g) / WODF; let f = f0 - dot(f0, Q.xyz) * Q.xyz; let u0 = wsV(s, 0u); let v = (wsV(s, 4u) + (dt / R.y) * f - a * u0) / den; let u = u0 + dt * v; let l = length(u);
    for (var c = 0u; c < 3u; c++) { atomicStore(&wst[o + c], bitcast<u32>(u[c])); atomicStore(&wst[o + 4u + c], bitcast<u32>(v[c])); } atomicMax(&wst[WSW * WODN], bitcast<u32>(l + S.t.x * length(v)));
    if (l >= R.z) { let b = pl / 1024u; if (b > 0u) { atomicOr(&wst[WSW * (b - 1u) + 3u], 1u); atomicStore(&wst[WSW * (b - 1u) + 12u], s + 1u); } }
  }
  var t = s; for (var k = 0u; k < 32u; k++) { if ((atomicLoad(&wst[WSW * t + 3u]) & 1u) != 0u) { atomicOr(&wst[o + 3u], 2u); break; } let up = u32(wod[WODL + 2u * t + 1u].w + 0.5) & 1023u; if (up == 0u) { break; } t = up - 1u; }
}
@compute @workgroup_size(64) fn press(@builtin(local_invocation_index) li: u32) { // after the slot's end (commit, then marks): a point pressed into its plane keeps no motion along the plane's normal,
  // now and in BDF2's history, which restarts along it (test/cpu_step.js's restart, build 119). BDF2 holds a motion's last change in its history: a point stopped at a plane would fly back at half its
  // speed at once, more after, and a loose joint bounces higher at each touch. One pass in order: the joints' planes in the joints' order, then the sticks' points in the sticks' order, the first 256
  if ((uflags(li) & (F_TOUCH | F_HOLD)) != F_TOUCH) { return; } // nothing to stop in a held slot (the catch)
  let nr = min(u32(yb[ycl()].x + 0.5), 8192u); let j3 = 3u * D.s.x; // the slot's contacts, in their order (tdecide's list)
  for (var e = li; e < nr; e += 64u) { let r = u32(yb[ycl() + 1u + e].x + 0.5); if (r < j3) { let j = r / 3u; let p = r - 3u * j; if (pressedJ(j, p) && !onTurf(j, p)) { atomicOr(&wpl[e >> 5u], 1u << (e & 31u)); } } else if (pressedS(r - j3)) { atomicOr(&wpl[e >> 5u], 1u << (e & 31u)); } }
  workgroupBarrier();
  if (li != 0u) { return; }
  var done = 0u;
  for (var e = 0u; e < nr && done < 256u; e++) { // in order, each in its turn
    if ((atomicLoad(&wpl[e >> 5u]) & (1u << (e & 31u))) == 0u) { continue; } done++; let r = u32(yb[ycl() + 1u + e].x + 0.5); let c = select(0x80000000u | (r - j3), ((r % 3u) << 28u) | (r / 3u), r < j3);
    if ((c & 0x80000000u) == 0u) { let j = c & 0x0fffffffu; let p = (c >> 28u) & 3u; let a = yb[yp(j) + 1u + 2u * p];
      if (onLeg(j, p)) { let l = pos[2u * j + 1u]; pos[2u * j + 1u] = vec4<f32>(l.xyz, -(a.w + dot(a.xyz, dif(xP(j), xM(j)))) / a.z); } // build 212: a leg does not stop at the ground. How far the ground bends it (m, straight up), by which the draw lifts its wheel or pin
      else { stopAlong(j, j, 1.0, 0.0, a.xyz, limbV(-yb[yp(j) + 2u + 2u * p].x, a.xyz)); } }
    else { let k = c & 0x7fffffffu; let lk = lnk[k]; let tt = yb[ys(k) + 2u].x; stopAlong(lk.x, lk.y, 1.0 - tt, tt, yb[ys(k)].xyz, limbV(yb[ys(k) + 2u].z, yb[ys(k)].xyz)); }
  }
}
fn reach(a: vec4<f32>, b: vec4<f32>) -> vec4<f32> { return vec4<f32>(max(a.xy, b.xy), a.zw + b.zw); } // the summary's two reaches (the larger), and build 208's count of the plane's own breaks (their sum)
fn bad3(v: vec3<f32>) -> bool {
  let e = (bitcast<vec3<u32>>(v) >> vec3<u32>(23u)) & vec3<u32>(255u);
  return any(e == vec3<u32>(255u));
}
// Build 287 (Tony, 2026-12-25, 21:55: "Fix whatever is late first."): two steps of a plane that flies free go as one slot of twice the time (proc/keeper.js's far, proc/main.js's submit). The slot has the second step's number, and the first step's summary comes from the slot's two ends (halfway)
fn paired() -> bool { return S.pr.y < -0.5; }
fn sumAt(back: u32) -> u32 { return ((S.n.w + LSLOTS - back) % LSLOTS) * SUMV; } // where the summary of the step back steps before this one lies
fn halfway() { // the summary of a pair's first step: the slot's own, with the plane's place, speed and turn halfway between the slot's two ends, and half of the slot's time for each of the two steps
  let o = sumAt(0u); let p = sumAt(1u); let q = sumAt(2u); let h = 0.5 * sum[o + 3u].x; sum[o + 3u].x = h;
  for (var i = 0u; i < SUMV; i++) { sum[p + i] = sum[o + i]; }
  let v0 = sum[q + 1u].xyz; let v1 = sum[o + 1u].xyz; let c0 = sum[q].yzw; var c1 = sum[o].yzw; if (bitcast<u32>(sum[q + 6u].x) != bitcast<u32>(sum[o + 6u].x)) { c1 = c0 + h * (v0 + v1); sum[p + 6u].x = sum[q + 6u].x; } // build 289: where the pieces changed in this slot, the balance point's jump and the new generation (word 24) are the second step's whole, so the views that count such jumps (proc/nav.js, render/draw.wgsl's aimJump) find all of it in one step
  sum[p] = vec4<f32>(sum[o].x, 0.5 * (c0 + c1) - 0.25 * h * (v1 - v0)); sum[p + 1u] = vec4<f32>(0.5 * (v0 + v1), sum[o + 1u].w); // (the middle of the path whose speed goes from v0 to v1)
  sum[p + 2u] = vec4<f32>(bitcast<f32>(S.n.z - 1u), 0.5 * (sum[q + 2u].yzw + sum[o + 2u].yzw));
  let q0 = sum[q + 5u]; let q1 = sum[o + 5u]; let qm = q0 * select(1.0, -1.0, dot(q0, q1) < 0.0) + q1; let l = length(qm); if (l > 1.0) { sum[p + 5u] = qm / l; }
  for (var i = 0u; i < RKN; i++) { let a = 9u + 2u * i; if (sum[q + a].w == sum[o + a].w && sum[o + a].w > 0.5) { sum[p + a] = vec4<f32>(0.5 * (sum[q + a].xyz + sum[o + a].xyz), sum[o + a].w); sum[p + a + 1u] = vec4<f32>(0.5 * (sum[q + a + 1u].xyz + sum[o + a + 1u].xyz), sum[o + a + 1u].w); } } // the birds' stones that fall
}
@compute @workgroup_size(64) fn sum1(@builtin(local_invocation_index) li: u32, @builtin(workgroup_id) wg: vec3<u32>) { // the summary's sums by workgroup: mass, its moment, momentum, joints that are not finite, angular momentum about the origin
  let j = wg.x * 64u + li;
  var a = vec4<f32>(0.0); var b = vec4<f32>(0.0); var c = vec4<f32>(0.0); var d = vec4<f32>(0.0); var r = vec4<f32>(0.0);
  if (j < D.k.x) {
    let p = pos[2u * j]; let v = vel[j]; let m = select(0.0, 1.0 / p.w, onPlane(j)); // the plane's own joints carry the summary's mass, balance point and momentum (build 137): a part that left has none
    let cp = sum[sumAt(select(1u, 2u, paired()))].yzw; let dr = length(p.xyz + pos[2u * j + 1u].xyz - cp); // build 181: each joint's reach from the slot before's balance point. The plane's joints (with mass) give the plane's reach; the joints of a part that left the plane but not the step give the debris' (pcG's word 0)
    if (onPlane(j) && p.w > 0.0) { r.x = dr; } else if (!onPlane(j) && pcs[pcG() + j] == 0u) { r.y = dr; }
    a = vec4<f32>(m, m * p.xyz); b = vec4<f32>(m * v.xyz, select(0.0, 1.0, bad3(p.xyz) || bad3(v.xyz) || bad3(trn[2u * j].xyz))); c = vec4<f32>(m * cross(p.xyz, v.xyz), 0.0);
    // (build 253: every stick and every square of the frame counts at every size, the marks of what is not built too, so a change of the size starts no search for the pieces)
    for (var k = j; k < D.s.y; k += D.k.x) { let m = mrk[k]; let br = f32(countOneBits(m & 3u)) + select(0.0, 4096.0, (m & B_SNAP) != 0u); c.w += br; if (br > 0.0 && onPlane(lnk[k].x)) { r.z += br; } d.z += f32(countOneBits(m & (B_PI | B_PJ))); d.w += select(0.0, 1.0, (m & B_SEV) != 0u); } // the broken glued ends, plus 4096 for each snapped stick, those that let go in pull, and the severed sticks
    for (var q = j; q < nQ(); q += D.k.x) { let mq = mrk[D.s.y + q]; if ((mq & SPLIT) != 0u) { c.w += 4096.0; if (onPlane(lnk[D.s.y + 2u * q].x)) { r.z += 4096.0; } } let pm = mq & 15u & ~(mq >> 4u); d.x += f32(countOneBits(pm)); d.y += select(0.0, 1.0, pm != 0u); } // the peeled paper edges, and the squares with one. Build 148: an edge that a band let go is not in the count (its bit 4 + e). A band holds no share of its field before or after, so no link and no panel changes, and no search for the pieces need start
  }
  wa[li] = a; wb[li] = b; wc[li] = c; wd[li] = d; wk[li] = r;
  workgroupBarrier();
  for (var s = 32u; s > 0u; s = s >> 1u) {
    if (li < s) { wa[li] += wa[li + s]; wb[li] += wb[li + s]; wc[li] += wc[li + s]; wd[li] += wd[li + s]; wk[li] = reach(wk[li], wk[li + s]); }
    workgroupBarrier();
  }
  if (li == 0u) { part[256u + wg.x * 5u] = wa[0]; part[256u + wg.x * 5u + 1u] = wb[0]; part[256u + wg.x * 5u + 2u] = wc[0]; part[256u + wg.x * 5u + 3u] = wd[0]; part[256u + wg.x * 5u + 4u] = wk[0]; }
}
@compute @workgroup_size(64) fn sum2(@builtin(local_invocation_index) li: u32) { // the step's summary: mass, balance point, velocity, joints not finite, the step's number, angular momentum about the balance point
  let nw = (D.k.x + 63u) / 64u;
  var a = vec4<f32>(0.0); var b = vec4<f32>(0.0); var c = vec4<f32>(0.0); var d = vec4<f32>(0.0); var r = vec4<f32>(0.0);
  for (var w = li; w < nw; w += 64u) { a += part[256u + w * 5u]; b += part[256u + w * 5u + 1u]; c += part[256u + w * 5u + 2u]; d += part[256u + w * 5u + 3u]; r = reach(r, part[256u + w * 5u + 4u]); }
  wa[li] = a; wb[li] = b; wc[li] = c; wd[li] = d; wk[li] = r;
  workgroupBarrier();
  for (var s = 32u; s > 0u; s = s >> 1u) {
    if (li < s) { wa[li] += wa[li + s]; wb[li] += wb[li + s]; wc[li] += wc[li + s]; wd[li] += wd[li + s]; wk[li] = reach(wk[li], wk[li + s]); }
    workgroupBarrier();
  }
  if (li == 0u) {
    let m = max(wa[0].x, 1e-30); let o = S.n.w * SUMV; let cg = wa[0].yzw / m; let vg = wb[0].xyz / m; // a summary's vec4s (FBF.LAYOUT.sum): pieA writes word 24, tdecide words 25-26, 28-30 and 32-34
    sum[o + 6u].w = wk[0].x; sum[o + 7u].w = wk[0].y; // build 181: the plane's reach and the debris' reach (m), for the camera (proc/nav.js)
    sum[o] = vec4<f32>(wa[0].x, cg); sum[o + 1u] = vec4<f32>(vg, wb[0].w);
    sum[o + 2u] = vec4<f32>(bitcast<f32>(S.n.z), wc[0].xyz - m * cross(cg, vg)); sum[o + 3u] = vec4<f32>(slotDt(), bitcast<f32>(crows() | (u32(wk[0].z) << 8u)), bitcast<f32>(flags() | select(0u, F_LOST, ctl[18].x == stamp())), wc[0].w); sum[o + 4u] = wd[0]; sum[o + 5u] = select(vec4<f32>(0.0), adn[9], airOn()); for (var i = 0u; i < RKN; i++) { let q = rkAt(i); let c = old[q + 3u]; sum[o + 9u + 2u * i] = vec4<f32>(old[q].xyz + old[q + 1u].xyz, c.x + 4.0 * c.y); sum[o + 10u + 2u * i] = vec4<f32>(old[q + 2u].xyz, c.w); } // build 243: each stone's place, 0 none, 1 it falls, 2 it lies, plus 4 for each of its hits, its speed, and the push of its hits
    // the slot's time (s), its contacts for the coarse correction (at most 16, in the low 8 bits, and above them build 208's breaks of the plane's own), its flags, the breaks (the broken glued ends, plus 4096 for each snapped stick), then the peeled paper edges, the squares with one, and the glued ends that let go in pull
  }
}

// ---- the pieces (spec 5.4, build 137): the parts of the frame that still hold together, found on the GPU after each step's summary. test/cpu_step.js's pieces is the reference. ----
// A joint's piece is the least joint of the joints it still holds to, through live links: a stick until it snaps or severs, a paper tie while it holds any share of its square's field.
// pcs: each joint's piece (n words), the search's two sets of labels (n each), then a header of PCH words: +0 the plane (the piece with the most mass), +1 1 while a search runs, +2 1 in the
// step where it starts, +3 to +5 the marks' counts when it started (the summary's words, as bits), +6 the pieces, +7 the searches that ended since home (build 142: the pieces' generation, which
// each step's summary carries, so the CPU knows when to read the structure as it stands), +8 the overspeed's time (over), +9 to +11 what the step's part joins (build 382; grwS). Then a word a workgroup: the labels that the step's last round changed. Then
// a word a joint: a new piece's mass, at its least joint (f32 bits). All zeros is the whole plane: one piece, joint 0's.
// A search starts when the summary's counts of breaks change. Each round, every joint takes the least label over its live links, and then that label's own label (a jump), all from the
// round before, so the answer does not depend on the threads' order. Four rounds a step. When a step's last round changes nothing, the labels are the pieces: they take the search's place,
// each piece's mass is added up, and the heaviest is the plane. The air's body frame, the summary and the lattice read the pieces as the last finished search left them.
const PCH = 16u;
fn pcH() -> u32 { return 3u * D.s.x; }
fn pcW() -> u32 { return 3u * D.s.x + PCH; }
fn pcM() -> u32 { return 3u * D.s.x + PCH + (D.s.x + 63u) / 64u; }
fn onPlane(j: u32) -> bool { return pcs[j] == pcs[3u * D.s.x]; }
fn pcG() -> u32 { return 3u * D.s.x + PCH + (D.s.x + 63u) / 64u + D.s.x; } // build 152: after the masses, a word a joint: 1 for a joint of a part that left the step (pieL). Home clears it (pieH)
fn gone(j: u32) -> bool { return pcs[pcG() + j] != 0u; }
fn liveLink(k: u32) -> bool { // link k still holds its joints together
  if (k < D.s.y) { let b = mrk[k]; return (b & B_FREE) == 0u && ((b & (B_SNAP | B_SEV)) == 0u || webbed(b)); } // (build 231: a web joins what it holds. Build 239: a stick that is free holds nothing)
  let t = k - D.s.y; let s = t / 2u; let m = mrk[D.s.y + s]; let ed = sqr[SQ * s + 1u]; if (loose4(vec4<u32>(mrk[ed.x], mrk[ed.y], mrk[ed.z], select(mrk[min(ed.w, D.s.y - 1u)], 0u, ed.w == NONE)))) { return false; }
  if (m >= ACROSS) { return (m & SPLIT) == 0u && lies(m, t & 1u); } // build 221: a stick across joins the two corners that it runs between (proc/energy.js's joins)
  let a = vec4<f32>(glued(m, 0u, mrk[ed.x]), glued(m, 1u, mrk[ed.y]), glued(m, 2u, mrk[ed.z]), select(glued(m, 3u, mrk[min(ed.w, D.s.y - 1u)]), 0.0, ed.w == NONE));
  return select(a.x * a.w + a.y * a.z, a.x * a.y + a.z * a.w, (t & 1u) == 0u) > 0.0; // glue0's share of the tie: tie A holds through edges 0 and 1, or 2 and 3; tie B through 0 and 3, or 1 and 2
}
@compute @workgroup_size(64) fn pieA(@builtin(local_invocation_index) li: u32) { // a search starts when the marks' counts change: this step's summary against the counts at the last start
  if (li != 0u) { return; }
  let H = pcH(); let o = S.n.w * SUMV;
  sum[o + 6u].x = bitcast<f32>(pcs[H + 7u]); // build 142: the pieces' generation, as the last finished search left it (build 181: word 24 alone, tdecide and sum2 write the rest of the vec4)
  if (paired()) { halfway(); } // the summary stands whole here
  let a = bitcast<u32>(sum[o + 3u].w); let b = bitcast<u32>(sum[o + 4u].x); let c = bitcast<u32>(sum[o + 4u].w); // the broken glued ends and the snapped sticks, the peeled edges, the severed sticks
  let go = a != pcs[H + 3u] || b != pcs[H + 4u] || c != pcs[H + 5u];
  pcs[H + 2u] = select(0u, 1u, go);
  if (go) { pcs[H + 1u] = 1u; pcs[H + 3u] = a; pcs[H + 4u] = b; pcs[H + 5u] = c; }
}
fn pieLabel(i: u32, src: u32, first: bool) -> u32 { // one round for joint i, from the labels at src. first: the search's first round, where each joint's label is the joint itself
  var m = select(pcs[src + i], i, first);
  for (var e = inc[i]; e < inc[i + 1u]; e++) {
    let k = inc[e] >> 1u; let lk = lnk[k]; let o = select(lk.y, lk.x, (inc[e] & 1u) == 1u);
    if (o < D.k.x && liveLink(k)) { m = min(m, select(pcs[src + o], o, first)); } // (build 253: a joint past this size is not in the step, and its label is an old one. A stick between two joints that are not built has no break)
  }
  return min(m, select(pcs[src + m], m, first));
}
@compute @workgroup_size(64) fn pieI(@builtin(global_invocation_id) gi: vec3<u32>) { // a round of the search, from the labels at D.a.x to the labels at D.a.y. D.a.z 1: the step's first round
  let i = gi.x; let H = pcH();
  if (i >= D.s.x || pcs[H + 1u] == 0u) { return; }
  pcs[D.a.y + i] = pieLabel(i, D.a.x, D.a.z == 1u && pcs[H + 2u] == 1u);
}
@compute @workgroup_size(64) fn pieJ(@builtin(local_invocation_index) li: u32, @builtin(workgroup_id) wg: vec3<u32>) { // the step's last round, and the count of the labels that it changed, a word a workgroup
  let i = wg.x * 64u + li; var ch = 0.0;
  if (i < D.s.x && pcs[pcH() + 1u] == 1u) { let m = pieLabel(i, D.a.x, false); ch = select(0.0, 1.0, m != pcs[D.a.x + i]); pcs[D.a.y + i] = m; }
  wa[li] = vec4<f32>(ch, 0.0, 0.0, 0.0);
  workgroupBarrier();
  for (var s = 32u; s > 0u; s = s >> 1u) {
    if (li < s) { wa[li] += wa[li + s]; }
    workgroupBarrier();
  }
  if (li == 0u) { pcs[pcW() + wg.x] = u32(wa[0].x); }
}
fn pieDone() -> bool { // a search runs, and its last round changed no label: its labels are the pieces
  if (pcs[pcH() + 1u] == 0u) { return false; }
  let nw = (D.k.x + 63u) / 64u; var ch = 0u;
  for (var w = 0u; w < nw; w++) { ch += pcs[pcW() + w]; }
  return ch == 0u;
}
@compute @workgroup_size(64) fn pieD(@builtin(global_invocation_id) gi: vec3<u32>) { // the search's labels become the pieces
  let i = gi.x;
  if (i >= D.s.x || !pieDone()) { return; }
  pcs[i] = pcs[D.s.x + i];
}
@compute @workgroup_size(64) fn pieM(@builtin(local_invocation_index) li: u32, @builtin(workgroup_id) wg: vec3<u32>) { // each new piece's mass, at its least joint: the joints with its new label (the search's, at D.s.x) added up. Build 373: the workgroup of its least joint takes its labels in turn, 64 lanes together, where one thread read all joints up to build 372.
  // Build 143 (Tony's call A at build 142: after a cut the plane is the heaviest of the pieces made from the plane): it runs before pieD, while each joint still holds its old piece,
  // and it writes 1 for a new piece that holds a joint of the old plane, 0 for any other, into the search's other set of labels (from 2n), which the search needs no more once it ends
  let i = 64u * wg.x + li; let n = D.s.x; let done = pieDone(); let on = i < n && done;
  let root = on && pcs[n + i] == i; if (on && !root) { pcs[pcM() + i] = 0u; pcs[2u * n + i] = 0u; }
  var lm = umask(li, root); let old = pcs[pcH()];
  loop {
    let t = nextLabel(&lm); if (t == 64u) { break; } let L = 64u * wg.x + t; var m = 0.0; var made = 0.0; // made: 1 when the new piece was made from the old plane ('of' is a word that WGSL keeps)
    for (var j = li; j < D.k.x; j += 64u) { if (pcs[n + j] == L) { m += 1.0 / pos[2u * j].w; if (pcs[j] == old) { made = 1.0; } } }
    wa[li] = vec4<f32>(m, made, 0.0, 0.0);
    workgroupBarrier();
    for (var s = 32u; s > 0u; s = s >> 1u) { if (li < s) { wa[li] += wa[li + s]; } workgroupBarrier(); }
    if (li == 0u) { pcs[pcM() + L] = bitcast<u32>(wa[0].x); pcs[2u * n + L] = select(0u, 1u, wa[0].y > 0.5); }
    workgroupBarrier();
  }
}
@compute @workgroup_size(64) fn pieG(@builtin(global_invocation_id) gi: vec3<u32>) { // build 158, a thread a joint, when a search ends, after pieD and before pieE: a joint that is a piece of its own with no
  // built stick is no part of the structure, and it is gone from this step on. It stands where it is, with no motion and no history, as a joint of a part that left (pieL), and predict
  // holds it. Such a joint is what a take leaves (grwS): the end of a stick that came off, with no other stick. It goes here and not in the take's step, because the plane's label is its
  // least joint: were that joint gone with the plane's label still on it, the plane's fit would run about a joint that stands still. Here the search gave it its own label, and the plane its
  // new one. A joint whose sticks all snapped keeps them (they are built, and they show), so it stays
  let j = gi.x; let n = D.s.x;
  if (j >= n || !pieDone() || pcs[j] != j || gst(j) != 0u || !bare(j)) { return; }
  goneJ(j);
}
fn bare(j: u32) -> bool { for (var e = inc[j]; e < inc[j + 1u]; e++) { let k = inc[e] >> 1u; if (k < D.s.y && (mrk[k] & B_GONE) == 0u) { return false; } } return true; } // joint j has no built stick
fn goneJ(j: u32) { // joint j is gone from this step on: it stands where it is, with no motion and no history
  pcs[pcG() + j] = 1u;
  vel[j] = vec4<f32>(0.0, 0.0, 0.0, vel[j].w);
  old[3u * j] = vec4<f32>(pos[2u * j].xyz, 0.0); old[3u * j + 1u] = vec4<f32>(pos[2u * j + 1u].xyz, 0.0); old[3u * j + 2u] = vec4<f32>(0.0);
  trn[2u * j + 1u] = vec4<f32>(0.0, 0.0, 0.0, 2.0);
}
@compute @workgroup_size(64) fn pieE(@builtin(local_invocation_index) li: u32) { // the plane is the piece with the most mass, the lowest joint first where two weigh the same (spec 5.4's piece with the most props, while the
  // plane has none: Claude's stand-in), of the pieces that hold a joint of the old plane (build 143, pieM's mark: a part that left never becomes the plane again). Then the search ends. One
  // workgroup: each thread looks at every 64th joint
  let n = D.s.x; let done = pieDone();
  var best = vec2<f32>(-1.0, 0.0); var cnt = 0.0;
  if (done) { for (var j = li; j < D.k.x; j += 64u) { if (pcs[j] == j) { let m = bitcast<f32>(pcs[pcM() + j]); cnt += 1.0; if (pcs[2u * n + j] == 1u && m > best.x) { best = vec2<f32>(m, f32(j)); } } } }
  wa[li] = vec4<f32>(best, cnt, 0.0);
  workgroupBarrier();
  for (var s = 32u; s > 0u; s = s >> 1u) {
    if (li < s) { let a = wa[li]; let b = wa[li + s]; let take = b.x > a.x || (b.x == a.x && b.y < a.y); wa[li] = vec4<f32>(select(a.xy, b.xy, take), a.z + b.z, 0.0); }
    workgroupBarrier();
  }
  if (li == 0u && done) { let H = pcH(); pcs[H] = u32(wa[0].y); pcs[H + 6u] = u32(wa[0].z) + n - D.k.x; pcs[H + 1u] = 0u; pcs[H + 7u] = pcs[H + 7u] + 1u; } // build 142: one more search ended
}
fn listed(v: f32) -> bool { return any(S.fr[0] == vec4<f32>(v)) || any(S.fr[1] == vec4<f32>(v)); } // is the number v in this step's list
@compute @workgroup_size(64) fn webS(@builtin(global_invocation_id) gi: vec3<u32>) { // build 231 (test/cpu_step.js's putWebs), a thread a stick, in the steps in which the spider works on a chunk, in each step in which the float carries the plane and once after: a web on each damaged stick that has none and whose joints stand within reach of its length, in the air with a joint in her chunk's box. The
  // pieces' search starts again when a mark changed, since a web holds what broke off. Build 239: while the float carries the plane the sticks of her segment are free. They come in a list, 8 a step at the most, and stay free while S.ba.w is 1, until the list names them with a minus. Then the webs hold them where they stand. 2: every damaged stick is free. 0: none is. Build 235: no web lies between two pieces then. Webs
  // that caught a cut wing's end 13 cm off broke 130 glued ends
  let k = gi.x;
  if (k >= D.s.y) { return; }
  let m = mrk[k]; let lk = lnk[k];
  if ((m & B_GONE) != 0u || (m & (B_I | B_J | B_SNAP | B_SEV)) == 0u || wireOf(k) || gone(lk.x) || gone(lk.y)) { return; }
  let fl = floats(); let on = S.bb.w > 0.5; let md = select(0.0, S.ba.w, fl && on);
  var w = select(m & ~B_FREE, m | B_FREE, md > 1.5 || (md > 0.5 && (listed(f32(k + 1u)) || ((m & B_FREE) != 0u && !listed(-f32(k + 1u))))));
  if ((m & B_WEB) == 0u && (fl || (on && (inBox(lk.x) || inBox(lk.y)))) && !(fl && pcs[lk.x] != pcs[lk.y]) && length(dif(xP(lk.y), xP(lk.x))) - bitcast<f32>(lk.z) < WEB_REACH) { w |= B_WEB; }
  if (w != m) { mrk[k] = w; if ((w & ~m & B_FREE) != 0u || pcs[pcH() + 1u] == 0u) { pcs[pcH() + 3u] = NONE; } } // (build 382: a web that comes, or a stick that is free no more, only adds a link, so a search that runs goes on)
}
@compute @workgroup_size(64) fn cutS(@builtin(global_invocation_id) gi: vec3<u32>) { // the double tap's cut (build 141; spec 9.3): every stick of the plane that crosses the chordwise plane at S.fm.w along the
  // design's span snaps (the marks' B_SNAP: its paper lets go, and the pieces' search starts by itself). A thread a stick. The engine runs it only in a step whose input says so (S.fm.z), after pre
  // and before the air and the step's glue read the marks. A stick of a part that left is not the plane's, so the plane's cut leaves it whole
  let k = gi.x;
  if (k >= D.s.y || S.fm.z < 0.5) { return; }
  let l = lnk[k]; let a = rst[l.x].x - S.fm.w; let b = rst[l.y].x - S.fm.w;
  if (a * b < 0.0 && onPlane(l.x) && onPlane(l.y)) { mrk[k] = mrk[k] | B_SNAP; }
}
@compute @workgroup_size(64) fn pieH(@builtin(global_invocation_id) gi: vec3<u32>) { // home: the plane is whole, so it is one piece again, and no search runs
  let i = gi.x; let n = D.s.x;
  if (i < n) { pcs[i] = hom[hmL() + i]; pcs[pcG() + i] = hom[hmG() + i]; } // build 152: and no joint is gone. Build 156: the pieces, the gone joints and the header of home's image (all zeros for the whole plane)
  if (i < PCH) { pcs[3u * n + i] = hom[hmH() + i]; }
}
@compute @workgroup_size(64) fn pieL(@builtin(global_invocation_id) gi: vec3<u32>) { // build 152 (spec 5.4; test/cpu_step.js's leavePart): a part leaves the step, in a step whose input names it. The
  // input's number is a joint's: the label of its piece (a paper square's number lies past the joints: papS). A thread for each joint and for each stick. Each joint of the piece is gone: it
  // stands where it is, with no motion and no history, and predict holds it from this step on. Each stick with such a joint takes the mark B_GONE. The pieces' generation goes up once, so
  // the CPU reads the structure. The plane does not leave, and a number that is no piece's label does nothing
  let i = gi.x; let n = D.s.x; let lv = u32(S.t.z + 0.5);
  if (lv == 0u || lv > n) { return; }
  let r = lv - 1u;
  if (pcs[r] != r || r == pcs[3u * n]) { return; }
  if (i < D.s.y) { let l = lnk[i]; if (pcs[l.x] == r || pcs[l.y] == r) { mrk[i] = mrk[i] | B_GONE; } }
  if (i < nQ()) { let m = mrk[D.s.y + i]; if (m >= ACROSS) { let l = lnk[D.s.y + 2u * i + ((m >> 9u) & 1u)]; if (pcs[l.x] == r || pcs[l.y] == r) { mrk[D.s.y + i] = Q_NONE; } } } // build 221: a stick across goes with the joint that it ends at
  if (i < n && pcs[i] == r) {
    let was = pcs[pcG() + i]; pcs[pcG() + i] = 1u;
    vel[i] = vec4<f32>(0.0, 0.0, 0.0, vel[i].w);
    old[3u * i] = vec4<f32>(pos[2u * i].xyz, 0.0); old[3u * i + 1u] = vec4<f32>(pos[2u * i + 1u].xyz, 0.0); old[3u * i + 2u] = vec4<f32>(0.0);
    trn[2u * i + 1u] = vec4<f32>(0.0, 0.0, 0.0, 2.0);
    if (i == r && was == 0u) { pcs[3u * n + 7u] = pcs[3u * n + 7u] + 1u; } // one thread writes the generation: the piece's least joint
  }
}
// ---- the join (builds 154 and 155; spec 5.4; test/cpu_step.js's buildPart is the reference). Tony, 2026-12-13: what is missing is repaired in place, and one part at a time ("stick stick stick
// stick stick paper stick stick"). In a step whose input names a part (S.acc.w: the part's number plus 1; a stick k, or sticks + s for a paper square s), that one part is built.
// A stick that is not built (B_GONE) with both ends on the plane is glued where its ends stand: no mark, and no flow in its glue's history. With one end on the plane and its other end gone,
// it brings that joint. The joint takes the place, the turn and the whole history of a point that is fixed to the frame of the stick's end on the plane, so BDF2 predicts it as it predicts
// that end. The joint's other sticks are not built yet: they hold nothing and show nothing. So what shows is what holds. A paper square whose four corners stand on the plane and whose
// sticks all hold is whole in its place. Three kernels in a row, each with its own bind group, and only in such a step: grwA (the joint), grwS (the sticks and the squares), grwB (the joint
// is on the plane, the generation, and the pieces' search starts again). No kernel of another step changes. Build 154 joined a whole layer of joints in one step, which was too fast (Tony
// at build 154).
fn gst(j: u32) -> u32 { return pcs[pcG() + j]; } // a joint's word in the gone table: 0 in the step, 1 gone, 2 it joins in this step
fn onHere(j: u32) -> bool { return gst(j) == 0u && onPlane(j); } // the joint is on the plane and in the step
fn bpart() -> u32 { return u32(S.acc.w + 0.5); } // the part that this step builds, plus 1 (0: none)
fn tpart() -> u32 { return u32(S.pc.w + 0.5); } // build 158: the part that this step takes off the plane, plus 1 (0: none)
fn bholds(k: u32) -> bool { if (k == NONE) { return true; } return (mrk[k] & (B_SNAP | B_SEV | B_GONE)) == 0u; } // a square's edge has a stick that holds, or it is a strip's free edge
fn bjoint(k: u32) -> u32 { // the joint that stick k brings: its gone end, when its other end is on the plane. NONE: no joint comes with it
  let l = lnk[k];
  if (onHere(l.x) && gst(l.y) != 0u) { return l.y; }
  if (onHere(l.y) && gst(l.x) != 0u) { return l.x; }
  return NONE;
}
@compute @workgroup_size(64) fn grwA(@builtin(global_invocation_id) gi: vec3<u32>) { // a thread a joint: the one joint that the step's stick brings. It reads only the stick's end on the plane, and it writes only its own joint
  let j = gi.x; let n = D.s.x; let p = bpart(); if (j == 0u) { for (var i = 9u; i < 12u; i++) { pcs[pcH() + i] = 0u; } } // (build 382: grwS's joins)
  if (j >= n || p == 0u || p > D.s.y || tpart() != 0u) { return; } // (build 158: a step that takes a part off builds none)
  let k = p - 1u;
  if (bjoint(k) != j) { return; }
  let l = lnk[k]; let o = select(l.x, l.y, l.x == j); // the stick's end on the plane
  let qo = trn[2u * o]; let wo = trn[2u * o + 1u].xyz; let qp = normalize(qmul(qexp(-wo), qo)); // its turn, its turn's last step, and its turn a slot before
  let fj = flapJoin(k, select(0u, 1u, l.x == j), rst[j].xyz - rst[o].xyz); // build 168: a flap spar's rest way and turn in this slot
  let r0 = fj[0].xyz; let rr = qrot(qo, r0); let rm = qrot(qp, r0); let om = wo / old[3u * n].x; // the stick's rest way as the end's turn carries it, now and a slot before; the turn's rate
  let x = mov(xP(o), rr); let xm = mov(X2(old[3u * o].xyz, old[3u * o + 1u].xyz), rm); // the joint's place, now and a slot before
  let V = vel[o].xyz + cross(om, rr); let Vm = old[3u * o + 2u].xyz + cross(om, rm); // its velocity, now and a slot before
  pos[2u * j] = vec4<f32>(x.h, pos[2u * j].w); pos[2u * j + 1u] = vec4<f32>(x.l, 0.0);
  old[3u * j] = vec4<f32>(xm.h, 0.0); old[3u * j + 1u] = vec4<f32>(xm.l, 0.0); old[3u * j + 2u] = vec4<f32>(Vm, 0.0);
  trn[2u * j] = select(qo, normalize(qmul(qo, fj[1])), fj[0].w != 0.0); trn[2u * j + 1u] = vec4<f32>(wo, 1.0); // (build 168: a flap spar's new joint turns with its flap; build 208: w, it may stand under the ground: touchJ's under)
  vel[j] = vec4<f32>(V, vel[j].w);
  pcs[pcG() + j] = 2u;
}
// Build 382 (Tony, 2026-12-30, 11:37: "There isn't a way to keep the optimization but boot the states before the cheap math?"; test/cpu_step.js's buildPart): a part that brings no new joint only adds links. So the two pieces that it joins are one from this step on, under the lower of their labels: the header's words +9 and +10 name the
// two (equal: nothing to join), and +11 says that the part is such a one. A search that runs goes on, and the rounds that are left take the new link in: its counts lose what the part takes out of them (less), so that a break in the same step still starts it again. Up to build 381 each part began the search anew. The spider glues a stick in
// every second step on the float, and the search needs three, so a joint that she had glued long ago still counted as a piece of its own: it fell away from the plane by 0.7 mm in each step of a flight, its glue broke again, and the solve with one round flew apart
fn joins(a: u32, b: u32) { let H = pcH(); pcs[H + 9u] = min(a, b); pcs[H + 10u] = max(a, b); pcs[H + 11u] = 1u; }
fn less(m: u32, stick: bool) { let H = pcH(); if (pcs[H + 1u] == 0u || pcs[H + 3u] == NONE) { return; }
  if (stick) { pcs[H + 3u] = bitcast<u32>(bitcast<f32>(pcs[H + 3u]) - f32((m & 1u) + ((m >> 1u) & 1u) + select(0u, 4096u, (m & B_SNAP) != 0u))); pcs[H + 5u] = bitcast<u32>(bitcast<f32>(pcs[H + 5u]) - select(0.0, 1.0, (m & B_SEV) != 0u)); return; }
  pcs[H + 4u] = bitcast<u32>(bitcast<f32>(pcs[H + 4u]) - f32(countOneBits(m & 15u & ~(m >> 4u)))); if ((m & SPLIT) != 0u) { pcs[H + 3u] = bitcast<u32>(bitcast<f32>(pcs[H + 3u]) - 4096.0); }
}
@compute @workgroup_size(64) fn grwS(@builtin(global_invocation_id) gi: vec3<u32>) { // a thread for each stick and for each paper square, after grwA
  let i = gi.x; let p = bpart(); let nS = D.s.y; let tk = tpart();
  if (tk != 0u) { // build 158 (spec 5.4; test/cpu_step.js's takePart): the step takes a part off the plane, and it builds none. A stick of the plane, with both of its ends on the plane and
    // no paper on it, is not built from now on: the mark of a stick that a new joint's arrival leaves (B_SEV | B_GONE: it holds nothing and shows nothing). Paper lies on a stick where a
    // square's edge on it is not peeled, so the paper comes off first. A paper square that is there has no paper from now on (Q_NONE: papS gives it the kind of a square that left).
    // The one thread of the part writes: a stick's thread looks at every square once. An end that has no built stick left goes in this step (grwB, build 205), or when the pieces' search
    // ends, if the plane's label is its own: the search starts again in this step, the end is a piece of its own then, and pieG takes it out of the step
    if (tk <= nS) {
      let k = tk - 1u;
      if (i != k) { return; }
      let l = lnk[k];
      if ((mrk[k] & B_GONE) != 0u || gst(l.x) != 0u || gst(l.y) != 0u) { return; } // (build 218: a stick of a part that broke off too, while it hangs in the plane's webs)
      for (var s = 0u; s < nQ(); s++) {
        let ed = sqr[SQ * s + 1u]; let m = mrk[nS + s];
        if (m != Q_NONE && ((ed.x == k && (m & 1u) == 0u) || (ed.y == k && (m & 2u) == 0u) || (ed.z == k && (m & 4u) == 0u) || (ed.w == k && (m & 8u) == 0u) || (m >= ACROSS && (ed.x == k || ed.y == k || ed.z == k || ed.w == k)))) { return; } // (build 221: nor a stick at the edge of a square with a stick across: that one comes off first)
      }
      mrk[k] = B_SEV | B_GONE;
      return;
    }
    let s = tk - 1u - nS;
    if (i == s && s < nQ() && mrk[nS + s] != Q_NONE) { mrk[nS + s] = Q_NONE; }
    return;
  }
  if (p == 0u) { return; }
  if (p <= nS) { // the step builds stick k
    let k = p - 1u; let l = lnk[k]; let a = gst(l.x); let b = gst(l.y);
    if (a == 1u || b == 1u) { return; } // both of its ends must be in the step now: on the plane, or (build 218) on a part that broke off and hangs in its place on the spider's webs
    let j = select(select(NONE, l.y, b == 2u), l.x, a == 2u); // the joint that came with it, or none
    if (i == k) {
      if (mrk[k] != 0u && (j != NONE || (mrk[k] & B_OFF) == 0u)) { // a stick that is not built: whole, with new glue (no mark, and no flow in the glue's history). Build 156: and so is a stick of the plane with a cracked end, a snap or a severed tack: the spider mends it where its ends stand. Build 189: not one that stands too far off its design to glue (B_OFF, offs): the step does nothing then
        if (j == NONE) { joins(pcs[l.x], pcs[l.y]); less(mrk[k], true); }
        let c0 = mrk[cntAt(k)]; let ants = S.hd[0].w > 0.5 || ((mrk[k] & (B_SNAP | B_GONE)) == 0u && (c0 & 0x1000u) != 0u); // the Hundred Ants (proc/ants.js): five of them are this stick, as the input's material says, and they stay it when its glue is mended. The bit stands above the count, as a square's material does
        mrk[k] = 0u; mrk[cntAt(k)] = ((c0 + 1u) & 0xFFFu) | select(0u, 0x1000u, ants); let g = 3u * D.s.x + 1u + 16u * k; // build 190: a build rolls new dice for its glue
        for (var t = 0u; t < 16u; t++) { old[g + t] = vec4<f32>(0.0); }
      }
    } else if (i < nS && j != NONE) {
      let li = lnk[i];
      if (li.x == j || li.y == j) { mrk[i] = mrk[i] | B_SEV | B_GONE; } // the joint's other sticks are not built yet: they hold nothing and show nothing
    }
    if (i < nQ() && j != NONE) {
      let c = sqr[SQ * i];
      if ((c.x == j || c.y == j || c.z == j || c.w == j) && u32(pap[PPV * i].w + 0.5) == 11u && mrk[nS + i] < ACROSS) { mrk[nS + i] = Q_NONE; } // paper that left with the joint's part is not there, so no tie of it holds. Build 156: the mark of a square that is not built, which counts no edge as peeled (build 155 wrote 15)
    }
    return;
  }
  if (p > nS + nQ()) { // build 221: a stick across the bare square a, along its tie w (the part sticks + squares + 2 a + w). What is on the square goes in the same step: paper, or another stick
    let q = p - 1u - nS - nQ(); let a = q >> 1u;
    if (i != a || a >= nQ()) { return; }
    let c = sqr[SQ * a]; let ed = sqr[SQ * a + 1u];
    if ((mrk[poffAt(a)] & 2u) == 0u && gst(c.x) == 0u && gst(c.y) == 0u && gst(c.z) == 0u && gst(c.w) == 0u && bholds(ed.x) && bholds(ed.y) && bholds(ed.z) && bholds(ed.w)) {
      if (pcs[c.x] == pcs[c.y] && pcs[c.x] == pcs[c.z] && pcs[c.x] == pcs[c.w]) { joins(0u, 0u); less(mrk[nS + a], false); }
      mrk[nS + a] = Q_NONE | ACROSS | select(0u, OTHER, (q & 1u) == 1u); mrk[cntAt(nS + a)] = (mrk[cntAt(nS + a)] + 1u) & 0xFFFu;
    }
    return;
  }
  let s = p - 1u - nS; // the step mends paper square s
  if (i != s || s >= nQ()) { return; }
  let c = sqr[SQ * s]; let ed = sqr[SQ * s + 1u];
  if (mrk[poffAt(s)] == 0u && gst(c.x) == 0u && gst(c.y) == 0u && gst(c.z) == 0u && gst(c.w) == 0u && bholds(ed.x) && bholds(ed.y) && bholds(ed.z) && bholds(ed.w)) { // build 192: not a square that would peel again (the paper's flag, over) // whole in its place. Paper of it that still flies goes (Tony: the repair takes its place back)
    if (pcs[c.x] == pcs[c.y] && pcs[c.x] == pcs[c.z] && pcs[c.x] == pcs[c.w]) { joins(0u, 0u); less(mrk[nS + s], false); }
    mrk[nS + s] = 0u; mrk[cntAt(nS + s)] = ((mrk[cntAt(nS + s)] + 1u) & 0xFFFu) | (u32(S.hd[0].w + 0.5) << 12u); // build 262: with the material that the input names (feathers, or 0: paper). A square that is whole takes it too, in place of what it was made of. build 190: and new dice for its seams
    pclear(PPV * s); // (build 345: the feathers that flew off it before fly on)
  }
}
@compute @workgroup_size(64) fn grwB(@builtin(global_invocation_id) gi: vec3<u32>) { // a thread a joint, after grwS: the joint that joined is in the step and on the plane. One thread raises the generation, so the CPU reads the structure,
  // and it leaves a count that no summary gives, so the pieces' search starts again after this step (pieA). A part that is built changes links, and the marks' counts may stay as they were: a
  // joint that comes severs as many sticks as it mends. The finding of build 155: a search that ran on gave the plane's label to joints that were still gone, and the plane's fit took them
  let j = gi.x; let n = D.s.x;
  if (bpart() == 0u && tpart() == 0u) { return; } // build 158: a take raises the generation and starts the search again too: a part that came off changes links as a part that is built does
  if (j < n && gst(j) == 2u) { pcs[pcG() + j] = 0u; pcs[j] = pcs[3u * n]; }
  let tk = tpart();
  if (tk != 0u && tk <= D.s.y && j < n) { // build 205 (test/cpu_step.js's takePart): an end of the stick that came off with no other built stick goes with it, unless the plane's label is its own. Builds 158 to 204 left each to
    // the search's end (pieG). In a speed build a part comes off or joins in every step, so no search ended: the joints of a wing tip fell away with the plane's label on them, and the plane's fit and the air's frame took them for the plane
    let l = lnk[tk - 1u];
    if ((mrk[tk - 1u] & B_GONE) != 0u && (l.x == j || l.y == j) && gst(j) == 0u && pcs[j] != j && bare(j)) { pcs[j] = j; goneJ(j); } // (a piece's label joint is the search's)
  }
  let H = 3u * n; let lo = pcs[H + 9u]; let hi = pcs[H + 10u]; if (j < n && lo != hi && pcs[j] == hi) { pcs[j] = lo; } // build 382: the two pieces that the part joins are one
  if (j == 0u) { pcs[H + 7u] = pcs[H + 7u] + 1u; if (pcs[H + 11u] == 0u || pcs[H + 1u] == 0u) { pcs[H + 3u] = NONE; } if (lo != hi) { if (pcs[H] == hi) { pcs[H] = lo; } pcs[H + 6u] = pcs[H + 6u] - 1u; } }
}
// ---- a joint's mass from its built parts (build 170; spec 5.1; proc/frame.js's masses is the reference). Tony, 2026-12-16, to "a joint's mass follows its built parts next": "A." A joint's
// mass was the design's from the step in which it came, so half of each part that was not built yet sat on its built joints (the matchstick plane's start plane weighed 47.2 g in the step
// and 43.0 g in its parts). In a step that goes home, that leaves, or that builds or takes a part (after pre, pieH, pieL and the grw kernels, before the air and the step read the masses),
// each joint's mass is its own weights, then, in its order of links, half of each stick that is built (no B_GONE) and a quarter of the paper of each square that is there (not Q_NONE),
// through the square's two ties. A joint with nothing there keeps its mass: it is gone, or a take left it, and the pieces' search takes it out of the step (pieG)
fn gunAt(p: u32) -> u32 { if (p > 11u) { return (u32(S.rk[0].y + 0.5) >> (6u * p - 71u)) & 63u; } return (u32(S.hd[1u + min(p >> 2u, 2u)].w) >> (6u * (p & 3u))) & 63u; } // the gun on the plane's place p, by its number in proc/weigh.js's list, or 0
fn gunsOn() -> bool { return S.hd[1].w + S.hd[2].w + S.hd[3].w > 0.0 || S.rk[0].y > 1.5; } // does any gun stand
@compute @workgroup_size(64) fn masJ(@builtin(global_invocation_id) gi: vec3<u32>) { // a thread a joint
  let j = gi.x; let n = D.s.x; let nS = D.s.y;
  if (j >= n) { return; }
  var m = jms[j];
  for (var e = inc[j]; e < inc[j + 1u]; e++) {
    let k = inc[e] >> 1u;
    if (k < nS) { if ((mrk[k] & B_GONE) == 0u) { m += jms[n + k]; } } else { let q = mrk[nS + ((k - nS) >> 1u)]; if (!noPaper(q)) { m += jms[n + k] * (1.0 + f32(bitcast<i32>(mrk[cntAt(nS + ((k - nS) >> 1u))]) >> 24u) / 128.0 + waterK(k)); } else if (lies(q, (k - nS) & 1u)) { m += jms[n + D.s.z + k - nS]; } } // (build 221: or half of the stick across: jms holds it after the links)
  }
  if (gunsOn()) { let o = n + D.s.z + 2u * nQ() + 1u; for (var p = 0u; p < 14u; p++) { let g = gunAt(p); if (g > 0u && (jms[o + 2u * p] == f32(j) || jms[o + 2u * p + 1u] == f32(j))) { m += jms[o + 28u + g]; } } } // the guns that stand: half of each on each joint of its place
  if (m > 0.0) { pos[2u * j] = vec4<f32>(pos[2u * j].xyz, 1.0 / m); }
}
// ---- the paper's flaps (build 148; spec 5.4). Tony, 2026-12-12: "they can flap with one stuck edge or more." test/cpu_step.js's paper is the reference, with the model's reasons. ----
// A corner of a square is loose when both edges that meet at it are loose. A square with one glued edge is a flap: a flat sheet that turns on that edge. A square with two glued edges that meet
// is a fold: its loose corner's half turns on the diagonal. The sheet's center of percussion (2/3 of a flap's reach, 1/2 of a fold's) falls as a free point does, keeps its distance from the
// hinge's line, and takes the air's speed along the sheet's normal at the rate rho cn90 |U| / (2 sigma), by an implicit step. The flap does not push its frame back.
const PPV = 6u; const SUBS = 8u; const STOP = 1e-4; const SLIDE = 0.5; // SLIDE (build 224): s, how long a sheet that hangs a quarter turn or more takes to its place. A square's vec4s in pap (rows 3 to 5: a loose square's, build 149) and a loose square's substeps in a slot; a sheet within STOP (rad) past a stop still stands at it, so the rounding of a sheet that lies on its stop cannot let it through
fn gbit(m: u32, e: u32, k: u32) -> u32 { if (k == NONE) { return 0u; } return select(0u, 1u << e, ((m >> e) & 1u) == 0u && (mrk[k] & (B_SNAP | B_SEV)) == 0u); } // edge e's bit while it holds the paper (glued, from the marks as they stand)
fn gbitG(e: u32, k: u32) -> u32 { if (k == NONE) { return 0u; } return select(0u, 1u << e, (mrk[k] & B_GONE) != 0u); } // edge e's bit when its stick is one of a part that left the step
fn pleft(s: u32) -> bool { // build 152 (test/cpu_step.js's paperLeft): square s leaves with its part. It has a glued edge, and each of its glued edges lies on a stick of a part that left. So a
  // flap goes with the half that holds its hinge, whichever half its other corners' joints are on, and a loose square (no glued edge) flies on by itself
  let m = mrk[D.s.y + s]; let ed = sqr[SQ * s + 1u]; let g = gbit(m, 0u, ed.x) | gbit(m, 1u, ed.y) | gbit(m, 2u, ed.z) | gbit(m, 3u, ed.w);
  let l = gbitG(0u, ed.x) | gbitG(1u, ed.y) | gbitG(2u, ed.z) | gbitG(3u, ed.w);
  return g != 0u && (g & ~l) == 0u;
}
fn pglue(s: u32) -> u32 { let m = mrk[D.s.y + s]; let ed = sqr[SQ * s + 1u]; return gbit(m, 0u, ed.x) | gbit(m, 1u, ed.y) | gbit(m, 2u, ed.z) | gbit(m, 3u, ed.w); } // square s's glued edges, a bit each
fn pkind(g: u32) -> u32 { // a square by its glued edges g (test/cpu_step.js's paperKind): 0 no loose corner, 1 + e a flap on its one glued edge e, 5 + q a fold with the loose corner q, 9 no glued edge
  if (g == 0u) { return 9u; }
  if (g == 1u) { return 1u; }
  if (g == 2u) { return 2u; }
  if (g == 4u) { return 3u; }
  if (g == 8u) { return 4u; }
  if (g == 6u) { return 5u; }
  if (g == 12u) { return 6u; }
  if (g == 9u) { return 7u; }
  if (g == 3u) { return 8u; }
  return 0u;
}
struct Face { u: vec3<f32>, n: vec3<f32>, ok: bool, }
fn pface(s: u32, e: u32) -> Face { // glued edge e's face: the face's way from the edge (the paper's way at rest, turned by the turns at its stick's glued ends, square to the stick) and its outside, as in peel. Not ok: the stick has no glue left at either end
  var o: Face; o.ok = false; o.u = vec3<f32>(0.0); o.n = vec3<f32>(0.0);
  let st = min(sqr[SQ * s + 1u][e], D.s.y - 1u); let lk = lnk[st]; let b = mrk[st]; let rv = dif(xP(lk.y), xP(lk.x)); let rl = length(rv);
  if ((b & 3u) == 3u || rl < 1e-12) { return o; }
  let r = rv / rl; let u4 = bitcast<vec4<f32>>(sqr[SQ * s + 2u + e]);
  var u = select(vec3<f32>(0.0), qrot(trn[2u * lk.x], u4.xyz), (b & B_I) == 0u) + select(vec3<f32>(0.0), qrot(trn[2u * lk.y], u4.xyz), (b & B_J) == 0u);
  u = u - dot(u, r) * r; let ul = length(u);
  if (ul < 1e-12) { return o; }
  o.u = u / ul; o.n = u4.w * cross(r, o.u); o.ok = true;
  return o;
}
struct Hinge { i: u32, R: f32, l: f32, cen: vec3<f32>, dc: vec3<f32>, a: vec3<f32>, u: vec3<f32>, nf: vec3<f32>, free: bool, blocked: bool, }
fn phinge(s: u32, K: u32) -> Hinge { // the hinge of square s as a sheet of kind K (1 to 8), at the slot's end (test/cpu_step.js's paperHinge): its first joint (i), its middle from that joint (cen) and that
  // middle's move in the slot (dc), its reach (R, from the rest lengths) and its point's distance (l), its frame (the sheet's glued way u, the paper's outside nf, the axis a = u x nf),
  // free (no frame: no stop acts) and blocked (a stick of a loose edge is still whole and on the hinge's piece, so it stops the sheet's way inward: the paper covers the outside of its sticks)
  let c = sqr[SQ * s]; let ed = sqr[SQ * s + 1u]; let flap = K < 5u; let e = select(K - 5u, K - 1u, flap); let nS = D.s.y;
  var H: Hinge; H.i = select(c[(e + 1u) & 3u], c[e], flap); let j = select(c[(e + 3u) & 3u], c[(e + 1u) & 3u], flap);
  let xi = xP(H.i); let xj = xP(j);
  if (flap) {
    let k1 = ed[(e + 1u) & 3u]; let k3 = ed[(e + 3u) & 3u]; let l1 = bitcast<f32>(lnk[min(k1, nS - 1u)].z); let l3 = bitcast<f32>(lnk[min(k3, nS - 1u)].z);
    H.R = select(select(0.5 * (l1 + l3), l1, k3 == NONE), l3, k1 == NONE); H.l = 2.0 * H.R / 3.0;
  } else {
    let ka = ed[(e + 3u) & 3u]; let kb = ed[e]; let la = bitcast<f32>(lnk[min(select(ka, ed[(e + 1u) & 3u], ka == NONE), nS - 1u)].z); let lb = bitcast<f32>(lnk[min(select(kb, ed[(e + 2u) & 3u], kb == NONE), nS - 1u)].z);
    H.R = la * lb / bitcast<f32>(lnk[nS + 2u * s + ((e + 1u) & 1u)].z); H.l = 0.5 * H.R;
  }
  let hv = dif(xj, xi); let hl = length(hv); var a = select(vec3<f32>(1.0, 0.0, 0.0), hv / max(hl, 1e-30), hl > 1e-12);
  H.cen = 0.5 * hv; H.dc = 0.5 * (dif(xi, xM(H.i)) + dif(xj, xM(j))); H.free = false; H.u = vec3<f32>(0.0); H.nf = vec3<f32>(0.0);
  if (flap) {
    let T = pface(s, e);
    if (T.ok) { H.u = T.u; H.nf = T.n; a = cross(H.u, H.nf); } else { H.free = true; }
  } else {
    let t = dif(xP(c[(e + 2u) & 3u]), xi) - H.cen; let w0 = dot(t, a) * a - t; let wl = length(w0); H.u = select(vec3<f32>(0.0, 0.0, 1.0), w0 / max(wl, 1e-30), wl > 1e-12); // away from the corner between the two glued edges
    let w = cross(a, H.u); var T = pface(s, (e + 1u) & 3u);
    if (!T.ok) { T = pface(s, (e + 2u) & 3u); }
    if (T.ok) { H.nf = select(-w, w, dot(w, T.n) >= 0.0); } else { H.nf = w; H.free = true; }
    a = cross(H.u, H.nf);
  }
  H.a = a;
  let pc = pcs[H.i]; var blocked = false;
  for (var t = 0u; t < 3u; t++) { // the loose edges: a flap's three, a fold's two
    if (!flap && t == 2u) { break; }
    let f = select(select(e, (e + 3u) & 3u, t == 0u), (e + 1u + t) & 3u, flap); let k = ed[f];
    if (k == NONE) { continue; }
    if ((mrk[k] & (B_SNAP | B_SEV)) == 0u && pcs[c[f]] == pc && pcs[c[(f + 1u) & 3u]] == pc) { blocked = true; }
  }
  H.blocked = blocked;
  return H;
}
fn pown(s: u32, cq: u32, was: u32, d: vec3<f32>, ri: u32) -> vec3<f32> { // corner cq's place from joint ri as a new sheet starts: a fold's loose corner at its own place, any other at its joint
  if (was >= 5u && was <= 8u && ((was - 5u) & 3u) == cq) { let Hf = phinge(s, was); return dif(xP(Hf.i), xP(ri)) + Hf.cen + Hf.R * d; }
  return dif(xP(sqr[SQ * s][cq]), xP(ri));
}
// ---- a loose square (build 149; spec 5.4; Tony's call 2A). A square with no glued edge is a free flat sheet: its middle's place and velocity, its frame (E1 along its edge 0, E2 from
// corner 0 toward corner 3) and its spin. test/cpu_step.js's paperLoose is the reference, with the model's reasons: the flat plate's pull at its center of pressure, the skin's friction,
// the same rule's damping of the spin, SUBS substeps a slot. pap's rows: 0 its middle from its first corner's joint and the kind (9 flies, 10 rests on the ground), 1 its velocity,
// 2 its middle a slot before (from that joint's place then), 3 E1, 4 its spin and the slot's time, 5 E2.
// Build 150 (Tony's call 2A: "Till its offscreen then it disappears"): kind 11 is a loose square that left the step. The page sends the leave as an input when the square did not show
// for a second (render/draw.wgsl's visS and visR, proc/leave.js), and the step in S.t.z takes it. Only its kind stays in pap.
fn pput(o: u32, off: vec3<f32>, K: f32, v: vec3<f32>, offp: vec3<f32>, E1: vec3<f32>, om: vec3<f32>, dt: f32, E2: vec3<f32>) {
  pap[o] = vec4<f32>(off, K); pap[o + 1u] = vec4<f32>(v, 0.0); pap[o + 2u] = vec4<f32>(offp, 0.0); pap[o + 3u] = vec4<f32>(E1, 0.0); pap[o + 4u] = vec4<f32>(om, dt); pap[o + 5u] = vec4<f32>(E2, 0.0);
}
// ---- Feathers that come off (build 345; Tony, 2026-12-30: "In a situation the paper(feathers) would fly off, the three feather puff out and dissipate. One in 6 loose feathers floats away. For performance."). A square of feathers whose last edge lets go flies no sheet: it leaves the step at once (kind 11), so it
// costs no loose square's work. Its three feathers are the picture's alone (render/brush.wgsl's vsPf). For them rows 4 and 5 keep where the middle of the three is in the world and how old they are (s), and the middle's velocity and a word: the kind of the feathers and how the square lay as it let go (plie). Nothing else uses the two rows while the square is not loose, so she can build the
// square anew while the old feathers still fly. The middle goes as a feather that falls flat, with the step's own plate and air. Up to build 344 they flew as loose sheets
const PUFFS = 5.0; // s: how long the rows hold it (the longest that the picture shows a feather: vsPf)
fn puffy(o: u32) -> bool { return pap[o + 5u].w > 0.5; }
fn pclear(o: u32) { for (var r = 0u; r < select(PPV, 4u, puffy(o)); r++) { pap[o + r] = vec4<f32>(0.0); } }
fn plie(E1: vec3<f32>, E2: vec3<f32>) -> u32 { // a frame in 20 bits: E1 on the octahedron, 6 bits a way, and E2's angle round it, 8 bits (brush.wgsl's lieOf reads it)
  let n = E1.xy / (abs(E1.x) + abs(E1.y) + abs(E1.z)); let m = select((1.0 - abs(n.yx)) * select(vec2<f32>(-1.0), vec2<f32>(1.0), n >= vec2<f32>(0.0)), n, E1.z >= 0.0); let q = vec2<u32>(clamp(m * 31.5 + 32.0, vec2<f32>(0.0), vec2<f32>(63.0)));
  let u = punit(cross(select(vec3<f32>(0.0, 0.0, 1.0), vec3<f32>(1.0, 0.0, 0.0), abs(E1.z) > 0.9), E1), vec3<f32>(0.0, 1.0, 0.0)); let a = atan2(dot(E2, cross(E1, u)), dot(E2, u)); return q.x | (q.y << 6u) | ((u32((a / 6.28318530718 + 1.0) * 256.0) & 255u) << 12u);
}
fn puffAt(s: u32, o: u32) { // the square has just begun to fly as a sheet (ploose): it leaves, and its feathers go on from there
  let x0 = xP(sqr[SQ * s].x); let w = f32(((mrk[cntAt(D.s.y + s)] >> 12u) & 15u) | (plie(pap[o + 3u].xyz, pap[o + 5u].xyz) << 4u)); let p = x0.h.xyz + (x0.l.xyz + pap[o].xyz); let v = pap[o + 1u].xyz;
  pap[o] = vec4<f32>(0.0, 0.0, 0.0, 11.0); for (var r = 1u; r < 4u; r++) { pap[o + r] = vec4<f32>(0.0); } pap[o + 4u] = vec4<f32>(p, 0.0); pap[o + 5u] = vec4<f32>(v, w);
}
fn puffOn(o: u32, dt: f32) { // one slot of it
  let a = pap[o + 4u]; let b = pap[o + 5u]; if (a.w + dt > PUFFS) { pap[o + 4u] = vec4<f32>(0.0); pap[o + 5u] = vec4<f32>(0.0); return; }
  let W = S.wind.xyz - (b.xyz + dt * S.acc.xyz); var v = S.wind.xyz - W / (1.0 + (D.c.w * D.e.w / (2.0 * Wd.q.x)) * length(W) * dt); var p = a.xyz + dt * v; if (Wd.n.y == 1u) { let gz = groundZ(p.x, p.y) + 0.005; if (p.z < gz) { p.z = gz; v = vec3<f32>(0.0); } } pap[o + 4u] = vec4<f32>(p, a.w + dt); pap[o + 5u] = vec4<f32>(v, b.w);
}
fn punit(v: vec3<f32>, f: vec3<f32>) -> vec3<f32> { let l = length(v); return select(f, v / max(l, 1e-30), l > 1e-12); } // v's direction, or f where v is too short
fn psel(q: u32, a: vec3<f32>, b: vec3<f32>, c: vec3<f32>, d: vec3<f32>) -> vec3<f32> { return select(select(select(a, b, q == 1u), c, q == 2u), d, q == 3u); } // corner q's vector of four
fn prest(s: u32, p: u32, q: u32) -> f32 { // the rest distance between two corners of square s: a side's stick (a free edge: the edge that faces it), or a diagonal's tie
  let nS = D.s.y;
  if (((p + 2u) & 3u) == q) { return bitcast<f32>(lnk[nS + 2u * s + (p & 1u)].z); }
  let e = select(q, p, ((p + 1u) & 3u) == q); let ed = sqr[SQ * s + 1u]; let k = select(ed[e], ed[(e + 2u) & 3u], ed[e] == NONE);
  return bitcast<f32>(lnk[min(k, nS - 1u)].z);
}
fn ploose(s: u32, o: u32, was: u32, dt: f32) {
  let c = sqr[SQ * s]; let ed = sqr[SQ * s + 1u]; let nS = D.s.y; let zero = vec3<f32>(0.0);
  let La = bitcast<f32>(lnk[min(select(ed.x, ed.z, ed.x == NONE), nS - 1u)].z); let Lb = bitcast<f32>(lnk[min(select(ed.y, ed.w, ed.y == NONE), nS - 1u)].z); // its sides at rest: along E1 and along E2
  let x0 = xP(c.x); let d0 = dif(x0, xM(c.x)); let offo = pap[o].xyz;
  if (was == 10u) { pput(o, offo - d0, 10.0, zero, offo, pap[o + 3u].xyz, zero, dt, pap[o + 5u].xyz); return; } // it rests: its place in the world stays
  if (was != 9u) { // a new loose square starts as its paper moves: from its four corners' places (from its first corner's joint) and velocities. A corner lies at the joint that held it. A
    // flap's two far corners lie on its sheet, where the picture draws them: along the hinge and along the sheet's way by the corner's rest place, from the rest lengths. A fold opens flat
    var r0 = zero; var r1 = dif(xP(c.y), x0); var r2 = dif(xP(c.z), x0); var r3 = dif(xP(c.w), x0); // each corner in its own variable: no array or vector is indexed at run time here
    var w0 = d0 / dt; var w1 = dif(xP(c.y), xM(c.y)) / dt; var w2 = dif(xP(c.z), xM(c.z)) / dt; var w3 = dif(xP(c.w), xM(c.w)) / dt;
    if (was >= 1u && was <= 4u) {
      let H = phinge(s, was); let e = was - 1u; let e1 = (e + 1u) & 3u; let ri = psel(e, r0, r1, r2, r3); let wi = psel(e, w0, w1, w2, w3); let hv = psel(e1, r0, r1, r2, r3) - ri; let hl = length(hv); let a = select(H.a, hv / max(hl, 1e-30), hl > 1e-12);
      let dV = psel(e1, w0, w1, w2, w3) - wi; let ad = select(zero, (dV - dot(dV, a) * a) / max(hl, 1e-30), hl > 1e-12); // the rate of the hinge's own way
      let d = punit(offo - dot(offo, a) * a, offo); let dd = (pap[o + 1u].xyz - H.dc / dt) / H.l; // the sheet's way, and its rate: its point's velocity past the hinge's middle, over the point's distance
      let Lh = prest(s, e, e1);
      for (var t = 2u; t < 4u; t++) {
        let q = (e + t) & 3u; let di = prest(s, q, e); let dj = prest(s, q, e1); let al0 = (Lh * Lh + di * di - dj * dj) / (2.0 * Lh); let be = sqrt(max(di * di - al0 * al0, 0.0)); let rq = ri + al0 * a + be * d; let wq = wi + al0 * ad + be * dd;
        if (q == 0u) { r0 = rq; w0 = wq; } else if (q == 1u) { r1 = rq; w1 = wq; } else if (q == 2u) { r2 = rq; w2 = wq; } else { r3 = rq; w3 = wq; }
      }
    }
    let E1 = punit(r1 - r0, vec3<f32>(1.0, 0.0, 0.0)); let t3 = r3 - r0; let E2 = punit(t3 - dot(t3, E1) * E1, punit(cross(vec3<f32>(0.0, 0.0, 1.0), E1), vec3<f32>(0.0, 1.0, 0.0)));
    let cen = 0.25 * (r0 + r1 + r2 + r3); let v = 0.25 * (w0 + w1 + w2 + w3);
    let d1 = r2 - r0; let d2 = r3 - r1; let Sv = cross(d1, w2 - w0) + cross(d2, w3 - w1); let cx = cross(d1, d2); let c2 = dot(cx, cx); let T = dot(d1, d1) + dot(d2, d2);
    var om = zero; // the spin of a rigid sheet from its diagonals' ends (test/cpu_step.js's paperLoose has the reason)
    if (c2 > 1e-24) { om = (dot(d1, Sv) * d1 + dot(d2, Sv) * d2) / c2 + (dot(cx, Sv) / (c2 * T)) * cx; }
    pput(o, cen, 9.0, v, cen - dt * v + d0, E1, om, dt, E2);
    return;
  }
  var p = offo - d0; var v = pap[o + 1u].xyz; var E1 = pap[o + 3u].xyz; var E2 = pap[o + 5u].xyz; var om = pap[o + 4u].xyz;
  let hs = dt / f32(SUBS); let I1 = Lb * Lb / 12.0; let I2 = La * La / 12.0; let I3 = I1 + I2; let rho = D.c.w; let nu = D.e.z; let sig = Wd.q.x; let kr = rho * D.e.w / (2.0 * sig); let W0 = S.wind.xyz; let acc = S.acc.xyz;
  for (var k = 0u; k < SUBS; k++) {
    let n = cross(E1, E2); let v1 = v + hs * acc; let W = W0 - v1; let sp = length(W); let Wn = dot(W, n); let Wt = W - Wn * n; let ut = length(Wt); let th = select(E1, Wt / max(ut, 1e-30), ut > 1e-9);
    let ch = length(vec2<f32>(La * dot(th, E1), Lb * dot(th, E2))); let lam = kr * sp; let lt = 1.328 * rho * ut / (sig * sqrt(max(ut * ch / nu, 100.0))); let Wn2 = Wn / (1.0 + lam * hs); let f2 = 1.0 / (1.0 + lt * hs);
    v = W0 - Wn2 * n - f2 * Wt; // the air's pull and the skin's friction, each implicit in the air's own speed past the plate
    let sa = select(0.0, abs(Wn) / max(sp, 1e-30), sp > 1e-9); let ca = select(0.0, ut / max(sp, 1e-30), sp > 1e-9); let ecp = 0.75 * ch * ca / (4.0 + 3.14159265358979 * sa);
    let tq = (-ecp * lam * Wn2) * cross(th, n); // the pull's torque over the mass, at the center of pressure
    let w1 = dot(om, E1); let w2 = dot(om, E2); let w3 = dot(om, n); let lr = kr * sqrt(sp * sp + 0.140625 * (w1 * w1 * Lb * Lb + w2 * w2 * La * La));
    let u3 = sqrt(ut * ut + 0.09 * w3 * w3 * (La * La + Lb * Lb)); let l3 = 1.328 * rho * u3 / (sig * sqrt(max(u3 * ch / nu, 100.0))); // the skin's friction on the spin about the normal
    let n1 = (w1 + hs * (dot(tq, E1) + (I2 - I3) * w2 * w3) / I1) / (1.0 + lr * hs); let n2 = (w2 + hs * (dot(tq, E2) + (I3 - I1) * w3 * w1) / I2) / (1.0 + lr * hs); let n3 = (w3 + hs * (I1 - I2) * w1 * w2 / I3) / (1.0 + l3 * hs);
    om = n1 * E1 + n2 * E2 + n3 * n;
    let q1 = cross(om, E1); let q2 = cross(om, E2); E1 = punit(E1 + hs * q1, E1); let e2 = E2 + hs * q2; E2 = punit(e2 - dot(e2, E1) * E1, E2);
    p = p + hs * v;
  }
  var Kf = 9.0; let z0 = x0.h.z + x0.l.z; let gz = groundZ(x0.h.x + x0.l.x + p.x, x0.h.y + x0.l.y + p.y); // build 198: the ground under its middle (the mesh's height there)
  if (Wd.n.y == 1u && z0 + p.z - 0.5 * (La * abs(E1.z) + Lb * abs(E2.z)) <= gz) { // its lowest corner at the ground: it lies flat there and rests
    E1 = punit(vec3<f32>(E1.x, E1.y, 0.0), vec3<f32>(1.0, 0.0, 0.0)); let s2 = select(-1.0, 1.0, cross(E1, E2).z >= 0.0); E2 = vec3<f32>(-s2 * E1.y, s2 * E1.x, 0.0); p.z = gz - z0; v = zero; om = zero; Kf = 10.0;
  }
  pput(o, p, Kf, v, offo, E1, om, dt, E2);
}
@compute @workgroup_size(64) fn papS(@builtin(global_invocation_id) gi: vec3<u32>) { // one slot of every flap and every loose square, after the slot's end and its marks (test/cpu_step.js's paper). A thread a square
  let s = gi.x;
  if (s >= nQ()) { return; }
  let o = PPV * s; let g = pglue(s); let K = pkind(g); let st0 = pap[o]; let was = u32(st0.w + 0.5); let dt = old[3u * D.s.x].x; // the slot's time, as commit left it
  if (puffy(o)) { puffOn(o, dt); } // build 345
  if (noPaper(mrk[D.s.y + s])) { pclear(o); pap[o].w = 11.0; return; } // build 156: a square that is not built has no paper, as one that left
  if (pleft(s)) { pclear(o); pap[o].w = 11.0; return; } // build 152: a square that a part that left holds by each of its glued edges leaves with the part, and it shows no more. A loose square flies on by itself
  if (K == 9u) { // build 149: a square with no glued edge flies
    if (was == 11u || (was >= 9u && u32(S.t.z + 0.5) == D.s.x + s + 1u)) { // build 150: it left the step (kind 11), or it leaves in this step: the step's input names it (its number is joints + s). No state is left, and it shows no more
      pclear(o); pap[o].w = 11.0;
      return;
    }
    ploose(s, o, was, dt); if (was < 9u && plumed(s)) { puffAt(s, o); } return;
  }
  // Build 224 (Tony, 2026-12-24, 17:12: "I'm noticing paper hanging that pops into place instead of smoothly sliding."): a sheet that hangs, and whose edges hold again, is glued in the structure at once, but its picture turns on its old hinge to its place first
  // (test/cpu_step.js's paper is the reference). Row 3 holds the slide: the angle at its start, its time, and 1 while it runs
  var shut = false;
  if (was >= 1u && was <= 8u && (K == 0u || (was < 5u && K >= 5u && K <= 8u))) {
    let old1 = was < 5u; let hold = select((1u << ((was - 4u) & 3u)) | (1u << ((was - 3u) & 3u)), 1u << (was - 1u), old1);
    if ((g & hold) == hold) {
      let G = phinge(s, was); let c = sqr[SQ * s]; let e = select(was - 5u, was - 1u, old1); let xi = xP(G.i); let hv = dif(xP(select(c[(e + 3u) & 3u], c[(e + 1u) & 3u], old1)), xi); let b = punit(hv, vec3<f32>(1.0, 0.0, 0.0));
      let far = select(dif(xP(c[e]), xi), 0.5 * (dif(xP(c[(e + 2u) & 3u]), xi) + dif(xP(c[(e + 3u) & 3u]), xi)), old1) - G.cen; let dT = punit(far - dot(far, b) * b, vec3<f32>(0.0, 0.0, 1.0)); let nT = cross(b, dT); // dT: the sheet's way at its place
      let ro = pap[o + 3u]; var th0 = ro.x; var tm = ro.y + dt;
      if (ro.z < 0.5) { let d0 = punit(st0.xyz - dot(st0.xyz, b) * b, dT); th0 = atan2(dot(d0, nT), dot(d0, dT)); tm = dt; }
      let uu = tm / (SLIDE * min(1.0, 0.3 + 1.4 * abs(th0) / 3.14159265));
      if (uu < 1.0) {
        let th = th0 * (1.0 - uu * uu * uu * (uu * (6.0 * uu - 15.0) + 10.0)); let d1 = cos(th) * dT + sin(th) * nT; var cv = vec2<f32>(1.0, 0.0);
        if (!G.free) { let q = vec2<f32>(dot(d1, G.u), dot(d1, G.nf)); let lq = length(q); cv = select(vec2<f32>(1.0, 0.0), q / max(lq, 1e-30), lq > 0.0); }
        pap[o] = vec4<f32>(d1, f32(was)); pap[o + 1u] = vec4<f32>((G.l * d1 - G.l * st0.xyz + G.dc) / dt, cv.x); pap[o + 2u] = vec4<f32>(st0.xyz, cv.y); pap[o + 3u] = vec4<f32>(th0, tm, 1.0, 0.0);
        return;
      }
      shut = true;
    }
  }
  if (K == 0u) { pclear(o); return; }
  pap[o + 3u] = vec4<f32>(0.0);
  let H = phinge(s, K); let a = H.a; let flap = K < 5u;
  if (was != K) { // a new sheet starts where its paper lies, at its hinge's velocity
    let e = select(K - 5u, K - 1u, flap); var far: vec3<f32>;
    let wk = select(was, 0u, shut); if (flap) { far = 0.5 * (pown(s, (e + 2u) & 3u, wk, st0.xyz, H.i) + pown(s, (e + 3u) & 3u, wk, st0.xyz, H.i)); } else { far = pown(s, e, wk, st0.xyz, H.i); } // (shut, build 224: it slid to its place, so it starts at its joints)
    let fv = far - H.cen; let fp = fv - dot(fv, a) * a; let fl = length(fp); let loose = H.free && flap; var d = H.u;
    if (fl > 1e-12) { d = fp / fl; }
    else if (loose) { let z = vec3<f32>(0.0, 0.0, 1.0) - a.z * a; let zl = length(z); let x = vec3<f32>(1.0, 0.0, 0.0) - a.x * a; d = select(x / max(length(x), 1e-30), z / max(zl, 1e-30), zl > 1e-12); }
    let u = select(H.u, d, loose); let nf = select(H.nf, cross(a, d), loose);
    var cu = dot(d, u); var sn = dot(d, nf); let ln = length(vec2<f32>(cu, sn));
    if (ln > 0.0) { cu = cu / ln; sn = sn / ln; }
    if (!H.free && H.blocked && sn < 0.0) { d = u; cu = 1.0; sn = 0.0; } // a sheet that a stick stops starts on the stick's outside: at its glued place
    pap[o] = vec4<f32>(d, f32(K)); pap[o + 1u] = vec4<f32>(H.dc / dt, cu); pap[o + 2u] = vec4<f32>(d, sn);
    return;
  }
  let dw = st0.xyz; let st1 = pap[o + 1u]; let c0 = st1.w; let s0 = pap[o + 2u].w;
  let p0 = H.l * dw - H.dc; // the point a slot before, from the hinge's middle now
  let dp = dw - dot(dw, a) * a; let dl = length(dp); let d0 = select(dw, dp / max(dl, 1e-30), dl > 1e-12);
  let n0 = cross(a, d0); let v1 = st1.xyz + dt * S.acc.xyz; let Wr = S.wind.xyz - v1;
  let lam = D.c.w * D.e.w / (2.0 * Wd.q.x) * length(Wr); let kk = lam * dt / (1.0 + lam * dt) * dot(Wr, n0);
  let p1 = p0 + dt * (v1 + kk * n0); let q = p1 - dot(p1, a) * a; let ql = length(q);
  var d1 = select(d0, q / max(ql, 1e-30), ql > 1e-12); var cu = 1.0; var sn = 0.0;
  if (!H.free) { // the stops, in the hinge's frame: a stick's width short of lying back on its own body, and a stick that is still there stops the way inward
    let c1 = dot(d1, H.u); let s1 = dot(d1, H.nf); let l1 = length(vec2<f32>(c1, s1)); let li = select(1.0, 1.0 / max(l1, 1e-30), l1 > 0.0);
    let sd = min(1.0, Wd.q.y / H.R); let cd = sqrt(1.0 - sd * sd);
    cu = c1 * li; sn = s1 * li; let z = c0 * sn - s0 * cu;
    if (z > 0.0) {
      if (c0 * sd + s0 * cd >= -STOP && -cd * sn - sd * cu > 0.0) { cu = -cd; sn = sd; }
    } else if (z < 0.0) {
      let mx = select(-cd, 1.0, H.blocked); let my = select(-sd, 0.0, H.blocked);
      if (mx * s0 - my * c0 >= -STOP && cu * my - sn * mx > 0.0) { cu = mx; sn = my; }
    }
    d1 = cu * H.u + sn * H.nf;
  }
  pap[o] = vec4<f32>(d1, f32(K)); pap[o + 1u] = vec4<f32>((H.l * d1 - p0) / dt, cu); pap[o + 2u] = vec4<f32>(dw, sn);
}
// ---- the air on the live structure (spec 6, build 131): the lattice's own air on the GPU, from the joints at the slot's start. test/cpu_air.js is its reference, kernel by kernel. ----
// In the dispatch's numbers: D.a = (panels, covering squares, the panels' start in ast, the joints' lists' start), D.b = (the entries' start, the covering squares' start), and in every slot
// D.c.w the air's density, D.e.z its kinematic viscosity, D.e.w the flat plate's normal force coefficient.
// adn: 0-2 the body frame R by columns (world = R body), 3 the balance point from joint 0's place, 4 its velocity, 5 the frame's spin (world), 6 and 7 both in the body frame, 8 the wind
// in the body frame, 9 the body frame's turn as a quaternion. Then AD vec4s a panel: 0 (its normal in the body frame, its right side b), 1 (its own speed in the body frame, its attached share ws), 2 its normal in the world,
// 3 (its circulation G, the share of it that washes the others), 4 (its Kutta-Joukowski force, that force along its normal), 5 (that force along its surface's chord), 6 (its force in
// the world, its damping), 7 (the block of the solved form that it belongs to now, -1 for none; 0; 1 while it does not lift; where its body's frame starts, as bits). A kernel reads the other panels only in the vec4s that a kernel before it wrote.
// Build 136, lost paper: a panel's vec4 2 holds in w its fill in this slot (the design's fill times the share of its square's paper that is still glued).
// Build 145 (Tony's call C at build 144): each body flies on its own lattice. A panel lifts while its four joints stand on one body and it is in that body's block of the solved form. It flies in its body's own frame: the plane's at adn's start (airB), any
// other's after the panels, at the body's least joint (AF vec4s each, airM, as adn's 0 to 9). A panel that does not lift flies as a flat plate in the plane's frame (build 137).
// Build 240 (Tony, 2026-12-22, 18:57: "The problem is those long bits on the cpu. That's meant to be figured on gpu."): the solved form follows the plane on the GPU, by CH panels a step at the most (airQ to airY). First the panels leave it whose paper is gone, or whose square does not stand on
// their body any more. Then those join it that have paper: the spider's new ones, and the panels of a part that broke off, on that part's own block. Both are exact (the matrix's block inverse), and in f32 the form stays within 4e-6 after 3500 changes, so nothing makes it anew. Up to build 239 a
// panel left it on the GPU, and the CPU made the form for each new panel and each new body: that acted 72 to 120 steps late, and new wing paper gave no lift for so long. adn[AQ] holds (1 for a leave or 2 for a join in this step, the panels that wait, 1 while a body other than the plane has
// a panel that lifts, 0), adn[AQ + 1] the panels that change in this step (-1: none), adn[AQ + 2] the block that each of them joins. A panel's vec4s 8 to 11 are the change's own numbers
const AP = 10u; const AH = 13u; const AD = 12u; const AQ = 10u; const AF = 10u; const CH = 4u; const UPRIGHT = -1e6; // CH: the panels that the solved form takes or lets go in a step. UPRIGHT: proc/air.js's UP
fn apan(k: u32, i: u32) -> vec4<f32> { return ast[D.a.z + AP * k + i]; }
fn adyn(k: u32, i: u32) -> u32 { return AH + AD * k + i; }
fn afr(r: u32) -> u32 { return AH + AD * D.a.x + AF * r; } // the frame of the body whose least joint is r (airM)
fn frR(b: u32) -> mat3x3<f32> { return mat3x3<f32>(adn[b].xyz, adn[b + 1u].xyz, adn[b + 2u].xyz); } // the frame at b: world = R body
fn frU(b: u32, r: vec3<f32>) -> vec3<f32> { return adn[b + 8u].xyz - (adn[b + 6u].xyz + cross(adn[b + 7u].xyz, r)); } // the air past the body's point r as the frame at b moves (build 94's uAt)
fn fbase(k: u32) -> u32 { return bitcast<u32>(adn[adyn(k, 7u)].w); } // where panel k's frame starts (airP)
// Build 146 (Tony's call C, its second build): the flow between the bodies, from their true places in each step. Each lifting panel's horseshoe stands in the world (airW, from its body's
// frame: a frame keeps its joints' rest middle in its turn's columns' w), and each body's solve takes the other bodies' normal wash at its collocation points from their circulations of the
// step before (airC, from agv: airN), one round a step, so it reaches the lattice of all the bodies in a few steps and starts from it at a cut. Each bound vortex's force takes the other bodies'
// flow from this step's circulations (airV). Within a body nothing changes: its block of the solved form and the design's wash. A panel's horseshoe is build 94's (proc/lattice.js's
// horseshoe): its legs trail along its own surface's chord, a leg acts with its sheet's core on another surface's points past a chord down it, and a leg that a break shares acts on its sharers
// with the paper's own core.
const AX = 7u; const PH = 3u; const CORE2 = 2.5e-7; const FOURPI = 12.566371;
fn ahs(k: u32, i: u32) -> vec4<f32> { return ast[D.a.z + AP * D.a.x + PH * k + i]; } // panel k's horseshoe (proc/air.js's PH): (its legs' ways at the ends a and b in the design, with its sheet's core, then its chord), then (its surface, each leg's sharers)
fn ax(k: u32, i: u32) -> u32 { return AH + AD * D.a.x + AF * D.s.x + AX * k + i; } // panel k's horseshoe in the world, from the plane's least joint (airW): its collocation point, its bound vortex's middle, its ends a and b, its legs' ways; then (the other bodies' flow at its middle, its right side with their normal wash)
fn seg(P: vec3<f32>, A: vec3<f32>, B: vec3<f32>) -> vec3<f32> { // a unit vortex from A to B, its flow at P (build 94's segInd)
  let r1 = P - A; let r2 = P - B; let c = cross(r1, r2); let c2 = dot(c, c); let r0 = B - A; let r02 = dot(r0, r0);
  if (c2 < 1e-12 * r02 + 1e-24) { return vec3<f32>(0.0); }
  return (dot(r0, r1 / length(r1) - r2 / length(r2)) / (FOURPI * (c2 + CORE2 * r02))) * c;
}
fn semi(P: vec3<f32>, A: vec3<f32>, d: vec3<f32>, s: f32, core2: f32, far: f32) -> vec3<f32> { // a unit vortex from A to infinity along d, scaled by s, with a wider core past far down the leg (build 94's semiInd; 'from' is a word that WGSL keeps)
  let r1 = P - A; let c = cross(d, r1); let c2 = dot(c, c);
  if (c2 < 1e-14) { return vec3<f32>(0.0); }
  let along = dot(d, r1);
  return (s * (1.0 + along / length(r1)) / (FOURPI * (c2 + select(CORE2, core2, core2 > 0.0 && along > far)))) * c;
}
fn shoe(P: vec3<f32>, j: u32, si: u32) -> vec3<f32> { // panel j's unit horseshoe, its flow at the world point P on surface si (build 94's horseshoe)
  let h0 = ahs(j, 0u); let h1 = ahs(j, 1u); let hb = bitcast<vec4<u32>>(ahs(j, 2u)); let lc = select(0.0, h0.w, hb.x != si); // another surface's leg: its sheet's core (build 81)
  let ca = select(lc, 0.0, ((hb.y >> si) & 1u) == 1u); let cb = select(lc, 0.0, ((hb.z >> si) & 1u) == 1u); // a leg that a break shares acts on its sharers as their own
  let qa = adn[ax(j, 2u)].xyz; let qb = adn[ax(j, 3u)].xyz;
  return semi(P, qa, adn[ax(j, 4u)].xyz, -1.0, ca, h1.w) + seg(P, qa, qb) + semi(P, qb, adn[ax(j, 5u)].xyz, 1.0, cb, h1.w);
}
fn bodies() -> bool { return adn[AQ].z > 0.5; } // a body other than the plane has a panel that lifts (airQ)
fn atanA(t: f32) -> f32 { // atan(t) for |t| <= 1 from sums, products, quotients and square roots alone, so every GPU gives the same angle within 1e-7 (the shader language lets a GPU's own atan miss by
  // 4096 units in the last place): two halvings of the angle, atan(t) = 2 atan(t / (1 + sqrt(1 + t^2))), then the series to z^11 at z below 0.2
  let a = t / (1.0 + sqrt(1.0 + t * t)); let z = a / (1.0 + sqrt(1.0 + a * a)); let z2 = z * z;
  return 4.0 * z * (1.0 + z2 * (-0.33333334 + z2 * (0.2 + z2 * (-0.14285715 + z2 * (0.11111111 + z2 * -0.09090909)))));
}
fn atanP(un: f32, ut: f32) -> f32 { // atan2(un, ut) for ut >= 0 (ut and un both 0: 0)
  let au = abs(un);
  if (au <= ut) { return select(0.0, atanA(un / ut), ut > 0.0); }
  return sign(un) * (1.5707964 - atanA(ut / au));
}
const ARCH = 0.06; // proc/air.js's (test/unit.js holds them together)
fn plumed(s: u32) -> bool { return ((mrk[cntAt(D.s.y + s)] >> 12u) & 15u) != 0u; } // build 341: does square s wear feathers (proc/loot.js's kindOf of its count's word)
fn bowed(k: u32) -> f32 { // build 341: how far panel k is turned by its strip's arch (rad, its trailing edge down): on a wing, once its square wears feathers (proc/air.js's bow)
  let q = bitcast<vec4<u32>>(apan(k, 9u)); if ((q.x & 4u) == 0u || !plumed(q.w)) { return 0.0; } return 4.0 * ARCH * (2.0 * (f32(k - q.y) + 0.75) / f32(q.z) - 1.0);
}
fn attached(un: f32, ut: f32, bend: f32, k: u32, b: u32) -> f32 { // a panel's attached share from its angle to its own air (the stall blend), less its arch's own turn bend: air follows an arch. Build 205: its stall onset is its body's (airM, in the frame at b), and an upright panel's is its own surface's
  let own = apan(k, 7u).w; let al = select(adn[b + 4u].w, own, apan(k, 8u).w <= UPRIGHT); return 1.0 / (1.0 + exp((abs(atanP(un, ut) - bend) - al) / apan(k, 8u).x));
}

fn paperOn(s: u32) -> f32 { // the share of square s's tension field that is still glued, against its share when whole (build 136; glue0's shares of its two ties, added): 1 whole, 1/2 with one edge
  // loose, 1/4 with two edges loose that meet, and 0 with two loose edges that face each other. A strip has three glued edges and a free one: 1 whole, 1/2 with a spar's edge loose, 0 with its root's
  let m = mrk[D.s.y + s]; let ed = sqr[SQ * s + 1u]; let free = ed.w == NONE;
  let a = vec4<f32>(glued(m, 0u, mrk[ed.x]), glued(m, 1u, mrk[ed.y]), glued(m, 2u, mrk[ed.z]), select(glued(m, 3u, mrk[min(ed.w, D.s.y - 1u)]), 0.0, free));
  return (a.x + a.z) * (a.y + a.w) / select(4.0, 2.0, free);
}
@compute @workgroup_size(64) fn airA(@builtin(local_invocation_index) li: u32, @builtin(workgroup_id) wg: vec3<u32>) { // the body frame's sums by workgroup, about joint 0's place and velocity, so they round off like
  // the frame's size and its own motion, not like its place in the world: the mass, sum m d, sum m u, sum m d x u, sum m d d^T, sum m d p^T (p the rest place) and sum m p
  let j = wg.x * 64u + li; let main = pcs[3u * D.s.x]; if (j < D.s.x) { lastOf(j); } // build 137: the plane's own joints, about its least joint (joint 0 while the plane is whole)
  var s0 = vec4<f32>(0.0); var s1 = vec4<f32>(0.0); var s2 = vec4<f32>(0.0); var s3 = vec4<f32>(0.0); var s4 = vec4<f32>(0.0); var s5 = vec4<f32>(0.0); var s6 = vec4<f32>(0.0);
  if (j < D.s.x && pcs[j] == main) {
    let m = 1.0 / pos[2u * j].w; let d = dif(xP(j), xP(main)); let u = vel[j].xyz - vel[main].xyz; let p = rst[j].xyz; let c = cross(d, u);
    s0 = vec4<f32>(m, m * d); s1 = vec4<f32>(m * u, m * c.x); s2 = vec4<f32>(m * c.y, m * c.z, m * d.x * d.x, m * d.y * d.y); s3 = vec4<f32>(m * d.z * d.z, m * d.x * d.y, m * d.x * d.z, m * d.y * d.z);
    s4 = vec4<f32>(m * d.x * p, m * d.y * p.x); s5 = vec4<f32>(m * d.y * p.y, m * d.y * p.z, m * d.z * p.x, m * d.z * p.y); s6 = vec4<f32>(m * d.z * p.z, m * p);
  }
  wa[li] = s0; wb[li] = s1; wc[li] = s2; wd[li] = s3; wk[li] = s4; wk[64u + li] = s5; wk[128u + li] = s6;
  workgroupBarrier();
  for (var s = 32u; s > 0u; s = s >> 1u) {
    if (li < s) { wa[li] += wa[li + s]; wb[li] += wb[li + s]; wc[li] += wc[li + s]; wd[li] += wd[li + s]; wk[li] += wk[li + s]; wk[64u + li] += wk[64u + li + s]; wk[128u + li] += wk[128u + li + s]; }
    workgroupBarrier();
  }
  if (li == 0u) { let o = wg.x * 7u; part[o] = wa[0]; part[o + 1u] = wb[0]; part[o + 2u] = wc[0]; part[o + 3u] = wd[0]; part[o + 4u] = wk[0]; part[o + 5u] = wk[64u]; part[o + 6u] = wk[128u]; }
}
@compute @workgroup_size(64) fn airB(@builtin(local_invocation_index) li: u32) { // the body frame (test/cpu_air.js, as test/cpu_step.js's fit of the rest shape to the joints, mass-weighted): the turn that carries
  // the design closest to the joints, the balance point, and the rigid motion: the balance point's velocity and the spin that carries the angular momentum about it
  let nw = (D.k.x + 63u) / 64u;
  var s0 = vec4<f32>(0.0); var s1 = vec4<f32>(0.0); var s2 = vec4<f32>(0.0); var s3 = vec4<f32>(0.0); var s4 = vec4<f32>(0.0); var s5 = vec4<f32>(0.0); var s6 = vec4<f32>(0.0);
  if (li < nw) { let o = li * 7u; s0 = part[o]; s1 = part[o + 1u]; s2 = part[o + 2u]; s3 = part[o + 3u]; s4 = part[o + 4u]; s5 = part[o + 5u]; s6 = part[o + 6u]; }
  wa[li] = s0; wb[li] = s1; wc[li] = s2; wd[li] = s3; wk[li] = s4; wk[64u + li] = s5; wk[128u + li] = s6;
  workgroupBarrier();
  for (var s = 32u; s > 0u; s = s >> 1u) {
    if (li < s) { wa[li] += wa[li + s]; wb[li] += wb[li + s]; wc[li] += wc[li + s]; wd[li] += wd[li + s]; wk[li] += wk[li + s]; wk[64u + li] += wk[64u + li + s]; wk[128u + li] += wk[128u + li + s]; }
    workgroupBarrier();
  }
  if (li == 0u) { frameSet(0u, wa[0], wb[0], wc[0], wd[0], wk[0], wk[64u], wk[128u], pcs[3u * D.s.x]); }
  // Build 244: and the plane's stall onset (proc/air.js's onset: from the span and the area of its flat panels as one wing), 64 threads together. Builds 240 to 242 had one thread of airM add up all the panels in each step, which took 0.5 ms of the phone's step
  let N = D.k.w; var e = vec4<f32>(1e9, 1e9, 0.0, 0.0); // the least end of a flat panel along the span, the greatest one's opposite, the area, and the panels in another body's block of the solved form
  for (var k = li; k < N; k += 64u) { let h = agr[k]; if (h == NONE) { continue; } if (h != 0u) { e.w += 1.0; continue; } let x1 = apan(k, 8u).w; if (x1 > UPRIGHT) { e.x = min(e.x, apan(k, 7u).w); e.y = min(e.y, -x1); e.z += apan(k, 3u).w; } }
  workgroupBarrier();
  wa[li] = e;
  workgroupBarrier();
  for (var s = 32u; s > 0u; s = s >> 1u) {
    if (li < s) { let q = wa[li + s]; wa[li] = vec4<f32>(min(wa[li].xy, q.xy), wa[li].zw + q.zw); }
    workgroupBarrier();
  }
  if (li == 0u) { let w = wa[0]; adn[4].w = STALL_BASE + STALL_LOW * exp(-(w.x + w.y) * (w.x + w.y) / (max(w.z, 1e-9) * STALL_SCALE)); adn[AQ].w = w.w; }
}
fn frameSet(o: u32, a: vec4<f32>, b: vec4<f32>, c: vec4<f32>, d: vec4<f32>, e: vec4<f32>, f: vec4<f32>, g: vec4<f32>, root: u32) { // a body's frame from airA's sums about its joint root, into adn at o (AF vec4s)
    let M = a.x; let dc = a.yzw / M; let uc = b.xyz / M; let pcn = g.yzw / M;
    let Lr = vec3<f32>(b.w, c.x, c.y) - M * cross(dc, uc); // the angular momentum about the balance point
    let X = mat3x3<f32>(vec3<f32>(c.z, d.y, d.z), vec3<f32>(d.y, c.w, d.w), vec3<f32>(d.z, d.w, d.x)) - M * outer(dc, dc); // sum m r r^T about the balance point
    let I = (X[0].x + X[1].y + X[2].z) * I3 - X;
    let om = inv3(I) * Lr;
    let Cm = mat3x3<f32>(vec3<f32>(e.x, e.w, f.z), vec3<f32>(e.y, f.x, f.w), vec3<f32>(e.z, f.y, g.x)) - M * outer(dc, pcn); // sum m r p'^T about both middles: column c holds p's part c
    let Z = mat3x3<f32>(vec3<f32>(0.0), vec3<f32>(0.0), vec3<f32>(0.0));
    let qb = horn(Cm, Z); let R = qmat(qb); let Rt = transpose(R); let vc = vel[root].xyz + uc; adn[o + 9u] = qb; // the turn itself, for the summary (build 132)
    adn[o] = vec4<f32>(R[0], pcn.x); adn[o + 1u] = vec4<f32>(R[1], pcn.y); adn[o + 2u] = vec4<f32>(R[2], pcn.z); adn[o + 3u] = vec4<f32>(dc, M); adn[o + 4u] = vec4<f32>(vc, 0.0); adn[o + 5u] = vec4<f32>(om, 0.0); // build 146: the turn's columns hold the rest middle in w, for the frame's place in the world (airW)
    adn[o + 6u] = vec4<f32>(Rt * vc - cross(Rt * om, pcn), 0.0); adn[o + 7u] = vec4<f32>(Rt * om, 0.0); adn[o + 8u] = vec4<f32>(Rt * S.wind.xyz, 0.0); // 6: the velocity of the design's own origin. The fit's joints have their rest middle at pcn, which is the origin
    // only while the plane is whole (build 137), and a body point r moves at vc + om x R (r - pcn)
}
var<workgroup> wany: u32;
@compute @workgroup_size(64) fn airM(@builtin(local_invocation_index) li: u32, @builtin(workgroup_id) wg: vec3<u32>) { // each body other than the plane that has a panel in the solved form: its stall onset, as airB has the plane's, and its own frame (build 145).
  // Each body whose least joint is one of the workgroup's 64, in turn: its panels, then airA's terms over its joints, and airB's frame from them (a body's joints lie at or after its least joint). While no such body flies (airB's count) every thread ends at once. (Up to build 372 one thread read all panels and all joints, one after the other.) A body of two joints or fewer has no paper
  let r = 64u * wg.x + li; var on = false; if (r < D.s.x && adn[AQ].w != 0.0 && pcs[r] == r && !gone(r) && !onPlane(r)) { let l = atomicLoad(&lst[r]); on = l == 0u || l > r + 2u; }
  var lm = umask(li, on);
  loop {
    let t = nextLabel(&lm); if (t == 64u) { break; } let L = 64u * wg.x + t; let g = L + 1u; var pn = vec4<f32>(1e9, 1e9, 0.0, 0.0); // the least and the largest place of its flat panels along the span (the largest with a minus), their area, its panels
    for (var k = li; k < D.k.w; k += 64u) { if (agr[k] != g) { continue; } pn.w += 1.0; let x1 = apan(k, 8u).w; if (x1 > UPRIGHT) { pn = vec4<f32>(min(pn.xy, vec2<f32>(apan(k, 7u).w, -x1)), pn.z + apan(k, 3u).w, pn.w); } }
    wa[li] = pn;
    workgroupBarrier();
    for (var s = 32u; s > 0u; s = s >> 1u) { if (li < s) { let u = wa[li + s]; wa[li] = vec4<f32>(min(wa[li].xy, u.xy), wa[li].zw + u.zw); } workgroupBarrier(); }
    if (li == 0u) { wany = select(0u, 1u, wa[0].w > 0.5); }
    if (workgroupUniformLoad(&wany) == 0u) { continue; }
    var s0 = vec4<f32>(0.0); var s1 = vec4<f32>(0.0); var s2 = vec4<f32>(0.0); var s3 = vec4<f32>(0.0); var s4 = vec4<f32>(0.0); var s5 = vec4<f32>(0.0); var s6 = vec4<f32>(0.0);
    for (var j = li; j < D.k.x; j += 64u) {
      if (pcs[j] != L) { continue; }
      let mj = 1.0 / pos[2u * j].w; let d = dif(xP(j), xP(L)); let u = vel[j].xyz - vel[L].xyz; let p = rst[j].xyz; let c = cross(d, u);
      s0 += vec4<f32>(mj, mj * d); s1 += vec4<f32>(mj * u, mj * c.x); s2 += vec4<f32>(mj * c.y, mj * c.z, mj * d.x * d.x, mj * d.y * d.y); s3 += vec4<f32>(mj * d.z * d.z, mj * d.x * d.y, mj * d.x * d.z, mj * d.y * d.z);
      s4 += vec4<f32>(mj * d.x * p, mj * d.y * p.x); s5 += vec4<f32>(mj * d.y * p.y, mj * d.y * p.z, mj * d.z * p.x, mj * d.z * p.y); s6 += vec4<f32>(mj * d.z * p.z, mj * p);
    }
    wk[li] = s0; wk[64u + li] = s1; wk[128u + li] = s2; wk[192u + li] = s3; wk[256u + li] = s4; wk[320u + li] = s5; wk[384u + li] = s6;
    workgroupBarrier();
    for (var s = 32u; s > 0u; s = s >> 1u) { if (li < s) { for (var q = 0u; q < 7u; q++) { wk[64u * q + li] += wk[64u * q + li + s]; } } workgroupBarrier(); }
    if (li == 0u) { let o = afr(L); let w = -wa[0].y - wa[0].x; frameSet(o, wk[0], wk[64], wk[128], wk[192], wk[256], wk[320], wk[384], L);
      adn[o + 4u].w = STALL_BASE + STALL_LOW * exp(-w * w / (max(wa[0].z, 1e-9) * STALL_SCALE)); } // (a body with no flat panel has none that reads it)
    workgroupBarrier();
  }
}
@compute @workgroup_size(64) fn airP(@builtin(global_invocation_id) gi: vec3<u32>) { // each panel: its square's normal now, and its own speed past the rigid motion, both in the body frame; then its right side
  // (the air through it at its collocation point) and its attached share at its control point
  let k = gi.x; let N = D.a.x;
  if (k >= N) { return; }
  let h = bitcast<vec4<u32>>(apan(k, 0u)); let w = apan(k, 1u); let main = pcs[3u * D.s.x];
  let p = pcs[h.x]; let one = pcs[h.y] == p && pcs[h.z] == p && pcs[h.w] == p && !gone(h.x); let g = select(p + 1u, 0u, p == main); // build 145: the panel's body now, while its joints stand on one body of the step, and that body's block of the solved form
  let off = !one || agr[k] != g; // it lifts while it is in that block
  let b = select(0u, afr(p), !off && p != main); let rt = select(main, p, !off); // its frame: its body's own while it lifts, else the plane's. rt: the frame's least joint
  let R = frR(b); let Rt = transpose(R); let dc = adn[b + 3u].xyz; let vc = adn[b + 4u].xyz; let om = adn[b + 5u].xyz; let x0 = xP(rt);
  let d0 = dif(xP(h.x), x0); let d1 = dif(xP(h.y), x0); let d2 = dif(xP(h.z), x0); let d3 = dif(xP(h.w), x0);
  var nw = apan(k, 8u).z * normalize(select(cross(d2 - d0, d3 - d1), cross(dif(xP(h.z), xP(h.x)), dif(xP(h.w), xP(h.y))), off)); // the square's own normal (its diagonals' cross product), on the panel's side. A part that left may be far from the plane's least joint, so its diagonals come from its own joints
  let bend = select(bowed(k), 0.0, off); if (bend != 0.0) { nw = normalize(nw - bend * R[1]); } // build 341: a wing's feathers are arched: the panel leans along its body's chord
  let V = w.x * (vel[h.x].xyz - vc - cross(om, d0 - dc)) + w.y * (vel[h.y].xyz - vc - cross(om, d1 - dc)) + w.z * (vel[h.z].xyz - vc - cross(om, d2 - dc)) + w.w * (vel[h.w].xyz - vc - cross(om, d3 - dc));
  let nb = Rt * nw; var Vb = Rt * V;
  let uC = frU(b, apan(k, 3u).xyz) - Vb; let uP = frU(b, apan(k, 5u).xyz) - Vb; let un = dot(uP, nb); let ut = length(uP - un * nb);
  let ug = bitcast<u32>(ahs(k, 2u).w); let gn = select(0u, gunAt((ug & 15u) - 1u), ug != 0u); let bare9 = select(1.0, ast[arrayLength(&ast) - 64u + gn][min(ug >> 4u, 1u)], gn != 0u); // what a gun on the wing leaves free of this square's paper (proc/weigh.js)
  let fill = bare9 * apan(k, 6u).w * paperOn(bitcast<u32>(apan(k, 9u).w)); // build 136: the panel's paper that still holds. A panel with none holds no flow (build 94's dead panel, build 92)
  var ws = attached(un, ut, bend, k, b);
  if (off) { // build 137: a part that left flies on its own, each of its squares a flat plate in the air (airF with no attached share). Its own speed here is such that airF's air past its
    // control point is the wind less the square's own velocity there
    Vb = frU(b, apan(k, 5u).xyz) - Rt * (S.wind.xyz - (w.x * vel[h.x].xyz + w.y * vel[h.y].xyz + w.z * vel[h.z].xyz + w.w * vel[h.w].xyz)); ws = 0.0;
  }
  adn[adyn(k, 0u)] = vec4<f32>(nb, select(-dot(uC, nb), 0.0, fill == 0.0 || off)); adn[adyn(k, 1u)] = vec4<f32>(Vb, ws); adn[adyn(k, 2u)] = vec4<f32>(nw, fill);
  adn[adyn(k, 7u)] = vec4<f32>(select(-1.0, f32(g), one && fill > 0.0), bend, select(0.0, 1.0, off), bitcast<f32>(b)); // x: the block that it belongs to now, or -1 (airQ); y: its arch's turn (airF; build 341); z: 1 for a panel that does not lift; w: where its frame starts (build 145)
}
var<workgroup> wql: array<atomic<u32>, 64>; var<workgroup> wqj: array<atomic<u32>, 64>; var<workgroup> wqb: atomic<u32>;
@compute @workgroup_size(64) fn airQ(@builtin(local_invocation_index) li: u32) { // build 240: which panels change the solved form in this step: the lowest CH of those that must leave it, or, when none must, the lowest CH of those that wait to join. One workgroup, and its threads share the panels (2048 at the most; build 244: every 64th panel to a thread, where builds 240 to 242 gave 32 in a row to each of 13 threads)
  let N = D.k.w;
  for (var k = li; k < N; k += 64u) {
    let h = agr[k]; let want = adn[adyn(k, 7u)].x; let b = 1u << (k & 31u);
    if (h == NONE) { if (want >= 0.0) { atomicOr(&wqj[k >> 5u], b); } } else if (f32(h) != want) { atomicOr(&wql[k >> 5u], b); } else if (h != 0u) { atomicOr(&wqb, 1u); }
  }
  workgroupBarrier();
  if (li != 0u) { return; }
  var cl = 0u; var cj = 0u; let nw = (N + 31u) / 32u; for (var i = 0u; i < nw; i++) { cl += countOneBits(atomicLoad(&wql[i])); cj += countOneBits(atomicLoad(&wqj[i])); }
  let kind = select(select(0.0, 2.0, cj > 0u), 1.0, cl > 0u); var at = vec4<f32>(-1.0); var to = vec4<f32>(-1.0); var c = 0u;
  for (var i = 0u; i < nw && cl + cj > 0u; i++) { var m = select(atomicLoad(&wqj[i]), atomicLoad(&wql[i]), cl > 0u); while (m != 0u && c < CH) { let k = 32u * i + firstTrailingBit(m); m = m & (m - 1u); at[c] = f32(k); to[c] = adn[adyn(k, 7u)].x; c++; } }
  adn[AQ] = vec4<f32>(kind, f32(cl + cj), f32(atomicLoad(&wqb)), 0.0); adn[AQ + 1u] = at; adn[AQ + 2u] = to;
}
@compute @workgroup_size(64) fn airX(@builtin(global_invocation_id) gi: vec3<u32>) { // what the change needs of each panel i in the solved form: for a leave its entries with the panels that leave (S_iD and S_Di), for a join the matrix's with the new ones (A_iJ and A_Ji), on the body that each joins
  let i = gi.x; let N = D.a.x; let kind = adn[AQ].x;
  if (i >= N || kind == 0.0) { return; }
  let at = adn[AQ + 1u]; let to = adn[AQ + 2u]; let h = agr[i]; var a = vec4<f32>(0.0); var b = vec4<f32>(0.0);
  if (h != NONE) { for (var t = 0u; t < CH; t++) {
    if (at[t] < 0.0) { continue; } let j = u32(at[t]);
    if (kind == 1.0) { a[t] = asv[i * N + j]; b[t] = asv[j * N + i]; } else if (f32(h) == to[t]) { a[t] = amx[i * N + j].w; b[t] = amx[j * N + i].w; }
  } }
  adn[adyn(i, 8u)] = a; adn[adyn(i, 9u)] = b;
}
@compute @workgroup_size(64) fn airU(@builtin(global_invocation_id) gi: vec3<u32>) { // a join: the solved form times the new panels' columns, U = S A_:J, and their rows times the solved form, V = A_J: S
  let i = gi.x; let N = D.a.x;
  if (i >= N || adn[AQ].x != 2.0) { return; }
  var u = vec4<f32>(0.0); var v = vec4<f32>(0.0);
  if (agr[i] != NONE) { for (var k = 0u; k < D.k.w; k++) { u += asv[i * N + k] * adn[adyn(k, 8u)]; v += asv[k * N + i] * adn[adyn(k, 9u)]; } }
  adn[adyn(i, 10u)] = u; adn[adyn(i, 11u)] = v;
}
fn inv4(m: array<vec4<f32>, 4>) -> array<vec4<f32>, 4> { // the inverse of a small matrix by rows, a pivot at a time down its diagonal: each pivot of a lattice stays above 0.7 of its panel's own number (test/unit.js), so none needs a swap
  var a = m;
  for (var p = 0u; p < 4u; p++) { let d = 1.0 / a[p][p]; a[p][p] = 1.0; a[p] = a[p] * d; for (var s = 0u; s < 4u; s++) { if (s != p) { let c = a[s][p]; a[s][p] = 0.0; a[s] = a[s] - c * a[p]; } } }
  return a;
}
@compute @workgroup_size(64) fn airY(@builtin(global_invocation_id) gi: vec3<u32>) { // the change itself, exact, a thread a row. With D the panels that leave: S_ij - S_iD (S_DD)^-1 S_Dj, and nothing in their own rows and columns. With J the new ones and K = (A_JJ - A_J: S A_:J)^-1: S_ij + U_i K V_j,
  // -U_i K in their columns, -K V_j in their rows, K between them. So the next solve gives each body the circulation of a lattice of just its own panels. Two new panels on two bodies have no flow between them here
  let i = gi.x; let N = D.a.x; let kind = adn[AQ].x;
  if (i >= N || kind == 0.0) { return; }
  let lv = kind == 1.0; let at = adn[AQ + 1u]; let to = adn[AQ + 2u]; var m: array<vec4<f32>, 4>; var c = 4u;
  for (var a = 0u; a < 4u; a++) { m[a] = vec4<f32>(0.0); m[a][a] = 1.0; if (at[a] < 0.0) { continue; } let ja = u32(at[a]); if (ja == i) { c = a; }
    for (var b = 0u; b < 4u; b++) { if (at[b] < 0.0) { continue; } if (lv) { m[a][b] = adn[adyn(ja, 8u)][b]; } else { m[a][b] = select(0.0, amx[ja * N + u32(at[b])].w, to[a] == to[b]); } } }
  if (!lv) { for (var k = 0u; k < D.k.w; k++) { let b = adn[adyn(k, 9u)]; let u = adn[adyn(k, 10u)]; for (var a = 0u; a < 4u; a++) { m[a] -= b[a] * u; } } }
  var K = inv4(m); let U = adn[adyn(i, select(10u, 8u, lv))]; var q = vec4<f32>(0.0); for (var a = 0u; a < 4u; a++) { q += U[a] * K[a]; } let row = i * N;
  if (c == 4u && all(q == vec4<f32>(0.0))) { return; } // another body's row, or a panel's that is out
  if (lv) {
    for (var j = 0u; j < D.k.w; j++) { asw[row + j] = select(asw[row + j] - dot(q, adn[adyn(j, 9u)]), 0.0, c < 4u || any(at == vec4<f32>(f32(j)))); }
    if (c < 4u) { agw[i] = NONE; }
    return;
  }
  for (var j = 0u; j < D.k.w; j++) { let v = adn[adyn(j, 11u)]; if (c < 4u) { asw[row + j] = -dot(K[c], v); } else { asw[row + j] += dot(q, v); } }
  for (var a = 0u; a < 4u; a++) { if (at[a] >= 0.0) { asw[row + u32(at[a])] = select(-q[a], K[min(c, 3u)][a], c < 4u); } }
  if (c < 4u) { agw[i] = u32(to[c]); }
}
@compute @workgroup_size(64) fn airH(@builtin(global_invocation_id) gi: vec3<u32>) { // home: the solved form of home's image (proc/air.js's solved), with each panel's place in it. A thread a row
  let i = gi.x; let N = D.a.x;
  if (i >= N) { return; }
  for (var k = 0u; k < N; k++) { asw[i * N + k] = amp[i * N + k]; } agw[i] = hom[hmA() + i];
}
@compute @workgroup_size(64) fn airW(@builtin(global_invocation_id) gi: vec3<u32>) { // build 146: each lifting panel's horseshoe in the world, from the plane's least joint, by its body's frame, while the
  // lattice has more than one body
  let k = gi.x; let N = D.a.x;
  if (k >= N || !bodies() || adn[adyn(k, 7u)].z != 0.0) { return; }
  let b = fbase(k); let main = pcs[3u * D.s.x]; let rt = select((b - AH - AD * N) / AF, main, b == 0u); // the frame's least joint
  let R = frR(b); let o = dif(xP(rt), xP(main)) + adn[b + 3u].xyz - R * vec3<f32>(adn[b].w, adn[b + 1u].w, adn[b + 2u].w); // the design's origin: a design point r stands at o + R r
  let M = apan(k, 4u).xyz; let l = apan(k, 6u).xyz;
  adn[ax(k, 0u)] = vec4<f32>(o + R * apan(k, 3u).xyz, 0.0); adn[ax(k, 1u)] = vec4<f32>(o + R * M, 0.0); // its collocation point, its bound vortex's middle
  adn[ax(k, 2u)] = vec4<f32>(o + R * (M - 0.5 * l), 0.0); adn[ax(k, 3u)] = vec4<f32>(o + R * (M + 0.5 * l), 0.0); // its bound vortex's ends
  adn[ax(k, 4u)] = vec4<f32>(R * ahs(k, 0u).xyz, 0.0); adn[ax(k, 5u)] = vec4<f32>(R * ahs(k, 1u).xyz, 0.0); // its legs' ways
}
// Build 393: a panel's flow is a sum over all panels, so these four kernels read a whole matrix in each step. Eight panels share a workgroup (four in airN and airV), and a panel's lanes share its row. The numbers of the columns come into the workgroup's own memory once for all eight, and each turn asks for eight numbers of the row at once, so one wait does
// for them all. Then a panel's first lane adds its lanes up. Up to build 392 (from build 195) each panel had a workgroup of its own, up to 405 of them, and most of its work was the way of its 64 lanes' sums. While the plane is the only body, airN and airV have nothing to add: their first workgroups pass the panels' numbers on, a thread a panel
const COLS = 1024u; // (particle/engine.js holds a design to 768 panels: the last turn of the columns may ask for 256 more)
var<workgroup> wcol: array<vec2<u32>, COLS>; // a column's number (airG: its right side; airK: its washing circulation) and its body
fn alone(li: u32) -> bool { if (li == 0u) { wany = select(0u, 1u, bodies()); } return workgroupUniformLoad(&wany) == 0u; } // no other body has a panel that lifts, the same for the whole workgroup
fn eight(o: u32) -> vec3<f32> { return wa[o].xyz + wa[o + 1u].xyz + wa[o + 2u].xyz + wa[o + 3u].xyz + wa[o + 4u].xyz + wa[o + 5u].xyz + wa[o + 6u].xyz + wa[o + 7u].xyz; }
@compute @workgroup_size(64) fn airN(@builtin(local_invocation_index) li: u32, @builtin(workgroup_id) wg: vec3<u32>) { // build 146: each panel's right side with the other bodies' normal wash at its
  // collocation point, from their circulations in the step before: one round of each body's solve a step. A panel that does not lift keeps its own right side (0)
  let np = D.k.w;
  if (alone(li)) { let q = 64u * wg.x + li; if (q < np) { adn[ax(q, 6u)] = vec4<f32>(adn[ax(q, 6u)].xyz, adn[adyn(q, 0u)].w); } return; }
  let i = 4u * wg.x + (li >> 4u); var v = vec3<f32>(0.0); let on = i < np && adn[adyn(i, 7u)].z == 0.0;
  if (on) { let g = agr[i]; let P = adn[ax(i, 0u)].xyz; let si = bitcast<u32>(ahs(i, 2u).x); for (var j = li & 15u; j < np; j += 16u) { if (agr[j] != g && agr[j] != NONE && adn[adyn(j, 7u)].z == 0.0) { v += agv[j] * shoe(P, j, si); } } }
  wa[li] = vec4<f32>(v, 0.0);
  workgroupBarrier();
  if ((li & 15u) == 0u && i < np) { adn[ax(i, 6u)] = vec4<f32>(adn[ax(i, 6u)].xyz, adn[adyn(i, 0u)].w - select(0.0, dot(eight(li) + eight(li + 8u), adn[adyn(i, 2u)].xyz), on)); }
}
@compute @workgroup_size(64) fn airG(@builtin(local_invocation_index) li: u32, @builtin(workgroup_id) wg: vec3<u32>) { // each panel's circulation: the solved form's row times the right sides with the other bodies' flow (airN); and the share of it
  // that washes the others (a stalled panel's circulation induces only its attached share, build 72)
  let np = D.k.w; let k = 8u * wg.x + (li >> 3u); let c = li & 7u; let row = k * D.a.x;
  for (var j = li; j < np; j += 256u) { let a = adn[ax(j, 6u)].w; let b = adn[ax(j + 64u, 6u)].w; let d = adn[ax(j + 128u, 6u)].w; let e = adn[ax(j + 192u, 6u)].w;
    wcol[j].x = bitcast<u32>(a); wcol[j + 64u].x = bitcast<u32>(select(0.0, b, j + 64u < np)); wcol[j + 128u].x = bitcast<u32>(select(0.0, d, j + 128u < np)); wcol[j + 192u].x = bitcast<u32>(select(0.0, e, j + 192u < np)); }
  workgroupBarrier();
  var g = 0.0;
  if (k < np) { for (var j = c; j < np; j += 64u) { let o = row + j; let s0 = asv[o]; let s1 = asv[o + 8u]; let s2 = asv[o + 16u]; let s3 = asv[o + 24u]; let s4 = asv[o + 32u]; let s5 = asv[o + 40u]; let s6 = asv[o + 48u]; let s7 = asv[o + 56u];
    g += bitcast<f32>(wcol[j].x) * s0 + bitcast<f32>(wcol[j + 8u].x) * s1 + bitcast<f32>(wcol[j + 16u].x) * s2 + bitcast<f32>(wcol[j + 24u].x) * s3 + bitcast<f32>(wcol[j + 32u].x) * s4 + bitcast<f32>(wcol[j + 40u].x) * s5 + bitcast<f32>(wcol[j + 48u].x) * s6 + bitcast<f32>(wcol[j + 56u].x) * s7; } } // (past the last panel a column's number is 0)
  wa[li] = vec4<f32>(g, 0.0, 0.0, 0.0);
  workgroupBarrier();
  if (c != 0u || k >= np) { return; }
  var G = eight(li).x;
  let fill = adn[adyn(k, 2u)].w; G = select(G, 0.0, fill == 0.0 || adn[adyn(k, 7u)].z != 0.0); agv[k] = G; // agv: for the next step's flow between the bodies // a panel with no paper left has none, also in the steps while it waits to leave the solved form (build 136); nor has a panel of a part that left the plane (build 137)
  adn[adyn(k, 3u)] = vec4<f32>(G, G * adn[adyn(k, 1u)].w * fill, 0.0, 0.0);
}
@compute @workgroup_size(64) fn airV(@builtin(local_invocation_index) li: u32, @builtin(workgroup_id) wg: vec3<u32>) { // build 146: the other bodies' flow at each lifting panel's bound vortex's middle,
  // from this step's washing circulations (airG), in the world. Its lanes as in airN
  let np = D.k.w;
  if (alone(li)) { let q = 64u * wg.x + li; if (q < np) { adn[ax(q, 6u)] = vec4<f32>(vec3<f32>(0.0), adn[ax(q, 6u)].w); } return; }
  let i = 4u * wg.x + (li >> 4u); var w = vec3<f32>(0.0); let on = i < np && adn[adyn(i, 7u)].z == 0.0;
  if (on) { let g = agr[i]; let P = adn[ax(i, 1u)].xyz; let si = bitcast<u32>(ahs(i, 2u).x); for (var j = li & 15u; j < np; j += 16u) { if (agr[j] != g && agr[j] != NONE && adn[adyn(j, 7u)].z == 0.0) { w += adn[adyn(j, 3u)].y * shoe(P, j, si); } } }
  wa[li] = vec4<f32>(w, 0.0);
  workgroupBarrier();
  if ((li & 15u) == 0u && i < np) { adn[ax(i, 6u)] = vec4<f32>(select(vec3<f32>(0.0), eight(li) + eight(li + 8u), on), adn[ax(i, 6u)].w); }
}
fn wash(j: u32, g: u32) -> f32 { let v = wcol[j]; return select(0.0, bitcast<f32>(v.x), v.y == g); } // build 145: the wash of its own group's panels
@compute @workgroup_size(64) fn airK(@builtin(local_invocation_index) li: u32, @builtin(workgroup_id) wg: vec3<u32>) { // each panel's Kutta-Joukowski force on its bound vortex (build 94's pass 1): the air at its
  // middle with every panel's wash. Its lanes as in airG
  let np = D.k.w; let k = 8u * wg.x + (li >> 3u); let c = li & 7u; let row = k * D.a.x;
  for (var j = li; j < np; j += 256u) { let a = adn[adyn(j, 3u)].y; let b = adn[adyn(j + 64u, 3u)].y; let d = adn[adyn(j + 128u, 3u)].y; let e = adn[adyn(j + 192u, 3u)].y; let ga = agr[j]; let gb = agr[j + 64u]; let gd = agr[j + 128u]; let ge = agr[j + 192u];
    wcol[j] = vec2<u32>(bitcast<u32>(a), ga); wcol[j + 64u] = select(vec2<u32>(0u), vec2<u32>(bitcast<u32>(b), gb), j + 64u < np); wcol[j + 128u] = select(vec2<u32>(0u), vec2<u32>(bitcast<u32>(d), gd), j + 128u < np); wcol[j + 192u] = select(vec2<u32>(0u), vec2<u32>(bitcast<u32>(e), ge), j + 192u < np); }
  workgroupBarrier();
  var w = vec3<f32>(0.0);
  if (k < np) { let g = agr[k]; for (var j = c; j < np; j += 64u) { let o = row + j; let a0 = amx[o].xyz; let a1 = amx[o + 8u].xyz; let a2 = amx[o + 16u].xyz; let a3 = amx[o + 24u].xyz; let a4 = amx[o + 32u].xyz; let a5 = amx[o + 40u].xyz; let a6 = amx[o + 48u].xyz; let a7 = amx[o + 56u].xyz;
    w += wash(j, g) * a0 + wash(j + 8u, g) * a1 + wash(j + 16u, g) * a2 + wash(j + 24u, g) * a3 + wash(j + 32u, g) * a4 + wash(j + 40u, g) * a5 + wash(j + 48u, g) * a6 + wash(j + 56u, g) * a7; } }
  wa[li] = vec4<f32>(w, 0.0);
  workgroupBarrier();
  if (c != 0u || k >= np) { return; }
  let b = fbase(k);
  var u = frU(b, apan(k, 4u).xyz) - adn[adyn(k, 1u)].xyz + eight(li);
  u += transpose(frR(b)) * adn[ax(k, 6u)].xyz; // build 146: and the other bodies' flow (airV), in its body's frame
  let KJ = (D.c.w * adn[adyn(k, 3u)].x) * cross(u, apan(k, 6u).xyz);
  adn[adyn(k, 4u)] = vec4<f32>(KJ, dot(KJ, adn[adyn(k, 0u)].xyz)); adn[adyn(k, 5u)] = vec4<f32>(dot(KJ, apan(k, 7u).xyz), 0.0, 0.0, 0.0);
}
@compute @workgroup_size(64) fn airF(@builtin(global_invocation_id) gi: vec3<u32>) { // each panel's force (build 94's pass 2): thin paper keeps the normal force, a strip's leading panel turns the strip's
  // leading-edge thrust into vortex lift, a round leading edge keeps its suction, and a stalled panel blends to a flat plate; then the skin friction. And its damping: the slope of
  // its normal force with its own normal speed, the solved form's own diagonal while attached and the flat plate's when stalled
  let k = gi.x;
  if (k >= D.a.x) { return; }
  let rho = D.c.w; let nu = D.e.z; let cn90 = D.e.w;
  let fl = bitcast<vec4<u32>>(apan(k, 9u)); let n = adn[adyn(k, 0u)].xyz; let kj = adn[adyn(k, 4u)];
  var nV = kj.w;
  if ((fl.x & 1u) != 0u) {
    var T = 0.0; var Ns = 0.0;
    for (var i = fl.y; i < fl.y + fl.z; i++) { Ns += adn[adyn(i, 4u)].w; T += adn[adyn(i, 5u)].x; }
    if (T > 0.0) { nV += select(-1.0, 1.0, Ns >= 0.0) * T / max(apan(k, 5u).w, 0.15); }
  }
  let b = fbase(k); let uc = frU(b, apan(k, 5u).xyz) - adn[adyn(k, 1u)].xyz; let un = dot(uc, n); let t = uc - un * n; let ut = length(t); let sp = length(uc); // build 145: in the panel's own frame
  let w = select(attached(un, ut, adn[adyn(k, 7u)].y, k, b), 0.0, adn[adyn(k, 7u)].z != 0.0); let area = apan(k, 3u).w; let fill = adn[adyn(k, 2u)].w; let q = 0.5 * rho * (un * un + ut * ut); // the fill in this slot (build 136). A panel of a part that left has no attached share: a flat plate (build 137)
  let pl = (1.0 - w) * cn90 * q * area * (un / max(sqrt(un * un + ut * ut), 1e-20)); // the flat plate's share: cn90 q A sin(a), and sin(a) is un over the speed
  var Fn = n * (w * nV + pl);
  if ((fl.x & 2u) != 0u) { Fn = w * kj.xyz + n * pl; }
  let ff = rubOf(fl.w) * 1.328 / sqrt(max(ut * apan(k, 4u).w / nu, 100.0)) * rho * ut * area; // laminar friction on both sides (Blasius)
  let s2 = select(0.0, un * un / (sp * sp), sp > 1e-9);
  let ck = fill * (w * rho * ut * length(apan(k, 6u).xyz) * max(0.0, asv[k * D.a.x + k]) + (1.0 - w) * 0.5 * cn90 * rho * area * sp * (1.0 + s2)); // the solved form's own diagonal as it stands, with the lost panels out of it (build 136)
  adn[adyn(k, 6u)] = vec4<f32>(frR(b) * (fill * (Fn + ff * t)), ck);
}
var<workgroup> pgone: array<atomic<u32>, 64>; // build 168: a prop's band spar has a stick that is not built (airR)
fn propOn(t: u32) -> bool { if (atomicLoad(&pgone[t]) != 0u) { return false; } let w = bitcast<vec4<u32>>(ast[D.u.x + t]).z >> 16u; return w == 0u || atomicLoad(&pgone[w - 1u]) != 0u; } // prop t pulls: its spar is whole, and (build 209) that of the prop that goes before it on the same hull is not (proc/grown.js's pulls)
@compute @workgroup_size(64) fn airR(@builtin(local_invocation_id) li: vec3<u32>) { // build 168: the props' pull, after airJ, in one workgroup. A prop pulls its joint along the joint's own nose
  // direction once its band spar is built (build 166: every stick of the spar without the mark GONE; proc/grown.js's pulls), with its share of the lever's pull S.wind.w by the trim's
  // differential S.pr.x among the props that pull (build 167: proc/grown.js's share). The workgroup reads the spars' sticks together, so no thread reads more than a few: build 167 read
  // them in each prop's thread of airJ, every spar for each prop, and airJ took 1.26 ms a step on the phone where it took 0.38 ms. Each entry of the props' table (its joint, where its
  // spar's sticks start in ast and their count, its place along the span) is one thread's, and no two entries share a joint, so each adds to its own joint's force in yb
  let i = li.x; let np = min(D.u.y, 64u);
  atomicStore(&pgone[i], 0u);
  workgroupBarrier();
  for (var t = 0u; t < np; t++) { let pe = bitcast<vec4<u32>>(ast[D.u.x + t]); for (var s = i; s < (pe.z & 0xffffu); s += 64u) { if ((mrk[bitcast<u32>(ast[pe.y + s].x)] & B_GONE) != 0u) { atomicOr(&pgone[t], 1u); } } }
  workgroupBarrier();
  if (i >= np || !propOn(i)) { return; }
  var lo = 3.0e38; var hi = -3.0e38;
  for (var t = 0u; t < np; t++) { if (propOn(t)) { let px = ast[D.u.x + t].w; lo = min(lo, px); hi = max(hi, px); } } // the places of the props that pull
  let pe = bitcast<vec4<u32>>(ast[D.u.x + i]); let j = pe.x; let x = ast[D.u.x + i].w; let d = S.pr.x;
  var sh = 1.0; if (hi - lo > 1e-6) { if (d > 0.0) { sh = 1.0 - d * (x - lo) / (hi - lo); } else { sh = 1.0 + d * (hi - x) / (hi - lo); } } // d > 0 lowers the right props, d < 0 the left
  let o = yair(j); let y = yb[o]; yb[o] = vec4<f32>(y.xyz + (S.wind.w + select(0.0, dot(S.pe[min(i >> 2u, 1u)], ev4(i & 3u)), i < 8u)) * sh * qrot(trn[2u * j], vec3<f32>(0.0, 1.0, 0.0)), y.w); // (build 215: each engine has a pull of its own)
}
fn edgeOf(j: u32) -> u32 { return bitcast<u32>(adn[afr(j) + 9u].x); } // haulW's bits of joint j
@compute @workgroup_size(64) fn haulW(@builtin(global_invocation_id) gi: vec3<u32>) { // build 239 (test/cpu_air.js's homes), while the float carries the plane, before haulF: a thread a joint: 1 when a stick runs from it to the plane, or from the plane's joint to another part, and 2 when one runs from its part to another part. Each stick that stands counts, not the free ones alone, since the pieces' search takes some steps to join what her webs hold again. It lies in the joint's own words of the bodies' frames, which the air has done with in this step
  let j = gi.x; if (j >= D.s.x) { return; } var b = 0u;
  for (var e = inc[j]; e < inc[j + 1u]; e++) { let k = inc[e] >> 1u; if (k >= D.s.y || (mrk[k] & B_GONE) != 0u) { continue; } let l = lnk[k]; if (pcs[l.x] == pcs[l.y]) { continue; } b |= select(2u, 1u, onPlane(l.x) || onPlane(l.y)); }
  adn[afr(j) + 9u] = vec4<f32>(bitcast<f32>(b), 0.0, 0.0, 0.0);
}
const HAUL_NEAR = 0.1; const HAUL_REST = 1e-4; const HAUL_SIDE = 0.05; const HAUL_SPIN = 1e-5; // haulF: how fast a joint's weight falls with its way in the design from a part's inner edge (m), the share of a joint of the part that is no edge, the share of a joint of the plane that has no stick to a part, and the joints' own turns against their places (m^2): they fix the turn of a part of one or two joints
@compute @workgroup_size(64) fn haulF(@builtin(local_invocation_index) li: u32, @builtin(workgroup_id) wg: vec3<u32>) { // build 239 (test/cpu_air.js's homes; Tony, 2026-12-25, 12:59: "It should come by adjusting the inner edge pont and smoothing the damage out the end ... each segment pulls the outer in without breaking"): each part, at the joint that is its label: how it goes home, over the plane's own motion. Its inner edge is its
  // joints with a stick to the plane, or if it has none those with one to another part, or all of it. It goes to its place beside the plane's own joints there, as they stand now, so a bend elsewhere on the plane does not move the goal. The part moves as one, so nothing in it bends, whatever hangs on it. Into the frame's words of its label: the inner edge's middle from
  // that joint, its speed, the part's turn (rad/s), and the turn of the plane there, which the part's loose joints take (webT). Build 373: the workgroup of its label takes its parts in turn, 64 lanes together. Up to build 372 one thread went twice through all joints, for each part
  if (!floats()) { return; } var lm = umask(li, 64u * wg.x + li < D.s.x && pcs[64u * wg.x + li] == 64u * wg.x + li && !onPlane(64u * wg.x + li) && !gone(64u * wg.x + li));
  let Z = mat3x3<f32>(vec3<f32>(0.0), vec3<f32>(0.0), vec3<f32>(0.0));
  loop {
    let t0 = nextLabel(&lm); if (t0 == 64u) { break; } let r = 64u * wg.x + t0;
    var c0 = vec4<f32>(0.0); var c1 = vec4<f32>(0.0); var c2 = vec4<f32>(0.0); for (var i = li; i < D.k.x; i += 64u) { if (pcs[i] != r) { continue; } let m = vec4<f32>(rst[i].xyz, 1.0) / pos[2u * i].w; let b = edgeOf(i); c0 += m; if ((b & 1u) != 0u) { c1 += m; } if ((b & 2u) != 0u) { c2 += m; } }
    wa[li] = c0; wb[li] = c1; wc[li] = c2; workgroupBarrier();
    for (var s = 32u; s > 0u; s = s >> 1u) { if (li < s) { wa[li] += wa[li + s]; wb[li] += wb[li + s]; wc[li] += wc[li + s]; } workgroupBarrier(); }
    c0 = wa[0]; c1 = wb[0]; c2 = wc[0]; workgroupBarrier();
    let E = select(select(0u, 2u, c2.w > 0.0), 1u, c1.w > 0.0); let ce = select(select(c0, c2, E == 2u), c1, E == 1u); let mid = ce.xyz / ce.w; let xr = xP(r);
    var w = vec2<f32>(0.0); var pa = vec3<f32>(0.0); var xa = vec3<f32>(0.0); var pm = vec3<f32>(0.0); var xm = vec3<f32>(0.0); var A = Z; var B = Z; // the sums of two best fits from the design to now: the part's (pa, xa, A), and the plane's beside it (pm, xm, B)
    for (var i = li; i < D.k.x; i += 64u) {
      let own = pcs[i] == r; if (!own && (!onPlane(i) || gone(i))) { continue; }
      let p = rst[i].xyz - mid; let x = dif(xP(i), xr); let b = edgeOf(i); var t = 1.0 / (1.0 + dot(p, p) / (HAUL_NEAR * HAUL_NEAR)); t = t * t; t = t * t;
      let m = select(t * select(HAUL_SIDE, 1.0, b != 0u), select(HAUL_REST * t, 1.0, E == 0u || (b & E) != 0u), own) / pos[2u * i].w; let q = trn[2u * i]; let C = m * (outer(x, p) + HAUL_SPIN * qmat(q));
      if (own) { w.x += m; pa += m * p; xa += m * x; A += C; } else { w.y += m; pm += m * p; xm += m * x; B += C; }
    }
    wa[li] = vec4<f32>(pa, w.x); wb[li] = vec4<f32>(xa, w.y); wc[li] = vec4<f32>(pm, 0.0); wd[li] = vec4<f32>(xm, 0.0); for (var q = 0u; q < 3u; q++) { wk[64u * q + li] = vec4<f32>(A[q], 0.0); wk[64u * (q + 3u) + li] = vec4<f32>(B[q], 0.0); } workgroupBarrier();
    for (var s = 32u; s > 0u; s = s >> 1u) { if (li < s) { wa[li] += wa[li + s]; wb[li] += wb[li + s]; wc[li] += wc[li + s]; wd[li] += wd[li + s]; for (var q = 0u; q < 6u; q++) { wk[64u * q + li] += wk[64u * q + li + s]; } } workgroupBarrier(); }
    if (li == 0u) {
      let mo = wa[0].w; let mp = wb[0].w; pa = wa[0].xyz / mo; xa = wb[0].xyz / mo; pm = wc[0].xyz / mp; xm = wd[0].xyz / mp; A = mat3x3<f32>(wk[0].xyz, wk[64].xyz, wk[128].xyz); B = mat3x3<f32>(wk[192].xyz, wk[256].xyz, wk[320].xyz);
      let qa = horn((1.0 / mo) * A - outer(xa, pa), Z); let qm = horn((1.0 / mp) * B - outer(xm, pm), Z);
      let d = xm + qrot(qm, pa - pm) - xa; var dq = qmul(qm, vec4<f32>(-qa.xyz, qa.w)); if (dq.w < 0.0) { dq = -dq; } let s = length(dq.xyz); // d: the inner edge's way to its place, dq: the turn that is left
      let o = afr(r); adn[o] = vec4<f32>(xa, 0.0); adn[o + 1u] = vec4<f32>((S.fs.x / (1.0 + S.fs.x * length(d) / S.fs.z)) * d, 0.0); adn[o + 2u] = vec4<f32>((min(S.fs.x * 2.0 * atan2(s, dq.w), S.fs.y) / max(s, 1e-12)) * dq.xyz, 0.0); adn[o + 3u] = qm;
    }
    workgroupBarrier();
  }
}
@compute @workgroup_size(64) fn airL(@builtin(global_invocation_id) gi: vec3<u32>) { // build 213 (test/cpu_air.js's lift): the float, after airR, in a step whose input gives it a share of the weight. Each joint of the plane takes its own mass times one field: gravity's opposite, and the push and the turn that
  // bring the plane's frame (airB's) to its goal: toward it at a speed that falls near it (S.fk), and at rest there. A field that is the same for each gram bends no stick, whatever hangs on the plane
  // Build 218 (Tony, 2026-12-23, 19:54: "It should have put some webs on and pulled the nearby hull back to its spot with constrictor thread stuff."): the spider's webs on what broke off, or (build 239) on what lies beyond the segment that she straightens. Each joint of such a part takes the part's own motion home (haulF), with the grip S.fs.w, over the plane's own motion, and it hangs on
  // the webs with its weight
  let j = gi.x; let f = abs(S.fl.w); if (j >= D.s.x || !(f > 0.0)) { return; } let on = onPlane(j); let webs = S.fs.x > 0.0 && S.fl.w > 0.0 && !gone(j) && !on; if (!on && !webs) { return; }
  let root = pcs[3u * D.s.x]; let xr = xP(root); let dc = adn[3].xyz; let rest = vec3<f32>(adn[0].w, adn[1].w, adn[2].w); let free = S.fl.w < 0.0; // dc: the balance point from the plane's first joint. rest: its place in the design
  var e = ((S.fl.xyz - xr.h) - xr.l) + (qrot(S.fq, rest) - dc); if (free) { e = vec3<f32>(0.0, 0.0, e.z); } // the balance point's way to its goal
  let le = length(e); let v = select(S.fk.z * e, (S.fk.x / max(le, 1e-12)) * e, S.fk.z * le > S.fk.x);
  var a = S.fk.w * (v - adn[4].xyz); if (free) { a = vec3<f32>(0.0, 0.0, a.z); }
  let qb = adn[9]; var dq = qmul(S.fq, vec4<f32>(-qb.xyz, qb.w)); if (dq.w < 0.0) { dq = -dq; }
  let s = length(dq.xyz); let an = 2.0 * atan2(s, dq.w); let ax = dq.xyz / max(s, 1e-12); // the turn that is left, about ax
  var al = S.fk.w * (min(S.fk.z * an, S.fk.y) * ax - adn[5].xyz); if (free) { al.z = 0.0; }
  let r = dif(xP(j), xr) - dc; var g = -S.acc.xyz; if (on) { g += a + cross(al, r); }
  if (webs) { let h = afr(pcs[j]); g += S.fs.w * (adn[h + 1u].xyz + cross(adn[h + 2u].xyz, dif(xP(j), xP(pcs[j])) - adn[h].xyz) + adn[4].xyz + cross(adn[5].xyz, r) - vel[j].xyz); }
  let o = yair(j); let y = yb[o]; yb[o] = vec4<f32>(y.xyz + (f / pos[2u * j].w) * g, y.w);
}
fn holds(q: u32) -> bool { return (q >> 1u) < D.s.y && (mrk[q >> 1u] & (B_SNAP | B_SEV | B_GONE | B_FREE | (1u << (q & 1u)))) == 0u; } // the end q (a stick times 2, plus 1 for its joint j) holds its joint with its glue
fn lineOf(j: u32) -> vec3<u32> { // the glued ends that hold joint j, at most two on one line (NONE: none), and 1; or 0 in z when there are more of them or they do not lie on one line
  var a = NONE; var b = NONE;
  for (var e = inc[j]; e < inc[j + 1u]; e++) { let q = inc[e]; if (!holds(q)) { continue; } if (a == NONE) { a = q; continue; } let c = cross(lne[3u * (a >> 1u)].xyz, lne[3u * (q >> 1u)].xyz); if (b != NONE || dot(c, c) > 0.1) { return vec3<u32>(a, b, 0u); } b = q; }
  return vec3<u32>(a, b, 1u);
}
fn rodFree(h: u32) -> bool { // from the end h along the rod: does it end where no glue holds it, before a firm joint (test/cpu_step.js's looseTurns: ROD)
  var q = h; for (var s = 0u; s < 12u; s++) { if (q == NONE) { return true; } let f = q ^ 1u; if (!holds(f)) { return true; } let l = lnk[f >> 1u]; let n = lineOf(select(l.x, l.y, (f & 1u) == 1u)); if (n.z == 0u) { return false; } q = select(n.x, n.y, n.x == f); }
  return q == NONE;
}
@compute @workgroup_size(64) fn webT(@builtin(global_invocation_id) gi: vec3<u32>) { // build 218 (test/cpu_step.js's looseTurns), after marks and before offs, in a step with the spider's webs: a joint with no glued end that holds it, or one on a straight rod that hangs on no firm joint. No glue gives it its turn (or its turn about the
  // rod), and it has no inertia, so it would spin on for good and no stick at it would ever come to fit. The webs set it as the plane's frame stands (airB's turn), and (build 239) the joint of a part that goes home as the plane's own joints there do (haulF's). A rod's joints turn about the rod alone, and all of them alike, so no glue feels it
  let j = gi.x; if (j >= D.s.x || gone(j)) { return; } let l = lineOf(j); if (l.z == 0u || !rodFree(l.x) || !rodFree(l.y)) { return; }
  let qb = select(adn[9], adn[afr(pcs[j]) + 3u], floats() && S.fl.w > 0.0 && !onPlane(j)); let q = trn[2u * j]; trn[2u * j + 1u] = vec4<f32>(0.0, 0.0, 0.0, trn[2u * j + 1u].w); if (l.x == NONE) { trn[2u * j] = qb; return; }
  let a = qrot(q, lne[3u * (l.x >> 1u)].xyz); let d = qmul(qb, vec4<f32>(-q.xyz, q.w)); let t = dot(d.xyz, a); let r = length(vec2<f32>(t, d.w)); if (r > 1e-6) { trn[2u * j] = normalize(qmul(vec4<f32>((t / r) * a, d.w / r), q)); } // a: the rod now; the frame's turn from the joint's, its part about the rod
}
@compute @workgroup_size(64) fn webJ(@builtin(global_invocation_id) gi: vec3<u32>) { // build 214 (test/cpu_air.js's web): the crane's string, after airR and airL, in a step whose input has one. The spider's web string goes from its tip to every joint of the plane within its reach on the
  // plane, each by its share (1 - d^2 / r^2)^2, so no joint takes the whole load. It pulls and never pushes, and it does not turn the plane but by its pull. Its winch pulls less the faster the string comes in, and it holds back the more the faster the string runs out, so the plane neither jerks nor falls
  let j = gi.x; if (j >= D.s.x || !(S.wk.x > 0.0) || !onPlane(j)) { return; }
  let d = rst[j].xyz - S.wc.xyz; let q = 1.0 - dot(d, d) * S.wk.y; if (!(q > 0.0)) { return; }
  let xr = xP(pcs[3u * D.s.x]); let r = frR(0u) * (S.wm.xyz - vec3<f32>(adn[0].w, adn[1].w, adn[2].w)); // r: the string's end from the balance point, as the plane's frame (airB's) stands
  let u = ((S.wq.xyz - xr.h) - xr.l) - (adn[3].xyz + r); let l = max(length(u), 1e-6); let vl = -dot(adn[4].xyz + cross(adn[5].xyz, r), u) / l; // vl: how fast the string gets longer
  let t = clamp(S.wq.w + S.wc.w * vl, 0.0, S.wk.x); let o = yair(j); let y = yb[o]; yb[o] = vec4<f32>(y.xyz + (t * q * q * S.wm.w / l) * u, y.w);
}
@compute @workgroup_size(64) fn gripJ(@builtin(global_invocation_id) gi: vec3<u32>) { // build 237 (spec 12.5; test/cpu_air.js's holds): a bird's hold, after the air, in a step whose input has one. The load goes into the joints of the part that it holds, and only through glue that still holds: a stick's by
  // the lever of the beak's place between its two ends, a paper square's through the two joints of the edge that the beak holds, or, once that edge let go, through the joints of its other glued edges alike. So the load ends when the part comes off
  let j = gi.x; if (j >= D.s.x) { return; } var f = vec3<f32>(0.0);
  for (var h = 0u; h < 2u; h++) { let p = S.hd[2u * h]; if (p.x > 0.5) { f += holdShare(u32(p.x + 0.5) - 1u, p.y, j) * S.hd[2u * h + 1u].xyz; } }
  if (any(f != vec3<f32>(0.0))) { let o = yair(j); yb[o] = vec4<f32>(yb[o].xyz + f, yb[o].w); }
}
fn holdShare(k: u32, t: f32, j: u32) -> f32 { // the share of a hold's load that joint j takes
  if (k < D.s.y) {
    let lk = lnk[k]; let m = mrk[k]; if ((lk.x != j && lk.y != j) || (m & (B_SNAP | B_SEV | B_GONE)) != 0u) { return 0.0; } let a = (m & B_I) == 0u; let b = (m & B_J) == 0u;
    return select(select(0.0, select(1.0, t, a), b), select(0.0, select(1.0, 1.0 - t, b), a), lk.x == j);
  }
  let s = k - D.s.y; let c = sqr[SQ * s]; let ed = sqr[SQ * s + 1u]; let m = mrk[k]; let g = u32(t + 0.5) & 3u; var n = 0.0; var w = 0.0; if (all(c != vec4<u32>(j))) { return 0.0; }
  for (var e = 0u; e < 4u; e++) { if (ed[e] == NONE || glued(m, e, mrk[min(ed[e], D.s.y - 1u)]) < 0.5) { continue; } let mine = select(0.0, 0.5, c[e] == j || c[(e + 1u) & 3u] == j); if (e == g) { return mine; } n += 1.0; w += mine; }
  return select(0.0, w / n, n > 0.0);
}
const SLICK = 0.74; const SEAM = 78.0; const RUB = 0.6; // proc/loot.js's (test/unit_loot.js holds them together)
const BAREDRAG = 4.0; // PHYS.build.stick.cd over cdEdge (test/unit.js holds them together)
fn gonePaper(s: u32) -> bool { return s == 1023u || (mrk[D.s.y + s] & 15u) == 15u; } // is there no paper on square s (1023: no square)
fn rubOf(s: u32) -> f32 { let w = mrk[cntAt(D.s.y + s)]; return select(1.0, 1.0 - RUB * f32((w >> 16u) & 255u) / SEAM, (w & 0xF000u) != 0u); } // build 358: how much air rubs on square s, over paper's (proc/loot.js's rubOf)
fn exposed(q: u32) -> f32 { // proc/air.js's: a stick's drag now over the design's, by its word there. Build 222: a stick along paper edges (bit 30) is bare once none of its squares has a covering, with four times the drag. Build 341: feathers lie over the wood that they touch, and each square of them takes away its share of the stick's drag, the better its kind the more (build 355: proc/loot.js's slickOf)
  if (q < 0x40000000u) { return 1.0; }
  let a = q & 1023u; let b = (q >> 10u) & 1023u; let c = (q >> 20u) & 1023u; let c0 = cntAt(D.s.y);
  if (((mrk[c0 + a] | mrk[c0 + b] | mrk[c0 + c]) & 0xF000u) == 0u) { return select(1.0, BAREDRAG, (q & 0x40000000u) != 0u && gonePaper(a) && gonePaper(b) && gonePaper(c)); } // no feathers near it (a 1023, no square, reads another part's word there: then the loop below finds the same)
  var n = 0.0; var f = 0.0; for (var i = 0u; i < 30u; i += 10u) { let s = (q >> i) & 1023u; if (!gonePaper(s)) { n += 1.0; let w = mrk[c0 + s]; if ((w & 0xF000u) != 0u) { f += SLICK + (1.0 - SLICK) * f32((w >> 16u) & 255u) / SEAM; } } }
  if (n == 0.0) { return select(1.0, BAREDRAG, (q & 0x40000000u) != 0u); }
  return 1.0 - f / n;
}
@compute @workgroup_size(64) fn airJ(@builtin(local_invocation_index) li: u32, @builtin(workgroup_id) wg: vec3<u32>) { // each joint's force from the air and its damping block, into yb: its panels' forces at the point where the air applies each
  // (between the control point, stalled, and the bound vortex's middle, attached), its sticks' cross-flow drag (half a stick each), and its covering squares' friction (a quarter each). Build 373: a lane an entry of the joint's list (particle/engine.js's gather, at D.u.z in ast), as grad
  let T = bitcast<vec4<u32>>(ast[D.u.z + 64u * wg.x + li]); let j = T.x; let live = (T.z & 255u) > 0u; let kind = T.w >> 28u; let e = T.w & 0x0fffffffu; let rho = D.c.w; let nu = D.e.z; let wind = S.wind.xyz;
  var f = vec3<f32>(0.0); var c0 = vec3<f32>(0.0); var c1 = vec3<f32>(0.0);
  if (live && kind == 1u) {
    let en = bitcast<vec4<u32>>(ast[e]);
    let sel = ev4(en.y); let pw = dot(apan(en.x, 1u), sel); let mw = dot(apan(en.x, 2u), sel); let r6 = adn[adyn(en.x, 6u)]; let n = adn[adyn(en.x, 2u)].xyz; // the joint's weights in the panel: its control point's, its bound vortex's middle's
    f = (pw + adn[adyn(en.x, 1u)].w * (mw - pw)) * r6.xyz;
    let cw = r6.w * pw; c0 = (cw * n.x) * n; c1 = cw * vec3<f32>(n.y * n.y, n.y * n.z, n.z * n.z);
  } else if (live && kind == 2u) {
    let en = ast[e]; let k = bitcast<u32>(en.x); let o = bitcast<u32>(en.y);
    if ((mrk[k] & (B_SNAP | B_SEV)) == 0u) { // a snapped or severed stick has none
      let d = normalize(dif(xP(o), xP(j))); let u = wind - 0.5 * (vel[j].xyz + vel[o].xyz); let p = u - dot(u, d) * d;
      f = (exposed(bitcast<u32>(en.w)) * en.z * length(p)) * p; }
  } else if (live && kind == 3u) {
    let t = bitcast<u32>(ast[e].x); let cj = bitcast<vec4<u32>>(ast[D.b.y + 2u * t]); let cp = ast[D.b.y + 2u * t + 1u];
    let n = normalize(cross(dif(xP(cj.z), xP(cj.x)), dif(xP(cj.w), xP(cj.y))));
    let u = wind - 0.25 * (vel[cj.x].xyz + vel[cj.y].xyz + vel[cj.z].xyz + vel[cj.w].xyz); let tv = u - dot(u, n) * n; let ut = length(tv);
    f = (rubOf(bitcast<u32>(cp.z)) * paperOn(bitcast<u32>(cp.z)) * 0.125 * rho * ut * cp.x * 1.328 / sqrt(max(ut * cp.y / nu, 100.0))) * tv; // the square's paper that still holds (build 136: lost paper has no friction)
  }
  let o1 = li - T.y; let most = bitcast<u32>(ast[D.u.z + 64u * wg.x].z) >> 8u; // the joint's lanes add up in a tree (wt)
  for (var s = 1u; s < most; s *= 2u) { let at = o1 & (2u * s - 1u); if (at == s) { wa[li] = vec4<f32>(f, 0.0); wb[li] = vec4<f32>(c0, 0.0); wc[li] = vec4<f32>(c1, 0.0); } workgroupBarrier(); if (at == 0u && o1 + s < (T.z & 255u)) { f += wa[li + s].xyz; c0 += wb[li + s].xyz; c1 += wc[li + s].xyz; } }
  if (!live || o1 != 0u) { return; }
  if (gunsOn()) { let o9 = arrayLength(&ast) - 64u; for (var p = 0u; p < 14u; p++) { let g = gunAt(p); if (g == 0u || ast[o9 + g].z == 0.0) { continue; } for (var i = 0u; i < 2u; i++) { if (ast[o9 + 2u * p + i].w == f32(j)) { let u = wind - vel[j].xyz; f += (ast[o9 + g].z * rho * length(u)) * u; } } } } // what flies on a thread from a place of the plane (a hawk kite) holds back its two joints (proc/weigh.js's table)
  // build 168: the props' pull comes after this kernel, in airR (builds 156 to 167 added it here, for the joint of a prop)
  let o = yair(j); yb[o] = vec4<f32>(f, c0.x); yb[o + 1u] = vec4<f32>(c0.y, c0.z, c1.x, c1.y); yb[o + 2u] = vec4<f32>(c1.z, 0.0, 0.0, 0.0);
}
