// The first flight (spec 4.7). Tony, 2026-12-30, 23:03 UTC: "Next we do the tutorials and first flight guidance that tells us to land when we've been far enough, and we pick up critters. Immediately encounter a bird, and then produce arms from an errant dumpster."
// One line of words at a time stands on a slip of paper. Each step ends when the player did it, so nothing waits for a button, and one who knows how to fly reads almost none of it.
//   go: throttle up. lift: the tail up. turn: a wing's back edge. far: he flies to the first pip (proc/quests.js), FT.far down the road. land: throttle down, and within reach of the pip. crew: FT.crew critters come aboard. bird: one merlin comes. calm: it is gone, and the words lead to the next gas station (proc/stops.js). dump: he landed there, and its dumpster (proc/dumpster.js) gets loose and brings the arms. arm: one of the cards goes onto its place
// - "Pip keeps his slingshot" (Tony, 2026-12-31, 00:15 UTC, to whether it waits in the dumpster too), so he can shoot at the first bird. The own cards of the others come out of the dumpster in this flight, with a matchbox: keeps() tells the cards that (proc/cardgame.js's greet)
// - No other bird comes until the arms are there (holds the birds' wait).
// - It happens once for each player, on a flight that starts from its beginning. A flight that ends before (Home) starts it again, since the critters leave with it. The step is kept in KEY.
// - "Put it in" (Tony, 2026-12-31, 00:39 UTC): it is in the game from build 387 on. Its page first/ has saves of its own, so there it can be flown again (?again, ?plane).
// It reads the flight through X alone (proc/main.js's firstWatch), and what it does goes through the ways that are there: proc/board.js's come, proc/birds.js's send, proc/cardgame.js's gives.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.first = (function () {
  'use strict';
  const KEY = 'fbf2.first', FT = { far: 220, call: 90, long: 400, crew: 2, bird: ['merlin', 1], up: 0.8, held: 0.5, low: 2.5, rest: 1, nap: 1.2, praise: 7, most: 45, end: 8 }; // m down the road to the first pip; m before it at which the words ask for the landing; more than so many m ahead a station behind may be nearer (proc/stops.js's next); how many come aboard; the bird and its level; m over the ground that count as flying; s that a finger holds a wing; m under which the words speak of the touch; s at rest until a landing counts; s from the last critter's seat to the bird; s that the words of a step with nothing to do stand; s after which the last lesson ends by itself; s that the last words stand. Claude's numbers
  const STEPS = ['go', 'lift', 'turn', 'far', 'land', 'crew', 'bird', 'calm', 'dump', 'arm', 'end'], NAMES = { pip: 'Professor Pip', harold: 'Harold', gerald: 'Gerald', lenny: 'Lenny', ants: 'the Ants', sister: 'Sister', remy: 'Remy' };
  const S = { step: '', t: 0, flown: 0, held: 0, rest: 0, last: null, sent: false, seen: false, had: [], came: [], said: '', D: null, el: null, shown: null, w: 0 };
  const get = () => { try { return localStorage.getItem(KEY); } catch (e) { return S.keep || null; } }, keep = (v) => { S.keep = v; try { localStorage.setItem(KEY, v); } catch (e) { /* this page's life */ } };
  const REACH = FBF.quests.REACH, on = () => get() !== 'done', live = () => on() && !!S.step, keeps = () => on() && STEPS.indexOf(S.step) < STEPS.indexOf('arm'); // keeps: the base cards wait for the dumpster
  function to(step) { S.step = step; S.t = 0; S.held = 0; S.rest = 0; S.sent = false; S.seen = false; if (step === 'end') keep('done'); else keep(step); }
  function begin() { const k = get(), i = STEPS.indexOf(k); S.flown = 0; S.last = null; S.step = ''; to(i >= 0 && k !== 'end' ? k : 'go'); }
  function words(X) { // what the slip says now, or ''
    const list = (a) => (a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0]), fly = 'Push the big matchstick up. The propeller pulls you along the road.', down = X.rest && S.rest > 3; // down: he came down before it was time
    switch (S.step) {
      case 'go': return fly;
      case 'lift': return down ? fly : 'Put a finger on the tail and push it up. The plane climbs.';
      case 'turn': return down ? fly : 'Put a finger on the back edge of a wing and push it up or down. The plane turns.';
      case 'far': return down ? fly : S.t < FT.praise ? 'You can fly. Follow the road to the arrow, and collect what hangs in the trees.' : '';
      case 'land': { const R = X.road(); return down ? 'Push the big matchstick up and fly to the arrow. Land there.' : R && R.d > 1.3 * FT.call ? '' : X.high > FT.low ? 'You are far enough out. Pull the big matchstick all the way down and land at the arrow.' : 'Hold the tail up a little. The plane touches down softly.'; }
      case 'crew': return S.came.length ? list(S.came.map((q) => NAMES[q])) + (S.came.length > 1 ? ' come aboard.' : ' comes aboard.') : '';
      case 'bird': { if (!S.sent) return ''; const q = !X.armed() && X.next(); return X.rest ? (q ? 'A bird! Drag the card of the ' + q[0] + ' onto ' + q[1] + ', and then push the big matchstick up.' : 'A bird! Push the big matchstick up and fly.') : S.t < 25 ? 'It dives at the mark on your plane. Turn when the mark is red, and it misses.' : ''; }
      case 'calm': { const G = X.stop(); return !G ? '' : G.d < REACH ? 'Land here, beside the gas station.' : (X.rest && S.rest > 3 ? 'Fly on. ' : 'The bird is gone. ') + 'A gas station stands at the arrow. Land beside it.'; }
      case 'dump': return S.D.st === 'rolls' ? 'The dumpster got loose!' : S.D.st && S.D.st !== 'parked' ? 'Look what people throw away!' : '';
      case 'arm': { const q = X.next(); return q ? 'Drag the card of the ' + q[0] + ' onto ' + q[1] + '.' : 'What they found is in your hand of cards.'; }
      case 'end': return S.t < FT.end ? 'Now the next bird gets something back.' : '';
    } return '';
  }
  function tick(X) { // a drawn frame of a flight. X: dt, home, rest, mid, V, high (m over the ground), lever (how far the throttles are up), wing (a finger pulls a wing), and the flight's own ways: aboard(), hops(), board(n), birds(), send(kind, level), hold(), gives(id), armed(), road() and stop() (the first pip on the road, and the station that he is sent to: p, the place, and d, m to it), next() (the card that can go up now, and whose it is), noise(what, p), place (proc/dumpster.js's X)
    if (!S.D) S.D = FBF.dumpster.make(); if (!S.D.st || S.D.st === 'parked') { if (X.place.from && !X.home) FBF.dumpster.park(S.D, X.place); else S.D.st = ''; } // one stands at each gas station, in every flight
    if (!on() && S.step !== 'end') { if (S.step) { S.step = ''; show(''); } return; } if (!S.step) begin(); if (X.home) { if (S.step !== 'go') { S.D = FBF.dumpster.make(); S.flown = 0; to('go'); } S.last = null; show(''); return; }
    const dt = X.dt, m = X.mid; S.t += dt; if (S.last) { const d = Math.hypot(m[0] - S.last[0], m[1] - S.last[1]); if (d < 5 && !X.rest) S.flown += d; } S.last = [m[0], m[1]]; S.rest = X.rest ? S.rest + dt : 0; const air = !X.rest && X.high > FT.up; if (S.step !== 'end') X.hold();
    if (S.D.st || S.D.view.s > 0) FBF.dumpster.tick(S.D, dt, X.place, (what, id) => { X.noise(what, S.D.p); if (what === 'arm') X.gives(id); });
    if (S.step !== 'land') S.had = X.aboard(); // who was there before the landing
    if (S.step === 'go' && (air || (X.lever > 0 && Math.hypot(X.V[0], X.V[1]) > 2))) to('lift');
    else if (S.step === 'lift' && air && X.V[2] > 0.15 && X.high > 2 * FT.up) to('turn');
    else if (S.step === 'turn') { if (air && X.wing) S.held += dt; if (S.held > FT.held && !X.wing) to('far'); else if (S.flown > FT.far) to('far'); }
    else if (S.step === 'far') { const R = X.road(); if (air && R && R.d < FT.call) to('land'); }
    else if (S.step === 'land' && S.rest > FT.rest && X.road() && X.road().d <= REACH) { const fresh = () => X.aboard().filter((id) => !S.had.includes(id)); X.board(Math.max(0, FT.crew - fresh().length)); S.came = fresh(); to('crew'); } // (his rule of 2026-12-26 may have brought one at this landing already: proc/board.js)
    else if (S.step === 'crew' && S.t > FT.nap && !X.hops()) to('bird');
    else if (S.step === 'bird') { if (!S.sent) { if (S.t > 0.4) { S.sent = true; S.t = 0; X.send(FT.bird[0], FT.bird[1]); } } else { const n = X.birds(); if (n) S.seen = true; if ((S.seen || S.t > 6) && !n) to('calm'); } }
    else if (S.step === 'calm' && S.rest > FT.rest) { const G = X.stop(); if (G && G.d <= REACH) { to('dump'); FBF.dumpster.come(S.D, X.place); } }
    else if (S.step === 'dump') { if (!S.D.st || S.D.st === 'parked') to('calm'); /* he flew off before it was there, or the page began here */ else if (S.D.st === 'stands') to('arm'); }
    else if (S.step === 'arm' && (X.armed() || S.t > FT.most)) to('end');
    else if (S.step === 'end' && S.t > FT.end) S.step = S.D.st && S.D.st !== 'parked' ? 'end' : '';
    show(words(X));
  }
  const goal = (X) => { const i = live() && !X.home ? STEPS.indexOf(S.step) : -1; return i < 0 ? null : i <= STEPS.indexOf('land') ? X.road() : S.step === 'bird' || S.step === 'calm' ? X.stop() : null; }; FBF.quests.add('first flight', goal); // where his pip stands
  const strokes = (W, eye) => { if (S.D && S.D.st) FBF.dumpster.strokes(S.D, W, eye); };
  // ---- the slip: the game's own paper and hand
  const CSS = "#first{position:absolute;left:50%;top:25%;transform:translate(-50%,-50%);box-sizing:border-box;width:max-content;max-width:min(300px,76vw);padding:11px 16px;font:400 19px/1.25 'Fold Brush',system-ui,sans-serif;color:rgb(var(--ink));background:var(--pc) 0 0/100% 100% no-repeat;text-align:center;pointer-events:none;transition:opacity .25s;text-wrap:balance}#first.off{opacity:0}@media (max-height:600px){#first{top:19%;max-width:46vw}}";
  function attach(ui) { if (!ui) return; const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); const e = S.el = document.createElement('div'); e.id = 'first'; e.className = 'off'; e.setAttribute('role', 'status'); ui.insertBefore(e, ui.querySelector('#opts')); }
  function show(t) { const e = S.el; if (t === S.said) return; S.said = t; if (!e) return; if (!t) { e.classList.add('off'); return; } e.textContent = t; e.classList.remove('off'); if (FBF.page && e.getBoundingClientRect) { const r = e.getBoundingClientRect(); if (r.width > 9) e.style.setProperty('--pc', FBF.page.pics('slip', Math.round(r.width), Math.round(r.height), 11).pc); } }
  return { KEY: KEY, FT: FT, STEPS: STEPS, S: S, on: on, live: live, keeps: keeps, tick: tick, words: words, strokes: strokes, attach: attach, begin: begin };
})();
