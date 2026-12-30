// The size of the player's plane on the flying page (fly/). The builder designs one plane for all sizes, and it shows that plane with a count of engines. This file lets the flight have that count too, and it tells the builder which count the flight has.
// Tony, 2026-12-30: "I made a plane but it said only 2 engines but I made it with 3..." and "it should always be designing an all sizes plane."
//   stand  the plane that stands at home: the start plane for one engine, and the whole plane of its size for more. The game builds a plane back to its last size after Home part by part, from the start plane on. With an even count of engines a swept wing stands at other places than the start plane's,
//          so it broke there. On this page the plane stands at home in its whole size
//   begin  at the page's start: a new flight begins with the builder's count. A flight that goes on grows or shrinks to it with the game's own slides, once the change of its shape is over (tick)
//   home   the plane goes home, and stands there in the size that the player has then
//   gives  the parts for that growth come with the design, so the flight has them on board
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.begin = (function () {
  'use strict';
  const LY = FBF.layout, V = { want: 0, asked: 0, told: 0 }; // want: the count of engines that the flight still has to reach, or 0. asked: 1 once the spider was asked for it, 2 once she has heard it. told: the count that the storage has
  const ROAD = 5; // the most engines that start on the road by the farm, the game's own largest plane. A plane with more starts in the air over the valley: its wing is too wide for the trees there, and with a swept wing too heavy for the two wheels under its middle
  const form = (r) => 2 * (r - 1), mine = (G) => !!LY.now && !!G.grow && !!G.Wn && !!G.Wn.pk && !G.testing && !G.arena; // form: the plane of r engines with its cabin (proc/grow.js's forms). mine: the player flies a plane of the builder
  function stand(G, r) { // the plane that stands at home (proc/main.js's Gr) gets r engines. Gr.base: the game's own start plane, which stays the one that she builds from
    const F = FBF, St = G.St, B = G.Gr.base || G.Gr; if ((G.Gr.count || 1) === r) return; if (r === 1) { G.Gr = B; F.main.internals.valleyStarts(); return; }
    const on = F.grown.whole(St, form(r)), img = F.grown.image(St, on, form(r)), zs = F.grown.props(St, on).map((j) => St.pos[j * 4 + 2]), fly = Object.assign({}, B.fly); img.La = F.air.solved(G.Air, St, img);
    const lv = F.trim.level(G.Tr, { on: on, c: img.c, M: img.M, mrk: img.mrk, vane: null }, fly.pull), t = lv.r; Object.assign(fly, { props: zs.length, pull0: lv.pull, eng0: r, mask0: F.grown.mask(St, on, null), act: t.ok ? F.trim.numbers(t) : null, level0: t.ok ? t.level : lv.pull * r, bands0: Math.max(B.fly.bands0 * r, Math.ceil(fly.endless[r - 1])) }); // (as proc/main.js's plant does for the start plane)
    fly.glideSky = t.ok ? F.trim.start(t, G.Wn.Wd) : F.air.start(G.Air, St, G.Wn.Wd, { model: F.air.view(G.Air, St, on, img.mrk, null).model, cg: img.c, zs: zs, pull: fly.pull, M: img.M }); const m = F.keeper.motorOf({ pk: { eng: r, bands: fly.bands0 }, grow: fly }); fly.lever0 = F.motor.leverFor(m, lv.pull, m.full, t.ok ? t.V : G.Wn.glide.trim.V);
    G.Gr = Object.assign({}, B, { base: B, count: r, now: on, img: img, fly: fly }); F.main.internals.valleyStarts(); }
  async function begin(G, fresh) { // fresh: no saved flight goes on
    const M = FBF.main.internals, pk = G.Wn.pk, n = mine(G) ? Math.min(LY.count(), FBF.spider.ranks(G.St)) : 0; V.want = V.asked = 0; if (!n) return; if (!fresh || FBF.reshape.waits()) { if (LY.asks()) V.want = n; return; } // (waits: a flight in the shape before goes on)
    if (n > 1) { stand(G, n); await M.regrow(true); pk.form = form(n); pk.rank = n; await M.snapNow(); G.C.paused = false; if (G.said) M.status((G.said = FBF.keeper.say(G.K, G.Wn, G.ring))); } }
  function home(G) { if (!mine(G)) return; const pk = G.Wn.pk, r = V.want || pk.rank; V.want = 0; stand(G, r); FBF.engine.setHome(G.E, G.Gr.img); FBF.stands.setHome(G.Sx, G.Gr.img); FBF.stands.design(G.Sx); G.Wn.grow = G.Gr.fly; pk.rank = r; pk.form = G.Sp.form = form(r); } // (at the step that takes the plane home)
  function tick(G) { // once a refresh
    if (!mine(G)) return; const pk = G.Wn.pk, X = FBF.reshape;
    if (V.want) { if (G.K[0] !== 1 || G.C.paused || !G.I.live || X.busy()) return; if (pk.rank === V.want) V.asked = 2; if (!V.asked) { V.asked = 1; FBF.inputs.push(G.I, 18, V.want, 0, 0, performance.now()); } else if (V.asked === 2 && (pk.rank !== V.want || whole(G, V.want))) V.want = 0; return; } // (a tap on bigger or smaller on the way counts more)
    if (pk.rank !== V.told) { V.told = pk.rank; LY.count(pk.rank, true); } }
  function whole(G, r) { const St = G.St, m = G.Sx.mrk, f = form(r); if (G.Wn.pk.eng !== r || G.Sp.form !== f) return false; for (let k = 0; k < St.nS; k++) if ((St.fmP[k] >> f) & 1 && m[k] & 103) return false; for (let s = St.nS; s < m.length; s++) if ((St.fmP[s] >> f) & 1 && m[s] === 255) return false; return true; } // has the plane each part of r engines (proc/stands.js's marks)
  const gives = () => V.want > 0;
  return { V: V, ROAD: ROAD, stand: stand, begin: begin, home: home, tick: tick, gives: gives };
})();
