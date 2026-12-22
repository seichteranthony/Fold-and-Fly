// FOLD -> BUILD -> FLY, the new code from build 95. One namespace, FBF, for every module. Each module adds itself to it.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.BUILD = { id: 'b205', title: 'The plane\'s forms: with two and four engines it is the same on both sides, with half of the cabin on each middle hull; the cabin comes down for each new engine and goes up after it; the wing\'s controls split at the middle of the wing that stands', date: '2026-12-22' };
FBF.wgsl = FBF.wgsl || {}; // the WGSL sources; the build script fills it from the .wgsl files
