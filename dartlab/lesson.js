// The dart's lesson (spec 4.7). Tony, 2026-12-30, 23:03 UTC: "Next we do the tutorials and first flight guidance that tells us to land when we've been far enough".
// One line of words at a time, on the page's slip. A step ends when the player did it. The dart keeps flying on between them, and a new dart goes on with the step that the last one came to.
//   turn: a pull at a wing's back edge. take: three pickups come to the dart. far: collect until there are parts for the first plane. land: then the plane in the next tree is near enough, so land beside it
// Only the first dart of a player has it: the game asks for it through its host (proc/paper.js's teach). Without that the page has the one hint of before.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.lesson = (function () {
  'use strict';
  const LS = { held: 0.35, take: 3, praise: 5, see: 110 }; // s that a finger bends a wing; pickups; s that the words of a step with nothing to do stand; m from which the words speak of the tree. Claude's numbers
  const make = () => ({ step: 'turn', t: 0, held: 0, n0: -1 });
  function tick(L, X) { // a picture of the flight. X: dt, wing (a finger bends a wing), got (how often a pickup came), lacks (the parts that are missing, as words, or ''), tree (m to the plane in the next tree, or NaN). It gives the words
    L.t += X.dt; if (L.n0 < 0) L.n0 = X.got; const to = (s) => { L.step = s; L.t = 0; };
    if (L.step === 'turn') { if (X.wing) L.held += X.dt; if (L.held > LS.held && !X.wing) { L.n0 = X.got; to('take'); } return 'Put a finger on the back edge of a wing and push it up or down. The dart turns.'; }
    if (L.step === 'take') { if (X.got - L.n0 >= LS.take) to('far'); return 'Fly near the sticks and the paper in the trees. They come to you.'; }
    if (!X.lacks && X.tree < LS.see) return 'You are far enough. A plane hangs in that tree. Land beside it.';
    return L.t < LS.praise ? (X.lacks ? 'Fly on and collect. Charlotte builds a plane from it.' : 'You have enough for a plane. Fly on to the next clearing.') : '';
  }
  return { LS: LS, make: make, tick: tick };
})();
