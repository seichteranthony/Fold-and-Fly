# The flying copy with both moves, as changes to the game's own files: (file, the text there now, the new text). builderlab/moves/game/build.py makes them in a copy. moves.js beside this file is the one new module.
PATCH = [
    ('shared/build.js', "', title: '", "M', title: 'The moves: "),  # the logs name this page's build b280M, and so on
    ('proc/store.js', "const PRE = 'fbf2.',", "const PRE = 'fbf2.moves.',"),  # this page keeps its saved flights apart from the game's: a flight fits its own plane alone
    ('shell.html', '<title>', '<title>The moves: '),
    # ---- the design: one frame for the folded and the open shape
    ('proc/grow.js', "ext = (f) => { let b = f; for (let E = 1; E <= LONGS; E++)", "ext = (f) => { let b = f; for (let E = 2; E <= LONGS; E++)"),  # with one engine this copy has no longer wing: that wing would need its own way into two bodies
    ('proc/grow.js', "long = (has) => { let b = 0; for (let E = 1; E <= LONGS; E++)", "long = (has) => { let b = 0; for (let E = 2; E <= LONGS; E++)"),
    ('proc/grow.js', "longest = (E) => (E <= LONGS ?", "longest = (E) => (E > 1 && E <= LONGS ?"),
    ('proc/grow.js', "shortest = (E) => (E <= LONGS ?", "shortest = (E) => (E > 1 && E <= LONGS ?"),
    ('proc/grow.js', "    sticks.forEach((s, i) => { s.at = i; });", "    if (o.forms) FBF.moves.union(sticks, skins, lumps, gearOut);\n    sticks.forEach((s, i) => { s.at = i; });"),
    # ---- the frame: made in the open shape. A part of the folded shape alone has its own length there (L)
    ('proc/frame.js', "const m = s.wire ? C.gear.wireMass * len(sub(s.b, s.a)) : C.stick.mass * len(sub(s.b, s.a)) / C.stick.length,", "const ls = s.L || len(sub(s.b, s.a)), m = s.wire ? C.gear.wireMass * ls : C.stick.mass * ls / C.stick.length,"),
    ('proc/frame.js', "S.push([e[0], e[1], dist(e[0], e[1]) / (C.wood * a * a)", "S.push([e[0], e[1], (s.L || dist(e[0], e[1])) / (C.wood * a * a)"),
    ('proc/frame.js', "const area = 0.5 * len(cross(sub(q[2], q[0]), sub(q[3], q[1])));", "const qa = k.fm === 1 && k.fmo === 1 ? q.map((v) => [FBF.moves.folded(v[0] * 1000) / 1000, v[1], v[2]]) : q, area = 0.5 * len(cross(sub(qa[2], qa[0]), sub(qa[3], qa[1])));"),
    ('proc/frame.js', "part: k.part, fm: fmOf(k) });", "part: k.part, fm: fmOf(k), fmo: k.fmo });"),
    ('proc/frame.js', "const out = outsides(Q, P3);", "const out = FBF.moves.outs(Q, P3, outsides);"),
    ('proc/frame.js', "    return { n: n, nS: nS, wire: wire, brace: brace,", "    const made = { n: n, nS: nS, wire: wire, brace: brace,"),
    ('proc/frame.js', "num: num, die: die };", "num: num, die: die, shape: null }; FBF.moves.attach(made, B); return made;"),
    ('proc/blocks.js', "for (let k = 0; k < nS; k++) { const p = St.part[k]; if (!byPart.has(p))", "for (let k = 0; k < nS; k++) { if (St.shape && St.shape.bridge[k]) continue; const p = St.part[k]; if (!byPart.has(p))"),
    # ---- the air: a lattice of one shape
    ('proc/air.js', "  function make(B, St) { // B: the build (proc/grow.js); St: its live structure (proc/frame.js)\n    const L = FBF.lattice.make(B, St),", "  function make(B, St, lat) { // B: the build (proc/grow.js); St: its live structure (proc/frame.js). lat: a shape's own lattice (moves.js). It needs no solved form of all its panels\n    const L = lat || FBF.lattice.make(B, St),"),
    ('proc/air.js', "for (let k = 0; k < N; k++) { e.fill(0); e[k] = 1; FBF.lattice.luSolve(m.lu, e, col);", "if (!lat) for (let k = 0; k < N; k++) { e.fill(0); e[k] = 1; FBF.lattice.luSolve(m.lu, e, col);"),
    ('proc/lattice.js', "if (2 * dk.length > N) {", "if (2 * dk.length > N || m.block) {"),  # block: all forms of the open shape with the wing ends flat. An end lies on the straight wing of the next form there, so the matrix of all panels has no inverse
    # ---- the engine: the shapes of the next steps wait in E.jobs, and each goes into the step's buffers just ahead of its step
    ('particle/engine.js', "fitC: ['pcs', 'yb', 'xc'],", "fitC: ['pcs', 'yb', 'xc', 'rst', 'adn'],"),
    ('particle/engine.js', "put('rst', St.pos);", "{ const rest = new Float32Array(8 * n); rest.set(St.pos); put('rst', rest); } // (behind the rest places: the way that each joint goes in the step while the plane changes its shape. moves.js)"),
    ('particle/engine.js', "    put('sqr', sqr);\n", "    put('sqr', sqr); E.sq0 = sqr;\n"),
    ('particle/engine.js', "put('lnk', St.lnk); put('lne', lne3);", "put('lnk', St.lnk); put('lne', lne3); E.ln0 = lne3;"),
    ('particle/engine.js', "    const ps = enc.beginComputePass(T ? T.both : PD); E.last = null;\n    for (let s = first; s < first + count; s++) {\n",
     "    const cuts = E.jobs && E.jobs.length ? [...new Set([first, ...E.jobs.map((j) => j.s)])].sort((a, b) => a - b) : [first], pass = (i) => { E.last = null; return enc.beginComputePass(!T ? PD : cuts.length === 1 ? T.both : i === 0 ? T.first : i === cuts.length - 1 ? T.last : PD); }, bring = (s) => { if (E.jobs) for (const j of E.jobs) if (j.s === s) enc.copyBufferToBuffer(j.from, j.at, j.to, j.off, j.size); }; let ps = null, nth = 0; // cuts: the steps ahead of which a new shape or a new air goes in, between two passes\n    if (count <= 0) ps = pass(0);\n    for (let s = first; s < first + count; s++) {\n      if (nth < cuts.length && s === cuts[nth]) { if (ps) ps.end(); bring(s); ps = pass(nth++); }\n"),
    ('particle/engine.js', "(home || leave || build || load ? 1 : 0);\n    }\n    ps.end();\n", "(home || leave || build || load ? 1 : 0);\n    }\n    ps.end(); if (E.jobbed) E.jobbed();\n"),
    ('particle/frame.wgsl', "  if (r == pcs[3u * n]) { yb[o] = vec4<f32>(0.0); yb[o + 1u] = vec4<f32>(0.0, 0.0, 0.0, 1.0); return; }", "  if (r == pcs[3u * n]) { yb[o] = vec4<f32>(select(vec3<f32>(0.0), frR(0u) * rst[n + j].xyz, airOn()), 0.0); yb[o + 1u] = vec4<f32>(0.0, 0.0, 0.0, 1.0); return; }"),
    ('particle/frame.wgsl', "let r = select(carried(x), cr.xyz, cr.w > 0.5);\n  return r + b", "let r = select(carried(x) + cr.xyz, cr.xyz, cr.w > 0.5); // (while the plane changes its shape its joints take their way of this step along: fitC)\n  return r + b"),
    # ---- the page
    ('proc/motor.js', "o.at.push(FBF.air.cruise(Air, St, f));", "o.at.push(FBF.moves.cruise(Air, St, f));"),
    ('proc/keeper.js', "? K[EF + ent[i]] - K[32] : 0; }", "? K[EF + ent[i]] - K[32] : FBF.moves.live() ? -K[32] : 0; }"),
    ('proc/spider.js', "if (inv(S)) avail(S, I); // build 204\n", "if (inv(S)) avail(S, I); // build 204\n    if (FBF.moves.work(S, Sx, I, k)) return; // a move of the whole plane: her part of it (moves.js)\n"),
    ('proc/spider.js', "      if (S.next >= 0 && S.stand) return ready(S, k);", "      if (S.next >= 0 && FBF.moves.crosses(S.next)) S.next = -1; // one body or two: that is a move, and no work of single parts\n      if (S.next >= 0 && S.stand) return ready(S, k);"),
    ('proc/spider.js', "return { GAP: GAP, make: make,", "return { takeOff: takeOff, GAP: GAP, make: make,"),
    ('proc/main.js', "G.Air = F.air.make(B, G.St); G.Tr = F.trim.make(G.St, G.Air);", "G.Air = F.moves.first(G, B); G.Tr = F.trim.make(G.St, G.Air);"),
    ('proc/main.js', "    { // build 156: the growth. The start plane", "    F.moves.fold(G);\n    { // build 156: the growth. The start plane"),
    ('proc/main.js', "img.La = F.air.solved(G.Air, St, img);", "img.La = F.moves.solve0(G.Air, St, img);"),
    ('proc/main.js', "G.E = await F.engine.create(G.gpu, G.St, G.Wn, G.Air);", "G.E = await F.engine.create(G.gpu, G.St, G.Wn, F.moves.gpu(G)); F.moves.wire(G);"),
    ('proc/main.js', "    const touches = F.inputs.forStep(G.I, s, P, G.fn);\n", "    F.moves.before(G, s);\n    const touches = F.inputs.forStep(G.I, s, P, G.fn);\n"),
    ('proc/main.js', "    if (P[11] > 1.5) { HL.set = P[11] === 4", "    if (P[11] > 1.5) F.moves.home(G, s); else F.moves.step(G, s);\n    if (P[11] > 1.5) { HL.set = P[11] === 4"),
    ('proc/main.js', "(G.snapEvery && now - G.snapTime >= F.SNAP.every * 1000));", "(G.snapEvery && !F.moves.busy() && now - G.snapTime >= F.SNAP.every * 1000));"),
    ('proc/main.js', "G.Wn.mesh, G.Wn.pk, F.birds.S.wave);", "G.Wn.mesh, G.Wn.pk, F.birds.S.wave + 65536 * F.moves.code());"),
    ('proc/main.js', "F.birds.S.wave = F.snapshot.waves(buf);", "F.birds.S.wave = F.snapshot.waves(buf) & 65535;"),
    ('proc/main.js', "    const k = F.snapshot.apply(buf, G.E, G.ring, G.K, G.rng);\n", "    F.moves.load(F.snapshot.waves(buf) >>> 16); // the shape in which the plane stood then\n    const k = F.snapshot.apply(buf, G.E, G.ring, G.K, G.rng);\n"),
    ('proc/main.js', "    patchApply(-2, -2, 0); G.patchSent = null; // build 199", "    F.moves.load(2); patchApply(-2, -2, 0); G.patchSent = null; // build 199"),
    ('proc/main.js', "    G.kSince += submit(true, T.kmax, draw);\n", "    F.moves.tick(G); G.kSince += submit(true, T.kmax, draw);\n"),
    ('proc/main.js', "    if (!Tr.want && Tr.job === null) return;\n", "    if (F.moves.trims()) { Tr.want = false; Tr.job = null; return; } // in a pull the strips go with the plane's shape (moves.js)\n    if (!Tr.want && Tr.job === null) return;\n"),
    ('proc/main.js', "const free = !F.opts.O.limits && !G.testing;", "const free = (!F.opts.O.limits || F.moves.gives()) && !G.testing;"),
    ('proc/main.js', "const m = F.grown.mask(G.St, G.Sx.on, G.Sx.mrk), n = F.keeper.bits(m)", "const m = F.moves.mask(F.grown.mask(G.St, G.Sx.on, G.Sx.mrk)), n = F.keeper.bits(m)"),
    ('proc/main.js', "least = free && n > 0 && en.length ? en[Math.min(n, en.length) - 1] : 0;", "least = free && n > 0 && en.length ? en[Math.min(F.moves.gives() ? Math.max(2, n) : n, en.length) - 1] : 0;"),
    ('proc/main.js', "if (PKR.eng < 0 || PKR.ver !== G.Sx.ver || PKR.free !== free) {", "if (PKR.eng < 0 || PKR.ver !== G.Sx.ver || PKR.free !== free || F.moves.busy()) {"),
    ('proc/main.js', "{ G.spKey = -1; return ''; }\n", "{ G.spKey = -1; return ''; }\n    const mv = F.moves.say(); if (mv) { G.spKey = -1; return mv; }\n"),
    ('proc/main.js', "if (d > 0 && !F.spider.may(G.Sp, r)) return; G.rankWant = r;", "if (d > 0 && !F.spider.may(G.Sp, r)) return; if (F.moves.rank(d)) return; G.rankWant = r;"),
    ('proc/main.js', "    spiderShow(); pipSpider();", "    F.moves.show(G); spiderShow(); pipSpider();"),
    ('proc/main.js', "    $('accept').onclick = function () { F.accept.run({}); }; $('combat').onclick = function () { F.combat.run({}); };", "    $('accept').hidden = true; $('combat').hidden = true; G.el.mvEnds = $('mvEnds'); G.el.mvBody = $('mvBody'); G.el.mvEnds.onclick = function () { F.moves.press('lean'); }; G.el.mvBody.onclick = function () { F.moves.press('body'); }; //"),
    ('shell.html', '<div id="levers" hidden>', '<div class="row" id="moves" hidden><button id="mvEnds">Ends flat</button><button id="mvBody">Split body</button></div>\n    <div id="levers" hidden>'),
    ('shell.html', '#super { display: flex;', '#moves[hidden] { display: none; }\n#super { display: flex;'),
]
