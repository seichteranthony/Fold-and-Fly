// The particle engine (M1): the frame's state lives here on the GPU, and a step runs as a chain of dispatches (particle/frame.wgsl).
// All the steps of a frame go in one compute pass. Each kernel has two bind groups with only the buffers it uses, and no two
// dispatches in a row share a bind group: a dispatch takes its kernel's second group when the dispatch before it used the first
// (the sweep's colors, the cell tree's depths, and the tests' repeats). On the S20 Ultra's GPU, one bind group kept across dispatches read stale data (build 97), and this way
// stayed right (build 98). A pass for each dispatch, build 98's rule, cost about 36 ms a step at build 99. The CPU sends each
// step's small inputs and gets back each step's summary. The renderer draws from the same buffers (Tony's call 1A).
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.engine = (function () {
  'use strict';
  const L = FBF.LAYOUT, SV = FBF.SOLVE, DSLOT = 256, DSIZE = 192; // DSIZE: frame.wgsl's Disp, 12 vec4s (build 175: its k holds 9 kinds, so 3 vec4s)
  const BIND = { pos: 2, vel: 3, old: 4, trn: 5, yb: 6, qy: 7, xc: 8, qc: 9, grd: 10, dz: 11, lnk: 12, lne: 13, inc: 14, swl: 15, tnode: 16, tc0: 17, tent: 18, nodeq: 19, jleaf: 20, p0r: 21, p0rv: 22, p0t: 23, p0tv: 24, lvi: 25, lvv: 26, lvx: 27, part: 28, ctl: 29, sum: 30, lnw: 31, mrk: 33, sqr: 34, rst: 35, ast: 36, amx: 37, adn: 38, amw: 39, ael: 40, amp: 41, pcs: 42, agr: 43, agw: 44, agv: 45, pap: 46, hom: 47, jms: 48, pcf: 49 }; // 32: the world (a uniform); 36 to 38: the air (build 131); 39 to 41: the solved form as lost paper changes it (build 136); 42: the pieces (build 137); 46: the paper's flaps (build 148); 49: the end's rigid correction by piece (build 187)
  const READ = new Set(['jms', 'hom', 'ast', 'amx', 'amp', 'agr', 'rst', 'sqr', 'lnk', 'lne', 'inc', 'swl', 'tnode', 'tc0', 'tent', 'jleaf', 'p0r', 'p0rv', 'p0t', 'p0tv', 'lvi', 'lvv']); // declared read-only in the shader
  const LV = ['lvi', 'lvv', 'lvx', 'yb']; // the cycle's kernels: the levels, and the header's count of the batch's vectors
  const CTL = 18 * 16; // the bytes of ctl (build 208: 18 vec4s; the last two hold the start's sums and point of what broke off)
  const KERNELS = { // each kernel's buffers
    pre: ['vel', 'pos', 'old', 'trn', 'mrk', 'rst', 'hom'], touchJ: ['pos', 'vel', 'yb', 'trn', 'sqr', 'xc'], touchS: ['pos', 'vel', 'lnk', 'yb', 'mrk', 'xc'], tdecide: ['pos', 'vel', 'old', 'lnk', 'yb', 'sum', 'pcs', 'jleaf'], // (build 208: tdecide and turns read the pieces: 8 buffers each, all that a kernel may bind)
   
    hist: ['pos', 'vel', 'old', 'trn', 'yb'], glue0: ['pos', 'old', 'trn', 'lnk', 'lnw', 'yb', 'mrk', 'sqr'], predict: ['pos', 'vel', 'old', 'trn', 'yb', 'qy', 'pcs'], fitA: ['yb', 'xc', 'part', 'pcs'], fitB: ['part', 'yb', 'ctl', 'pcs'], fitP: ['pcs', 'yb', 'xc'], fitC: ['pcs', 'yb', 'xc'], rstop: ['pos', 'yb', 'lnk', 'ctl', 'pcs'], // fitP, fitC (build 138): each part's own fit, and each joint's own carry
    startG: ['pos', 'trn', 'yb', 'qy', 'ctl', 'lnk', 'lne', 'part'], pick: ['part', 'ctl'], startW: ['pos', 'trn', 'yb', 'qy', 'ctl', 'xc', 'qc'], // pick (build 187): the end's rigid correction picks in pickP
    sweep: ['xc', 'qc', 'yb', 'lnk', 'lne', 'inc', 'swl', 'pos'], grad: ['xc', 'qc', 'yb', 'lnk', 'lne', 'inc', 'grd', 'pos'], wtan: ['xc', 'pos', 'yb', 'lnk'], turns: ['xc', 'qc', 'tnode', 'tc0', 'tent', 'nodeq', 'pcs', 'jleaf'], // wtan (build 185): the coarse correction's friction rows
    restrict0: ['grd', 'nodeq', 'jleaf', 'p0t', 'p0tv', 'lvx', 'pcs'], wcol: ['yb', 'lnk', 'nodeq', 'jleaf', 'p0r', 'p0rv', 'lvx'], ljac0: LV, lres: LV, lrest: LV, lprol: LV, ljac1: LV, // (build 166: restrict0 reads pcs, for the joints that are not in the step)
    wgram: ['lvx', 'part', 'yb'], wsolve: ['part', 'yb'], wcomb: ['lvx', 'part', 'yb'], prolong0: ['lvx', 'p0r', 'p0rv', 'nodeq', 'jleaf', 'dz', 'pcs'],
    lineW: ['xc', 'qc', 'dz', 'ctl', 'pcf', 'pcs', 'yb'], rsum: ['xc', 'grd', 'pcs', 'pcf', 'yb'], rsolve: ['pcf', 'ctl', 'xc', 'pos', 'yb', 'lnk', 'pcs'], rdz: ['xc', 'dz', 'pcs', 'pcf', 'yb'], lineP: ['xc', 'qc', 'dz', 'yb', 'lnk', 'lne', 'pos', 'pcf'], pickP: ['pcf', 'pcs', 'lnk', 'ctl', 'yb'], commit: ['pos', 'vel', 'old', 'trn', 'xc', 'qc', 'ctl', 'yb'], // rsum, rsolve, rdz (build 183): the end's rigid correction
    marks: ['pos', 'trn', 'lnk', 'lne', 'mrk', 'yb', 'old', 'sqr'], offs: ['pcs', 'pos', 'trn', 'lnk', 'lne', 'mrk', 'sqr'], // offs (build 189): the sticks that stand too far off their design to glue, after marks
    press: ['pos', 'vel', 'old', 'lnk', 'yb'], over: ['vel', 'sqr', 'mrk', 'pcs', 'yb', 'sum', 'pos', 'lnk'], // over (build 190): overspeed, one workgroup after press. Build 192: the paper's flags, and their count in the summary's word 35. Build 221: the flag of a square out of its shape (pos, lnk)
    papS: ['pos', 'old', 'trn', 'lnk', 'mrk', 'sqr', 'pcs', 'pap'], // papS (build 148): the paper's flaps, after the slot's end. Its 8 buffers are all that a kernel may bind
    sum1: ['pos', 'vel', 'trn', 'part', 'mrk', 'pcs', 'sum', 'lnk'], sum2: ['part', 'sum', 'yb', 'adn'],
    airA: ['pos', 'vel', 'rst', 'part', 'pcs'], airB: ['part', 'adn', 'vel', 'pcs'], airM: ['agr', 'pcs', 'pos', 'vel', 'rst', 'adn'], airP: ['pos', 'vel', 'ast', 'adn', 'mrk', 'sqr', 'pcs', 'agr'], airW: ['adn', 'ast', 'pcs', 'pos', 'agr'], airN: ['adn', 'ast', 'agr', 'agv'], airG: ['amx', 'ast', 'adn', 'agv'], airV: ['adn', 'ast', 'agr'], airK: ['amx', 'ast', 'adn', 'agr'], airF: ['ast', 'adn', 'amx', 'agr'], airJ: ['pos', 'vel', 'mrk', 'ast', 'adn', 'yb', 'sqr', 'trn'], airR: ['mrk', 'ast', 'yb', 'trn'], airL: ['pos', 'pcs', 'adn', 'yb', 'rst', 'vel'], webT: ['pcs', 'inc', 'mrk', 'trn', 'adn', 'lne', 'lnk'], webJ: ['pos', 'pcs', 'adn', 'yb', 'rst'], // the air (build 131), in a step whose input says it acts; airM (build 145): each other body's own frame; airW, airN and airV (build 146): the flow between the bodies
    airQ: ['adn', 'ael'], airX: ['amx', 'adn'], airY: ['amw', 'adn', 'ael'], airH: ['amw', 'amp', 'ael', 'agw', 'hom'], // lost paper leaves the lattice (build 136): the panel that leaves the solved form in a step, its column and row, the solved form without it; and the design's solved form again at home
    cutS: ['lnk', 'rst', 'mrk', 'pcs'], // the double tap's cut (build 141): in a step whose input says so
    pieL: ['pcs', 'pos', 'vel', 'old', 'trn', 'lnk', 'mrk'], // a part's leave (build 152): in a step whose input names a piece. predict reads the pieces from this build on: a gone joint is held
    grwA: ['pcs', 'pos', 'vel', 'old', 'trn', 'lnk', 'rst', 'sqr'], // (build 168: sqr, for a flap spar's flap word and row in its join)
    grwS: ['pcs', 'lnk', 'mrk', 'old', 'sqr', 'pap'], grwB: ['pcs', 'pos', 'vel', 'old', 'trn', 'lnk', 'mrk', 'inc'], masJ: ['pos', 'mrk', 'inc', 'jms'], // masJ (build 170): each joint's mass from its built parts, in a step that goes home, leaves, builds or takes
    pieG: ['pcs', 'pos', 'vel', 'old', 'trn', 'mrk', 'inc'], // pieG (build 158): at a search's end, a joint with no built stick goes // the join (builds 154 and 155): in a step whose input names a part, that stick or paper square is built
    pieA: ['pcs', 'sum'], pieI: ['pcs', 'inc', 'lnk', 'mrk', 'sqr'], pieJ: ['pcs', 'inc', 'lnk', 'mrk', 'sqr'], pieD: ['pcs'], pieM: ['pcs', 'pos'], pieE: ['pcs'], pieH: ['pcs', 'hom'] // the pieces (build 137): a search's start, its rounds, its end (the pieces, their masses, the plane); and one piece again at home
  };
  const FREE = { sweepF: 'sweep', gradF: 'grad', startGF: 'startG', linePF: 'lineP' }; // the same entry point built with TOUCH false: no contact code, for the slots without contacts (frame.wgsl)
  for (const k in FREE) KERNELS[k] = KERNELS[FREE[k]];
  const MESHV = 1057; // build 198: the ground mesh's heights in the world's uniform, 4 a vec4: (64 + 1)^2 corners (proc/world.js's MESH; frame.wgsl's MESHV)
  const WSIZE = 400 + 16 * MESHV; // the world's uniform: 8 capsules, then the ground and the stiffnesses, the margin and the speeds, the counts, the breaks and the paper's peel, the glue's grip, the paper's own numbers (build 148), the push at which a stick snaps (build 186), the ground's mesh (build 198)
  function sqrAt(St) { const f = St.nQ * 6, g = f + Math.ceil(St.nS / 4); return { flaps: f, gear: g, rows: g + Math.ceil(St.n / 64) }; } // build 176: sqr's parts in vec4s (frame.wgsl's flapWord, gearOf, flapRow): the squares, the sticks' flap words, the joints' gear words, the spars' rows
  function worldData(W) { // the world's uniform from test/cpu_step.js's world() numbers (W null: no world, the frame alone)
    const f = new Float32Array(WSIZE / 4), u = new Uint32Array(f.buffer), T = SV.touch;
    f[67] = FBF.PHYS.course.friction; f[68] = T.margin; f[69] = T.slide; f[70] = FBF.PHYS.course.stopSpeed; f[71] = T.fine; u[74] = T.cap;
    const C = FBF.PHYS.build; f[76] = 2 * C.glue.strength * C.glue.t / (C.glue.E * C.stick.width); f[77] = C.rupture * Math.pow(C.stick.width, 3) / 6; f[78] = C.glue.scatter; f[79] = FBF.frame.peel; // the glue's break bend (its strength's moment over its stiffness), the wood's moment at break, the glue's scatter, the paper's peel energy
    f[81] = C.glue.tack; f[82] = C.glue.fade; f[83] = C.glue.t; // a broken end's tack, its fade and its rise over the glue's thickness (build 128)
    f[84] = C.paper; f[85] = C.stick.width; // build 148, the paper's flaps: the paper's mass per area, and a stick's width (the sheet's stop on its own body)
    f[86] = FBF.PHYS.course.wheel; // build 176: a wheel's rolling friction (frame.wgsl's touchJ)
    f[88] = C.pushSnap; // build 186: the push along its length at which a stick or a wire snaps (frame.wgsl's marks)
    f[89] = C.overspeed.speed; f[90] = Math.round(1e6 / C.overspeed.cap); f[91] = FBF.PHYS.spider.fit.bend; f[99] = FBF.PHYS.spider.fit.gap; // (build 205: a new stick's fit, frame.wgsl's offs)
    // build 190: overspeed's speed (m/s) and its charge's full time (us; frame.wgsl's over)
    f[39] = C.across; // build 221: the part of its shape at which a bare square needs a stick across (frame.wgsl's over)
    f[87] = C.glue.critShare; u[75] = Math.round(C.glue.crit * 65536); // build 182: a paper seam's critical fail (frame.wgsl's seamShare): its share of the glue's strength, and how many of 65536 rolls
    f[80] = C.glue.strength * C.stick.width * C.stick.width * (4 + C.glue.endGrain); // the glue's grip on a stick's end in pull: it wraps each end one stick width deep (Tony's call 1B at build 112), so it holds the four sides and the end grain (test/cpu_step.js's brkOf)
    if (!W) return f;
    if (W.caps.length > 8) throw new Error('the world has ' + W.caps.length + ' capsules, and the step holds 8');
    W.caps.forEach((c, i) => { f.set([c.a[0], c.a[1], c.a[2], c.r, c.b[0], c.b[1], c.b[2], 0], i * 8); });
    f[64] = W.ground; f[65] = W.kw; f[66] = W.kgd; f[67] = W.mu; f[86] = W.roll; u[72] = W.caps.length; u[73] = 1; f[7] = T.under; f[15] = W.leg; f[23] = W.legBack; f[31] = W.legRise; f[39] = C.across; // build 208: the first capsule's free word (frame.wgsl's World). Build 212: the next three's, a leg's stiffness, the speed at which it gives nothing back, and 1 / the time in which a new leg takes its whole share of the weight
    f[95] = W.wheel || 0; const M = W.mesh; // build 198: a wheel's radius (its rim touches), and the ground's mesh (frame.wgsl's meshPl)
    if (M) meshData(M, f, u);
    return f;
  }
  function meshData(M, f, u) { // build 198: the ground mesh's part of the world's uniform (frame.wgsl's m, mn and hm), at its floats 92 on. Build 199: mn.z, no ground outside it (the valley's)
    if ((M.N + 1) * (M.N + 1) > 4 * MESHV) throw new Error('the ground mesh has ' + M.N + ' cells a side, and the step holds 64');
    f[92] = M.x0; f[93] = M.y0; f[94] = M.dg; u[96] = M.N; u[97] = 1; u[98] = M.mode === 1 ? 1 : 0; f.set(M.h, 100);
  }
  const MD = new Float32Array(WSIZE / 4 - 92), MU = new Uint32Array(MD.buffer);
  const CD = new Float32Array(64), CU = new Uint32Array(1);
  function setCaps(E) { // build 202: the world's capsules again (the start's tree moves with the world's scale: proc/world.js's treeCaps), before the next submit's steps: floats 0 to 63, and their count (u32 72)
    const W = E.W; if (!W) return; if (W.caps.length > 8) throw new Error('the world has ' + W.caps.length + ' capsules, and the step holds 8');
    CD.fill(0); W.caps.forEach((c, i) => { CD.set([c.a[0], c.a[1], c.a[2], c.r, c.b[0], c.b[1], c.b[2], 0], i * 8); }); CD[7] = SV.touch.under; CD[15] = W.leg; CD[23] = W.legBack; CD[31] = W.legRise; CD[39] = FBF.PHYS.build.across; CU[0] = W.caps.length;
    E.dev.queue.writeBuffer(E.buf.wld, 0, CD); E.dev.queue.writeBuffer(E.buf.wld, 72 * 4, CU);
  }
  function setMesh(E, M) { // build 199: the ground mesh moves (proc/main.js's patch): its part of the world's uniform again, before the next submit's steps. The wheel's radius stays (float 95)
    MD[3] = E.W ? E.W.wheel || 0 : 0; // (the radius at 95)
    MD[0] = M.x0; MD[1] = M.y0; MD[2] = M.dg; MU[4] = M.N; MU[5] = 1; MU[6] = M.mode === 1 ? 1 : 0; MD[7] = FBF.PHYS.spider.fit.gap; MD.set(M.h, 8);
    E.dev.queue.writeBuffer(E.buf.wld, 92 * 4, MD);
  }
  function f32blocks(val, nb) { // f64 6 by 6 blocks (row by row) to f32 as [[A, B], [C, D]]: each 3 by 3 part's 9 numbers by columns, one part after the other (9 vec4s a block; build 196, from 12 with a vec4 a column).
    // Build 144: a block at a time (f32block), the same copies
    const out = new Float32Array(nb * 36);
    for (let b = 0; b < nb; b++) f32block(val, b * 36, out, b * 36);
    return out;
  }
  function f32block(v, i, o, j) { // one block: part (r0, c0) column c row r goes to o[j + part * 9 + c * 3 + r] from v[i + (r0 + r) * 6 + c0 + c] (build 196: 9 numbers a part)
    for (let part = 0; part < 4; part++) { const r0 = part < 2 ? 0 : 3, c0 = part % 2 === 0 ? 0 : 3, a = i + r0 * 6 + c0, q = j + part * 9; o[q] = v[a]; o[q + 1] = v[a + 6]; o[q + 2] = v[a + 12]; o[q + 3] = v[a + 1]; o[q + 4] = v[a + 7]; o[q + 5] = v[a + 13]; o[q + 6] = v[a + 2]; o[q + 7] = v[a + 8]; o[q + 8] = v[a + 14]; }
  }
  function csr(M) { const u = new Uint32Array(M.nr + 1 + M.col.length); u.set(M.ptr, 0); u.set(M.col, M.nr + 1); return u; } // rows, then columns
  function pack(St, Lv) { const g = packJob(St, Lv); for (;;) { const r = g.next(); if (r.done) return r.value; } } // the levels' data for the GPU at once
  function* packJob(St, Lv) { // the static data the step reads: links, colors, the cells' turn nodes, P0 and the levels. Build 144: a pause after each kind's blocks, so the game packs new levels a slice a frame (proc/lvjob.js)
    const Ls = Lv.Ls, P = { lvi: [], lvv: [], lvx: 0 }, lev = [];
    let iu = 0, iv = 0; const ip = (u) => { const o = iu; P.lvi.push(u); iu += u.length; return o; }, vp = (f, nb) => { const o = iv; P.lvv.push(f32blocks(f, nb)); iv += nb * 9; return o; }; // 9 vec4s a block (build 196)
    const xo = []; let xv = 0;
    for (let l = 1; l < Ls.length; l++) { const nc = Ls[l].A.nr; xo[l] = { rv: xv, x: xv + 2 * nc, res: xv + 4 * nc }; xv += 6 * nc; } // each level's rv, x and res: 2 vec4s a cell
    for (let l = 1; l < Ls.length - 1; l++) {
      const Lk = Ls[l], A = Lk.A, nr = A.nr, o = { nr: nr, next: Ls[l + 1].A.nr };
      const a = ip(csr(A)); o.Aptr = a; o.Acol = a + nr + 1; o.Ablk = vp(Lk.Ak[0].val, A.col.length); yield 'pack'; for (let k = 1; k < Lk.Ak.length; k++) { vp(Lk.Ak[k].val, A.col.length); yield 'pack'; } // each kind of slot's blocks in turn, on one pattern (proc/levels.js)
      o.Astep = A.col.length * 9; o.Dblk = vp(Lk.Dk[0], nr); for (let k = 1; k < Lk.Dk.length; k++) vp(Lk.Dk[k], nr); o.Dstep = nr * 9; // a kind's step in lvv (vec4s)
      const pt = ip(csr(Lk.PT)); o.PTptr = pt; o.PTcol = pt + Lk.PT.nr + 1; o.PTblk = vp(Lk.PT.val, Lk.PT.col.length);
      const pp = ip(csr(Lk.P)); o.Pptr = pp; o.Pcol = pp + nr + 1; o.Pblk = vp(Lk.P.val, Lk.P.col.length);
      lev[l] = o; yield 'pack';
    }
    const topL = Ls[Ls.length - 1], topN = topL.A.nr, topBlk = vp(topL.invk[0], topN); for (let k = 1; k < topL.invk.length; k++) vp(topL.invk[k], topN); // the top's inverses for each kind of slot: a block for each piece (the whole plane: one), 9 vec4s a block (build 196)
    return { lvi: P.lvi, lvv: P.lvv, lvxSize: xv, xo: xo, lev: lev, topBlk: topBlk, topN: topN, top: Ls.length - 1, p0r: csr(Ls[0].P), p0rv: f32blocks(Ls[0].P.val, Ls[0].P.col.length), p0t: csr(Ls[0].PT), p0tv: f32blocks(Ls[0].PT.val, Ls[0].PT.col.length) }; // build 144: lvi and lvv as their parts in order, written one after the other (levelData), with no copy into one array
  }
  function sweepLanes(St, C) { // the sweep's lanes: each color's joints, whole, packed into workgroups of 64 lanes, a lane a link (a joint with more links than 64 loops over them); a lane holds (joint, the joint's first lane, its lanes, 0)
    const inc = St.inc, wgs = [], first = [], count = [];
    for (let c = 0; c < C.n; c++) {
      first.push(wgs.length); let w = null, used = 64;
      for (let t = C.start[c]; t < C.start[c + 1]; t++) {
        const J = C.list[t], m = Math.max(1, Math.min(64, inc[J + 1] - inc[J]));
        if (used + m > 64) { w = new Uint32Array(256); for (let l = 0; l < 64; l++) w[l * 4] = 0xffffffff; wgs.push(w); used = 0; }
        for (let l = used; l < used + m; l++) { w[l * 4] = J; w[l * 4 + 1] = used; w[l * 4 + 2] = m; }
        used += m;
      }
      count.push(wgs.length - first[c]);
    }
    const tab = new Uint32Array(wgs.length * 256); wgs.forEach((w, i) => tab.set(w, i * 256));
    return { tab: tab, first: first, count: count };
  }
  const ROOM = 1.5, SPARE = 48; // the levels' buffers hold this much more than the design's levels need, and the dispatches' numbers this many more slots (build 140): levels made for a broken frame
  // have other sizes. Measured on the little box and the big daddy with 2% to 60% of the sticks snapped: at most 1.26 times the design's cells and 1.13 times its blocks (spec 5.7)
  function levelParts(Lv, Pk) { const T = Lv.turns; return { tnode: [T.info], tc0: [T.c0], tent: [T.ent], jleaf: [T.jlw], p0r: [Pk.p0r], p0rv: [Pk.p0rv], p0t: [Pk.p0t], p0tv: [Pk.p0tv], lvi: Pk.lvi, lvv: Pk.lvv }; } // the levels' data, by buffer
  function levelNeed(Lv, Pk) { const D = levelParts(Lv, Pk), need = { nodeq: Lv.turns.nn * 16, lvx: Pk.lvxSize * 16 * (1 + SV.touch.cap) }; for (const k in D) { need[k] = 0; for (const a of D[k]) need[k] += a.byteLength; } return need; } // each buffer's bytes (lvx: the cycle's vectors, the gradient's and then each contact's column)
  function levelData(E, Lv, Pk) { // the levels' data into the engine's buffers
    const D = levelParts(Lv, Pk);
    for (const k in D) { let o = 0; for (const a of D[k]) { if (a.byteLength > 0) E.dev.queue.writeBuffer(E.buf[k], o, a); o += a.byteLength; } } // each buffer's parts, one after the other
  }
  function setLevels(E, Lv, Pk) { // the engine takes other levels (build 140; proc/levels.js's make for the structure as it stands, or the design's again): their data, the dispatches' numbers and the step's
    // dispatches. No kernel changes. The steps recorded after this call run on them. Pk: their data for the GPU (packJob's, build 144), or none to pack them here. Build 144: a buffer that the levels
    // outgrow is made again at their need and ROOM more (and the dispatches' numbers at their slots and SPARE more), and every bind group again with it, so any structure's levels fit. Returns the bytes written
    Pk = Pk || pack(E.St, Lv); const SL = slotsOf(E, Lv, Pk), need = levelNeed(Lv, Pk), U = GPUBufferUsage; let grew = 0;
    for (const k in need) if (need[k] > E.room[k]) { E.room[k] = Math.ceil(ROOM * need[k] / 16) * 16; E.buf[k] = E.dev.createBuffer({ size: E.room[k], usage: U.STORAGE | U.COPY_DST | U.COPY_SRC }); grew++; } // the old buffer goes once no bind group and no step holds it
    if (SL.slots.length * DSLOT > E.dispBytes) { E.dispBytes = (SL.slots.length + SPARE) * DSLOT; E.buf.disp = E.dev.createBuffer({ size: E.dispBytes, usage: U.UNIFORM | U.COPY_DST }); grew++; }
    if (grew) { bindAll(E); E.grown += grew; }
    levelData(E, Lv, Pk);
    SL.slots.forEach((f, i) => E.dev.queue.writeBuffer(E.buf.disp, i * DSLOT, f));
    listsOf(E, SL.S, Lv, Pk); E.Lv = Lv; E.Pk = Pk;
    let bytes = SL.slots.length * DSLOT; for (const k in need) bytes += need[k]; return bytes;
  }
  function slotsOf(E, Lv, Pk) { // the dispatches' numbers for these levels: one 256-byte slot each, the frame's constants in every slot
    const St = E.St, Air = E.Air, n = E.n, nA = Lv.Ls[1].A.nr, T = Lv.turns, C = Lv.colors, SW = E.SW;
    const slots = [], slot = (a, b, u, v, w, k) => { const f = new Float32Array(64), q = new Uint32Array(f.buffer); f[0] = St.kg; f[1] = St.kt; f[2] = Lv.whisk; f[3] = FBF.PHYS.air.rho; f[4] = SV.lean; if (k) f.set(k, 32); f[5] = FBF.frame.loss.up; f[6] = FBF.PHYS.air.nu; f[7] = FBF.PHYS.plate.cn90; FBF.frame.loss.arms.forEach((r, i) => { f[44 + i] = r.tau; }); q[8] = n; q[9] = St.nS; q[10] = St.nL; q[11] = nA; for (const [o, x] of [[12, a], [16, b], [20, u], [24, v], [28, w]]) if (x) for (let k = 0; k < 4; k++) q[o + k] = x[k] || 0; slots.push(f); return (slots.length - 1) * DSLOT; };
    const S = { gen: slot(), startPick: slot([0, SV.start]), linePick: slot([1, SV.lineHalve + 1]), rigidPick: slot([2, SV.lineHalve + 1]), rigidW: slot([2]), gradC: slot([1]), color: [], depth: [], p0: slot([Pk.xo[1].rv, Pk.xo[1].x]), level: [], top: 0 };
    if (SV.halve > 4) throw new Error('the sweep tries at most 4 step lengths (one vec4), and FBF.SOLVE.halve is ' + SV.halve);
    for (let c = 0; c < C.n; c++) S.color.push({ off: slot([SW.first[c], SW.count[c], SV.halve]), n: SW.count[c] }); // a color's workgroups in the lane table
    for (let d = 0; d + 1 < T.levelStart.length; d++) S.depth.push({ off: slot([T.levelStart[d], T.levelStart[d + 1]]), n: T.levelStart[d + 1] - T.levelStart[d] });
    const LVS = Pk.lvxSize; // a vector's stride in lvx
    for (let l = 1; l < Pk.top; l++) { const o = Pk.lev[l], x = Pk.xo[l], x1 = Pk.xo[l + 1]; S.level[l] = { off: slot([o.nr, o.Aptr, o.Acol, o.Ablk], [o.Dblk, x.rv, x.x, x.res], [o.PTptr, o.PTcol, o.PTblk, x1.rv], [o.Pptr, o.Pcol, o.Pblk, x1.x], [o.next, LVS, o.Astep, o.Dstep], Lv.Ls[l].wk), nr: o.nr, next: o.next }; } // k: each kind's smoothing weight on the level
    S.top = slot([Pk.topN, 0, 0, 0], [Pk.topBlk, Pk.xo[Pk.top].rv, Pk.xo[Pk.top].x, Pk.xo[Pk.top].res], null, null, [0, LVS, 0, Pk.topN * 9], new Float32Array(Lv.hk.length).fill(1)); // the top, as a level for ljac0 (build 140): its cells (a piece each), each kind's inverses, and a weight of 1, so x = D^-1 rv is each piece's exact solve
    S.touch = [slot([0]), slot([1]), slot([2])]; S.decide = [slot([0]), slot([1]), slot([2])]; // build 180: 2, a round's search (the floor's reach)
    S.pie = [slot([n, 2 * n, 1]), slot([2 * n, n, 0]), slot([n, 2 * n, 0])]; // the pieces' rounds: from one set of labels to the other (where each starts in pcs), and 1 for a step's first round
    S.air = Air ? slot([Air.N, Air.nC, Air.off.P, Air.off.J], [Air.off.E, Air.off.C], [Air.off.T, Air.nP]) : S.gen; // build 156: u, the props' table in ast and their count (airJ) // the air's kernels: the panels, the covering squares, and where the tables start in ast
    if (Air) { S.airBack = slot([Air.N, Air.nC, Air.off.P, Air.off.J], [Air.off.E, Air.off.C, 1, 0]); E.back = { off: S.airBack, f: slots[slots.length - 1], u: new Uint32Array(slots[slots.length - 1].buffer) }; } // a snapshot's way back to its solved form (solvedFrom): airQ takes the panel whose place in the order is the slot's b.w
    S.wcol = slot([Pk.xo[1].rv, LVS, nA]); S.wgram = slot([Pk.xo[1].rv, Pk.xo[1].x, LVS, nA]); S.wcomb = slot([Pk.xo[1].x, LVS, nA]);
    return { S: S, slots: slots };
  }
  function listsOf(E, S, Lv, Pk) { // the step's dispatches in order, for these levels
    const St = E.St, Air = E.Air, n = E.n, nL = St.nL, nA = Lv.Ls[1].A.nr, cap = SV.touch.cap; E.list = []; E.airList = [];
    const gj = Math.ceil(n / 64), gl = Math.ceil(Math.max(n, nL) / 64), gs = Math.ceil(St.nS / 64), go = (k, off, groups, bg, fam) => E.list.push({ p: E.p[k], bg: E.bg[bg || k][0], tw: E.bg[bg || k][1], off: off, g: Math.max(1, groups), k: k, fam: fam || k });
    go('pre', S.gen, Math.ceil(Math.max(n, E.m) / 64), null, 'pre');
    for (let m = 0; m < 2; m++) { go('touchJ', S.touch[m], gj, null, 'touch'); go('touchS', S.touch[m], gs, null, 'touch'); go('tdecide', S.decide[m], 1, null, 'touch'); } // the step's move, then a substep's own
    go('hist', S.gen, gj, null, 'start'); // BDF2's restart after a substep, before anything reads the history
    go('glue0', S.gen, Math.ceil(nL / 64), null, 'start'); go('predict', S.gen, gj, null, 'start'); go('fitA', S.gen, gj, 'fitStart', 'start'); go('fitB', S.gen, 1, null, 'start'); go('fitP', S.gen, gj, 'fitPStart', 'start'); go('fitC', S.gen, gj, 'fitCStart', 'start'); go('rstop', S.gen, 1, null, 'start');
    go('startGF', S.startPick, gl, null, 'start'); go('startG', S.startPick, gl, null, 'start'); go('pick', S.startPick, 1, null, 'start'); go('startW', S.gen, gj, null, 'start'); // each pair (startGF, startG and the rest): the kernel without contact code, then with it, and the one for the other kind of slot returns at once
    const sweepAll = () => { S.color.forEach((c) => { if (c.n > 0) { go('sweepF', c.off, c.n, null, 'sweep'); go('sweep', c.off, c.n); } }); };
    for (let r = 0; r < SV.rounds; r++) {
      sweepAll();
      go('wtan', S.gen, 1, null, 'grad'); go('gradF', S.gen, gj, null, 'grad'); go('grad', S.gradC, gj); // build 185: the frictions' rows, then the round's gradient with the frictions that have none left out (gradC: D.a.x 1)
      S.depth.forEach((d) => go('turns', d.off, d.n)); // a workgroup a node
      go('restrict0', S.p0, Math.ceil(nA / 64), null, 'restrict'); go('wcol', S.wcol, cap, null, 'restrict');
      for (let l = 1; l < Pk.top; l++) { const v = S.level[l]; go('ljac0', v.off, Math.ceil(v.nr / 64), null, 'cycle'); go('lres', v.off, v.nr, null, 'cycle'); go('lrest', v.off, v.next, null, 'cycle'); } // lres, lrest, lprol: a workgroup a row; each on the slot's batch
      go('ljac0', S.top, Math.ceil(Pk.topN / 64), null, 'cycle'); // the top: each piece's own inverse (build 140; one cell for the whole plane, where ltop ran the same product)
      for (let l = Pk.top - 1; l >= 1; l--) { const v = S.level[l]; go('lprol', v.off, v.nr, null, 'cycle'); go('lres', v.off, v.nr, null, 'cycle'); go('ljac1', v.off, Math.ceil(v.nr / 64), null, 'cycle'); }
      go('wgram', S.wgram, cap * (cap + 1), null, 'cycle'); go('wsolve', S.gen, 1, null, 'cycle'); go('wcomb', S.wcomb, Math.ceil(nA / 64), null, 'cycle'); // wgram: every pair of the cap
      go('prolong0', S.p0, gj, null, 'prolong'); go('linePF', S.linePick, gl, null, 'line'); go('lineP', S.linePick, gl, null, 'line'); go('pickP', S.linePick, gj, null, 'line'); go('lineW', S.linePick, gj, null, 'line'); // build 188: each piece's own length of the coarse correction
      go('touchJ', S.touch[2], gj, null, 'touch'); go('touchS', S.touch[2], gs, null, 'touch'); go('tdecide', S.decide[2], 1, null, 'touch'); // build 180, the floor's reach: the contacts again after each round, on the slot's move and the solve's own move so far
    }
    sweepAll();
    go('grad', S.gen, gj, null, 'rigid'); go('rsum', S.gen, gj, null, 'rigid'); go('rsolve', S.gen, gj, null, 'rigid'); go('rdz', S.gen, gj, null, 'rigid'); go('lineP', S.rigidPick, gl, null, 'rigid'); go('pickP', S.rigidPick, gj, null, 'rigid'); go('lineW', S.rigidW, gj, null, 'rigid'); // build 188: rsum, rsolve and pickP a workgroup for 64 joints, each label of them in turn // build 183: the end's rigid correction (frame.wgsl's rsum), with contact code only: a slot that does not touch skips it
    go('fitA', S.gen, gj, null, 'end'); go('fitB', S.gen, 1, null, 'end'); go('fitP', S.gen, gj, null, 'end'); go('fitC', S.gen, gj, null, 'end'); go('commit', S.gen, gj, null, 'end'); go('marks', S.gen, Math.ceil(E.m / 64), null, 'end'); E.offsAt = E.list.length; go('offs', S.gen, gs, null, 'end'); go('press', S.gen, 1, null, 'end'); go('over', S.gen, 1, null, 'end'); // press after marks: the marks read the slot's moves. Build 190: overspeed after press, from the slot's last velocities
    go('papS', S.gen, Math.ceil((E.m - E.nS) / 64), null, 'end'); // build 148: the paper's flaps, from the slot's end and its marks. A thread a square
    E.nStep = E.list.length;
    go('sum1', S.gen, gj, null, 'summary'); go('sum2', S.gen, 1, null, 'summary');
    E.perStep = E.list.length;
    E.sumList = E.list.slice(E.nStep);
    { // the pieces (build 137), after each step's summary: a search's start, four rounds, and its end. With no search they return at once
      const all = E.list; E.list = [];
      go('pieA', S.gen, 1, null, 'pieces'); go('pieI', S.pie[0], gj, null, 'pieces'); go('pieI', S.pie[1], gj, null, 'pieces'); go('pieI', S.pie[2], gj, null, 'pieces'); go('pieJ', S.pie[1], gj, null, 'pieces');
      go('pieM', S.gen, gj, null, 'pieces'); go('pieD', S.gen, gj, null, 'pieces'); go('pieG', S.gen, gj, null, 'pieces'); go('pieE', S.gen, 1, null, 'pieces'); E.pieList = E.list; // build 143: pieM before pieD, while the joints hold their old pieces
      E.list = []; go('pieH', S.gen, gj, null, 'pieces'); E.pieHome = E.list[0]; // one piece again, in a step that takes the plane home
      E.list = []; go('cutS', S.gen, gs, null, 'cut'); E.cutS = E.list[0]; // the double tap's cut (build 141), in a step whose input says so
      E.list = []; go('pieL', S.gen, Math.max(gj, gs), null, 'leave'); E.pieLv = E.list[0]; // a part's leave (build 152), in a step whose input names a piece: a thread for each joint and for each stick
      E.list = []; go('masJ', S.gen, gj, null, 'mass'); E.masJ = E.list[0]; // build 170: each joint's mass from its built parts, in a step that goes home, leaves, builds or takes
      E.list = []; go('grwA', S.gen, gj, null, 'build'); go('grwS', S.gen, gs, null, 'build'); go('grwB', S.gen, gj, null, 'build'); E.grw = E.list; // the join (build 154), in a step whose input says so: the joints, then the sticks and the squares (fewer than the sticks), then the joints again
      E.list = all; E.everyStep = E.perStep + E.pieList.length; // the dispatches of a step with no air
    }
    if (Air) { // the air's chain: after pre and before the contacts' search, in each step whose input says the air acts (recordSteps). A step without it records none of them
      const all = E.list, gp = Math.ceil(Air.N / 64); E.list = E.airList;
      go('airA', S.air, gj, null, 'air'); go('airB', S.air, 1, null, 'air'); go('airM', S.air, gp, null, 'air'); go('airP', S.air, gp, null, 'air'); // airM (build 145): a thread for each group of the lattice other than its plane's
      go('airQ', S.air, 1, null, 'air'); go('airX', S.air, gp, null, 'air'); go('airY', S.air, gp, null, 'air'); // lost paper leaves the lattice (build 136): at most one panel a step, before the step's solve
      go('airW', S.air, gp, null, 'air'); go('airN', S.air, Air.N, null, 'air'); // build 146: the horseshoes in the world, and each right side with the other bodies' wash
      go('airG', S.air, Air.N, null, 'air'); go('airV', S.air, Air.N, null, 'air'); go('airK', S.air, Air.N, null, 'air'); go('airF', S.air, gp, null, 'air'); go('airJ', S.air, gj, null, 'air'); go('airR', S.air, 1, null, 'air'); // airR (build 168): the props' pull, one workgroup. airN and airV (build 146): a workgroup a panel, and airG and airK too from build 195
      E.list = []; go('airL', S.air, gj, null, 'air'); E.airLift = E.list[0]; // build 213: the float, after the air's chain, in a step whose input gives it a share of the weight
      E.list = []; go('webT', S.air, gj, null, 'air'); E.airTurn = E.list[0]; // build 218: the webs' turn of the loose joints, before the step's offs, in a step whose input has webs
      E.list = []; go('webJ', S.air, gj, null, 'air'); E.airWeb = E.list[0]; // build 214: the crane's string, after the float, in a step whose input has one
      E.list = []; go('airH', S.air, gp, null, 'air'); E.airHome = E.list[0]; // the design's solved form again, in a step that takes the plane home
      E.list = []; go('airQ', S.airBack, 1, null, 'air'); go('airX', S.airBack, gp, null, 'air'); go('airY', S.airBack, gp, null, 'air'); E.airBack = E.list;
      E.list = all;
    }  }
  async function create(gpu, St, Lv, W, Air) { // the engine for one frame: buffers, pipelines, bind groups, and the step's dispatches; W: the world's numbers (FBF.world.numbers), or none for the frame alone; Air: the air's tables (FBF.air.make), or none for an engine that never runs the air
    const dev = gpu.dev, U = GPUBufferUsage, n = St.n, nL = St.nL, Pk = pack(St, Lv), C = Lv.colors, cap = SV.touch.cap;
    const E = { dev: dev, n: n, m: St.nS + St.nQ, mrkWords: 2 * (St.nS + St.nQ) + St.nQ, nS: St.nS, // build 192: mrk's words: the marks, each part's count of builds (build 190), each square's paper flag
      buf: {}, p: {}, bg: {}, mirror: new ArrayBuffer(L.slot * L.slots), dyn: new Uint32Array(2), last: null, slotF: [], slotU: [], dispatches: 0, list: [], airList: [], St: St, Lv: Lv, W: W || null, Air: Air || null, room: {}, grown: 0, SW: null, dispBytes: 0 }; // Lv: the levels that the steps run on (the design's, until setLevels gives others); room: each of the levels' buffers' bytes
    const mk = (name, size, extra) => { E.buf[name] = dev.createBuffer({ size: Math.max(16, Math.ceil(size / 16) * 16), usage: U.STORAGE | U.COPY_DST | U.COPY_SRC | (extra || 0) }); };
    const put = (name, data) => { mk(name, data.byteLength); dev.queue.writeBuffer(E.buf[name], 0, data); };
    E.buf.params = dev.createBuffer({ size: L.slot * L.slots, usage: U.UNIFORM | U.COPY_DST });
    for (const k of ['vel', 'qy', 'qc']) mk(k, n * 16);
    for (const k of ['pos', 'xc', 'trn', 'grd', 'dz']) mk(k, n * 32); // pos, yb, xc: a place's high and low parts
    mk('yb', (17 * n + 4 + 3 * St.nS + 33) * 16); // the predicted places, then the slot's header, the joints' planes, the sticks' points, the coarse correction's contacts (room for 16), each joint's 3 vec4s for the air (frame.wgsl's yair), and from build 138 3 for a part's own fit (yfit) and 2 for the joint's own carry (ycar); build 185: the coarse correction's friction rows (16, yt) and its counts (yn)
    if (Air) { put('ast', Air.ast); put('amx', Air.mx); mk('adn', (11 + 8 * Air.N + 10 * n + 7 * Air.N) * 16); put('amp', Air.inv); } else { mk('ast', 16); mk('amx', 16); mk('adn', 176); mk('amp', 16); } // the air's tables, and its numbers in a slot (frame.wgsl's AH and AD), then a body's own frame at each joint that is a body's least (AF, build 145); amp: the design's solved form, for the way home (build 136)
    E.agrBytes = Math.ceil((Air ? 3 * Air.N + 2 : 4) / 4) * 16; mk('agr', E.agrBytes); E.buf.agw = E.buf.agr; // build 145: the lattice's groups (frame.wgsl's agr), all zeros for the design's, and (build 205) each panel's stall onset; agw: its buffer, for home
    E.agvBytes = Math.max(16, Math.ceil((Air ? Air.N : 1) / 4) * 16); mk('agv', E.agvBytes); // build 146: each panel's circulation in the last step with the air, for the next step's flow between the bodies (a part of the state)
    E.homWords = E.m + 2 * n + 16 + (Air ? 4 * Air.N + 2 : 0); mk('hom', E.homWords * 4); E.home = null; if (Air) dev.queue.writeBuffer(E.buf.hom, 4 * (E.m + 2 * n + 16 + Air.N), Air.design.agr); // build 156: home's image (frame.wgsl's hom; setHome). All zeros, with the design's stall onsets: the whole plane
    E.papBytes = Math.max(16, St.nQ * 96); mk('pap', E.papBytes); // build 148: each paper square's flap (frame.wgsl's pap, 6 vec4s a square from build 149), a part of the state. All zeros: no loose corner
    E.pcsBytes = Math.ceil((5 * n + 16 + Math.ceil(n / 64)) / 4) * 16; mk('pcs', E.pcsBytes); // the pieces (frame.wgsl's pieA), a part of the state. All zeros: the whole plane. Build 152: a word a joint more, at the end: 1 for a joint of a part that left the step (frame.wgsl's pcG)
    E.aelBytes = Math.max(16, Math.ceil((Air ? Air.N : 1) / 4) * 16); mk('ael', E.aelBytes); E.buf.amw = E.buf.amx; // ael: each panel's place in the order in which the panels left the solved form (a part of the state); amw: amx's buffer, for the kernels that change the solved form
    mk('old', 4 * (n * L.old.joint + L.old.last + St.nS * L.old.stick)); mk('mrk', E.mrkWords * 4); put('rst', St.pos); // build 190: mrk holds the marks, then each part's count of builds (frame.wgsl's cntAt), then (build 192) each square's paper flag (poffAt). The step before, then the last slot's time and kind, then each stick's glue flow and its flow a slot before (build 121, shared/layout.js's old), each stick's breaks (spec 5.2) and each paper square's peeled edges, the rest places
    const nF = St.flap ? St.flap.n : 0, At = sqrAt(St), sqr = new Uint32Array(Math.max(4, (At.rows + nF) * 4)), sqf = new Float32Array(sqr.buffer); // a paper square: its corners, its edges' sticks, each edge's paper direction at rest and its face's side (6 vec4s).
    // Then the flaps (build 134): a word for each stick (frame.js's flapWord, 4 a vec4); the joints' gear words (build 176: proc/frame.js's gearKind, 2 bits a joint); and a vec4 for each spar: its crease's axis, and its surface with its rib (build 205)
    for (let s = 0; s < St.nQ; s++) { for (let c = 0; c < 8; c++) sqr[s * 24 + c] = St.sq[s * 8 + c]; for (let e = 0; e < 4; e++) for (let c = 0; c < 4; c++) sqf[s * 24 + 8 + e * 4 + c] = St.su[s * 16 + e * 4 + c]; }
    if (St.flapWord) sqr.set(St.flapWord, At.flaps * 4);
    if (St.gearKind) for (let j = 0; j < n; j++) sqr[At.gear * 4 + (j >> 4)] |= St.gearKind[j] << (2 * (j & 15));
    for (let f = 0; f < nF; f++) { const o = (At.rows + f) * 4; sqf[o] = St.flap.axis[f][0]; sqf[o + 1] = St.flap.axis[f][1]; sqf[o + 2] = St.flap.axis[f][2]; sqr[o + 3] = St.flap.g[f] | ((St.flap.rib[f] + 64) << 3); }
    put('sqr', sqr);
    if (cap > 16) throw new Error('the coarse correction joins at most 16 contacts on the GPU, and FBF.SOLVE.touch.cap is ' + cap);
    E.buf.wld = dev.createBuffer({ size: WSIZE, usage: U.UNIFORM | U.COPY_DST }); dev.queue.writeBuffer(E.buf.wld, 0, worldData(E.W));
    const SW = sweepLanes(St, C); E.SW = SW;
    const lne3 = new Float32Array(nL * 12); for (let k = 0; k < nL; k++) for (let c = 0; c < 4; c++) lne3[k * 12 + c] = St.lne[k * 4 + c]; // 3 a link: the rest direction and stiffness, then a stick's glue for the step, or a tie's share of its square (glue0 writes them)
    for (let k = St.nS; k < nL; k++) lne3[k * 12 + 4] = 1; // each tie's whole share until the first glue0
    { const jm = new Float32Array(n + nL + St.nT); for (let i = 0; i < n; i++) jm[i] = St.lump[i]; for (let k = 0; k < nL; k++) jm[n + k] = St.mshare[k]; jm.set(St.acrossM, n + nL); put('jms', jm); } // build 170: each joint's own weights, then each link's share of its mass (masJ). Build 221: then, for each paper tie, half the mass of a stick across on its length
    put('lnk', St.lnk); put('lne', lne3); put('inc', St.inc); put('swl', SW.tab); E.buf.lnw = E.buf.lne; // lnw: the same buffer, for glue0 to write
    { const need = levelNeed(Lv, Pk); for (const k in need) { E.room[k] = k === 'jleaf' ? need[k] : Math.ceil(ROOM * need[k] / 16) * 16; mk(k, E.room[k]); } } // the levels' buffers, with room for other levels (build 140): the cells' turn nodes, P0, the levels and the cycle's vectors
    mk('pcf', (12 * n + 2 * St.nL) * 16); // build 187: the end's rigid correction by piece (frame.wgsl's pfS): not a part of the state
    mk('part', Math.max(512, 256 + 5 * Math.ceil(n / 64), 4 * Math.ceil(Math.max(n, St.nL) / 64)) * 16); mk('ctl', CTL); mk('sum', L.sumSlots * L.sum * 4); // build 181: part holds sum1's five partials a workgroup from vec4 256 on
    for (let i = 0; i < L.slots; i++) { E.slotF.push(new Float32Array(E.mirror, i * L.slot, L.step)); E.slotU.push(new Uint32Array(E.mirror, i * L.slot, L.step)); } // views of the CPU copy of the step inputs, made once
    const SL = slotsOf(E, Lv, Pk), S = SL.S; E.dispBytes = (SL.slots.length + SPARE) * DSLOT;
    E.buf.disp = dev.createBuffer({ size: E.dispBytes, usage: U.UNIFORM | U.COPY_DST });
    SL.slots.forEach((f, i) => dev.queue.writeBuffer(E.buf.disp, i * DSLOT, f));
    // pipelines and bind groups. Build 157: the shader module, the bind group layouts and the pipelines hang on nothing of the frame (its sizes reach the kernels through the inputs), so
    // they belong to the device (gpu.kit), and each further engine on the device takes them as they are: the accept test's own engine, and the engine of another plane (proc/main.js's plant)
    const SB = L.step * 4, names = Object.keys(KERNELS); // SB: a step's inputs in bytes
    if (!gpu.kit || gpu.kit.dev !== dev) {
      const mod = dev.createShaderModule({ code: FBF.wgsl.frame }), lay = {}, p = {};
      const ub = (b, size) => ({ binding: b, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'uniform', hasDynamicOffset: true, minBindingSize: size } });
      for (const k of names) lay[k] = dev.createBindGroupLayout({ entries: [ub(0, SB), ub(1, DSIZE), { binding: 32, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'uniform', minBindingSize: WSIZE } }].concat(KERNELS[k].map((b) => ({ binding: BIND[b], visibility: GPUShaderStage.COMPUTE, buffer: { type: READ.has(b) ? 'read-only-storage' : 'storage' } }))) });
      const stage = (k) => FREE[k] ? { module: mod, entryPoint: FREE[k], constants: { TOUCH: 0 } } : { module: mod, entryPoint: k };
      const made = await Promise.all(names.map((k) => dev.createComputePipelineAsync({ layout: dev.createPipelineLayout({ bindGroupLayouts: [lay[k]] }), compute: stage(k) })));
      names.forEach((k, i) => { p[k] = made[i]; });
      gpu.kit = { dev: dev, mod: mod, layouts: lay, p: p };
    }
    const layouts = gpu.kit.layouts; E.mod = gpu.kit.mod; E.layouts = layouts; // build 195: the layouts on the engine too, for a study's pipeline (study)
    for (const k of names) E.p[k] = gpu.kit.p[k];
    E.group = (k, swap) => dev.createBindGroup({ layout: layouts[k], entries: [{ binding: 0, resource: { buffer: E.buf.params, offset: 0, size: SB } }, { binding: 1, resource: { buffer: E.buf.disp, offset: 0, size: DSIZE } }, { binding: 32, resource: { buffer: E.buf.wld } }].concat(KERNELS[k].map((b) => ({ binding: BIND[b], resource: { buffer: E.buf[swap && swap[b] ? swap[b] : b] } }))) });
    E.names = names; bindAll(E);
    listsOf(E, S, Lv, Pk); levelData(E, Lv, Pk); E.Pk = Pk; // the step's dispatches, and the levels' data (and that data, which proc/lvjob.js keeps for the design's levels)
    load(E, St);
    return E;
  }
  async function study(E, k, consts) { // build 195: kernel k built with these pipeline constants (frame.wgsl's STUDY), for the accept test's profile alone
    const lay = E.layouts[k], entry = FREE[k] || k; return E.dev.createComputePipelineAsync({ layout: E.dev.createPipelineLayout({ bindGroupLayouts: [lay] }), compute: { module: E.mod, entryPoint: entry, constants: consts } });
  }
  function bindAll(E) { // every bind group, on the buffers as they stand (create, and setLevels after a buffer grew: build 144)
    const group = E.group;
    for (const k of E.names) E.bg[k] = [group(k), group(k)]; // two of each, so that no two dispatches in a row share one
    E.bg.fitStart = [group('fitA', { xc: 'pos' }), group('fitA', { xc: 'pos' })]; // the start's fit reads the places before the step
    E.bg.fitPStart = [group('fitP', { xc: 'pos' }), group('fitP', { xc: 'pos' })]; E.bg.fitCStart = [group('fitC', { xc: 'pos' }), group('fitC', { xc: 'pos' })]; // and so do the parts' fits and the joints' carries
  }
  function load(E, St) { // the frame's first state: at rest (each place's low part 0), unturned; the step before is the same place, still. Build 156: as home makes it, so with home's image (setHome), or whole
    const q = E.dev.queue, n = E.n, pos = new Float32Array(n * 8), old = new Float32Array(n * 12), trn = new Float32Array(n * 8), H = E.home;
    for (let i = 0; i < n; i++) { for (let c = 0; c < 4; c++) pos[i * 8 + c] = St.pos[i * 4 + c]; for (let c = 0; c < 3; c++) old[i * 12 + c] = St.pos[i * 4 + c]; trn[i * 8 + 3] = 1; }
    if (H && H.m) for (let i = 0; i < n; i++) pos[i * 8 + 3] = 1 / H.m[i]; // build 170: each joint's mass from the parts that home's image holds (proc/grown.js's image, as masJ makes it)
    q.writeBuffer(E.buf.pos, 0, pos); q.writeBuffer(E.buf.vel, 0, St.vel); q.writeBuffer(E.buf.old, 0, old); q.writeBuffer(E.buf.trn, 0, trn);
    const last = new Float32Array(L.old.last + E.nS * L.old.stick); last[0] = 1 / FBF.TIME.rate; last[2] = 1; q.writeBuffer(E.buf.old, 4 * n * L.old.joint, last); const mk0 = new Uint32Array(E.mrkWords); if (H) mk0.set(H.mrk); q.writeBuffer(E.buf.mrk, 0, mk0); // build 190: and no build counted yet. The last slot: a step of h, and the glue's flow is the bends now (at rest, so none kept yet); no marks, or the image's
    const La = H && E.Air ? H.La : null;
    q.writeBuffer(E.buf.ael, 0, La ? La.ael : new Uint32Array(E.aelBytes / 4)); if (E.Air) q.writeBuffer(E.buf.amx, 0, La ? La.mx : E.Air.mx); if (E.Air) q.writeBuffer(E.buf.agr, 0, (La || E.Air.design).agr); q.writeBuffer(E.buf.agv, 0, new Uint32Array(E.agvBytes / 4)); // every panel in the solved form, and the solved form the design's (build 136), with its one group (build 145); or the image's lattice
    const pcs = new Uint32Array(E.pcsBytes / 4), pap = new Float32Array(E.papBytes / 4);
    if (H) { pcs.set(H.lab, 0); pcs.set(homeHeader(H), 3 * n); pcs.set(H.gone, 3 * n + 16 + Math.ceil(n / 64) + n); for (let s = 0; s < St.nQ; s++) if (H.mrk[E.nS + s] === 255) pap[s * 24 + 3] = 11; } // the image's pieces and gone joints (frame.wgsl's pcG), and no paper on a square that is not built (papS's kind 11)
    q.writeBuffer(E.buf.pcs, 0, pcs); // one piece (build 137)
    q.writeBuffer(E.buf.pap, 0, pap); // no flap (build 148)
  }
  const f32bits = (v) => new Uint32Array(new Float32Array([v]).buffer)[0];
  function homeHeader(H) { const h = new Uint32Array(16); h[0] = H.main; h[3] = f32bits(H.cnt[0]); h[4] = f32bits(H.cnt[1]); h[5] = f32bits(H.cnt[2]); h[6] = H.count; return h; } // the pieces' header as home makes it (frame.wgsl's pieA): the plane, the marks' counts as the summary gives them (f32 bits), so no search starts at home, and the pieces
  function setHome(E, H) { // build 156: home's image from now on (frame.wgsl's hom, which pre, pieH and airH read in a step that takes the plane home): H, proc/grown.js's image with La, its lattice (proc/air.js's blocks of
    // it); or none for the whole plane. amp takes the image's solved form. The state does not change: the next home, throw, set or load makes the image
    const n = E.n, m = E.m, N = E.Air ? E.Air.N : 0, u = new Uint32Array(Math.ceil(E.homWords / 4) * 4), q = E.dev.queue;
    if (H) { u.set(H.mrk, 0); u.set(H.lab, m); u.set(H.gone, m + n); u.set(homeHeader(H), m + 2 * n); if (N) u.set(H.La.ael, m + 2 * n + 16); }
    if (N) u.set((H ? H.La : E.Air.design).agr, m + 2 * n + 16 + N);
    q.writeBuffer(E.buf.hom, 0, u);
    if (N) { let inv = E.Air.inv; if (H) { inv = new Float32Array(N * N); for (let i = 0; i < N * N; i++) inv[i] = H.La.mx[i * 4 + 3]; } q.writeBuffer(E.buf.amp, 0, inv); }
    E.home = H || null;
  }
  function writeInputs(E, first, count) { // send the inputs of steps first .. first + count - 1 from the CPU copy, as one or two writes
    if (count <= 0) return;
    const a = first % L.slots, k1 = Math.min(count, L.slots - a);
    E.dev.queue.writeBuffer(E.buf.params, a * L.slot, E.mirror, a * L.slot, k1 * L.slot);
    if (count > k1) E.dev.queue.writeBuffer(E.buf.params, 0, E.mirror, 0, (count - k1) * L.slot);
  }
  const PD = {}; // a pass with no timestamps
  function put(E, ps, d) { const bg = d.bg === E.last ? d.tw : d.bg; E.last = bg; E.dyn[1] = d.off; ps.setBindGroup(0, bg, E.dyn, 0, 2); ps.setPipeline(d.p); ps.dispatchWorkgroups(d.g); }
  function recordSteps(E, enc, first, count, T) { // count steps in one compute pass, each its whole chain of dispatches and its summary; T: the pass descriptors that write the timestamps ({ both }), or null
    const ps = enc.beginComputePass(T ? T.both : PD); E.last = null;
    for (let s = first; s < first + count; s++) {
      E.dyn[0] = (s % L.slots) * L.slot;
      const air = E.airList.length > 0 && E.slotF[s % L.slots][1] > 0.5; // the step's input: 1 while the air acts
      put(E, ps, E.list[0]); // pre
      const home = E.slotF[s % L.slots][11] > 1.5; // the step's input: home, or a throw or a set, which go home first (frame.wgsl's pre). Whole again, so the solved form is the design's again (build 136), and the plane is one piece (build 137)
      if (home) { if (E.airHome) put(E, ps, E.airHome); put(E, ps, E.pieHome); }
      const cut = E.slotF[s % L.slots][38] > 0.5; // the step's input: a cut (build 141). Its marks stand before the air and the step's glue read them
      if (cut) put(E, ps, E.cutS);
      const lv = E.slotF[s % L.slots][2], leave = lv > 0.5 && lv < E.n + 0.5; // the step's input: a leave that names a joint's number, so a piece (build 152; a paper square's number lies past the joints, and papS takes it). The part is gone before the step's first slot
      if (leave) put(E, ps, E.pieLv);
      const build = E.slotF[s % L.slots][7] > 0.5 || E.slotF[s % L.slots][27] > 0.5; // the step's input: a join (build 154) or a take (build 158), after a leave of the same step and before the air and the step's glue read the marks
      if (build) for (let k = 0; k < E.grw.length; k++) put(E, ps, E.grw[k]);
      if (home || leave || build) put(E, ps, E.masJ); // build 170: the masses of the parts that are there, before the air and the step read them
      const lift = air && E.slotF[s % L.slots][47] !== 0, reel = lift && E.slotF[s % L.slots][80] > 0, web = air && E.slotF[s % L.slots][68] > 0; // the step's input: the float (build 213), the spider's webs (build 218), the crane's string (build 214)
      if (air) for (let k = 0; k < E.airList.length; k++) put(E, ps, E.airList[k]);
      if (lift) put(E, ps, E.airLift);
      if (web) put(E, ps, E.airWeb);
      for (let k = 1; k < E.perStep; k++) { if (reel && k === E.offsAt) put(E, ps, E.airTurn); put(E, ps, E.list[k]); }
      for (let k = 0; k < E.pieList.length; k++) put(E, ps, E.pieList[k]); // the pieces, after the step's summary
      E.dispatches += E.everyStep + (air ? E.airList.length : 0) + (lift ? 1 : 0) + (reel ? 1 : 0) + (web ? 1 : 0) + (home ? (E.airHome ? 2 : 1) : 0) + (cut ? 1 : 0) + (leave ? 1 : 0) + (build ? E.grw.length : 0) + (home || leave || build ? 1 : 0);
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
  const STATE = ['pos', 'vel', 'old', 'trn', 'mrk', 'ael', 'pcs', 'agv', 'pap'], SIZE = (E, k) => (k === 'mrk' ? E.mrkWords * 4 : k === 'ael' ? E.aelBytes : k === 'pcs' ? E.pcsBytes : k === 'agv' ? E.agvBytes : k === 'pap' ? E.papBytes : k === 'old' ? 4 * (E.n * L.old.joint + L.old.last + E.nS * L.old.stick) : E.n * { pos: 32, vel: 16, trn: 32 }[k]); // ael (build 136): the order in which panels left the solved form; pcs (build 137): the pieces, and a search that runs
  function stateSize(E) { let s = 0; for (const k of STATE) s += SIZE(E, k); return s; }
  function stateAt(E, key) { let s = 0; for (const k of STATE) { if (k === key) return s; s += SIZE(E, k); } return -1; } // where a buffer's part starts in the state a snapshot keeps (bytes) // what a snapshot keeps from the GPU: places (high, low), velocities, the step before and the last slot, the turns and their last steps, the marks
  function copyState(E, enc, dst, off) { let o = off; for (const k of STATE) { enc.copyBufferToBuffer(E.buf[k], 0, dst, o, SIZE(E, k)); o += SIZE(E, k); } }
  function restoreState(E, bytes, off, La) { let o = off; for (const k of STATE) { E.dev.queue.writeBuffer(E.buf[k], 0, bytes, o, SIZE(E, k)); o += SIZE(E, k); } if (E.Air) solvedFrom(E, bytes, off + stateAt(E, 'ael'), La || E.Air.design); } // La: the lattice that acted (build 145), the design's when none is given
  function solvedFrom(E, bytes, at, La) { // the solved form as a snapshot's flight had it (build 136): the block form of the lattice that acted (build 145: proc/air.js's blocks, or the design's) with its
    // groups, and then each panel that had left after its act leaves again, in the same order (its places after La.m), so the same numbers come back bit for bit. bytes: an ArrayBuffer (at in bytes) or a byte array
    const N = E.Air.N, q = E.dev.queue, ab = bytes.buffer || bytes, seq = new Uint32Array(ab.slice((bytes.byteOffset || 0) + at, (bytes.byteOffset || 0) + at + N * 4)); let K = 0;
    q.writeBuffer(E.buf.amx, 0, La.mx); q.writeBuffer(E.buf.agr, 0, La.agr);
    for (let k = 0; k < N; k++) K = Math.max(K, seq[k]);
    for (let t = La.m + 1; t <= K; t++) { // a submit a panel: each takes its own place in the order from the dispatch's numbers
      E.back.u[19] = t; q.writeBuffer(E.buf.disp, E.back.off, E.back.f);
      const enc = E.dev.createCommandEncoder(), ps = enc.beginComputePass(PD); E.last = null; E.dyn[0] = 0;
      for (const d of E.airBack) put(E, ps, d);
      ps.end(); q.submit([enc.finish()]);
    }
  }
  function setLattice(E, La) { // build 145: the lattice that acts from the next step (proc/lvjob.js's lattice instance; Tony's call C at build 144): each body's own solved form with the design's wash,
    // the panels' groups and the other groups' list, and the order of the panels that it leaves out. Returns the bytes written
    const q = E.dev.queue; q.writeBuffer(E.buf.amx, 0, La.mx); q.writeBuffer(E.buf.agr, 0, La.agr); q.writeBuffer(E.buf.ael, 0, La.ael);
    return La.mx.byteLength + La.agr.byteLength + La.ael.byteLength;
  }
  function destroy(E) { for (const k in E.buf) E.buf[k].destroy(); }
  return { CTL: CTL, study: study, sqrAt: sqrAt, setMesh: setMesh, setCaps: setCaps, create: create, packJob: packJob, load: load, setHome: setHome, writeInputs: writeInputs, recordSteps: recordSteps, recordList: recordList, recordSummary: recordSummary, copySummaries: copySummaries, restoreSummary: restoreSummary, copyState: copyState, restoreState: restoreState, solvedFrom: solvedFrom, stateSize: stateSize, stateAt: stateAt, setLevels: setLevels, setLattice: setLattice, destroy: destroy, KERNELS: KERNELS };
})();
