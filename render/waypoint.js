// The waypoint over the next quest's place (proc/quests.js): how far it is, over a small arrow that points at it. The dart's page had it first, with the word "Plane" (Tony, 2026-12-31: "Remove the label"). The game and the dart's page (dartlab/page.js) both use this one.
// While its place is out of the picture it waits at the picture's edge on that side, and its arrow points there.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.waypoint = (function () {
  'use strict';
  const SIDE = 34, TOP = 96, LOW = 210; // px: how near it comes to the sides, the top and the bottom, where the controls are
  const CSS = ".waypoint{position:absolute;left:0;top:0;font:600 15px/1.2 system-ui,sans-serif;color:#1f1d1a;white-space:nowrap;pointer-events:none;text-shadow:0 0 3px #f8f5ee,0 0 3px #f8f5ee,0 0 6px #f8f5ee}.waypoint[hidden]{display:none}.waypoint b{position:absolute;left:0;top:0;transform:translate(-50%,-38px)}.waypoint i{position:absolute;left:-5px;top:-17px;width:10px;height:10px;box-sizing:border-box;border:solid #1f1d1a;border-width:0 2px 2px 0;transform:rotate(calc(45deg + var(--turn,0deg)));filter:drop-shadow(0 0 1.5px #f8f5ee)}";
  function make(ui, before) { // it stands in ui, under what comes after `before`
    if (!document.getElementById('waycss')) { const st = document.createElement('style'); st.id = 'waycss'; st.textContent = CSS; document.head.appendChild(st); } const e = document.createElement('div'), b = document.createElement('b'), i = document.createElement('i'); e.className = 'waypoint'; e.hidden = true; e.appendChild(b); e.appendChild(i); if (before) ui.insertBefore(e, before); else ui.appendChild(e); return { e: e, b: b, i: i, said: '', turn: 0 }; }
  function spot(vp, p, W, H) { // where it stands in the picture (px) and which way its arrow points (degrees from down, clockwise): [x, y, turn]
    const w = vp[3] * p[0] + vp[7] * p[1] + vp[11] * p[2] + vp[15], X = vp[0] * p[0] + vp[4] * p[1] + vp[8] * p[2] + vp[12], Y = vp[1] * p[0] + vp[5] * p[1] + vp[9] * p[2] + vp[13]; if (w <= 1e-6) return [X > 0 ? W - SIDE : SIDE, 0.42 * H, X > 0 ? -90 : 90];
    const x = (0.5 + 0.5 * X / w) * W, y = (0.5 - 0.5 * Y / w) * H; if (x < SIDE) return [SIDE, Math.max(TOP, Math.min(H - LOW, y)), 90]; if (x > W - SIDE) return [W - SIDE, Math.max(TOP, Math.min(H - LOW, y)), -90]; return y < TOP ? [x, TOP, 180] : [x, Math.min(H - LOW, y), 0]; }
  function show(M, vp, q, W, H) { // q: { p, d } or null
    if (!M) return; const on = !!q && !!vp && W > 0; if (M.e.hidden === on) M.e.hidden = !on; if (!on) return; const s = spot(vp, q.p, W, H), t = Math.round(q.d) + ' m'; M.e.style.transform = 'translate(' + s[0].toFixed(1) + 'px,' + s[1].toFixed(1) + 'px)'; if (M.said !== t) { M.said = t; M.b.textContent = t; } if (M.turn !== s[2]) { M.turn = s[2]; M.i.style.setProperty('--turn', s[2] + 'deg'); } }
  return { make: make, spot: spot, show: show };
})();
