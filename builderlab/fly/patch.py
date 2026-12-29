# Shape A as changes to the game's own files: (file, the text there now, the new text). builderlab/fly/build.py makes them in a copy. Today's plane stays the same with the changes of the
# formulas (its tips of 3 bays give the same numbers), so only the design's own entry makes the new shape.
PATCH = [
    ('shared/build.js', "', title: '", "A', title: 'Shape A: "),  # the logs name this page's build b296A, and so on
    ('proc/store.js', "const PRE = 'fbf2.',", "const PRE = 'fbf2.shape.',"),  # this page keeps its saved flights apart from the game's: a flight fits its own plane alone
    ('shell.html', '<title>', '<title>Shape A: '),
    ('proc/grow.js', "tips: { bays: 3, rise: 15, sweep: 20 }, inc: 3, tailArm: 3, tailHalf: 3, tailChord: 2, finUp: 2, bands: 4, keel: 8, keelMin: 8, keelAhead: 8,",
                     "tips: { bays: 5, rise: 15, sweep: 25 }, inc: 3, tailArm: 5, tailCone: 3, tailHalf: 3, tailChord: 2, finUp: 2, bands: 4, keel: 8, keelMin: 8, keelAhead: 8,"),
    ('proc/grow.js', "zp: -39, boomNose: 2, propMass: 0.005, hubMass: 0.003,", "zp: -39, boomNose: 2, propMass: 0.005, hubMass: 0.005,"),  # the ball of clay in a wing engine's hub: 5 g in place of 3, since its tail stands farther back
    # her order in a new hull: the tail with its paper is whole before its long boom is. With the old shares (aft 0.7) the plane got tail-heavy past the reach of its strips on the way from one engine to three
    ('proc/grown.js', "const PACE = { from: 3, keel: 0.6, aft: 0.7, rest: 1, tail: 0.8 };", "const PACE = { from: 3, keel: 0.6, aft: 0.8, rest: 1, tail: 0.8 };"),
    # an engine comes down when the parts on board do not mend the plane, as long as enough of the smaller plane stands: two fifths of its joints in place of a half, since the longer tails hold
    # more of them. With a half, the plane with two engines and both tails cut off at the wing waited without an end (test/unit.js, "with no cabin to take them from")
    ('proc/spider.js', "if (2 * on >= all && ((a[0]", "if (5 * on >= 2 * all && ((a[0]"),
    ('proc/kitchen.js', "Y = [-0.04, 0.03];", "Y = [-0.0115, 0.0585];"),  # Remy's kitchen stands on the same bay of the cabin's floor: the plane's middle lies 28.5 mm farther back
    # the sweep's colors: where the last color's joint finds no lower one, a few changes of two colors near it open the way. So this plane takes 6 colors too (7 without it: one more round for the GPU in each sweep)
    ('proc/blocks.js', "    let nc = 0; for (let i = 0; i < n; i++) nc = Math.max(nc, col[i] + 1);",
                       "    const stir = (v, m) => { let r = 7 * v + 1; const next = (k) => (r = (r * 1103515245 + 12345) % 2147483648) % k, ns = [...nb[v]]; for (let t = 0; t < 200; t++) { const u = ns[next(ns.length)], a = col[u], b = next(m); if (a >= m || a === b) continue; for (const x of chain(u, a, b, new Set())) col[x] = col[x] === a ? b : a; if (lower(v, m)) return true; } return false; };\n"
                       "    let nc = 0; for (let i = 0; i < n; i++) nc = Math.max(nc, col[i] + 1);"),
    ('proc/blocks.js', "if (was[i] === nc - 1) ok = lower(i, nc - 1);", "if (was[i] === nc - 1) ok = lower(i, nc - 1) || stir(i, nc - 1);"),
    # the plane comes from the builder's plane maker (builderlab/maker/plane.js), which build.py puts behind this file. With the game's own numbers it gives the game's frame, stick by stick. With shape A's it adds the tail cone:
    # the fuselage's lower chords run on behind the wing and rise onto the tail's pylon
    ('proc/grow.js', "    if (o.zp === undefined) { o.zp = -24;", "    if (o.forms) { const B = FBF.plane.game(o); B.place = { zp: o.zp, keelAhead: o.keelAhead }; B.start = B.forms > 1 ? (o.start || 0) * 0.048 : 9; return B; } // (a frame of one size flies whole from the start)\n    if (o.zp === undefined) { o.zp = -24;"),
    # a plane of the builder that keeps its count of engines (only: plane.js's game): its motors are matched to its own level flight, and it starts with the bands that keep that count going without an end
    ('proc/motor.js', "if (!(St.forms > 1)) return o;", "if (!(St.forms > 1)) { if (B.only) { o.at = [FBF.air.cruise(Air, St, 0)]; o.needs = [needOf(o.at[0], o.props)]; } return o; }"),
    ('proc/main.js', "G.Gr.fly.bands0 = B.bands * G.Gr.fly.eng0;", "G.Gr.fly.bands0 = Math.max(B.bands * G.Gr.fly.eng0, B.only ? F.motor.carry(ma, lf[0], G.Gr.fly.eng0) : 0);"),
    # a slide that cannot fly: with both bodies out and no second engine yet, a plane with a second wing is too heavy at its tail. The game lays the plate first and then lets it fall. Here she lays it once the trim says yes,
    # and with a no she lays none: she builds the engine stick by stick, as the game does then
    ('proc/slide.js', "S.now = 2; S.nx = 0; if (q.view.set) { q.laid = Math.min(", "S.now = 2; S.nx = 0; if (!q.jobs && !q.d) { V.pack = null; V.no = S.ver; V.noFor = 1; return false; } if (q.view.set && !q.jobs) { q.laid = Math.min("),
    ('proc/split.js', "(x <= EPS && FBF.grown.cabin(St, p)))) stay[p] = 1;", "(x <= EPS && (FBF.grown.cabin(St, p) || St.part[p] === 'clay')))) stay[p] = 1;"),  # the clay in the nose of the plane with one engine stays through the slide, since it holds the balance until the second engine is on
    ('test/accept.js', "const EXPECT = { ringHz: 23.21, ringZeta: 0.386, spinKept: 0.9990,", "const EXPECT = { ringHz: 21.63, ringZeta: 0.274, spinKept: 0.9990,"),  # the wing's first bend of this shape on the CPU step (tools/expect_study.js)
    # ---- the game's own unit tests: the numbers in them that belong to today's shape. What each test asks for stays
    ('test/unit.js', "nb > 150 && nb < 200 && i3.M < 0.05 &&", "nb > 150 && nb < 210 && i3.M < 0.055 &&"),  # the start plane: 202 joints and 51 g (today 192 and 48)
    ('test/unit.js', "up.every((q) => q.most <= 5 * F.spider.POP)", "up.every((q) => q.most <= 8 * F.spider.POP)"),  # from one engine straight to five: 39 parts (today 24)
    ('test/unit.js', "q.lo > -35 && q.hi < 62) && down.concat(up).every((q) => q.gap > F.spider.POP &&", "q.lo > (Math.abs(q.a - q.b) === 4 ? -46 : -36) && q.hi < 62) && down.concat(up).every((q) => q.gap > 0 &&"),  # four engines at once: 45 mm behind it (today 34)
    ('test/unit.js', "Math.abs(r.tail + 0.17 * WAYS9[f]) < 1.6", "Math.abs(r.tail + 0.13 * WAYS9[f]) < 1.6"),  # a tail that stands farther back turns less
    ('test/unit.js', "(y0 || -0.28)", "(y0 || -0.3475)"), ('test/unit.js', "tail(x, -0.19)", "tail(x, -0.2575)"),  # the tests' cuts through the tails, 67.5 mm farther back as the tails are
    ('test/unit.js', "out = (j) => P[j * 4] > 0.12 && P[j * 4 + 1] > -0.15 &&", "out = (j) => P[j * 4] > 0.12 && P[j * 4 + 1] > -0.28 &&"),  # the wing's outer half reaches farther back,
    ('test/unit.js', "long = cross.filter((k) => Math.abs(P[L[k * 4] * 4 + 1] - P[L[k * 4 + 1] * 4 + 1]) < 1e-6 && Sg", "long = cross.filter((k) => Sg"),  # and its long sticks run back with the sweep
    ('test/unit.js', "u = [0, 57, 70, 90].map((n) => at(n, true)), v = at(57, false)", "u = [0, 69, 82, 102].map((n) => at(n, true)), v = at(69, false)"), ('test/unit.js', "[0, 57, 70, 90][i] + ' squares fewer '", "[0, 69, 82, 102][i] + ' squares fewer '"),  # 69 coverings hold no part of the flight (today 57)
    ('test/unit.js', "r[4] <= CR.cap + 1e-9 && r[5] < 1)", "r[4] <= CR.cap + 1e-9 && r[5] < (r[0] === 's' ? 1.35 : 1))"),  # the crane sets the start plane down from its back at 1.3 m/s (today 0.7): under the 1.4 m/s at which a landing cracks nothing
    ('test/unit.js', "low = F.world.sit(S3, on, th).low, v = 6 * Math.SQRT1_2", "low = F.world.sit(S3, on, th).low, v = 6.5 * Math.SQRT1_2"), ('test/unit.js', "'at 6 m/s, 45 degrees down: '", "'at 6.5 m/s, 45 degrees down: '"),  # the light crash: at 6 m/s nothing of this shape breaks
    ('test/unit.js', "lp.loop > 360 * D && wing", "lp.loop > 330 * D && wing"),  # a long pull on the tail: once round in the four seconds (today a little more than once)
    ('test/unit.js', "most < 1e-5 && E1.K < 1e-5 && euler === 0", "most < 1e-5 && E1.K < 1e-4 && euler === 0"),  # the plane with two engines still rocks a little on its legs after 1 s, and the longer tail makes that slower
    ('test/unit_place.js', "JSON.parse(m.get('fbf2.flight'))", "JSON.parse(m.get('fbf2.shape.flight'))"), ('test/unit_place.js', "m.set('fbf2.flight',", "m.set('fbf2.shape.flight',"),  # this page's own saves
    ('test/unit_slide.js', "a.flips === '2+6+8+8'", "a.flips === '2+4+4+8'"),  # in a super build it goes from two engines to three and then to five: with the cabin not built yet, both new bodies at once make this plane too heavy at its tail
    ('test/unit_cover.js', "A.line([0.43, 0.49, -5], [0.43, 0.49, 5], 0.03)", "A.line([0.43, 0.51, -5], [0.43, 0.51, 5], 0.03)"),  # the balance point stands farther back, so the noses reach farther ahead of it
    ('test/unit_loot.js', "const w = go(mk({}), 30), quiet", "const w = go(mk({}), 50), quiet"),  # the plane with one engine stands whole after some 42 s (today 26), since its wing ends and its tail have more parts
    ('test/unit.js', "d.hop < 0.02 && d.v < 0.05 && d.end < 2.5 * d.sag && d1.v < 0.006 &&", "d.hop < 0.02 && d.v < 0.08 && d.end < 2.5 * d.sag && d1.v < 0.009 &&"),  # after a landing it rocks on its legs a little longer: 74 mm/s after 0.83 s, and 8.7 mm/s (a third of a millimeter) after 3 s
]
