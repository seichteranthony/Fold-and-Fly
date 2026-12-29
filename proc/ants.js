// The Hundred Ants (spec 11.4): five of them become a stick, twenty hold a big part that breaks loose, forty fire a gun. proc/board.js brings them aboard and seats them. This module counts them and has their work.
// Tony, 2026-12-28, 21:21: "I actually like the idea that the ants can just become sticks... they just get papered over and have antennae poking out the seam. / And the ants are a second large part save. They grab while the spider is busy. They regen 1 a second. 5 ants make a stick. 20 ants grab a part. 40 ants fire a gun. It should prefer large part saves to guns. /
// The ants should nust be little caligraphy 8s with checks across and the sticks are just wto likes with 5 little 8s in the span."
// - The count (n): the ants that are free, AN.most at the most with those who hold a part or a gun. One comes back each second
// - The grab (scan, pulse): Charlotte's webs hold one part of the plane at a time (proc/webs.js). While they are on one, twenty ants take the next part of AN.least joints or more that hangs loose. In the step their hold is the same as her webs': the log names their part's box for one step, and then hers again. A web stays on its stick until glue holds it or it stretches too
//   far (particle/frame.wgsl's webS), so both parts are held from then on. They let go once its seam is glued or once she takes the part over, and come back. If the part is lost, they are lost with it
// - The sticks (want, work): five ants run to a broken stick and are one from then on: a part that the step builds as it builds hers (kind 7 of the log), with nothing out of the inventory. The step keeps a mark on it, so the brush draws it as ants (render/brush.wgsl's K_ANTS and K_FEEL), also under paper. In the part that they hold they take the place of cracked sticks too, and elsewhere of the
//   sticks that are snapped or missing. They keep twenty back for a grab. When such a stick breaks off, its ants are gone
// - The gun (gun): forty of them serve one, for the weapons' code. They leave it at once when fewer than twenty are free and a part breaks loose
// They do all of this in flight. On the ground the float, Charlotte's webs and her crane do the work
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.ants = (function () {
  'use strict';
  const AN = { most: 100, back: 1, stick: 5, grab: 20, gun: 40, least: 6, ropes: 4, apart: 0.03, run: 1.6, quick: 0.12, soon: 0.3, again: 12, foot: 0.0024, body: 0.0075 }; // most to gun: Tony's numbers, the others Claude's
  // least: a part of fewer joints is no big one. ropes: they stand along so many of the sticks at its seam, five on each, and apart: no nearer to each other than this (m), where there is a choice. run: how fast they run (m/s), quick: the least time of a way (s). soon: s between two groups that leave. again: steps between two looks at new cracks in their part. body: how long one is (m)
  const make = () => ({ n: AN.most, grab: null, gun: 0, wants: false, squads: [], wait: 0, w: null, seen: -1, made: 0, saves: 0, lost: 0 }), len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), out = (H) => (H.grab ? AN.grab : 0) + H.gun + AN.stick * H.squads.length;
  const holds = (B) => !!B.hive.grab, has = (H, s) => !!H && !!H.grab && H.w.inW[s] > 0; // does the stick s belong to the part that they hold
  const there = (S, j) => S.on[j] === 1 && S.gone[j] === 0, mid = (St, s) => [0, 1, 2].map((c) => 0.5 * (St.pos[St.lnk[s * 4] * 4 + c] + St.pos[St.lnk[s * 4 + 1] * 4 + c]));
  const sat = (B) => B.list[FBF.board.ORDER.indexOf('ants')];
  // ---- what goes into the log, once for each answer of the step, after Charlotte's plan (proc/spider.js)
  function scan(H, S, k) { // the next big part that hangs loose, besides the one that her webs are on: its joints into H.w
    const her = S.wb, w = H.w || (H.w = FBF.webs.make(S.St)); w.off1 = her.off1; w.no.set(her.no); for (let j = 0; j < S.St.n; j++) if (her.pick[j] || FBF.webs.inside(her, j)) w.no[j] = Infinity;
    if (!FBF.webs.find(w, S, k)) return false; let own = 0; for (let j = 0; j < S.St.n; j++) if (w.found[j] && !her.pick[j]) own++; return own >= AN.least; }
  function box(I, k, B, on) { const put = FBF.inputs.insert; return put(I, k, 19, 0, B[0], B[1]) && put(I, k, 19, 1, B[2], B[3]) && put(I, k, 19, 2, B[4], B[5]) && put(I, k, 19, 3, on, 0); }
  function pulse(H, S, I, k) { const her = S.wb; H.grab.at = k; if (!box(I, k + 1, H.w.box, 1)) return false; return her.on ? box(I, k + 2, her.box, 1) : FBF.inputs.insert(I, k + 2, 19, 3, 0, 0); } // their part's box for one step, and then hers again
  function take(H, S, I, k) { // twenty of them take the part in H.w. Those at the gun leave it for that
    if (H.n < AN.grab) { H.n += H.gun; H.gun = 0; } if (H.n < AN.grab) return; const w = H.w; FBF.webs.box(w, S); w.on = true; w.kind = 0; w.ln = 0; w.ver = -1; w.inW.fill(0); w.pick.set(w.found); w.mine = w.size; if (tail(S, w)) for (let j = 0; j < S.St.n; j++) if (S.wb.pick[j] && !w.pick[j]) { w.pick[j] = 1; w.mine++; } FBF.webs.parts(w, S); H.n -= AN.grab; H.grab = { at: k, t: 0, R: [], from: null }; pulse(H, S, I, k); }
  function tail(S, w) { // does her part hang on the end of theirs alone? Then it is a piece of what they hold, and their seam is the one at the plane
    const her = S.wb, L = S.St.lnk; let any = false; for (let i = 0; i < her.ln; i++) { const s = her.list[i]; if (s >= S.St.nS || her.inW[s] !== 1) continue; if (!w.found[her.pick[L[s * 4]] ? L[s * 4 + 1] : L[s * 4]]) return false; any = true; } return any; }
  function drop(H, safe) { if (safe) { H.n += AN.grab; H.saves++; } else H.lost++; H.grab = null; H.w.on = false; H.w.ln = 0; H.w.inW.fill(0); }
  function keep(H, S, I, k) { // the part that they hold, after a new look at the plane: is it glued, or Charlotte's now, or gone? And new cracks in it
    const w = H.w, her = S.wb; let on = 0, own = 0; for (let j = 0; j < S.St.n; j++) if (w.pick[j] && S.gone[j] === 0) { on++; if (!her.on || !her.pick[j]) own++; } if (2 * on < w.mine) return drop(H, false); FBF.webs.parts(w, S); if (w.edge === 0 || own < Math.min(AN.least, w.mine)) return drop(H, true);
    if (k - H.grab.at >= AN.again) for (let i = 0; i < w.ln; i++) { const s = w.list[i]; if (s < S.St.nS && FBF.webs.hurt(S, s) && (S.mrk[s] & FBF.webs.WEB) === 0 && S.gone[S.St.lnk[s * 4]] === 0 && S.gone[S.St.lnk[s * 4 + 1]] === 0) { pulse(H, S, I, k); break; } } }
  function want(H, S, from) { // the broken stick that five of them become next, or -1: first at the seam of the part that they hold, then in that part, then a snapped or missing one anywhere, and each time the nearest
    const St = S.St, w = H.w, her = S.wb; let b = -1, m = Infinity; for (let p = 0; p < St.nS; p++) { const q = S.mrk[p]; if (q === 0 || (St.wire && St.wire[p])) continue; if (!there(S, St.lnk[p * 4]) || !there(S, St.lnk[p * 4 + 1]) || (her.on && her.inW[p] > 0) || S.nx === p + 1 || ((q & 64) !== 0 && S.reach[p] !== 1) || H.squads.some((z) => z.p === p)) continue;
      const mine = has(H, p) ? w.inW[p] : 0, c = FBF.spider.can(S, p); if (c !== 1 && !(c === 3 && mine)) continue; const d = len(mid(St, p), from) + (mine ? 10 * (mine - 1) : 100); if (d < m) { m = d; b = p; } } return b; }
  function clear(I, s) { for (let i = I.n - 1; i >= I.read && I.step[i] >= s; i--) if (I.step[i] === s && (I.v[i * 4] === 7 || I.v[i * 4] === 8)) return false; return true; } // no other part joins or leaves the plane in the step s: it takes one
  function join(S, I, k, p) { // five of them are the stick p from the step k + 1 on
    if (!FBF.inputs.insert(I, k + 1, 7, p, 0, 1)) return false; if (S.qn < S.qs.length) { S.qs[S.qn] = k + 1; S.qp[S.qn] = p; S.qv[S.qn] = 0; S.qn++; } FBF.spider.apply(S, p); return true; } // (as Charlotte's own parts, so her copy of the plane keeps it until a read shows it)
  function work(B, S, I, k, on) { // k: the newest step that the CPU recorded. on: the plane flies and time runs
    const H = B.hive, M = sat(B); S.hive = H; if (!M.on || M.j < 0 || !M.seat) { if (H.grab) drop(H, true); H.n += AN.stick * H.squads.length; H.squads.length = 0; return; }
    const busy = !on || !I.live || S.reel || S.back || S.k < S.until || (FBF.slide && FBF.slide.shown()); if (busy) { if (H.grab && (S.reel || S.back)) drop(H, true); return; }
    if (H.seen !== S.ver) { H.seen = S.ver; if (H.grab) keep(H, S, I, k); if (!H.grab && S.wb.on && S.wb.kind === 0 && H.n + H.gun >= AN.grab && scan(H, S, k)) take(H, S, I, k); }
    for (let i = 0; i < H.squads.length; i++) { const z = H.squads[i]; if (z.t < z.T) continue; const c = FBF.spider.can(S, z.p); if (c !== 1 && c !== 3) { H.squads.splice(i--, 1); H.n += AN.stick; continue; } if (!clear(I, k + 1)) break; if (join(S, I, k, z.p)) { H.squads.splice(i, 1); H.made++; } break; }
    if (H.wait <= 0 && H.n >= AN.stick + (H.grab ? 0 : AN.grab)) { const p = want(H, S, M.p); if (p >= 0) { const to = mid(S.St, p); H.n -= AN.stick; H.wait = AN.soon; H.squads.push({ p: p, t: 0, a: M.p.slice(), b: to, T: Math.max(AN.quick, len(M.p, to) / AN.run) }); } } }
  function gun(B, yes) { const H = B.hive; H.wants = !!yes && sat(B).on; return H.gun === AN.gun; } // for the weapons' code: does it want them at a gun, and do forty of them stand at it now
  // ---- a drawn frame, dt s of game time after the last one
  function tick(W, B, M, dt, first, Sx) {
    const H = B.hive; if (!M.on) return; if (!first) { H.wait -= dt; H.n = Math.min(AN.most - out(H), H.n + AN.back * dt); for (const z of H.squads) z.t += dt; if (H.grab) H.grab.t += dt; }
    if (H.gun && !H.wants) { H.n += H.gun; H.gun = 0; } else if (H.wants && !H.gun && H.n >= AN.gun) { H.gun = AN.gun; H.n -= AN.gun; }
    const g = H.grab; if (!g) return; if (!g.from) g.from = M.p.slice(); const Q = seam(W.St, Sx, H.w), live = new Set(Q.map((q) => q.s)); g.R = g.R.filter((r) => live.has(r.s)); for (const q of choose(Q.filter((q) => !g.R.some((r) => r.s === q.s)), g.R, g.from)) g.R.push(q);
  }
  function seam(St, Sx, w) { // the damaged sticks between their part and the rest of the plane: { s, a, b, p }, a its joint on the plane, b the one on the part, p its middle
    const r = []; for (let i = 0; i < w.ln; i++) { const s = w.list[i]; if (s >= St.nS || w.inW[s] !== 1 || (Sx.mrk[s] & 64) !== 0 || (Sx.mrk[s] & 39) === 0) continue; let a = St.lnk[s * 4], b = St.lnk[s * 4 + 1]; if (w.pick[a]) { const c = a; a = b; b = c; } if (Sx.on[a] && Sx.on[b]) r.push({ s: s, a: a, b: b, p: mid(St, s) }); } return r; }
  function choose(Q, had, from) { // on which of them they stand, besides those that they have: the nearest first, then each time the one that is farthest from the others
    const R = had.slice(), n = R.length; while (R.length < AN.ropes && R.length - n < Q.length) { let b = null, m = -Infinity; for (const q of Q) { if (R.includes(q)) continue; const d = R.length ? Math.min(...R.map((r) => len(r.p, q.p))) : -len(q.p, from); if (d > m) { m = d; b = q; } } if (R.length > 1 && m < AN.apart) break; R.push(b); } return R.slice(n); }
  // ---- the picture: those who hold a part, and those who run
  const F9 = [0, 0, 0], U9 = [0, 0, 0], O9 = [0, 0, 0];
  function lay(f, d, o) { const l = Math.hypot(d[0], d[1], d[2]); if (!(l > 1e-6)) return 0; const z = Math.abs(d[2]) > 0.9 * l ? [0, -1, 0] : [0, 0, 1]; let g = 0, m = 0; for (let c = 0; c < 3; c++) { f[c] = d[c] / l; g += z[c] * f[c]; } for (let c = 0; c < 3; c++) { U9[c] = z[c] - g * f[c]; m += U9[c] * U9[c]; } m = Math.sqrt(m) || 1; for (let c = 0; c < 3; c++) { U9[c] /= m; o[c] = AN.foot * U9[c]; } return l; } // a way along d, with its own up, and the place of their feet from the line
  function each(W, B, M, draw) { // draw(id, joint, their place from it, their way, its up, q). q.at: how far along the way each of them is (mm)
    const H = B.hive, P = W.St.pos, D = [0, 0, 0]; if (H.grab && H.grab.t > AN.quick) for (const r of H.grab.R) for (let e = 0; e < 2; e++) { const a = e ? r.b : r.a, b = e ? r.a : r.b; for (let c = 0; c < 3; c++) D[c] = P[b * 4 + c] - P[a * 4 + c]; const l = 1000 * lay(F9, D, O9); if (l) draw(2 * r.s + e, a, O9, F9, U9, { at: e ? [0.1 * l, 0.3 * l] : [0.1 * l, 0.3 * l, 0.5 * l], run: 0, t: M.clock + 0.37 * r.s + e, live: false }); } // three on the plane's side of the break and two on the part's: five that hold each other
    for (const z of H.squads) { const u = Math.min(1, z.t / z.T), j = W.St.lnk[z.p * 4]; for (let c = 0; c < 3; c++) D[c] = z.b[c] - z.a[c]; const l = 1000 * lay(F9, D, O9), b = 1000 * AN.body; if (!l) continue; for (let c = 0; c < 3; c++) O9[c] += z.a[c] - P[j * 4 + c]; draw(1e5 + z.p, j, O9, F9, U9, { at: [0, 1, 2, 3, 4].map((i) => Math.max(0, u * l - i * b)), run: 1, t: z.t, live: true }); }
  }
  function place(B, W) { const H = B.hive, r = H.grab && H.grab.R[0]; return r ? { p: J3(W.St, r.a), to: r.p } : null; } // where the small viewport looks while they hold a part
  const J3 = (St, j) => [St.pos[j * 4], St.pos[j * 4 + 1], St.pos[j * 4 + 2]];
  return { AN: AN, make: make, work: work, tick: tick, gun: gun, holds: holds, has: has, seam: seam, choose: choose, scan: scan, want: want, clear: clear, each: each, place: place };
})();
