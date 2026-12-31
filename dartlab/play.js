// A small play: beats that follow one another, each with its own time, its own place for the eye and what Charlotte says in it. Both openings run on it (house.js and pack.js).
// A beat is { id, wait, say, after, glide, eye, tell }. tell: the narrator's pieces in it (tale.js), each [s into the beat, words]. wait: s before she speaks. after: s that the beat goes on once she has spoken. glide: s in which the eye comes to this beat's place. eye(b): that place and what it looks at, b s into the beat.
// A tap goes on to the next beat, and the page's Skip goes on to the wind.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.play = (function () {
  'use strict';
  const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const last = (w) => Math.max(1.7, Math.min(7, 1.1 + 0.056 * w.length)); // how long a line stands (s): some 16 letters a second, and a moment to find it
  const read = (w) => Math.max(1.6, 0.5 + 0.05 * w.length); // how long a piece of the narrator's stands (s): some 20 letters a second, as subtitles have it
  const long = (b) => Math.max(b.wait + (b.say ? last(b.say) : 0) + b.after, ...(b.tell || []).map(([s, w]) => s + read(w)));
  function make(L) { return { L: L, i: 0, b: 0, t: 0, from: null, told: -1, e: null, a: null }; }
  function step(P, dt) { // dt s of the screen. False once the last beat is over
    P.t += dt; P.b += dt; while (P.b >= long(P.L[P.i])) { if (P.i + 1 >= P.L.length) return false; to(P, P.i + 1, P.b - long(P.L[P.i])); } return true;
  }
  function to(P, i, b) { P.i = i; P.b = b || 0; if (P.e) P.from = [P.e.slice(), P.a.slice()]; }
  function next(P) { const n = Math.min(P.L.length - 1, P.i + 1); if (n > P.i) to(P, n); }
  function skip(P) { const n = P.L.findIndex((b) => b.id === 'wind'); if (n > P.i) to(P, n); }
  const id = (P) => P.L[P.i].id, at = (P, name) => P.L.findIndex((b) => b.id === name), past = (P, name) => P.i > at(P, name); // which beat runs, and whether one is over
  function eye(P) { // the eye's place and aim now: it glides from where it was as the beat began
    const B = P.L[P.i], q = B.eye(P.b), k = P.from ? sm(0, B.glide, P.b) : 1; P.e = P.from ? mix(P.from[0], q[0], k) : q[0].slice(); P.a = P.from ? mix(P.from[1], q[1], k) : q[1].slice(); return P;
  }
  function words(P) { const B = P.L[P.i]; return B.say && P.b >= B.wait && P.b < B.wait + last(B.say) ? B.say : ''; } // what she says now
  function tale(P) { const q = (P.L[P.i].tell || []).filter(([s, w]) => P.b >= s && P.b < s + read(w) - 0.15).pop(); return q ? q[1] : ''; } // what the narrator says now
  return { read: read, tale: tale, make: make, step: step, next: next, skip: skip, id: id, past: past, eye: eye, words: words, last: last, long: long, sm: sm, mix: mix };
})();
