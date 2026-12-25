// The plane as it stands (build 142; spec 5.4 and 14.4; Tony's call A at build 140): which joints the plane holds now, and their rest middle. The GPU is the authority on the pieces.
// When a search for the pieces ends, the pieces' generation goes up by one (particle/frame.wgsl's pieE), and each step's summary carries it (word 24). The CPU reads the marks and the
// pieces at a fixed step: the step that it records when that summary comes in (proc/main.js's watch), so every run reads at the same step. The read gives this module the plane as it stands.
// The touch's handles, the double tap's place and the following cam's distance read it, so after a cut they find the plane where the frame shows it. Generation 0 is the plane whole:
// home makes it so, and it needs no read. A read gives a record (record: the marks and the pieces, copied), and Sx keeps the step
// of the last read that the page asked for (last), so a snapshot holds the reads' schedule and a replay reads at the same steps. The snapshot keeps that schedule, and from build 240 the newest read's record beside it (save, put, load).
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.stands = (function () {
  'use strict';
  function make(St) { // Sx: the plane as it stands. gen: the pieces' generation that it holds; want: the newest generation that a summary showed (-1: none, after a restore); step: the step of
    // its read (-1: none); ver: one more at each change, for those who keep something made from it; on: 1 for each joint of the plane; c: their rest middle, from the design's balance point
    // (the frame's rest places lie about it); M: their mass; nOn: their count; main: the plane's label; count: the pieces; mrk: the marks at the read (sticks, then paper squares); last: the step
    // of the last read that watch asked for (-Infinity: none). m (build 205): each joint's mass from the parts that the read holds, for those who weigh the plane as it stands (proc/slowmo.js, proc/nav.js)
    const Sx = { St: St, gen: 0, want: 0, step: -1, last: -Infinity, ver: 0, on: new Uint8Array(St.n), c: new Float64Array(3), M: 0, nOn: 0, main: 0, count: 1, mrk: new Uint32Array(St.nS + St.nQ), poff: new Uint8Array(St.nQ), pwant: 0, lab: new Uint32Array(St.n), gone: new Uint8Array(St.n), m: null, img: null }; // build 192: poff, each square's paper flag at the read (frame.wgsl's poffAt); pwant, their count that the newest read holds (the summary's word 35) // img (build 156): home's image (proc/grown.js's image), or none for the whole plane // lab, gone (build 152): each joint's piece, and 1 for a joint of a part that left the step, as the newest read held them
    design(Sx);
    return Sx;
  }
  function middle(Sx) { // the rest middle and the mass of the joints that Sx.on holds (build 170: each joint's mass from the parts that the read holds, proc/frame.js's masses)
    const St = Sx.St, P = St.pos, m = FBF.frame.masses(St, Sx.mrk, St.jointMass.slice()); let M = 0, cx = 0, cy = 0, cz = 0, k = 0; Sx.m = m;
    for (let i = 0; i < St.n; i++) if (Sx.on[i]) { const w = m[i]; M += w; cx += w * P[i * 4]; cy += w * P[i * 4 + 1]; cz += w * P[i * 4 + 2]; k++; }
    Sx.M = M; Sx.nOn = k; Sx.c[0] = M > 0 ? cx / M : 0; Sx.c[1] = M > 0 ? cy / M : 0; Sx.c[2] = M > 0 ? cz / M : 0;
  }
  function design(Sx) { // the plane as home makes it: whole (every joint, no mark, one piece), or home's image (build 156: the growth's start plane)
    if (Sx.img) { read(Sx, Sx.img); Sx.gen = 0; Sx.step = -1; return; }
    Sx.on.fill(1); Sx.mrk.fill(0); Sx.poff.fill(0); Sx.lab.fill(0); Sx.gone.fill(0); Sx.main = 0; Sx.count = 1; Sx.gen = 0; middle(Sx); Sx.ver++;
  }
  function setHome(Sx, img) { Sx.img = img || null; } // build 156: home's image from now on, or none for the whole plane
  function record(mrk, pcs, step, St, poff) { // a read's record: the marks and the pieces as the GPU held them after a step (u32 words: particle/frame.wgsl's mrk and pcs), copied. Build 192: poff, each square's paper flag (or none)
    const n = St.n, H = 3 * n;
    const G = H + 16 + Math.ceil(n / 64) + n; // build 152: after the masses, a word a joint: 1 for a joint of a part that left the step (particle/frame.wgsl's pcG). A table from before build 152 has none
    return { step: step, gen: pcs[H + 7], main: pcs[H], count: pcs[H + 6], mrk: mrk.slice(0, St.nS + St.nQ), poff: poff ? Uint8Array.from(poff.subarray(0, St.nQ)) : new Uint8Array(St.nQ), lab: pcs.slice(0, n), gone: pcs.length >= G + n ? pcs.slice(G, G + n) : new Uint32Array(n) };
  }
  function read(Sx, rec) { // the plane as a read's record holds it
    const n = Sx.St.n;
    for (let i = 0; i < n; i++) { Sx.on[i] = rec.lab[i] === rec.main ? 1 : 0; Sx.lab[i] = rec.lab[i]; Sx.gone[i] = rec.gone && rec.gone[i] ? 1 : 0; }
    Sx.mrk.set(rec.mrk); if (rec.poff) Sx.poff.set(rec.poff); else Sx.poff.fill(0); Sx.main = rec.main; Sx.count = rec.count; Sx.gen = rec.gen; Sx.step = rec.step; middle(Sx); Sx.ver++;
  }
  function look(Sx, rec) { // build 212: a look at the marks alone, of the same generation: the structure is as the last read has it, and so are the lattice and the trim. It shows the spider which new sticks fit now (the step's mark 128)
    if (rec.gen !== Sx.gen || rec.step <= Sx.step) return false;
    Sx.mrk.set(rec.mrk); if (rec.poff) Sx.poff.set(rec.poff); Sx.step = rec.step; Sx.ver++; return true;
  }
  const NONE = 0xFFFFFFFF;
  const HEAD = 8, words = (n, m) => HEAD + m + 2 * n; // the snapshot's part (u32 words): the schedule (4: the newest generation that a summary showed, the step of the last read, and the paper's flags' count that the newest read holds, build 192), then the newest read's record (4: its step, generation, plane and pieces; the marks, each joint's piece, the gone joints)
  function put(out, R) { const m = R.mrk.length, n = R.lab.length; out[4] = R.step < 0 ? NONE : R.step; out[5] = R.gen; out[6] = R.main; out[7] = R.count; out.set(R.mrk, HEAD); out.set(R.lab, HEAD + m); out.set(R.gone, HEAD + m + n); } // R: a record, or Sx itself, which holds the same
  function save(Sx, out, wait) { // the part as it stands. wait: the step of a read that is asked and not back yet, or -1. Then its record comes later (put). Returns wait
    out[0] = Sx.want < 0 ? NONE : Sx.want; out[1] = Sx.last === -Infinity ? NONE : Sx.last; out[2] = Sx.pwant; out[3] = 0; if (wait < 0) put(out, Sx); return wait;
  }
  function load(Sx, part) { // that part back: the plane as that read held it, and the schedule
    const m = Sx.St.nS + Sx.St.nQ, n = Sx.St.n; read(Sx, { step: part[4] === NONE ? -1 : part[4], gen: part[5], main: part[6], count: part[7], mrk: part.subarray(HEAD, HEAD + m), lab: part.subarray(HEAD + m, HEAD + m + n), gone: part.subarray(HEAD + m + n, HEAD + m + 2 * n) });
    Sx.want = part[0] === NONE ? -1 : part[0]; Sx.last = part[1] === NONE ? -Infinity : part[1]; Sx.pwant = part[2];
  }
  return { make: make, middle: middle, design: design, setHome: setHome, record: record, read: read, look: look, words: words, put: put, save: save, load: load };
})();
