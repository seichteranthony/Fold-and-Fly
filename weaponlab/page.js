// The weapons lab's page: the game's plane at rest, its one gun prototype at a crew pod and at a wing slot, each on its stand-in's joint, an orbit camera, and Fire. It holds no game physics but the shot's own flight
// (gravity and drag, spec 13.2: "Only shots join the physics"), from the plane at rest, with no wind.
(function () {
  'use strict';
  const F = globalThis.FBF, VW = F.view, G = F.guns, $ = (id) => document.getElementById(id), D = Math.PI / 180;
  const PL = JSON.parse($('labdata').textContent), P = new Float32Array(PL.pos);
  const INK = [0.13, 0.12, 0.11], PROP = [0.72, 0.15, 0.12], ARC = [0.24, 0.42, 0.78];
  // The one crossbow in its two places (Tony, 2026-12-25, 05:19: "The crew pod only shoots to one side so the wing slots usually have better field of fire."). The pod: the cabin's left window, its
  // shoulder in the window, firing to that side alone. The wing slot: out on the right wing, ahead of its middle. The arcs are Claude's draft
  const guns = [Object.assign(G.crossbow(), { place: 'Crew pod', size: 'pod', at: [-0.056, 0.117, 0.02], yaw: [30, 150], pitch: [-25, 40] }), Object.assign(G.crossbow(), { place: 'Wing slot', size: 'wing', at: [PL.seats[1][0], PL.seats[1][1], PL.seats[1][2] + G.SHOULDER], yaw: [-75, 75], pitch: [-5, 45] })];
  for (const g of guns) { g.yawNow = (g.yaw[0] + g.yaw[1]) / 2; g.pitNow = 10; g.hand = false; g.cool = 0; }
  const UI = { view: 'both', sweep: true, aim: false, sel: 1 }; const shots = []; let W = null, t0 = 0, last = 0;

  // ---- the gun's frame: turn about z, then tilt about its own x
  function put(g, p) { const cy = Math.cos(g.yawNow * D), sy = Math.sin(g.yawNow * D), cp = Math.cos(g.pitNow * D), sp = Math.sin(g.pitNow * D); const x = p[0], y = p[1] * cp - p[2] * sp, z = p[1] * sp + p[2] * cp; return [g.at[0] + x * cy - y * sy, g.at[1] + x * sy + y * cy, g.at[2] + z]; }
  function turnOnly(g, p) { const cy = Math.cos(g.yawNow * D), sy = Math.sin(g.yawNow * D); return [g.at[0] + p[0] * cy - p[1] * sy, g.at[1] + p[0] * sy + p[1] * cy, g.at[2] + p[2]]; }
  const line = (a, b, c, al, w, min) => VW.line(W, a[0], a[1], a[2], b[0], b[1], b[2], c, al, w, min);

  // ---- the shots: a body in the air, with gravity and drag, until it falls past the wing's height by a metre
  function fire(g) { if (g.cool > 0) return; const m = put(g, g.muzzle), a = put(g, [0, 0, 0]), d = [m[0] - a[0], m[1] - a[1], m[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]); const cy = Math.cos(g.yawNow * D), sy = Math.sin(g.yawNow * D), cp = Math.cos(g.pitNow * D), sp = Math.sin(g.pitNow * D), dir = [-sy * cp, cy * cp, sp];
    shots.push({ g: g, p: m.slice(), v: dir.map((q) => q * g.speed), trail: [m.slice()], age: 0 }); g.cool = g.reload; void l; }
  function fly(dt) { const rho = 1.2; for (let i = shots.length - 1; i >= 0; i--) { const s = shots[i], g = s.g; for (let k = 0; k < 4; k++) { const h = dt / 4, sp = Math.hypot(s.v[0], s.v[1], s.v[2]), dr = 0.5 * rho * g.cd * g.area * sp / g.mass; s.v[0] -= dr * s.v[0] * h; s.v[1] -= dr * s.v[1] * h; s.v[2] -= (9.81 + dr * s.v[2]) * h; s.p[0] += s.v[0] * h; s.p[1] += s.v[1] * h; s.p[2] += s.v[2] * h; } s.age += dt; if (s.age > 0.03 * s.trail.length) s.trail.push(s.p.slice()); if (s.p[2] < -1.2 || s.age > 4) shots.splice(i, 1); } }

  // ---- the picture
  function plane() { for (let i = 0; i < PL.sq.length; i += 4) VW.square(W, P, PL.sq[i], PL.sq[i + 1], PL.sq[i + 2], PL.sq[i + 3]); for (let i = 0; i < PL.st.length; i += 2) { const a = PL.st[i] * 3, b = PL.st[i + 1] * 3; VW.line(W, P[a], P[a + 1], P[a + 2], P[b], P[b + 1], P[b + 2], INK, 0.85, 0.0018, 1); }
    for (const j of PL.props) { const o = j * 3; VW.line(W, P[o] - 0.05, P[o + 1] + 0.004, P[o + 2], P[o] + 0.05, P[o + 1] + 0.004, P[o + 2], PROP, 1, 0.004, 2); } }
  function gun(g, on) { for (const s of G.standIn()) line([g.at[0] + s.a[0], g.at[1] + s.a[1], g.at[2] + s.a[2]], [g.at[0] + s.b[0], g.at[1] + s.b[1], g.at[2] + s.b[2]], s.c, s.al, s.w, 1.5);
    for (const s of G.tiltRing()) line(turnOnly(g, s.a), turnOnly(g, s.b), s.c, 1, s.w, 1.5);
    for (const s of g.strokes) line(put(g, s.a), put(g, s.b), s.c, s.al, s.w, 2);
    const arc = (y, p0, p1) => { let q = null; for (let p = p0; p <= p1 + 0.01; p += (p1 - p0) / 8) { const r = 0.09, cp = Math.cos(p * D), sp = Math.sin(p * D), v = [g.at[0] - Math.sin(y * D) * cp * r, g.at[1] + Math.cos(y * D) * cp * r, g.at[2] + sp * r]; if (q) line(q, v, ARC, on ? 0.55 : 0.25, 0, 1.2); q = v; } };
    arc(g.yaw[0], g.pitch[0], g.pitch[1]); arc(g.yaw[1], g.pitch[0], g.pitch[1]); // the edges of its field of fire
    let q = null; for (let y = g.yaw[0]; y <= g.yaw[1] + 0.01; y += (g.yaw[1] - g.yaw[0]) / 16) { const r = 0.09, v = [g.at[0] - Math.sin(y * D) * r, g.at[1] + Math.cos(y * D) * r, g.at[2]]; if (q) line(q, v, ARC, on ? 0.55 : 0.25, 0, 1.2); q = v; } }
  function shotsDraw() { for (const s of shots) { const c = s.g.size === 'pod' ? G.C.woodDark : G.C.head; for (let i = 1; i < s.trail.length; i++) line(s.trail[i - 1], s.trail[i], c, 0.35, 0, 1.2); line(s.trail[s.trail.length - 1], s.p, c, 0.6, 0, 1.2); const d = 0.0025; line([s.p[0] - d, s.p[1], s.p[2]], [s.p[0] + d, s.p[1], s.p[2]], c, 1, 0.004, 4); } }

  // ---- the camera
  const VIEWS = { both: [[0.03, 0.1, 0.04], 0.55, 0.45, 0.5], pod: [[-0.06, 0.12, 0.02], 0.26, -2.3, 0.12], wing: [[0.144, 0.04, 0.07], 0.2, 0.5, 0.35], plane: [[0, 0.06, 0], 2.3, 0.6, 0.5] };
  function look(k) { const c = VIEWS[k]; for (let i = 0; i < 3; i++) W.at[i] = c[0][i]; W.dist = c[1]; W.yaw = c[2]; W.pit = c[3]; UI.view = k; }
  function frame(now) { const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; const t = (now - t0) / 1000;
    for (const g of guns) { g.cool = Math.max(0, g.cool - dt); if (UI.sweep && !g.hand) { const mid = (g.yaw[0] + g.yaw[1]) / 2, half = (g.yaw[1] - g.yaw[0]) / 2; g.yawNow = mid + 0.8 * half * Math.sin(t * (g.size === 'pod' ? 0.6 : 0.45)); g.pitNow = (g.pitch[0] + g.pitch[1]) / 2 + 0.35 * (g.pitch[1] - g.pitch[0]) * Math.sin(t * 0.8 + 1); } }
    fly(dt); const cv = W.cv, dpr = Math.min(2, window.devicePixelRatio || 1), w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } W.dp = dpr;
    VW.start(W); VW.flat(W); plane(); guns.forEach((g, i) => gun(g, UI.sel === i)); shotsDraw(); VW.draw(W); requestAnimationFrame(frame); }

  // ---- touch: one finger turns the camera, or aims the chosen gun; two pinch to zoom
  const pts = new Map(); let pinch = 0;
  function down(e) { W.cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); } }
  function move(e) { const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) W.dist = Math.max(0.06, Math.min(4, W.dist * pinch / d)); pinch = d; return; }
    if (UI.aim) { const g = guns[UI.sel]; g.hand = true; g.yawNow = Math.max(g.yaw[0], Math.min(g.yaw[1], g.yawNow - dx * 0.3)); g.pitNow = Math.max(g.pitch[0], Math.min(g.pitch[1], g.pitNow - dy * 0.3)); return; }
    W.yaw -= dx * 0.008; W.pit = Math.max(-0.2, Math.min(1.45, W.pit + dy * 0.006)); }
  function up(e) { pts.delete(e.pointerId); if (pts.size < 2) pinch = 0; }
  function wheel(e) { e.preventDefault(); W.dist = Math.max(0.06, Math.min(4, W.dist * Math.exp(e.deltaY * 0.001))); }

  // ---- the buttons
  function button(t, f, on) { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => { f(); acts(); }; if (on !== undefined) b.setAttribute('aria-pressed', on ? 'true' : 'false'); return b; }
  function acts() { const el = $('acts'); el.textContent = ''; const add = (b) => el.appendChild(b);
    add(button('Both', () => look('both'), UI.view === 'both')); add(button('Crew pod', () => { look('pod'); UI.sel = 0; }, UI.view === 'pod')); add(button('Wing slot', () => { look('wing'); UI.sel = 1; }, UI.view === 'wing')); add(button('Plane', () => look('plane'), UI.view === 'plane'));
    add(button('Fire', () => fire(guns[UI.sel]))); add(button('Fire both', () => guns.forEach(fire))); add(button(UI.aim ? 'Aiming ' + (UI.sel ? 'wing' : 'pod') : 'Aim by hand', () => { UI.aim = !UI.aim; if (!UI.aim) guns.forEach((g) => (g.hand = false)); }, UI.aim)); add(button('Sweep', () => { UI.sweep = !UI.sweep; }, UI.sweep));
    const g = guns[UI.sel]; $('card').innerHTML = '<b>' + g.name + '</b> at the ' + g.place.toLowerCase() + '<br>Turn ' + g.yaw[0] + ' to ' + g.yaw[1] + ' deg, tilt ' + g.pitch[0] + ' to ' + g.pitch[1] + ' deg<br>Shot ' + g.speed + ' m/s, reload ' + g.reload + ' s (Claude\u2019s draft numbers)'; }
  function boot() { W = VW.make($('view')); if (!W.gl) { $('card').textContent = 'This browser has no WebGL2, so the lab cannot draw.'; return; } look('both');
    const cv = W.cv; cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('wheel', wheel, { passive: false });
    acts(); t0 = performance.now(); requestAnimationFrame(frame); }
  boot();
})();
