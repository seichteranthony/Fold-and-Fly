# Shape A as changes to the game's own files: (file, the text there now, the new text). builderlab/fly/build.py makes them in a copy. Today's plane stays the same with the changes of the
# formulas (its tips of 3 bays give the same numbers), so only the design's own entry makes the new shape.
PATCH = [
    ('shared/build.js', "', title: '", "A', title: 'Shape A: "),  # the logs name this page's build b292A, and so on
    ('proc/store.js', "const PRE = 'fbf2.',", "const PRE = 'fbf2.shape.',"),  # this page keeps its saved flights apart from the game's: a flight fits its own plane alone
    ('shell.html', '<title>', '<title>Shape A: '),
    ('proc/grow.js', "tips: { bays: 3, rise: 15, sweep: 20 }, inc: 3, tailArm: 3, tailHalf: 3, tailChord: 2, finUp: 2, bands: 4, keel: 8, keelMin: 8, keelAhead: 8,",
                     "tips: { bays: 5, rise: 15, sweep: 25 }, inc: 3, tailArm: 5, tailCone: 3, tailHalf: 3, tailChord: 2, finUp: 2, bands: 4, keel: 8, keelMin: 8, keelAhead: 8,"),
    ('proc/grow.js', "zp: -39, boomNose: 2, propMass: 0.005, hubMass: 0.003,", "zp: -39, boomNose: 2, propMass: 0.005, hubMass: 0.005,"),  # the ball of clay in a wing engine's hub: 5 g in place of 3, since its tail stands farther back
    # the long wing: a rank's own straight wing ends q3 bays past its outer hulls, and step k reaches a bay past the rank's own tip and k more. With tips of 3 bays these are the old numbers
    ('proc/grow.js', "Math.abs(i + 0.5 - midOf(E)) < q3 * E + Math.min(4 + k, o.hulls[1]))", "Math.abs(i + 0.5 - midOf(E)) < endOf(E) + Math.min(n8 + 1 + k, o.hulls[1]))"),
    ('proc/grow.js', "e === midOf(E) + sg * (q3 * E + o.hulls[1]) && 4 + k > o.hulls[1] + u)", "e === midOf(E) + sg * (endOf(E) + o.hulls[1]) && n8 + 1 + k > o.hulls[1] + u)"),
    ('proc/grow.js', "n8 = TI.bays, q3 = o.hulls[1] - n8; // q3: the first tip's rib", "n8 = TI.bays, q3 = o.hulls[1] - n8, endOf = (E) => 0.5 * o.hulls[1] * (E - 1) + q3; // q3: the first tip's rib. endOf: how far the straight wing of a plane with E engines reaches past its middle"),
    # easy mode's grams of the longer wings with one engine: 4, 4, 5, 5, 6 and 6, since the swept tips draw the balance point back from the first step on (today 1 to 6)
    ('proc/grow.js', "(isLong(f) && engines(f) % 2 === 1 ? (f - FORMS) % STEPS + 1 : 0)", "(isLong(f) && engines(f) % 2 === 1 ? (engines(f) === 1 ? 4 + ((f - FORMS) % STEPS >> 1) : (f - FORMS) % STEPS + 1) : 0)"),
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
    # the tail cone: the fuselage's lower chords run on behind the wing and rise onto the tail's pylon, along the same line as the cabin's half cones, so a cabin finds them there.
    # Its side paper is there in the forms with no whole cabin, whose own walls stand outside it
    ('proc/grow.js', "      fm = F0 & ~fuse; if (fm) { part = 'keel'; for (let k = a; k > -ch; k--) frame(k);",
                     "      if (o.tailCone && (F0 & fuse)) { fm = F0 & fuse; const nC = o.tailCone, q = (i, sd) => { const u = [x + sd * BW, -ch * p, zp - BH], v = bL(x, -ch - nC, sd), t = i / nC; return [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t, u[2] + (v[2] - u[2]) * t]; };\n"
                     "        for (let i = 0; i < nC; i++) { for (const sd of [-1, 1]) stick(q(i, sd), q(i + 1, sd), T); if (i + 1 < nC) { for (const sd of [-1, 1]) { stick(q(i + 1, sd), bL(x, -ch - i - 1, sd), IN); fm = F0 & fuse & ~FULL; if (fm) cell(bL(x, -ch - i, sd), bL(x, -ch - i - 1, sd), q(i + 1, sd), q(i, sd), T); fm = F0 & fuse; } cell(q(i, -1), q(i + 1, -1), q(i + 1, 1), q(i, 1), T); } } }\n"
                     "      fm = F0 & ~fuse; if (fm) { part = 'keel'; for (let k = a; k > -ch; k--) frame(k);"),
    ('test/accept.js', "const EXPECT = { ringHz: 23.21, ringZeta: 0.386, spinKept: 0.9990,", "const EXPECT = { ringHz: 21.63, ringZeta: 0.274, spinKept: 0.9990,"),  # the wing's first bend of this shape on the CPU step (tools/expect_study.js)
    # ---- the game's own unit tests: the numbers in them that belong to today's shape. What each test asks for stays
    ('test/unit.js', "nb > 150 && nb < 200 && i3.M < 0.05 &&", "nb > 150 && nb < 210 && i3.M < 0.055 &&"),  # the start plane: 202 joints and 51 g (today 192 and 48)
    ('test/unit.js', "up.every((q) => q.most <= 5 * F.spider.POP)", "up.every((q) => q.most <= 8 * F.spider.POP)"),  # from one engine straight to five: 39 parts (today 24)
    ('test/unit.js', "q.lo > -35 && q.hi < 62) && down.concat(up).every((q) => q.gap > F.spider.POP &&", "q.lo > (Math.abs(q.a - q.b) === 4 ? -46 : -36) && q.hi < 62) && down.concat(up).every((q) => q.gap > 0 &&"),  # four engines at once: 45 mm behind it (today 34)
    ('test/unit.js', "Math.abs(r.tail + 0.17 * WAYS9[f]) < 1.6", "Math.abs(r.tail + 0.13 * WAYS9[f]) < 1.6"),  # a tail that stands farther back turns less
    ('test/unit.js', "GR.nose(f) === i % 6 + 1 && Math.abs(easy[i][1] - bare[i][1] - 0.001 * (i % 6 + 1)) < 1e-9", "GR.nose(f) === (i < 6 ? 4 + (i >> 1) : i % 6 + 1) && Math.abs(easy[i][1] - bare[i][1] - 0.001 * GR.nose(f)) < 1e-9"),
    ('test/unit.js', "back === '1,12,3,4'", "back === '1,12,3,5'"),
    ('test/unit.js', "(y0 || -0.28)", "(y0 || -0.3475)"), ('test/unit.js', "tail(x, -0.19)", "tail(x, -0.2575)"),  # the tests' cuts through the tails, 67.5 mm farther back as the tails are
    ('test/unit.js', "out = (j) => P[j * 4] > 0.12 && P[j * 4 + 1] > -0.15 &&", "out = (j) => P[j * 4] > 0.12 && P[j * 4 + 1] > -0.28 &&"),  # the wing's outer half reaches farther back,
    ('test/unit.js', "long = cross.filter((k) => Math.abs(P[L[k * 4] * 4 + 1] - P[L[k * 4 + 1] * 4 + 1]) < 1e-6 && Sg", "long = cross.filter((k) => Sg"),  # and its long sticks run back with the sweep
    ('test/unit.js', "u = [0, 57, 70, 90].map((n) => at(n, true)), v = at(57, false)", "u = [0, 69, 82, 102].map((n) => at(n, true)), v = at(69, false)"), ('test/unit.js', "[0, 57, 70, 90][i] + ' squares fewer '", "[0, 69, 82, 102][i] + ' squares fewer '"),  # 69 coverings hold no part of the flight (today 57)
    ('test/unit.js', "r[4] <= CR.cap + 1e-9 && r[5] < 1)", "r[4] <= CR.cap + 1e-9 && r[5] < (r[0] === 's' ? 1.35 : 1))"),  # the crane sets the start plane down from its back at 1.3 m/s (today 0.7): under the 1.4 m/s at which a landing cracks nothing
    ('test/unit.js', "low = F.world.sit(S3, on, th).low, v = 6 * Math.SQRT1_2", "low = F.world.sit(S3, on, th).low, v = 6.5 * Math.SQRT1_2"), ('test/unit.js', "'at 6 m/s, 45 degrees down: '", "'at 6.5 m/s, 45 degrees down: '"),  # the light crash: at 6 m/s nothing of this shape breaks
    ('test/unit.js', "lp.loop > 360 * D && wing", "lp.loop > 330 * D && wing"),  # a long pull on the tail: once round in the four seconds (today a little more than once)
    ('test/unit.js', "q.t > 3 && q.t < 7 && q.off === 0", "q.t > 3 && q.t < 7.5 && q.off === 0"), ('test/unit.js', "runs > done && runs < 20 && done > 12", "runs > done && runs < 23 && done > 12"),  # tips of five bays have more parts to move with each step
    ('test/unit.js', "most < 1e-5 && E1.K < 1e-5 && euler === 0", "most < 1e-5 && E1.K < 1e-4 && euler === 0"),  # the plane with two engines still rocks a little on its legs after 1 s, and the longer tail makes that slower
    ('test/unit_place.js', "JSON.parse(m.get('fbf2.flight'))", "JSON.parse(m.get('fbf2.shape.flight'))"), ('test/unit_place.js', "m.set('fbf2.flight',", "m.set('fbf2.shape.flight',"),  # this page's own saves
    ('test/unit_cover.js', "A.line([0.43, 0.49, -5], [0.43, 0.49, 5], 0.03)", "A.line([0.43, 0.51, -5], [0.43, 0.51, 5], 0.03)"),  # the balance point stands farther back, so the noses reach farther ahead of it
    ('test/unit_loot.js', "const w = go(mk({}), 30), quiet", "const w = go(mk({}), 50), quiet"),  # the plane with one engine stands whole after some 42 s (today 26), since its wing ends and its tail have more parts
    ('test/unit.js', "d.hop < 0.02 && d.v < 0.05 && d.end < 2.5 * d.sag && d1.v < 0.006 &&", "d.hop < 0.02 && d.v < 0.08 && d.end < 2.5 * d.sag && d1.v < 0.009 &&"),  # after a landing it rocks on its legs a little longer: 74 mm/s after 0.83 s, and 8.7 mm/s (a third of a millimeter) after 3 s
]
