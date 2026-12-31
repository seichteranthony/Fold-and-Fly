// M1's world for the three proofs (Tony's calls at build 103): a flat ground, and one tree with a Y-fork whose arms meet both wings
// at the same moment, a thick arm on the left and a thin arm on the right. The plane's home sits just in front of the fork. Each touch
// from home throws the next of three throws in turn (barely, solid, fast); after the plane stops, a touch returns it home.
// The wood is capsules (a segment and a radius), as build 94's trees are. Places in m, with the plane's rest place at home.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.world = (function () {
  'use strict';
  const W = { // the scene's numbers (play-feel numbers, listed in the build's report)
    gap: 0.25,            // m: from the wing's leading edge at home to the arms' front faces
    clear: 0.03,          // m: from the outer engines to each arm's inner face, so the arms meet only the wings
    thick: 0.12,          // m: the left arm's radius, a limb (build 94's limbs: 0.6 of the trunk's base radius)
    thin: 0.03,           // m: the right arm's radius, a branch
    trunk: 0.2,           // m: the trunk's radius (build 94: 0.16 to 0.26 at the base)
    drop: 0.3,            // m: from the plane's lowest point at home down to the ground, so the fall after a hit lands soft (a flat drop of 0.3 m bends no glue past its break, 1 m does)
    top: 1.5,             // m: the arms' tops
    glide: 10,            // m: the accept test's glides start this high, the balance point over the ground (Tony's call A, 2026-12-11), and the floor's picture lies this far under a cruise
    cruise: 3000,         // m: a cruise's start (build 135; Tony at build 132: "while we cruise with no ground to hit"): over an hour of game time above the ground at the trim's sink, so nothing ends the flight but the Home button
    speeds: [2, 5, 10]    // m/s: the barely, solid and fast throws, along +y (first guesses, tuned against the glue's break bend)
  };
  // Build 198 (Tony's call 2A, 2026-12-18: the ground as a simple mesh, and "The contact and draw rules have to match the physics (test a plane rolling slowly on an uneven
  // bumpy surface.)"): the ground near home is a mesh of heights on a square grid, MESH.N cells of MESH.dg m a side, its corner at (x0, y0). Each cell splits along its diagonal
  // from corner (i, j) to corner (i + 1, j + 1): its lower triangle (i, j), (i + 1, j), (i + 1, j + 1), and its upper triangle (i, j), (i + 1, j + 1), (i, j + 1). The step's
  // contacts (particle/frame.wgsl's meshPl, test/cpu_step.js's touch) and the renderer's ground (render/render.js) take these same triangles. Its heights are its rise over the ground's height
  // (the world's ground), so a world that moves its ground moves its mesh. Outside the mesh the ground is flat at its height
  const MESH = { N: 64, dg: 0.25 }; // 16 m a side (Claude's numbers): the throws, the dives and the rolls stay in it. particle/frame.wgsl's World holds (N + 1)^2 heights
  function mesh() { const N = MESH.N; return { x0: -N * MESH.dg / 2, y0: -N * MESH.dg / 2, dg: MESH.dg, N: N, h: new Float32Array((N + 1) * (N + 1)), lay: new Float32Array((N + 1) * (N + 1)), mode: 0, ix: -2, iy: -2 }; } // lay: the same corners without the farmyard's buildings (proc/farm.js), for the painted ground: render/yard.js paints them // flat, its middle at home.
  // mode (build 199): 0 home's flat ground, which also lies flat at the ground's height outside the mesh; 1 the valley's, with no ground outside the mesh (the step), and the valley's own there (the page).
  // ix, iy: its corner in cells of PATCH m (home: -2, -2)
  // Build 199 (Tony's world, spec 4.2 and 4.7): the valley is the cruise's ground. The world is one valley (proc/valley.js), and home's lab (the tree's fork, the flat ground, the throws) stands
  // on its floor at its start. A cruise of the game starts over the valley's floor at VAL.s0, VAL.h0 over it, along the valley's axis, and the step's ground mesh follows the plane in steps of
  // PATCH m: proc/main.js moves it by an input in the log (kind 11), so a replay moves it at the same steps
  const PATCH = 4; // m: the mesh's corner moves in steps of this, so its middle stays within PATCH m of the plane's (Claude's number: a plane of 2 m span keeps 5 m from the mesh's side)
  const VAL = { seed: 1, s0: FBF.valley.SITE.s, h0: 20, scale: 1, SCALE: [0.5, 4], at: [0, 0] }; // Claude's numbers: the valley's seed, the cruise's start station and its height over the floor (m of the valley's own: the scale
  // multiplies them), at: the world's place of the valley's start, in steps of PATCH m (home's, but for a flight that goes on from a saved place: proc/place.js's shift), and the world's scale (Tony's call 1A: the options' setting, from SCALE[0] to SCALE[1], 1 at the start)
  function valleyOf(Wd) { if (!Wd.valley || Wd.valley.S !== VAL.scale) { Wd.valley = FBF.valley.make(VAL.seed, VAL.scale, [VAL.at[0], VAL.at[1], Wd.ground]); if (Wd.nFork !== undefined) treeCaps(Wd, Wd.valley); } return Wd.valley; } // the valley at the world's scale, its floor at its start at home's ground (build 202: and the start's tree with it)
  // Build 202 (Tony's call A, 2026-12-18, 11:49: "We will put a location near like a house or something and the plane is under a tree overhanging the road"): the start's tree, three capsules in the
  // step after the fork's five (the step holds 8): its trunk beside the road on the house's side, a limb from it over the road's middle, and its tip past the far edge. Claude's numbers (m of the
  // valley's own, times the world's scale): the trunk 0.36 m thick, 1.2 m off the road's edge, 4.2 m tall; the limb 0.16 m thick from 3 m up on the trunk to 3.4 m over the road's middle, its tip
  // 0.1 m thick, 3.1 m up, 0.6 m past the far edge. A stand-in until the woods (spec 4.7)
  const TREE = { off: 1.2, r: 0.18, top: 4.2, at: 3, rl: 0.08, over: 3.4, rt: 0.05, droop: 3.1, past: 0.6 };
  function treeCaps(Wd, V) { // the start's tree into Wd.caps after the fork's (Wd.nFork of them), in place, so the step's world (numbers) holds the same list; Wd.capsVer counts the changes
    const T = FBF.valley.site(V), R = FBF.valley.ROAD, S = V.S, rh = R.w / 2, ground = (u) => { const p = FBF.valley.point(V, T.s, u); return [p.x, p.y, FBF.valley.height(V, p.x, p.y, VH).z]; };
    const ut = T.ru + T.h * (rh + TREE.off), uf = T.ru - T.h * (rh + TREE.past), gt = ground(ut), gm = ground(T.ru), gf = ground(uf);
    const caps = [{ a: [gt[0], gt[1], gt[2] - 0.3 * S], b: [gt[0], gt[1], gt[2] + TREE.top * S], r: TREE.r * S }, { a: [gt[0], gt[1], gt[2] + TREE.at * S], b: [gm[0], gm[1], gm[2] + TREE.over * S], r: TREE.rl * S }, { a: [gm[0], gm[1], gm[2] + TREE.over * S], b: [gf[0], gf[1], gf[2] + TREE.droop * S], r: TREE.rt * S }];
    for (const c of caps) { c.a = c.a.map(Math.fround); c.b = c.b.map(Math.fround); c.r = Math.fround(c.r); }
    Wd.caps.splice(Wd.nFork, Wd.caps.length - Wd.nFork, ...caps); Wd.capsVer = (Wd.capsVer || 0) + 1;
  }
  function roadStart(Wd, St, on, trim, s) { // build 202 (Tony's call A, 11:49): a cruise's start at rest on the road, under the start's tree's limb, on its gear (sit: its rims and its pin on the road), heading
    // down the road, its velocity none. The keeper starts it at standby with a full band (proc/keeper.js), so the player's throttle takes it off the road
    const V = valleyOf(Wd), T = FBF.valley.site(V), R = FBF.valley.road(V, s === undefined ? T.s : s) /* build 383: s, the station of a start below a plane's tree (proc/place.js's onRoad) */, st = sit(St, on), ph = -R.th, qz = [0, 0, Math.sin(ph / 2), Math.cos(ph / 2)], q = st.q;
    const qq = [qz[3] * q[0] + qz[0] * q[3] + qz[1] * q[2] - qz[2] * q[1], qz[3] * q[1] - qz[0] * q[2] + qz[1] * q[3] + qz[2] * q[0], qz[3] * q[2] + qz[0] * q[1] - qz[1] * q[0] + qz[2] * q[3], qz[3] * q[3] - qz[0] * q[0] - qz[1] * q[1] - qz[2] * q[2]];
    return { v: [0, 0, 0], q: qq, c: [Math.fround(R.x), Math.fround(R.y), Math.fround(R.z - st.low + 0.0005)], trim: trim, valley: true, road: true, at: R };
  }
  const VH = { z: 0, kind: 0, slope: 0 };
  const NN = { z: 0, kind: 0, slope: 0 }, LN = (z, kind) => { NN.z = z; NN.kind = kind; NN.slope = 0; return NN; };
  function patch(Wn, ix, iy, mode) { // build 199: the ground mesh with its corner at cell (ix, iy) and of this mode (0 home's flat ground, 1 the valley's, 2 the valley's as a plane under a tunnel's roof or a bridge's deck meets it: proc/road.js): its heights over the ground's height. The valley's
    // heights come every metre and the mesh's corners take them by straight lines between (Claude's: the valley's detail is coarser than a metre, and 17 by 17 reads cost about 0.4 ms)
    const M = Wn.mesh, N = M.N, d = M.dg, x0 = ix * PATCH, y0 = iy * PATCH, Wd = Wn.Wd || Wn, g = Wn.ground; M.x0 = x0; M.y0 = y0; M.ix = ix; M.iy = iy; M.mode = mode;
    if (!(mode > 0)) { M.h.fill(0); M.lay.fill(0); return M; }
    const V = valleyOf(Wd), span = N * d, n = Math.round(span) + 1, Hs = new Float64Array(n * n), Ss = new Float64Array(n * n), Us = new Float64Array(n * n), H9 = FBF.valley.HERE, Rd = FBF.road; let road = false;
    if (!M.kind || M.kind.length !== n * n) M.kind = new Uint8Array(n * n); M.kn = n; // the kind of each metre's read, for the picture's colors (proc/valley.js's KIND)
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * n + i, r = FBF.valley.land(V, x0 + i, y0 + j, VH, 'bare'); Hs[k] = (r.z - V.base) / V.S; Ss[k] = H9.s; Us[k] = H9.u; if (Rd.near(V, H9.s, H9.u)) { road = true; Rd.into(V, H9.s, H9.u, LN(Hs[k], r.kind), false); r.kind = NN.kind; } M.kind[k] = r.kind; }
    const per = Math.round(1 / d), b0 = V.base - g; // the land comes from the metres' reads. The road has sharper edges than a metre, so each corner of the mesh near it takes the road's own shape (build 381)
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
      const a = Math.min(n - 2, Math.floor(i / per)), b = Math.min(n - 2, Math.floor(j / per)), fu = i / per - a, fv = j / per - b, k = b * n + a, w0 = (1 - fv) * (1 - fu), w1 = (1 - fv) * fu, w2 = fv * (1 - fu), w3 = fv * fu, at = (F) => w0 * F[k] + w1 * F[k + 1] + w2 * F[k + n] + w3 * F[k + n + 1], q = j * (N + 1) + i, z = at(Hs);
      M.h[q] = M.lay[q] = Math.fround(b0 + V.S * z); if (!road) continue; const s = at(Ss), u = at(Us); if (!Rd.near(V, s, u)) continue; Rd.into(V, s, u, LN(z, 1), false); M.h[q] = Math.fround(b0 + V.S * NN.z); if (NN.kind !== FBF.valley.KIND.bridge) M.lay[q] = M.h[q]; if (mode === 2) M.h[q] = Math.fround(b0 + V.S * Rd.into(V, s, u, LN(z, 1), true).z);
    }
    FBF.farm.raise(V, M, g); if (FBF.stops) FBF.stops.raise(V, M, g); // the farmyard's buildings, and the gas stations'
    return M;
  }
  function patchFor(Wn, x, y, mode, out, z) { // build 199: the patch that the plane's middle (x, y) wants: home's at home, and in the valley the one whose middle lies within PATCH m of it (the patch as it stands when it does). z: its height. Under a tunnel's roof or a bridge's deck the mesh is the ground there (mode 2)
    const M = Wn.mesh, half = M.N * M.dg / 2;
    if (!(mode > 0)) { out[0] = -2; out[1] = -2; out[2] = 0; return out; }
    const cx = M.x0 + half, cy = M.y0 + half, keep = M.mode > 0 && Math.abs(x - cx) <= PATCH && Math.abs(y - cy) <= PATCH;
    out[0] = keep ? M.ix : Math.round((x - half) / PATCH); out[1] = keep ? M.iy : Math.round((y - half) / PATCH); out[2] = z !== undefined && FBF.road.under(valleyOf(Wn.Wd || Wn), x, y, z, M.mode === 2) ? 2 : 1; return out;
  }
  function valleyStart(Wd, g, at) { // build 199: a cruise's start in the valley, from its start in the sky g (proc/air.js's or proc/trim.js's start: along +y, over home): at the station VAL.s0, VAL.h0 over the
    // floor's middle there, heading down the valley's axis (turned about z by the axis's heading). at (proc/place.js): the point { x, y, z, th } to start at in place of that one
    const V = valleyOf(Wd), A = at || FBF.valley.axis(V, VAL.s0), z = at ? at.z : FBF.valley.height(V, A.x, A.y, VH).z + V.S * VAL.h0, ph = -A.th, c = Math.cos(ph), sn = Math.sin(ph);
    const v = [g.v[0] * c - g.v[1] * sn, g.v[0] * sn + g.v[1] * c, g.v[2]], qz = [0, 0, Math.sin(ph / 2), Math.cos(ph / 2)], q = g.q; // qz * q: the start's turn, then the turn about z
    const qq = [qz[3] * q[0] + qz[0] * q[3] + qz[1] * q[2] - qz[2] * q[1], qz[3] * q[1] - qz[0] * q[2] + qz[1] * q[3] + qz[2] * q[0], qz[3] * q[2] + qz[0] * q[1] - qz[1] * q[0] + qz[2] * q[3], qz[3] * q[3] - qz[0] * q[0] - qz[1] * q[1] - qz[2] * q[2]];
    return { v: v.map(Math.fround), q: qq, c: [Math.fround(A.x), Math.fround(A.y), Math.fround(z)], trim: g.trim, valley: true, at: A };
  }
  function bumps(M, amp, seed, tilt) { // build 198, the accept test's roll: bumps of up to amp m (Claude's numbers): three waves across each other and a finer noise, on a fall of tilt m a m along +y (none when 0),
    // all of it easing back to the ground's height over the mesh's outer 2 to 3.5 m
    const N = M.N, R = (k) => { let a = (seed * 2654435761 + k * 40503) >>> 0; a = Math.imul(a ^ (a >>> 15), 2246822519) >>> 0; a = Math.imul(a ^ (a >>> 13), 3266489917) >>> 0; return ((a ^ (a >>> 16)) >>> 0) / 4294967296; };
    const W = [0, 1, 2].map((k) => ({ L: 0.45 + 0.5 * R(k * 3), a: 2 * Math.PI * R(k * 3 + 1), p: 2 * Math.PI * R(k * 3 + 2) })), half = N * M.dg / 2;
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
      const x = M.x0 + i * M.dg, y = M.y0 + j * M.dg, e = Math.max(Math.abs(x), Math.abs(y)), fade = Math.max(0, Math.min(1, (half - 2 - e) / 1.5)), t = fade * fade * (3 - 2 * fade);
      let z = 0; for (const w of W) z += Math.sin(2 * Math.PI * (x * Math.cos(w.a) + y * Math.sin(w.a)) / w.L + w.p) / 3;
      z += 0.35 * (R(100000 + j * (N + 1) + i) - 0.5);
      M.h[j * (N + 1) + i] = Math.fround(t * (amp * z - (tilt || 0) * y));
    }
    return M;
  }
  const TRI = new Float64Array(9);
  function tri(M, i, j, up) { // the corners of cell (i, j)'s lower (up false) or upper triangle: x and y in the world, z over the ground's height
    const N1 = M.N + 1, x = M.x0 + i * M.dg, y = M.y0 + j * M.dg, d = M.dg, ha = M.h[j * N1 + i], hb = up ? M.h[(j + 1) * N1 + i + 1] : M.h[j * N1 + i + 1], hc = up ? M.h[(j + 1) * N1 + i] : M.h[(j + 1) * N1 + i + 1];
    TRI[0] = x; TRI[1] = y; TRI[2] = ha; TRI[3] = x + d; TRI[4] = up ? y + d : y; TRI[5] = hb; TRI[6] = up ? x : x + d; TRI[7] = y + d; TRI[8] = hc; return TRI;
  }
  function heightAt(Wn, x, y) { // the ground's height under (x, y): the mesh's triangle there, or outside it the flat ground (home's) or the valley's own (build 199)
    const M = Wn.mesh; if (!M) return Wn.ground;
    const u = (x - M.x0) / M.dg, v = (y - M.y0) / M.dg, i = Math.floor(u), j = Math.floor(v); if (!(i >= 0 && j >= 0 && i < M.N && j < M.N)) return M.mode > 0 ? FBF.valley.height(valleyOf(Wn.Wd || Wn), x, y, VH).z : Wn.ground;
    const fu = u - i, fv = v - j, N1 = M.N + 1, ha = M.h[j * N1 + i], hc = M.h[(j + 1) * N1 + i + 1];
    return Wn.ground + (fu >= fv ? ha + fu * (M.h[j * N1 + i + 1] - ha) + fv * (hc - M.h[j * N1 + i + 1]) : ha + fv * (M.h[(j + 1) * N1 + i] - ha) + fu * (hc - M.h[(j + 1) * N1 + i]));
  }
  function standZ(Wn, x, y) { // what the plane can stand on under (x, y): the ground as the step holds it, outside the step's mesh the valley's own, and a rock that lies there (forestlab/limbs.js's over; build 362)
    const z = stepZ(Wn, x, y), g = z > -1e30 ? z : heightAt(Wn, x, y), L = Wn.wood; return L && L.n > L.ri ? Math.max(g, L.over(x, y)) : g;
  }
  function stepZ(Wn, x, y) { // build 199: the ground's height under (x, y) as the step holds it (particle/frame.wgsl's groundZ): the mesh's triangle, or outside it home's flat ground, and in the valley none
    const M = Wn.mesh; if (!M) return Wn.ground;
    const u = (x - M.x0) / M.dg, v = (y - M.y0) / M.dg, i = Math.floor(u), j = Math.floor(v); if (!(i >= 0 && j >= 0 && i < M.N && j < M.N)) return M.mode > 0 ? -Infinity : Wn.ground;
    return heightAt(Wn, x, y);
  }
  function closest(px, py, pz, T, out) { // the point of triangle T (9 numbers) nearest to p (Ericson's ClosestPtPointTriangle; particle/frame.wgsl's triNear): out = its place, then 1 when it lies inside the face
    const ax = T[0], ay = T[1], az = T[2], abx = T[3] - ax, aby = T[4] - ay, abz = T[5] - az, acx = T[6] - ax, acy = T[7] - ay, acz = T[8] - az, apx = px - ax, apy = py - ay, apz = pz - az;
    const set = (x, y, z, f) => { out[0] = x; out[1] = y; out[2] = z; out[3] = f; return out; };
    const d1 = abx * apx + aby * apy + abz * apz, d2 = acx * apx + acy * apy + acz * apz; if (d1 <= 0 && d2 <= 0) return set(ax, ay, az, 0);
    const bpx = px - T[3], bpy = py - T[4], bpz = pz - T[5], d3 = abx * bpx + aby * bpy + abz * bpz, d4 = acx * bpx + acy * bpy + acz * bpz; if (d3 >= 0 && d4 <= d3) return set(T[3], T[4], T[5], 0);
    const vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) { const v = d1 / (d1 - d3); return set(ax + v * abx, ay + v * aby, az + v * abz, 0); }
    const cpx = px - T[6], cpy = py - T[7], cpz = pz - T[8], d5 = abx * cpx + aby * cpy + abz * cpz, d6 = acx * cpx + acy * cpy + acz * cpz; if (d6 >= 0 && d5 <= d6) return set(T[6], T[7], T[8], 0);
    const vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) { const w = d2 / (d2 - d6); return set(ax + w * acx, ay + w * acy, az + w * acz, 0); }
    const va = d3 * d6 - d5 * d4; if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / ((d4 - d3) + (d5 - d6)); return set(T[3] + w * (T[6] - T[3]), T[4] + w * (T[7] - T[4]), T[5] + w * (T[8] - T[5]), 0); }
    const dn = 1 / (va + vb + vc), v = vb * dn, w = vc * dn; return set(ax + abx * v + acx * w, ay + aby * v + acy * w, az + abz * v + acz * w, 1);
  }
  const CQ = new Float64Array(4);
  function meshPlane(M, px, py, pz, r, out) { // build 198: the mesh's plane for a ball of radius r at p (a wheel's rim; 0 for any other joint; pz over the ground's height): out = (normal, p's height over the plane).
    // Above the ground: the plane square to the way from the nearest point of the triangles in the 3 by 3 cells around p (a ridge or a corner turns the plane as a wheel rolls over it),
    // or the face's own plane when that point lies inside a face. Under it: the face of the triangle under p. Returns false outside the mesh (the flat ground there)
    const u = (px - M.x0) / M.dg, v = (py - M.y0) / M.dg, i = Math.floor(u), j = Math.floor(v), N = M.N; if (!(i >= 0 && j >= 0 && i < N && j < N)) return false;
    const fu = u - i, fv = v - j, up = fu < fv, T = tri(M, i, j, up), e1x = T[3] - T[0], e1y = T[4] - T[1], e1z = T[5] - T[2], e2x = T[6] - T[0], e2y = T[7] - T[1], e2z = T[8] - T[2];
    let nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x; const nl = Math.hypot(nx, ny, nz); nx /= nl; ny /= nl; nz /= nl;
    const hz = pz - (T[2] - (nx * (px - T[0]) + ny * (py - T[1])) / nz); // p's height over the face along z
    if (hz < 0) { out[0] = nx; out[1] = ny; out[2] = nz; out[3] = nx * (px - T[0]) + ny * (py - T[1]) + nz * (pz - T[2]) - r; return out; }
    let best = Infinity, qx = 0, qy = 0, qz = 0, fx = 0, fy = 0, fz = 1, inside = 0;
    for (let jj = Math.max(0, j - 1); jj <= Math.min(N - 1, j + 1); jj++) for (let ii = Math.max(0, i - 1); ii <= Math.min(N - 1, i + 1); ii++) for (let t = 0; t < 2; t++) {
      const U = tri(M, ii, jj, t === 1), q = closest(px, py, pz, U, CQ), dx = px - q[0], dy = py - q[1], dz = pz - q[2], d2 = dx * dx + dy * dy + dz * dz;
      if (d2 < best) { best = d2; qx = q[0]; qy = q[1]; qz = q[2]; inside = q[3];
        const ax = U[3] - U[0], ay = U[4] - U[1], az = U[5] - U[2], bx = U[6] - U[0], by = U[7] - U[1], bz = U[8] - U[2]; fx = ay * bz - az * by; fy = az * bx - ax * bz; fz = ax * by - ay * bx; const fl = Math.hypot(fx, fy, fz); fx /= fl; fy /= fl; fz /= fl; }
    }
    const d = Math.sqrt(best);
    if (inside || !(d > 1e-9)) { out[0] = fx; out[1] = fy; out[2] = fz; out[3] = fx * (px - qx) + fy * (py - qy) + fz * (pz - qz) - r; return out; }
    out[0] = (px - qx) / d; out[1] = (py - qy) / d; out[2] = (pz - qz) / d; out[3] = d - r; return out;
  }
  function sit(St, on, th) { // build 198: the plane on a level floor (the sit test's set-down, tools/sit_test.js): the pitch th at which its first wheel's rim and its first pin's tip both touch the floor (from build 177
    // the design's stance: proc/grow.js hangs each axle a wheel's radius over the floor of its stance), or the pitch th given; and its lowest point at that pitch (a wheel's rim counts: its radius under its joint).
    // on(i): the joints that count (all when none)
    const P = St.pos, r = FBF.PHYS.build.gear.radius, ok = on || (() => true), K = St.gearKind;
    if (th === undefined) { const w0 = St.wheels.filter(ok)[0], p0 = St.pins[0], dy = P[w0 * 4 + 1] - P[p0 * 4 + 1], dz = P[p0 * 4 + 2] - P[w0 * 4 + 2]; th = Math.atan2(dz, dy) + Math.asin(r / Math.hypot(dy, dz)); } // the axle stands r over the pin's tip, square to the floor
    let low = Infinity; const sn = Math.sin(th), cs = Math.cos(th);
    for (let i = 0; i < St.n; i++) if (ok(i)) low = Math.min(low, P[i * 4 + 1] * sn + P[i * 4 + 2] * cs - (K && K[i] === 1 ? r : 0));
    return { th: th, low: low, q: [Math.sin(th / 2), 0, 0, Math.cos(th / 2)] };
  }
  function make(St) { // the scene for a frame St at its rest place: the capsules, the ground, the throws
    const wing = (k) => St.part[k] === 'wing' || St.part[k] === 'spar', at = (k, e) => St.lnk[k * 4 + e] * 4;
    let le = -Infinity, eng = 0, low = Infinity, front = -Infinity;
    for (let i = 0; i < St.n; i++) low = Math.min(low, St.pos[i * 4 + 2]);
    for (let k = 0; k < St.nS; k++) if (wing(k)) for (let e = 0; e < 2; e++) front = Math.max(front, St.pos[at(k, e) + 1]); // the wing's foremost edge
    for (let k = 0; k < St.nS; k++) if (!wing(k)) for (let e = 0; e < 2; e++) if (St.pos[at(k, e) + 1] > front) eng = Math.max(eng, Math.abs(St.pos[at(k, e)])); // the outer engines: the widest part ahead of the wing (the nacelles, or the booms' noses on a plane with none)
    for (let k = 0; k < St.nS; k++) if (wing(k)) for (let e = 0; e < 2; e++) { const x = Math.abs(St.pos[at(k, e)]); if (x > eng + W.clear && x < eng + W.clear + 2 * W.thick) le = Math.max(le, St.pos[at(k, e) + 1]); } // the leading edge where the arms meet it
    const ground = low - W.drop, crotch = ground + 0.05, bend = low - W.thick; // a low fork: the trunk splits just above the ground, and the arms turn upright the thick arm's radius below the plane
    const face = le + W.gap, inner = eng + W.clear, ty = face + W.trunk, caps = [{ a: [0, ty, ground - 0.3], b: [0, ty, crotch], r: W.trunk }];
    const arm = (side, r) => { // an arm: from the crotch out and up to where it turns upright, then straight up, its front face at y = face
      const x = side * (inner + r), y = face + r;
      caps.push({ a: [0, ty, crotch], b: [x, y, bend], r: r }, { a: [x, y, bend], b: [x, y, W.top], r: r });
      return { x: x, y: y, r: r };
    };
    const L = arm(-1, W.thick), R = arm(1, W.thin);
    for (const c of caps) { c.a = c.a.map(Math.fround); c.b = c.b.map(Math.fround); c.r = Math.fround(c.r); } // build 183: the scene's numbers as the GPU holds them (f32), so that the CPU step and the GPU push from the same floor and the same tree
    return { caps: caps, ground: Math.fround(ground), mesh: mesh(), home: [0, 0, 0], dir: [0, 1, 0], speeds: W.speeds.slice(), arms: { thick: L, thin: R }, leadingEdge: le, engines: eng, W: W };
  }
  function throwVelocity(Wd, speed) { // a throw at speed (m/s) along the throw's direction, aimed up so that it reaches the arms at home's height: up by g t / 2, t the time across the gap
    const t = Wd.W.gap / speed, d = Wd.dir; return [d[0] * speed, d[1] * speed, d[2] * speed + 0.5 * FBF.PHYS.g * t];
  }
  function boxOf(St) { // how far the plane reaches from its balance point, in the design's axes (m): the lowest x, y and z, then the highest. One box for all of the frame's forms, each round its own balance point
    const b = [0, 0, 0, 0, 0, 0], P = St.pos, m = St.jointMass; for (let f = 0; f < (St.forms || 1); f++) { const on = (i) => !St.fmJ || ((St.fmJ[i] >> f) & 1) === 1, c = [0, 0, 0]; let M = 0; for (let i = 0; i < St.n; i++) if (on(i)) { M += m[i]; for (let a = 0; a < 3; a++) c[a] += m[i] * P[i * 4 + a]; }
      for (let i = 0; i < St.n; i++) if (on(i)) for (let a = 0; a < 3; a++) { const d = P[i * 4 + a] - c[a] / M; if (d < b[a]) b[a] = d; if (d > b[3 + a]) b[3 + a] = d; } }
    return b;
  }
  const CELL = [0.24, 0.16], AT = new Map(); // build 288: how long a part's box is along the span and along the plane (m)
  function partsOf(St, on, c, out) { // build 288: the plane that stands (on: its joints) as a row of boxes, one for each stretch of CELL that holds a joint, each from the lowest x, y and z of its joints to the highest, from the balance point c on. For the wood on its way (forestlab/limbs.js): beside the fuselage behind the wing, and under the wing beside the legs, the plane is not there. out: b holds the numbers of the boxes, n their count
    const P = St.pos, b = out.b; let n = 0; AT.clear(); for (let i = 0; i < St.n; i++) { if (!on[i]) continue; const x = P[i * 4] - c[0], y = P[i * 4 + 1] - c[1], z = P[i * 4 + 2] - c[2], k = Math.floor(x / CELL[0]) * 4096 + Math.floor(y / CELL[1]); let o = AT.get(k); if (o === undefined) { if (6 * n + 6 > b.length) { out.n = 0; return out; } o = 6 * n++; AT.set(k, o); b[o] = b[o + 3] = x; b[o + 1] = b[o + 4] = y; b[o + 2] = b[o + 5] = z; continue; }
      if (x < b[o]) b[o] = x; else if (x > b[o + 3]) b[o + 3] = x; if (y < b[o + 1]) b[o + 1] = y; else if (y > b[o + 4]) b[o + 4] = y; if (z < b[o + 2]) b[o + 2] = z; else if (z > b[o + 5]) b[o + 5] = z; }
    out.n = n; return out;
  }
  function slotOf(h, dmax) { // an impact's slot (build 122): h / 2^j for the least j (at most FBF.SOLVE.touch.fine) with h / 2^j <= dmax, the longest slot that each approaching contact allows; returns j
    let j = 0, d = h; const fine = FBF.SOLVE.touch.fine; while (d > dmax && j < fine) { d *= 0.5; j++; } return j;
  }
  function numbers(St) { // the world's numbers for the step (the particle engine and test/cpu_step.js): the capsules and the ground, wood on bark as stiff as a stick along its length (E a^2 / L), the ground
    // softer by the square of the contact times, the friction, the contact rules (FBF.SOLVE.touch), the stop speed, and the finest slot of an impact (h / 2^fine)
    const Wd = make(St), C = FBF.PHYS.build, P = FBF.PHYS, T = FBF.SOLVE.touch, kw = C.wood * C.stick.width * C.stick.width / C.stick.length; Wd.nFork = Wd.caps.length; valleyOf(Wd); // build 202: and the start's tree (valleyOf puts it in)
    return { caps: Wd.caps, ground: Wd.ground, mesh: Wd.mesh, wheel: C.gear.radius, leg: C.gear.leg, legBack: C.gear.back, legRise: 1 / C.gear.rise, turf: C.turf, kw: kw, kgd: kw * (C.contactTime / C.groundTime) * (C.contactTime / C.groundTime), mu: P.course.friction, roll: P.course.wheel, g: P.g, margin: T.margin, K: T.planes, slide: T.slide, stop: P.course.stopSpeed, fine: T.fine, Wd: Wd, box: boxOf(St), pk: FBF.pickups ? FBF.pickups.make() : null }; // build 203: pk, a flight's band pickups (proc/pickups.js) // build 198: the mesh, and a wheel's radius (its rim touches)
  }
  const GP = new Float64Array(4);
  function gap(Wd, x, y, z) { // build 181: from the point (x, y, z) to the scene's nearest surface (m): the ground (build 198: its mesh) or a capsule's wood. A forest's wood says itself whether the plane's way meets it (forestlab/limbs.js's meets)
    let g = z - Wd.ground; if (Wd.mesh) { const m = meshPlane(Wd.mesh, x, y, z - Wd.ground, 0, GP); if (m) g = m[3]; else if (Wd.mesh.mode > 0) g = z - heightAt(Wd, x, y); } // build 199: the valley's own height outside the mesh
    for (let i = 0; i < Wd.caps.length; i++) { const c = Wd.caps[i], a = c.a, b = c.b, ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], L2 = ux * ux + uy * uy + uz * uz;
      let t = L2 > 0 ? ((x - a[0]) * ux + (y - a[1]) * uy + (z - a[2]) * uz) / L2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = x - a[0] - t * ux, dy = y - a[1] - t * uy, dz = z - a[2] - t * uz, d = Math.sqrt(dx * dx + dy * dy + dz * dz) - c.r; if (d < g) g = d; }
    return g;
  }
  return { make: make, numbers: numbers, throwVelocity: throwVelocity, slotOf: slotOf, partsOf: partsOf, gap: gap, standZ: standZ, W: W, MESH: MESH, mesh: mesh, bumps: bumps, heightAt: heightAt, meshPlane: meshPlane, closest: closest, tri: tri, sit: sit, patch: patch, patchFor: patchFor, valleyOf: valleyOf, valleyStart: valleyStart, roadStart: roadStart, treeCaps: treeCaps, TREE: TREE, VAL: VAL, PATCH: PATCH, stepZ: stepZ };
})();
