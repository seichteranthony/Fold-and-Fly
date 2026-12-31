// The particle engine (M1): the frame's state lives here on the GPU, and a step runs as a chain of dispatches (particle/frame.wgsl).
// All the steps of a frame go in one compute pass. Each kernel has two bind groups with only the buffers it uses, and no two
// dispatches in a row share a bind group: a dispatch takes its kernel's second group when the dispatch before it used the first
// (the sweep's colors, the levels of the blocks' solve, and the tests' repeats). On the S20 Ultra's GPU, one bind group kept across dispatches read stale data (build 97), and this way
// stayed right (build 98). A pass for each dispatch, build 98's rule, cost about 36 ms a step at build 99. The CPU sends each
// step's small inputs and gets back each step's summary. The renderer draws from the same buffers (Tony's call 1A).
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.engine = (function () {
  'use strict';
  const L = FBF.LAYOUT, SV = FBF.SOLVE, DSLOT = 256, DSIZE = 160; // DSIZE: frame.wgsl's Disp, 10 vec4s from build 253
  const BIND = { pos: 2, vel: 3, old: 4, trn: 5, yb: 6, qy: 7, xc: 8, qc: 9, grd: 10, dz: 11, lnk: 12, lne: 13, inc: 14, swl: 15, blt: 16, blm: 17, part: 28, ctl: 29, sum: 30, lnw: 31, mrk: 33, sqr: 34, rst: 35, ast: 36, amx: 37, adn: 38, asw: 39, asv: 40, amp: 41, pcs: 42, agr: 43, agw: 44, agv: 45, pap: 46, hom: 47, jms: 48, pcf: 49, wod: 50, wst: 51, lst: 52 }; // 32: the world (a uniform); 36 to 38: the air (build 131); 39 to 41: the solved form as the paper changes it (builds 136 and 240); 42: the pieces (build 137); 46: the paper's flaps (build 148); 49: the end's rigid correction by piece (build 187)
  const READ = new Set(['wod', 'jms', 'hom', 'ast', 'amx', 'asv', 'amp', 'agr', 'rst', 'sqr', 'lnk', 'lne', 'inc', 'swl', 'blt']); // declared read-only in the shader
  const CTL = 19 * 16; // the bytes of ctl (build 208: 18 vec4s; the last two hold the start's sums and point of what broke off. Build 255: one more, the stamp of the step that threw a correction away)
  const KERNELS = { // each kernel's buffers
    pre: ['vel', 'pos', 'old', 'trn', 'mrk', 'rst', 'hom', 'inc'], touchJ: ['pos', 'vel', 'yb', 'trn', 'sqr', 'xc', 'wod', 'wst'], touchS: ['pos', 'vel', 'lnk', 'yb', 'mrk', 'xc', 'wod', 'wst'], tdecide: ['pos', 'vel', 'old', 'lnk', 'yb', 'sum', 'pcs', 'wst'], // wst (the forest's limbs that bend and break): their 8 buffers are all that a kernel may bind
    hist: ['pos', 'vel', 'old', 'trn', 'yb', 'pcs', 'lst'], glue0: ['pos', 'old', 'trn', 'lnk', 'lnw', 'yb', 'mrk', 'sqr'], predict: ['pos', 'vel', 'old', 'trn', 'yb', 'qy', 'pcs'], fitA: ['yb', 'xc', 'part', 'pcs'], fitB: ['part', 'yb', 'ctl', 'pcs'], fitP: ['pcs', 'yb', 'xc', 'lst'], fitC: ['pcs', 'yb', 'xc'], rstop: ['pos', 'yb', 'lnk', 'ctl', 'pcs'], // fitP, fitC (build 138): each part's own fit, and each joint's own carry
    startG: ['pos', 'trn', 'yb', 'qy', 'ctl', 'lnk', 'lne', 'part'], pick: ['part', 'ctl', 'yb'], startW: ['pos', 'trn', 'yb', 'qy', 'ctl', 'xc', 'qc'], // pick (build 187): the end's rigid correction picks in pickP
    sweep: ['xc', 'qc', 'yb', 'lnk', 'lne', 'inc', 'swl', 'pos'], grad: ['xc', 'qc', 'yb', 'lnk', 'lne', 'swl', 'grd', 'pos'],
    blkR: ['blt', 'blm', 'pcs'], blkK: ['xc', 'qc', 'lnk', 'lne', 'yb', 'blt', 'blm', 'pos'], blkA: ['xc', 'qc', 'lnk', 'lne', 'yb', 'blt', 'blm', 'inc'], blkD: ['xc', 'grd', 'yb', 'lnk', 'inc', 'pos', 'blt', 'blm'], blkP: ['blt', 'blm'], blkU: ['blt', 'blm'], blkZ: ['xc', 'dz', 'blt', 'blm'], // build 227: the coarse correction on fixed blocks. blkK and blkD bind 8 buffers, all that a kernel may
    lineW: ['xc', 'qc', 'dz', 'ctl', 'pcf', 'pcs', 'yb'], rsum: ['xc', 'grd', 'pcs', 'pcf', 'yb'], rsolve: ['pcf', 'ctl', 'xc', 'pos', 'yb', 'lnk', 'pcs'], rdz: ['xc', 'dz', 'pcs', 'pcf', 'yb'], lineP: ['xc', 'qc', 'dz', 'yb', 'lnk', 'lne', 'pos', 'pcf'], pickP: ['pcf', 'pcs', 'lnk', 'ctl', 'yb'], commit: ['pos', 'vel', 'old', 'trn', 'xc', 'qc', 'ctl', 'yb'], // rsum, rsolve, rdz (build 183): the end's rigid correction
    glueJ: ['swl', 'mrk', 'yb', 'lst'], // build 230: what each joint's glue holds, before marks
    marks: ['pos', 'trn', 'lnk', 'lne', 'mrk', 'yb', 'old', 'sqr'], offs: ['pcs', 'pos', 'trn', 'lnk', 'lne', 'mrk', 'sqr', 'yb'], // offs (build 189): the sticks that stand too far off their design to glue, after marks
    woodF: ['pos', 'old', 'lnk', 'yb', 'wst'], woodV: ['wod', 'yb', 'wst'], // the push on the limbs near the plane's way, and their swing and breaks, before press, in a step with wood on the way
    press: ['pos', 'vel', 'old', 'lnk', 'yb', 'wst'], over: ['vel', 'sqr', 'mrk', 'pcs', 'yb', 'part', 'pos', 'lnk'], over1: ['mrk', 'pcs', 'yb', 'sum', 'part'], // (build 400: over takes a thread a square, and over1 is the one workgroup of its end) // over (build 190): overspeed, one workgroup after press. Build 192: the paper's flags, and their count in the summary's word 35. Build 221: the flag of a square out of its shape (pos, lnk)
    rockS: ['pos', 'vel', 'old', 'lnk', 'lne', 'sqr', 'mrk', 'pcs'], // rockS (build 243): the raven's stones, after over, in a step while one is in play
    papS: ['pos', 'old', 'trn', 'lnk', 'mrk', 'sqr', 'pcs', 'pap'], // papS (build 148): the paper's flaps, after the slot's end. Its 8 buffers are all that a kernel may bind
    sum1: ['pos', 'vel', 'trn', 'part', 'mrk', 'pcs', 'sum', 'lnk'], sum2: ['part', 'sum', 'yb', 'adn', 'old', 'ctl'],
    airA: ['pos', 'vel', 'rst', 'part', 'pcs', 'lst'], airB: ['part', 'adn', 'vel', 'pcs', 'agr', 'ast'], airM: ['agr', 'pcs', 'pos', 'vel', 'rst', 'adn', 'ast', 'lst'], airP: ['pos', 'vel', 'ast', 'adn', 'mrk', 'sqr', 'pcs', 'agr'], airW: ['adn', 'ast', 'pcs', 'pos'], airN: ['adn', 'ast', 'agr', 'agv'], airG: ['asv', 'ast', 'adn', 'agv'], airV: ['adn', 'ast', 'agr'], airK: ['amx', 'ast', 'adn', 'agr'], airF: ['ast', 'adn', 'asv', 'mrk'], airJ: ['pos', 'vel', 'mrk', 'ast', 'adn', 'yb', 'sqr', 'trn'], airR: ['mrk', 'ast', 'yb', 'trn'], haulW: ['pcs', 'inc', 'lnk', 'mrk', 'adn'], haulF: ['pos', 'pcs', 'rst', 'trn', 'adn'], airL: ['pos', 'pcs', 'adn', 'yb', 'vel'], webT: ['pcs', 'inc', 'mrk', 'trn', 'adn', 'lne', 'lnk'], webJ: ['pos', 'pcs', 'adn', 'yb', 'rst'], // the air (build 131), in a step whose input says it acts; airM (build 145): each other body's own frame; airW, airN and airV (build 146): the flow between the bodies
    airQ: ['adn', 'agr'], airX: ['adn', 'agr', 'amx', 'asv'], airU: ['adn', 'agr', 'asv'], airY: ['adn', 'amx', 'asw', 'agw'], airH: ['asw', 'amp', 'agw', 'hom'], // the solved form follows the paper (builds 136 and 240): the panels that change it in a step, what the change needs, a join's two products, the change; and home's solved form
    gripJ: ['lnk', 'mrk', 'sqr', 'yb'], // build 237: the birds' holds, after the air, in a step whose input has one
    webS: ['lnk', 'rst', 'mrk', 'pcs', 'pos', 'sqr'], // build 231: the spider's webs go on a chunk's damaged sticks, in a step whose input says so
    cutS: ['lnk', 'rst', 'mrk', 'pcs'], // the double tap's cut (build 141): in a step whose input says so
    pieL: ['pcs', 'pos', 'vel', 'old', 'trn', 'lnk', 'mrk'], // a part's leave (build 152): in a step whose input names a piece. predict reads the pieces from this build on: a gone joint is held
    grwA: ['pcs', 'pos', 'vel', 'old', 'trn', 'lnk', 'rst', 'sqr'], // (build 168: sqr, for a flap spar's flap word and row in its join)
    grwS: ['pcs', 'lnk', 'mrk', 'old', 'sqr', 'pap'], grwB: ['pcs', 'pos', 'vel', 'old', 'trn', 'lnk', 'mrk', 'inc'], masJ: ['lnk', 'pos', 'mrk', 'inc', 'jms'], // masJ (build 170): each joint's mass from its built parts, in a step that goes home, leaves, builds or takes
    pieG: ['pcs', 'pos', 'vel', 'old', 'trn', 'mrk', 'inc'], // pieG (build 158): at a search's end, a joint with no built stick goes // the join (builds 154 and 155): in a step whose input names a part, that stick or paper square is built
    pieA: ['pcs', 'sum'], pieI: ['pcs', 'inc', 'lnk', 'mrk', 'sqr'], pieJ: ['pcs', 'inc', 'lnk', 'mrk', 'sqr'], pieD: ['pcs'], pieM: ['pcs', 'pos'], pieE: ['pcs'], pieH: ['pcs', 'hom'] // the pieces (build 137): a search's start, its rounds, its end (the pieces, their masses, the plane); and one piece again at home
  };
  const FREE = { sweepF: 'sweep', gradF: 'grad', blkKF: 'blkK', blkDF: 'blkD' }, FAST = { sweep: 'sweepF', grad: 'gradF', blkK: 'blkKF', blkD: 'blkDF' }; // the same entry point built with TOUCH false: no contact code, for the short list of a step that flies free (frame.wgsl). Build 373: that list alone. Up to build 372 each step with a search for contacts ran both of a pair
  for (const k in FREE) KERNELS[k] = KERNELS[FREE[k]];
  const MESHV = 1057; // build 198: the ground mesh's heights in the world's uniform, 4 a vec4: (64 + 1)^2 corners (proc/world.js's MESH; frame.wgsl's MESHV)
  const WSIZE = 400 + 16 * MESHV; // the world's uniform: 8 capsules, then the ground and the stiffnesses, the margin and the speeds, the counts, the breaks and the paper's peel, the glue's grip, the paper's own numbers (build 148), the push at which a stick snaps (build 186), the ground's mesh (build 198)
  function sqrAt(St) { const f = St.nQ * 6, g = f + Math.ceil((St.nS + St.nQ) / 4); return { flaps: f, gear: g, rows: g + Math.ceil(St.n / 64) }; } // build 176: sqr's parts in vec4s (frame.wgsl's flapWord, gearOf, flapRow): the squares, the sticks' flap words, the joints' gear words, the spars' rows
  function splint() { const C = FBF.PHYS.build; return 2 * C.splinters * C.rupture * Math.pow(C.stick.width, 3) / 6; } // build 234: twice the moment (N m) that the splinters of a snapped stick hold (frame.wgsl's glue0; proc/energy.js's fold)
  function worldData(W) { // the world's uniform from test/cpu_step.js's world() numbers (W null: no world, the frame alone)
    const f = new Float32Array(WSIZE / 4), u = new Uint32Array(f.buffer), T = SV.touch;
    f[67] = FBF.PHYS.course.friction; f[68] = T.margin; f[69] = T.slide; f[70] = FBF.PHYS.course.stopSpeed; f[71] = T.fine;
    const C = FBF.PHYS.build; f[76] = 2 * C.glue.strength * C.glue.t / (C.glue.E * C.stick.width); f[77] = C.rupture * Math.pow(C.stick.width, 3) / 6; f[78] = C.glue.scatter; f[79] = FBF.frame.peel; // the glue's break bend (its strength's moment over its stiffness), the wood's moment at break, the glue's scatter, the paper's peel energy
    f[81] = C.glue.tack; f[82] = C.glue.fade; f[83] = C.glue.t; // a broken end's tack, its fade and its rise over the glue's thickness (build 128)
    f[84] = C.paper; f[85] = C.stick.width; // build 148, the paper's flaps: the paper's mass per area, and a stick's width (the sheet's stop on its own body)
    f[86] = FBF.PHYS.course.wheel; // build 176: a wheel's rolling friction (frame.wgsl's touchJ)
    f[88] = C.pushSnap; // build 186: the push along its length at which a stick or a wire snaps (frame.wgsl's marks)
    f[89] = C.overspeed.speed; f[90] = Math.round(1e6 / C.overspeed.cap); f[91] = FBF.PHYS.spider.fit.bend; f[99] = FBF.PHYS.spider.fit.gap; // (build 205: a new stick's fit, frame.wgsl's offs)
    // build 190: overspeed's speed (m/s) and its charge's full time (us; frame.wgsl's over)
    f[39] = C.across; // build 221: the part of its shape at which a bare square needs a stick across (frame.wgsl's over)
    f[47] = C.glue.whole; f[55] = C.glue.cracked; f[63] = splint(); // build 230: how many times its strength a glued end holds at a whole joint and at one with a crack (frame.wgsl's glueJ). Build 234: twice the moment (N m) that a snapped stick's splinters hold (glue0). In the last three capsules' free words
    f[87] = C.glue.critShare; u[75] = Math.round(C.glue.crit * 65536); // build 182: a paper seam's critical fail (frame.wgsl's seamShare): its share of the glue's strength, and how many of 65536 rolls
    f[80] = C.glue.strength * C.stick.width * C.stick.width * (4 + C.glue.endGrain); // the glue's grip on a stick's end in pull: it wraps each end one stick width deep (Tony's call 1B at build 112), so it holds the four sides and the end grain (test/cpu_step.js's brkOf)
    if (!W) return f;
    if (W.caps.length > 8) throw new Error('the world has ' + W.caps.length + ' capsules, and the step holds 8');
    W.caps.forEach((c, i) => { f.set([c.a[0], c.a[1], c.a[2], c.r, c.b[0], c.b[1], c.b[2], 0], i * 8); });
    f[64] = W.ground; f[65] = W.kw; f[66] = W.kgd; f[67] = W.mu; f[86] = W.roll; u[72] = W.caps.length; u[73] = 1; f[7] = T.under; f[15] = W.leg; f[23] = W.legBack; f[31] = W.legRise; f[39] = C.across; f[47] = C.glue.whole; f[55] = C.glue.cracked; f[63] = splint(); // build 208: the first capsule's free word (frame.wgsl's World). Build 212: the next three's, a leg's stiffness, the speed at which it gives nothing back, and 1 / the time in which a new leg takes its whole share of the weight
    f[95] = W.wheel || 0; const M = W.mesh; // build 198: a wheel's radius (its rim touches), and the ground's mesh (frame.wgsl's meshPl)
    if (M) meshData(M, f, u);
    return f;
  }
  function meshData(M, f, u) { // build 198: the ground mesh's part of the world's uniform (frame.wgsl's m, mn and hm), at its floats 92 on. Build 199: mn.z, no ground outside it (the valley's)
    if ((M.N + 1) * (M.N + 1) > 4 * MESHV) throw new Error('the ground mesh has ' + M.N + ' cells a side, and the step holds 64');
    f[92] = M.x0; f[93] = M.y0; f[94] = M.dg; u[96] = M.N; u[97] = 1; u[98] = M.mode > 0 ? 1 : 0; f.set(M.h, 100);
  }
  const MD = new Float32Array(WSIZE / 4 - 92), MU = new Uint32Array(MD.buffer);
  const CD = new Float32Array(64), CU = new Uint32Array(1);
  function setCaps(E) { // build 202: the world's capsules again (the start's tree moves with the world's scale: proc/world.js's treeCaps), before the next submit's steps: floats 0 to 63, and their count (u32 72)
    const W = E.W; if (!W) return; if (W.caps.length > 8) throw new Error('the world has ' + W.caps.length + ' capsules, and the step holds 8');
    CD.fill(0); W.caps.forEach((c, i) => { CD.set([c.a[0], c.a[1], c.a[2], c.r, c.b[0], c.b[1], c.b[2], 0], i * 8); }); CD[7] = SV.touch.under; CD[15] = W.leg; CD[23] = W.legBack; CD[31] = W.legRise; CD[39] = FBF.PHYS.build.across; CD[47] = FBF.PHYS.build.glue.whole; CD[55] = FBF.PHYS.build.glue.cracked; CD[63] = splint(); CU[0] = W.caps.length;
    E.dev.queue.writeBuffer(E.buf.wld, 0, CD); E.dev.queue.writeBuffer(E.buf.wld, 72 * 4, CU);
  }
  function setMesh(E, M) { // build 199: the ground mesh moves (proc/main.js's patch): its part of the world's uniform again, before the next submit's steps. The wheel's radius stays (float 95)
    MD[3] = E.W ? E.W.wheel || 0 : 0; // (the radius at 95)
    MD[0] = M.x0; MD[1] = M.y0; MD[2] = M.dg; MU[4] = M.N; MU[5] = 1; MU[6] = M.mode > 0 ? 1 : 0; MD[7] = FBF.PHYS.spider.fit.gap; MD.set(M.h, 8);
    E.dev.queue.writeBuffer(E.buf.wld, 92 * 4, MD);
  }
  const WOODN = 512, WOODB = WOODN / 16, WOODL = WOODB + 2 * WOODN, WOODU = 1024, WSW = 16, WD = new Float32Array(4 * WOODL), WR = new Float32Array(8 * WOODN), WF = new Uint8Array(WOODN), WZ = new Uint32Array(WSW * WOODN); // the wood's lines that the step holds at the most, and the balls round each 16 of them (frame.wgsl's wod). Then the limbs' own numbers from vec4 WOODL on, and WSW words for each limb as it stands (wst). A world has them only when it says so (W.wood)
  function setWood(E, f, n) { // the wood's lines near the plane's way (f: 8 floats a line: a, r, b, the limb's place plus 1 or 0 for wood that stands still; n of them) into the step's world, before the next submit's steps
    if (n > WOODN) throw new Error(n + ' lines of wood, and the step holds ' + WOODN); const o = 4 * WOODB;
    for (let g = 0; 16 * g < n; g++) { // the ball round each 16: the middle of their box, and the radius that holds them with their wood, a little wide for f32
      const a = 16 * g, b = Math.min(n, a + 16); let r = 0; for (let k = 0; k < 3; k++) { let lo = Infinity, hi = -Infinity; for (let i = a; i < b; i++) for (let e = 0; e < 8; e += 4) { const v = f[8 * i + e + k]; if (v < lo) lo = v; if (v > hi) hi = v; } WD[4 * g + k] = 0.5 * (lo + hi); }
      for (let i = a; i < b; i++) for (let e = 0; e < 8; e += 4) { const x = f[8 * i + e] - WD[4 * g], y = f[8 * i + e + 1] - WD[4 * g + 1], z = f[8 * i + e + 2] - WD[4 * g + 2], d = Math.sqrt(x * x + y * y + z * z) + f[8 * i + 3]; if (d > r) r = d; } WD[4 * g + 3] = r + 1e-3; }
    for (let i = 0; i < 8 * n; i++) WD[o + i] = f[i]; if (n > 0) E.dev.queue.writeBuffer(E.buf.wod, 0, WD, 0, o + 8 * n); CU[0] = n; E.dev.queue.writeBuffer(E.buf.wld, 74 * 4, CU); E.wooded = n > 0;
  }
  function setLimb(E, s, k, m, most, ax, up, where, fresh) { // the limb at place s: its spring k (N/m) and its mass m (kg; 0: the place is free) where its line stands, how far it bends there before it breaks (m), the unit way along it, the place of the line under it plus 1 (0: none), and the place at which it breaks plus 1. fresh: it starts at rest and whole. sendLimbs sends it
    const o = 8 * s; WR[o] = k; WR[o + 1] = m; WR[o + 2] = most; WR[o + 4] = ax[0]; WR[o + 5] = ax[1]; WR[o + 6] = ax[2]; WR[o + 7] = up + WOODU * where; if (s < E.limb[0]) E.limb[0] = s; if (s > E.limb[1]) E.limb[1] = s; if (fresh) WF[s] = 1;
  }
  function sendLimbs(E) { // the changed limbs, before the next submit's steps: one write of their numbers, and one for each run of places that start at rest
    const q = E.dev.queue, a = E.limb[0], b = E.limb[1]; if (b < a) return; q.writeBuffer(E.buf.wod, 16 * (WOODL + 2 * a), WR, 8 * a, 8 * (b - a + 1)); for (let s = a; s <= b; s++) if (WF[s]) { let e = s; while (e < b && WF[e + 1]) e++; WF.fill(0, s, e + 1); q.writeBuffer(E.buf.wst, 4 * WSW * s, WZ, 0, WSW * (e - s + 1)); s = e; } E.limb[0] = WOODN; E.limb[1] = -1;
  }
  function sweepLanes(St, C) { // the sweep's lanes: each color's joints, whole, packed into workgroups of 64 lanes, a lane a link; a lane holds (joint, the joint's first lane, its lanes, the link's entry: build 373)
    const inc = St.inc, wgs = [], first = [], count = [], upTo = St.sizes.map(() => new Int32Array(C.n)); // upTo (build 253): for each size of the plane, how many of a color's workgroups hold a joint of it. A color's joints stand in the order of their sizes
    for (let c = 0; c < C.n; c++) {
      first.push(wgs.length); let w = null, used = 64;
      for (let t = C.start[c]; t < C.start[c + 1]; t++) {
        const J = C.list[t], m = Math.max(1, inc[J + 1] - inc[J]); if (m > 64) throw new Error('joint ' + J + ' has ' + m + ' links, and a workgroup of the sweep takes 64');
        if (used + m > 64) { w = new Uint32Array(256); for (let l = 0; l < 64; l++) w[l * 4] = 0xffffffff; wgs.push(w); used = 0; }
        for (let l = used; l < used + m; l++) { w[l * 4] = J; w[l * 4 + 1] = used; w[l * 4 + 2] = m; w[l * 4 + 3] = l - used < inc[J + 1] - inc[J] ? inc[inc[J] + l - used] : NONE; }
        used += m; for (let z = St.keyJ[J]; z < upTo.length; z++) upTo[z][c] = wgs.length - first[c];
      }
      count.push(wgs.length - first[c]);
    }
    const tab = new Uint32Array(wgs.length * 256); wgs.forEach((w, i) => tab.set(w, i * 256));
    return { tab: tab, first: first, count: count, upTo: upTo };
  }
  function gather(St, words) { // build 373: the lanes of the kernels that add something up over each joint's own list (frame.wgsl's grad, glueJ, airJ): whole joints in their order, packed into workgroups of 64 lanes, a lane an entry of the list; a lane holds (the joint, the joint's first lane, its lanes, the entry's word). A joint with no
    // entry has one lane with no word. words(j): joint j's entries. upTo: for each size of the plane how many workgroups hold a joint of it, since a smaller size's joints come first
    const out = [], upTo = St.sizes.map(() => 0); let used = 64, wgs = 0; const fill = () => { while (out.length % 256) out.push(0, 0, 0, 0); };
    for (let j = 0; j < St.n; j++) { const w = words(j), m = Math.max(1, w.length); if (m > 64) throw new Error('joint ' + j + ' has a list of ' + m + ' entries, and a workgroup takes 64'); if (used + m > 64) { fill(); used = 0; wgs++; } for (let i = 0; i < m; i++) out.push(j, used, m, w.length ? w[i] : NONE); used += m; St.sizes.forEach((z, c) => { if (j < z.joints) upTo[c] = wgs; }); }
    fill(); return { tab: Uint32Array.from(out), upTo: upTo };
  }
  const NONE = 0xffffffff, HOLDS = 0x40000000; // frame.wgsl's
  function linkLanes(St) { const wire = (k) => St.gearKind && (St.gearKind[St.lnk[4 * k]] || St.gearKind[St.lnk[4 * k + 1]]); return gather(St, (j) => { const w = []; for (let e = St.inc[j]; e < St.inc[j + 1]; e++) { const v = St.inc[e], k = v >> 1; if (v > 0xffffff) throw new Error('a link has no room in a lane\'s word'); w.push(k < St.nS && !wire(k) ? v + HOLDS : v); } return w; }); }
  function airLanes(St, Air) { const T = new Uint32Array(Air.ast.buffer, Air.ast.byteOffset, Air.ast.length); return gather(St, (j) => { const o = 4 * (Air.off.J + j), w = []; let e = T[o]; for (let kind = 1; kind < 4; kind++) for (let i = 0; i < T[o + kind]; i++) w.push(e++ + kind * 0x10000000); return w.length ? w : [0]; }); } // (the panels first, then the sticks, then the covering squares: proc/air.js)
  function slotsOf(E) { return E.St.sizes.map((z, c) => { const slots = [], S = slotsFor(E, slots, c); S.slots = slots; S.spare = slots.length * DSLOT; for (const f of slots.slice()) { const g = f.slice(); new Uint32Array(g.buffer)[11] = E.B.mat.size + 1; slots.push(g); } return S; }); } // build 253: a set of slots for each size of the plane (proc/frame.js's sizes), the last one the whole frame's. Build 385: and each slot once more, spare bytes further on, with the word that says: a dispatch that a step ready for a hit leaves out while nothing touches (frame.wgsl's spare): one past the place of that word among the blocks' numbers
  function table(E, S) { // a size's slots on the GPU, in a uniform buffer of its own (build 254). Build 253 had all sizes in one of 296 KB, and Claude took that for the reason why no flight started on Tony's phone. It was not: the phone reads such a buffer right, with every offset (the log of build 254)
    const b = E.dev.createBuffer({ size: S.slots.length * DSLOT, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST }); S.slots.forEach((f, i) => E.dev.queue.writeBuffer(b, i * DSLOT, f)); return b; }
  function slotsFor(E, slots, zc) { // the dispatches' numbers for the size at place zc: one 256-byte slot each, the frame's constants in every slot
    const St = E.St, Air = E.Air, n = E.n, B = E.B, C = B.colors, SW = E.SW, at = B.at, mt = B.mat, z = St.sizes[zc], zb = B.sizes[zc], np = Air ? Air.L.np[zc] : 0;
    const slot = (a, b, u, v, w) => { const f = new Float32Array(64), q = new Uint32Array(f.buffer); f[0] = St.kg; f[1] = St.kt; f[2] = B.whisk; f[3] = FBF.PHYS.air.rho; f[5] = FBF.frame.loss.up; f[6] = FBF.PHYS.air.nu; f[7] = FBF.PHYS.plate.cn90; FBF.frame.loss.arms.forEach((r, i) => { f[32 + i] = r.tau; }); q[8] = n; q[9] = St.nS; q[10] = St.nL; q[36] = z.joints; q[37] = z.sticks; q[38] = z.squares; q[39] = np; for (const [o, x] of [[12, a], [16, b], [20, u], [24, v], [28, w]]) if (x) for (let k = 0; k < 4; k++) q[o + k] = x[k] || 0; slots.push(f); return (slots.length - 1) * DSLOT; };
    const S = { gen: slot(), sum: slot([0, E.LL.at]), sum2: slot([2, E.LL.at]), nLL: E.LL.upTo[zc], nAL: Air ? E.AL.upTo[zc] : 0, startPick: slot([0, SV.start]), linePick: slot([1, SV.lineHalve + 1]), rigidPick: slot([2, SV.lineHalve + 1]), rigidW: slot([2]), color: [], z: { joints: z.joints, sticks: z.sticks, squares: z.squares, panels: np, blocks: zb.blocks, lanes: zb.lanes } };
    if (SV.halve > 4) throw new Error('the sweep tries at most 4 step lengths (one vec4), and FBF.SOLVE.halve is ' + SV.halve); if (SV.lineHalve > 5) throw new Error('a line has at most 6 points (frame.wgsl\'s lineP keeps a piece\'s number in the 7th place), and FBF.SOLVE.lineHalve is ' + SV.lineHalve);
    for (let c = 0; c < C.n; c++) S.color.push({ off: slot([SW.first[c], SW.upTo[zc][c], SV.halve]), n: SW.upTo[zc][c] }); // a color's workgroups in the lane table
    // build 227: the blocks' kernels. Where the tables and the matrices start is the same for all of them (frame.wgsl's blkR to blkZ). A level of packs (build 387): its first pack's head, and a workgroup for each pack
    const blk = (a) => slot(a, [at.of, at.block, at.edge, at.lane], null, [0, mt.join, mt.diag, mt.y], [mt.edge, mt.slot, B.nb, mt.hold]); S.blk = blk([0]); S.own = { off: blk([at.own]), g: zb.owns }; const packs = (q) => ({ pack: q.levels.map((l) => ({ off: blk([l.at]), n: l.n })), alone: q.alone }); Object.assign(S, packs(B.packs[zc])); if (zc === St.sizes.length - 1) S.packs = B.packs.map((q) => (q === B.packs[zc] ? { pack: S.pack, alone: S.alone } : packs(q))); // (packs: the whole frame's lists hold those of each smaller size too: create's whole)
    S.touch = [slot([0]), slot([1]), slot([2])]; S.decide = [slot([0]), slot([1]), slot([2]), slot([3])]; // build 180: 2, a round's search (the floor's reach)
    S.pie = [slot([n, 2 * n, 1]), slot([2 * n, n, 0]), slot([n, 2 * n, 0])]; // the pieces' rounds: from one set of labels to the other (where each starts in pcs), and 1 for a step's first round
    S.air = Air ? slot([Air.N, Air.nC, Air.off.P, Air.off.J], [Air.off.E, Air.off.C], [Air.off.T, Air.nP, E.AL.at]) : S.gen; // build 156: u, the props' table in ast and their count (airJ) // the air's kernels: the panels, the covering squares, and where the tables start in ast
    return S;
  }
  function solveList(E, go) { // the exact solve of the blocks (build 227), in packs (build 387; proc/blocks.js): the levels of packs down, and back up from the one at the top, which goes back at once when it stands alone. One dispatch a level each way
    const S = E.S, n = S.pack.length; for (const l of S.pack) go('blkP', l.off, l.n, null, 'solve'); for (let i = S.alone ? n - 2 : n - 1; i >= 0; i--) go('blkU', S.pack[i].off, S.pack[i].n, null, 'solve');
  }
  function listsOf(E, S) { // the step's dispatches in order, for the size of the plane that the slots S are for (build 253). E: the engine itself for the whole frame, or an object on it that holds a smaller size's lists (create)
    const St = E.St, Air = E.Air, n = E.n, z = S.z; E.S = S; E.list = []; E.airList = [];
    const nl = z.sticks + 2 * z.squares, gj = Math.ceil(z.joints / 64), gl = Math.ceil(Math.max(z.joints, nl) / 64), gs = Math.ceil(z.sticks / 64), gb = Math.ceil(z.blocks / 64), go = (k, off, groups, bg, fam) => E.list.push({ p: E.p[k], bg: E.bg[bg || k][0], tw: E.bg[bg || k][1], off: off, g: Math.max(1, groups), k: k, fam: fam || k });
    go('pre', S.gen, Math.ceil(Math.max(n, E.m) / 64), null, 'pre');
    for (let m = 0; m < 2; m++) { go('touchJ', S.touch[m], gj, null, 'touch'); go('touchS', S.touch[m], gs, null, 'touch'); go('tdecide', S.decide[m], 1, null, 'touch'); } // the step's move, then a substep's own
    go('hist', S.gen, gj, null, 'start'); // BDF2's restart after a substep, before anything reads the history
    go('glue0', S.gen, Math.ceil(nl / 64), null, 'start'); go('predict', S.gen, gj, null, 'start'); go('fitA', S.gen, gj, 'fitStart', 'start'); go('fitB', S.gen, 1, null, 'start'); go('fitP', S.gen, gj, 'fitPStart', 'start'); go('fitC', S.gen, gj, 'fitCStart', 'start'); go('rstop', S.gen, 1, null, 'start');
    go('startG', S.startPick, gl, null, 'start'); go('pick', S.startPick, 1, null, 'start'); go('startW', S.gen, gj, null, 'start');
    const sweepAll = () => { S.color.forEach((c) => { if (c.n > 0) go('sweep', c.off, c.n); }); };
    go('blkR', S.blk, gb, null, 'blocks'); // build 227: each block's own piece, once a slot
    for (let r = 0; r < SV.rounds; r++) {
      if (r === 0) E.preAt = E.list.length; // build 253: the step's first sweep, before any coarse correction (preAt to preTo). A step that flies free, rolls or rests leaves it out: a climb with a turn, a take-off, a landing and a hard touch came out within 0.3 degrees of the whole solve without it
      if (r === 1) E.moreAt = E.list.length; // build 244: where the rounds after the first begin, and where they end (moreTo): a step in free flight leaves them out (recordSteps)
      sweepAll(); if (r === 0) E.preTo = E.list.length; go('grad', S.sum, S.nLL);
      go('blkK', S.blk, z.lanes, null, 'blocks'); go('blkA', S.blk, gb, null, 'blocks'); go('blkD', S.own.off, S.own.g, null, 'blocks'); // the edges' stiffness, then the blocks' own matrices
      solveList(E, go);
      go('blkZ', S.blk, gj, null, 'solve'); go('lineP', S.linePick, gl, null, 'line'); go('pickP', S.linePick, gj, null, 'line'); go('lineW', S.linePick, gj, null, 'line'); // build 188: each piece's own length of the coarse correction
      go('touchJ', S.touch[2], gj, null, 'touch'); go('touchS', S.touch[2], gs, null, 'touch'); go('tdecide', S.decide[2], 1, null, 'touch'); // build 180, the floor's reach: the contacts again after each round, on the slot's move and the solve's own move so far
    }
    if (SV.rounds < 2) E.moreAt = E.list.length; E.moreTo = E.list.length;
    sweepAll(); E.rigidAt = E.list.length;
    go('grad', S.sum2, S.nLL, null, 'rigid'); go('rsum', S.gen, gj, null, 'rigid'); go('rsolve', S.gen, gj, null, 'rigid'); go('rdz', S.gen, gj, null, 'rigid'); go('lineP', S.rigidPick, gl, null, 'rigid'); go('pickP', S.rigidPick, gj, null, 'rigid'); go('lineW', S.rigidW, gj, null, 'rigid'); // build 188: rsum, rsolve and pickP a workgroup for 64 joints, each label of them in turn // build 183: the end's rigid correction (frame.wgsl's rsum), with contact code only: a slot that does not touch skips it
    E.rigidTo = E.list.length; // build 247: a step that rolls or rests (word 71 at 2) leaves the rigid correction out: it moved the plane by 0.2 um at the most in a landing and a roll, and it is there for a hit's crumpled plane
    go('fitA', S.gen, gj, null, 'end'); go('fitB', S.gen, 1, null, 'end'); go('fitP', S.gen, gj, null, 'end'); go('fitC', S.gen, gj, null, 'end'); go('commit', S.gen, gj, null, 'end'); go('glueJ', S.sum, S.nLL, null, 'end'); go('marks', S.gen, Math.ceil((z.sticks + z.squares) / 64), null, 'end'); E.offsAt = E.list.length; go('offs', S.gen, Math.ceil(St.nS / 64), null, 'end'); E.woodAt = E.list.length; go('press', S.gen, 1, null, 'end'); go('over', S.gen, Math.ceil(St.nQ / 64), null, 'end'); go('over1', S.gen, 1, null, 'end'); // press after marks: the marks read the slot's moves. Build 190: overspeed after press, from the slot's last velocities. Build 253: offs and over take every stick and every square at every size: they say which part that is not built yet would fit (the spider's next)
    E.papAt = E.list.length; go('papS', S.gen, Math.ceil(z.squares / 64), null, 'end'); // build 148: the paper's flaps, from the slot's end and its marks. A thread a square
    for (const [a, b] of [[E.preAt, E.preTo], [E.moreAt, E.moreTo]]) for (let i = a; i < b; i++) E.list[i] = Object.assign({}, E.list[i], { off: E.list[i].off + S.spare }); // build 385: the first sweep and the second round, each with its spare slot
    E.nStep = E.list.length;
    go('sum1', S.gen, gj, null, 'summary'); go('sum2', S.gen, 1, null, 'summary');
    E.perStep = E.list.length;
    E.sumList = E.list.slice(E.nStep);
    { // build 247 (Tony, 2026-12-25, 21:55: "Fix whatever is late first. Do a perf scan."): the list of a step that flies free (word 71 at 1), with no kernel that has nothing to do there: no search for contacts and no kernel of theirs, no rigid stop and no
      // rigid correction, the start at the carried shape (in every step of the study's flights the search for the best start took that one) and the whole of the one coarse correction (its line search took all of it, each time). The same numbers as the long list, bit for bit
      const no = new Set(['pre', 'touchJ', 'touchS', 'tdecide', 'rstop', 'startG', 'pick', 'lineP', 'pickP', 'press']), all = E.list; E.list = []; go('tdecide', S.decide[3], 1, null, 'touch');
      E.calm = E.list.concat(all.filter((d, i) => (i < E.preAt || i >= E.preTo) && (i < E.moreAt || i >= E.moreTo)).filter((d) => d.fam !== 'rigid' && !no.has(d.k)).map((d) => { const k = FAST[d.k]; return k ? Object.assign({}, d, { k: k, p: E.p[k], bg: E.bg[k][0], tw: E.bg[k][1] }) : d; })); E.list = all; E.calmWood = E.calm.findIndex((d) => d.k === 'over'); E.calmRock = E.calm.findIndex((d) => d.k === 'papS'); E.calmOffs = E.calm.findIndex((d) => d.k === 'offs'); /* (build 362: her webs' turn of the loose joints, in free flight too) */ // (build 251: a stone that is far from the plane falls on in these steps too)
    }
    { // the pieces (build 137), after each step's summary: a search's start, four rounds, and its end. With no search they return at once
      const all = E.list; E.list = [];
      go('pieA', S.gen, 1, null, 'pieces'); go('pieI', S.pie[0], gj, null, 'pieces'); go('pieI', S.pie[1], gj, null, 'pieces'); go('pieI', S.pie[2], gj, null, 'pieces'); go('pieJ', S.pie[1], gj, null, 'pieces');
      go('pieM', S.gen, gj, null, 'pieces'); go('pieD', S.gen, gj, null, 'pieces'); go('pieG', S.gen, gj, null, 'pieces'); go('pieE', S.gen, 1, null, 'pieces'); E.pieList = E.list; // build 143: pieM before pieD, while the joints hold their old pieces
      E.list = []; go('pieH', S.gen, gj, null, 'pieces'); E.pieHome = E.list[0]; // one piece again, in a step that takes the plane home
      E.list = []; go('webS', S.gen, gs, null, 'webs'); E.webS = E.list[0]; // build 231
      E.list = []; go('woodF', S.gen, Math.max(gj, gs), null, 'wood'); go('woodV', S.gen, WOODN / 64, null, 'wood'); E.woods = E.list; // the limbs' push, swing and breaks
      E.list = []; go('rockS', S.gen, 1, null, 'stones'); E.rockS = E.list[0]; // build 243: the raven's stones
      E.list = []; go('cutS', S.gen, gs, null, 'cut'); E.cutS = E.list[0]; // the double tap's cut (build 141), in a step whose input says so
      E.list = []; go('pieL', S.gen, Math.ceil(Math.max(n, St.nS) / 64), null, 'leave'); E.pieLv = E.list[0]; // a part's leave (build 152), in a step whose input names a piece: a thread for each joint and for each stick
      E.list = []; go('masJ', S.gen, gj, null, 'mass'); E.masJ = E.list[0]; // build 170: each joint's mass from its built parts, in a step that goes home, leaves, builds or takes
      E.list = []; go('grwA', S.gen, Math.ceil(n / 64), null, 'build'); go('grwS', S.gen, Math.ceil(St.nS / 64), null, 'build'); go('grwB', S.gen, Math.ceil(n / 64), null, 'build'); E.grw = E.list; // the join (build 154), in a step whose input says so: the joints, then the sticks and the squares (fewer than the sticks), then the joints again
      E.list = all; E.everyStep = E.perStep + E.pieList.length; // the dispatches of a step with no air
    }
    if (Air) { // the air's chain: after pre and before the contacts' search, in each step whose input says the air acts (recordSteps). A step without it records none of them
      const all = E.list, gp = Math.ceil(z.panels / 64); E.list = E.airList;
      go('airA', S.air, gj, null, 'air'); go('airB', S.air, 1, null, 'air'); go('airM', S.air, gj, null, 'air'); go('airP', S.air, gp, null, 'air'); // airM (build 145; build 240: a thread a joint): each body's stall onset and frame
      go('airQ', S.air, 1, null, 'air'); go('airX', S.air, gp, null, 'air'); go('airU', S.air, gp, null, 'air'); go('airY', S.air, gp, null, 'air'); // the solved form follows the paper (builds 136 and 240): at most 4 panels a step, before the step's solve
      go('airW', S.air, gp, null, 'air'); go('airN', S.air, Math.ceil(z.panels / 4), null, 'air'); // build 146: the horseshoes in the world, and each right side with the other bodies' wash
      go('airG', S.air, Math.ceil(z.panels / 8), null, 'air'); go('airV', S.air, Math.ceil(z.panels / 4), null, 'air'); go('airK', S.air, Math.ceil(z.panels / 8), null, 'air'); go('airF', S.air, gp, null, 'air'); go('airJ', S.air, S.nAL, null, 'air'); go('airR', S.air, 1, null, 'air'); // airR (build 168): the props' pull, one workgroup. airN and airV (build 146): from build 393 on four panels a workgroup, and airG and airK eight. From build 195 to 392 a workgroup a panel
      E.list = []; go('haulW', S.air, gj, null, 'air'); go('haulF', S.air, gj, null, 'air'); E.airHaul = E.list; // build 239: how each part that is not the plane's own goes home, before the float, in a step whose input has the float's webs
      E.list = []; go('airL', S.air, gj, null, 'air'); E.airLift = E.list[0]; // build 213: the float, after the air's chain, in a step whose input gives it a share of the weight
      E.list = []; go('webT', S.air, gj, null, 'air'); E.airTurn = E.list[0]; // build 218: the webs' turn of the loose joints, before the step's offs, in a step whose input has webs
      E.list = []; go('webJ', S.air, gj, null, 'air'); E.airWeb = E.list[0]; // build 214: the crane's string, after the float, in a step whose input has one
      E.list = []; go('gripJ', S.air, gj, null, 'air'); E.airGrip = E.list[0]; // build 237: the birds' holds
      E.list = []; go('airH', S.air, Math.ceil(Air.N / 64), null, 'air'); E.airHome = E.list[0]; // home's solved form again, in a step that takes the plane home
      E.list = all;
    }  }
  function binds(k) { // what the kernel k takes, as a bind group's layout has it
    const ub = (b, size) => ({ binding: b, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'uniform', hasDynamicOffset: true, minBindingSize: size } });
    return [ub(0, L.step * 4), ub(1, DSIZE), { binding: 32, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'uniform', minBindingSize: WSIZE } }].concat(KERNELS[k].map((b) => ({ binding: BIND[b], visibility: GPUShaderStage.COMPUTE, buffer: { type: READ.has(b) ? 'read-only-storage' : 'storage' } })));
  }
  async function create(gpu, St, W, Air) { // the engine for one frame: buffers, pipelines, bind groups, and the step's dispatches; W: the world's numbers (FBF.world.numbers), or none for the frame alone; Air: the air's tables (FBF.air.make), or none for an engine that never runs the air
    const dev = gpu.dev, U = GPUBufferUsage, n = St.n, nL = St.nL, B = FBF.blocks.of(St), C = B.colors;
    if (3 * n + St.nS > 8192) throw new Error('the frame can have ' + (3 * n + St.nS) + ' contacts, and the step (press) holds 8192'); if (St.nS + St.nQ > 4096) throw new Error('the frame has ' + (St.nS + St.nQ) + ' parts, and the stones of the step (build 245: rkD) hold 4096');
    const E = { dev: dev, n: n, m: St.nS + St.nQ, mrkWords: 2 * (St.nS + St.nQ) + St.nQ, nS: St.nS, // build 192: mrk's words: the marks, each part's count of builds (build 190), each square's paper flag
      buf: {}, p: {}, bg: {}, mirror: new ArrayBuffer(L.slot * L.slots), dyn: new Uint32Array(2), last: null, slotF: [], slotU: [], dispatches: 0, rig: true, list: [], airList: [], St: St, B: B, W: W || null, Air: Air || null, SW: null }; // B: the coarse correction's blocks (proc/blocks.js)
    const mk = (name, size, extra) => { E.buf[name] = dev.createBuffer({ size: Math.max(16, Math.ceil(size / 16) * 16), usage: U.STORAGE | U.COPY_DST | U.COPY_SRC | (extra || 0) }); };
    const put = (name, data) => { mk(name, data.byteLength); dev.queue.writeBuffer(E.buf[name], 0, data); };
    E.buf.params = dev.createBuffer({ size: L.slot * L.slots, usage: U.UNIFORM | U.COPY_DST });
    for (const k of ['vel', 'qy', 'qc']) mk(k, n * 16);
    for (const k of ['pos', 'xc', 'trn', 'grd', 'dz']) mk(k, n * 32); // pos, yb, xc: a place's high and low parts
    mk('lst', 4 * n); /* build 373: where each piece that is not the plane ends (frame.wgsl's lst): made anew in each step */ mk('yb', (17 * n + 4 + 3 * St.nS + Math.ceil(n / 64) + Math.ceil(St.nS / 64) + 1 + 3 * n + St.nS) * 16); /* (build 373: and the searches' masks and their list: frame.wgsl's ymk and ycl) */ // the predicted places, then the slot's header, the joints' planes, the sticks' points, each joint's 3 vec4s for the air (frame.wgsl's yair), and from build 138 3 for a part's own fit (yfit) and 2 for the joint's own carry (ycar)
    E.LL = linkLanes(St); if (Air) { const AL = E.AL = airLanes(St, Air), end = Air.ast.length - 256, a = new Float32Array(Air.ast.length + AL.tab.length); AL.at = end / 4; a.set(Air.ast.subarray(0, end), 0); a.set(new Float32Array(AL.tab.buffer), end); a.set(Air.ast.subarray(end), end + AL.tab.length); /* build 373: airJ's lanes, before the guns' 64 rows, which stay the last ones */ put('ast', a); put('amx', Air.mx); mk('adn', (13 + 12 * Air.N + 10 * n + 7 * Air.N) * 16); put('amp', Air.inv); put('asv', Air.inv); } else { mk('ast', 16); mk('amx', 16); mk('adn', 208); mk('amp', 16); mk('asv', 16); } E.buf.asw = E.buf.asv; E.asvBytes = Air ? Air.N * Air.N * 4 : 16; // the air's tables, and its numbers in a slot (frame.wgsl's AH and AD), then a body's own frame at each joint that is a body's least (AF, build 145); amp: home's solved form, for the way home (build 136); asv (build 240): the solved form as it stands, a part of the state, and asw its buffer for the kernels that change it
    if (Air && Air.N > 768) throw new Error('the design has ' + Air.N + ' panels, and the air\'s kernels take 768 (frame.wgsl\'s COLS)');
    E.agrBytes = Math.ceil((Air ? Air.N : 4) / 4) * 16; mk('agr', E.agrBytes); E.buf.agw = E.buf.agr; // build 145: each panel's place in the solved form (frame.wgsl's agr), all zeros for the whole plane; agw: its buffer, for the kernels that change it. A part of the state
    E.agvBytes = Math.max(16, Math.ceil((Air ? Air.N : 1) / 4) * 16); mk('agv', E.agvBytes); // build 146: each panel's circulation in the last step with the air, for the next step's flow between the bodies (a part of the state)
    E.homWords = E.m + 2 * n + 16 + (Air ? Air.N : 0); mk('hom', E.homWords * 4); E.home = null; // build 156: home's image (frame.wgsl's hom; setHome). All zeros: the whole plane
    E.papBytes = Math.max(16, St.nQ * 96); mk('pap', E.papBytes); // build 148: each paper square's flap (frame.wgsl's pap, 6 vec4s a square from build 149), a part of the state. All zeros: no loose corner
    E.pcsBytes = Math.ceil((5 * n + 16 + Math.ceil(n / 64)) / 4) * 16; mk('pcs', E.pcsBytes); // the pieces (frame.wgsl's pieA), a part of the state. All zeros: the whole plane. Build 152: a word a joint more, at the end: 1 for a joint of a part that left the step (frame.wgsl's pcG)
    mk('old', 4 * (n * L.old.joint + L.old.last + St.nS * L.old.stick + L.old.rock)); mk('mrk', E.mrkWords * 4); put('rst', St.pos); // build 190: mrk holds the marks, then each part's count of builds (frame.wgsl's cntAt), then (build 192) each square's paper flag (poffAt). The step before, then the last slot's time and kind, then each stick's glue flow and its flow a slot before (build 121, shared/layout.js's old), each stick's breaks (spec 5.2) and each paper square's peeled edges, the rest places
    const nF = St.flap ? St.flap.n : 0, At = sqrAt(St), sqr = new Uint32Array(Math.max(4, (At.rows + nF) * 4)), sqf = new Float32Array(sqr.buffer); // a paper square: its corners, its edges' sticks, each edge's paper direction at rest and its face's side (6 vec4s).
    // Then the flaps (build 134): a word for each stick (frame.js's flapWord, 4 a vec4); the joints' gear words (build 176: proc/frame.js's gearKind, 2 bits a joint); and a vec4 for each spar: its crease's axis, and its surface with its rib (build 205)
    for (let s = 0; s < St.nQ; s++) { for (let c = 0; c < 8; c++) sqr[s * 24 + c] = St.sq[s * 8 + c]; for (let e = 0; e < 4; e++) for (let c = 0; c < 4; c++) sqf[s * 24 + 8 + e * 4 + c] = St.su[s * 16 + e * 4 + c]; }
    if (St.flapWord) sqr.set(St.flapWord, At.flaps * 4); for (let p = 0; p < St.nS + St.nQ; p++) sqr[At.flaps * 4 + p] |= St.num[p] << 16; // build 253: and in each word's upper half the number that the part rolls its glue's dice with (proc/frame.js's num), a word for each square too
    if (St.gearKind) for (let j = 0; j < n; j++) sqr[At.gear * 4 + (j >> 4)] |= St.gearKind[j] << (2 * (j & 15));
    for (let f = 0; f < nF; f++) { const o = (At.rows + f) * 4; sqf[o] = St.flap.axis[f][0]; sqf[o + 1] = St.flap.axis[f][1]; sqf[o + 2] = St.flap.axis[f][2]; sqr[o + 3] = St.flap.g[f] | ((St.flap.rib[f] + 64) << 3); }
    put('sqr', sqr);
    E.buf.wld = dev.createBuffer({ size: WSIZE, usage: U.UNIFORM | U.COPY_DST }); dev.queue.writeBuffer(E.buf.wld, 0, worldData(E.W));
    mk('wst', W && W.wood ? 4 * (WSW * WOODN + 4) : 16); mk('wod', W && W.wood ? 16 * (WOODL + 2 * WOODN) : 16); if (W && W.wood && W.wood.n > 0) setWood(E, W.wood.f, W.wood.n); // the wood near the plane's way: 16 bytes in a world with none
    const SW = sweepLanes(St, C); E.SW = SW;
    const lne3 = new Float32Array(nL * 12); for (let k = 0; k < nL; k++) for (let c = 0; c < 4; c++) lne3[k * 12 + c] = St.lne[k * 4 + c]; // 3 a link: the rest direction and stiffness, then a stick's glue for the step, or a tie's share of its square (glue0 writes them)
    for (let k = St.nS; k < nL; k++) lne3[k * 12 + 4] = 1; // each tie's whole share until the first glue0
    { const wg = FBF.weigh.joints(St), jm = new Float32Array(n + nL + St.nT + 1 + wg.length); jm.set(wg, n + nL + St.nT + 1); /* the places of the guns, and what each gun weighs (proc/weigh.js) */ jm[n + nL + St.nT] = St.nose ? St.nose.j : -1; for (let i = 0; i < n; i++) jm[i] = St.lump[i]; for (let k = 0; k < nL; k++) jm[n + k] = St.mshare[k]; jm.set(St.acrossM, n + nL); put('jms', jm); } // build 170: each joint's own weights, then each link's share of its mass (masJ). Build 221: then, for each paper tie, half the mass of a stick across on its length. Build 241: at the end the joint that takes easy mode's weight (-1: none)
    put('lnk', St.lnk); put('lne', lne3); put('inc', St.inc); E.LL.at = SW.tab.length / 256; { const w = new Uint32Array(SW.tab.length + E.LL.tab.length); w.set(SW.tab, 0); w.set(E.LL.tab, SW.tab.length); put('swl', w); } E.buf.lnw = E.buf.lne; // lnw: the same buffer, for glue0 to write
    put('blt', B.tab); mk('blm', (B.mat.size + 1) * 16); /* (one more, build 385: spare's word) */ // build 227: the blocks' tables, and their numbers (no part of the state: each round makes them anew)
    mk('pcf', (12 * n + 2 * St.nL) * 16); // build 187: the end's rigid correction by piece (frame.wgsl's pfS): not a part of the state
    mk('part', Math.max(512, 256 + 5 * Math.ceil(n / 64), 4 * Math.ceil(Math.max(n, St.nL) / 64)) * 16); mk('ctl', CTL); mk('sum', L.sumSlots * L.sum * 4); // build 181: part holds sum1's five partials a workgroup from vec4 256 on
    for (let i = 0; i < L.slots; i++) { E.slotF.push(new Float32Array(E.mirror, i * L.slot, L.step)); E.slotU.push(new Uint32Array(E.mirror, i * L.slot, L.step)); } // views of the CPU copy of the step inputs, made once
    const SL = slotsOf(E), last = SL.length - 1; E.disp = table(E, SL[last]);
    // pipelines and bind groups. Build 157: the shader module, the bind group layouts and the pipelines hang on nothing of the frame (its sizes reach the kernels through the inputs), so
    // they belong to the device (gpu.kit), and each further engine on the device takes them as they are: the accept test's own engine, and the engine of another plane (proc/main.js's plant)
    const SB = L.step * 4, names = Object.keys(KERNELS); // SB: a step's inputs in bytes
    if (!gpu.kit || gpu.kit.dev !== dev) {
      const lay = {}, p = {}, kit = { dev: dev, mod: null, layouts: lay, p: p, made: false, wait: null }, like = gpu.like || null; // like (build 382; proc/proof.js): another step's kit, and the kernels that are the same there. This step takes those as they are
      for (const k of names) lay[k] = like && like.same.has(k) ? like.kit.layouts[k] : dev.createBindGroupLayout({ entries: binds(k) });
      const ask = async () => { const mod = kit.mod = dev.createShaderModule({ code: consts() + FBF.wgsl.frame }), stage = (k) => FREE[k] ? { module: mod, entryPoint: FREE[k], constants: { TOUCH: 0 } } : { module: mod, entryPoint: k };
        const made = await Promise.all(names.map((k) => (like && like.same.has(k) ? like.kit.p[k] : dev.createComputePipelineAsync({ layout: dev.createPipelineLayout({ bindGroupLayouts: [lay[k]] }), compute: stage(k) })))); names.forEach((k, i) => { p[k] = made[i]; }); kit.made = true; };
      // gpu.later (build 415): a promise. The engine stands at once, and its kernels are asked for only when the promise comes true. No step may be recorded until kit.made. The dart's page has it so (dartlab/page.js): its plane hangs in a tree for minutes, and these pipelines were most of the 27 s for which the splash stood at a build's first start on Tony's phone
      gpu.kit = kit; if (gpu.later) kit.wait = gpu.later.then(ask); else await ask();
    }
    const layouts = gpu.kit.layouts; E.mod = gpu.kit.mod; E.layouts = layouts; // build 195: the layouts on the engine too, for a study's pipeline (study)
    E.p = gpu.kit.p; E.kit = gpu.kit;
    E.group = (k, swap, disp) => dev.createBindGroup({ layout: layouts[k], entries: [{ binding: 0, resource: { buffer: E.buf.params, offset: 0, size: SB } }, { binding: 1, resource: { buffer: disp || E.disp, offset: 0, size: DSIZE } }, { binding: 32, resource: { buffer: E.buf.wld } }].concat(KERNELS[k].map((b) => ({ binding: BIND[b], resource: { buffer: E.buf[swap && swap[b] ? swap[b] : b] } }))) });
    E.names = names; bindAll(E);
    E.wooded = false; E.limb = [WOODN, -1]; listsOf(E, SL[last]); // the step's dispatches
    E.by = SL.map((S, c) => { if (c === last) return E; const Z = Object.create(E); Z.disp = table(E, S); Z.bg = {}; bindAll(Z); listsOf(Z, S); return Z; }); // build 253: and those for each smaller size of the plane (a step's word 127: recordSteps), with its own table and the bind groups that hold it
    E.whole = SL.map((S, c) => { if (E.B.packs[c] === E.B.packs[last]) return E; const Z = Object.create(E); listsOf(Z, Object.assign({}, SL[last], SL[last].packs[c])); return Z; }); // build 387: the whole frame's lists for a step of each size, with the packs of that size: the sums of the exact solve round by their order, and a step has to end the same to the last bit whether it is the first one of its size or not (a replay from a snapshot begins with such a step)
    load(E, St);
    return E;
  }
  const consts = () => airConsts() + webConsts() + turfConsts() + 'const PACK = ' + FBF.blocks.PACK + 'u; const DEEP = ' + FBF.blocks.DEEP + 'u;\n'; // the constants that come before the kernels' text
  async function study(E, k, consts) { // build 195: kernel k built with these pipeline constants (frame.wgsl's STUDY), for the accept test's profile alone
    const lay = E.layouts[k], entry = FREE[k] || k; return E.dev.createComputePipelineAsync({ layout: E.dev.createPipelineLayout({ bindGroupLayouts: [lay] }), compute: { module: E.mod, entryPoint: entry, constants: consts || (FREE[k] ? { TOUCH: 0 } : {}) } });
  }
  function bindAll(E) { // every bind group
    const group = (k, swap) => E.group(k, swap, E.disp);
    for (const k of E.names) E.bg[k] = [group(k), group(k)]; // two of each, so that no two dispatches in a row share one
    E.bg.fitStart = [group('fitA', { xc: 'pos' }), group('fitA', { xc: 'pos' })]; // the start's fit reads the places before the step
    E.bg.fitPStart = [group('fitP', { xc: 'pos' }), group('fitP', { xc: 'pos' })]; E.bg.fitCStart = [group('fitC', { xc: 'pos' }), group('fitC', { xc: 'pos' })]; // and so do the parts' fits and the joints' carries
  }
  function load(E, St) { // the frame's first state: at rest (each place's low part 0), unturned; the step before is the same place, still. Build 156: as home makes it, so with home's image (setHome), or whole
    const q = E.dev.queue, n = E.n, pos = new Float32Array(n * 8), old = new Float32Array(n * 12), trn = new Float32Array(n * 8), H = E.home; E.sized = -1; E.hung = [0, 0, 0, 0, 0]; // (nose, build 241: easy mode's weight in the nose as the newest recorded step has it, kg. A snapshot's way back sets it: proc/main.js)
    for (let i = 0; i < n; i++) { for (let c = 0; c < 4; c++) pos[i * 8 + c] = St.pos[i * 4 + c]; for (let c = 0; c < 3; c++) old[i * 12 + c] = St.pos[i * 4 + c]; trn[i * 8 + 3] = 1; }
    if (H && H.m) for (let i = 0; i < n; i++) pos[i * 8 + 3] = 1 / H.m[i]; // build 170: each joint's mass from the parts that home's image holds (proc/grown.js's image, as masJ makes it)
    q.writeBuffer(E.buf.ctl, 18 * 16, new Float32Array(4)); q.writeBuffer(E.buf.pos, 0, pos); q.writeBuffer(E.buf.vel, 0, St.vel); q.writeBuffer(E.buf.old, 0, old); q.writeBuffer(E.buf.trn, 0, trn);
    const last = new Float32Array(L.old.last + E.nS * L.old.stick + L.old.rock); last[0] = 1 / FBF.TIME.rate; last[2] = 1; q.writeBuffer(E.buf.old, 4 * n * L.old.joint, last); const mk0 = new Uint32Array(E.mrkWords); if (H) { mk0.set(H.mrk); if (H.dress) mk0.set(H.dress, E.m + E.nS); /* (build 343: a plane that starts in feathers) */ } q.writeBuffer(E.buf.mrk, 0, mk0); // build 190: and no build counted yet. The last slot: a step of h, and the glue's flow is the bends now (at rest, so none kept yet); no marks, or the image's
    const La = H && E.Air ? H.La : null;
    if (E.Air) { q.writeBuffer(E.buf.asv, 0, La ? La.S : E.Air.inv); q.writeBuffer(E.buf.agr, 0, La ? La.agr : new Uint32Array(E.Air.N)); } q.writeBuffer(E.buf.agv, 0, new Uint32Array(E.agvBytes / 4)); // the solved form and each panel's place in it: home's image's, or the design's with every panel
    const pcs = new Uint32Array(E.pcsBytes / 4), pap = new Float32Array(E.papBytes / 4);
    if (H) { pcs.set(H.lab, 0); pcs.set(homeHeader(H), 3 * n); pcs.set(H.gone, 3 * n + 16 + Math.ceil(n / 64) + n); for (let s = 0; s < St.nQ; s++) if (H.mrk[E.nS + s] === 255) pap[s * 24 + 3] = 11; } // the image's pieces and gone joints (frame.wgsl's pcG), and no paper on a square that is not built (papS's kind 11)
    q.writeBuffer(E.buf.pcs, 0, pcs); // one piece (build 137)
    q.writeBuffer(E.buf.pap, 0, pap); // no flap (build 148)
  }
  const f32bits = (v) => new Uint32Array(new Float32Array([v]).buffer)[0];
  function homeHeader(H) { const h = new Uint32Array(16); h[0] = H.main; h[3] = f32bits(H.cnt[0]); h[4] = f32bits(H.cnt[1]); h[5] = f32bits(H.cnt[2]); h[6] = H.count; h[7] = H.gen || 0; return h; } // the pieces' header as home makes it (frame.wgsl's pieA): the plane, the marks' counts as the summary gives them (f32 bits), so no search starts at home, and the pieces
  function setMade(E, p, word) { E.dev.queue.writeBuffer(E.buf.mrk, 4 * (E.m + p), Uint32Array.of(word)); } // build 292: part p's count of builds, with what a square is made of (frame.wgsl's cntAt), from the next submit on
  function setHome(E, H) { // build 156: home's image from now on (frame.wgsl's hom, which pre, pieH and airH read in a step that takes the plane home): H, proc/grown.js's image with La, its lattice (proc/air.js's solved of
    // it); or none for the whole plane. amp takes the image's solved form. The state does not change: the next home, throw, set or load makes the image
    const n = E.n, m = E.m, N = E.Air ? E.Air.N : 0, u = new Uint32Array(Math.ceil(E.homWords / 4) * 4), q = E.dev.queue;
    if (H) { u.set(H.mrk, 0); u.set(H.lab, m); u.set(H.gone, m + n); u.set(homeHeader(H), m + 2 * n); if (N) u.set(H.La.agr, m + 2 * n + 16); }
    q.writeBuffer(E.buf.hom, 0, u);
    if (N) q.writeBuffer(E.buf.amp, 0, H ? H.La.S : E.Air.inv);
    E.home = H || null;
  }
  function writeInputs(E, first, count) { // send the inputs of steps first .. first + count - 1 from the CPU copy, as one or two writes
    if (count <= 0) return;
    const a = first % L.slots, k1 = Math.min(count, L.slots - a);
    E.dev.queue.writeBuffer(E.buf.params, a * L.slot, E.mirror, a * L.slot, k1 * L.slot);
    if (count > k1) E.dev.queue.writeBuffer(E.buf.params, 0, E.mirror, 0, (count - k1) * L.slot);
  }
  const PD = {}; // a pass with no timestamps
  function put(E, ps, d) { const bg = d.bg === E.last ? d.tw : d.bg; E.last = bg; E.dyn[1] = d.off; ps.setBindGroup(0, bg, E.dyn, 0, 2); ps.setPipeline(d.p || E.p[d.k]); ps.dispatchWorkgroups(d.g); }
  function recordSteps(E, enc, first, count, T) { // count steps in one compute pass, each its whole chain of dispatches and its summary; T: the pass descriptors that write the timestamps ({ both }), or null
    const ps = enc.beginComputePass(T ? T.both : PD); E.last = null;
    for (let s = first; s < first + count; s++) {
      E.dyn[0] = (s % L.slots) * L.slot; { const P = E.slotF[s % L.slots]; if (P[71] < -0.5) { // build 287: this step goes with the next one, as one slot of twice the time (proc/keeper.js's join)
        if (P[7] > 0.5 || P[27] > 0.5) { const z = P[127] % 16, Y = z < 0.5 || z !== E.sized ? E : E.by[z - 1]; for (let k = 0; k < Y.grw.length; k++) put(E, ps, Y.grw[k]); put(E, ps, Y.masJ); E.dispatches += Y.grw.length + 1; } continue; } } // build 288: a part that it builds or takes comes first, from its own input
      const air = E.airList.length > 0 && E.slotF[s % L.slots][1] > 0.5; // the step's input: 1 while the air acts
      const way = E.slotF[s % L.slots][71], calm = way > 0.5 && way < 1.5, kick = E.slotF[s % L.slots][11] > 0.5; if (kick) put(E, ps, E.list[0]); // pre, in a step with a kick, a throw, a set or the way home (build 253: in no other). Build 362: a shot's kick in free flight too (proc/keeper.js's calm). Build 244: the step's input: 1, it flies free (build 247: its own short list), 2 (build 247): it rolls or rests with one round of the solve (proc/keeper.js's calm), 3 (build 385): all of the solve, of which the step itself leaves out the first sweep and the second round while nothing touches (frame.wgsl's spare)
      const home = E.slotF[s % L.slots][11] > 1.5; // the step's input: home, or a throw or a set, which go home first (frame.wgsl's pre). So the solved form is home's again (build 136), and the plane is one piece (build 137)
      const size = E.slotF[s % L.slots][127] % 16, Z = home || size < 0.5 ? E : size !== E.sized ? E.whole[size - 1] : E.by[size - 1]; E.sized = home ? -1 : size; // build 253: the step's input: the size of the plane plus 1 (proc/stands.js's word; 0: none given), and its lists. The first step of a size works on the whole frame once more, so the numbers of all that is not built are as such a step leaves them (zeros), and so does each step that goes home, and the one after it
      if (home) { if (E.airHome) put(E, ps, E.airHome); put(E, ps, E.pieHome); }
      const rock = home || E.slotF[s % L.slots][117] % 2 > 0.5; // build 243: a stone of the raven is in play (the way home takes them away)
      const cut = E.slotF[s % L.slots][38] > 0.5; // the step's input: a cut (build 141). Its marks stand before the air and the step's glue read them
      if (cut) put(E, ps, Z.cutS);
      const lv = E.slotF[s % L.slots][2], leave = lv > 0.5 && lv < E.n + 0.5; // the step's input: a leave that names a joint's number, so a piece (build 152; a paper square's number lies past the joints, and papS takes it). The part is gone before the step's first slot
      if (leave) put(E, ps, Z.pieLv);
      const build = E.slotF[s % L.slots][7] > 0.5 || E.slotF[s % L.slots][27] > 0.5; // the step's input: a join (build 154) or a take (build 158), after a leave of the same step and before the air and the step's glue read the marks
      if (build) for (let k = 0; k < Z.grw.length; k++) put(E, ps, Z.grw[k]);
      const rig = E.slotF[s % L.slots][80] > 0, webs = air && (rig || E.rig || E.slotF[s % L.slots][91] > 0.5); E.rig = rig;
      const Fs = E.slotF[s % L.slots], load = !FBF.weigh.same(Fs, E.hung); E.hung = FBF.weigh.read(Fs); // the guns that stand, or the water in the paper, are others than in the step before
      if (home || leave || build || load) put(E, ps, Z.masJ); // build 170: the masses of the parts that are there, before the air and the step read them
      const lift = air && E.slotF[s % L.slots][47] !== 0, haul = lift && rig, reel = haul || (air && E.slotF[s % L.slots][91] > 0.5), web = air && E.slotF[s % L.slots][68] > 0, grip = air && (E.slotF[s % L.slots][92] > 0 || E.slotF[s % L.slots][100] > 0); // (build 237: grip, a bird holds on) the step's input: the float (build 213), the spider's webs (build 218), the crane's string (build 214)
      if (air) for (let k = 0; k < Z.airList.length; k++) put(E, ps, Z.airList[k]);
      if (haul) for (let k = 0; k < Z.airHaul.length; k++) put(E, ps, Z.airHaul[k]);
      if (lift) put(E, ps, Z.airLift);
      if (web) put(E, ps, Z.airWeb);
      if (grip) put(E, ps, Z.airGrip);
      if (webs) put(E, ps, Z.webS); // build 231: while she works on a chunk each damaged stick of it gets a web, before the step's glue reads the marks. Build 239: in each step in which the float carries the plane, and once more after it, so no stick stays free. After the air, which takes the marks as the last step left them (test/cpu_step.js's putWebs)
      const one = way > 1.5 && way < 2.5; if (calm) for (let k = 0; k < Z.calm.length; k++) { if (E.wooded && k === Z.calmWood) { put(E, ps, Z.woods[0]); put(E, ps, Z.woods[1]); } if (rock && k === Z.calmRock) put(E, ps, Z.rockS); if (reel && k === Z.calmOffs) put(E, ps, Z.airTurn); put(E, ps, Z.calm[k]); }
      else for (let k = 1; k < Z.perStep; k++) { if (one) { if (k === Z.preAt) k = Z.preTo; if (k === Z.moreAt) k = Z.moreTo; if (k === Z.rigidAt) k = Z.rigidTo; } if (reel && k === Z.offsAt) put(E, ps, Z.airTurn); if (rock && k === Z.papAt) put(E, ps, Z.rockS); if (E.wooded && k === Z.woodAt) { put(E, ps, Z.woods[0]); put(E, ps, Z.woods[1]); } put(E, ps, Z.list[k]); }
      for (let k = 0; k < Z.pieList.length; k++) put(E, ps, Z.pieList[k]); // the pieces, after the step's summary
      E.dispatches += (calm ? Z.calm.length + Z.pieList.length + (kick ? 1 : 0) : Z.everyStep - (kick ? 0 : 1) - (one ? Z.preTo - Z.preAt + Z.moreTo - Z.moreAt + Z.rigidTo - Z.rigidAt : 0)) + (air ? Z.airList.length : 0) + (lift ? 1 : 0) + (haul ? Z.airHaul.length : 0) + (reel ? 1 : 0) + (web ? 1 : 0) + (grip ? 1 : 0) + (rock ? 1 : 0) + (E.wooded ? 2 : 0) + (home ? (E.airHome ? 2 : 1) : 0) + (cut ? 1 : 0) + (webs ? 1 : 0) + (leave ? 1 : 0) + (build ? Z.grw.length : 0) + (home || leave || build || load ? 1 : 0);
    }
    ps.end();
  }
  function recordList(E, enc, s, list, reps, own, T) { // tests only: reps runs of some of a step's dispatches for step s, in one pass (own: a pass each, build 98's way); T: timestamps at the first and the last pass
    E.dyn[0] = (s % L.slots) * L.slot;
    if (!own) { const ps = enc.beginComputePass(T ? T.both : PD); E.last = null; for (let r = 0; r < reps; r++) for (const d of list) put(E, ps, d); ps.end(); return; }
    const total = reps * list.length; let i = 0;
    for (let r = 0; r < reps; r++) for (const d of list) { const ps = enc.beginComputePass(!T ? PD : total === 1 ? T.both : i === 0 ? T.first : i === total - 1 ? T.last : PD); E.last = null; put(E, ps, d); ps.end(); i++; }
  }
  function recordSummary(E, enc, step) { // the summary of the state as it stands, into the slot of this step (used for step 0)
    E.dyn[0] = (step % L.slots) * L.slot;
    const ps = enc.beginComputePass(PD); E.last = null;
    for (let k = 0; k < E.sumList.length; k++) put(E, ps, E.sumList[k]);
    ps.end();
  }
  function restoreSummary(E, s, f32, off) { E.dev.queue.writeBuffer(E.buf.sum, (s % L.sumSlots) * L.sum * 4, f32, off, L.sum); } // build 182: step s's summary back into the GPU's ring (a snapshot's newest), where the next step's sum1 reads the slot before's balance point
  function copySummaries(E, enc, first, count, dst, dstOff) { // the summaries of steps first .. first + count - 1, in order, to dst
    const sz = L.sum * 4;
    let s = first, o = dstOff;
    while (s < first + count) {
      const a = s % L.sumSlots, run = Math.min(first + count - s, L.sumSlots - a);
      enc.copyBufferToBuffer(E.buf.sum, a * sz, dst, o, run * sz);
      s += run; o += run * sz;
    }
  }
  const STATE = ['pos', 'vel', 'old', 'trn', 'mrk', 'agr', 'asv', 'pcs', 'agv', 'pap'], SIZE = (E, k) => (k === 'mrk' ? E.mrkWords * 4 : k === 'agr' ? E.agrBytes : k === 'asv' ? E.asvBytes : k === 'pcs' ? E.pcsBytes : k === 'agv' ? E.agvBytes : k === 'pap' ? E.papBytes : k === 'old' ? 4 * (E.n * L.old.joint + L.old.last + E.nS * L.old.stick + L.old.rock) : E.n * { pos: 32, vel: 16, trn: 32 }[k]); // agr and asv (build 240): each panel's place in the lattice's solved form, and the form (up to build 239 the order in which the panels had left it, which made it again); pcs (build 137): the pieces, and a search that runs
  function airAt(St) { return (9 * St.n + 4 + 3 * St.nS) * 16; } // build 230: the byte at which yb holds the joints' air, 3 vec4s a joint (frame.wgsl's yair), for the accept test's reads. Build 227 moved it, and the test's own copy of the number read the wrong place
  function airConsts() { const P = FBF.PHYS.plate, f = (v) => { const t = String(Math.fround(v)); return /[.e]/.test(t) ? t : t + '.0'; }; return 'const STALL_BASE: f32 = ' + f(P.stallBase * FBF.D2R) + '; const STALL_LOW: f32 = ' + f(P.stallLowAR * FBF.D2R) + '; const STALL_SCALE: f32 = ' + f(P.stallARScale) + ';\n'; } // build 240: PHYS.plate's stall onset, ahead of frame.wgsl's text (airM)
  function webConsts() { const W = FBF.PHYS.spider.web, f = (v) => { const t = String(v); return /[.e]/.test(t) ? t : t + '.0'; }; return FBF.weigh.consts() + ' const WEB_PULL: f32 = ' + f(W.pull) + '; const WEB_SIDE: f32 = ' + f(W.side) + '; const WEB_STIFF: f32 = ' + f(W.stiff) + '; const WEB_NEAR: f32 = ' + f(W.near) + '; const WEB_LEAST: f32 = ' + f(W.least) + '; const WEB_MOST: f32 = ' + f(W.most) + '; const WEB_REACH: f32 = ' + f(W.reach) + '; const WEB_TURN: f32 = ' + f(W.turn) + '; const WEB_SWING: f32 = ' + f(W.swing) + '; const WEB_SKEW: f32 = ' + f(W.skew) + '; const WEB_FOLD: f32 = ' + f(W.fold) + '; const WEB_WEAK: f32 = ' + f(W.weak) + '; const WEB_CALM: f32 = ' + f(W.calm) + '; const WEB_CLOSE: f32 = ' + f(W.close) + '; const WEB_BENT: f32 = ' + f(W.bent) + '; const WEB_ARM: f32 = ' + f(FBF.PHYS.build.stick.width) + ';\n'; } // build 231: PHYS.spider.web's numbers, ahead of frame.wgsl's text
  function turfConsts() { const T = FBF.PHYS.build.turf, f = (v) => { const t = String(v); return /[.e]/.test(t) ? t : t + '.0'; }; return 'const TURF_TOP: f32 = ' + f(T.top) + '; const TURF_SOIL: f32 = ' + f(T.soil) + '; const TURF_K: f32 = ' + f(T.k) + '; const TURF_D0: f32 = ' + f(T.d0) + '; const TURF_BACK: f32 = ' + f(T.back) + ';\n'; } // build 284: PHYS.build.turf's numbers, ahead of frame.wgsl's text (turfAt)
  function stateSize(E) { let s = 0; for (const k of STATE) s += SIZE(E, k); return s; }
  function stateAt(E, key) { let s = 0; for (const k of STATE) { if (k === key) return s; s += SIZE(E, k); } return -1; } // where a buffer's part starts in the state a snapshot keeps (bytes) // what a snapshot keeps from the GPU: places (high, low), velocities, the step before and the last slot, the turns and their last steps, the marks
  function copyState(E, enc, dst, off) { let o = off; for (const k of STATE) { enc.copyBufferToBuffer(E.buf[k], 0, dst, o, SIZE(E, k)); o += SIZE(E, k); } }
  function restoreState(E, bytes, off) { E.rig = true; E.sized = -1; let o = off; for (const k of STATE) { E.dev.queue.writeBuffer(E.buf[k], 0, bytes, o, SIZE(E, k)); o += SIZE(E, k); } }
  function destroy(E) { for (const k in E.buf) E.buf[k].destroy(); for (const Z of E.by) Z.disp.destroy(); }
  return { linkLanes: linkLanes, airLanes: airLanes, CTL: CTL, airAt: airAt, study: study, sqrAt: sqrAt, setMesh: setMesh, setCaps: setCaps, setWood: setWood, setLimb: setLimb, sendLimbs: sendLimbs, WOODN: WOODN, WSW: WSW, create: create, load: load, setHome: setHome, setMade: setMade, writeInputs: writeInputs, recordSteps: recordSteps, recordList: recordList, recordSummary: recordSummary, copySummaries: copySummaries, restoreSummary: restoreSummary, copyState: copyState, restoreState: restoreState, stateSize: stateSize, stateAt: stateAt, destroy: destroy, KERNELS: KERNELS, FREE: FREE, consts: consts, binds: binds };
})();
