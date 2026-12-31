// The narrator of the openings. Tony's script of 2026-12-31, 01:37 UTC, has a narrator before each opening and one after the short one, and he wants a narrator over all story scenes (2026-12-30).
// Charlotte speaks in a bubble (speech.js). The narrator has no mouth, so these words stand low in the picture with no line round them, one piece of a sentence at a time.
// A beat holds its pieces in `tell` (play.js). run: pieces that go on by themselves after the wind took the dart, while the player already flies.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.tale = (function () {
  'use strict';
  const CSS = "#tale{position:fixed;left:50%;bottom:calc(74px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);box-sizing:border-box;width:max-content;max-width:min(430px,92vw);padding:16px 26px;font:600 17px/1.3 system-ui,sans-serif;color:var(--ink);text-align:center;text-wrap:balance;pointer-events:none;opacity:0;transition:opacity .22s;background:radial-gradient(closest-side,var(--veil) 72%,transparent)}#tale.on{opacity:1}.game #tale{font:400 21px/1.25 'Fold Brush',system-ui,sans-serif}";
  let box = null, said = '', L = null, t = 0;
  const run = (pieces) => { L = pieces; t = 0; }, stop = () => { L = null; };
  function now(dt) { // the piece that stands, dt s later, or ''
    if (!L) return ''; t += dt; let a = 0; for (const s of L) { const b = a + FBF.play.read(s); if (t < b) return t < b - 0.15 ? s : ''; a = b; } L = null; return ''; }
  function next() { if (!L) return; let a = 0; for (const s of L) { a += FBF.play.read(s); if (t < a) { t = a; return; } } } // a tap: the next piece
  function tell(w) { // once for each picture: the words that stand now
    if (w === said) return; said = w; if (!box) { const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); box = document.createElement('div'); box.id = 'tale'; box.setAttribute('role', 'status'); document.body.appendChild(box); } if (w) box.textContent = w; box.classList.toggle('on', !!w); }
  return { run: run, stop: stop, now: now, tell: tell, next: next, busy: () => !!L };
})();
