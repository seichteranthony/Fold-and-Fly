// The options (build 181; spec 14.5). Tony, 2026-12-17: "The game runs at 60% real time. Make that able to smoothly scale to an arbitrary number. Make an options menu and put a double pip slider
// in there. Max is 120%, min is 3% the two pips define the bounds. Also add fixed 30 and 60fps options."
// - The time's two pips (proc/clock.js's top and bottom): the top pip is the scale of normal play, the bottom pip the deepest slow motion that a hit eases to. The slider runs from MIN to MAX
//   evenly in the scale's logarithm (Claude's choice: the same move is the same ratio, so 3% to 6% takes as much of the track as 60% to 120%), and the pips never cross.
// - The frame rate (proc/pacer.js's fixed): Auto is the ladder (spec 14.2), or a fixed 30 or 60 frames a second.
// - Build 197 (Tony, 2026-12-18, 07:45: "Add a slider for impact time", "Add a min max silder for the camera in out travel extents", and "separate ends of a double slider"): the impact time's two
//   pips, the slow motion's hold after a hit's last impact (proc/slowmo.js's S.hold) and the crash camera's fly-by (proc/rig.js's S.fly: an orbit's real s), from 0.1 s to 40 s (Tony at build 145:
//   "The full sequence can never be greater than 40 seconds"). And the camera's in and out (proc/rig.js's S.zin and S.zout, shares of the following cam's distance), from 0.2 to 4. Both run evenly
//   in their logarithm, as the time's pips do, and their pips never cross. Their starts come from proc/slowmo.js and proc/rig.js, so the game has them with no options too.
// - Build 199 (Tony's call 1A, 2026-12-18: "put a scaler in the setting, we might 2x everything later when I test fly if it feels cramped"): the world's scale, one slider from 0.5 to 4
//   (proc/world.js's VAL.SCALE), evenly in its logarithm, half at the start (build 217). It multiplies every size of the world (the valley and its places), and the plane keeps its own size. It acts at home
//   (proc/main.js's scaleApply), since a new scale moves the valley under a flight.
// - Build 206 (Tony, 2026-12-22, 16:10: "Put a setting in to toggle part count limits. It's a pain to actually collect them for testing."): the part limits, on or off (O.limits). Off: the spider's
//   sticks and paper are free and she waits for no bands (proc/spider.js's S.all), and the pool never holds fewer bands than endless flight takes at its count of engines (proc/main.js's pickWatch).
//   The accept test runs with the limits on.
// - Build 214 (Tony, 2026-12-23, 21:30: "Move accept test, full screen, skeleton and restart into options."): the four buttons stand in the panel's first two rows.
// - Build 226 (Tony, 2026-12-24, 17:45, with his final numbers from the sound lab: "final numbers ship it with the builder and expose em in the ui"): the sound, on or off, the pitch's two pips, and a
//   group for each part of it (the crash, the flight, the props, the river) that opens and hides. The sliders are the sound's own list (proc/sound.js's GROUPS). Only a slider that he moved is kept, so
//   a new start of one that he left alone reaches him. The time's starts are his too: 13% to 100%. Options kept by an older build take them one time (they have no sound in them).
// - Build 229 (Tony, 2026-12-24, 22:20: "Volume and effects sliders, sound gets a tab. Graphics will get a tab. Terrain will get a tab, etc", "And all tge sound shit."): the panel has tabs. A tab is a
//   section with a data-tab in shell.html, and nothing here knows their names, so a new tab is a new section there. The tab that he left open opens again. The Sound tab holds everything of the sound,
//   with the volumes of the music and of the effects first.
// - Build 232 (Tony, 2026-12-25, 07:33: "Put full screen on the top bar nest to game, rather than in the settings."): Full screen stands left of the Game tab, in the panel's top bar. The monitor lies in
//   the tabs too (proc/perf.js): the frame rate, the graph and its legend in Game, the picture's details and the other numbers in Graphics, and the sound's lines in Sound.
// - Build 236 (Tony, 2026-12-25, to "with their sliders in the Sound tab?": "Quietly though."): three more groups in the Sound tab, the birds, the fire and the night. The list of sliders is proc/hear.js's GROUPS now, the sound's and the wild's together.
// - Build 242 (Tony, 2026-12-25, to "Should I put the guns' sounds in the game, with their sliders in its Sound tab?": "Put them in"): the group Weapons, the sliders of proc/arms.js.
// - With the first gun (Tony, 2026-12-26, to three looks of Professor Pip: "Make it a setting."): his look (O.pip; every critter's, and named so since build 375), three buttons in the Graphics tab: ink on paper (the start), brush strokes or cut paper (proc/gunlook.js's LOOK). It acts at once.
// - Build 369 (Tony, 2026-12-30, 11:17Z: "The bird morph to caligraphy should be a setting."): the birds that attack turn into brush strokes (O.strokes, the start) or stay cut paper, two buttons in the Graphics tab (proc/birds.js's PICKS.brush). It acts at once, also on a bird that is there.
// - Build 355 (Tony, 2026-12-30, 07:11 UTC: "let the player select a primary color to be used with priority if available."): the Feathers tab, with a feather of each bird from the worst to the best (proc/loot.js's RANK), and how many of it are on board. The one that the player taps is the primary
//   color (O.plume, the bird's name), which the spider takes first (proc/spider.js's dress). A tap on it again, or on None, takes it back: then the best feathers on board go first (the start)
// - Build 374 (Tony, 2026-12-30, 14:30 UTC, on the feathers' colors in dark mode: "Make it a setting. Both these are under thr feathers menu."): two buttons in the Feathers tab. The feathers on the plane keep their own colors in dark mode (O.hues, the start), or they turn as the paper and the ink do (render/tone.js's worn). And,
//   in the same message: "When parts limit is off, and a feather type is selected, the builder should treat that feather type as available." So with the part limits off the picked bird's feathers are free, as sticks and paper are (proc/spider.js's plenty), and the tab says so
// - Build 375 (Tony, 2026-12-30, 15:12 UTC, on the crew in dark mode: "Keep colors again, a setting." And on Pip's look: "all oth the chars should follow the chosen style, not just pips style. It's critter style setting."): the three looks have the name "Critter style" in the panel, since each critter has them (O.pip). Under it stand two buttons: in dark mode the critters keep
//   their own colors (O.furs, the start), or they turn (render/tone.js's crew, proc/crewlook.js's OWN)
// - Build 383 (Tony, 2026-12-30, 20:32 UTC: "Put a skip button in options for the dart.", and 2026-12-25 on the paper start button: "Beside Home"): one button beside Home. While the dart flies it skips it, and else it is Paper start (proc/paper.js)
// The options live in localStorage under fbf2.opts, as a line of JSON. A page where storage fails keeps them for its own life.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.opts = (function () {
  'use strict';
  const MIN = 0.03, MAX = 1.2, STEPS = 1000, KEY = 'fbf2.opts';
  const WORLD = 0.5; // the world's scale at the start
  const O = { top: FBF.TIME.top, bottom: FBF.TIME.slow, fps: 60, slow: 0, fly: 0, zin: 0, zout: 0, world: WORLD, limits: true, pip: 0, strokes: true, plume: '', hues: true, furs: true, sound: true, tab: '', own: false, el: null, G: null }; // the starts, Tony's own values (build 217; 2026-12-24, 02:31: "These are optimal values btw. These should be defaults but not free parts."): 3% to 102% (build 226: 13% to 100%), a fixed 60 fps, half of the world's scale, and the part limits on; slow, fly, zin, zout from their modules (starts)
  const pct = (v) => (v * 100 >= 10 ? Math.round(v * 100) : Math.round(v * 1000) / 10) + '%', sec = (v) => (v >= 10 ? Math.round(v) : Math.round(v * 10) / 10) + ' s', times = (v) => (v >= 1 ? v.toFixed(1) : v.toFixed(2)) + 'x';
  const PAIRS = [ // each double slider: its two numbers in O, its range, and how its numbers read
    { lo: 'bottom', hi: 'top', min: MIN, max: MAX, txt: pct, ids: ['optLo', 'optHi', 'optLoTxt', 'optHiTxt', 'optFill'] },
    { lo: 'slow', hi: 'fly', min: 0.1, max: 40, txt: sec, ids: ['optImpLo', 'optImpHi', 'optImpLoTxt', 'optImpHiTxt', 'optImpFill'] }, // build 197: the impact time
    { lo: 'zin', hi: 'zout', min: 0.2, max: 4, txt: times, ids: ['optCamLo', 'optCamHi', 'optCamLoTxt', 'optCamHiTxt', 'optCamFill'] }]; // build 197: the camera's in and out
  const toPos = (P, v) => Math.round(STEPS * Math.log(v / P.min) / Math.log(P.max / P.min)), toVal = (P, p) => P.min * Math.pow(P.max / P.min, p / STEPS);
  function starts() { if (!O.slow) { O.slow = FBF.slowmo.S.hold; O.fly = FBF.rig.S.fly; O.zin = FBF.rig.S.zin; O.zout = FBF.rig.S.zout; } } // build 197: the modules' own starts, the first time
  function load() { starts(); try { const s = globalThis.localStorage && globalThis.localStorage.getItem(KEY), o = s ? JSON.parse(s) : null; if (o) { for (const P of PAIRS) { if (P.lo === 'bottom' && !o.sound) continue; if (o[P.hi] >= P.min && o[P.hi] <= P.max) O[P.hi] = o[P.hi]; if (o[P.lo] >= P.min && o[P.lo] <= O[P.hi]) O[P.lo] = o[P.lo]; } if (o.fps === 0 || o.fps === 30 || o.fps === 60) { O.fps = o.fps; O.own = true; } const SC = FBF.world.VAL.SCALE; if (o.world >= SC[0] && o.world <= SC[1]) O.world = o.world; O.limits = o.limits !== false; if (o.pip === 1 || o.pip === 2) O.pip = o.pip; O.strokes = o.strokes !== false; if (FBF.loot.RANK.includes(o.plume)) O.plume = o.plume; O.hues = o.hues !== false; O.furs = o.furs !== false; if (typeof o.tab === 'string') O.tab = o.tab; if (o.sound) { O.sound = o.sound.on !== false; FBF.hear.set(O.sound, o.sound.P || {}); } } } catch (e) { /* the defaults */ } }
  function moved() { const P = FBF.hear.H.P, S = FBF.hear.P0, o = {}; for (const k in S) if (k !== 'tLo' && k !== 'tHi' && P[k] !== S[k]) o[k] = P[k]; return o; } // build 226: the sound's sliders that stand elsewhere than at their starts
  function save() { try { if (globalThis.localStorage) globalThis.localStorage.setItem(KEY, JSON.stringify({ top: O.top, bottom: O.bottom, fps: O.own ? O.fps : undefined, slow: O.slow, fly: O.fly, zin: O.zin, zout: O.zout, world: O.world, limits: O.limits, pip: O.pip, strokes: O.strokes, plume: O.plume, hues: O.hues, furs: O.furs, tab: O.tab, sound: { on: O.sound, P: moved() } })); } catch (e) { /* kept for this page's life */ } }
  function apply() { const G = O.G; starts(); FBF.slowmo.S.hold = O.slow; FBF.rig.set(O.zin, O.zout, O.fly); FBF.world.VAL.want = O.world; if (!G) return; G.C.top = O.top; G.C.bottom = O.bottom; G.Q.fixed = O.fps; } // the world's scale acts at home (proc/main.js's scaleApply)
  const free = (G) => !O.limits && !G.testing && !G.arena; // are parts free: with the part limits off, in the player's own flight alone. Up to build 340 also in the combat test (G.arena): the spider grew its start plane without an end, so the test stopped with "the cruise did not start"
  function first(fps) { if (O.own) return; O.fps = fps; apply(); show(); } // build 319: the pictures' rate that the self test found for this device (proc/device.js), while the player has not chosen one (own)
  function show() { // the panel's numbers from O
    const E = O.el; if (!E) return;
    for (const P of PAIRS) { const e = E.pairs[P.lo]; if (!e) continue; const a = toPos(P, O[P.lo]), b = toPos(P, O[P.hi]); e.lo.value = String(a); e.hi.value = String(b); e.loTxt.textContent = P.txt(O[P.lo]); e.hiTxt.textContent = P.txt(O[P.hi]); e.fill.style.left = (100 * a / STEPS) + '%'; e.fill.style.width = (100 * (b - a) / STEPS) + '%'; }
    for (const k of [0, 30, 60]) E.fps[k].setAttribute('aria-pressed', O.fps === k ? 'true' : 'false');
    if (E.limOn) { E.limOn.setAttribute('aria-pressed', O.limits ? 'true' : 'false'); E.limOff.setAttribute('aria-pressed', O.limits ? 'false' : 'true'); }
    if (E.pip) E.pip.forEach((b, i) => b.setAttribute('aria-pressed', O.pip === i ? 'true' : 'false')); FBF.birds.PICKS.brush = O.strokes; if (E.birds) E.birds.forEach((b, i) => b.setAttribute('aria-pressed', O.strokes === !i ? 'true' : 'false')); FBF.tone.worn = O.hues ? 1 : 0; FBF.tone.crew = O.furs ? 1 : 0; for (const [k, L] of [['hues', E.hues], ['furs', E.furs]]) if (L) L.forEach((b, i) => b.setAttribute('aria-pressed', O[k] === !i ? 'true' : 'false'));
    if (E.vanes) { for (const v of E.vanes) v.b.setAttribute('aria-pressed', O.plume === v.k ? 'true' : 'false'); E.had = ''; count(); }
    if (E.sndOn) { E.sndOn.setAttribute('aria-pressed', O.sound ? 'true' : 'false'); E.sndOff.setAttribute('aria-pressed', O.sound ? 'false' : 'true'); for (const put of E.snd) put(); }
    if (E.world) { const SC = FBF.world.VAL.SCALE; E.world.value = String(Math.round(STEPS * Math.log(O.world / SC[0]) / Math.log(SC[1] / SC[0]))); E.worldTxt.textContent = times(O.world) + (O.G && O.G.K[0] !== 0 && O.world !== FBF.world.VAL.scale ? ' (from home)' : ''); }
  }
  // ---- build 355: the feathers' part of the panel
  function vanes($) { const E = O.el, box = $('optVanes'), X = FBF.loot, C = FBF.chest; if (!box || !C) return; E.vaneSay = $('optVaneSay');
    E.vanes = [''].concat(X.RANK).map((k) => { const b = document.createElement('button'), n = X.KINDS.indexOf(k), l = document.createElement('small'); b.type = 'button'; b.innerHTML = k ? C.sign([n]) : C.sign(X.ORDER.slice(-3)); b.setAttribute('aria-label', k ? C.NAME[n] : 'No color'); if (!k) l.textContent = 'None'; b.appendChild(l); box.appendChild(b); b.onclick = function () { O.plume = O.plume === k ? '' : k; show(); save(); }; return { k: k, n: n, b: b, l: l }; }); }
  function count() { // while the panel is open: how many feathers of each bird are on board (proc/main.js's chestShow)
    const E = O.el; if (!E || !E.vanes || E.box.hidden) return; const W = O.G && O.G.Wn, fe = W && W.pk ? W.pk.fe : null, all = !!O.plume && !!O.G && free(O.G), t = (fe ? Array.from(fe).join() : '-') + all; if (t === E.had) return; E.had = t; const of = (n) => (fe ? fe[n] : 0), num = (n) => (n > 9999 ? '9999' : String(n));
    for (const v of E.vanes) if (v.k) { const f = all && v.k === O.plume; v.l.textContent = f ? 'Free' : num(of(v.n)); v.b.classList.toggle('none', !f && of(v.n) === 0); } const v = E.vanes.find((q) => q.k === O.plume), C = FBF.chest; E.vaneSay.innerHTML = v && v.k ? '<b>' + C.NAME[v.n].replace(/^./, (c) => c.toUpperCase()) + ', ' + (FBF.loot.RANK.indexOf(v.k) + 1) + ' of ' + FBF.loot.RANK.length + '</b><br>' + (all ? 'Part limits are off, so these are free. ' : '') + C.says(v.n, true) : '<b>No color</b><br>The best feathers on board go on first, and they take the place of worse ones.'; }
  // ---- build 226: the sound's part of the panel, made from the sound's own list of sliders
  function row(name, ends) { const r = document.createElement('div'); r.innerHTML = '<div class="nums"><span></span><b></b></div><div class="pips"><div class="track"><div class="fill"></div></div></div>' + (ends ? '<div class="ends"><span></span><span></span></div>' : ''); r.querySelector('span').textContent = name; if (ends) { const e = r.querySelectorAll('.ends span'); e[0].textContent = ends[0]; e[1].textContent = ends[1]; } return r; }
  function pip(r, name, cls) { const i = document.createElement('input'); i.type = 'range'; i.min = '0'; i.max = String(STEPS); i.step = '1'; if (cls) i.className = cls; i.setAttribute('aria-label', name); r.querySelector('.pips').appendChild(i); return i; }
  function slider(f, part) { // one feature that an ear can tell: a volume, a character or a tone
    const r = row(f.n, f.a ? [f.a, f.b] : null), i = pip(r, part + ': ' + f.n, 'one'), b = r.querySelector('b'), fill = r.querySelector('.fill'), H = FBF.hear.H, w = f.max - f.min;
    const put = () => { const x = Math.max(0, Math.min(1, (H.P[f.k] - f.min) / w)); i.value = String(Math.round(STEPS * x)); fill.style.left = '0'; fill.style.width = 100 * x + '%'; b.textContent = FBF.sound.say(f, H.P[f.k]); };
    i.oninput = function () { let v = f.min + w * +i.value / STEPS; v = f.t === 'mix' ? Math.round(100 * v) / 100 : f.t === 'db' && +i.value <= 2 ? -48 : Math.round(2 * v) / 2; H.P[f.k] = v; H.dirty = true; b.textContent = FBF.sound.say(f, v); fill.style.width = +i.value / STEPS * 100 + '%'; save(); };
    O.el.snd.push(put); return r; }
  function pitch() { const q = FBF.sound.PAIR, r = row('', null), H = FBF.hear.H, lo = pip(r, q.a), hi = pip(r, 'Pitch ' + q.b), fill = r.querySelector('.fill'), nums = r.querySelector('.nums'); nums.innerHTML = '<span></span><span></span>'; const s = nums.querySelectorAll('span');
    const put = () => { const a = toPos(q, H.P[q.lo]), b = toPos(q, H.P[q.hi]); lo.value = String(a); hi.value = String(b); fill.style.left = 100 * a / STEPS + '%'; fill.style.width = 100 * (b - a) / STEPS + '%'; s[0].textContent = q.a + ' ' + q.txt(H.P[q.lo]); s[1].textContent = q.b + ' ' + q.txt(H.P[q.hi]); };
    lo.oninput = function () { H.P[q.lo] = Math.min(toVal(q, +lo.value), H.P[q.hi]); H.dirty = true; put(); save(); }; hi.oninput = function () { H.P[q.hi] = Math.max(toVal(q, +hi.value), H.P[q.lo]); H.dirty = true; put(); save(); }; O.el.snd.push(put); return r; } // the pips never cross
  const PART = [['main', 'Volume'], ['crash', 'Crash'], ['flight', 'Flight'], ['props', 'Props'], ['river', 'River'], ['birds', 'Birds'], ['fire', 'Fire'], ['night', 'Night'], ['arms', 'Weapons']];
  function numbers() { const P = FBF.hear.H.P, q = FBF.sound.PAIR, o = ['Acorn Airway ' + FBF.BUILD.id + ' sound numbers', q.a + ' ' + q.txt(P[q.lo]) + ', ' + q.b + ' ' + q.txt(P[q.hi])]; for (const [k, n] of PART) { o.push(n + ':'); for (const g of FBF.hear.GROUPS[k]) for (const f of g) o.push('  ' + f.n + ': ' + FBF.sound.say(f, P[f.k]) + (P[f.k] === FBF.hear.P0[f.k] ? '' : ' (moved)')); } o.push('', FBF.hear.line(), 'For the game: ' + JSON.stringify(P)); return o.join('\n'); } // the sliders as text, for a message
  function sound($) { const E = O.el, box = $('optSound'); E.snd = []; E.sndOn = $('optSndOn'); E.sndOff = $('optSndOff'); if (!box || !E.sndOn) { E.sndOn = null; return; }
    for (const b of [E.sndOn, E.sndOff]) b.onclick = function () { O.sound = b === E.sndOn; FBF.hear.set(O.sound); show(); save(); };
    for (const f of FBF.hear.GROUPS.main[0]) box.appendChild(slider(f, 'Volume')); box.appendChild(pitch()); for (const [k, n] of PART) { if (k === 'main') continue; const d = document.createElement('details'), s = document.createElement('summary'); s.textContent = n; d.appendChild(s); for (const g of FBF.hear.GROUPS[k]) for (const f of g) d.appendChild(slider(f, n)); box.appendChild(d); }
    const c = $('optSndCopy'), z = $('optSndReset'); if (z) z.onclick = function () { FBF.hear.set(O.sound, FBF.hear.P0); apply(); show(); save(); };
    if (c) c.onclick = function () { const t = numbers(), done = (ok) => { c.textContent = ok ? 'Copied' : 'Not copied'; setTimeout(function () { c.textContent = 'Copy numbers'; }, 1600); }; if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => done(true), () => done(false)); else done(false); }; }
  function tabs($) { // build 229: a button for each section, in their order
    const bar = $('optTabs'), body = $('optBody'); if (!bar || !body) return; const all = Array.from(body.querySelectorAll('section[data-tab]')).map((s) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = s.dataset.tab; b.setAttribute('role', 'tab'); bar.appendChild(b); return { s: s, b: b, n: s.dataset.tab }; });
    const open = (n) => { for (const t of all) { t.s.hidden = t.n !== n; t.b.setAttribute('aria-selected', t.n === n ? 'true' : 'false'); } O.tab = n; body.scrollTop = 0; };
    for (const t of all) t.b.onclick = function () { open(t.n); save(); }; if (all.length) open(all.some((t) => t.n === O.tab) ? O.tab : all[0].n); }
  function attach(G, $) { // the options button and its panel (shell.html), for the page G
    O.G = G; load(); apply();
    const E = { btn: $('optBtn'), box: $('opts'), pairs: {}, fps: { 0: $('optAuto'), 30: $('opt30'), 60: $('opt60') }, done: $('optDone') };
    if (!E.btn || !E.box) return; O.el = E;
    for (const P of PAIRS) { const [lo, hi, loTxt, hiTxt, fill] = P.ids.map((k) => $(k)); if (!lo || !hi) continue; E.pairs[P.lo] = { lo: lo, hi: hi, loTxt: loTxt, hiTxt: hiTxt, fill: fill };
      lo.oninput = function () { let v = toVal(P, +lo.value); if (v > O[P.hi]) v = O[P.hi]; O[P.lo] = v; apply(); show(); save(); }; // the pips never cross
      hi.oninput = function () { let v = toVal(P, +hi.value); if (v < O[P.lo]) v = O[P.lo]; O[P.hi] = v; apply(); show(); save(); }; }
    E.btn.onclick = function () { E.box.hidden = !E.box.hidden; show(); };
    E.done.onclick = function () { E.box.hidden = true; };
    for (const id of ['home', 'hidePanels', 'full', 'skel', 'accept', 'sendBird', 'grows', 'combat', 'weapons', 'paper']) { const b = $(id); if (b) b.addEventListener('click', function () { E.box.hidden = true; }); } // build 214: the buttons of the first two rows act (proc/main.js) and close the panel. Build 216: Home and the panels' switch among them
    for (const k of [0, 30, 60]) E.fps[k].onclick = function () { O.fps = k; O.own = true; apply(); show(); save(); };
    E.limOn = $('optLimOn'); E.limOff = $('optLimOff'); // build 206: the part limits
    if (E.limOn && E.limOff) for (const b of [E.limOn, E.limOff]) b.onclick = function () { O.limits = b === E.limOn; show(); save(); };
    E.pip = [0, 1, 2].map((i) => $('optPip' + i)); if (E.pip.every(Boolean)) E.pip.forEach((b, i) => { b.onclick = function () { O.pip = i; show(); save(); }; }); else E.pip = null;
    E.birds = [$('optBird0'), $('optBird1')]; if (E.birds.every(Boolean)) E.birds.forEach((b, i) => { b.onclick = function () { O.strokes = !i; show(); save(); }; }); else E.birds = null;
    for (const [k, id] of [['hues', 'optHue'], ['furs', 'optFur']]) { const L = [$(id + 0), $(id + 1)]; E[k] = L.every(Boolean) ? L : null; if (E[k]) L.forEach((b, i) => { b.onclick = function () { O[k] = !i; show(); save(); }; }); } // builds 374 and 375: the feathers and the critters in dark mode
    sound($); // build 226
    vanes($); // build 355
    tabs($); // build 229
    E.world = $('optWorld'); E.worldTxt = $('optWorldTxt'); // build 199: the world's scale
    if (E.world) E.world.oninput = function () { const SC = FBF.world.VAL.SCALE; O.world = Math.round(100 * SC[0] * Math.pow(SC[1] / SC[0], +E.world.value / STEPS)) / 100; apply(); show(); save(); };
    show();
  }
  return { WORLD: WORLD, free: free, count: count, attach: attach, first: first, apply: apply, starts: starts, O: O, MIN: MIN, MAX: MAX, PAIRS: PAIRS };
})();
