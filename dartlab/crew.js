// Charlotte the spider on the paper dart (spec 11.2): she mends one part at a time, the control surfaces and the tail first, then the worst place. Her webs hold a place while she works on it, and the crease comes flat. A faint line of the crease stays on the paper.
// She works only while the dart moves. "Stopped is stopped" (Tony, 2026-12-30).
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.dartcrew = (function () {
  'use strict';
  function make(D) { // where she sits, and what she knows of the sheet: the ways between its points, and the bends and edges round each point
    const S = D.S, n = S.n; let G = S.ways; if (!G) { G = S.ways = { to: Array.from({ length: n }, () => []), hin: Array.from({ length: n }, () => []), edg: Array.from({ length: n }, () => []), first: new Uint8Array(n) }; S.ed.forEach((e, i) => { G.to[e.a].push([e.b, e.L]); G.to[e.b].push([e.a, e.L]); G.edg[e.a].push(i); G.edg[e.b].push(i); }); S.hi.forEach((h, i) => { G.hin[h.a].push(i); G.hin[h.b].push(i); }); for (const s of ['L', 'R']) for (const k of ['hinge', 'back', 'tail', 'rudder']) for (const i of S.chains[s][k]) G.first[i] = 1; }
    const home = S.chains.L.fold[Math.round(S.chains.L.fold.length * 0.55)]; return { at: home, to: home, path: [], on: 0, job: -1, left: 0, state: 'sit', mends: 0, t: 0, scar: new Float32Array(S.nH), stop: false, need: 0 };
  }
  function harm(S, i) { // how much the paper round the point i is out of shape (rad, and a wrinkled edge counts by its share)
    const G = S.ways; let h = 0; for (const j of G.hin[i]) h += Math.abs(S.hp[j]); for (const e of G.edg[i]) h += 3 * (1 - S.er[e] / S.eL[e]); return h;
  }
  function way(S, a, b) { // the shortest way over the sheet from the point a to b
    const G = S.ways.to, d = new Float64Array(S.n).fill(1e9), f = new Int32Array(S.n).fill(-1), done = new Uint8Array(S.n); d[a] = 0; for (;;) { let k = -1; for (let i = 0; i < S.n; i++) if (!done[i] && d[i] < 1e8 && (k < 0 || d[i] < d[k])) k = i; if (k < 0 || k === b) break; done[k] = 1; for (const [q, l] of G[k]) if (d[k] + l < d[q]) { d[q] = d[k] + l; f[q] = k; } } const p = []; for (let k = b; k >= 0; k = f[k]) p.push(k); return p.reverse();
  }
  function pick(D, C) { // the next crease: a control surface or the tail first, then the worst
    const S = D.S, P = FBF.dart.P; let b = -1, v = 0; C.need = 0; for (let i = 0; i < S.n; i++) { const h = harm(S, i); if (h < P.worth) continue; C.need++; const w = h + (S.ways.first[i] ? 100 : 0); if (w > v) { v = w; b = i; } } return b;
  }
  function step(D, C, dt) { // dt s of the game
    const S = D.S, P = FBF.dart.P; C.t += dt; if (C.state === 'sit') { if (D.t - C.last < 0.05) return; C.last = D.t; const b = pick(D, C); if (b < 0) return; C.job = b; C.path = way(S, C.at, b); C.on = 0; C.state = C.path.length > 1 ? 'walk' : 'work'; C.left = P.mend; }
    if (C.state === 'walk') { let go = P.walk * dt; while (go > 0 && C.path.length > 1) { const a = 3 * C.path[0], b = 3 * C.path[1], l = Math.hypot(S.x[a] - S.x[b], S.x[a + 1] - S.x[b + 1], S.x[a + 2] - S.x[b + 2]) || 1e-6, rest = l * (1 - C.on); if (go < rest) { C.on += go / l; go = 0; } else { go -= rest; C.on = 0; C.path.shift(); C.at = C.path[0]; } } if (C.path.length < 2) { C.at = C.job; C.state = 'work'; C.left = P.mend; } return; }
    if (C.state === 'work') { const G = S.ways, k = Math.min(1, dt / Math.max(dt, C.left)), done = C.left <= dt; for (const j of G.hin[C.job]) { C.scar[j] = Math.max(C.scar[j], Math.min(1.5, Math.abs(S.hp[j]))); S.hp[j] *= 1 - k; S.hw[j] = done ? 1 : P.web; if (done) { S.hp[j] = 0; S.hs[j] = 1; } } for (const e of G.edg[C.job]) { S.er[e] += (S.eL[e] - S.er[e]) * k; if (done) S.er[e] = S.eL[e]; } C.left -= dt; if (done) { C.mends++; C.state = 'sit'; C.last = -1; } }
  }
  return { make: make, step: step, harm: harm };
})();
