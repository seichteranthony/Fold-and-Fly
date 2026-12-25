// The music (build 228; spec 14): Tony's two themes. Tony, 2026-12-24, 21:41: "Drifting beneath is the general theme. The other is the battle theme. Loop em with a few minutes silence between for general.
// And just loop the battle. The battle theme plays when birds attack."
// - Each theme is a file beside the page (music/), and the browser streams and unpacks it on a thread of its own: unpacked whole, the two would take 175 MB. A page that was opened as a file, or that stands alone
//   somewhere else, plays them from the game's site.
// - The music keeps its own pace and pitch in slow motion. The options' sound switch turns it off, a hidden page and the accept test hold it, and a pause of the game does not.
// - The birds (spec 12) are not in the new code yet. Their code says when they attack: FBF.music.birds(true), and false when the last one is gone. The sound lab has a button for it.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.music = (function () {
  'use strict';
  const SITE = 'https://seichteranthony.github.io/Fold-and-Fly/music/', STOP = 0.4; // STOP: s of the fade when the sound goes off
  // gap: s of silence from one play's end to the next one's start. Under 0: the next play starts so long before the end, over the theme's own fade-out (the battle's last 3.5 s), so the battle's loop has no hole.
  // vol: the share of the file's own level (-14 and -15 LUFS): the general theme stands about 3 dB under a cruise's sounds, the battle about level with them. up, down: s of its fades. anew: it starts from its beginning each time that it comes. All Claude's numbers, but the loops
  const theme = (name, file, gap, vol, up, down, anew) => ({ name: name, file: file, gap: gap, vol: vol, up: up, down: down, anew: anew, a: [null, null], at: -1, wait: 0, lev: 0, run: false, put: -1 }); // a: its players (two, for plays that overlap), at: the newest play's, wait: the silence so far (s), lev: its fade (0 to 1), run: it plays or waits in its silence, put: the volume as last set
  const M = { general: theme('Drifting Beneath', 'drifting_beneath.webm', 180, 0.32, 2.5, 2.5, false), battle: theme('battle', 'battle.webm', -2.5, 0.5, 0.3, 4, true), attack: false, awake: false, last: 0, from: [SITE], src: 0, why: '', dB: undefined, gain: 1 };
  const ALL = [M.general, M.battle];
  function player(t, i) { let a = t.a[i]; if (a) return a; a = t.a[i] = new Audio(); a.preload = 'auto'; a.onerror = function () { const next = M.from.indexOf(a.base) + 1; if (next < M.from.length) { M.src = Math.max(M.src, next); load(a, t); if (t.run) go(a); } else M.why = 'the music did not load'; }; load(a, t); return a; } // made at a theme's first play, so a page that never needs one never loads it
  function load(a, t) { a.base = M.from[M.src]; a.src = a.base + t.file; }
  function go(a) { const p = a.play(); if (p) p.then(() => { M.why = ''; }, (e) => { if (e && e.name === 'NotAllowedError') { M.awake = false; for (const t of ALL) t.run = false; } }); } // (a browser that wants another touch first gets it: wake)
  function begin(t) { t.at = t.gap < 0 && t.at === 0 ? 1 : 0; t.wait = 0; t.put = -1; const a = player(t, t.at); if (a.currentTime > 0) a.currentTime = 0; go(a); }
  function hold(t) { if (!t.run) return; t.run = false; for (const a of t.a) if (a) a.pause(); }
  function tick(now, on, dB) { // once each refresh: on, does someone hear it; dB: the options' music volume, over or under the themes' own levels
    if (dB !== M.dB) { M.dB = dB; M.gain = dB === undefined ? 1 : dB <= -47.9 ? 0 : Math.pow(10, dB / 20); }
    const dt = Math.min(0.1, Math.max(0, (now - M.last) / 1000)); M.last = now; if (!M.awake) return; if (document.hidden) on = false; const want = M.attack ? M.battle : M.general;
    for (const t of ALL) { const goal = on && t === want;
      if (goal && !t.run) { t.run = true; if (t.at < 0) begin(t); else { const a = t.a[t.at]; if (!a.ended) go(a); const b = t.a[1 - t.at]; if (b && !b.ended && b.currentTime > 0) go(b); } } // it comes back where it stopped, in its silence too
      if (!t.run) continue;
      t.lev = goal ? Math.min(1, t.lev + dt / t.up) : Math.max(0, t.lev - dt / (on ? t.down : STOP)); const v = Math.min(1, t.vol * M.gain) * t.lev; if (v !== t.put) { t.put = v; for (const a of t.a) if (a) a.volume = v; }
      if (t.lev === 0 && !goal) { hold(t); if (t.anew) { t.at = -1; for (const a of t.a) if (a && a.currentTime > 0) a.currentTime = 0; } continue; }
      const a = t.a[t.at]; if (a.ended) t.wait += dt; if (t.gap < 0 ? a.ended || a.currentTime >= a.duration + t.gap : a.ended && t.wait >= t.gap) begin(t); } }
  function hush() { for (const t of ALL) hold(t); } // the page is hidden, where no refresh comes: it stops at once, and the next tick takes it up again
  function wake() { M.awake = true; } // a touch or a key: a browser plays nothing before one
  function attach(beside) { // beside: the folder of the files as this page sees it
    if (/^https?:$/.test(location.protocol)) M.from = [beside, SITE]; for (const n of ['pointerup', 'touchend', 'click', 'keydown']) window.addEventListener(n, wake, { passive: true }); document.addEventListener('visibilitychange', function () { if (document.hidden) hush(); }); }
  function birds(on) { M.attack = !!on; }
  const clock = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  function line() { const t = M.attack ? M.battle : M.general, a = t.at < 0 ? null : t.a[t.at]; return 'music ' + (M.why ? M.why : !t.run || !a ? (M.awake ? 'off' : 'waits for a touch') : a.ended ? 'silent, ' + clock(Math.max(0, t.gap - t.wait)) + ' left' : t.name + ' ' + clock(a.currentTime) + (a.duration > 0 ? ' of ' + clock(a.duration) : '')); } // for the options' Sound tab (proc/perf.js)
  return { M: M, tick: tick, hush: hush, wake: wake, attach: attach, birds: birds, line: line };
})();
