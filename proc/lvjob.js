// The structure as it stands, in the game: its levels (build 144) and its lattice (build 145). Spec 5.7, 6 and 14.4; Tony's call A at build 140 (the CPU reads the marks and the pieces when
// they change, and the values made from them act a fixed time later) and his call C at build 144 (each body flies on its own lattice). One machine, two instances (make, lattice). Each read
// of the structure (proc/main.js's watch) asks each instance for its value at the step D steps after the read: the levels (proc/levels.js's job, then the engine's packJob) and the lattice's
// block form (proc/air.js's blocks). Home, a throw and a set make the plane whole again, and need no job: the levels ask for the design's at the step after it, and the lattice takes the
// design's in that step itself, as the GPU's home does (particle/frame.wgsl's airH). The newest ask takes the place of one that waits. The jobs run in slices on the page's thread, SHARE of
// each refresh for all of them together. Before the step of an ask, the steps wait for its read and its job, as they wait for a late summary, so every run takes the same values at the same
// steps. A snapshot keeps the sources of the value that acts and of the ask that waits (save), and a restore makes the same value again (load).
// Build 156, the values follow the work (spec 5.4; build 155's finding). An ask that waits stays, and a newer read waits behind it (behind: the newest such read alone). When the ask acts, the
// read behind it becomes the ask, to act the delay after that act: the job has the whole delay, and while the spider builds, new values act once a delay. Build 155's rule (the newest ask
// takes the waiting one's place) let no levels act until the work ended. The key holds the gone joints and the mark 64 too, so a part that leaves or comes asks for new levels.
// Home's value is base: the design's, or the value of home's image when the plane starts small (proc/grown.js; setBase).
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.lvjob = (function () {
  'use strict';
  const D = 360; // steps (3 s of game time) from a read to the step where its levels act. Claude's number: the big daddy's longest job, the whole plane with breaks, takes about 0.6 s of the
  // CPU here and about 0.85 s on Tony's phone (build 143's ratio of its load times), so about 2.6 s at SHARE of each refresh: 190 steps
  const DL = 48; // steps (0.4 s of game time) from a read to the step where its lattice acts (build 145). Claude's number: the big daddy's lattice job takes about 25 ms of the CPU here, so
  // about 55 ms on Tony's phone (2.2 times, build 144's levels), and about 0.2 s of real time at SHARE of each refresh: 15 steps
  const SHARE = 1 / 3; // the share of each refresh's time that the jobs may take, together. Claude's number
  const KEEP = 2; // values made for other structures that an instance keeps, for a restore or a read of the same structure. Claude's number
  const NONE = 0xFFFFFFFF;
  function inst(St, val0, key0, job, keyOf, delay, next, sizes, wait) { // J. design: the design's entry (src null, its key, its value). act: the entry that acts (src null or a read's record, key, val).
    // pend: the ask that waits (at its step, read its read's step or -1, src undefined while the read is out, key, job, val, and its numbers). made: entries made for other structures.
    // log: the asks that acted. job(src): a generator that makes a source's value; keyOf(src): its key (typed arrays: two sources with the same key have the same value); delay: the steps from
    // a read to its act; next: 1 when home's design acts from the step after home (the levels), 0 when it acts in home's own step (the lattice); sizes(val): the log's words for a value
    // build 155: wait, the steps from a read until its job begins; now, the step that the gate looked at last (due); jobs, the jobs made; logN, the log's entries ever (the log keeps the newest 64)
    const design = { src: null, key: key0, val: val0 }; // base (build 156): the entry that home makes, the design's or the image's; behind: the newest read that waits behind the ask ({ read, src })
    return { St: St, D: delay, next: next, job: job, keyOf: keyOf, sizes: sizes, design: design, base: design, act: design, pend: null, behind: null, made: [], log: [], drops: 0, now: 0, jobs: 0, logN: 0 };
  }
  function make(St, Lv0, Pk0, packJob) { // the levels (build 144): val { Lv, Pk }, the levels and their data for the GPU
    const job = function* (src) { const Lv = yield* FBF.levels.job(St, { brk: src.mrk, lab: src.lab, gone: src.gone, whisk: Lv0.whisk }); const Pk = yield* packJob(St, Lv); return { Lv: Lv, Pk: Pk }; }; // gone (build 156): a joint that is not in the step is in no cell, and the levels hold a row for it (proc/levels.js's att)
    return inst(St, { Lv: Lv0, Pk: Pk0 }, null, job, (src) => [links(St, src.mrk), src.lab, src.gone || NOGONE(St)], D, 1, (v) => v.Lv.sizes.join(' '));
  }
  let noGone = null; const NOGONE = (St) => (noGone && noGone.length === St.n ? noGone : (noGone = new Uint32Array(St.n))); // a record with no gone table: no joint is gone
  function links(St, mrk) { // the marks as the levels read them (proc/levels.js; proc/energy.js's link and share). Build 156: with the mark 64 (a stick that is not built, or of a part that left:
    // particle/frame.wgsl's B_GONE), which takes the stick out of the cells. Build 155: a paper square's word counts only through its two ties' shares of its tension
    // field. A band's edge that lets go (build 148: bits e and 4 + e) changes the word and no share, and the lab's run made the cut's levels a second time for it
    const nS = St.nS, nT = St.nT, out = new Uint8Array(nS + nT);
    for (let k = 0; k < nS; k++) out[k] = mrk[k] & 127;
    for (let t = 0; t < nT; t++) out[nS + t] = 2 * FBF.energy.share(St, mrk, nS + t);
    return out;
  }
  function lattice(St, Air) { // the lattice (build 145): val { mx, agr, ael, m, groups } (proc/air.js's blocks). Its key is the panels' groups and the plane: a read that splits no panel's group
    // from the design's finds the design's lattice
    return inst(St, Air.design, [Air.design.agr.subarray(0, Air.N + 1)], (src) => FBF.air.blocks(Air, St, src), (src) => [FBF.air.groupsOf(Air, St, src)], DL, 0, (v) => v.groups + ' groups, ' + v.m + ' out');
  }
  function same(a, b) { // two keys: null (the levels' design) or lists of typed arrays
    if (a === null || b === null) return a === b;
    for (let t = 0; t < a.length; t++) { const x = a[t], y = b[t]; if (x.length !== y.length) return false; for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return false; }
    return true;
  }
  function keyOf(J, src) { return src === null ? J.design.key : J.keyOf(src); }
  function find(J, key) { if (same(key, J.design.key)) return J.design; if (same(key, J.base.key)) return J.base; if (same(key, J.act.key)) return J.act; for (const e of J.made) if (same(key, e.key)) return e; return null; } // a value made already for this key
  function keep(J, e) { if (e !== J.design && e !== J.base && J.made.indexOf(e) < 0) { J.made.unshift(e); if (J.made.length > KEEP) J.made.length = KEEP; } }
  function entry(J, src) { const g = J.job(src); let r; do r = g.next(); while (!r.done); return { src: src, key: J.keyOf(src), val: r.value }; } // a source's entry, its job run to its end at once (the load)
  function setBase(J, e) { J.base = e || J.design; } // build 156: the entry that home makes from now on: the image's (entry), or none for the design's
  function ask(J, at, read, src) { // an ask: its value acts from step at. One ask waits at a time
    J.pend = { at: at, read: read, src: src, key: null, job: null, val: null, ms: 0, slices: 0, long: 0, longAt: '', t0: 0, wall: 0, waits: 0 };
    if (src !== undefined) start(J, J.pend);
  }
  function read(J, s) { // a read of the structure after step s: its value acts from step s + D; or, while an ask waits, D after that ask's act (build 156: it waits behind, in the place of an older read there)
    if (J.pend) { if (J.behind) J.drops++; J.behind = { read: s, src: undefined }; } else ask(J, s + J.D, s, undefined);
  }
  function home(J, s) { // home, a throw or a set in step s: the plane is as home makes it (base). The asks that wait go
    if (J.pend) J.drops++; if (J.behind) J.drops++; J.behind = null;
    if (J.next) { ask(J, s + 1, -1, J.base.src); return; } // the levels: home's act from step s + 1
    J.act = J.base; J.pend = null; logOf(J, { read: -1, at: s, ms: 0, slices: 0, long: 0, longAt: '', wall: 0, waits: 0 }); // the lattice: home's acts in step s itself, as the GPU's home makes it (airH)
  }
  function whole(rec) { // build 155: the plane whole in a read's record: no mark, no gone joint, one piece. A plane that was mended or grown to its last part is the design again
    const m = rec.mrk, l = rec.lab, g = rec.gone;
    for (let i = 0; i < m.length; i++) if (m[i] !== 0) return false;
    for (let i = 0; i < l.length; i++) if (l[i] !== rec.main || (g && g[i] !== 0)) return false;
    return true;
  }
  function landed(J, rec) { // a read's record is in (proc/stands.js's record). A read of the plane whole (generation 0 of the whole plane; or, build 155, mended to its last part) asks for the design's value
    const src = whole(rec) ? null : rec, P = J.pend, B = J.behind;
    if (P && P.read === rec.step && P.src === undefined) { P.src = src; start(J, P); }
    if (B && B.read === rec.step && B.src === undefined) B.src = src;
  }
  function start(J, P) { // the ask's value: made already, or a new job
    P.key = keyOf(J, P.src); const e = find(J, P.key);
    if (e) P.val = e.val; else { P.job = J.job(P.src); J.jobs++; }
  }
  function step(P) { // one slice of the job
    const t0 = performance.now(), r = P.job.next(), d = performance.now() - t0;
    if (P.slices === 0) P.t0 = t0;
    P.ms += d; P.slices++; if (d > P.long) { P.long = d; P.longAt = r.done ? 'end' : String(r.value); }
    if (r.done) { P.val = r.value; P.job = null; P.wall = t0 + d - P.t0; }
  }
  function work(Js, Q) { // slices of the jobs that wait, in the list's order (proc/main.js puts the lattice first: its delay is the shorter), for SHARE of a refresh together (Q: the pacer, its period
    // in ms; passed whole, so no number is boxed). At least one slice a call
    let i = 0; while (i < Js.length && !ready(Js[i])) i++;
    if (i === Js.length) return; // no job waits: no clock read (a frame with no job allocates nothing)
    const end = performance.now() + SHARE * Q.period;
    for (; i < Js.length; i++) { if (!ready(Js[i])) continue; const P = Js[i].pend; while (P.job !== null) { step(P); if (performance.now() >= end) return; } }
  }
  function ready(J) { const P = J.pend; return P !== null && P.job !== null; } // a job that may run now
  function finish(J) { const P = J.pend; while (P && P.job) step(P); } // the job to its end at once (a replay, a test, a restore: no refresh to slice it)
  function due(J, s) { // before step s: 0 no change; 1 the ask's value acts from step s, and it is ready (take it); 2 it acts from step s, and its read or its job is not done (the step waits)
    J.now = s;
    const P = J.pend; if (!P || P.at > s) return 0;
    return P.val ? 1 : 2;
  }
  function take(J) { // the ask's value acts now: returns it, and the value that acted before
    const P = J.pend, was = J.act, e = find(J, P.key);
    if (e && e !== J.design && P.src) e.src = P.src; // build 153: a value made before takes the ask's source, the newer read of the same structure (it may hold a part that left since: the same levels, and other gone joints)
    J.act = e || { src: P.src, key: P.key, val: P.val }; keep(J, J.act);
    J.pend = null; logOf(J, P);
    if (J.behind) { const B = J.behind; J.behind = null; ask(J, P.at + J.D, B.read, B.src); } // build 156: the read that waited behind is the ask now, to act the delay after this act
    return { now: J.act, was: was };
  }
  function logOf(J, P) { J.logN++; J.log.push({ read: P.read, at: P.at, design: J.act === J.design, ms: P.ms, slices: P.slices, long: P.long, longAt: P.longAt, wall: P.wall, waits: P.waits, bytes: 0, setMs: 0, sizes: J.sizes(J.act.val) }); if (J.log.length > 64) J.log.shift(); }
  function reset(J) { J.act = J.base; J.pend = null; J.behind = null; } // the plane as home makes it, as the flight starts
  function newest(J) { return J.behind && J.behind.src !== undefined ? J.behind.src : J.pend && J.pend.src !== undefined ? J.pend.src : J.act.src; } // the newest source that the instance holds (the plane as it stands, after a restore: proc/stands.js's load)
  // ---- the snapshot's part (proc/snapshot.js), an instance each: u32 words. 0: flags (1 the value that acts is a read's, 2 an ask waits, 4 its source is a read's; build 156: 8 a read waits behind,
  // 16 its source is a read's), 1: the ask's step, 2: its read's step (NONE: none), 3: the step of the read behind, 4 to 7: 0; then the act's record, the ask's record and the record
  // behind, each 4 + m + 2 n words (step, generation, plane, pieces, marks, labels and, from build 153, the gone joints). A source that is no read's is the design's (null)
  const recWords = (St) => 4 + St.nS + St.nQ + 2 * St.n;
  function words(St) { return 8 + 3 * recWords(St); }
  function putRec(out, o, rec) { const g = o + 4 + rec.mrk.length + rec.lab.length; out[o] = rec.step < 0 ? NONE : rec.step; out[o + 1] = rec.gen; out[o + 2] = rec.main; out[o + 3] = rec.count; out.set(rec.mrk, o + 4); out.set(rec.lab, o + 4 + rec.mrk.length); if (rec.gone) out.set(rec.gone, g); else out.fill(0, g, g + rec.lab.length); }
  function getRec(St, part, o) { const m = St.nS + St.nQ, n = St.n; return { step: part[o] === NONE ? -1 : part[o], gen: part[o + 1], main: part[o + 2], count: part[o + 3], mrk: part.slice(o + 4, o + 4 + m), lab: part.slice(o + 4 + m, o + 4 + m + n), gone: part.slice(o + 4 + m + n, o + 4 + m + 2 * n) }; }
  const waitsFor = (out) => (out[4] ? out[2] : out[5] ? out[3] : -1); // the oldest read that a part's records still wait for, or -1 (words 4 and 5: 1 while the ask's record, and the one behind, wait for their reads)
  function save(J, out) { // the part as it stands, after the newest recorded step. Returns the read step that a record waits for (its read is still out), or -1: write it with saveRead when it comes
    const P = J.pend, B = J.behind, rw = recWords(J.St);
    out.fill(0);
    out[0] = (J.act.src ? 1 : 0) | (P ? 2 : 0) | (P && P.src !== null ? 4 : 0) | (B ? 8 : 0) | (B && B.src !== null ? 16 : 0); // a read that is still out counts as a read's (saveRead clears it for a read of the plane whole)
    out[1] = P ? P.at : 0; out[2] = P && P.read >= 0 ? P.read : NONE; out[3] = B ? B.read : NONE; out[4] = P && P.src === undefined ? 1 : 0; out[5] = B && B.src === undefined ? 1 : 0;
    if (J.act.src) putRec(out, 8, J.act.src);
    if (P && P.src) putRec(out, 8 + rw, P.src);
    if (B && B.src) putRec(out, 8 + 2 * rw, B.src);
    return waitsFor(out);
  }
  function saveRead(J, out, rec) { // a waiting record, once its read is in: the ask's, or the one behind. Returns the read step that the part still waits for, or -1
    const rw = recWords(J.St), w = whole(rec);
    if (out[4] && out[2] === rec.step) { out[4] = 0; if (w) out[0] &= ~4; else putRec(out, 8 + rw, rec); }
    else if (out[5] && out[3] === rec.step) { out[5] = 0; if (w) out[0] &= ~16; else putRec(out, 8 + 2 * rw, rec); }
    return waitsFor(out);
  }
  function load(J, part) { // a snapshot's part back: the value that acts (found, or made again at once), the ask that waits (its job anew) and the read behind it. Returns the act
    const St = J.St, rw = recWords(St), f = part[0], srcA = f & 1 ? getRec(St, part, 8) : null, keyA = keyOf(J, srcA);
    let e = find(J, keyA);
    if (!e) e = entry(J, srcA);
    J.act = e; keep(J, e); J.pend = null; J.behind = null;
    if (f & 2) ask(J, part[1], part[2] === NONE ? -1 : part[2], f & 4 ? getRec(St, part, 8 + rw) : null);
    if (f & 8) J.behind = { read: part[3], src: f & 16 ? getRec(St, part, 8 + 2 * rw) : null };
    return J.act;
  }
  function since(J, n0) { return J.log.slice(Math.max(0, J.log.length - (J.logN - n0))); } // the log's entries after the count n0 of J.logN (a test's: the log itself keeps 64)
  return { D: D, DL: DL, SHARE: SHARE, since: since, links: links, entry: entry, setBase: setBase, make: make, lattice: lattice, same: same, read: read, home: home, landed: landed, work: work, finish: finish, due: due, take: take, reset: reset, newest: newest, words: words, save: save, saveRead: saveRead, load: load };
})();
