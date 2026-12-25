// The sound lab's picture: black ink on white paper, in WebGL2. Each stick is one brush stroke (a quad that keeps its width), and each paper square two white triangles that hide what lies behind.
// The scenes give it the shapes (soundlab/scene.js); it holds no physics. The GPU's own time comes from EXT_disjoint_timer_query_webgl2 where the browser has it.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.view = (function () {
  'use strict';
  const LS = 12, TS = 7, NL = 14000, NT = 24000; // floats in a stroke (two ends, a color with its strength, its width in m and its least width in pixels) and in a paper's corner (place, color with its strength); the most strokes and corners in a frame
  const VSL = `#version 300 es
layout(location=0) in vec3 a; layout(location=1) in vec3 b; layout(location=2) in vec4 c; layout(location=3) in vec2 w;
uniform mat4 vp; uniform vec2 res; uniform float px; out vec4 col; out vec2 uv;
void main() { vec4 p = vp * vec4(a, 1.0), q = vp * vec4(b, 1.0); float n = 0.05;
  if (p.w < n && q.w < n) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  if (p.w < n) { p = mix(p, q, (n - p.w) / (q.w - p.w)); } else if (q.w < n) { q = mix(q, p, (n - q.w) / (p.w - q.w)); }
  float t = float(gl_VertexID & 1), s = float(gl_VertexID >> 1) * 2.0 - 1.0; vec2 d = (q.xy / q.w - p.xy / p.w) * res; float l = max(length(d), 1e-4); d /= l; vec4 r = mix(p, q, t);
  float wide = max(w.x * px / r.w, w.y); r.xy += (vec2(-d.y, d.x) * s * 0.5 * wide + d * (t * 2.0 - 1.0) * 0.35 * wide) / res * 2.0 * r.w; r.z -= 0.00035 / r.w;
  col = c; uv = vec2(t, s); gl_Position = r; }`;
  const FSL = `#version 300 es
precision mediump float; in vec4 col; in vec2 uv; out vec4 o;
void main() { float e = 1.0 - smoothstep(0.62, 1.0, abs(uv.y)); o = vec4(col.rgb, col.a * e); }`;
  const VST = `#version 300 es
layout(location=0) in vec3 a; layout(location=1) in vec4 c; uniform mat4 vp; out vec4 col; void main() { col = c; gl_Position = vp * vec4(a, 1.0); }`;
  const FST = `#version 300 es
precision mediump float; in vec4 col; out vec4 o; void main() { o = col; }`;
  function make(cv) {
    const gl = cv.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' }); // none: the page plays its sound with no picture
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error('shader: ' + gl.getShaderInfoLog(o)); return o; };
    const prog = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('program: ' + gl.getProgramInfoLog(p)); return p; };
    const W = { gl: gl, cv: cv, L: new Float32Array(NL * LS), T: new Float32Array(NT * TS), nl: 0, nt: 0, nl0: 0, nt0: 0, yaw: 0.7, pit: 0.28, dist: 2, at: [0, 0, 0], vp: new Float32Array(16), eye: [0, 0, 0], fov: 0.8, dp: 1, tq: null, qs: [], gpu: -1, name: '', paper: [0.975, 0.965, 0.935] }; if (!gl) return W; W.pl = prog(VSL, FSL); W.pt = prog(VST, FST); W.tq = gl.getExtension('EXT_disjoint_timer_query_webgl2');
    W.lb = gl.createBuffer(); W.tb = gl.createBuffer(); W.va = gl.createVertexArray(); W.vb = gl.createVertexArray(); W.u = {}; for (const [k, p] of [['l', W.pl], ['t', W.pt]]) W.u[k] = { vp: gl.getUniformLocation(p, 'vp'), res: gl.getUniformLocation(p, 'res'), px: gl.getUniformLocation(p, 'px') };
    gl.bindVertexArray(W.va); gl.bindBuffer(gl.ARRAY_BUFFER, W.lb); gl.bufferData(gl.ARRAY_BUFFER, W.L.byteLength, gl.DYNAMIC_DRAW); let o = 0; [3, 3, 4, 2].forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, LS * 4, o); gl.vertexAttribDivisor(i, 1); o += n * 4; });
    gl.bindVertexArray(W.vb); gl.bindBuffer(gl.ARRAY_BUFFER, W.tb); gl.bufferData(gl.ARRAY_BUFFER, W.T.byteLength, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, TS * 4, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, TS * 4, 12); gl.bindVertexArray(null);
    const dbg = gl.getExtension('WEBGL_debug_renderer_info'); W.name = String(gl.getParameter(dbg ? dbg.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); return W;
  }
  function start(W) { W.nl = 0; W.nt = 0; W.nl0 = -1; } // a new frame. flat() ends the part that lies on the ground, which draws first and hides nothing
  function flat(W) { W.nl0 = W.nl; W.nt0 = W.nt; }
  function line(W, ax, ay, az, bx, by, bz, c, a, w, min) { if (W.nl >= NL) return; const L = W.L, o = W.nl++ * LS; L[o] = ax; L[o + 1] = ay; L[o + 2] = az; L[o + 3] = bx; L[o + 4] = by; L[o + 5] = bz; L[o + 6] = c[0]; L[o + 7] = c[1]; L[o + 8] = c[2]; L[o + 9] = a; L[o + 10] = w; L[o + 11] = min * W.dp; }
  function tri(W, P, i, j, k, r, g, b, a) { if (W.nt + 3 > NT) return; const T = W.T; for (const q of [i, j, k]) { const o = W.nt++ * TS; T[o] = P[q * 3]; T[o + 1] = P[q * 3 + 1]; T[o + 2] = P[q * 3 + 2]; T[o + 3] = r; T[o + 4] = g; T[o + 5] = b; T[o + 6] = a; } }
  function square(W, P, a, b, c, d) { // a paper square, white, a little darker as it turns from the light
    const ux = P[c * 3] - P[a * 3], uy = P[c * 3 + 1] - P[a * 3 + 1], uz = P[c * 3 + 2] - P[a * 3 + 2], vx = P[d * 3] - P[b * 3], vy = P[d * 3 + 1] - P[b * 3 + 1], vz = P[d * 3 + 2] - P[b * 3 + 2]; const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1, s = 0.86 + 0.14 * Math.abs(0.35 * nx - 0.45 * ny + 0.82 * nz) / l; tri(W, P, a, b, c, s, s, s * 0.985, 1); tri(W, P, a, c, d, s, s, s * 0.985, 1); }
  function shade(W, P, a, b, c, d, z) { // its shadow on the ground at the height z, from a high sun
    const Q = W.sq || (W.sq = new Float32Array(12)); [a, b, c, d].forEach((i, q) => { const h = Math.max(0, P[i * 3 + 2] - z); Q[q * 3] = P[i * 3] + 0.22 * h; Q[q * 3 + 1] = P[i * 3 + 1] + 0.3 * h; Q[q * 3 + 2] = z + 0.0006; }); tri(W, Q, 0, 1, 2, 0.87, 0.86, 0.83, 1); tri(W, Q, 0, 2, 3, 0.87, 0.86, 0.83, 1); }
  function camera(W) { const w = W.cv.width, h = W.cv.height, cp = Math.cos(W.pit), sp = Math.sin(W.pit), f = [Math.sin(W.yaw) * cp, -Math.cos(W.yaw) * cp, sp], e = W.eye, D = W.dist; for (let i = 0; i < 3; i++) e[i] = W.at[i] + D * f[i]; // the eye on a ball round the place that it looks at
    const z = f, xl = Math.hypot(z[1], z[0]) || 1, x = [-z[1] / xl, z[0] / xl, 0], y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]], t = 1 / Math.tan(W.fov / 2), wide = w > h, sx = wide ? t * h / w : t, sy = wide ? t : t * w / h, n = 0.05, fa = 160, A = -(fa + n) / (fa - n), Bz = -2 * fa * n / (fa - n), d = (v) => -(v[0] * e[0] + v[1] * e[1] + v[2] * e[2]), M = W.vp;
    for (let c = 0; c < 3; c++) { M[c * 4] = sx * x[c]; M[c * 4 + 1] = sy * y[c]; M[c * 4 + 2] = A * z[c]; M[c * 4 + 3] = -z[c]; } M[12] = sx * d(x); M[13] = sy * (d(y)) + (W.up || 0) * d(z) * -1; M[14] = A * d(z) + Bz; M[15] = -d(z); for (let c = 0; c < 3; c++) M[c * 4 + 1] += (W.up || 0) * -z[c]; W.px = (wide ? h : w) * t / 2; } // up: the picture's middle moves up by this share of the half screen, clear of the sliders
  function draw(W) { const gl = W.gl, w = W.cv.width, h = W.cv.height; if (!gl) return; camera(W); if (W.nl0 < 0) flat(W);
    let q = null; if (W.tq && W.qs.length < 6) { q = gl.createQuery(); gl.beginQuery(W.tq.TIME_ELAPSED_EXT, q); }
    gl.viewport(0, 0, w, h); gl.clearColor(W.paper[0], W.paper[1], W.paper[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.bindBuffer(gl.ARRAY_BUFFER, W.tb); if (W.nt) gl.bufferSubData(gl.ARRAY_BUFFER, 0, W.T, 0, W.nt * TS); gl.bindBuffer(gl.ARRAY_BUFFER, W.lb); if (W.nl) gl.bufferSubData(gl.ARRAY_BUFFER, 0, W.L, 0, W.nl * LS);
    const tris = (a, n) => { if (n <= 0) return; gl.useProgram(W.pt); gl.uniformMatrix4fv(W.u.t.vp, false, W.vp); gl.bindVertexArray(W.vb); gl.drawArrays(gl.TRIANGLES, a, n); };
    const lines = (a, n) => { if (n <= 0) return; gl.useProgram(W.pl); gl.uniformMatrix4fv(W.u.l.vp, false, W.vp); gl.uniform2f(W.u.l.res, w, h); gl.uniform1f(W.u.l.px, W.px); gl.bindVertexArray(W.va); gl.bindBuffer(gl.ARRAY_BUFFER, W.lb); let o = a * LS * 4; [3, 3, 4, 2].forEach((m, i) => { gl.vertexAttribPointer(i, m, gl.FLOAT, false, LS * 4, o); o += m * 4; }); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); };
    gl.depthMask(false); tris(0, W.nt0); lines(0, W.nl0); gl.depthMask(true); tris(W.nt0, W.nt - W.nt0); lines(W.nl0, W.nl - W.nl0); gl.bindVertexArray(null);
    if (q) { gl.endQuery(W.tq.TIME_ELAPSED_EXT); W.qs.push(q); } while (W.qs.length && gl.getQueryParameter(W.qs[0], gl.QUERY_RESULT_AVAILABLE)) { const f = W.qs.shift(), bad = gl.getParameter(W.tq.GPU_DISJOINT_EXT); if (!bad) W.gpu = gl.getQueryParameter(f, gl.QUERY_RESULT) / 1e6; gl.deleteQuery(f); } }
  return { make: make, start: start, flat: flat, line: line, tri: tri, square: square, shade: shade, draw: draw, camera: camera };
})();
