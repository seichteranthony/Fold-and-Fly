// The crew that talks today, and the moments that bring their lines (proc/talk.js has the talk, render/bubble.js the bubble). Tony, 2026-12-26: "The second viewport looks at the speaking character and we speech bubble off them over the main window."
// - Every line stands in docs/FBF_characters.md or in docs/crew_cards/, word for word, and its moment is the one that its card gives. A new line needs Tony's word
// - A new body gets a cast here: where its mouth is and which way its face looks. A new line gets its words in LINES and its moment in watch
// - A joke never hides a warning or a count (docs/FBF_characters.md, "Rules for every line"): nobody talks while a bird warns, over the contents of a chest or over the sign of a wave
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.says = (function () {
  'use strict';
  const F = FBF, T = F.talk, LINES = {
    pip: { three: 'Three to one.', five: 'Five to one, against us.', more: 'The numbers are being quite rude.', come: 'I have revised my estimate. Downward.', after: 'I can explain why that failed. It will not improve matters.' },
    chris: { wind: 'ALL GODS ARE BASTARDS!', light: "Wheel's light.", port: 'Hard to port!', starboard: 'Hard to starboard!', hit: 'The ship remains broadly ship-shaped.', many: 'No cause for alarm. I have several.', out: 'Gentlemen, it has been a glide.' },
    charlotte: { broke: 'You can all die after I finish repairing this.', again: 'If you break it again, you can learn to fly without wings.', pull: 'I told you not to pull that.' },
    gerald: { gone: 'Remember me as I was. Briefly.' }, lenny: { come: 'Back again. Same Lenny. Ask anyone.', gone: 'I did not have it.' },
    crow: { deal: "If it shines, it's mine. If it explodes, it's extra." },
  };
  const N = { rest: 25, again: 180, broke: 8, calm: 2.5, pull: 0.95, held: 0.6, many: 4, light: 0.25, empty: 0.02, turn: 50, within: 4 }; // s of quiet after a line, and until the same one may come again; the parts that a break takes before she speaks, and the s after it in which nothing more breaks; the share of a flap's full pull that a finger holds, and for how long (s); so many birds are several; a band under this share is light, and one under that is empty; the player's turn: so many degrees within so many s. The numbers are Claude's
  let G = null; const M = MOMENT(), told = new Map(), E = { on: false, warn: false, wide: 0, left: 0, size: [160, 120], chest: 0, floor: Infinity };
  function MOMENT() { return { k: -1, birds: -1, parts: -1, lost: 0, hurt: 0, fight: 0, breaks: 0, pull: 0, crow: null, wound: -1, empty: true, gone: false, lem: '', way: NaN, from: 0, since: 0, at: -1e9 }; } // what the last frame knew: the step, the birds, the parts that stand, those lost in this break with its time, those lost in this fight, the breaks, since when a flap is held, the crow that spoke, the wheel that Chris winds, whether the bands are empty, the plane's heading, the one that a turn is measured from and since when, and the last line's time

  // ---- The characters that can talk
  const turned = (q, x, y, z, out) => { const [a, b, c, w] = q, tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x); out[0] = x + w * tx + b * tz - c * ty; out[1] = y + w * ty + c * tx - a * tz; out[2] = z + w * tz + a * ty - b * tx; };
  const JAW = [-8.5, -6, 1.5]; // Pip's mouth from his hands (mm): to his right, ahead and up (proc/gunlook.js's figure, whose head stands at hx, hy, hz)
  T.cast('pip', { name: 'Professor Pip', tall: 0.062, side: -0.75, rise: 0.12, see: function (o) { // he turns with his gun
    const g = G.Gun; if (!g || !g.seat) return false; const l = Math.hypot(g.d[0], g.d[1]) || 1e-6, x = g.d[0] / l, y = g.d[1] / l; turned(g.turn, (JAW[0] * y + JAW[1] * x) / 1000, (-JAW[0] * x + JAW[1] * y) / 1000, JAW[2] / 1000 - F.gunner.FORK, o.mouth); for (let i = 0; i < 3; i++) o.mouth[i] += g.at[i]; turned(g.turn, x, y, 0, o.way); } });
  T.cast('chris', { name: 'Captain Chris', tall: 0.075, side: 0.75, rise: 0.15, see: function (o) { // his mouth by how he stands (proc/crewlook.js's chris): so far ahead of his feet and over them (m). In his wheel he looks to the plane's left, so the eye stands ahead of the plane and the hull is behind him
    const W = G.Crew, C = W && W.chris; if (!W || !W.on || C.j < 0 || (C.act === 'rest' && !C.way && C.to && C.to.in)) return false; const y = (C.act === 'run' ? 0.023 : C.act === 'shout' ? 0.014 : 0.011) * C.size, z = (C.act === 'run' ? 0.017 : C.act === 'shout' ? 0.029 : 0.023) * C.size - 0.018, f = C.f, u = C.u;
    turned(W.turn, y * f[0] + z * u[0], y * f[1] + z * u[1], y * f[2] + z * u[2], o.mouth); for (let i = 0; i < 3; i++) o.mouth[i] += C.at[i]; turned(W.turn, f[0], f[1], f[2], o.way); return true; } }); // (at rest in the cabin its walls hide him, so he keeps quiet)
  T.cast('charlotte', { name: 'Charlotte', tall: 0.055, side: -0.8, rise: 0.55, see: function (o) { // her mouth is ahead of her middle (proc/crewlook.js's charlotte). Under the plane she hangs upside down, so the eye looks up at her there. On her thread she looks back, and the plane stands behind her
    const W = G.Crew, C = W && W.charlotte; if (!C || !F.crew.at(W, 'charlotte', o.mouth)) return false; if (C.wp) { turned(W.turn, 0.4, 1, 0, o.way); o.up = 1; return true; } const f = C.f, u = C.u, y = 0.0095, z = C.act === 'hang' ? -0.0065 : 0.001; turned(W.turn, y * f[0] + z * u[0], y * f[1] + z * u[1], y * f[2] + z * u[2], o.way); for (let i = 0; i < 3; i++) o.mouth[i] += o.way[i]; turned(W.turn, u[0], u[1], u[2], o.way); o.up = o.way[2] < -0.2 ? -1 : 1; turned(W.turn, f[0], f[1], f[2], o.way); return true; } });
  for (const [id, name, h] of [['gerald', 'Gerald', 0.034], ['lenny', 'Lenny', 0.034]]) T.cast(id, { name: name, tall: 0.08, side: 0.6, rise: 0.12, see: function (o) { // build 284: the lemming in the seat, or away from it on his jump (proc/jump.js), and then the eye goes with him
    const W = G.Crew, C = W && W.on ? F.jump.lemming(W.board) : null; if (!C || C.id !== id || (C.j < 0 && !W.board.jump.job)) return false; F.crew.world(W, C.p, h, [0, 0, 1], o.mouth); turned(W.turn, C.f[0], C.f[1], 0, o.way); for (let i = 0; i < 3; i++) o.mouth[i] += 0.01 * o.way[i]; return true; } });
  const crow = () => F.birds.S.list.find((b) => b.kind === 'crow' && !b.gone && !b.limp && (b.st === 'beside' || b.st === 'stand'));
  T.cast('crow', { name: 'Blackfeather', tall: 0.17, side: -0.8, rise: 0.1, see: function (o) { const b = crow(); if (!b) return false; const t = F.birds.tipOf(b); for (let i = 0; i < 3; i++) { o.mouth[i] = t[i]; o.way[i] = b.fw[i]; } } });

  // ---- The moments that bring a line
  function bring(id, line, now, must) { const t = LINES[id][line]; if (must) T.stop(); else if (now - M.at < N.rest || now - (told.has(t) ? told.get(t) : -1e9) < N.again) return false; if (!T.say(id, t)) return false; M.at = now; told.set(t, now); return true; } // must: it comes whoever spoke before, and closes his bubble
  function fresh() { const at = M.at; Object.assign(M, MOMENT()); M.at = at; } // another flight
  function watch(W, now) { // once a drawn frame of a flight. W: the birds' world (proc/main.js's BW)
    if (W.k < M.k) fresh(); M.k = W.k; const n = F.birds.heads().filter((b) => b.kind !== 'crow' && !b.gone && !b.limp && b.st !== 'leave').length, parts = F.birds.stands(W), c = crow() || null;
    if (M.parts >= 0 && parts < M.parts) { M.lost += M.parts - parts; M.fight += n || M.birds > 0 ? M.parts - parts : 0; M.hurt = now; } M.parts = parts;
    if (M.birds >= 0 && n > M.birds) { const come = n - M.birds; if (!M.birds) M.fight = 0; if (come === 3 && !M.birds) bring('pip', 'three', now); else if (come === 5 && !M.birds) bring('pip', 'five', now); else { if (n >= N.many) bring('chris', 'many', now); bring('pip', M.birds ? 'more' : 'come', now); } } // birds fly in: he calls the odds where his cards have them
    if (M.birds > 0 && !n) { if (M.fight >= N.broke) bring('pip', 'after', now); M.fight = 0; } M.birds = n; // the last one is gone, and it took a part of the plane with it
    if (M.lost && now - M.hurt > N.calm) { if (M.lost >= N.broke) { const b = ++M.breaks % 3; if (b === 2) bring('chris', 'hit', now); bring('charlotte', b ? 'broke' : 'again', now); } M.lost = 0; }
    let p = 0; for (let i = 0; i < 4; i++) if (G.I.c[4 + i]) p = Math.max(p, Math.abs(G.I.c[i])); M.pull = p > N.pull * F.FLAP.limit * Math.PI / 180 ? M.pull || now : 0; if (M.pull && now - M.pull > N.held) bring('charlotte', 'pull', now); // a finger holds a flap at its full pull
    const e = engines(), w = e.wound; if (w >= 0 && w !== M.wound) bring('chris', e.least < N.light ? 'light' : 'wind', now); M.wound = w; if (e.empty && !M.empty && !W.rest) bring('chris', 'out', now); M.empty = e.empty; // he starts to wind, or the last band gives out
    const h = Math.atan2(W.ahead[1], W.ahead[0]), d = (a) => Math.atan2(Math.sin(a), Math.cos(a)) * 180 / Math.PI; if (!(Math.abs(d(h - M.way)) < 30) || W.rest) { M.from = h; M.since = now; } M.way = h; const q = d(h - M.from); if (Math.abs(q) > N.turn) { bring('chris', q > 0 ? 'port' : 'starboard', now); M.from = h; M.since = now; } else if (now - M.since > N.within) { M.from = h; M.since = now; } // the plane turned, and he orders it a beat later
    const Bd = G.Crew ? G.Crew.board : null, lem = Bd ? F.jump.lemming(Bd) : null; if (!lem || !F.jump.gone(Bd)) M.gone = false; else if (!M.gone && !E.warn) M.gone = bring(lem.id, 'gone', now, true); if (lem && lem.id === 'lenny' && !lem.hop && M.lem !== 'lenny') bring('lenny', 'come', now); if (!lem || !lem.hop) M.lem = lem ? lem.id : ''; // the lemming met a hit, or a new Lenny sat down
    if (c && c !== M.crow) { M.crow = c; bring('crow', 'deal', now); } }

  const BANDS = { wound: -1, least: 1, empty: false };
  function engines() { // the bands: the wheel that Chris winds now (or -1), how full that band is, and whether every band is empty
    const W = G.Crew, mo = G.Wn.grow ? G.Wn.grow.motor : null, C = W && W.chris, KP = F.keeper, of = G.St.places ? G.St.places.of : null, R = BANDS; R.wound = -1; R.least = 1; R.empty = false; if (!W || !mo || !of) return R; let k = 0, top = 0; for (let t = 0; t < G.St.props.length && t < of.length; t++) { if (G.Sx.on[G.St.props[t][0]] !== 1) continue; const q = F.motor.charge(mo, G.K[KP.ET + of[t]]); k++; top = Math.max(top, q); if (C.goal === t && F.crew.winding(W, t) && C.act === 'run') { R.wound = t; R.least = q; } } R.empty = k > 0 && top < N.empty; return R; }

  function attach(g) { G = g; F.bubble.attach(document.getElementById('ui'), g.el.pip); } // g: the page's state (proc/main.js's)
  function tick(W, now) { // once a drawn frame, after the birds' marks. The crow opens its beak while it speaks, and Chris at his rest wakes up, turns round and shouts (proc/crew.js). W: the birds' world, now: the page's time (s)
    const w = G.canvas.clientWidth, h = G.canvas.clientHeight, pip = G.el.pip, $ = (id) => document.getElementById(id), box = $('chest'), some = !!box && !box.hidden, opts = $('opts');
    if (!W.flying) fresh(); E.on = W.flying && !!G.pipOn && !G.testing && !G.arena && !F.birds.S.deal && opts.hidden; if (!E.on) { T.tick(now, E); return; }
    E.wide = w; E.size[0] = pip.clientWidth; E.size[1] = pip.clientHeight; E.left = w - E.size[0]; E.chest = !some ? 0 : $('chestAll').hidden ? 1 : 2;
    const q = F.birds.sign(W); E.floor = (q[0] || q[1]) && w < 670 ? 0.31 * h - 14 : Infinity; // the sign of a wave stands at 0.31 of the screen's height, in its middle (proc/birdview.js's signs), some 220 px wide
    E.warn = F.birds.comings().length > 0 || (some && $('chestGot').classList.contains('on'));
    if (!G.C.paused) watch(W, now); T.tick(now, E); const b = T.S.id === 'crow' && crow(); if (b) b.open = 0.7 * T.open(); const C = G.Crew && G.Crew.chris; if (T.S.id === 'chris' && C && C.goal < 0 && !C.way && C.to && !C.to.in) C.since = Math.min(C.since, F.crew.CH.say - 0.3); }
  return { LINES: LINES, N: N, M: M, attach: attach, tick: tick, crow: crow };
})();
