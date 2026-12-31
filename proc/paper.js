// The paper start (spec 4.2 and 10). Tony, 2026-12-30, 20:32 UTC, to "Should I put the new dart and both intros in the live game?": "Put them in" and "Put a skip button in options for the dart."
// The dart, both openings and the scene at the tree are a page of their own (dartlab/), and they stay that. The game opens it in a frame over its canvas, so the dart's changes to the shared modules (its valley falls away, its magnet reaches farther) end with the frame. From build 399 on the game makes itself ready behind it (proc/main.js's behind): its GPU makes the pipelines a few at a time and rests otherwise, so no work of a start stands between the tree and the plane.
// - When (wants): the first start of all, a start with no saved flight, and a start more than a week after the last save (Tony, 2026-12-25: "If the play is away more than a week it's the paper start, else it holds your place with the match plane to resume"). And the button beside Home (ask; Tony, 2026-12-25: "There will be a paper start button").
// - Which opening: Charlotte's house until it was seen, then the short one, once for each launch (Tony, 2026-12-30: "It's only run on launch"). A later paper start of the same visit begins with the wind.
// - A paper start loses nothing (4.2): the parts of the saved flight, on the plane and in the stock, go into the plane that waits in the tree (count). With too few parts for the first plane, another dart flies.
// - At the tree the dart's page hands over what there is (done), and proc/main.js's handOver starts the plane of those parts on the road below the tree. Skip dart (skip) leaves the dart with nothing changed: the saved flight goes on, or the start plane stands at the house.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.paper = (function () {
  'use strict';
  const F = FBF, PAGE = 'dartlab/index.html', WEEK = 7 * 864e5, PLACE = 'fbf2.road', HOUSE = 'acorn.house', ASK = 'fbf2.paper', PACKED = 'fbf2.packed', SILENT = 9000; // PAGE's own mark for her house is HOUSE. ASK and PACKED live as long as this visit. SILENT: ms after the page loaded in which the dart has to answer (Claude's number)
  const get = (box, k) => { try { return globalThis[box].getItem(k); } catch (e) { return null; } }, put = (box, k, v) => { try { if (v === null) globalThis[box].removeItem(k); else globalThis[box].setItem(k, v); } catch (e) { /* this page's life alone */ } };
  let run = null; // the dart while it flies: how it began, the parts it got, its frame, and heard: its page has asked for its host

  function wants(qs, now) { // how this start of the page begins: 'house', 'pack' or 'lift' (the dart), 'back' (the saved flight goes on), or '' (a page of tests). proc/splash.js asks it once, before the rest of the page is there
    const asked = get('sessionStorage', ASK) === '1'; put('sessionStorage', ASK, null); if (/test/.test(location.hash) || /lab\/(index\.html)?$/.test(location.pathname)) return ''; for (const k of ['accept', 'self', 'night', 'bench', 'feathers']) if (qs.get(k) !== null) return '';
    const open = () => { const h = get('localStorage', HOUSE) === '1' ? 'pack' : 'house'; put('sessionStorage', PACKED, '1'); return h; }; if (asked) return get('sessionStorage', PACKED) === '1' && get('localStorage', HOUSE) === '1' ? 'lift' : open();
    put('sessionStorage', PACKED, null); const at = F.store.when('flight'); return at === 0 || now - at > WEEK ? open() : 'back'; // (at: 0 with no saved flight) Up to build 407 a saved flight went on only once a dart had come to its end on this device. Tony, 2026-12-25: "else it holds your place with the match plane to resume"; and 2026-12-31: "I'm seeing the dart on page reloads".
  }
  function count(buf) { // the parts of a saved flight: those of its plane as the GPU held it at that step (build 384; the newest read of it, before, could be some parts behind), and its stock. null: it is none that this build reads
    buf = F.snapshot.older(buf); if (!buf || F.snapshot.check(buf, null)) return null; const u = new Uint32Array(buf, 0, F.LAYOUT.head), nS = u[5], m = u[4], pk = F.pickups.make(), g = F.snapshot.gpuPart(buf), M = new Uint32Array(buf, g.byteOffset + F.engine.stateAt({ n: u[3], nS: nS }, 'mrk'), 2 * m), o = { sticks: 0, paper: 0, worn: 0, bands: 0, blades: 0, loot: u.slice(32, 32 + F.loot.WORDS) }; F.snapshot.picks(buf, pk); // M: each part's mark, then its count of builds, which says what a square is made of
    if (F.snapshot.where(buf).K[0] !== 0) for (let p = 0; p < m; p++) if (p < nS) { if ((M[p] & 96) === 0) o.sticks++; } else if (M[p] !== 255) { o.paper++; const k = F.loot.kindOf(M[m + p]); if (k > 0) { o.loot[k - 1] += F.loot.SQUARE; o.worn++; } } // (at home there is no plane but the free one.) worn (build 384): the squares of feathers. They count for the size of the next plane, which starts in paper. Their feathers come back, and handOver takes that paper off the stock again
    o.sticks += pk.sticks; o.paper += pk.paper; o.bands = pk.bands; o.blades = pk.blades; return o;
  }
  function need(St) { const im = F.grown.image(St, F.grown.start(St), 0); return stood(St, im); } // the sticks and the squares of the first plane
  function stood(St, im) { let a = 0, b = 0; for (let p = 0; p < St.nS + St.nQ; p++) if (im.mrk[p] === 0) { if (p < St.nS) a++; else b++; } return [a, b]; }
  function form(St, h, most) { // the largest whole plane with its cabin that the parts h make and this device carries (proc/grow.js's forms), or 0: the first plane
    let f = 0; for (let r = 2; r <= F.spider.ranks(St) && !(most > 0 && r > most); r++) { const g = 2 * (r - 1); let a = 0, b = 0; for (let p = 0; p < St.nS + St.nQ; p++) if ((St.fmP[p] >> g) & 1) { if (p < St.nS) a++; else b++; } if (a <= h.sticks && b <= h.paper) f = g; } return f;
  }

  // ---- The dart's page in its frame
  function fly(G, how, saved, before) { // it resolves with what the dart brought to the tree, or null: skipped, or it could not play. before (build 399): what the opening waits for under the splash, the game's own long work
    return new Promise((res) => {
      const el = document.createElement('iframe'), ui = document.getElementById('ui'), old = saved ? count(saved) : null; el.id = 'dart'; el.title = 'The paper dart'; el.allow = 'fullscreen; autoplay; clipboard-write'; ui.classList.add('dart'); label(true);
      const end = (h, why) => { if (!run) return; const r = run; run = null; clearTimeout(r.wait); F.hear.dart(null); F.splash.wait(); /* build 399: the paper with the rotor, until the plane stands there. (Where the dart could not come, the splash still stands) */ if (why) console.warn('the dart: ' + why); label(false); ui.classList.remove('dart', 'opening'); el.classList.add('gone'); setTimeout(() => { try { if (r.stop) r.stop(); } catch (e) { /* the frame goes anyway */ } el.remove(); res(h ? Object.assign(h, { loot: old && old.loot, worn: old ? old.worn : 0 }) : null); }, 450); }; // it fades to the page's paper, and then its GPU is free
      run = { how: how, parts: old, el: el, end: end, before: before || null, wait: 0, heard: false, stop: null, skip: null }; ui.classList.toggle('opening', how !== 'lift'); el.onload = () => { if (run && !run.heard) run.wait = setTimeout(() => end(null, 'its page did not answer'), SILENT); }; el.onerror = () => end(null, 'its page did not load'); el.src = PAGE; G.canvas.after(el);
    });
  }
  const noise = { // the game's sound for the dart's page (dartlab/noise.js, dartlab/hoot.js), build 408. wake: a finger touched that page, which this page does not see by itself. tick, hit, look and reset: what happens there (proc/hear.js), and the music goes with it (proc/music.js)
    wake: () => { F.music.wake(); F.hear.wake(); }, ctx: () => F.hear.H.A.ctx, vol: () => Math.pow(10, F.hear.H.P.vol / 20), hit: (k, a, p) => F.hear.hit(k, a, p), look: (r, s, Sx) => F.hear.look(r, s, Sx), reset: (s) => F.hear.reset(s), dart: (o) => { F.music.tick(performance.now(), F.hear.H.on, F.hear.H.P.mVol); F.hear.dart(o); } };
  function host() { // what the dart's page gets when it runs in the game's frame (dartlab/page.js), or null: it runs by itself
    if (!run) return null; clearTimeout(run.wait); const r = run; r.heard = true; F.splash.mark('dart'); return { how: r.how, parts: r.parts, teach: F.first.on(), sound: noise, page: F.page, hand: F.hand, covered: F.splash.on(), made: () => F.splash.mark('made'), title: F.splash.title(), open: () => { F.splash.mark('drawn'); return Promise.resolve(r.before ? r.before() : 0).then(() => F.splash.open(true)); }, // covered: the splash stands over the page until it calls open. made: its scene stands. title: the name in matches over the splash (dartlab/title.js), or null. The page sends it up
      stop: (f) => { r.stop = f; }, skip: (f) => { r.skip = f; }, mode: (m) => { if (run === r) document.getElementById('ui').classList.toggle('opening', m === 'home'); }, done: (h) => r.end(h), fail: (why) => r.end(null, why) }; // mode: the options' button leaves the title and the opening alone
  }
  const label = (on) => { const b = document.getElementById('paper'); if (b) { b.textContent = on ? 'Skip dart' : 'Paper start'; } };
  function press(G) { // the button in the options: it skips a dart that flies, and else it starts one. The flight is saved first, and the page starts again, so the dart gets the GPU for itself
    if (run) { if (!(run.skip && run.skip())) run.end(null); return; } /* at the tree the plane is there already, so there a skip goes on to it (dartlab/page.js) */ if (G.testing || !G.run || G.arena) return; F.main.internals.save(performance.now(), true); put('sessionStorage', ASK, '1'); location.reload();
  }
  function fresh() { for (const k of [HOUSE, PLACE]) put('localStorage', k, null); for (const k of [ASK, PACKED]) put('sessionStorage', k, null); } // build 408: the reset. The next start is the first one again
  function clearing(G, s) { // no tree reaches over the plane's start on the road at the station s, and no rock lies there. s: none, then the one of the last hand-over
    if (s === undefined) { s = parseFloat(get('localStorage', PLACE)); if (!(s > 0)) return; } else put('localStorage', PLACE, String(s)); if (!G.Wn.wood) return; const V = F.world.valleyOf(G.Wn.Wd), p = F.valley.road(V, s + 5 / V.S), o = { x: p.x, y: p.y, r: 7 }; G.Wn.wood.open = o; if (F.rocks) F.rocks.clear(o);
  }
  return { wants: wants, count: count, need: need, stood: stood, form: form, fly: fly, host: host, press: press, fresh: fresh, clearing: clearing, flies: () => !!run };
})();
