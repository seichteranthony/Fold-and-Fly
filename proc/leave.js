// The leave off the screen (build 150; spec 5.4). Tony's call 2A (2026-12-11 and 2026-12-12): a loose square stays in the step "Till its offscreen then it disappears".
// After each drawn frame the draw's own kernels say what shows (render/draw.wgsl's visS and visR), and the frame's answer brings 4 words back (LAYOUT.shows): the first loose
// square that did not show for the grace (FBF.LEAVE.grace steps), plus 1; the loose squares; those that did not show for the grace; and the frame's step.
// This module turns that answer into an input of kind 6 (proc/inputs.js): the number of what leaves. The input joins the log at the next step that the CPU records, the keeper
// passes it to the step (P[2]), and the step takes the square out (particle/frame.wgsl's papS: kind 11). So the view decides, and the log repeats it in a replay.
// One leave at a time: FBF.LEAVE.gap steps at least lie between the steps at which two leaves join the log (Tony, 2026-12-12: the sim takes "changes a half second apart all the time").
// Build 151: the gap counts those steps, where the leaves act. Build 150 counted it between the frames whose answers named the squares. An answer comes some frames after its frame, and that
// delay is not the same for each (3 frames on the phone, none on the software GPU), so two leaves joined the log 57 steps apart on the phone. A leave that the page sends now joins the log at
// the next step that the CPU records, k + 1, and the log holds the step of the newest leave that acted (inputs.js's c[14]), in a replay too.
// A paper square s has the number joints + s. A number below the joints' count is a piece's label, its least joint: a part of the frame that leaves (the step's half: build 152).
// Build 153, a cut part's leave (Tony's call A at build 148): the page names one piece to each drawn frame, in turn (turn: the parts of its newest read of the pieces that are not the plane and
// not gone). The draw's kernels (visJ, visP) answer for that piece in 4 words more: its label plus 1 when it is a part that did not show for the grace, the newest step at which one of its
// joints showed, its joints, and the label plus 1 that the frame looked at. Such a part leaves as a loose square does: one input of kind 6, with the same gap, squares and parts together.
// Of a part and a square in one answer, the part leaves first: it costs the step more.
// Build 219: no part leaves while the plane rests on the ground or the spider's webs pull: she is about to fetch every part that is still in the step, or she does it (build 218). On the phone's narrow screen the camera flew round the plane, the cut end of the tailplane was out of the view for
// a second, and it left from her webs a hand's width from its place. A part that the plane flies or slides away from leaves as before.
// Builds 154 and 155, the join (Tony, 2026-12-13: what is missing is repaired in place, one part at a time): an input of kind 7 names one part, and in its step that part is built
// (particle/frame.wgsl's grwA, grwS, grwB). Build 156: the spider sends the joins (proc/spider.js), each at the step where her work on the part ends, and the leaves keep their gap among themselves.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.leave = (function () {
  'use strict';
  function make() { // at: the step at which the newest leave that this sender sent joins the log; sent: the leaves sent since the flight's start, parts: those of them that are parts; loose, off, cand, stamp: the
    // newest answer on the squares; part, seen, joints, asked: the newest answer on a piece (the part that may leave or -1, the newest step at which it showed, its joints, the piece that the
    // frame looked at or -1); list, nl, ver, cur: the parts that the frames look at in turn, their count, the version of the plane as it stands that the list holds for, and the turn's place
    return { at: -1e9, sent: 0, parts: 0, loose: 0, off: 0, cand: -1, stamp: 0, part: -1, seen: 0, joints: 0, asked: -1, list: new Uint32Array(0), nl: 0, ver: -1, cur: 0, zero: new Float64Array(1) };
  }
  function reset(V) { V.at = -1e9; V.sent = 0; V.parts = 0; V.loose = 0; V.off = 0; V.cand = -1; V.stamp = 0; V.part = -1; V.seen = 0; V.joints = 0; V.asked = -1; V.ver = -1; V.cur = 0; } // a new flight, or a flight that went back to a snapshot: the log's own newest leave still counts (inputs.js's seek)
  function turn(V, Sx) { // build 153: the piece that the next drawn frame looks at, its label plus 1, or 0 for none. Sx: the plane as it stands (proc/stands.js), with each joint's piece and the gone joints as the
    // newest read held them. The list is made again only when that read changes, so a frame allocates nothing
    if (V.ver !== Sx.ver) {
      const n = Sx.St.n, lab = Sx.lab, gone = Sx.gone; let c = 0;
      if (V.list.length !== n) V.list = new Uint32Array(n);
      for (let i = 0; i < n; i++) if (lab[i] === i && i !== Sx.main && gone[i] === 0) V.list[c++] = i; // a piece's own least joint, not the plane's, not gone
      V.nl = c; V.ver = Sx.ver;
    }
    if (V.nl === 0) return 0;
    if (V.cur >= V.nl) V.cur = 0;
    return V.list[V.cur++] + 1;
  }
  function answer(V, dv, o, I, n, fn, k, keep) { // a drawn frame's answer at dv's byte o. keep (build 219): true while no part leaves (the plane rests on the ground, or the spider's webs pull). n: the joints. k: the newest step that the CPU recorded, so a leave sent now joins the log at step k + 1. It sends at most one leave, and none while the log takes no live input (a replay)
    const c = dv.getUint32(o, true); V.loose = dv.getUint32(o + 4, true); V.off = dv.getUint32(o + 8, true); V.stamp = dv.getUint32(o + 12, true); V.cand = c - 1;
    const p = dv.getUint32(o + 16, true); V.seen = dv.getUint32(o + 20, true); V.joints = dv.getUint32(o + 24, true); V.asked = dv.getUint32(o + 28, true) - 1; V.part = p - 1; const part = keep ? 0 : p; // build 153: the piece that the frame looked at
    const at = k + 1, last = V.at > I.c[14] ? V.at : I.c[14]; // the newest leave: the one that this sender sent (it may still wait for its step), or the log's own
    if ((c === 0 && part === 0) || !I.live || at - last < FBF.LEAVE.gap) return;
    V.at = at;
    V.sent++;
    if (part !== 0) { V.parts++; FBF.inputs.pushFrom(I, 6, part - 1, V.zero, 0, 0, fn); } // a part: its number is its label
    else FBF.inputs.pushFrom(I, 6, n + c - 1, V.zero, 0, 0, fn); // a paper square s: joints + s
  }
  function lift(V, s, I, n, fn, k) { // Sister picks up the loose square s for her veil (proc/sister.js): it leaves the step as one that left the view does, with the same gap. False: not now
    const at = k + 1, last = V.at > I.c[14] ? V.at : I.c[14]; if (!I.live || at - last < FBF.LEAVE.gap) return false; V.at = at; V.sent++; FBF.inputs.pushFrom(I, 6, n + s, V.zero, 0, 0, fn); return true; }
  return { make: make, reset: reset, turn: turn, answer: answer, lift: lift };
})();
